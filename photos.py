#!/usr/bin/env python3
"""Prepare photos: python3 photos.py <folder of originals> <match slug>
Orders by file name (a name starting 01 leads), writes 01.jpg / 01-s.jpg ... and prints the photos list."""
import glob, io, json, os, sys
from PIL import Image, ImageCms, ImageOps

src, slug = sys.argv[1:3]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "photos", slug)
os.makedirs(out, exist_ok=True)
names = sorted((f for f in os.listdir(src) if f.lower().endswith((".jpg", ".jpeg", ".png"))), key=lambda f: (not f.startswith("01"), f.lower()))[:20]
rows = []
for k, n in enumerate(names, 1):
    i = Image.open(os.path.join(src, n)); icc = i.info.get("icc_profile"); i = ImageOps.exif_transpose(i)
    i.thumbnail((2000, 2000), Image.LANCZOS)
    if icc:
        try: i = ImageCms.profileToProfile(i, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile("sRGB"), outputMode="RGB")
        except ImageCms.PyCMSError: pass
    i = i.convert("RGB"); i.info.clear()
    i.save(f"{out}/{k:02d}.jpg", quality=80, progressive=True)
    t = i.copy(); t.thumbnail((900, 900), Image.LANCZOS); t.save(f"{out}/{k:02d}-s.jpg", quality=76, progressive=True)
    rows.append(dict(file=f"{k:02d}", w=i.width, h=i.height, caption="", original=n))
print(json.dumps(rows, indent=1, ensure_ascii=False))
