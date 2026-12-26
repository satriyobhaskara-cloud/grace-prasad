#!/usr/bin/env python3
"""Draws the page illustrations in site/assets/scenes/ in the same style as the cake (cake.svg).
Run:  python3 tools/scenes.py"""
import random
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / "site/assets/scenes"
W, H = 600, 360

DEFS = """<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4964a"/><stop offset=".45" stop-color="#fff0be"/><stop offset="1" stop-color="#c99a45"/></linearGradient>
<linearGradient id="gv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d6325"/><stop offset=".35" stop-color="#fbe7a8"/><stop offset=".7" stop-color="#d9a94e"/><stop offset="1" stop-color="#7d551d"/></linearGradient>
<linearGradient id="cream" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cdb7a0"/><stop offset=".32" stop-color="#fffaf2"/><stop offset=".62" stop-color="#f3e5d3"/><stop offset="1" stop-color="#a98d76"/></linearGradient>
<linearGradient id="creamv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf2"/><stop offset="1" stop-color="#d9c6b0"/></linearGradient>
<linearGradient id="rose" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a9655e"/><stop offset=".32" stop-color="#f0c3bb"/><stop offset=".62" stop-color="#dda69e"/><stop offset="1" stop-color="#8c4d47"/></linearGradient>
<linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3027"/><stop offset="1" stop-color="#190d09"/></linearGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7a8" stop-opacity=".3"/><stop offset="1" stop-color="#fbe7a8" stop-opacity="0"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fff2c4" stop-opacity=".95"/><stop offset=".3" stop-color="#fbd27a" stop-opacity=".4"/><stop offset="1" stop-color="#fbd27a" stop-opacity="0"/></radialGradient>
<radialGradient id="bg" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="#fff2c4"/><stop offset=".4" stop-color="#d9a94e"/><stop offset="1" stop-color="#7a531c"/></radialGradient>
<radialGradient id="br" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="#ffe3dd"/><stop offset=".4" stop-color="#d0928a"/><stop offset="1" stop-color="#7c413b"/></radialGradient>
<radialGradient id="mari" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="#e98d2b"/><stop offset="1" stop-color="#a8561a"/></radialGradient>
<g id="flower"><circle r="15" fill="#c27a72"/><path d="M-15 0a15 15 0 0 1 22-13 12 12 0 0 1-3 20 13 13 0 0 1-19-7Z" fill="#dda69e"/><path d="M-8 2a9 9 0 0 1 13-9 8 8 0 0 1 1 13 8 8 0 0 1-14-4Z" fill="#f0c3bb"/><path d="M-3 1a4 4 0 0 1 7-3 4 4 0 0 1-2 6 4 4 0 0 1-5-3Z" fill="#b56b63"/></g>
<g id="leaf"><path d="M0 0c8-12 22-14 30-8-6 10-18 15-30 8Z" fill="#b98d45"/></g>
<g id="spark"><path d="M0-9 2-2 9 0 2 2 0 9-2 2-9 0-2-2Z" fill="#fbe7a8"/></g>
</defs>
<style>.f{animation:f 2.6s ease-in-out infinite alternate}.f2{animation-delay:-1.1s}.f3{animation-delay:-1.9s}@keyframes f{from{opacity:.6}to{opacity:1}}.b{animation:b 7s ease-in-out infinite alternate}.b2{animation-delay:-3s}@keyframes b{to{transform:translateY(-8px)}}@media(prefers-reduced-motion:reduce){.f,.b{animation:none}}</style>"""

def sparkles(seed, n=22):
    r = random.Random(seed); out = []
    for i in range(n):
        x, y = r.randint(10, W-10), r.randint(8, H-60)
        if r.random() < .25:
            out.append(f'<use href="#spark" class="f f{i%3+1}" transform="translate({x} {y}) scale({r.uniform(.4,.9):.2f})" opacity=".8"/>')
        else:
            out.append(f'<circle class="f f{i%3+1}" cx="{x}" cy="{y}" r="{r.uniform(1,2.3):.1f}" fill="#fbe7a8" opacity=".7"/>')
    return "\n".join(out)

