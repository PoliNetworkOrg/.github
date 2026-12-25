"""Turns DM Sans into fonts/glyphs.json, the outlines that the pictures use for their text.

Only needed to change the typeface or to add characters:

    pip install fonttools brotli uharfbuzz
    python campus/fonts/bake.py path/to/dm-sans-latin.woff2
"""
import json, sys
from io import BytesIO
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

CHARS = "".join(map(chr, range(32, 127))) + "’‘“”·…–—×àèéìòù"
KERNED = [c for c in CHARS if c.isalnum() or c in ".,-’"]


class Contours(BasePen):
    """Contours as [x, y, relative commands], so that a letter moves by changing only where it starts."""

    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.contours, self.at = [], (0, 0)

    def step(self, name, *points):
        x, y = self.at
        self.contours[-1][2] += name + " ".join(f"{round(px) - x} {y - round(py)}" for px, py in points)
        self.at = tuple(map(round, points[-1]))

    def _moveTo(self, p):
        self.at = tuple(map(round, p))
        self.contours.append([self.at[0], -self.at[1], ""])

    def _lineTo(self, p): self.step("l", p)
    def _qCurveToOne(self, a, b): self.step("q", a, b)
    def _curveToOne(self, a, b, c): self.step("c", a, b, c)
    def _closePath(self): self.contours[-1][2] += "z"


out = {}
for name, weight in {"medium": 500, "bold": 700}.items():
    font = instantiateVariableFont(TTFont(sys.argv[1]), {"wght": weight})
    scale = 1000 / font["head"].unitsPerEm
    assert scale == 1, "the drawings expect 1000 units per em"
    cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
    letters = {}
    for char in CHARS:
        if ord(char) not in cmap:
            continue
        pen = Contours(glyphs)
        glyphs[cmap[ord(char)]].draw(pen)
        letters[char] = [round(glyphs[cmap[ord(char)]].width), pen.contours]
    font.flavor = None
    data = BytesIO()
    font.save(data)
    shaper = hb.Font(hb.Face(data.getvalue()))

    def width(text):
        buffer = hb.Buffer()
        buffer.add_str(text)
        buffer.guess_segment_properties()
        hb.shape(shaper, buffer, {"liga": False})
        return sum(p.x_advance for p in buffer.glyph_positions)

    alone = {c: width(c) for c in KERNED}
    kerning = {}
    for a in KERNED:
        for b in KERNED:
            gap = width(a + b) - alone[a] - alone[b]
            if abs(gap) >= 8:
                kerning[a + b] = gap
    out[name] = {"letters": letters, "kerning": kerning}

Path(__file__).with_name("glyphs.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
