"""Builds index.html and why-astro.html. Plain Python, nothing to install:
  python tools/build.py
Words and numbers are in this file, drawings in figs.py, spec data in specs.json (from make_specs.py).
"""
import base64, hashlib, html, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import figs
from figs import f

ROOT = pathlib.Path(__file__).resolve().parent.parent
SPECS = json.loads((ROOT / "tools/specs.json").read_text(encoding="utf-8"))
e = lambda s: html.escape(s, quote=False).replace("'", "’")
MAIL = "sales@astrotestlab.com"

CH = [
    dict(id="cold-plates", c="copper", nav="Cold plates", name="Cold plates, manifolds and hoses", word="Pressurized.",
         sub=["The closest parts to the chip.", "We push brazes, welds and crimps until they break, then we look inside."],
         lead=["Coolant takes the heat away only if the joints hold.", "We test the joint, the part and the metal."],
         fig=figs.cold, secs="cold",
         tests=[("Leak", "Helium, 5 to 10 minutes"), ("Pressure hold", "3x maximum pressure, 2 minutes"), ("Burst", "Raised slowly to failure"),
                ("Cooling and flow", "45°C coolant, 6 or more flow rates"), ("Fitting pull", "30 N for 5 seconds"),
                ("Hot and cold", "−40 to 70°C, 72 hours each"), ("Shock and vibration", "Shaken to the product's limits"),
                ("Corrosion", "8 hours of salt fog"), ("Cleanliness", "Flushed, then particles sized"), ("Braze quality", "Sliced, polished, checked for gaps")],
         head=dict(id="cold-plate-spec", name=None, nums=[("18", "mandatory tests")], spec="OCP Cold Plate v1.0.0"),
         prods=[("rack-manifold", "Rack manifold", "Feeds coolant to every tray.", ("5,000", "pressure cycles"), ("3x", "working pressure before burst"), "OCP Rack Manifold Guidelines"),
                ("blind-mate-manifold", "Blind-mate manifold", "Trays plug in on their own.", ("14 days", "heat aging at 87°C"), ("150 psig", "with 60°C water"), "OCP ORV3 BMM rev 1.0"),
                ("hoses", "Hoses and couplings", "Flexible lines with crimped ends.", ("4x", "working pressure before burst"), ("70 hours", "coolant soak"), "OCP hose best practices")],
         terms="A cold plate is a metal block that sits on the chip and carries its heat into the coolant. Psig is pressure in pounds per square inch above the surrounding air.",
         ask="Testing a cold plate, manifold or hose?", part="Cold plates, manifolds and hoses"),
    dict(id="quick-disconnects", c="plum", nav="Quick disconnects", name="Quick disconnects", word="Watertight.",
         sub=["The connectors that join and release live coolant.", "We count the cycles, the force and the drips."],
         lead=["Plugged and unplugged for years, beside live electronics.", "We find out how they seal, wear and break."],
         fig=figs.quick,
         tests=[("Burst", "Past 300 psi, then on until it fails"), ("Pressure hold", "100 psi for 3 minutes, no visible leak"), ("Connection force", "Pushed together at 0, 40 and 100 psi"),
                ("Flow", "25 to 150% of rated flow"), ("Helium leak", "Checked before and after hot and cold"), ("Shipping temps", "−40 and 70°C, 72 hours each"),
                ("Seal washout", "20 connects each way at twice the flow"), ("Drips", "No more than 0.02 to 0.07 mL"), ("Connection cycles", "Plugged in 5,000 times at 40 psi"),
                ("Running temps", "5 and 65°C at 100 psi, 72 hours each")],
         head=dict(id="uqd", name="Quick disconnect, UQD", nums=[("5,000", "connection cycles"), ("300 psi", "minimum burst")], spec="OCP UQD v2.0.0"),
         prods=[("mqd", "Mini quick disconnect, MQD", "Small enough for tight server trays.", ("5,000", "pressure pulses"), ("300 psi", "proof pressure"), "OCP MQD v1.0.0"),
                ("lqc", "Large quick connector, LQC", "A 1-inch coupling that feeds a whole rack.", ("0.15 mL", "maximum spill"), ("300 psig", "held for 3 minutes"), "OCP LQC v2.0.0"),
                ("pbmc", "Pivoting blind-mate, PBMC", "Joins by itself as the tray slides in.", ("667 N", "maximum join force"), ("300 psig", "held for 3 minutes"), "OCP PBMC v1.0"),
                ("bmqc", "Blind-mate connector, BMQC", "Joins by itself on Open Rack V3.", ("266 N", "maximum join force"), ("150 psig", "held for 3 minutes"), "OCP ORV3 BMQC, 2024")],
         terms="UQD stands for universal quick disconnect. Blind-mate means the two halves find each other without anyone guiding them by hand.",
         ask="Testing a quick disconnect?", part="Quick disconnects"),
    dict(id="coolant-distribution", c="blue", nav="CDUs", name="Coolant distribution", word="Relentless.",
         sub=["The pumps, tanks and pipes that run day and night.", "We push them until we know what gives first."],
         lead=["One coolant distribution unit (CDU) can feed many racks.", "We prove every joint first, then the whole unit."],
         fig=figs.loop,
         tests=[("Hose pull", "Pulled until it leaves the barb"), ("Weld look", "Color and shape inside the tube"), ("Weld quality", "Sliced, polished, checked for cracks"),
                ("Stud strength", "Threaded and welded studs, 8 of each"), ("Threadlock", "Glued threads turned until they break"), ("Burst", "Up to 500 psig, or until it fails"),
                ("Water hammer", "15 to 375 psig in quick hits"), ("Pressure cycling", "0 to 300 psig, over and over"), ("Pressure hold", "150 psig for 1 hour"),
                ("Helium leak", "Swept at 50 psig before anything else")],
         head=dict(id="cdu-joints", name="CDU joints and components", nums=[("10,000", "water hammer hits"), ("5,000", "pressure cycles")], spec="OCP Project Deschutes v1.0"),
         prods=[("cdu", "Liquid-to-liquid CDU", "Moves server heat into building water.", ("5°C", "approach temperature"), ("1.5 L/min", "rated flow per kW"), "OCP L2L CDU, 2024"),
                ("rpu", "Reservoir and pump unit, RPU", "Stores the coolant and keeps it moving.", ("175 psi", "held for 2 minutes"), ("50 cycles", "from −20 to 70°C"), "OCP RPU v1.0"),
                ("rear-door", "Rear door heat exchanger", "Cools hot air as it leaves the rack.", ("3x", "working pressure"), ("22°", "tilt"), "OCP Door HX rev 1.0.1"),
                ("immersion", "Immersion-cooled parts", "Cables and seals that live in cooling fluid.", ("14 days", "soaked at 80°C"), ("48 hours", "in boiling fluid"), "OCP Immersion v1.5.0")],
         terms="Water hammer is a sudden pressure spike, like the bang when a valve snaps shut. Approach temperature is the gap between the coolant leaving the CDU and the building water coming in.",
         ask="Testing a CDU, pump, tank or pipe?", part="Coolant distribution"),
    dict(id="power", c="brass", nav="Power Connectors", name="Power", word="Energized.",
         sub=["2,000 amps, kept cool.", "We test the connectors and cables that power an AI rack."],
         lead=["A lot of current runs between the wall and the servers.", "We test every joint, because that's where the heat builds."],
         fig=figs.power,
         tests=[("Cord pull", "Pulled 25 times from two angles"), ("Cord twist", "Twisted for 1 minute, 2 mm of give allowed"), ("High voltage", "5,000 V DC for 90 seconds"),
                ("Crimp quality", "Sliced open and checked for gaps"), ("Plug cycles", "25 times in and out, then the pins checked"), ("Contact wear", "Sliced to measure the plating left"),
                ("Resistance", "Measured new, then again after aging"), ("Vibration", "15 minutes in each of 3 directions"), ("Heat rise", "Full current, under 30°C hotter"),
                ("Corrosion", "Salt fog for 48 hours")],
         head=dict(id="power-numbers", name=None, nums=[("500 hours", "of heat aging at 125°C"), ("50 g", "shock, 18 hits")], spec=None),
         prods=[("power-cable", "Rack power cable", "Brings building power to the rack.", ("60 A", "rated current"), ("25 pulls", "at 100 N each"), "OCP ORv3 AC Whip rev 1.1.0"),
                ("power-connector", "Rack power connector", "Joins the power shelf to the busbar.", ("2,000 A", "full current"), ("10 cycles", "from −55 to 85°C"), "OCP ORv3 HPR rev 1.0.0")],
         terms="A busbar is a solid metal bar that carries power to every server in the rack.",
         ask="Testing a power connector or cable?", part="Power"),
    dict(id="racks", c="steel", nav="Racks", name="Racks and frames", word="Unshakable.",
         sub=["3,000 pounds of AI rack, standing still.", "We load, roll and tilt it to prove the frame holds."],
         lead=["A loaded AI rack can weigh as much as a car.", "We test it from the truck to its spot on the floor."],
         fig=figs.racks,
         tests=[("Shipping", "Shaken for 2 hours, then dropped 6 inches"), ("Ramp", "Rolled up and down a 10° slope"), ("Latch strength", "Has to hold at least 400 N"),
                ("Tilt", "10° each way for 1 minute, no tipping"), ("Full load", "Loaded to the limit, then the bend measured"), ("Weld quality", "Sliced, polished, checked for cracks"),
                ("Rolling", "800 meters on concrete"), ("Caster crush", "Pressed past 1,400 pounds"), ("Screw threads", "Turned until the threads strip"),
                ("Ground path", "Checked after 48 hours of salt fog")],
         head=dict(id="rack-numbers", name=None, nums=[("4 miles", "of rolling on loaded casters"), ("10 days", "under load at 90°C")], spec=None),
         prods=[("open-rack-v3", "Open Rack V3 frame", "The standard open rack for AI servers.", ("1,400 lb", "crush on a caster"), ("800 m", "rolled on concrete"), "OCP Open Rack V3 rev 1.1"),
                ("meta-orv3", "Meta ORV3 frame", "The Meta version, brackets and all.", ("3,080 lb", "full rack load"), ("400 N", "latch hold"), "OCP Meta Frame V3 rev 1.3"),
                ("open-rack-wide", "Open Rack Wide, ORW", "Double width, for the largest systems.", ("8 Nm", "on frame threads"), ("48 hours", "in salt fog"), "OCP ORW v1.0.1"),
                ("nvidia-mgx", "NVIDIA MGX racks and trays", "Frame, trays and a liquid cooled busbar.", ("217 psig", "burst pressure"), ("50 cycles", "plugged in and out"), "OCP MGX v1.2.0")],
         terms="The ground path is the electrical route that carries a fault safely to ground. Corrosion at a joint can break it.",
         ask="Testing a rack, frame or tray?", part="Racks and frames"),
]