def balloon(x, y, rx, fill, cls="b", stringlen=200, lean=1):
    ry = rx*1.17
    return (f'<g class="{cls}"><path d="M{x} {y+ry}q{-14*lean} 70 {6*lean} {stringlen}" fill="none" stroke="#8d6a38" stroke-width="1.4"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry:.0f}" fill="url(#{fill})"/>'
            f'<ellipse cx="{x-rx*.35:.0f}" cy="{y-ry*.4:.0f}" rx="{rx*.18:.0f}" ry="{ry*.12:.0f}" fill="#fff" opacity=".35"/>'
            f'<path d="M{x-6} {y+ry+6:.0f}l6-9 6 9Z" fill="#a87436"/></g>')

def candle(x, base, h, cls="f2"):
    return (f'<ellipse cx="{x}" cy="{base}" rx="20" ry="5" fill="#c4964a"/>'
            f'<path d="M{x-9} {base-h}v{h}a9 2.5 0 0 0 18 0v-{h}Z" fill="url(#cream)"/>'
            f'<ellipse cx="{x}" cy="{base-h}" rx="9" ry="2.5" fill="#fff6e4"/>'
            f'<g class="f {cls}"><circle cx="{x}" cy="{base-h-12}" r="36" fill="url(#glow)"/>'
            f'<path d="M{x} {base-h-24}q8 11 0 21-8-10 0-21Z" fill="#fff7d8"/><path d="M{x} {base-h-17}q4 6 0 11-4-5 0-11Z" fill="#f5b94a"/></g>')

def roses(points):
    out = []
    for i, (x, y, s) in enumerate(points):
        out.append(f'<use href="#leaf" transform="translate({x+8} {y+4}) rotate({-20 + (i%2)*200}) scale({s*.9:.2f})"/>')
    for x, y, s in points:
        out.append(f'<use href="#flower" transform="translate({x} {y}) scale({s:.2f})"/>')
    return "\n".join(out)

def table(y=300):
    return (f'<path d="M60 {y}c0 22 108 38 240 38s240-16 240-38l20 70H40Z" fill="url(#cloth)"/>'
            f'<ellipse cx="300" cy="{y}" rx="240" ry="38" fill="#3b211a"/>'
            f'<path d="M60 {y}c0 22 108 38 240 38s240-16 240-38" fill="none" stroke="url(#g)" stroke-width="3"/>')

LAMP = ('<path d="M300 0v16" stroke="url(#gv)" stroke-width="3"/>'
        '<g class="f"><circle cx="300" cy="36" r="46" fill="url(#glow)" opacity=".8"/></g>'
        '<path d="M282 16h36l10 22H272Z" fill="url(#gv)"/><path d="M272 38h56" stroke="#fbe7a8" stroke-width="2"/>'
        '<circle cx="290" cy="44" r="2.4" fill="#fbe7a8"/><circle cx="300" cy="46" r="2.4" fill="#fbe7a8"/><circle cx="310" cy="44" r="2.4" fill="#fbe7a8"/>')

def frame(body, seed, beam=True, sides=True, tbl=True, lamp=True):
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">', DEFS, sparkles(seed)]
    if beam:
        y0 = 38 if lamp else 96
        parts.append(f'<path d="M274 {y0} 110 {H}h380L326 {y0}Z" fill="url(#beam)"/>')
        if lamp: parts.append(LAMP)
    if sides:
        parts += [balloon(62, 150, 34, "br", "b", 240), balloon(118, 96, 30, "bg", "b b2", 270),
                  balloon(538, 150, 34, "bg", "b b2", 240, -1), balloon(484, 96, 30, "br", "b", 270, -1)]
    if tbl: parts.append(table())
    parts.append(body)
    parts.append('</svg>')
    return "\n".join(parts)

