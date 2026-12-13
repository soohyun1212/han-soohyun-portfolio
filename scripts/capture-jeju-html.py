"""Render the final Jeju HTML deck itself, not the superseded PDF."""
import io, json
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'src/data/project-evidence.json'
OUT = ROOT / 'public/images/evidence'
OUT.mkdir(parents=True, exist_ok=True)
project = next(p for p in json.loads((ROOT/'src/data/projects.json').read_text(encoding='utf-8')) if p['slug']=='jeju-emergency')
document = project['downloads']['HTML 발표 자료']
deck = ROOT/'public'/document.lstrip('/')
assert deck.is_file(), 'Final HTML deck must be reconstructed first'
stages = [
    [(3, '응급의료 정보 분산과 병상 수 불일치', 'Background')],
    [(4, '119 구급대원과 사용자별 업무 분석', 'User Research'), (5, '기존 서비스 비교와 네 가지 정보 표시 기준', 'Benchmarking')],
    [(6, '갱신·만료 시각과 데이터 출처 표시', 'Our Proposal')],
    [(8, '제주 전체 현황 및 의료기관별 상세 화면', 'Key Screen'), (9, '중증응급질환·인근 기관 비교·데이터 상태 알림', 'Key Screen')],
]
groups = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1,locale='ko-KR')
    for stage, entries in enumerate(stages):
        items=[]
        for n, label, expected in entries:
            page.goto(deck.as_uri()+'#'+str(n)+'a',wait_until='load')
            # Reload when only the fragment changes, so each capture starts fresh.
            page.reload(wait_until='load')
            slide=page.locator('section.slide').nth(n-1)
            slide.wait_for(state='visible',timeout=30000)
            assert page.locator('section.slide').count()==17
            assert expected.casefold() in (slide.text_content() or '').casefold(), (n,expected)
            page.evaluate("() => document.fonts.ready")
            page.add_style_tag(content='#hud,#timer,#play{display:none!important} *,*::before,*::after{animation:none!important;transition:none!important}')
            slide.evaluate("""async s => { await Promise.all([...s.querySelectorAll('img')].map(i => i.decode())); }""")
            # The original deck animates its numeric counters for 1.6s after a 350ms delay.
            if slide.locator('[data-count]').count():
                page.wait_for_timeout(2300)
                assert slide.locator('[data-count]').evaluate_all("els => els.every(el => el.textContent === Number(el.dataset.count).toLocaleString('ko-KR', {minimumFractionDigits: +(el.dataset.dec||0), maximumFractionDigits: +(el.dataset.dec||0)}) + (el.dataset.suffix||''))"), f'Incomplete counter animation on slide {n}'
            else:
                page.wait_for_timeout(150)
            assert slide.evaluate("(s)=>s.classList.contains('on')"), n
            box=slide.bounding_box()
            assert box and abs(box['width']-1920)<2 and abs(box['height']-1080)<2, box
            raw=slide.screenshot(animations='disabled',timeout=30000)
            im=Image.open(io.BytesIO(raw)).convert('RGB')
            assert im.size==(1920,1080)
            assert len(im.resize((96,54)).getcolors(96*54) or [])>80, f'Blank HTML capture {n}'
            name=f'jeju-html-{n:02d}.webp'
            im.save(OUT/name,'WEBP',quality=93,method=4)
            items.append({'image':f'/images/evidence/{name}','document':document,'page':n,'width':im.width,'height':im.height,'heading':label,'source':'html'})
            print(f'[HTML capture] Jeju slide {n}: {label}',flush=True)
        groups.append(items)
    browser.close()
manifest=json.loads(MANIFEST.read_text(encoding='utf-8'))
manifest['jeju-emergency']=groups
MANIFEST.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