STOPS = [
    [("Cold plates", "cold-plate-spec"), ("Rack manifolds", "rack-manifold"), ("Blind-mate manifolds", "blind-mate-manifold"), ("Hoses and couplings", "hoses")],
    [("Universal", "uqd"), ("Mini", "mqd"), ("Large", "lqc"), ("Pivoting blind-mate", "pbmc"), ("Blind-mate", "bmqc")],
    [("CDU joints", "cdu-joints"), ("CDUs", "cdu"), ("Reservoirs and pumps", "rpu"), ("Rear door heat exchangers", "rear-door"), ("Immersion-cooled parts", "immersion")],
    [("Power connectors", "power-connector"), ("Power cables", "power-cable")],
    [("Rack frames", "open-rack-v3"), ("Double-wide frames", "open-rack-wide"), ("NVIDIA MGX racks", "nvidia-mgx"), ("Brackets and latches", "meta-orv3")],
]


def arcs(kind, stroke="var(--c)"):
    """Five concentric strokes, drawn in the direction the coolant runs: a grey set, and a lit set that fills over it."""
    O = (-10, -5, 0, 5, 10)
    d = {
        "uturn": [f"M0 {f(11-o)}A{f(75+o)} {f(75+o)} 0 0 1 0 {f(161+o)}" for o in O],   # half turn on the right
        "up": [f"M{f(75+o)} 0A{f(75+o)} {f(75+o)} 0 0 1 0 {f(75+o)}" for o in O],       # from above, round into the first row
        "down": [f"M86 {f(11+o)}A{f(75-o)} {f(75-o)} 0 0 0 {f(11+o)} 86" for o in O],   # out of the last row, down the page
        "branch": [f"M{f(11+o)} 0A{f(44-o)} {f(44-o)} 0 0 0 55 {f(44-o)}" for o in O],  # off the main line
    }[kind]
    return ('<g class="unlit">' + "".join(f'<path d="{x}"/>' for x in d) + f'</g><g class="lit" stroke="{stroke}">'
            + "".join(f'<path pathLength="1" d="{x}"/>' for x in d) + "</g>")


