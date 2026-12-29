"""Builds the five section PDFs in specs/ and the data the site uses.

Run only when the spreadsheet or catalog changes. Needs: openpyxl, pymupdf, Pillow and Chrome.
  python tools/make_specs.py
Sources are in reference/ (kept off GitHub). Only the columns that quote OCP are read.
"""
import html, io, json, os, pathlib, subprocess, sys, tempfile
import openpyxl, pymupdf
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
XLSX = ROOT / "reference/OCP Data Center Hardware Specs.xlsx"
CATALOG = ROOT / "reference/ASTRO Data Center Cooling.pdf"
OUT = ROOT / "specs"
LINES = "".join(f'<i style="left:{36 + k * 3.4:.1f}pt"></i>' for k in range(5))
CHROME = os.environ.get("CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")
e = html.escape

# section id, title, colour, catalog spec sheet page, rows on the "Start here" tab, parts on the full list
SECTIONS = [
    ("cold-plates", "Cold plates, manifolds and hoses", "#A33A12", 5,
     ["Cold plates", "Rack manifolds", "ORV3 blind-mate manifolds", "Hoses and manual couplings"], ["Cold plates", "Manifolds"]),
    ("quick-disconnects", "Quick disconnects", "#A0359B", 7,
     ["Quick disconnects", "Mini quick disconnects", "Large quick connectors", "Blind-mate couplings", "Blind-mate quick connectors"], ["Quick disconnects and couplings"]),
    ("coolant-distribution", "Coolant distribution", "#1668C9", 9,
     ["CDU joints and components", "CDUs, liquid to liquid", "Pumping units", "Rear door heat exchangers", "Immersion-cooled parts"],
     ["CDUs, pumps and heat exchangers", "Coolants", "Leak detection and handling", "Immersion cooling"]),
    ("power", "Power", "#8A6700", 11, ["Rack power connectors", "Rack power cables"],
     ["Connectors and power cables", "Power shelves", "Power supplies", "Battery backup", "Power monitoring", "Facility power conversion", "Power racks"]),
    ("racks", "Racks and frames", "#3E4F58", 13,
     ["Rack frames, ORV3 base", "Rack frames, Meta ORV3", "Rack frames, Open Rack Wide", "NVIDIA MGX racks and trays"], ["Rack frames", "Chassis"]),
]


def read():
    wb = openpyxl.load_workbook(XLSX)
    start = {}
    for r in wb["Start here"].iter_rows(min_row=6, min_col=2, max_col=5):
        if r[0].value:
            start[r[0].value] = dict(part=r[0].value, doc=r[1].value, asks=r[2].value, where=r[3].value, url=r[1].hyperlink.target)
    full = []
    for r in wb["All hardware specs"].iter_rows(min_row=6, min_col=2, max_col=9, values_only=True):
        if r[1]:
            full.append(dict(zip(("group", "part", "title", "type", "year", "version", "by", "url"), r)))
    return start, full


CSS = """
@font-face{font-family:Archivo;src:url("%s");font-weight:100 900;font-stretch:62%% 125%%}
@page{size:612pt 792pt;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font:400 10pt/1.42 Archivo;color:#0E2A35;-webkit-print-color-adjust:exact}
.pg{width:612pt;height:792pt;padding:44pt 44pt 40pt 74pt;position:relative;overflow:hidden;break-after:page;background:#fff}
.pg>i{position:absolute;top:0;bottom:0;width:1.4pt;background:var(--c)}
h1{font-size:25pt;line-height:1.05;font-stretch:120%%;font-weight:650;letter-spacing:-.02em}
h1+p{margin:7pt 0 16pt;color:#48606B;font-size:10.5pt}
h2{font-size:13pt;font-stretch:112%%;font-weight:650;line-height:1.2}
a{color:#0E2A35;text-decoration-color:var(--c);text-decoration-thickness:1.2pt;text-underline-offset:2pt}
.doc{padding:11pt 0;border-top:.7pt solid #C4D2D8;position:relative}
.doc::before{content:"";position:absolute;left:-34.5pt;top:14pt;width:8pt;height:8pt;border-radius:50%%;border:2pt solid #0E2A35;background:#fff}
.doc .t{margin:2pt 0 6pt;font-weight:550}
.doc ul{list-style:none}.doc li{padding-left:11pt;position:relative;margin-top:2.5pt}
.doc li::before{content:"";position:absolute;left:0;top:6pt;width:5pt;height:1.6pt;background:var(--c)}
.doc .w{margin-top:6pt;color:#48606B}
.lib h2{margin:0 0 4pt}.lib section{margin-bottom:13pt}
.lib p{padding:4.6pt 0;border-top:.7pt solid #DCE5E9;display:grid;grid-template-columns:1fr 66pt 26pt;gap:10pt;line-height:1.3}
.lib p span{color:#48606B}
.src{position:absolute;left:74pt;right:44pt;bottom:20pt;font-size:7.6pt;color:#48606B;line-height:1.35}
"""
SRC = "Source: OCP contributions library, opencompute.org/contributions, read December 24, 2026. Check the OCP page before quoting a revision."


def points(asks):
    """Split the sheet's requirement text into short lines without breaking decimals or 'vs.' style text."""
    out = []
    for s in asks.replace(". ", ".|").split("|"):
        s = s.strip()
        if s:
            out.append(s if s.endswith(".") else s + ".")
    return out