# ---------- RSVP: envelope with invitation card and wax seal ----------
rsvp = "\n".join([
 '<circle cx="300" cy="190" r="150" fill="url(#glow)" opacity=".35"/>',
 # card coming out
 '<g transform="rotate(-4 300 170)"><rect x="214" y="70" width="172" height="150" rx="6" fill="url(#creamv)" stroke="url(#g)" stroke-width="3"/>',
 '<rect x="226" y="82" width="148" height="126" rx="3" fill="none" stroke="#d9a94e" stroke-width="1.2"/>',
 '<path d="M266 116h68M250 134h100M262 150h76" stroke="#c99a45" stroke-width="5" stroke-linecap="round"/>',
 '<path d="M282 176h36" stroke="#c27a72" stroke-width="4" stroke-linecap="round"/></g>',
 # envelope
 '<path d="M184 160h232v130H184Z" fill="url(#rose)"/>',
 '<path d="M184 160l116 78 116-78v130H184Z" fill="#c98880"/>',
 '<path d="M184 290l116-72 116 72Z" fill="#b97069"/>',
 '<path d="M184 160l116 78 116-78" fill="none" stroke="url(#g)" stroke-width="3"/>',
 '<path d="M184 160h232v130H184Z" fill="none" stroke="url(#g)" stroke-width="3"/>',
 # seal
 '<circle cx="300" cy="236" r="22" fill="#9e4f49"/><circle cx="300" cy="236" r="16" fill="none" stroke="#e7b4ab" stroke-width="2"/>',
 '<path d="M300 246c-10-7-14-11-14-16a6 6 0 0 1 14-3 6 6 0 0 1 14 3c0 5-4 9-14 16Z" fill="url(#g)"/>',
 roses([(178, 286, .9), (200, 296, .75), (420, 288, .95), (398, 298, .7)]),
 candle(122, 318, 54, "f3"), candle(478, 318, 54, "f2"), candle(84, 326, 34, "f2"), candle(516, 326, 34, "f3"),
])

# ---------- Programme: open book, marigold garland, cross of light ----------
def garland(x0, x1, y, sag, n):
    out = []
    for i in range(n+1):
        t = i/n; x = x0 + (x1-x0)*t; yy = y + sag*4*t*(1-t)
        col = "url(#mari)" if i % 3 else "url(#br)"
        out.append(f'<circle cx="{x:.0f}" cy="{yy:.0f}" r="9" fill="{col}"/><circle cx="{x:.0f}" cy="{yy:.0f}" r="3" fill="#7a3d12" opacity=".5"/>')
    return f'<path d="M{x0} {y}Q{(x0+x1)/2} {y+sag*2} {x1} {y}" fill="none" stroke="#b98d45" stroke-width="2"/>' + "".join(out)
prog = "\n".join([
 '<g class="f"><circle cx="300" cy="90" r="70" fill="url(#glow)" opacity=".7"/></g>',
 '<path d="M296 52h8v24h20v8h-20v44h-8V84h-20v-8h20Z" fill="url(#g)"/>',
 garland(30, 570, 18, 15, 30),
 # stand
 '<path d="M282 286h36l16 22h-68Z" fill="url(#gv)"/>',
 # book
 '<path d="M300 170c-40-14-90-14-128-2v110c38-12 88-12 128 2Z" fill="url(#creamv)" stroke="url(#g)" stroke-width="3"/>',
 '<path d="M300 170c40-14 90-14 128-2v110c-38-12-88-12-128 2Z" fill="url(#creamv)" stroke="url(#g)" stroke-width="3"/>',
 '<path d="M172 278c38-12 88-12 128 2 40-14 90-14 128-2v8c-38-12-88-12-128 2-40-14-90-14-128-2Z" fill="url(#gv)"/>',
 '<path d="M300 170v110" stroke="#c99a45" stroke-width="2"/>',
 "".join(f'<path d="M190 {y}c30-8 66-8 94 0" fill="none" stroke="#cbb08a" stroke-width="3" stroke-linecap="round"/>' for y in (196, 212, 228, 244, 260)),
 "".join(f'<path d="M316 {y}c28-8 64-8 94 0" fill="none" stroke="#cbb08a" stroke-width="3" stroke-linecap="round"/>' for y in (196, 212, 228, 244, 260)),
 '<path d="M352 168v44l8-7 8 7v-46" fill="#b56b63"/>',
 roses([(176, 292, .8), (424, 292, .8)]),
 candle(112, 318, 70, "f3"), candle(488, 318, 70, "f2"), candle(150, 330, 40, "f2"), candle(450, 330, 40, "f3"),
])