PIPE = '<i class="pipe" aria-hidden="true"></i>'


def cgrad(i, a, b):
    return f'<defs><linearGradient id="{i}" x1="0" x2="0" y1="0" y2="1"><stop offset=".15" stop-color="var(--{a})"/><stop offset=".85" stop-color="var(--{b})"/></linearGradient></defs>'


# ------------------------------------------------------------------ line map
def linemap():
    out = []
    for i, c in enumerate(CH):
        side = "l" if i % 2 == 0 else "r"
        prev = CH[i - 1]["c"] if i else "hot"
        turn = ""
        if i == 0:
            turn += '<svg class="turn up" viewBox="0 0 86 86" aria-hidden="true">' + arcs("up", "var(--copper)") + "</svg>"
        if i < 4:
            nxt = CH[i + 1]["c"]
            turn += (f'<svg class="turn half {side}" viewBox="0 0 86 172" aria-hidden="true">{cgrad("t%d" % i, c["c"], nxt)}'
                     f'{arcs("uturn", f"url(#t{i})")}</svg>')
        else:
            turn += '<svg class="turn down" viewBox="0 0 86 86" aria-hidden="true">' + arcs("down", "var(--steel)") + "</svg>"
        stops = "".join(f'<li><a href="#{h}">{e(t)}</a></li>' for t, h in STOPS[i])
        out.append(f'''        <li class="row" style="--c:var(--{c["c"]});--from:var(--{prev})">{PIPE}
          <h3><a href="#{c["id"]}">{e(c["name"])}</a></h3>
          <div class="strip" aria-hidden="true"></div>{turn}
          <ul class="stops">{stops}</ul>
        </li>''')
    return "\n".join(out)


def num(n):
    return f'<p class="num"><strong>{e(n[0])}</strong> <span>{e(n[1])}</span></p>'


# ------------------------------------------------------------------ shared pieces
def letters(w):
    """Each letter on its own so the word can move, read out as one word."""
    return f'<span class="sr">{w}</span><span aria-hidden="true">' + "".join(f'<i style="--i:{k}">{ch}</i>' for k, ch in enumerate(w)) + "</span>"


def reader(first):
    """The scrolling PDF window."""
    n = SPECS["pages"][first["id"]]
    return f'''        <div class="reader" data-doc="{first["id"]}" data-pages="{n}" style="--c:var(--{first["c"]})">
          <div class="reader-top">
            <h3>OCP documents</h3>
            <p class="reader-tools"><span class="count" aria-live="polite" hidden></span>
              <button type="button" class="zoom" data-z="-1" aria-label="Zoom out" hidden>−</button><button type="button" class="zoom" data-z="1" aria-label="Zoom in" hidden>+</button>
              <a class="lnk open" href="specs/{first["id"]}.pdf" target="_blank" rel="noopener">Open PDF</a></p>
          </div>
          <div class="reader-view" tabindex="0" role="region" aria-label="{e(first["name"])}, PDF pages" hidden></div>
        </div>'''


# the 3D model in each chapter: heading, words, what the slider does
MODELS = {
    "cold-plates": ("Open up a cold plate", "Cool water enters over the middle of the chip, splits both ways between copper fins thinner than a fingernail, and leaves hot. Take the plate apart and the water keeps its path.",
                    "Together to taken apart", "3D model of a cold plate on a chip, with its cover, flow guide, copper fins, screws and hoses."),
    "quick-disconnects": ("Plug it in yourself", "A spring holds a valve shut in each half. Push the halves together and each one opens the other. Pull them apart and both close, while the rack side keeps flowing.",
                          "Unplugged to plugged in", "3D model of a quick disconnect on a rack manifold. The two halves slide together."),
    "coolant-distribution": ("Look inside a CDU", "Hot coolant from the servers passes its heat to building water between thin steel plates. The two never mix. Two pumps then send the coolant back.",
                             "Pump speed", "3D model of a coolant distribution unit with its heat exchanger, two pumps, tank, filter and pipes."),
    "power": ("Clip onto the busbar", "Rows of copper springs grip both sides of the busbar, so the current is shared across many small contacts. Each contact is where heat can build.",
              "Unplugged to plugged in", "3D model of a rack power connector sliding onto a copper busbar."),
    "racks": ("Slide out a server tray", "Power comes down the copper busbar at the back. Coolant runs up one manifold and down the other. Each tray joins both as it slides in.",
              "Tray in to tray out", "3D model of an Open Rack V3 frame full of server trays."),
}


def model(c):
    h, words, lab, alt = MODELS[c["id"]]
    k = c["id"]
    v = 60 if k == "coolant-distribution" else 100 if k in ("quick-disconnects", "power") else 0
    return f'''        <div class="model">
          <div class="stage" data-stage="{k}" data-label="{alt} Drag or use the arrow keys to turn it."><p class="wait" role="status">Loading the 3D model</p><p class="no3d">This 3D model needs a browser with WebGL turned on. The drawing below shows the same part.</p></div>
          <div class="model-bar">
            <div><h3>{h}</h3><p>{words}</p></div>
            <div class="model-ctl">
              <label for="m-{k}">{lab}</label>
              <input type="range" id="m-{k}" min="0" max="100" value="{v}">
              <p class="acts"><button class="btn btn-o btn-s xray" type="button" aria-pressed="false">X-ray view</button> <button class="btn btn-o btn-s hold" type="button">Pause</button></p>
              <p class="hint">Drag to turn. Simplified from the real part, not a maker’s drawing.</p>
            </div>
          </div>
        </div>
'''


