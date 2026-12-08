"""Render the revised Figma layout with the portfolio's original Pretendard font and actual portrait."""
from pathlib import Path
import json, html, tempfile
import fitz
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
data = json.loads((root / "assets/personal/layout.json").read_text(encoding="utf-8"))
font = (root / "public/fonts/PretendardVariable.woff2").as_uri()
photo = (root / "public/images/profile-portrait-01.jpg").as_uri()
target = root / "out/documents/han-soohyun-resume-and-cover-letter.pdf"
target.parent.mkdir(parents=True, exist_ok=True)
pages = []
for doc in data:
    parts = []
    for n in doc["nodes"]:
        pos = f'left:{n["x"]}px;top:{n["y"]}px;width:{n["w"]}px;height:{n["h"]}px;'
        if n["type"] == "TEXT":
            style = pos + f'font-size:{n["size"]}px;line-height:{n["lineHeight"]}px;font-weight:{n["weight"]};letter-spacing:{n["letterSpacing"]/100}em;color:{n["color"]};'
            parts.append(f'<div class="text" style="{style}">{html.escape(n["text"])}</div>')
        elif n["name"] == "실제 프로필 사진":
            parts.append(f'<div class="photo" style="{pos}"><img src="{photo}" alt=""></div>')
        else:
            parts.append(f'<div class="rule" style="{pos}background:{n["color"]}"></div>')
    pages.append('<section class="sheet">'+''.join(parts)+'</section>')
markup = f'''<!doctype html><html lang="ko"><meta charset="utf-8"><title>한수현 | 이력서 · 자기소개서</title><style>
@font-face {{font-family:Pretendard;src:url("{font}") format("woff2");font-weight:100 900;font-display:block}}
@page {{size:794px 1123px;margin:0}}
* {{box-sizing:border-box}}
html,body {{margin:0;padding:0;background:white;font-family:Pretendard,sans-serif}}
.sheet {{position:relative;width:794px;height:1123px;overflow:hidden;break-after:page;background:white}}
.sheet:last-child {{break-after:auto}}
.text,.rule,.photo {{position:absolute;margin:0;padding:0}}
.text {{white-space:pre;overflow:visible}}
.photo {{overflow:hidden}}
.photo img {{position:absolute;max-width:none;width:458.2px;height:257.3px;left:-146.5px;top:-43px}}
</style><body>{''.join(pages)}</body></html>'''
with tempfile.TemporaryDirectory() as tmp:
    source=Path(tmp)/"personal.html"
    source.write_text(markup,encoding="utf-8")
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--allow-file-access-from-files"])
        page=browser.new_page(viewport={"width":794,"height":1123})
        page.goto(source.as_uri())
        page.evaluate("document.fonts.ready")
        assert page.locator(".photo img").evaluate("(i)=>i.complete && i.naturalWidth>0")
        # Preserve explicit Figma line breaks. Fit a line only if the original font is wider.
        checks=page.evaluate("""() => {
          let adjusted=0; const failures=[];
          for (const n of document.querySelectorAll('.text')) {
            const width=n.clientWidth, h=n.clientHeight;
            const original=parseFloat(getComputedStyle(n).fontSize);
            let size=original;
            while(n.scrollWidth>width+1 && size>original*.92){size-=.15;n.style.fontSize=size+'px'}
            if(size<original)adjusted++;
            if(n.scrollWidth>width+2 || n.scrollHeight>h+2)failures.push({width,h,sw:n.scrollWidth,sh:n.scrollHeight});
          }
          return {adjusted,failures};
        }""")
        print("Personal PDF typography checks:",checks)
        assert not checks["failures"], checks
        page.pdf(path=str(target),prefer_css_page_size=True,print_background=True,margin={"top":"0","bottom":"0","left":"0","right":"0"})
        browser.close()
with fitz.open(target) as pdf:
    assert len(pdf)==2
    for p in pdf:
        assert 590<p.rect.width<600 and 835<p.rect.height<850
    text="".join(p.get_text() for p in pdf)
    assert "달란트" in text and "우수상" in text and "PT 우수작 선정" in text
    assert "자기소개서" in text
print("Revised personal PDF: 2 A4 pages, real portrait, updated awards, original contents")
