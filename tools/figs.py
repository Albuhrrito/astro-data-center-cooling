"""Geometry helpers and the five chapter figures. Output is static SVG markup."""

def f(x):
    s = f"{x:.1f}"
    return s[:-2] if s.endswith(".0") else s


def offset_path(pts, r, d):
    """Orthogonal polyline -> path offset sideways by d, with rounded corners."""
    n = len(pts)
    dirs = []
    for a, b in zip(pts, pts[1:]):
        dx, dy = b[0] - a[0], b[1] - a[1]
        l = abs(dx) + abs(dy)
        dirs.append((dx / l, dy / l))
    nor = [(dy, -dx) for dx, dy in dirs]
    out = [f"M{f(pts[0][0] + d * nor[0][0])} {f(pts[0][1] + d * nor[0][1])}"]
    for i in range(1, n - 1):
        (d1, d2), (n1, n2) = (dirs[i - 1], dirs[i]), (nor[i - 1], nor[i])
        cx, cy = pts[i][0] + d * (n1[0] + n2[0]), pts[i][1] + d * (n1[1] + n2[1])
        cross = d1[0] * d2[1] - d1[1] * d2[0]
        rr = r + d * (1 if cross > 0 else -1)
        out.append(f"L{f(cx - d1[0] * rr)} {f(cy - d1[1] * rr)}")
        out.append(f"A{f(rr)} {f(rr)} 0 0 {1 if cross > 0 else 0} {f(cx + d2[0] * rr)} {f(cy + d2[1] * rr)}")
    out.append(f"L{f(pts[-1][0] + d * nor[-1][0])} {f(pts[-1][1] + d * nor[-1][1])}")
    return "".join(out)


MASKS = [0]


def pipe(pts, r=0, step=4, cls="", stroke=None, draw=None, n=5, pulse=True):
    """Five parallel strokes. draw=(delay, seconds) fills them on play, all five level, through a mask."""
    k = (n - 1) / 2
    st = f' stroke="{stroke}"' if stroke else ""
    ps = "".join(f'<path d="{offset_path(pts, r, (i - k) * step)}"/>' for i in range(n))
    if not draw:
        return f'<g class="{cls}"{st}>{ps}</g>'
    MASKS[0] += 1
    m, mid = f"m{MASKS[0]}", offset_path(pts, r, 0)
    out = (f'<mask id="{m}" maskUnits="userSpaceOnUse" x="-20" y="-140" width="900" height="900"><g class="draw" style="--dl:{draw[0]}s;--d:{draw[1]}s">'
           f'<path pathLength="1" d="{mid}" style="stroke:#fff;stroke-width:{step * (n - 1) + 6}"/></g></mask><g mask="url(#{m})"><g class="{cls}"{st}>{ps}</g></g>')
    if pulse:  # beads that keep running once the pipe is full
        out += f'<path class="pulse" style="--dl:{draw[0] + draw[1] * .85:.2f}s" d="{mid}"/>'
    return out


def pt(n, x, y, rot=0):
    r = f" rotate({rot})" if rot else ""
    return (f'<g class="pt" data-n="{n}" transform="translate({f(x)} {f(y)}){r}"><g>'
            f'<circle r="12"/><text dy="4.7">{n}</text></g></g>')


def text(x, y, s, anchor="start", cls=""):
    a = f' text-anchor="{anchor}"' if anchor != "start" else ""
    c = f' class="{cls}"' if cls else ""
    return f'<text x="{f(x)}" y="{f(y)}"{a}{c}>{s}</text>'


def rect(x, y, w, h, rx=4, cls="ln"):
    return f'<rect class="{cls}" x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(rx)}"/>'


def chev(x, y, right=True, cls="ln"):
    s = 6 if right else -6
    return f'<path class="{cls}" d="M{f(x - s)} {f(y - 7)}L{f(x + s)} {f(y)}L{f(x - s)} {f(y + 7)}"/>'