# ------------------------------------------------------------------ chapters
def chapter(i, c):
    prev = CH[i - 1]["c"] if i else "steel"
    tests = "\n".join(f'            <li data-n="{k+1}"><b>{k+1}</b><div><strong>{e(a)}</strong> <span>{e(b)}</span></div></li>' for k, (a, b) in enumerate(c["tests"]))
    h = c["head"]
    head = f'        <div class="head" id="{h["id"]}">\n'
    if h["name"]:
        head += f'          <h3 class="name">{e(h["name"])}</h3>\n'
    head += "          " + "".join(num(n) for n in h["nums"]) + "\n"
    if h["spec"]:
        head += f'          <p class="spec">{e(h["spec"])}</p>\n'
    head += "        </div>"
    prods = "\n".join(f'''            <li id="{p[0]}">
              <h3 class="name">{e(p[1])}</h3>
              <p>{e(p[2])}</p>
              <div class="nums">{num(p[3])}{num(p[4])}</div>
              <p class="spec">{e(p[5])}</p>
            </li>''' for p in c["prods"])
    return f'''
    <section class="sec chapter" id="{c["id"]}" style="--c:var(--{c["c"]});--from:var(--{prev})" aria-labelledby="{c["id"]}-h">
      <div class="wrap line">{PIPE}
        <header class="opener">
          <h2 id="{c["id"]}-h"><span class="word" data-word="{c["word"][:-1].lower()}">{letters(c["word"])}</span> <span class="topic">{e(c["name"])}</span></h2>
          <p class="big">{"<br> ".join(e(s) for s in c["sub"])}</p>
        </header>
        <p class="lead">{"<br> ".join(e(s) for s in c["lead"])}</p>
{model(c)}        <div class="bench">
          <figure class="fig" id="fig-{c["id"]}">
{c["fig"]()}
            <button class="again" type="button" hidden>Pause</button>
          </figure>
          <ol class="tests" aria-label="Ten tests for {e(c["name"].lower())}">
{tests}
          </ol>
        </div>
{head}
        <div class="branch" style="--n:{len(c["prods"])}">
          <svg class="elbow" viewBox="0 0 55 55" aria-hidden="true">{arcs("branch")}</svg>
          <ul class="prods">
{prods}
          </ul>
        </div>
        <p class="terms">{e(c["terms"])}</p>
        <p class="ask"><span>{e(c["ask"])}</span> <a class="btn" href="#contact" data-part="{e(c["part"])}">Talk to an engineer</a></p>
{reader(c)}
      </div>
    </section>'''


# ------------------------------------------------------------------ charts
KEY = '<ul class="key" aria-label="Colour key">' + "".join(f'<li style="--c:var(--{c["c"]})">{e({"CDUs": "Coolant distribution", "Power Connectors": "Power"}.get(c["nav"], c["nav"]))}</li>' for c in CH) + "</ul>"


def chart(cid, lo, hi, ticks, rows, unit):
    pc = lambda v: f"{(v - lo) / (hi - lo) * 100:.2f}%"
    t = "".join(f'<span style="left:{pc(v)}"{" class=zero" if v == 0 else ""}>{str(v).replace("-", "−")}{unit}</span>' for v in ticks)
    body = []
    for r in rows:
        if isinstance(r, str):
            body.append(f'          <li class="grp"><h4>{e(r)}</h4></li>')
            continue
        name, val, det, col, kind, a, b = r
        if kind == "bar":
            m = f'<i class="bar" style="left:{pc(a)};width:{(b-a)/(hi-lo)*100:.2f}%"></i>'
        elif kind == "held":
            m = f'<i class="tie" style="left:{pc(a)};width:{(b-a)/(hi-lo)*100:.2f}%"></i><i class="dot" style="left:{pc(a)}"></i><i class="dot" style="left:{pc(b)}"></i>'
        else:
            m = f'<i class="dot" style="left:{pc(a)}"></i>'
        body.append(f'          <li style="--c:var(--{col})"><p><strong>{e(name)}</strong> <span><b>{e(val)}</b>, {e(det)}</span></p><div class="plot" aria-hidden="true">{m}</div></li>')
    return f'''        <div class="chart fig" id="{cid}">
          <div class="ticks" aria-hidden="true">{t}</div>
          <ul>
''' + "\n".join(body) + "\n          </ul>\n        </div>"


TEMP = [
    ("Rack power connector", "−55 to 85°C", "10 cycles", "brass", "bar", -55, 85),
    ("Cold plate, hot and cold", "−40 to 70°C", "72 hours each", "copper", "held", -40, 70),
    ("Quick disconnect, shipping", "−40 and 70°C", "72 hours each", "plum", "held", -40, 70),
    ("Reservoir and pump unit", "−20 to 70°C", "50 cycles", "blue", "bar", -20, 70),
    ("Quick disconnect, running", "5 and 65°C", "72 hours each at 100 psi", "plum", "held", 5, 65),
    ("Cold plate, cooling and flow", "45°C", "coolant temperature", "copper", "dot", 45, 45),
    ("Blind-mate manifold, pressure", "60°C", "water at 150 psig", "copper", "dot", 60, 60),
    ("Immersion-cooled parts", "80°C", "soaked for 14 days", "blue", "dot", 80, 80),
    ("Blind-mate manifold, heat aging", "87°C", "for 14 days", "copper", "dot", 87, 87),
    ("Racks and frames, under load", "90°C", "for 10 days", "steel", "dot", 90, 90),
    ("Power, heat aging", "125°C", "for 500 hours", "brass", "dot", 125, 125),
]
PRES = [
    "Held or proof",
    ("Quick disconnect, UQD", "100 psi", "3 minutes", "plum", "bar", 0, 100),
    ("Blind-mate manifold", "150 psig", "with 60°C water", "copper", "bar", 0, 150),
    ("Blind-mate connector, BMQC", "150 psig", "3 minutes", "plum", "bar", 0, 150),
    ("CDU joints", "150 psig", "1 hour", "blue", "bar", 0, 150),
    ("Reservoir and pump unit", "175 psi", "2 minutes", "blue", "bar", 0, 175),
    ("Mini quick disconnect, MQD", "300 psi", "proof pressure", "plum", "bar", 0, 300),
    ("Large quick connector, LQC", "300 psig", "3 minutes", "plum", "bar", 0, 300),
    ("Pivoting blind-mate, PBMC", "300 psig", "3 minutes", "plum", "bar", 0, 300),
    "Burst",
    ("NVIDIA MGX racks and trays", "217 psig", "burst pressure", "steel", "bar", 0, 217),
    ("Quick disconnect, UQD", "300 psi", "minimum burst", "plum", "bar", 0, 300),
    ("CDU joints", "Up to 500 psig", "or until it fails", "blue", "bar", 0, 500),
    "Cycled",
    ("CDU joints, pressure cycling", "0 to 300 psig", "5,000 cycles", "blue", "bar", 0, 300),
    ("CDU joints, water hammer", "15 to 375 psig", "10,000 hits", "blue", "bar", 15, 375),
]