def pages(sec, start, full):
    sid, title, colour, _, rows, parts = sec
    pg = []
    docs = [start[r] for r in rows]
    for k in range(0, len(docs), 5):
        body = "".join(f'<div class="doc"><h2>{e(d["part"])}</h2><p class="t"><a href="{e(d["url"])}">{e(d["doc"])}</a></p>'
                       f'<ul>{"".join(f"<li>{e(p)}</li>" for p in points(d["asks"]))}</ul><p class="w">Where to look: {e(d["where"])}</p></div>' for d in docs[k:k + 5])
        pg.append(f'<div class="pg" style="--c:{colour}">{LINES}<h1>What OCP asks for</h1><p>{e(title)}. Each title opens the full document.</p>{body}<p class="src">{SRC}</p></div>')
    # everything else OCP lists for this hardware, newest versions, no design files
    seen = {d["url"] for d in docs}
    blocks = []
    for part in parts:
        items = [x for x in full if x["part"] == part and x["version"] == "Newest listed" and x["type"] != "Design files" and x["url"] not in seen]
        if items:
            blocks.append((part, sorted(items, key=lambda x: -int(x["year"]))))
    cur, used = [], 0
    def flush(first):
        if cur:
            h = "<h1>More from OCP</h1><p>Every other document OCP lists for this hardware, newest version of each.</p>" if first else ""
            pg.append(f'<div class="pg lib" style="--c:{colour}">{LINES}{h}{"".join(cur)}<p class="src">{SRC}</p></div>')
    first = True
    for part, items in blocks:
        head = True
        chunk = []
        for x in items:
            need = 1 + (len(x["title"]) > 72) + (len(x["title"]) > 144)
            if used + need * .85 + 1.0 + head * 2 > (33 if first else 37):
                if chunk: cur.append(f'<section><h2>{e(part)}</h2>{"".join(chunk)}</section>')
                flush(first); first, cur, used, chunk, head = False, [], 0, [], True
            chunk.append(f'<p><a href="{e(x["url"])}">{e(x["title"])}</a><span>{e(x["type"])}</span><span>{x["year"]}</span></p>')
            used += need * .85 + .75 + (2 if head else 0); head = False
        if chunk: cur.append(f'<section><h2>{e(part)}</h2>{"".join(chunk)}</section>')
    flush(first)
    return pg


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    start, full = read()
    OUT.mkdir(exist_ok=True)
    font = (ROOT / "fonts/archivo-latin.woff2").as_uri()
    cat = pymupdf.open(CATALOG)
    manifest = {}
    with tempfile.TemporaryDirectory() as tmp:
        jobs = []
        for sec in SECTIONS:
            h = pathlib.Path(tmp, sec[0] + ".html"); p = pathlib.Path(tmp, sec[0] + ".pdf")
            h.write_text(f'<!doctype html><html lang="en"><meta charset="utf-8"><title>{e(sec[1])}</title><style>{CSS % font}</style>{"".join(pages(sec, start, full))}', encoding="utf-8")
            jobs.append((sec, p, subprocess.Popen([CHROME, "--headless=new", "--disable-gpu", f"--user-data-dir={tmp}/{sec[0]}-p", "--no-pdf-header-footer", "--allow-file-access-from-files", f"--print-to-pdf={p}", h.as_uri()],
                                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)))
        for sec, p, proc in jobs:
            proc.wait(60)
            sid, title, _, page, _, _ = sec
            d = pymupdf.open(); d.insert_pdf(cat, from_page=page - 1, to_page=page - 1)
            with pymupdf.open(p) as made: d.insert_pdf(made)
            d.set_metadata({"title": f"{title}: ASTRO spec sheet and OCP documents", "author": "ASTRO Test Lab"})
            d.save(OUT / f"{sid}.pdf", garbage=4, deflate=True)
            info = []
            for old in OUT.glob(f"{sid}-*.webp"): old.unlink()
            for i, pg in enumerate(d, 1):
                px = pg.get_pixmap(dpi=170)
                Image.frombytes("RGB", (px.width, px.height), px.samples).save(OUT / f"{sid}-{i}.webp", quality=82, method=6)
                W, H = pg.rect.width, pg.rect.height
                r4 = lambda b: [round(b[0] / W * 100, 2), round(b[1] / H * 100, 2), round((b[2] - b[0]) / W * 100, 2), round((b[3] - b[1]) / H * 100, 2)]
                lines = [(r4(l["bbox"]), "".join(s["text"] for s in l["spans"]).strip()) for b in pg.get_text("dict", sort=True)["blocks"] for l in b.get("lines", [])]
                info.append(dict(text=[[*b, t] for b, t in lines if t], links=[[*r4(l["from"]), l["uri"]] for l in pg.get_links() if l.get("uri")]))
            (OUT / f"{sid}.json").write_text(json.dumps(info, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            manifest[sid] = len(info); d.close()
            print(sid, len(info), "pages", (OUT / f"{sid}.pdf").stat().st_size // 1024, "KB")
    data = dict(pages=manifest, docs={sid: [dict(start[r], points=points(start[r]["asks"])) for r in rows] for sid, _, _, _, rows, _ in SECTIONS})
    (ROOT / "tools/specs.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")


main()
