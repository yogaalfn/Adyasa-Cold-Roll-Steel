#!/usr/bin/env python3
"""
Assemble the ten HTML pages from tools/templates/*.html with a shared header, footer and
navigation, and pre-render headline numbers from data/site-data.json.

Usage:  python3 tools/build_pages.py

Template tokens
  {{R}}                 relative path to the site root ("" or "../")
  {{v:path|d}}          number from site-data.json, d decimals, en-US grouping (e.g. {{v:kpi.capacity.v|0}})
  {{pct:path|d}}        fraction shown as percent
  {{chip:path}}         data-status chip for an object with "cls"
  {{src:path}}          source locator for an object with "src"
The generated HTML is plain static HTML: you may also edit the output pages directly.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TPL = ROOT / "tools" / "templates"
DATA = json.loads((ROOT / "data" / "site-data.json").read_text(encoding="utf-8"))

CLS = {
    "design_target": "Design target", "design_basis": "Design basis", "design_assumption": "Design assumption",
    "model_estimate": "Model estimate", "scenario_assumption": "Scenario assumption", "benchmark": "Benchmark",
    "derived_design_estimate": "Derived estimate", "planned_test_method": "Planned test method",
    "conditional_design_route": "Conditional route", "design_proposal": "Design proposal",
    "regional_context": "Regional context", "pending": "Pending decision",
}

# (key, output path, title, description, nav group, scripts)
SEARCH_META = '\n<meta name="claude:search" content="Multi-page corporate website for PT Adyasa Cold Roll Steel, an academic conceptual cold-rolling and Q&amp;P plant design for QP980 automotive steel. Visitors browse the product, the manufacturing process, an engineering dashboard with charts, sustainability, economics an animated 3D virtual plant tour and a Google Maps location. Navy and teal industrial engineering style with data-status labels on every figure.">'
PAGES = [
    ("home", "index.html", "PT Adyasa Cold Roll Steel — From hot-rolled coil to QP980",
     "An ITS academic conceptual plant design for cold-rolled QP980 advanced high-strength steel in JIIPE, Gresik, Indonesia.",
     None, ["home.js"]),
    ("about", "pages/about.html", "About Us — PT Adyasa Cold Roll Steel",
     "A cold-rolling plant concept for JIIPE, Gresik: project profile, location rationale, capacity and design goals.", "company", []),
    ("team", "pages/team.html", "Our Team — PT Adyasa Cold Roll Steel",
     "The ITS Materials and Metallurgical Engineering student team behind the PT Adyasa plant design.", "company", []),
    ("product", "pages/product.html", "Our Product: QP980 — PT Adyasa Cold Roll Steel",
     "QP980 cold-rolled coil for automotive structures: design targets, chemistry, coil dimensions and validation plan.", "product", ["product.js"]),
    ("process", "pages/process.html", "Manufacturing Process — PT Adyasa Cold Roll Steel",
     "Follow the strip from HRC through pickling, cold rolling, cleaning, quenching & partitioning and finishing to QP980.",
     "manufacturing", ["process.js"]),
    ("plant", "pages/plant-design.html", "Plant Design — PT Adyasa Cold Roll Steel",
     "Conceptual zoning of receiving, production, utilities and dispatch, prepared for a future SketchUp/GLB plant model.",
     "manufacturing", ["plant.js"]),
    ("tour", "virtual-plant/index.html", "Virtual Plant — PT Adyasa Cold Roll Steel",
     "Walk the QP980 plant in an animated 360° 3D simulation, with a 2D process route and equipment tags from the PFD.",
     "manufacturing", ["tour.js"]),
    ("engineering", "pages/engineering.html", "Engineering Dashboard — PT Adyasa Cold Roll Steel",
     "Design basis, mass balance, energy, utilities and equipment behind each QP980 coil, with sources for every value.",
     "engineering", ["engineering.js"]),
    ("sustainability", "pages/sustainability.html", "Sustainability — PT Adyasa Cold Roll Steel",
     "Estimated waste streams, handling routes, air emissions, Scope 1 and Scope 2 and planned environmental monitoring.",
     "engineering", ["sustainability.js"]),
    ("economics", "pages/economics.html", "Economics — PT Adyasa Cold Roll Steel",
     "Preliminary feasibility: investment, cost of production, cash flow, NPV, IRR and nine precomputed sensitivity scenarios.",
     "engineering", ["economics.js"]),
]
NEEDS_CHART = {"engineering", "sustainability", "economics", "process"}
NEEDS_PROCESS = {"process", "home", "tour", "plant", "engineering"}
NEEDS_EQUIP = {"plant", "tour", "engineering", "process"}

NAV = [
    ("company", "Company", [("about", "pages/about.html", "About Us", "Profile, location and design goals"),
                            ("team", "pages/team.html", "Our Team", "The ITS design team")]),
    ("product", "Product", "pages/product.html"),
    ("manufacturing", "Manufacturing", [("process", "pages/process.html", "Process", "HRC → QP980, line by line"),
                                        ("plant", "pages/plant-design.html", "Plant Design", "Zoning and layout model"),
                                        ("tour", "virtual-plant/index.html", "Virtual Plant", "3D plant tour, 360°")]),
    ("engineering", "Engineering", [("engineering", "pages/engineering.html", "Dashboard", "Mass, energy, utilities, equipment"),
                                    ("sustainability", "pages/sustainability.html", "Sustainability", "Waste, water and emissions"),
                                    ("economics", "pages/economics.html", "Economics", "Investment, cash flow, scenarios")]),
]

CHEV = '<svg class="chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'


def get(path):
    o = DATA
    for k in path.split("."):
        o = o[int(k)] if isinstance(o, list) else o[k]
    return o


def fmt(v, d):
    s = f"{v:,.{d}f}"
    return s.replace("-", "−")


def render_tokens(html, R):
    def rep(m):
        kind, arg = m.group(1), m.group(2)
        if kind == "R":
            return R
        path, _, d = arg.partition("|")
        if kind == "v":
            return fmt(get(path), int(d or 0))
        if kind == "pct":
            return fmt(get(path) * 100, int(d or 1)) + "%"
        if kind == "chip":
            c = get(path)["cls"]
            return f'<span class="cls" data-cls="{c}">{CLS[c]}</span>'
        if kind == "src":
            return f'<span class="src">{get(path)["src"]}</span>'
        raise ValueError(m.group(0))
    html = re.sub(r"\{\{(R)\}\}()", rep, html)
    return re.sub(r"\{\{(v|pct|chip|src):([^}]+)\}\}", rep, html)


def header(key, group, R):
    items = []
    items.append(f'<li class="nav-item mobile-only"><a class="nav-link" href="{R}index.html"'
                 f'{" aria-current=\"page\"" if key == "home" else ""}>Home</a></li>')
    for gid, label, target in NAV:
        if isinstance(target, str):
            cur = ' aria-current="page"' if key == gid else ""
            items.append(f'<li class="nav-item"><a class="nav-link" href="{R}{target}"{cur}>{label}</a></li>')
            continue
        is_cur = " is-current" if group == gid else ""
        links = []
        for k, href, nm, sub in target:
            cur = ' aria-current="page"' if key == k else ""
            links.append(f'<li><a href="{R}{href}"{cur}>{nm}<span>{sub}</span></a></li>')
        items.append(
            f'<li class="nav-item{is_cur}"><button class="nav-toggle" type="button" aria-expanded="false" '
            f'aria-controls="dd-{gid}">{label}{CHEV}</button>'
            f'<ul class="dropdown" id="dd-{gid}">{"".join(links)}</ul></li>')
    return f'''<a class="skip-link" href="#main">Skip to content</a>
<div class="status-bar" role="note"><div class="wrap"><strong>ITS academic plant design</strong><span>Conceptual design study — not an operating company. Figures are design targets, assumptions and model estimates.</span></div></div>
<header class="site-header">
 <div class="wrap">
  <a class="brand" href="{R}index.html" aria-label="PT Adyasa Cold Roll Steel — Home"><picture><source srcset="{R}assets/images/logo-adyasa.webp" type="image/webp"><img src="{R}assets/images/logo-adyasa.png" alt="PT Adyasa Cold Roll Steel" width="1029" height="240"></picture></a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><span class="bars" aria-hidden="true"></span><span class="lbl">Menu</span></button>
  <nav class="nav" id="site-nav" aria-label="Main">
   <ul>{"".join(items)}</ul>
  </nav>
 </div>
</header>'''


def footer(R):
    def ul(group):
        g = next(x for x in NAV if x[0] == group)
        return "".join(f'<li><a href="{R}{h}">{n}</a></li>' for _, h, n, _ in g[2])
    return f'''<section class="cta-band" aria-labelledby="cta-title">
 <div class="wrap">
  <div class="cta-copy">
   <p class="eyebrow">Explore the plant</p>
   <h2 id="cta-title">See QP980 take shape, coil by coil</h2>
   <p>Walk the plant in 3D, watch the Q&amp;P line heat up in simulation, or read the full process flow diagram.</p>
  </div>
  <div class="cta-actions">
   <a class="cta-card" href="{R}virtual-plant/index.html#sim3d"><span class="cta-ic" aria-hidden="true">◈</span><span><b>3D plant tour</b><span>12 stages, 360°</span></span></a>
   <a class="cta-card" href="{R}pages/process.html#thermal-sim"><span class="cta-ic" aria-hidden="true">▶</span><span><b>Thermal simulation</b><span>Q&amp;P line, 55 s video</span></span></a>
   <a class="cta-card" href="{R}pages/process.html#pfd"><span class="cta-ic" aria-hidden="true">⌗</span><span><b>Process flow diagram</b><span>Latest revision</span></span></a>
  </div>
 </div>
</section>
<footer class="site-footer">
 <div class="wrap">
  <div class="foot-grid">
   <div class="foot-brand">
    <a class="plate" href="{R}index.html"><img src="{R}assets/images/logo-adyasa.png" alt="PT Adyasa Cold Roll Steel" width="1029" height="240"></a>
    <p>An academic conceptual plant design by students of the Department of Materials and Metallurgical Engineering, Institut Teknologi Sepuluh Nopember (ITS), Surabaya — Industrial Process Design course, 2026.</p>
    <p class="small">PT Adyasa Cold Roll Steel is not an operating or commercial manufacturing company. No plant measurements exist; every figure is labelled with its data status and source.</p>
   </div>
   <div><h2>Company</h2><ul><li><a href="{R}index.html">Home</a></li>{ul("company")}</ul></div>
   <div><h2>Product</h2><ul><li><a href="{R}pages/product.html">QP980 coil</a></li></ul><h2 style="margin-top:22px">Manufacturing</h2><ul>{ul("manufacturing")}</ul></div>
   <div><h2>Engineering</h2><ul>{ul("engineering")}</ul></div>
   <div><h2>Credits</h2><ul><li>Logo: PT Adyasa design team</li><li>Illustrations: original SVG concept drawings</li><li>Fonts: DM Sans, IBM Plex Mono (SIL OFL)</li><li>Charts: Chart.js (MIT)</li></ul></div>
  </div>
  <div class="foot-bottom"><span>© <span id="year">2026</span> PT Adyasa design team · ITS Surabaya · Academic use</span><span>Dataset version {DATA["meta"]["version"]} · Workbook revision 14 Dec 2026</span></div>
 </div>
</footer>'''


def build():
    for key, out, title, desc, group, scripts in PAGES:
        R = "../" if "/" in out else ""
        body = (TPL / f"{key}.html").read_text(encoding="utf-8")
        js = [f'<script src="{R}assets/js/site.js"></script>', f'<script src="{R}data/site-data.js"></script>']
        if key in NEEDS_CHART:
            js.insert(0, f'<script src="{R}assets/vendor/chart.umd.min.js"></script>')
        if key in NEEDS_PROCESS:
            js.append(f'<script src="{R}data/process.js"></script>')
        if key in NEEDS_EQUIP:
            js.append(f'<script src="{R}data/equipment.js"></script><script src="{R}data/tour-stops.js"></script>')
        js += [f'<script src="{R}assets/js/{s}"></script>' for s in scripts]
        html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>{SEARCH_META if key == 'home' else ''}
<meta name="description" content="{desc}">
<meta name="theme-color" content="#082D54">
<link rel="icon" href="{R}assets/images/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="{R}assets/images/apple-touch-icon.png">
<link rel="stylesheet" href="{R}assets/css/fonts.css">
<link rel="stylesheet" href="{R}assets/css/main.css">
</head>
<body data-page="{key}">
{header(key, group, R)}
<main id="main" tabindex="-1">
{body}
</main>
{footer(R)}
{chr(10).join(js)}
</body>
</html>
'''
        html = render_tokens(html, R)
        p = ROOT / out
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(html, encoding="utf-8")
        print("wrote", out)


if __name__ == "__main__":
    build()