HEADSPEC = {
    "cold-plates": ("Cold plate", "cold-plate-spec", ("18", "mandatory tests"), ("3x", "maximum pressure, 2 minutes")),
    "quick-disconnects": ("Quick disconnect, UQD", "uqd", ("5,000", "connection cycles"), ("300 psi", "minimum burst")),
    "coolant-distribution": ("CDU joints and components", "cdu-joints", ("10,000", "water hammer hits"), ("5,000", "pressure cycles")),
}


def spectable():
    out = []
    cell = lambda n: f"<td><strong>{e(n[0])}</strong> {e(n[1])}</td>"
    for c in CH:
        rows = []
        if c["id"] in HEADSPEC:
            n, h, a, b = HEADSPEC[c["id"]]
            rows.append(f'<tr><th scope="row"><a href="#{h}">{e(n)}</a><span>{e(c["head"]["spec"])}</span></th>{cell(a)}{cell(b)}</tr>')
        for p in c["prods"]:
            rows.append(f'<tr><th scope="row"><a href="#{p[0]}">{e(p[1])}</a><span>{e(p[5])}</span></th>{cell(p[3])}{cell(p[4])}</tr>')
        out.append(f'            <tbody style="--c:var(--{c["c"]})">\n              <tr class="grp"><th colspan="3" scope="colgroup">{e(c["name"])}</th></tr>\n              ' + "\n              ".join(rows) + "\n            </tbody>")
    return "\n".join(out)


# ------------------------------------------------------------------ space diagram
PROPS = ["Pressure", "Seal", "Flow", "Heat", "Fatigue", "Load", "Vibration", "Impact"]
FLY = """Welded rocket vessels|Pressure, Seal
3D printed rocket vessels|Pressure, Fatigue
Propellant tanks|Pressure, Seal
Feed lines|Seal, Flow
Valves|Seal, Flow
Rocket fuel pumps|Flow, Fatigue
Impellers|Flow, Fatigue
Satellite cold plates|Pressure, Heat
Heat exchangers|Pressure, Heat
Engine chambers|Heat, Fatigue
3D printed rocket engines|Heat, Vibration
Space station brackets|Fatigue, Load
Satellite brackets|Load, Vibration
Launch platforms|Load
Lunar rover struts|Fatigue, Load
Lunar rover wheels|Load, Impact
Landing gear|Load, Impact
Drones and UAVs|Vibration, Impact
Martian parachutes|Load, Impact"""
AI = """Cold plates|Pressure, Heat|copper
Rack manifolds|Pressure, Fatigue|copper
Blind-mate manifolds|Pressure, Seal|copper
Hoses and couplings|Pressure, Seal|copper
Quick disconnects|Seal, Flow|plum
Mini quick disconnects|Seal, Impact|plum
Large quick connectors|Seal, Flow|plum
Blind-mate connectors|Seal, Fatigue|plum
Coolant pumps|Flow, Vibration|blue
CDU piping|Pressure, Fatigue|blue
Reservoirs|Pressure, Heat|blue
Rear door heat exchangers|Heat, Load|blue
Immersion-cooled parts|Heat|blue
Power connectors|Heat, Vibration|brass
Liquid cooled busbars|Pressure, Heat|brass
Power cables|Heat, Load|brass
Rack frames|Load, Impact|steel
Server trays|Load, Vibration|steel
Casters|Load|steel
Brackets and latches|Load, Impact|steel"""


def space():
    H = 680
    fly = [l.split("|") for l in FLY.splitlines()]
    ai = [l.split("|") for l in AI.splitlines()]
    yl = lambda i: (i + .5) * H / len(fly)
    yr = lambda i: (i + .5) * H / len(ai)
    ym = lambda q: (PROPS.index(q) + .5) * H / 8
    L = "".join(f'<path data-a="f{i}" data-p="{q}" d="M0 {f(yl(i))}C50 {f(yl(i))} 50 {f(ym(q))} 100 {f(ym(q))}"/>'
                for i, (n, qs) in enumerate(fly) for q in qs.split(", "))
    R = "".join(f'<path data-a="a{i}" data-p="{q}" style="--c:var(--{c})" d="M0 {f(ym(q))}C50 {f(ym(q))} 50 {f(yr(i))} 100 {f(yr(i))}"/>'
                for i, (n, qs, c) in enumerate(ai) for q in qs.split(", "))
    item = lambda k, i, n, qs, c="": f'              <li{c}><button type="button" data-a="{k}{i}" data-p="{qs}">{e(n)}<span class="has">: {qs.lower()}</span></button></li>'
    fl = "\n".join(item("f", i, n, qs) for i, (n, qs) in enumerate(fly))
    al = "\n".join(item("a", i, n, qs, f' style="--c:var(--{c})"') for i, (n, qs, c) in enumerate(ai))
    pl = "\n".join(f'              <li><button type="button" data-prop="{q}">{q}</button></li>' for q in PROPS)
    opts = "".join(f'<option value="a{i}">{e(n)}</option>' for i, (n, _, _) in enumerate(ai))
    svg = lambda p, c: f'<svg class="links {c}" viewBox="0 0 100 {H}" preserveAspectRatio="none" aria-hidden="true">{p}</svg>'
    return f'''        <div class="chooser" hidden>
          <label for="pick-part">Choose a part from the rack</label>
          <select id="pick-part">{opts}</select>
        </div>
        <div class="web fig" style="--h:{H}px">
          <div class="col fly">
            <h3 id="w1">What flies</h3>
            <ul aria-labelledby="w1">
{fl}
            </ul>
          </div>
          {svg(L, "lf")}
          <div class="col props">
            <h3 id="w2">What we test</h3>
            <ul aria-labelledby="w2">
{pl}
            </ul>
          </div>
          {svg(R, "rt")}
          <div class="col ai">
            <h3 id="w3">What cools, carries and powers AI</h3>
            <ul aria-labelledby="w3">
{al}
            </ul>
          </div>
        </div>
        <div class="shared" aria-live="polite"></div>'''