def svg(vw, vh, title, body, extra=""):
    return (f'<svg viewBox="0 0 {vw} {vh}" role="img" aria-label="{title}"{extra}>\n{body}\n</svg>')


def grad(id_, x1, x2, stops, y1=0, y2=0):
    s = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return (f'<linearGradient id="{id_}" gradientUnits="userSpaceOnUse" x1="{x1}" x2="{x2}" y1="{y1}" y2="{y2}">{s}</linearGradient>')


COOL, MID, HOT = "var(--cool)", "var(--warm)", "var(--hot)"


# ---------------------------------------------------------------- hero plate
def hero():
    xs = [75, 145, 215, 285, 355]
    top, bot = 112, 398
    pts = [(xs[0], -120), (xs[0], bot), (xs[1], bot), (xs[1], top), (xs[2], top), (xs[2], bot),
           (xs[3], bot), (xs[3], top), (xs[4], top), (xs[4], 516), (469, 516), (469, 620)]
    b = ["<defs>" + grad("hg", 75, 355, [(0, COOL), (.5, MID), (1, HOT)]) + "</defs>"]
    b.append(rect(20, 64, 390, 384, 22, "plate"))
    b.append(rect(31, 75, 368, 362, 14, "plate2"))
    for x, y in ((48, 92), (382, 92), (48, 420), (382, 420)):
        b.append(f'<circle class="ln thin" cx="{x}" cy="{y}" r="6"/>')
    b.append(pipe(pts, 35, 5, "base"))
    b.append(pipe(pts, 35, 5, "flow", "url(#hg)", draw=(0.3, 4.2), pulse=False))
    b.append(text(98, 34, "Cool in"))
    b.append(text(337, 492, "Hot out", "end"))
    return svg(480, 620, "A cold plate seen from above. Coolant enters cool at the top left, winds through the plate and leaves hot at the bottom right.",
               "\n".join(b))


# ---------------------------------------------------------------- 1 cold plate
def cold():
    xs = [150, 215, 280, 345, 410]
    top, bot = 118, 372
    pts = [(xs[0], 6), (xs[0], bot), (xs[1], bot), (xs[1], top), (xs[2], top), (xs[2], bot),
           (xs[3], bot), (xs[3], top), (xs[4], top), (xs[4], 484)]
    b = ["<defs>" + grad("cg", 150, 410, [(0, COOL), (.5, MID), (1, HOT)]) + "</defs>"]
    b.append(rect(98, 68, 364, 354, 20, "plate"))
    b.append(rect(108, 78, 344, 334, 13, "plate2"))
    b.append(pipe(pts, 32.5, 4, "base"))
    b.append(pipe(pts, 32.5, 4, "flow", "url(#cg)", draw=(0.2, 4.2)))
    b.append(text(170, 36, "Cool in"))
    b.append(text(392, 466, "Hot out", "end"))
    for i in range(5):
        b.append(pt(i + 1, 98, 121 + i * 62))
        b.append(pt(i + 6, 462, 121 + i * 62))
    return svg(560, 490, "Cold plate diagram. Coolant enters cool, winds through the plate and leaves hot. Ten numbered points around the plate match the list of tests.",
               "\n".join(b))


