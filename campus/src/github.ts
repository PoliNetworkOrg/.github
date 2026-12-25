import { execFileSync } from "node:child_process"
import { ISSUES, ORG } from "../config.ts"

export type Repository = { name: string; description: string; archived: boolean; topics: string[] }
export type Issue = { repository: string; number: number; title: string; label: string }
/** Everything the page needs to know. It is public, and committed to draw without network. */
export type Inventory = { repositories: Repository[]; issues: Issue[] }

function token(): string {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim()
  } catch {
    throw new Error("Set GITHUB_TOKEN or run `gh auth login`. To draw from the last inventory, use --offline.")
  }
}

async function call(url: string, body?: unknown): Promise<Response> {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { accept: "application/vnd.github+json", authorization: `Bearer ${token()}`, "user-agent": "open-source-campus" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20_000),
  })
  if (!response.ok) throw new Error(`GitHub answered ${response.status} to ${url}`)
  return response
}

type ApiRepository = { name: string; description: string | null; archived: boolean; private: boolean; visibility: string; topics?: string[] }

async function repositories(): Promise<Repository[]> {
  const found: ApiRepository[] = []
  let next: string | undefined = `https://api.github.com/orgs/${ORG}/repos?type=public&sort=full_name&per_page=100`
  while (next) {
    const response = await call(next)
    found.push(...await response.json() as ApiRepository[])
    next = response.headers.get("link")?.match(/<([^>]+)>; rel="next"/)?.[1]
  }
  if (found.length === 0) throw new Error("GitHub returned no repositories")
  return found
    // Whoever runs this may be able to see more than the public can.
    .filter((repository) => !repository.private && repository.visibility === "public")
    .map(({ name, description, archived, topics }) => ({ name, description: description?.trim() ?? "", archived, topics: topics ?? [] }))
}

type SearchResult = {
  errors?: { message: string }[]
  data?: { search: { nodes: { number: number; title: string; repository: { name: string }; labels: { nodes: { name: string }[] }; closedByPullRequestsReferences: { totalCount: number } }[] } }
}

async function issues(): Promise<Issue[]> {
  const quoted = (labels: string[]) => labels.map((label) => `"${label}"`).join(",")
  const search = `org:${ORG} is:public is:issue is:open archived:false no:assignee sort:updated-desc label:${quoted(ISSUES.labels)} -label:${quoted(ISSUES.without)}`
  const query = `query($search:String!){search(type:ISSUE,first:100,query:$search){nodes{...on Issue{number title repository{name}
    labels(first:20){nodes{name}} closedByPullRequestsReferences(first:1,includeClosedPrs:false){totalCount}}}}}`
  const result = await (await call("https://api.github.com/graphql", { query, variables: { search } })).json() as SearchResult
  if (!result.data) throw new Error(`GitHub search failed: ${result.errors?.map(({ message }) => message).join("; ")}`)
  return result.data.search.nodes
    // Somebody is already on it, even without an assignee.
    .filter((issue) => issue.closedByPullRequestsReferences.totalCount === 0)
    .map(({ number, title, repository, labels }) => ({
      repository: repository.name, number, title: title.trim(),
      label: ISSUES.labels.find((label) => labels.nodes.some(({ name }) => name === label))!,
    }))
}

/** Sorted by name, so that the file changes only when something did. */
export async function collect(): Promise<Inventory> {
  const [allRepositories, allIssues] = await Promise.all([repositories(), issues()])
  const names = new Set(allRepositories.map(({ name }) => name))
  return {
    repositories: allRepositories.sort((a, b) => (a.name < b.name ? -1 : 1)),
    issues: allIssues.filter(({ repository }) => names.has(repository))
      .sort((a, b) => (a.repository === b.repository ? b.number - a.number : a.repository < b.repository ? -1 : 1)),
  }
}

/** The first ones for a newcomer: few for each repository, beginning with the easy ones. */
export function pick(all: Issue[]): Issue[] {
  const taken = new Map<string, number>()
  return [...all]
    .sort((a, b) => ISSUES.labels.indexOf(a.label) - ISSUES.labels.indexOf(b.label))
    .filter(({ repository, number }) => {
      const count = taken.get(repository) ?? 0
      if (ISSUES.skip.includes(`${repository}#${number}`) || count >= ISSUES.perRepository) return false
      taken.set(repository, count + 1)
      return true
    })
    .slice(0, ISSUES.total)
}