# ------------------------------------------------------------------ the page
BASE = "https://astrocoolinglab.com/"
MAIN = "https://astrotestlab.com/"
DESC = "ASTRO is a Los Angeles test lab for space and data center hardware. Send us your data center cooling sample, and we’ll help you get it ready for your customer."
HEAD_JS = "(d=>{d.className=matchMedia('(prefers-reduced-motion: reduce)').matches?'js':'js motion';try{if(localStorage.theme==='light')d.dataset.theme='light'}catch{}})(document.documentElement)"
MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.6A8.8 8.8 0 0 1 9.4 3.5a8.8 8.8 0 1 0 11.1 11.1z"/></svg>'
opts = "".join(f"<option>{e(c['part'])}</option>" for c in CH) + "<option>Something else</option>"

# each file's address carries a fingerprint of its contents, so a browser can never pair this page with an old copy
def v(name):
    data = (ROOT / name).read_bytes().replace(b"\r\n", b"\n")
    return f"{name}?v={hashlib.sha256(data).hexdigest()[:10]}"


IMPORTS = json.dumps({"imports": {f"./{n}": f"./{v(n)}" for n in ("js/stage.js", "js/models.js", "js/vendor/three.min.js")}})

def head(title, desc, url, share, extra=""):
    return f'''<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <!-- Hidden from search engines until ASTRO approves the site. Remove this line in tools/build.py to make it searchable. -->
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#0F232C">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{share}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{BASE}img/share.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="img/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{v("css/site.css")}">
  <script>{HEAD_JS}</script>
{extra}  <script src="{v("js/site.js")}" defer></script>
  <script type="module" src="{v("js/analytics.js")}"></script>
</head>
'''


# header and footer, the same on both pages. home is "" on the catalog and "./" elsewhere
def top(home):
    parts = "".join(f'<li><a href="{home}#{c["id"]}" style="--c:var(--{c["c"]})">{e(c["nav"])}</a></li>' for c in CH)
    here = ' aria-current="page"' if home else ""
    return f'''  <a class="skip" href="#main">Skip to content</a>
  <header class="top">
    <div class="wrap">
      <a class="logo" href="{MAIN}" aria-label="ASTRO main site"><img src="img/astro-wordmark-black.svg" alt="ASTRO" width="560" height="132"></a>
      <button class="theme" type="button" role="switch" aria-checked="true" aria-label="Dark mode" title="Dark mode" hidden>{MOON}<i></i></button>
      <a class="btn btn-s" href="{home}#contact">Contact</a>
      <details class="menu">
        <summary><i class="bars" aria-hidden="true"></i>Menu</summary>
        <nav aria-label="Site">
          <ul class="menu-parts">{parts}</ul>
          <ul>
            <li><a href="{home}#all-specs">All specs</a></li>
            <li><a href="{home}#space">Tested for space</a></li>
            <li><a href="why-astro.html"{here}>Why ASTRO</a></li>
          </ul>
          <a class="menu-main" href="{MAIN}">astrotestlab.com <span>ASTRO’s main site</span></a>
        </nav>
      </details>
    </div>
  </header>'''


def foot(home, contact):
    return f'''  <footer class="foot">
    <div class="wrap">
      <a href="{MAIN}" aria-label="ASTRO main site"><img src="img/astro-mark-black.svg" alt="ASTRO" width="339" height="348" loading="lazy"></a>
      <p>ISO/IEC 17025 accredited. AS9100 and ISO 9001 certified.<br><a class="lnk" href="{(home or "./") if home else "why-astro.html"}">{"Data center cooling catalog" if home else "Why ASTRO"}</a></p>
      <p><a class="lnk" href="mailto:{MAIL}">{MAIL}</a><br><a class="lnk" href="{MAIN}">astrotestlab.com</a><br><a class="lnk" href="{MAIN}privacy">Privacy</a></p>
    </div>
  </footer>
  <nav class="callbar" aria-label="Contact"><a class="btn" href="{contact}">Talk to an engineer</a></nav>
'''