# ---------------------------------------------------------------- 2 quick disconnect
def quick():
    y, W = 210, 560
    b = []
    b.append(pipe([(0, y), (175, y)], 0, 4, "tube"))
    b.append(rect(50, y - 50, 46, 100, 4))
    b.append(rect(96, y - 70, 36, 140, 4))
    b.append(rect(132, y - 92, 104, 184, 6, "ln fillw"))
    b.append(rect(170, y - 52, 66, 104, 2, "ln thin"))
    for x in (61, 73, 85):
        b.append(f'<path class="ln thin" d="M{x} {y-50}V{y+50}"/>')
    b.append(pipe([(50, y), (170, y)], 0, 4, "tube"))
    b += [pt(1, 73, y - 50), pt(6, 114, y + 70), pt(2, 184, y - 92), pt(7, 184, y + 92)]
    p = [rect(324, y - 47, 64, 94, 3, "ln acc fillw"), rect(388, y - 64, 22, 128, 3, "ln acc fillw"),
         rect(410, y - 80, 48, 160, 6, "ln acc fillw"), rect(458, y - 47, 44, 94, 2, "ln acc fillw"),
         f'<path class="ln thin acc" d="M337 {y-47}V{y+47}"/>']
    for x in (467, 476, 485, 494):
        p.append(f'<path class="ln thin acc" d="M{x} {y-47}V{y+47}"/>')
    p.append(rect(502, y - 118, 300, 236, 8, "ln fillw"))
    p.append(pipe([(338, y), (740, y)], 0, 4, "tube acc"))
    p += [pt(4, 362, y - 47), pt(5, 480, y - 47), pt(9, 434, y + 80), pt(10, 534, y + 118)]
    b.append('<g class="qd-plug">' + "".join(p) + "</g>")
    b.append(pipe([(0, y), (W, y)], 0, 4, "qd-flow"))
    b.append('<g class="qd-gap">' + text(280, y - 34, "Plug in", "middle")
             + f'<path class="ln" d="M312 {y-18}H248M256 {y-25}L248 {y-18}L256 {y-11}"/>'
             + f'<path class="ln" d="M248 {y+18}H312M304 {y+11}L312 {y+18}L304 {y+25}"/>'
             + text(280, y + 47, "Unplug", "middle") + "</g>")
    b.append(f'<path class="qd-drip" d="M280 {y+76}c6 9 9 13 9 18a9 9 0 0 1-18 0c0-5 3-9 9-18z"/>')
    b += [pt(3, 280, y - 118), pt(8, 280, y + 172)]
    return svg(W, 410, "Quick disconnect diagram. The plug slides into the socket, coolant flows through, then it unplugs and one drip falls. Ten numbered points match the list of tests.",
               "\n".join(b))