# ---------- Details: golden map pin over a lit road to the venue ----------
details = "\n".join([
 '<path d="M300 300C240 260 150 250 60 262" fill="none" stroke="#5a3a20" stroke-width="22" stroke-linecap="round"/>',
 '<path d="M300 300C240 260 150 250 60 262" fill="none" stroke="#fbe7a8" stroke-width="2" stroke-dasharray="10 12"/>',
 '<path d="M300 300C360 262 452 250 540 262" fill="none" stroke="#5a3a20" stroke-width="22" stroke-linecap="round"/>',
 '<path d="M300 300C360 262 452 250 540 262" fill="none" stroke="#fbe7a8" stroke-width="2" stroke-dasharray="10 12"/>',
 '<ellipse cx="300" cy="300" rx="70" ry="14" fill="#000" opacity=".45"/>',
 '<g class="f"><circle cx="300" cy="150" r="130" fill="url(#glow)" opacity=".55"/></g>',
 '<path d="M300 296c-6-40-72-86-72-152a72 72 0 0 1 144 0c0 66-66 112-72 152Z" fill="url(#gv)" stroke="#8d6325" stroke-width="2"/>',
 '<circle cx="300" cy="144" r="38" fill="#2a1712"/><circle cx="300" cy="144" r="30" fill="url(#rose)"/>',
 '<path d="M300 162c-13-9-19-15-19-22a8 8 0 0 1 19-4 8 8 0 0 1 19 4c0 7-6 13-19 22Z" fill="url(#g)"/>',
 roses([(232, 300, .8), (368, 300, .8), (250, 312, .6), (352, 312, .6)]),
 candle(150, 330, 46, "f3"), candle(450, 330, 46, "f2"),
])

# ---------- Share: vintage camera with a flash burst ----------
share = "\n".join([
 '<g class="f"><circle cx="372" cy="118" r="110" fill="url(#glow)" opacity=".8"/></g>',
 "".join(f'<path d="M372 118l{dx} {dy}" stroke="#fbe7a8" stroke-width="2" opacity=".6" class="f f{i%3+1}"/>' for i, (dx, dy) in enumerate([(0,-70),(50,-50),(70,0),(50,50),(-50,-50),(-70,0),(0,70),(-50,50)])) ,
 '<rect x="200" y="140" width="200" height="140" rx="18" fill="url(#rose)" stroke="url(#g)" stroke-width="3"/>',
 '<rect x="200" y="176" width="200" height="70" fill="#7c413b" opacity=".55"/>',
 '<path d="M246 140l14-24h60l14 24Z" fill="url(#gv)"/>',
 '<rect x="352" y="104" width="40" height="28" rx="5" fill="url(#gv)"/><rect x="358" y="110" width="28" height="16" rx="3" fill="#fff7d8"/>',
 '<rect x="216" y="124" width="24" height="16" rx="3" fill="url(#gv)"/>',
 '<circle cx="300" cy="212" r="52" fill="url(#gv)"/><circle cx="300" cy="212" r="42" fill="#1c0f0b"/>',
 '<circle cx="300" cy="212" r="32" fill="#3a2219" stroke="#c4964a" stroke-width="2"/><circle cx="300" cy="212" r="18" fill="#0d0705"/>',
 '<circle cx="290" cy="202" r="7" fill="#fff" opacity=".5"/><circle cx="310" cy="222" r="3" fill="#fff" opacity=".3"/>',
 '<path d="M300 280v24" stroke="#c4964a" stroke-width="3"/>',
 '<use href="#spark" transform="translate(372 118) scale(2.2)" class="f"/>',
 roses([(206, 286, .85), (394, 286, .85), (226, 296, .65)]),
 candle(122, 318, 54, "f3"), candle(478, 318, 54, "f2"),
])

