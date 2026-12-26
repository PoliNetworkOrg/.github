import { execFileSync } from "node:child_process"
import { BOARD, ORG, SCREEN } from "../config.ts"

export type Issue = { repository: string; number: number; title: string; label: string }
export type Merge = { repository: string; title: string; kind: "New" | "Fixed"; date: string }
export type News = { issues: Issue[]; merges: Merge[] }

function token(): string {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim()
  } catch {
    throw new Error("Set GITHUB_TOKEN or run `gh auth login`")
  }
}

type Node = { number: number; title: string; mergedAt: string; repository: { name: string; isPrivate: boolean }; labels: { nodes: { name: string }[] }; closedByPullRequestsReferences: { totalCount: number } }

/** `is:public` matters: whoever runs this may be able to see more than the public can. */
async function search(query: string, fields: string): Promise<Node[]> {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${token()}`, "user-agent": "open-source-campus" },
    body: JSON.stringify({
      query: `query($search:String!){search(type:ISSUE,first:60,query:$search){nodes{${fields}}}}`,
      variables: { search: `org:${ORG} is:public archived:false ${query}` },
    }),
    signal: AbortSignal.timeout(20_000),
  })
  const result = response.ok ? await response.json() as { data?: { search: { nodes: (Node | null)[] } } | null; errors?: { message: string }[] } : {}
  // Half an answer would take notes off the board: better the pictures of an hour ago.
  if (!result.data || result.errors) throw new Error(`GitHub search failed (${response.status}): ${result.errors?.[0]?.message ?? "no data"}`)
  return result.data.search.nodes.filter((node): node is Node => node?.repository?.isPrivate === false)
}

const quoted = (labels: string[]) => labels.map((label) => `"${label}"`).join(",")

/** What the board links to. Keep it the same as in the page: a test compares them. */
export const BOARD_SEARCH = `org:${ORG} is:issue is:open archived:false no:assignee label:${quoted(BOARD.labels)} -label:${quoted(BOARD.without)}`

/** At most `limit` for each repository, so that a busy one leaves room for the others. */
function spread<T extends { repository: string }>(items: T[], limit: number): T[] {
  const taken = new Map<string, number>()
  return items.filter(({ repository }) => {
    const count = (taken.get(repository) ?? 0) + 1
    taken.set(repository, count)
    return count <= limit
  })
}

export function pickIssues(nodes: Node[]): Issue[] {
  const rank = (issue: Issue) => BOARD.labels.indexOf(issue.label)
  const issues = nodes
    // Somebody is already on it, even without an assignee.
    .filter((issue) => issue.closedByPullRequestsReferences.totalCount === 0 && !BOARD.skip.includes(`${issue.repository.name}#${issue.number}`))
    .map(({ number, title, repository, labels }) => ({
      repository: repository.name, number,
      title: title.replace(/^(\[[^\]]*\]\s*)+/, "").trim() || title,
      label: BOARD.labels.find((label) => labels.nodes.some(({ name }) => name.toLowerCase() === label)) ?? BOARD.labels[0],
    }))
    .sort((a, b) => rank(a) - rank(b))
  // First one for each repository, then the seconds.
  const chosen = spread(issues, BOARD.perRepository)
  const firsts = spread(chosen, 1)
  return [...firsts, ...chosen.filter((issue) => !firsts.includes(issue))].slice(0, BOARD.notes)
}

/** Only what somebody using our services could notice: not chores, tests or documentation. */
export function pickMerges(nodes: Node[]): Merge[] {
  const merges = nodes
    .sort((a, b) => (a.mergedAt < b.mergedAt ? 1 : -1))
    .flatMap(({ title, mergedAt, repository }): Merge[] => {
      const [, kind, words] = title.match(/^(feat|fix)(?:\([^)]*\))?!?:\s*(.+)$/) ?? []
      return kind ? [{ repository: repository.name, date: mergedAt.slice(0, 10), kind: kind === "feat" ? "New" : "Fixed", title: words[0].toUpperCase() + words.slice(1) }] : []
    })
  return spread(merges, SCREEN.perRepository).slice(0, SCREEN.rows)
}

export async function news(): Promise<News> {
  const common = "number title repository{name isPrivate}"
  const [issues, merges] = await Promise.all([
    search(`is:issue is:open no:assignee sort:updated-desc label:${quoted(BOARD.labels)} -label:${quoted(BOARD.without)}`, `...on Issue{${common} labels(first:20){nodes{name}} closedByPullRequestsReferences(first:1,includeClosedPrs:false){totalCount}}`),
    search("is:pr is:merged sort:updated-desc -author:app/dependabot -author:app/github-actions", `...on PullRequest{${common} mergedAt}`),
  ])
  return { issues: pickIssues(issues), merges: pickMerges(merges) }
}