# ---------------------------------------------------------------- 3 coolant loop
def loop():
    hy, cy = 118, 392
    b = []
    b.append(rect(14, 62, 92, 386, 8))
    for i in range(8):
        b.append(rect(24, 75 + i * 46, 72, 36, 3, "ln thin" + (" acc" if i % 2 else "")))
    # hot run
    b.append(pipe([(106, hy), (412, hy)], 0, 4, "base"))
    b.append(pipe([(106, hy), (412, hy)], 0, 4, "", HOT, draw=(0.1, 1.2)))
    # cool run
    b.append(pipe([(412, cy), (106, cy)], 0, 4, "base"))
    b.append(pipe([(412, cy), (106, cy)], 0, 4, "", COOL, draw=(2.3, 1.6)))
    # building water
    b.append(pipe([(600, hy), (482, hy)], 0, 4, "base"))
    b.append(pipe([(600, hy), (482, hy)], 0, 4, "", COOL, draw=(1.1, .6)))
    b.append(pipe([(482, cy), (600, cy)], 0, 4, "base"))
    b.append(pipe([(482, cy), (600, cy)], 0, 4, "", MID, draw=(1.7, .6)))
    # hoses
    for yy in (hy, cy):
        b.append(rect(106, yy - 15, 10, 30, 2, "ln fillw"))
        b.append(rect(154, yy - 15, 10, 30, 2, "ln fillw"))
        for x in range(121, 152, 6):
            b.append(f'<path class="ln thin" d="M{x} {yy-12}V{yy+12}"/>')
    # welds
    for x in (212, 272):
        b.append(f'<path class="ln" d="M{x-3} {hy-15}q7 15 0 30M{x+4} {hy-15}q7 15 0 30"/>')
    # flange with studs
    b.append(rect(326, hy - 24, 9, 48, 2, "ln fillw") + rect(338, hy - 24, 9, 48, 2, "ln fillw"))
    b.append(f'<path class="ln thin" d="M320 {hy-17}H353M320 {hy+17}H353"/>')
    # heat exchanger
    b.append(rect(412, 74, 70, 362, 6, "ln fillw"))
    for x in range(424, 476, 9):
        b.append(f'<path class="ln thin acc" d="M{x} 84V426"/>')
    # valve
    b.append(f'<path class="ln fillw" d="M170 {cy-15}L198 {cy+15}V{cy-15}L170 {cy+15}ZM184 {cy}V{cy-26}M173 {cy-26}H195"/>')
    # pump
    b.append(f'<circle class="ln fillw" cx="246" cy="{cy}" r="32"/>')
    blades = "".join(f'<path class="ln acc" transform="rotate({a})" d="M0 -5C8 -9 9 -18 3 -25"/>' for a in range(0, 360, 60))
    b.append(f'<g transform="translate(246 {cy})"><g class="spin">{blades}</g><circle class="ln fillw" r="5"/></g>')
    # reservoir
    b.append(rect(294, cy - 31, 78, 62, 12, "ln fillw"))
    for dy in (-6, 7, 20):
        b.append(f'<path class="ln thin acc" d="M304 {cy+dy}q7 -7 14.5 0t14.5 0t14.5 0t14.5 0"/>')
    # arrows
    b.append(chev(236, hy) + chev(380, hy) + chev(392, cy, False) + chev(530, hy, False) + chev(548, cy))
    b.append(text(122, 164, "Hot coolant leaves") + text(122, 184, "the servers"))
    b.append(text(246, cy - 46, "Pump", "middle") + text(333, cy - 46, "Reservoir", "middle"))
    b.append(text(402, 246, "Heat", "end") + text(402, 266, "exchanger", "end"))
    b.append(text(541, 246, "Building", "middle") + text(541, 266, "water", "middle"))
    for n, x, yy in ((1, 136, hy - 26), (2, 212, hy - 26), (3, 272, hy - 26), (4, 336, hy - 36), (5, 447, 74),
                     (6, 136, cy + 27), (7, 184, cy + 27), (8, 246, cy + 34), (9, 333, cy + 33), (10, 447, 436)):
        b.append(pt(n, x, yy))
    return svg(600, 468, "Coolant loop diagram. Hot coolant leaves the servers, gives its heat to building water in the heat exchanger, and returns through the reservoir and pump. Ten numbered points match the list of tests.",
               "\n".join(b))