page = head("ASTRO Data Center Cooling Catalog 2027", DESC, BASE, "Chill. ASTRO Data Center Cooling Catalog 2027",
            f'  <script type="importmap">{IMPORTS}</script>\n') + f'''<body>
{top("")}

  <main id="main">
    <section class="hero" id="top">
      <div class="wrap">
        <div class="hero-text">
          <h1>Chill.</h1>
          <p class="big">{DESC}</p>
          <p class="acts"><a class="btn" href="#contact">Book 30 minutes to talk</a> <a class="lnk" href="#parts">Find your part</a></p>
          <p class="certs">ISO/IEC 17025 accredited. AS9100 and ISO 9001 certified.</p>
        </div>
        <figure class="fig hero-fig" data-auto>
{figs.hero()}
        </figure>
      </div>
    </section>

    <section class="map" id="parts" aria-labelledby="parts-h">
      <div class="wrap">
        <div class="map-head">{PIPE}
          <p class="over">Making AI Cool</p>
          <h2 id="parts-h">From the chip to the rack.</h2>
          <p class="big">Test plans built from OCP specs</p>
          <p class="terms">OCP, the Open Compute Project, is an industry group that shares open designs and test requirements for data center hardware.</p>
        </div>
        <ol class="rows">
{linemap()}
        </ol>
        <p class="other">{PIPE}Don’t see your part? If it holds pressure, moves heat or carries load, <a class="lnk" href="#contact" data-part="Something else">ask us</a>.</p>
      </div>
    </section>

    <section class="sec why" id="why" style="--c:var(--steel);--from:var(--steel)" aria-labelledby="why-h">
      <div class="wrap line">{PIPE}
        <h2 id="why-h">Skip the line.</h2>
        <p class="big">Be the part that’s ready.</p>
        <div class="orders">
          <p class="huge">$27.5 billion</p>
          <p>in unfilled orders at two of the world’s largest makers of data center power and cooling equipment.</p>
          <p class="src">Orders: company filings, 2025 and 2026, include some building cooling.</p>
        </div>
        <figure class="time"><svg class="join" aria-hidden="true"></svg>
          <figcaption><h3>Where the time goes</h3></figcaption>
{figs.timeline()}
          <div class="time-keys">
            <p><strong>2.5 years</strong> on prototypes, over about five rounds, for a typical hardware startup</p>
            <p><strong>1 year+</strong> to qualify a new cooling supplier, say 39% of US operators</p>
          </div>
          <p class="src">Prototypes: 55 startups. Operators: IDC for LG, 2026.</p>
        </figure>
        <p class="claim">Up to 50% faster testing with ASTRO</p>
        <ul class="meters fig">
          <li style="--v:.96"><strong>96%</strong><i aria-hidden="true"></i><p>of hardware engineers have switched suppliers over reliability</p><p class="src">Engineers: Molex, 2023.</p></li>
          <li style="--v:.42"><strong>42%</strong><i aria-hidden="true"></i><p>of them struggle to find time for testing</p><p class="src">Engineers: Molex, 2023.</p></li>
          <li style="--v:.35"><strong>35%</strong><i aria-hidden="true"></i><p>of US operators worry about liquid cooling leaks</p><p class="src">Operators: IDC for LG, 2026.</p></li>
        </ul>
      </div>
    </section>
{"".join(chapter(i, c) for i, c in enumerate(CH))}

    <section class="sec specs" id="all-specs" style="--c:var(--steel);--from:var(--steel)" aria-labelledby="specs-h">
      <div class="wrap line">{PIPE}
        <h2 id="specs-h">All 20 specs, side by side.</h2>
        {KEY}
        <h3>How hot, how cold</h3>
        <p class="how">A solid bar is cycled between two temperatures. Two joined dots are held at each one.</p>
{chart("temperature", -60, 130, [-50, 0, 50, 100], TEMP, "°C")}
        <h3>How much pressure</h3>
        <p class="how">Units are as each spec gives them, psi or psig.</p>
{chart("pressure", 0, 500, [0, 100, 200, 300, 400, 500], PRES, "")}
        <p class="terms">Some limits are set as a multiple of the product’s own pressure, so they are not on the chart: cold plate 3x maximum, rack manifold 3x working before burst, hoses 4x working before burst, rear door heat exchanger 3x working.</p>
        <h3 id="table-h">Every product and its OCP document</h3>
        <table aria-labelledby="table-h">
            <thead><tr><th scope="col">Product and document</th><th scope="col" colspan="2">Key numbers</th></tr></thead>
{spectable()}
        </table>
      </div>
    </section>

    <section class="sec space" id="space" style="--c:var(--steel);--from:var(--steel)" aria-labelledby="space-h">
      <div class="wrap line">{PIPE}
        <h2 id="space-h">Tested for space.</h2>
        <p class="big">Rockets and AI racks ask the same things of a part. <a class="lnk" href="why-astro.html">See why ASTRO</a></p>
{space()}
      </div>
    </section>

    <section class="sec contact" id="contact" style="--c:var(--ink);--from:var(--steel)" aria-labelledby="contact-h">
      <div class="wrap line">{PIPE}
        <h2 id="contact-h">Front of the line.</h2>
        <p class="big">Good parts get stuck waiting on testing. Let’s get yours moving.</p>
        <div class="branch steps">{PIPE}
          <svg class="elbow" viewBox="0 0 55 55" aria-hidden="true">{arcs("branch")}</svg>
          <ol class="prods" aria-label="What happens next"><li>Drawing</li><li>Test plan</li><li>Testing</li><li class="end">Ready</li></ol>
        </div>
        <div class="desk">
          <form id="form" action="mailto:sales@astrotestlab.com" method="post" enctype="text/plain" novalidate>
            <h3>How can we help?</h3>
            <div class="two">
              <p class="field"><label for="name">Your name</label><input id="name" name="name" autocomplete="name" required aria-describedby="name-e"><span class="err" id="name-e"></span></p>
              <p class="field"><label for="email">Work email</label><input id="email" name="email" type="email" inputmode="email" autocomplete="email" required aria-describedby="email-e"><span class="err" id="email-e"></span></p>
            </div>
            <p class="field"><label for="part">Part Type <span>(optional)</span></label><select id="part" name="part"><option value="">Choose one</option>{opts}</select></p>
            <p class="field"><label for="msg">What would you like to cover, and when are you free?</label><textarea id="msg" name="message" rows="5" maxlength="1200" required aria-describedby="msg-e msg-n"></textarea><span class="err" id="msg-e"></span></p>
            <p class="hint" id="msg-n">Please describe drawings here rather than attaching them. We’ll reply with how to send the file.</p>
            <p class="acts"><button class="btn" type="submit">Open in my email app</button> <button class="btn btn-o" type="button" id="copy-msg" hidden>Copy message</button></p>
            <p class="status" role="status" id="status"></p>
          </form>
          <aside>
            <h3>Prefer email?</h3>
            <p><a class="mail" href="mailto:sales@astrotestlab.com?subject=Book%2030%20minutes%20with%20ASTRO">sales@astrotestlab.com</a></p>
            <p><button class="btn btn-o btn-s" type="button" id="copy-mail" hidden>Copy address</button></p>
            <p class="now">Now booking 2027 programs.</p>
          </aside>
        </div>
      </div>
    </section>
  </main>

{foot("", "#contact")}
</body>
</html>
'''
# ------------------------------------------------------------------ why ASTRO. Facts are from astrotestlab.com/why-astro
INTRO = "ASTRO is a Los Angeles engineering company that qualifies materials, processes and parts, whether additively manufactured, cast, forged, machined or joined, for data center, aerospace, space, nuclear, energy, EV and robotic applications. We test to the governing standard or your own procedure, report in your format and keep every specimen traceable."
CAMPUS = [("Testing laboratory", "Mechanical, metallurgical and powder testing, thermal cycling and conditioning."),
          ("3D printing house", "Polymer, carbon fiber, ceramic and metal printing."),
          ("CNC machine shop", "Specimen machining, wire EDM, finishing, and custom rigs and fixtures.")]
