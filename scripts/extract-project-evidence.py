"""Render only PDF pages manually selected after visual inspection."""
import json
from pathlib import Path
import fitz
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/images/evidence"
OUT.mkdir(parents=True, exist_ok=True)
specs = json.loads((ROOT / "src/data/evidence-candidates.json").read_text(encoding="utf-8"))
reviewed = json.loads((ROOT / "src/data/reviewed-evidence.json").read_text(encoding="utf-8"))
assert set(specs) == set(reviewed), "Every project needs a reviewed page list"
manifest = {}
for slug, spec in specs.items():
    stages = []
    used = set()
    with fitz.open(ROOT / "public/documents" / spec["file"]) as doc:
        for stage, entries in enumerate(reviewed[slug]):
            items = []
            for n, label in entries:
                assert 1 <= n <= len(doc) and n not in used, (slug, n)
                p = doc[n-1]
                z = min(3, 2400 / max(p.rect.width, p.rect.height))
                pix = p.get_pixmap(matrix=fitz.Matrix(z,z), colorspace=fitz.csRGB, alpha=False)
                name = f"{slug}-{stage}-{n:03d}.webp"
                Image.frombytes("RGB",(pix.width,pix.height),pix.samples).save(OUT/name,"WEBP",quality=93,method=4)
                items.append({"image":f"/images/evidence/{name}","document":f"/documents/{spec['file']}","page":n,"width":pix.width,"height":pix.height,"heading":label})
                used.add(n)
                print(f"[image] {slug} stage {stage+1} page {n}: {label}",flush=True)
            stages.append(items)
    manifest[slug] = stages
    print(f"[project] {slug}: {len(used)} visually reviewed images",flush=True)
(ROOT/"src/data/project-evidence.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