# ---------------------------------------------------------------- 4 power
def power():
    cy = 112
    b = []
    A = "var(--c)"
    b.append(rect(14, cy - 38, 62, 76, 6))
    for x in (33, 45, 57):
        b.append(f'<path class="ln" d="M{x} {cy-14}V{cy+14}"/>')
    b.append(rect(76, cy - 18, 24, 36, 3, "ln"))
    # cable: straight, twist, straight
    b.append(pipe([(100, cy), (158, cy)], 0, 4, "base") + pipe([(222, cy), (350, cy)], 0, 4, "base"))
    b.append(pipe([(100, cy), (158, cy)], 0, 4, "", A, draw=(.1, .3)))
    tw = ""
    for i in range(5):
        o = (i - 2) * 4
        tw += (f'<path pathLength="1" d="M158 {f(cy+o)}C174 {f(cy+o)} 174 {f(cy-o*1.6)} 190 {f(cy-o*1.6)}S206 {f(cy+o)} 222 {f(cy+o)}"/>')
    b.append(f'<g class="base">{tw}</g><g class="draw" stroke="{A}" style="--dl:.4s;--d:.35s">{tw}</g>')
    b.append(pipe([(222, cy), (350, cy)], 0, 4, "", A, draw=(.75, .6)))
    # glows at the joints
    for x, y, dl in ((420, cy, 1.4), (300, 352, 3.0), (372, 352, 2.8)):
        b.append(f'<circle class="glow" cx="{x}" cy="{y}" r="36" style="--dl:{dl}s"/>')
    b.append(rect(350, cy - 26, 58, 52, 5, "ln fillw"))
    for dy in (-15, 0, 15):
        b.append(rect(372, cy + dy - 4.5, 28, 9, 2, "ln thin"))
    b.append(f'<path class="ln acc" d="M408 {cy-14}H430M408 {cy}H430M408 {cy+14}H430"/>')
    b.append(rect(430, cy - 34, 16, 68, 3, "ln fillw"))
    # shelf
    b.append(rect(446, 40, 140, 392, 8))
    for i in range(6):
        y = 52 + i * 62.5
        b.append(rect(456, y, 120, 54, 4, "ln thin"))
        for k in range(7):
            b.append(f'<path class="ln thin acc" d="M{468+k*8} {f(y+14)}V{f(y+40)}"/>')
        b.append(f'<circle class="lamp" cx="560" cy="{f(y+27)}" r="5" style="--dl:{1.5+i*.12:.2f}s"/>')
    # connector
    b.append(pipe([(446, 352), (434, 352)], 0, 4, "", A))
    b.append(rect(420, 298, 14, 108, 2, "ln fillw"))
    b.append(rect(324, 308, 96, 88, 5, "ln fillw"))
    for yy in (330, 374):
        for x in (340, 361, 382, 403):
            b.append(f'<circle class="ln thin" cx="{x}" cy="{yy}" r="7"/><circle class="ln thin" cx="{x}" cy="{yy}" r="2.5"/>')
    b.append('<path class="ln" d="M324 316H306C294 316 292 324 280 326L268 319M324 388H306C294 388 292 380 280 378L268 385"/>')
    # busbar
    b.append(rect(134, 328, 168, 15, 2, "ln acc") + rect(134, 361, 168, 15, 2, "ln acc"))
    b.append(f'<g class="draw" stroke="{A}" style="--dl:2.9s;--d:1.1s;stroke-width:5"><path pathLength="1" d="M302 335.5H134"/><path pathLength="1" d="M302 368.5H134"/></g><path class="pulse" style="--dl:4s" d="M302 335.5H134M302 368.5H134"/>')
    b.append(chev(210, 352, False))
    # servers
    for i in range(5):
        y = 292 + i * 25
        b.append(rect(14, y, 104, 19, 3, "ln thin"))
        b.append(f'<path class="ln thin" d="M26 {f(y+9.5)}H70"/><circle class="lamp" cx="106" cy="{f(y+9.5)}" r="3.5" style="--dl:{4.0+i*.1:.1f}s"/>')
    b.append(text(14, 170, "Building") + text(14, 190, "power"))
    b.append(text(286, 154, "Power cable", "middle") + text(379, 166, "Plug", "middle"))
    b.append(text(434, 222, "Power", "end") + text(434, 242, "shelf", "end"))
    b.append(text(434, 284, "Power connector", "end") + text(134, 314, "Copper busbar") + text(14, 278, "Servers"))
    for n, x, y in ((1, 88, cy - 18), (2, 190, cy - 18), (3, 286, cy - 18), (4, 379, cy - 26), (5, 438, cy - 34),
                    (6, 262, 392), (7, 300, 392), (8, 346, 402), (9, 388, 402), (10, 427, 414)):
        b.append(pt(n, x, y))
    return svg(600, 444, "Power diagram. Current runs from building power through a cable and plug to the power shelf, then through the power connector and copper busbar to the servers. The joints warm up. Ten numbered points match the list of tests.",
               "\n".join(b))


# ---------------------------------------------------------------- 5 racks
def rackbox(x, y, w, h, n, pulled=None, casters=True):
    b = [rect(x, y, w, h, 7, "ln fillw")]
    gap = (h - 12) / n
    for i in range(n):
        u = (rect(x + 8, y + 8 + i * gap, w - 16, gap - 6, 2, "ln thin fillw")
             + f'<circle class="dot" cx="{f(x+w-15)}" cy="{f(y+8+i*gap+(gap-6)/2)}" r="1.8"/>')
        if pulled == i:
            u = f'<g class="rk-pull">{u}</g>'
        b.append(u)
    if casters:
        for cx in (x + 16, x + w - 16):
            b.append(f'<circle class="ln fillw" cx="{f(cx)}" cy="{f(y+h+8)}" r="8"/>')
    return "".join(b)


