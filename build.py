#!/usr/bin/env python3
"""Build the ICONIC match pages from matches/*.json. Run: python3 build.py"""
import datetime, glob, html, json, os, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = json.load(open(f"{ROOT}/site.json", encoding="utf-8"))
INDEX = "index.html" if "--files" in sys.argv else ""  # --files: link to files, for a preview without a web server
e = lambda s: html.escape(str(s), quote=True)


def nice(d):
    d = datetime.date.fromisoformat(d)
    return f"{d:%B} {d.day}, {d.year}"


AQUA, INK = "#5ec8c1", "#f2efe8"
MARK = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="#f2efe8" stroke-width="13"/><path d="M50 0V100" stroke="#5ec8c1" stroke-width="7"/><circle cx="50" cy="50" r="9" fill="#5ec8c1"/></svg>'


def led(parts, **data):
    attrs = "".join(f' data-{k}="{v}"' for k, v in data.items())
    return f'<canvas class="led" height="1" aria-hidden="true" data-led="{e(json.dumps(parts, ensure_ascii=False))}"{attrs}></canvas>'


def board(m):
    """Score on top, scorers and minutes underneath."""
    out = led([[m["home"], AQUA], [m["score"], INK], [m["away"], AQUA]], max=8, min=1.7)
    if m["goals"]:
        out += led([x for t, who, _ in m["goals"] for x in ([t, INK], [who.split(",")[0] + "   ", AQUA])], max=5, min=3)
    items = "".join(f"<li>{e(t)} {e(who)} ({e(s)})</li>" for t, who, s in m["goals"])
    return f'<section class="board" aria-label="Score and goals">{out}<div class="sr goals"><p>{e(m["home"])} {e(m["score"])} {e(m["away"])}</p><ul>{items}</ul></div></section>'


def page(title, desc, up, main, extra=""):
    robots = '<meta name="robots" content="noindex">' if SITE["preview"] else ""
    note = '<div class="note">Preview of the new ICONIC FC match pages.</div>' if SITE["preview"] else ""
    home = f"{up}{INDEX}"
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">{robots}
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@900&family=Instrument+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="{up}assets/style.css"></head><body>{note}
<header class="bar"><a class="mark b" href="{home}" aria-label="ICONIC FC matches">IC{MARK}NIC<small>FC</small></a><nav aria-label="Main"><a href="{home}">Moments</a><a href="{e(SITE['main_site'])}">Main site</a></nav></header>
{main}
<footer><span>ICONIC Football Collective</span><a href="https://www.instagram.com/iconicfootballcollective">@iconicfootballcollective</a><span>All photos © their photographers</span></footer>
{extra}<script src="{up}assets/led.js"></script></body></html>
"""


def hero(m, up, tag="div", href=""):
    pos = e(m.get("lead_position", "50% 50%"))
    return f'<{tag} class="hero"{href}><img src="{up}{m["photos"][0]["file"]}.jpg" alt="" style="object-position:{pos}"><h1>{e(m["headline"])}</h1></{tag}>'


def article(m):
    facts = "".join(f"<div><dt>{k}</dt><dd>{e(v)}</dd></div>" for k, v in (
        ("Date", nice(m["date"])), ("Competition", m.get("competition")), ("Venue", m.get("venue")), ("Photos", m["photographer"])) if v)
    gal = "".join(
        f'<button data-full="{p["file"]}.jpg" style="--r:{p["w"] / p["h"]:.3f}"><img src="{p["file"]}-s.jpg" width="{p["w"]}" height="{p["h"]}" loading="lazy" alt="{e(p["caption"])}"></button>'
        for p in m["photos"])
    main = f"""<main>{hero(m, "")}{board(m)}
<div class="story"><div class="side"><h2>{e(m['subtitle'])}</h2><dl>{facts}</dl></div>
<article class="text">{''.join(f'<p>{e(x)}</p>' for x in m['body'])}<p class="credit">[Photography by {e(m['photographer'])}]</p></article></div>
<section class="gal" id="gal" aria-label="Photo gallery">{gal}</section></main>"""
    box = '<dialog id="box" aria-label="Photo viewer"><img id="big" alt=""><div class="ctl"><p id="cap"></p><button id="prev">Previous</button><button id="next">Next</button><button id="shut">Close</button></div></dialog><script src="../assets/gallery.js"></script>'
    return page(f"{m['headline']} | ICONIC FC", m["subtitle"], "../", main, box)


def index(ms):
    t = ms[0]
    link = lambda m: f'{m["slug"]}/{INDEX}'
    cards = "".join(
        f'<a href="{link(m)}"><img src="{m["slug"]}/{m["photos"][0]["file"]}-s.jpg" alt="{e(m["photos"][0]["caption"])}" loading="lazy"><b class="b">{e(m["home"])} {e(m["score"])} {e(m["away"])}</b><span>{nice(m["date"])}. Photos by {e(m["photographer"])}</span></a>'
        for m in ms)
    main = f"""<main>{hero(t, t["slug"] + "/", "a", f' href="{link(t)}"')}{board(t)}
<section class="table"><h2>Moments</h2><div class="cards">{cards}</div></section></main>"""
    return page("Moments | ICONIC FC", "Match reports and photography from the ICONIC Football Collective.", "./", main)


ms = [json.load(open(f, encoding="utf-8")) for f in glob.glob(f"{ROOT}/matches/*.json")]
ms.sort(key=lambda m: (m["date"], m["slug"]), reverse=True)
for m in ms:
    for p in m["photos"]:
        for n in (p["file"] + ".jpg", p["file"] + "-s.jpg"):
            assert os.path.exists(f"{ROOT}/{m['slug']}/{n}"), f"missing photo {m['slug']}/{n}"
    open(f"{ROOT}/{m['slug']}/index.html", "w", encoding="utf-8").write(article(m))
open(f"{ROOT}/index.html", "w", encoding="utf-8").write(index(ms))
feed = [{k: m[k] for k in ("slug", "date", "home", "away", "score", "headline", "photographer")} for m in ms]
json.dump(feed, open(f"{ROOT}/matches.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)  # the homepage board reads this
print(f"Built {len(ms)} match page(s)")
