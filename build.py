#!/usr/bin/env python3
"""Build the ICONIC match pages from matches/*.json. Run: python3 build.py"""
import datetime, glob, html, json, os

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = json.load(open(f"{ROOT}/site.json", encoding="utf-8"))
e = lambda s: html.escape(str(s), quote=True)


def nice(d):
    d = datetime.date.fromisoformat(d)
    return f"{d:%B} {d.day}, {d.year}"


def line(m):
    return " | ".join(e(x) for x in (nice(m["date"]), m.get("competition"), m.get("venue")) if x)


def page(title, desc, up, main, extra="", image=""):
    robots = '<meta name="robots" content="noindex">' if SITE["preview"] else ""
    note = '<div class="note"><div class="wrap">Preview of the new ICONIC match section.</div></div>' if SITE["preview"] else ""
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">{robots}
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">{image}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;700&display=swap">
<link rel="stylesheet" href="{up}assets/style.css"></head><body>{note}
<header><div class="wrap"><a class="logo" href="{up}">ICONIC</a><nav aria-label="Main"><a href="{up}">Matches</a><a href="{e(SITE['main_site'])}">Main site</a></nav></div></header>
{main}
{extra}</body></html>
"""


def article(m):
    s = lambda p: f"--r:{p['w'] / p['h']:.3f}"
    lead = m["photos"][0]
    goals = "".join(f"<li><b>{e(a)}</b><span>{e(b)}</span><span>{e(c)}</span></li>" for a, b, c in m["goals"])
    gal = "".join(
        f'<button data-full="{p["file"]}.jpg" style="{s(p)}"><img src="{p["file"]}-s.jpg" width="{p["w"]}" height="{p["h"]}" loading="lazy" alt="{e(p["caption"])}"></button>'
        for p in m["photos"])
    main = f"""<main><div class="top"><div class="hero"><img src="{lead['file']}.jpg" alt="" style="object-position:{e(m.get('lead_position', '50% 50%'))}"><div class="wrap"><h1>{e(m['headline'])}</h1></div></div></div>
<div class="story"><p class="sub">{e(m['subtitle'])}</p><p class="date">{line(m)}</p></div>
<section class="goals" aria-label="Score and goals"><div class="score"><span>{e(m['home'])}</span><i>{e(m['score'])}</i><span>{e(m['away'])}</span></div>{f'<ol>{goals}</ol>' if goals else ''}</section>
<article class="story body">{''.join(f'<p>{e(x)}</p>' for x in m['body'])}<p class="credit">[Photography by {e(m['photographer'])}]</p></article>
<section class="wrap gal" id="gal" aria-label="Photo gallery">{gal}</section>
<div class="wrap back"><a href="../">All matches</a></div></main>"""
    box = '<dialog id="box" aria-label="Photo viewer"><img id="big" alt=""><div class="bar"><p id="cap"></p><button id="prev">Previous</button><button id="next">Next</button><button id="shut">Close</button></div></dialog><script src="../assets/gallery.js"></script>'
    return page(f"{m['headline']} | ICONIC", m["subtitle"], "../", main, box)


def index(ms):
    t = ms[0]
    cards = "".join(
        f'<a href="{m["slug"]}/"><img class="lead" src="{m["slug"]}/{m["photos"][0]["file"]}-s.jpg" alt="{e(m["photos"][0]["caption"])}" loading="lazy"><b>{e(m["home"])} {e(m["score"])} {e(m["away"])}</b><span>{nice(m["date"])}. Photography by {e(m["photographer"])}</span></a>'
        for m in ms)
    main = f"""<main><a class="hero" href="{t['slug']}/"><img src="{t['slug']}/{t['photos'][0]['file']}.jpg" alt="" style="object-position:{e(t.get('lead_position', '50% 50%'))}"><div class="wrap"><h1>{e(t['headline'])}</h1><p>{line(t)}</p><p class="go">Read the match report</p></div></a>
<section class="list wrap"><h2>All matches</h2><div class="cards">{cards}</div></section></main>"""
    return page("Matches | ICONIC", "Match reports and photography from the ICONIC network.", "./", main)


ms = [json.load(open(f, encoding="utf-8")) for f in glob.glob(f"{ROOT}/matches/*.json")]
ms.sort(key=lambda m: (m["date"], m["slug"]), reverse=True)
for m in ms:
    for p in m["photos"]:
        for n in (p["file"] + ".jpg", p["file"] + "-s.jpg"):
            assert os.path.exists(f"{ROOT}/{m['slug']}/{n}"), f"missing photo {m['slug']}/{n}"
    open(f"{ROOT}/{m['slug']}/index.html", "w", encoding="utf-8").write(article(m))
open(f"{ROOT}/index.html", "w", encoding="utf-8").write(index(ms))
print(f"Built {len(ms)} match page(s)")