def racks():
    b = []
    F1, F2 = 222, 462
    b.append(pipe([(0, F1 + 9), (600, F1 + 9)], 0, 3.4, "floor") + pipe([(0, F2 + 9), (600, F2 + 9)], 0, 3.4, "floor"))
    # 1 shipping
    b.append('<path class="ln" d="M44 206H156M44 222H156M48 206V222M100 206V222M152 206V222"/>')
    b.append('<g class="rk-shake">' + rackbox(54, 72, 92, 134, 7, casters=False) + pt(1, 100, 72) + pt(6, 66, 204) + "</g>")
    b.append('<path class="ln thin rk-marks" d="M40 104q-9 17 0 34t0 34M29 112q-7 13 0 26t0 26M160 104q9 17 0 34t0 34M171 112q7 13 0 26t0 26"/>')
    # 2 ramp
    b.append(f'<path class="ln" d="M212 {F1}H402V{F1-33.5}Z"/>' + text(410, F1 - 5, "10°"))
    b.append('<g transform="translate(309 204.9) rotate(-10)"><g class="rk-roll">' + rackbox(-46, -150, 92, 134, 7)
             + pt(2, 0, -150, 10) + pt(7, -30, -8, 10) + "</g></g>")
    # 3 latch
    b.append(rackbox(478, 72, 92, 134, 7, pulled=3) + pt(3, 524, 72) + pt(8, 494, 214))
    b.append('<path class="ln" d="M438 142H414M422 135L414 142L422 149"/>')
    # 4 tilt
    b.append('<rect class="ln thin dash" x="116" y="312" width="92" height="134" rx="7"/>')
    b.append('<g class="rk-tiltl"><g class="rk-tiltr">' + rackbox(116, 312, 92, 134, 7) + pt(4, 162, 312, -10) + pt(9, 128, 446, -10) + "</g></g>")
    # 5 full load
    b.append('<g class="rk-press">' + rackbox(330, 312, 190, 134, 7) + pt(5, 425, 312) + pt(10, 504, 454) + "</g>")
    b.append('<path class="ln rk-arrows" d="M372 266V298M364 290L372 298L380 290M478 266V298M470 290L478 298L486 290"/>')
    return svg(600, 482, "Five rack tests side by side: shaken on a pallet, rolled up a 10 degree ramp, a tray pulled against its latch, tilted 10 degrees, and loaded from above. Ten numbered points match the list of tests.",
               "\n".join(b))


# ---------------------------------------------------------------- time to ready
def timeline():
    """2.5 years to 1 year at one scale: 0-700 and 700-980. Five loops are the five rounds."""
    b = []
    y, R = 150, 38
    for k in range(5):
        o = (k - 2) * 4
        d = f"M0 {f(y+o)}"
        for i in range(5):
            cx = 100 + i * 125
            r = R + o
            # come in along the line, once around, carry on
            d += f"L{cx} {f(y+o)}A{f(r)} {f(r)} 0 1 0 {f(cx-.1)} {f(y+o)}"
        d += f"L700 {f(y+o)}"
        b.append(f'<path d="{d}"/>')
    strokes = '<g class="tl-a">' + "".join(b) + "</g>" + pipe([(700, y), (960, y)], 0, 4, "tl-b")
    out = [f'<g class="bed">{strokes}</g><g class="fill">{strokes}</g>']  # grey, and lit on top
    for i in range(5):
        out.append(f'<circle class="stop" cx="{100+i*125}" cy="{y-2*R}" r="8"/>')
    out.append(f'<circle class="stop" cx="700" cy="{y}" r="8"/><circle class="stop end" cx="972" cy="{y}" r="11"/>')
    out.append(text(1008, y - 26, "Ready", "end", "big"))
    return svg(1010, 178, "Timeline drawn to scale. Two and a half years of prototypes with five loops for five rounds, then one year or more to qualify, then ready.",
               "\n".join(out))
