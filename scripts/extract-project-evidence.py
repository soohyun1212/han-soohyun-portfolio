"""Render only explicitly reviewed PDF pages, never keyword-selected pages.
The review file must name the project, stage, exact page, document and a
visible heading/caption. No reviewed pages means no injected images.
"""
import json
import re
from pathlib import Path
import fitz
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/images/evidence"
OUT.mkdir(parents=True, exist_ok=True)
reviewed = json.loads((ROOT / "src/data/reviewed-evidence.json").read_text(encoding="utf-8"))
projects = {p["slug"]: p for p in json.loads((ROOT / "src/data/projects.json").read_text(encoding="utf-8"))}
manifest = {}
def norm(s):
    return re.sub(r"[^0-9a-z가-힣]", "", s.lower())
for slug, entries in reviewed.items():
    if slug not in projects:
        raise ValueError(f"Unknown project: {slug}")
    stages = [[] for _ in projects[slug]["process"]]
    for entry in entries:
        stage, n, filename, heading = (entry[k] for k in ("stage", "page", "document", "heading"))
        if not (0 <= stage < len(stages) and n >= 3 and heading.strip() and Path(filename).name == filename and filename.endswith(".pdf")):
            raise ValueError(f"Invalid reviewed entry: {entry}")
        with fitz.open(ROOT / "public/documents" / filename) as doc:
            if n > len(doc):
                raise ValueError(f"Page outside source: {entry}")
            page = doc[n-1]
            # A reviewed page must not be a contents page. No automatic replacement.
            first_lines = norm(" ".join(page.get_text().splitlines()[:5]))
            if any(word in first_lines[:40] for word in ("목차", "tableofcontents", "contents", "index")):
                raise ValueError(f"Contents page is not evidence: {entry}")
            pix = page.get_pixmap(matrix=fitz.Matrix(min(2,1900/max(page.rect.width,page.rect.height)),min(2,1900/max(page.rect.width,page.rect.height))),colorspace=fitz.csRGB,alpha=False)
            name = f"{slug}-{stage}-{n:03d}.webp"
            Image.frombytes("RGB",(pix.width,pix.height),pix.samples).save(OUT / name,"WEBP",quality=90,method=4)
            stages[stage].append({"image":f"/images/evidence/{name}","document":f"/documents/{filename}","page":n,"width":pix.width,"height":pix.height,"heading":heading})
    manifest[slug] = stages
(ROOT / "src/data/project-evidence.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(f"Rendered {sum(len(s) for p in manifest.values() for s in p)} explicitly reviewed pages.")