CHAIN = ["Build", "Machined specimen", "Fracture", "Micrograph", "Signed report"]
STANDARDS = [("ISO/IEC 17025", "accredited"), ("AS9100 and ISO 9001", "certified"), ("ASTM F42", "committee member, additive manufacturing"),
             ("ASTM F50", "committee member, AI in manufacturing")]
MORE = [("testing-services", "Testing services", "Mechanical, metallurgical and powder tests, by method."), ("deployable-lab", "Deployable Lab", "Qualification equipment and methods, in your own facility."),
        ("quick-turn-am", "Quick turn printing", "Printed parts in polymer, composite, ceramic and metal."), ("why-astro", "More about ASTRO", "The full story of the lab and the team.")]


def section(sid, frm, c, title, body, cls=""):
    return f'''
    <section class="sec {cls}" id="{sid}" style="--c:var(--{c});--from:var(--{frm})" aria-labelledby="{sid}-h">
      <div class="wrap line">{PIPE}
        <h2 id="{sid}-h">{title}</h2>
{body}
      </div>
    </section>'''


facts = lambda rows: "".join(f"<li><strong>{e(a)}</strong> <span>{e(b)}</span></li>" for a, b in rows)
chain = "".join(f'<li{" class=end" if i == len(CHAIN) - 1 else ""}>{e(s)}</li>' for i, s in enumerate(CHAIN))
more = "".join(f'<li><a href="{MAIN}{u}"><strong>{e(a)}</strong> <span>{e(b)}</span></a></li>' for u, a, b in MORE)
why = head("Why ASTRO | Data Center Cooling", "Who tests your data center hardware: one Los Angeles campus that builds, machines, breaks and reports.", BASE + "why-astro", "Why ASTRO") + f'''<body class="about">
{top("./")}

  <main id="main">
    <section class="sec" id="about" style="--c:var(--copper);--from:var(--hot)" aria-labelledby="about-h">
      <div class="wrap line">{PIPE}
        <h1 id="about-h">Why ASTRO</h1>
        <p class="intro">{INTRO}</p>
        <p class="acts"><a class="btn" href="{MAIN}">Visit astrotestlab.com</a> <a class="lnk" href="./#contact">Talk to an engineer</a></p>
      </div>
    </section>
{section("campus", "copper", "plum", "One campus, start to finish.", f"""        <p class="big">Three shops share 20,000 square feet in Los Angeles.</p>
        <ul class="facts three">{facts(CAMPUS)}</ul>
        <h3>One unbroken chain of custody</h3>
        <div class="branch steps chain">
          <svg class="elbow" viewBox="0 0 55 55" aria-hidden="true">{arcs("branch")}</svg>
          <ol class="prods" aria-label="One sample, from build to report">{chain}</ol>
        </div>""")}
{section("rigs", "plum", "blue", "Test rigs built here.", """        <p class="big">When a standard fixture doesn’t exist, we design and build it in our own shop. You get the test your hardware needs, not the nearest one in a catalog.</p>""")}
{section("standards", "blue", "steel", "Held to the standard.", f"""        <p class="big">We test to ASTM, ISO, NASA, ECSS and customer specs. For data centers, we build <a class="lnk" href="./#all-specs">test plans from OCP specs</a>.</p>
        <ul class="facts">{facts(STANDARDS)}</ul>""")}
{section("more", "steel", "steel", "Cooling is one part of ASTRO.", f"""        <p class="big">The rest is on our main site, <a class="lnk" href="{MAIN}">astrotestlab.com</a>.</p>
        <ul class="facts">{more}</ul>
        <p class="acts"><a class="btn" href="./#contact">Talk to an engineer</a> <a class="lnk" href="./">Back to the cooling catalog</a></p>""", "more")}
  </main>

{foot("./", "./#contact")}</body>
</html>
'''

built = {"index.html": page, "why-astro.html": why}
ids = {n: re.findall(r' id="([^"]+)"', h) for n, h in built.items()}
for n, h in built.items():
    (ROOT / n).write_text(h, encoding="utf-8", newline="\n")
    bad = []
    for path, anchor in set(re.findall(r'href="(\./|why-astro\.html)?(?:#([^"]+))?"', h)):
        to = {"": n, "./": "index.html"}.get(path, path)
        if anchor and anchor not in ids[to]:
            bad.append(path + "#" + anchor)
    print(n, len(h.encode()) // 1024, "KB, duplicate ids:", {x for x in ids[n] if ids[n].count(x) > 1} or "none", "| broken links:", bad or "none")

# Cloudflare: security headers. Inline scripts are allowed by fingerprint only, so this is remade with the pages
sha = lambda t: "'sha256-" + base64.b64encode(hashlib.sha256(t.encode()).digest()).decode() + "'"
inline = {t for h in [*built.values(), (ROOT / "404.html").read_text(encoding="utf-8")] for t in re.findall(r"<script(?: type=\"importmap\")?>(.*?)</script>", h, re.S)}
csp = "; ".join(["default-src 'self'", "script-src 'self' " + " ".join(sorted(map(sha, inline))), "style-src 'self' 'unsafe-inline'",
                 "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'self' https://us.i.posthog.com", "object-src 'self'",
                 "base-uri 'self'", "form-action 'self' mailto:", "frame-ancestors 'none'", "upgrade-insecure-requests"])
(ROOT / "_headers").write_text(f"""/*
  Content-Security-Policy: {csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()

/fonts/*
  Cache-Control: public, max-age=31536000, immutable
""", encoding="utf-8", newline="\n")
