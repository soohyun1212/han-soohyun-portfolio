"""Capture the original published Aqui website with a real browser."""
import base64, io, json
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/images/evidence'
MANIFEST = ROOT / 'src/data/project-evidence.json'
URL = 'https://yaeichemil.github.io/aqui/'
items = []
with sync_playwright() as p:
    browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    page = browser.new_page(viewport={'width': 1600, 'height': 900}, device_scale_factor=1.5, locale='ko-KR')
    response = page.goto(URL, wait_until='domcontentloaded', timeout=90000)
    assert response and response.ok, 'Published site did not load'
    page.locator('#device_service_sequence').wait_for(state='attached', timeout=60000)
    page.evaluate('() => document.fonts.ready')
    page.evaluate("document.documentElement.style.scrollBehavior='auto'")
    page.wait_for_timeout(2000)
    for key, title, fragment in [('care','사별 전 케어로그','#before-service'),('archive','사별 후 아카이브','#after-service')]:
        if key == 'care':
            page.evaluate("""() => { const el=document.querySelector('#device_service_sequence'); window.scrollTo(0, el.getBoundingClientRect().top+scrollY+0.835*(el.offsetHeight-innerHeight)); }""")
        else:
            page.evaluate("""() => { const el=document.querySelector('.after-service_archive_overview'); window.scrollTo(0, el.getBoundingClientRect().top+scrollY); }""")
        page.wait_for_timeout(3500)
        page.evaluate("""async () => { const media=[...document.querySelectorAll('video')].filter(v=>{const r=v.getBoundingClientRect();return r.width>20&&r.height>20&&r.bottom>0&&r.top<innerHeight;}); await Promise.all(media.map(async v=>{try{v.muted=true; await Promise.race([v.play(),new Promise(resolve=>setTimeout(resolve,2500))]);}catch(e){}})); }""")
        page.wait_for_timeout(2000)
        page.evaluate("() => { const el=document.querySelector('#topBtn'); if(el) el.style.visibility='hidden'; }")
        raw=page.screenshot(timeout=60000, animations='allow')
        im=Image.open(io.BytesIO(raw)).convert('RGB')
        # A failed or blank render must not replace the source PDF evidence.
        thumb=im.resize((96,54))
        assert len(thumb.getcolors(96*54) or [])>80, f'Blank capture: {key}'
        name=f'aqui-web-{key}.webp'
        im.save(OUT/name,'WEBP',quality=92,method=4)
        items.append({'image':f'/images/evidence/{name}','document':URL+fragment,'page':0,'width':im.width,'height':im.height,'heading':title,'source':'web'})
        preview=im.copy();preview.thumbnail((720,405));buf=io.BytesIO();preview.save(buf,'JPEG',quality=75)
        print('CAPTURE_START '+key,flush=True)
        data=base64.b64encode(buf.getvalue()).decode()
        for i in range(0,len(data),1500): print('CAPTURE_DATA '+data[i:i+1500],flush=True)
        print('CAPTURE_END',flush=True)
    browser.close()
manifest=json.loads(MANIFEST.read_text(encoding='utf-8'))
assert len(items)==2
manifest['aqui'][2]=items
MANIFEST.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Two actual website screenshots added to the Aqui case study',flush=True)