# ---------- Moments: fairy lights with hanging photos ----------
def bulbs(x0, x1, y, sag, n):
    out = [f'<path d="M{x0} {y}Q{(x0+x1)/2} {y+sag*2} {x1} {y}" fill="none" stroke="#8d6a38" stroke-width="1.6"/>']
    for i in range(n+1):
        t = i/n; x = x0 + (x1-x0)*t; yy = y + sag*4*t*(1-t)
        out.append(f'<g class="f f{i%3+1}"><circle cx="{x:.0f}" cy="{yy+7:.0f}" r="16" fill="url(#glow)"/><circle cx="{x:.0f}" cy="{yy+7:.0f}" r="4" fill="#fff4c9"/></g>')
    return "".join(out)
def polaroid(cx, top, rot, inner, pic):
    return (f'<g transform="rotate({rot} {cx} {top})"><path d="M{cx} {top-6}v12" stroke="#8d6a38" stroke-width="1.5"/>'
            f'<rect x="{cx-6}" y="{top}" width="12" height="16" rx="2" fill="url(#gv)"/>'
            f'<rect x="{cx-58}" y="{top+10}" width="116" height="132" rx="4" fill="url(#creamv)"/>'
            f'<rect x="{cx-48}" y="{top+20}" width="96" height="92" fill="url(#{inner})"/>{pic}</g>')
heart = lambda x, y, s: f'<path transform="translate({x} {y}) scale({s})" d="M0 14C-16 3-22-4-22-11a11 11 0 0 1 22-5 11 11 0 0 1 22 5c0 7-6 14-22 25Z" fill="#fff0be" opacity=".9"/>'
glasses = lambda x, y: (f'<path d="M{x-20} {y-26}h14l-2 18q-5 6-10 0Z M{x+6} {y-26}h14l-2 18q-5 6-10 0Z" fill="#fff0be" opacity=".9"/>'
                        f'<path d="M{x-13} {y-8}v20M{x+13} {y-8}v20M{x-20} {y+12}h14M{x+6} {y+12}h14" stroke="#fff0be" stroke-width="3"/>')
moments = "\n".join([
 bulbs(10, 590, 40, 22, 14),
 polaroid(150, 74, -8, "rose", heart(150, 134, 1.3)),
 polaroid(300, 84, 3, "gv", '<path d="M300 116l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3Z" fill="#fff7d8" opacity=".9"/>'),
 polaroid(450, 74, 9, "rose", glasses(450, 140)),
 '<path d="M0 360V320q300-30 600 0v40Z" fill="#190d09"/>',
 roses([(60, 330, .8), (540, 330, .8), (300, 336, .7)]),
 candle(110, 344, 40, "f3"), candle(490, 344, 40, "f2"),
])

for name, body, kw in [("rsvp", rsvp, {}), ("programme", prog, {"lamp": False}), ("details", details, {}),
                       ("share", share, {}), ("moments", moments, {"beam": False, "sides": False, "tbl": False, "lamp": False})]:
    (OUT / f"{name}.svg").write_text(frame(body, name, **kw), encoding="utf-8")
print("ok")
