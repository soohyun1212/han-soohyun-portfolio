"""Render fixed PDF pages from earlier extraction logs and explicit headings.
Reject covers, contents, chapter dividers and weak text evidence.
Log every included page and a source-heading inventory for further inspection.
"""
import json, re
from pathlib import Path
import fitz
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/images/evidence"
OUT.mkdir(parents=True, exist_ok=True)
specs = json.loads((ROOT / "src/data/evidence-candidates.json").read_text(encoding="utf-8"))
manifest = {}
def norm(s):
    return re.sub(r"[^0-9a-z가-힣]", "", s.lower())
def heading(page):
    blocks=page.get_text("dict",clip=fitz.Rect(0,0,page.rect.width,page.rect.height*.30))["blocks"]
    lines=[]
    for b in blocks:
        for l in b.get("lines",[]):
            s="".join(x["text"] for x in l["spans"]).strip()
            if s: lines.append((max(x["size"] for x in l["spans"]),s))
    return " / ".join(s for _,s in sorted(lines,key=lambda a:-a[0])[:6])
def content_ok(page, title, body):
    if any(x in norm(title) for x in ("목차","tableofcontents","contents","projectindex")):
        return False
    if any(x in norm(body[:120]) for x in ("목차","tableofcontents","contents")):
        return False
    # Exclude covers and revision-history pages, including covers inside merged PDFs.
    nt, nb = norm(title), norm(body)
    if "표지" in nt or "개정이력" in nt or "revisionhistory" in nt:
        return False
    if sum(t in nb for t in ("소속", "작성자", "제출일", "버전")) >= 3 and len(nb) < 350:
        return False
    if not nt and ("화면설계서" in nb or "스토리보드" in nb) and len(nb) < 350:
        return False
    # Avoid almost-empty section dividers even when their title matches.
    area=abs(page.rect)
    imgs=page.get_image_info()
    substantial=[i for i in imgs if abs(fitz.Rect(i["bbox"]) & page.rect) > area*.025]
    try:
        shapes=sum(1 for d in page.get_drawings() if d.get("rect") and area*.001 < abs(d["rect"]) < area*.85)
    except Exception:
        shapes=0
    return len(norm(body)) >= 95 or (len(norm(body)) >= 30 and (len(substantial)>=1 or shapes>=6)) or (len(substantial)>=2)
for slug, spec in specs.items():
    stages=[[] for _ in range(4)]
    used=set()
    with fitz.open(ROOT / "public/documents" / spec["file"]) as doc:
        info={}
        for n in range(3,len(doc)+1):
            p=doc[n-1]
            title=heading(p)
            body=p.get_text()
            info[n]=(title,body)
        def add(stage,n,label,terms,exact=False):
            if n in used or n not in info:
                return False
            p=doc[n-1]; title,body=info[n]
            if not content_ok(p,title,body):
                return False
            target=norm(title if exact else body)
            if terms and not any(norm(t) in target for t in terms):
                return False
            pix=p.get_pixmap(matrix=fitz.Matrix(min(2,2200/max(p.rect.width,p.rect.height)),min(2,2200/max(p.rect.width,p.rect.height))),colorspace=fitz.csRGB,alpha=False)
            name=f"{slug}-{stage}-{n:03d}.webp"
            Image.frombytes("RGB",(pix.width,pix.height),pix.samples).save(OUT/name,"WEBP",quality=92,method=4)
            stages[stage].append({"image":f"/images/evidence/{name}","document":f"/documents/{spec['file']}","page":n,"width":pix.width,"height":pix.height,"heading":label})
            used.add(n)
            print(f"[image] {slug} stage {stage+1} page {n}: {title[:150]}",flush=True)
            return True
        for stage, fixed in enumerate(spec["stages"]):
            for n,*terms in fixed:
                # Rocket storyboard section has source PDF bookmarks, but no usable page heading.
                if slug=="rocket-fresh" and stage==3:
                    add(stage,n,"원본 화면설계 자료",[])
                else:
                    add(stage,n,"원본 "+terms[0]+" 자료",terms)
        for stage, labels in enumerate(spec["exact"]):
            for label in labels:
                if len(stages[stage])>=2: break
                for n,(title,body) in info.items():
                    # Match a whole heading segment, not an incidental keyword in a paragraph or TOC.
                    if not any(norm(line)==norm(label) for line in title.split(" / ")):
                        continue
                    if add(stage,n,label,[label],True): break
        # Inventory is diagnostic, not shown on the website.
        for n,(title,body) in info.items():
            if title and (slug in ("aqui", "medi-bridge", "rocket-fresh", "jeju-emergency") or n in used or any(norm(k) in norm(title) for k in ("인터뷰","설문","화면설계","스토리보드","정보구조","와이어프레임","페르소나","벤치마킹","사용성평가","핵심기능","flow","gazeplot"))):
                print(f"[heading] {slug} {n}: {title[:170]}")
    manifest[slug]=stages
    print(f"[project] {slug}: {sum(len(s) for s in stages)} images")
(ROOT/"src/data/project-evidence.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
