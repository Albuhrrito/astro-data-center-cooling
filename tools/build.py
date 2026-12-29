"""Builds the eight pages of the site. Plain Python, nothing to install:
  python tools/build.py
Words and numbers are in this file, drawings in figs.py, spec data in specs.json (from make_specs.py).
"""
import html, json, pathlib, re, sys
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
    dict(id="coolant-distribution", c="blue", nav="Coolant", name="Coolant distribution", word="Relentless.",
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
    dict(id="power", c="brass", nav="Power", name="Power", word="Energized.",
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


def arcs(kind):
    """Five concentric strokes: half turn (right side) or quarter elbow. Colour comes from CSS or a gradient."""
    if kind == "uturn":
        return "".join(f'<path d="M0 {f(86-75-o)}A{f(75+o)} {f(75+o)} 0 0 1 0 {f(86+75+o)}"/>' for o in (-10, -5, 0, 5, 10))
    if kind == "up":     # from the row (left edge) up to a vertical at x=75
        return "".join(f'<path d="M0 {f(75+o)}A{f(75+o)} {f(75+o)} 0 0 0 {f(75+o)} 0"/>' for o in (-10, -5, 0, 5, 10))
    if kind == "down":   # from the row (right edge) round to a vertical going down at x=11
        return "".join(f'<path d="M86 {f(11+o)}A{f(75-o)} {f(75-o)} 0 0 0 {f(11+o)} 86"/>' for o in (-10, -5, 0, 5, 10))
    if kind == "branch":  # off the main line, down and to the right
        return "".join(f'<path d="M{f(11+o)} 0A{f(44-o)} {f(44-o)} 0 0 0 55 {f(44-o)}"/>' for o in (-10, -5, 0, 5, 10))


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
            turn += '<svg class="turn up" viewBox="0 0 86 86" aria-hidden="true"><g stroke="var(--copper)">' + arcs("up") + "</g></svg>"
        if i < 4:
            nxt = CH[i + 1]["c"]
            turn += (f'<svg class="turn half {side}" viewBox="0 0 86 172" aria-hidden="true">{cgrad("t%d" % i, c["c"], nxt)}'
                     f'<g fill="none" stroke="url(#t{i})">{arcs("uturn")}</g></svg>')
        else:
            turn += '<svg class="turn down" viewBox="0 0 86 86" aria-hidden="true"><g stroke="var(--steel)">' + arcs("down") + "</g></svg>"
        stops = "".join(f'<li><a href="#{h}">{e(t)}</a></li>' for t, h in STOPS[i])
        out.append(f'''        <li class="row" style="--c:var(--{c["c"]});--from:var(--{prev})">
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


def reader(chs):
    """The scrolling PDF window. Several sections share one window with tabs."""
    first = chs[0]
    tabs = ""
    if len(chs) > 1:
        tabs = '<div class="tabs" role="group" aria-label="Section">' + "".join(
            f'<button type="button" data-doc="{c["id"]}" data-pages="{SPECS["pages"][c["id"]]}" style="--c:var(--{c["c"]})" aria-pressed="{"true" if c is first else "false"}">{e(c["name"])}</button>' for c in chs) + "</div>"
    n = SPECS["pages"][first["id"]]
    return f'''        <div class="reader" data-doc="{first["id"]}" data-pages="{n}" style="--c:var(--{first["c"]})">
          <div class="reader-top">
            <h3>{"Spec sheets and OCP documents" if tabs else "Spec sheet and OCP documents"}</h3>
            <p class="reader-tools"><span class="count" aria-live="polite" hidden></span>
              <button type="button" class="zoom" data-z="-1" aria-label="Zoom out" hidden>−</button><button type="button" class="zoom" data-z="1" aria-label="Zoom in" hidden>+</button>
              <a class="lnk open" href="specs/{first["id"]}.pdf" target="_blank" rel="noopener">Open PDF</a></p>
          </div>{tabs}
          <div class="reader-view" tabindex="0" role="region" aria-label="{e(first["name"])}, PDF pages" hidden></div>
        </div>'''


COUPLING = '''        <div class="try">
          <div class="stage" data-stage="coupling" data-label="3D model of a quick disconnect. Drag or use the arrow keys to turn it."></div>
          <div class="try-side">
            <h3>Plug it in yourself</h3>
            <p>Slide the halves together. Two valves push each other open, and the coolant runs. Pull them apart and they shut again.</p>
            <label for="join">Unplugged to plugged in</label>
            <input type="range" id="join" min="0" max="100" value="0">
            <p class="acts"><button class="btn btn-o" type="button" id="inside" aria-pressed="false">See inside</button></p>
            <p class="hint">Drag the model to turn it.</p>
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
      <div class="wrap line">
        <header class="opener">
          <h2 id="{c["id"]}-h"><span class="word" data-word="{c["word"][:-1].lower()}">{letters(c["word"])}</span> <span class="topic">{e(c["name"])}</span></h2>
          <p class="big">{"<br> ".join(e(s) for s in c["sub"])}</p>
        </header>
        <p class="lead">{"<br> ".join(e(s) for s in c["lead"])}</p>
        <div class="bench">
          <figure class="fig" id="fig-{c["id"]}">
{c["fig"]()}
            <button class="again" type="button" hidden>Pause</button>
          </figure>
          <ol class="tests" aria-label="Ten tests for {e(c["name"].lower())}">
{tests}
          </ol>
        </div>
{COUPLING if c["id"] == "quick-disconnects" else ""}{head}
        <div class="branch" style="--n:{len(c["prods"])}">
          <svg class="elbow" viewBox="0 0 55 55" aria-hidden="true">{arcs("branch")}</svg>
          <ul class="prods">
{prods}
          </ul>
        </div>
        <p class="terms">{e(c["terms"])}</p>
        <p class="ask"><span>{e(c["ask"])}</span> <a class="btn" href="#contact" data-part="{e(c["part"])}">Talk to an engineer</a></p>
{reader([c])}
      </div>
    </section>'''


# ------------------------------------------------------------------ charts
KEY = '<ul class="key" aria-label="Colour key">' + "".join(f'<li style="--c:var(--{c["c"]})">{e(c["nav"] if c["nav"] != "Coolant" else "Coolant distribution")}</li>' for c in CH) + "</ul>"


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
            <h2 id="w1">What flies</h2>
            <ul aria-labelledby="w1">
{fl}
            </ul>
          </div>
          {svg(L, "lf")}
          <div class="col props">
            <h2 id="w2">What we test</h2>
            <ul aria-labelledby="w2">
{pl}
            </ul>
          </div>
          {svg(R, "rt")}
          <div class="col ai">
            <h2 id="w3">What cools, carries and powers AI</h2>
            <ul aria-labelledby="w3">
{al}
            </ul>
          </div>
        </div>
        <div class="shared" aria-live="polite"></div>'''


# ------------------------------------------------------------------ the five problems
BASE = "https://albuhrrito.github.io/astro-data-center-cooling/"
MAIN = "https://www.astrotestlab.com/"
T = {(c["id"], n): (c, d) for c in CH for n, d in c["tests"]}
CP, QD, CD, PW, RK = (c["id"] for c in CH)

PROBLEMS = [
    dict(file="get-approved", state="approval", nav="Get my part approved", say="My customer hasn’t approved my part yet", do="We test it and give you a report to show them.",
         who="For part makers selling to OEMs.", topic="drawing", button="Send a drawing or part"),
    dict(file="second-supplier", state="supplier", nav="Add a second supplier", say="I need a second supplier", do="We run the same tests on both parts and compare the results.",
         who="For OEM supply chain and quality teams.", topic="compare", button="Compare two parts"),
    dict(file="ocp-specs", state="ocp", nav="Meet the OCP specs", say="I have to meet the new OCP specs", do="We turn the spec into a test plan for your part.",
         who="For design engineers with a new product.", topic="plan", button="Get a test plan"),
    dict(file="check-joints", state="joints", nav="Check my joints", say="I need to know my joints will hold", do="We pull, fatigue and section your welds, brazes and crimps.",
         who="For weld and braze shops, and cold plate and manifold makers.", topic="quote", button="Get a quote"),
    dict(file="find-failure", state="failure", nav="Find out why it failed", say="My part leaked or broke", do="We find where it failed and what to test next.",
         who="For quality engineers with a leak or a break.", topic="talk", button="Talk to an engineer"),
]
TOPICS = [
    ("talk", "Talk to an engineer", "Book 30 minutes with one of our engineers."),
    ("quote", "Get a quote", "For testing your parts or joints."),
    ("drawing", "Send a drawing or part", "We’ll tell you what to test."),
    ("compare", "Compare two parts", "The same tests on both."),
    ("plan", "Get a test plan", "Built from the OCP spec."),
    ("print", "Print a prototype", "We’ll 3D print it, then test it."),
]


def stage(state, extra=""):
    return f'''<div class="stage fig" data-stage="plate" data-state="{state}" data-label="3D model of a cold plate. Drag or use the arrow keys to turn it.">{figs.hero()}{extra}</div>'''


def testlist(keys):
    out = []
    for sec, n in keys:
        c, d = T[(sec, n)]
        out.append(f'<li style="--c:var(--{c["c"]})"><a href="parts.html#{sec}"><strong>{e(n)}</strong> <span>{e(d)}</span> <small>{e(c["name"])}</small></a></li>')
    return '<ul class="found">' + "".join(out) + "</ul>"


def picker(mode):
    """Choose a part, see what its OCP document asks for."""
    groups = "".join(f'<optgroup label="{e(c["name"])}">' + "".join(f'<option value="{c["id"]}/{i}"{" selected" if (c["id"], i) == (QD, 0) else ""}>{e(d["part"])}</option>' for i, d in enumerate(SPECS["docs"][c["id"]])) + "</optgroup>" for c in CH)
    d0 = SPECS["docs"][QD][0]
    rows = "".join(f"<li>{e(p)}</li>" if re.search(r"\d", p) else f'<li class="note">{e(p)}</li>' for p in d0["points"])
    title = "Your report answers these" if mode == "report" else "Your test plan starts here"
    return f'''        <div class="picker {mode}" style="--c:var(--plum)">
          <p class="field"><label for="pick">Your part</label><select id="pick">{groups}</select></p>
          <div class="sheet" aria-live="polite">
            <h3>{title}</h3>
            <p class="sheet-doc"><a class="lnk" href="{e(d0["url"])}" target="_blank" rel="noopener">{e(d0["doc"])}</a></p>
            <ol class="asks">{rows}</ol>
            <p class="where">Where to look: <span>{e(d0["where"])}</span></p>
          </div>
        </div>'''


def jointlab():
    """Three small rigs, one slider each. Drawings only, no test data."""
    tube = lambda x, w: f'<rect class="ln fillw" x="{x}" y="66" width="{w}" height="58" rx="3"/><path class="ln thin" d="M{x} 78H{x + w}M{x} 112H{x + w}"/>'
    pull = figs.svg(320, 190, "Two tubes joined by a braze, being pulled apart.",
        f'<g class="pl">{tube(16, 134)}<path class="ln" d="M16 95H2M9 88L2 95L9 102"/></g><g class="pr">{tube(170, 134)}<path class="ln" d="M304 95H318M311 88L318 95L311 102"/></g>'
        '<rect class="braze" x="150" y="58" width="20" height="74" rx="5"/><g class="crackp"><path class="ln" d="M160 52L155 70L165 84L156 100L164 118L158 138"/></g>')
    fat = figs.svg(320, 190, "A welded bracket bending up and down while a crack grows.",
        '<path class="ln" d="M40 30V160M40 44L28 54M40 64L28 74M40 84L28 94M40 104L28 114M40 124L28 134M40 144L28 154"/>'
        '<g class="arm"><rect class="ln fillw" x="40" y="80" width="236" height="26" rx="3"/><path class="ln" d="M262 62V44M255 51L262 44L269 51M262 124V142M255 135L262 142L269 135"/>'
        '<path class="crackf" pathLength="1" d="M66 80L70 87L64 93L71 99L66 106"/></g><path class="braze" d="M40 66L58 80H40ZM40 120L58 106H40Z"/>')
    dots = "".join(f'<ellipse class="void" cx="{x}" cy="{y}" rx="{r}" ry="{r*.6:.1f}"/>' for x, y, r in ((96, 95, 5), (131, 93, 9), (178, 96, 4), (214, 94, 12), (256, 95, 6)))
    sec = figs.svg(320, 190, "A brazed joint cut open. Gaps show inside the braze.",
        '<rect class="ln fillw" x="20" y="40" width="280" height="110" rx="6"/><path class="ln thin" d="M20 84H300M20 106H300"/>'
        '<g class="inside"><rect class="cutm" x="20" y="40" width="280" height="44"/><rect class="cutm" x="20" y="106" width="280" height="44"/><rect class="braze" x="20" y="84" width="280" height="22"/>' + dots + '</g>'
        '<g class="blade"><path class="ln" d="M0 24V166"/><circle class="ln fillw" cx="0" cy="24" r="9"/></g>')
    card = lambda k, h, s, lab, say: f'''          <figure class="rig" data-rig="{k}" style="--v:0"><h3>{h}</h3>{s}<label for="rig-{k}">{lab}</label><input type="range" id="rig-{k}" min="0" max="100" value="0"><p class="hint" aria-live="polite">{say}</p></figure>'''
    return f'''        <div class="rigs">
{card("pull", "Pull", pull, "Pull harder", "How much force before it lets go?")}
{card("fatigue", "Fatigue", fat, "More cycles", "How many cycles before a crack starts?")}
{card("section", "Section", sec, "Slice it open", "What does the joint look like inside?")}
        </div>
        <p class="hint">Drawings to show the idea, not test results.</p>'''


SIGNS = [
    ("leaked", "It leaked", [(CP, "Leak"), (CP, "Pressure hold"), (CP, "Braze quality"), (QD, "Helium leak"), (QD, "Drips"), (QD, "Seal washout"), (CD, "Helium leak"), (CD, "Pressure hold")]),
    ("broke", "It broke", [(CP, "Burst"), (CP, "Fitting pull"), (CP, "Shock and vibration"), (CD, "Hose pull"), (CD, "Weld quality"), (CD, "Water hammer"), (CD, "Stud strength"), (RK, "Full load")]),
    ("hot", "It ran hot", [(CP, "Cooling and flow"), (CP, "Cleanliness"), (QD, "Flow"), (PW, "Heat rise"), (PW, "Resistance"), (PW, "Crimp quality")]),
    ("wore", "It wore out or corroded", [(CP, "Corrosion"), (QD, "Connection cycles"), (CD, "Pressure cycling"), (PW, "Contact wear"), (PW, "Corrosion"), (RK, "Ground path")]),
]


def failure():
    btn = "".join(f'<button type="button" data-sign="{k}" aria-pressed="{"true" if i == 0 else "false"}">{e(n)}</button>' for i, (k, n, _) in enumerate(SIGNS))
    lists = "".join(f'<div data-for="{k}"><h3 class="sr">{e(n)}</h3>{testlist(t)}</div>' for k, n, t in SIGNS)
    return f'''        <div class="signs" role="group" aria-label="What happened">{btn}</div>
        <div class="signlists">{lists}</div>'''


def race():
    rows = [("Leak", 100, 100), ("Pressure hold", 100, 100), ("Pressure cycling", 100, 72), ("Fitting pull", 88, 94), ("Burst", 82, 61)]
    li = "".join(f'<li><p>{e(n)}</p><div class="lane a" style="--v:{a/100}"><i></i></div><div class="lane b" style="--v:{b/100}"><i></i></div></li>' for n, a, b in rows)
    return f'''        <div class="race fig">
          <p class="race-key" aria-hidden="true"><span class="a">Part A, your supplier now</span><span class="b">Part B, the new one</span></p>
          <p class="sr">Example chart. Five tests run on two parts. They match on leak and pressure hold, and differ on pressure cycling, fitting pull and burst.</p>
          <ol>{li}</ol>
          <p class="hint">An example with made-up numbers, to show how two parts line up.</p>
          <button class="again" type="button" hidden>Run again</button>
        </div>'''


BODY = {
    "get-approved": ("What goes in the report", "Pick your part to see what its OCP document asks for. Each line becomes a result you can hand to your customer.",
                     lambda: picker("report"), None),
    "second-supplier": ("Same tests, side by side", "Both parts go through the same tests in the same order, so any difference comes from the part.",
                        race, ("Tests that tell two parts apart", [(CP, "Burst"), (CP, "Cooling and flow"), (CP, "Braze quality"), (QD, "Connection force"), (QD, "Connection cycles"), (PW, "Resistance"), (PW, "Heat rise"), (RK, "Latch strength")])),
    "ocp-specs": ("What the spec asks for", "Pick your part. We start from these lines and build the plan around your design.",
                  lambda: picker("plan"), None),
    "check-joints": ("Three ways to test a joint", "Move the sliders to see what each one tells you.",
                     jointlab, ("Joint tests we run", [(CP, "Braze quality"), (CP, "Fitting pull"), (CD, "Hose pull"), (CD, "Weld look"), (CD, "Weld quality"), (CD, "Stud strength"), (PW, "Crimp quality"), (RK, "Weld quality")])),
    "find-failure": ("What did it do?", "Pick what you saw. These are the tests that go looking for the cause.", failure, None),
}

# ------------------------------------------------------------------ page shell
DESC = "ASTRO is a test lab in Los Angeles for space and now AI hardware. We 3D print prototypes, test parts and validate new technologies."
HEAD_JS = "(d=>{d.className=matchMedia('(prefers-reduced-motion: reduce)').matches?'js':'js motion';try{if(localStorage.theme==='light')d.dataset.theme='light'}catch{}})(document.documentElement)"
MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.6A8.8 8.8 0 0 1 9.4 3.5a8.8 8.8 0 1 0 11.1 11.1z"/></svg>'


def header(cur):
    here = lambda p: ' aria-current="page"' if p == cur else ""
    probs = "".join(f'<a href="{p["file"]}.html"{here(p["file"])}>{e(p["nav"])}</a>' for p in PROBLEMS)
    main = f'<a href="parts.html"{here("parts")}>Parts</a><a href="why-astro.html"{here("why-astro")}>Why ASTRO</a>'
    on = ' data-on' if cur in [p["file"] for p in PROBLEMS] else ""
    return f'''  <a class="skip" href="#main">Skip to content</a>
  <header class="top">
    <div class="wrap">
      <a class="logo" href="{MAIN}" aria-label="ASTRO main site"><img src="img/astro-wordmark-black.svg" alt="ASTRO" width="560" height="132"></a>
      <a class="here" href="index.html"{here("index")}>Chill.</a>
      <nav class="nav" aria-label="Main"><details class="drop"{on}><summary>Start with a problem</summary><div>{probs}</div></details>{main}</nav>
      <details class="menu"><summary>Menu</summary><nav aria-label="Main, menu"><a href="index.html"{here("index")}>Home</a>{main}<b>Start with a problem</b>{probs}</nav></details>
      <button class="theme" type="button" role="switch" aria-checked="true" aria-label="Dark mode" title="Dark mode" hidden>{MOON}<i></i></button>
      <a class="btn btn-s" href="#contact">Contact</a>
    </div>
  </header>'''


def contact(topic="talk", part=""):
    opts = "".join(f'<option{" selected" if c["part"] == part else ""}>{e(c["part"])}</option>' for c in CH) + "<option>Something else</option>"
    radios = "\n".join(f'                <label class="opt"><input type="radio" name="topic" value="{k}"{" checked" if k == topic else ""}><span><strong>{n}</strong> {d}</span></label>' for k, n, d in TOPICS)
    return f'''
    <section class="sec contact" id="contact" style="--c:var(--ink);--from:var(--steel)" aria-labelledby="contact-h">
      <div class="wrap line">
        <h2 id="contact-h">Front of the line.</h2>
        <p class="big">Good parts get stuck waiting on testing. Let’s get yours moving.</p>
        <div class="branch steps">
          <svg class="elbow" viewBox="0 0 55 55" aria-hidden="true">{arcs("branch")}</svg>
          <ol class="prods" aria-label="What happens next"><li>Drawing</li><li>Test plan</li><li>Testing</li><li class="end">Ready</li></ol>
        </div>
        <div class="desk">
          <form id="form" action="mailto:{MAIL}" method="post" enctype="text/plain" novalidate>
            <fieldset>
              <legend>How can we help?</legend>
              <div class="opts">
{radios}
              </div>
            </fieldset>
            <div class="two">
              <p class="field"><label for="name">Your name</label><input id="name" name="name" autocomplete="name" required aria-describedby="name-e"><span class="err" id="name-e"></span></p>
              <p class="field"><label for="email">Work email</label><input id="email" name="email" type="email" inputmode="email" autocomplete="email" required aria-describedby="email-e"><span class="err" id="email-e"></span></p>
            </div>
            <p class="field"><label for="part">Part <span>(optional)</span></label><select id="part" name="part"><option value="">Choose one</option>{opts}</select></p>
            <p class="field"><label for="msg" id="msg-l">What do you need tested?</label><textarea id="msg" name="message" rows="5" maxlength="1200" required aria-describedby="msg-e msg-n"></textarea><span class="err" id="msg-e"></span></p>
            <p class="hint" id="msg-n">Please describe drawings here rather than attaching them. We’ll reply with how to send the file.</p>
            <p class="acts"><button class="btn" type="submit">Open in my email app</button> <button class="btn btn-o" type="button" id="copy-msg" hidden>Copy message</button></p>
            <p class="status" role="status" id="status"></p>
          </form>
          <aside>
            <h3>Prefer email?</h3>
            <p><a class="mail" href="mailto:{MAIL}?subject=Book%2030%20minutes%20with%20ASTRO">{MAIL}</a></p>
            <p><button class="btn btn-o btn-s" type="button" id="copy-mail" hidden>Copy address</button></p>
            <p class="now">Now booking 2027 programs.</p>
          </aside>
        </div>
      </div>
    </section>'''


def shell(file, title, desc, body, bar="Talk to an engineer", extra=""):
    url = BASE + ("" if file == "index" else file + ".html")
    page = f'''<!DOCTYPE html>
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
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{BASE}img/share.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="img/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="css/site.css">
  <script>{HEAD_JS}</script>{extra}
  <script src="js/site.js" defer></script>
</head>
<body class="p-{file}">
{header(file)}

  <main id="main">
{body}
  </main>

  <footer class="foot">
    <div class="wrap">
      <a href="{MAIN}" aria-label="ASTRO main site"><img src="img/astro-mark-black.svg" alt="ASTRO" width="339" height="348" loading="lazy"></a>
      <p>ISO/IEC 17025 accredited. AS9100 and ISO 9001 certified.</p>
      <p><a class="lnk" href="mailto:{MAIL}">{MAIL}</a><br><a class="lnk" href="{MAIN}">www.astrotestlab.com</a></p>
    </div>
  </footer>
  <nav class="callbar" aria-label="Contact"><a class="btn" href="#contact">{bar}</a></nav>
</body>
</html>
'''
    (ROOT / f"{file}.html").write_text(page, encoding="utf-8", newline="\n")
    return page


# ------------------------------------------------------------------ home
rows = "\n".join(f'''              <li><a href="{p["file"]}.html" data-state="{p["state"]}"><strong>{p["say"]}</strong> <span>{p["do"]}</span></a></li>''' for p in PROBLEMS)
words = "\n".join(f'''          <li style="--c:var(--{c["c"]})"><a href="parts.html#{c["id"]}"><span class="word" data-word="{c["word"][:-1].lower()}">{letters(c["word"])}</span> <span class="topic">{e(c["name"])}</span></a></li>''' for c in CH)
home = f'''    <section class="open" id="top" aria-labelledby="open-h">
      <div class="wrap">
        <div class="open-text">
          <h1 id="open-h">Chill.</h1>
          <p class="big">{DESC}</p>
          <h2>What’s the problem?</h2>
          <ul class="problems">
{rows}
          </ul>
        </div>
        <div class="open-stage">{stage("approval")}
          <p class="hint">Drag to turn it.</p></div>
      </div>
    </section>

    <section class="sec why" id="why" style="--c:var(--steel);--from:var(--hot)" aria-labelledby="why-h">
      <div class="wrap line start">
        <h2 id="why-h">Skip the line.</h2>
        <p class="big">Be the part that’s ready.</p>
        <div class="orders">
          <p class="huge">$27.5 billion</p>
          <p>in unfilled orders at two of the world’s largest makers of data center power and cooling equipment.</p>
          <p class="src">Orders: company filings, 2025 and 2026, include some building cooling.</p>
        </div>
        <figure class="time fig">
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

    <section class="sec five" id="five" style="--c:var(--steel);--from:var(--steel)" aria-labelledby="five-h">
      <div class="wrap line">
        <h2 id="five-h">From the chip to the rack.</h2>
        <p class="big">Tested to Open Compute Project (OCP) specs.</p>
        <ul class="words">
{words}
        </ul>
        <p class="ask"><span>Rockets and AI racks ask the same things of a part.</span> <a class="btn btn-o" href="why-astro.html">Why ASTRO</a></p>
      </div>
    </section>
{contact()}'''
# old links to sections that moved to the Parts page keep working
moved = "|".join([c["id"] for c in CH] + [h for s in STOPS for _, h in s] + ["all-specs", "parts", "temperature", "pressure"])
hop = f"\n  <script>if(/^#({moved})$/.test(location.hash))location.replace('parts.html'+location.hash);if(location.hash==='#space')location.replace('why-astro.html')</script>"
pages = {"index": shell("index", "Chill. ASTRO Data Center Cooling 2027", DESC, home, extra=hop)}

# ------------------------------------------------------------------ parts
sub = "".join(f'<a href="#{c["id"]}" style="--c:var(--{c["c"]})">{e(c["nav"])}</a>' for c in CH) + '<a href="#all-specs">All specs</a>'
parts = f'''    <nav class="sub" aria-label="Parts"><div class="wrap">{sub}</div></nav>
    <section class="map" id="parts" aria-labelledby="parts-h">
      <div class="wrap">
        <div class="map-head">
          <h1 id="parts-h">From the chip to the rack.</h1>
          <p class="big">Tested to Open Compute Project (OCP) specs.</p>
          <p class="terms">OCP is an industry group that shares open designs and test requirements for data center hardware.</p>
        </div>
        <ol class="rows fig">
{linemap().replace("<h3>", "<h2>").replace("</h3>", "</h2>")}
        </ol>
        <p class="other">Don’t see your part? If it holds pressure, moves heat or carries load, <a class="lnk" href="#contact" data-part="Something else">ask us</a>.</p>
      </div>
    </section>
{"".join(chapter(i, c) for i, c in enumerate(CH))}

    <section class="sec specs" id="all-specs" style="--c:var(--steel);--from:var(--steel)" aria-labelledby="specs-h">
      <div class="wrap line">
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
{contact()}'''
pages["parts"] = shell("parts", "Parts we test | ASTRO Data Center Cooling", "Cold plates, quick disconnects, coolant distribution, power and racks, tested to Open Compute Project specs.", parts)

# ------------------------------------------------------------------ why ASTRO
why = f'''    <section class="sec space" id="space" style="--c:var(--steel);--from:var(--hot)" aria-labelledby="space-h">
      <div class="wrap line start">
        <h1 id="space-h">Tested for space.</h1>
        <p class="big">Rockets and AI racks ask the same things of a part.</p>
{space()}
      </div>
    </section>
    <section class="sec about" style="--c:var(--steel);--from:var(--steel)" aria-labelledby="about-h">
      <div class="wrap line">
        <h2 id="about-h">One lab for both.</h2>
        <p class="big">{DESC}</p>
        <ul class="creds"><li><strong>ISO/IEC 17025</strong> accredited</li><li><strong>AS9100</strong> certified</li><li><strong>ISO 9001</strong> certified</li></ul>
        <p class="ask"><span>See the rest of what we do.</span> <a class="btn btn-o" href="{MAIN}">ASTRO main site</a></p>
      </div>
    </section>
{contact()}'''
pages["why-astro"] = shell("why-astro", "Why ASTRO | ASTRO Data Center Cooling", "Rockets and AI racks ask the same things of a part. See which space parts face the same tests as yours.", why)

# ------------------------------------------------------------------ one page per problem
for k, p in enumerate(PROBLEMS):
    h, lead, tool, tests = BODY[p["file"]]
    more = ""
    if tests:
        more += f'''
        <h2 class="mid">{e(tests[0])}</h2>
        {testlist(tests[1])}'''
    if p["file"] == "ocp-specs":
        more += "\n" + reader(CH)
    others = "".join(f'<li><a href="{q["file"]}.html"><strong>{q["say"]}</strong></a></li>' for q in PROBLEMS if q is not p)
    body = f'''    <section class="open prob" id="top" aria-labelledby="open-h">
      <div class="wrap">
        <div class="open-text">
          <h1 id="open-h">{p["say"]}.</h1>
          <p class="big">{p["do"]}</p>
          <p class="who">{p["who"]}</p>
          <p class="acts"><a class="btn" href="#contact" data-topic="{p["topic"]}">{p["button"]}</a></p>
        </div>
        <div class="open-stage">{stage(p["state"])}
          <p class="hint">Drag to turn it.</p></div>
      </div>
    </section>
    <section class="sec work" style="--c:var(--steel);--from:var(--hot)" aria-labelledby="work-h">
      <div class="wrap line start">
        <h2 id="work-h">{h}</h2>
        <p class="big">{lead}</p>
{tool()}{more}
        <p class="ask"><span>{p["do"]}</span> <a class="btn" href="#contact" data-topic="{p["topic"]}">{p["button"]}</a></p>
        <h2 class="mid">Got a different problem?</h2>
        <ul class="problems small">{others}</ul>
      </div>
    </section>
{contact(p["topic"])}'''
    data = ""
    if p["file"] in ("get-approved", "ocp-specs"):
        d = {c["id"]: dict(c=c["c"], docs=[{k: x[k] for k in ("doc", "url", "where", "points")} for x in SPECS["docs"][c["id"]]]) for c in CH}
        data = '\n  <script type="application/json" id="spec-data">' + json.dumps(d, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"
    pages[p["file"]] = shell(p["file"], f'{p["nav"]} | ASTRO Data Center Cooling', f'{p["say"]}. {p["do"]}', body, bar=p["button"], extra=data)

# ------------------------------------------------------------------ checks
ids = {k: re.findall(r' id="([^"]+)"', v) for k, v in pages.items()}
for k, v in pages.items():
    dup = {x for x in ids[k] if ids[k].count(x) > 1}
    bad = [h for h in set(re.findall(r'href="([^"]+)"', v)) if not re.match(r"https?:|mailto:|css/|img/|fonts/|js/", h)
           and not (h.split("#")[0] == "" and h[1:] in ids[k]) and not (h.split("#")[0].endswith(".html") and h.split("#")[0][:-5] in pages and (("#" not in h) or h.split("#")[1] in ids[h.split("#")[0][:-5]]))
           and not (h.startswith("specs/") and (ROOT / h).exists())]
    print(f"{k}.html {len(v.encode()) // 1024} KB", ("duplicate ids " + str(dup)) if dup else "", ("broken links " + str(bad)) if bad else "")
