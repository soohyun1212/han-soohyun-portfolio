"""Browser regression checks on the actual static export, before deploying."""
import functools
import json
import http.server
from pathlib import Path
import tempfile
import threading
from playwright.sync_api import sync_playwright

def assert_contact_layout(page, context_label):
    values = page.locator(".contact-workspace .contact-value")
    assert values.count() == 2, context_label
    for value in values.all():
        result = value.evaluate("""el => {
            const range = document.createRange();
            range.selectNodeContents(el);
            const rects = [...range.getClientRects()];
            const parent = el.parentElement.getBoundingClientRect();
            return {lines: new Set(rects.map(r => Math.round(r.top))).size,
                    fits: rects.every(r => r.left >= parent.left - 1 && r.right <= parent.right + 1)};
        }""")
        assert result["lines"] == 1 and result["fits"], (context_label, result)
    boxes = page.locator(".contact-workspace .contact-grid > div").evaluate_all("""els => els.map(el => ({
        top:el.getBoundingClientRect().top,
        value:el.querySelector('.contact-value').getBoundingClientRect().top,
        action:el.querySelector('.contact-action').getBoundingClientRect().top
    }))""")
    if abs(boxes[0]["top"] - boxes[1]["top"]) < 2:
        assert abs(boxes[0]["value"] - boxes[1]["value"]) < 2, (context_label, boxes)
        assert abs(boxes[0]["action"] - boxes[1]["action"]) < 2, (context_label, boxes)

ROOT = Path(__file__).resolve().parents[1]
BASE = "/han-soohyun-portfolio/"
with tempfile.TemporaryDirectory() as temp:
    (Path(temp) / BASE.strip("/")).symlink_to(ROOT / "out", target_is_directory=True)
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=temp)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    origin = f"http://127.0.0.1:{server.server_port}"
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
        page = context.new_page()
        for width in (1920, 1680, 1440, 1024, 390):
            page.set_viewport_size({"width": width, "height": 1050 if width == 1680 else 1080 if width > 1000 else 844})
            page.goto(origin + BASE, wait_until="networkidle")
            page.evaluate("document.fonts.ready")
            for section, menu in (("about", "about"), ("projects", "projects"), ("planning-approach", "about"), ("contact", "contact")):
                page.locator("#" + section).evaluate("(el) => el.scrollIntoView({behavior:'instant',block:'start'})")
                page.wait_for_function("(menu) => document.querySelector('.site-header nav a[aria-current]')?.hash === '#' + menu", arg=menu)
                assert page.locator(".site-header nav a[aria-current]").count() == 1
            page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
            page.wait_for_function("!document.querySelector('.site-header nav a[aria-current]')")
            if width > 1100:
                geometry = page.evaluate("""() => {
                    const rect = s => document.querySelector(s).getBoundingClientRect();
                    const hero = rect('.hero'), header = rect('.header-inner'), next = rect('#about'), cue = rect('.hero-scroll');
                    return {heroBottom:hero.bottom, nextTop:next.top, cueBottom:cue.bottom, height:innerHeight, left:hero.left, right:hero.right, headerLeft:header.left, headerRight:header.right};
                }""")
                assert abs(geometry["left"]-geometry["headerLeft"]) <= 1 and abs(geometry["right"]-geometry["headerRight"]) <= 1, (width,geometry)
                assert abs(geometry["heroBottom"]-geometry["height"]) <= 1, (width,geometry)
                assert geometry["nextTop"] >= geometry["height"]-1 and abs(geometry["cueBottom"]-geometry["heroBottom"]) <= 1, (width,geometry)

            project_titles_home = {p['slug']:p['title'] for p in json.loads((ROOT/'src/data/projects.json').read_text(encoding='utf-8'))}
            assert page.locator(".planning-evidence-project").all_text_contents() == [project_titles_home[k] for k in ("hanatour", "jeju-emergency", "aqui")]
            for card in page.locator(".featured-project-grid a.featured-card, .all-project-grid a.project-card").all():
                slug = card.get_attribute("href").rstrip("/").rsplit("/", 1)[-1]
                assert card.locator("h3").inner_text() == project_titles_home[slug], slug
            examples = page.locator(".ai-work-examples")
            assert examples.count() == 1
            assert not examples.evaluate("(el) => el.open")
            examples.locator("summary").click()
            assert examples.evaluate("(el) => el.open")
            assert examples.locator(".ai-examples-grid article").count() == 3
            assert examples.locator(".ai-example-links a").count() == 3
            assert page.locator('#built-with-ai a[href*="github.com"]').count() == 0
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), width
            examples.locator("summary").click()
            assert not examples.evaluate("(el) => el.open")
            semantic_icons = page.locator(".portfolio-home .portfolio-icon:not(.ai-stage-marker .portfolio-icon):not(.ai-work-examples .portfolio-icon)")
            names = semantic_icons.evaluate_all("(icons) => icons.map(icon => icon.dataset.icon)")
            paths = semantic_icons.evaluate_all("(icons) => icons.map(icon => icon.innerHTML)")
            assert len(names) == 30, names
            assert len(names) == len(set(names)), names
            assert len(paths) == len(set(paths)), paths
            boxes = semantic_icons.evaluate_all("""(icons) => icons.map(icon => {
                const r = icon.getBoundingClientRect(), b = icon.getBBox();
                return {name:icon.dataset.icon,w:r.width,h:r.height,x:b.x,y:b.y,bw:b.width,bh:b.height,ratio:icon.getAttribute('preserveAspectRatio')};
            })""")
            for b in boxes:
                assert abs(b["w"]-b["h"]) <= 1, (width,b)
                assert b["ratio"] == "xMidYMid meet", b
                assert b["x"] >= 0 and b["y"] >= 0 and b["x"]+b["bw"] <= 24.05 and b["y"]+b["bh"] <= 24.05, b
            for icon in page.locator(".planning-mark .portfolio-icon").all():
                assert float(icon.evaluate("(el)=>getComputedStyle(el).strokeWidth.replace('px','')")) <= 1.1
            assert page.locator(".competency").count() == 6
            for card in page.locator(".competency").all():
                number = card.locator(".competency-number").bounding_box()
                icon = card.locator(".portfolio-icon").bounding_box()
                heading = card.locator("h3").bounding_box()
                assert number and icon and heading
                assert number["x"] + number["width"] <= icon["x"] - 4, (width, number, icon)
                assert icon["x"] + icon["width"] <= heading["x"] - 8, (width, icon, heading)
            cards = page.locator(".featured-project-grid > .featured-card")
            assert cards.count() == 3
            lead = cards.first
            assert "/aqui" in lead.get_attribute("href")
            assert lead.get_attribute("data-layout") == "aqui-side-by-side-v2"
            assert lead.locator('[data-icon-source="rounded-paw"] ellipse').count() == 4 and lead.locator('[data-icon-source="rounded-paw"] path').count() == 1
            assert lead.locator(":scope > .aqui-feature-copy").count() == 1
            assert lead.locator(":scope > .project-cover").count() == 1
            assert any("/hanatour" in c.get_attribute("href") for c in cards.all())
            cover = lead.locator(".project-cover").bounding_box()
            heading = lead.locator("h3").bounding_box()
            body = lead.locator("p").bounding_box()
            assert cover and heading and body
            if width > 850:
                assert cover["x"] + cover["width"] <= heading["x"] - 12, (width, cover, heading)
                assert abs(heading["x"] - body["x"]) <= 2, (width, heading, body)
            else:
                assert cover["y"] + cover["height"] <= heading["y"] + 2
            assert lead.locator("p").evaluate("(el) => getComputedStyle(el).textIndent") == "0px"
            assert page.locator(".copy-status").count() == 0
            form = page.locator("#contact .contact-form")
            assert_contact_layout(page, ("home", width))
            assert form.count() == 1
            assert form.locator("input[required]").count() == 2
            assert form.locator("textarea[required]").count() == 1
            assert form.evaluate("(el)=>el.checkValidity()") is False
            assert page.locator('#contact a[href^="tel:"]').count() == 1
            assert page.locator('#contact a[href^="mailto:"]').count() == 1
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), width
            field = form.locator("#contact-email")
            field.fill("not-an-email")
            assert not field.evaluate("(el)=>el.validity.valid")
            field.fill("")
            assert form.locator("button[type=submit]").bounding_box()["height"] >= 44
            other = page.locator(".all-project-grid .project-card")
            assert other.count() == 5
            hrefs = [card.get_attribute("href") for card in other.all()]
            jeju = next(i for i, href in enumerate(hrefs) if "/jeju-emergency" in href)
            weverse = next(i for i, href in enumerate(hrefs) if "/weverse" in href)
            assert abs(jeju - weverse) == 1
            assert not set(hrefs).intersection(card.get_attribute("href") for card in cards.all())
            assert not any("," in title for title in page.locator(".project-card h3").all_text_contents())
            assert lead.locator(".card-honors li").count() == 2
            assert "계원예술대학교 조형예술제" in lead.locator(".card-honors li").first.inner_text()
            assert "PT 우수작" in lead.locator(".card-honors li").first.inner_text()
            assert "계원예술대학교 달란트 창업경진대회" in lead.locator(".card-honors li").last.inner_text()
            assert "우수상" in lead.locator(".card-honors li").last.inner_text()
            medi = page.locator('.featured-project-grid > a[href*="/medi-bridge"]')
            assert medi.count() == 1
            assert medi.locator(".card-honors li").count() == 1
            assert "기획서 부문 입선" in medi.locator(".card-honors").inner_text()
            assert page.locator(".featured-project-grid .card-honors li").count() == 3
            print(f"Home layout verified at {width}px", flush=True)
        # Mock the real third-party endpoint; never send test messages to the owner in CI.
        endpoint = "https://formsubmit.co/ajax/sky4194119@naver.com"
        form = page.locator("#contact .contact-form")
        status = form.locator('[role=status]')
        submit = form.locator("button[type=submit]")
        form.locator("#contact-name").fill("테스트 담당자")
        form.locator("#contact-email").fill("test@example.com")
        form.locator("#contact-message").fill("문의 테스트 & 확인")
        assert form.evaluate("(el)=>el.checkValidity()")
        received = []
        mode = ["activation"]
        def mock_submit(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204, headers={"access-control-allow-origin":"*", "access-control-allow-methods":"POST, OPTIONS", "access-control-allow-headers":"content-type, accept"})
                return
            received.append(route.request.post_data_json)
            payload = {"success":"false","message":"This form needs Activation"} if mode[0]=="activation" else {"success":"false","message":"Unable to submit form"} if mode[0]=="error" else {"success":"true","message":"The form was submitted successfully."}
            route.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin":"*"}, body=json.dumps(payload))
        page.route(endpoint, mock_submit)
        current_url = page.url
        submit.click()
        page.wait_for_function("document.querySelector('.contact-form-notice').dataset.status === 'activation'")
        assert form.locator("#contact-message").input_value() == "문의 테스트 & 확인"
        mode[0] = "error"
        submit.click()
        page.wait_for_function("document.querySelector('.contact-form-notice').dataset.status === 'error'")
        assert form.locator("#contact-message").input_value() == "문의 테스트 & 확인"
        mode[0] = "success"
        submit.click()
        page.wait_for_function("document.querySelector('.contact-form-notice').dataset.status === 'success'")
        assert "문의가 접수되었습니다" in status.inner_text()
        assert form.locator("#contact-message").input_value() == ""
        assert page.url == current_url
        assert len(received) == 3
        assert all(r["email"] == "test@example.com" and r["name"] == "테스트 담당자" and r["message"] == "문의 테스트 & 확인" and r["_subject"] == "[포트폴리오 문의] 테스트 담당자" for r in received)
        page.unroute(endpoint, mock_submit)
        print("Contact AJAX success, activation and error behavior verified with mocked responses", flush=True)
        dialogs = []
        def on_dialog(dialog):
            dialogs.append((dialog.type, dialog.message))
            dialog.accept()
        page.on("dialog", on_dialog)
        for button, label in zip(page.locator(".contact-action").all(), ("이메일 주소", "전화번호")):
            with page.expect_event("dialog", timeout=10000):
                button.click()
            assert dialogs[-1] == ("alert", label + " 복사 완료"), dialogs
        assert len(dialogs) == 2
        print("Both clipboard actions produce native browser alerts", flush=True)
        for slug in ("aqui", "medi-bridge", "hanatour", "jeju-emergency", "weverse", "momoa", "rocket-fresh", "kaywon"):
            page.goto(origin + BASE + "projects/" + slug + "/", wait_until="networkidle")
            page.wait_for_function("document.querySelector('.site-header nav a[aria-current]')?.hash === '#projects'")
            assert page.locator(".case-lead h1").count() == 1
            assert page.locator(".case-highlight").count() == 0, slug
            project_data = next(p for p in json.loads((ROOT/'src/data/projects.json').read_text(encoding='utf-8')) if p['slug']==slug)
            assert page.locator("#process .evidence-step h3").all_text_contents() == [step["title"] for step in project_data["process"]], slug
            project_titles = {p['slug']:p['title'] for p in json.loads((ROOT/'src/data/projects.json').read_text(encoding='utf-8'))}
            assert page.title() == project_titles[slug] + " | 한수현 포트폴리오", slug
            for link in page.locator(".project-pagination a:has(strong)").all():
                target = link.get_attribute("href").rstrip("/").split("/")[-1]
                assert link.locator("strong").inner_text() == project_titles[target], (slug,target)
            assert page.locator(".case-study main .case-flow").count() == 1, slug
            assert page.locator(".case-study main .case-flow .portfolio-icon").count() == 3, slug
            assert page.locator(".detail-footer .contact-action").count() == 2, slug
            assert page.locator(".detail-footer .contact-form").count() == 1, slug
            assert page.locator(".detail-footer .contact-form input[required]").count() == 2, slug
            assert page.locator(".detail-footer .contact-form textarea[required]").count() == 1, slug
            assert page.locator(".detail-footer .site-footer .personal-downloads a").count() == 2, slug
            assert page.locator(".detail-footer a[download]").count() == 1, slug
            assert page.locator(".detail-footer a[download]").get_attribute("download") == "한수현_이력서 및 자기소개서.pdf", slug
            assert page.locator(".detail-footer a[download]").get_attribute("href").endswith("/documents/한수현_이력서 및 자기소개서.pdf"), slug
            assert page.locator(".case-finale").count() == 0, slug
            decisions = page.locator("#decisions .case-decision")
            assert decisions.count() >= 1, slug
            for row in decisions.all():
                assert row.locator(".decision-reason").count() == 1
                assert row.locator(".decision-response").count() == 1
                assert row.locator("h3").evaluate("(el)=>parseFloat(getComputedStyle(el).fontSize)") <= 21.1
            assert page.locator(".case-article > #result").count() == 1
            assert page.locator(".case-article > #reflection").count() == 1
            assert page.locator("#result .outcome-headline").count() == 1, slug
            assert page.locator("#result .outcome-output").count() >= 2, slug
            assert page.locator("#reflection .reflection-takeaway").count() == 1, slug
            if slug in ("hanatour", "weverse"):
                assert page.locator("#result .outcome-stat").count() >= 2, slug
            assert page.locator("#result img").count() == 0, slug
            assert page.locator("#reflection .reflection-takeaway").evaluate("(el)=>parseFloat(getComputedStyle(el).fontSize)") <= 20.1, slug
            assert page.locator("#result .outcome-headline").evaluate("(el)=>parseFloat(getComputedStyle(el).fontSize)") <= 24.1, slug
            assert page.locator(".case-article > #deliverables").count() == 1
            project_materials = project_data["materials"]
            meta_materials = page.locator(".case-meta-deliverables-link .metadata-item > span:last-child").all_text_contents()
            assert meta_materials == project_materials, (slug, meta_materials, project_materials)
            assert page.locator(".case-meta-deliverables-link").get_attribute("href") == "#deliverables", slug
            material_buttons = page.locator("#deliverables .deliverable-button")
            assert material_buttons.count() == len(project_materials), slug
            for material, button in zip(project_materials, material_buttons.all()):
                assert button.get_attribute("aria-label") == material + " 보기", (slug, material)
                assert button.get_attribute("href"), (slug, material)

            for width in (1440, 390):
                page.set_viewport_size({"width": width, "height": 900})
                assert_contact_layout(page, (slug, width))
                page.locator('.case-jump-nav a[href="#decisions"]').click()
                page.wait_for_function("document.querySelector('.case-jump-nav a[href=\"#decisions\"]').getAttribute('aria-current') === 'location'")
                page.wait_for_function("document.querySelector('#decisions h2').getBoundingClientRect().top >= document.querySelector('.site-header').getBoundingClientRect().bottom - 1")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (slug, width)
                for row in decisions.all():
                    heading = row.locator(".case-decision-title").bounding_box()
                    body = row.locator(".case-decision-columns").bounding_box()
                    reason = row.locator(".decision-reason").bounding_box()
                    response = row.locator(".decision-response").bounding_box()
                    assert heading and body and reason and response, (slug,width)
                    assert response["y"] >= reason["y"] + reason["height"] + 12, (slug,width)
                    if width > 760:
                        assert body["x"] >= heading["x"] + heading["width"] + 24, (slug,width)
                    else:
                        assert body["y"] >= heading["y"] + heading["height"] + 14, (slug,width)
            for step in page.locator("#process .evidence-step:has(.evidence-gallery)").all():
                copy = step.locator(".evidence-step-copy").bounding_box()
                gallery = step.locator(".evidence-gallery").bounding_box()
                assert copy and gallery, (slug,width)
                assert gallery["y"] - copy["y"] - copy["height"] >= 26 or gallery["x"] - copy["x"] - copy["width"] >= 26, (slug, width, copy, gallery)
            if slug == "aqui":
                assert page.locator("#process .process-survey-row").count() == 2
                assert "65.6%" in page.locator("#process .process-survey").inner_text()
                assert "12.5%" in page.locator("#process .process-survey").inner_text()
                assert page.locator("#process .outcome-stats .outcome-stat").count() == 2
                assert page.locator("#process .outcome-track").first.evaluate("(el)=>getComputedStyle(el).height") == "13px"
                assert page.locator("#process .outcome-stat[data-accent='true']").count() == 1
            if slug == "hanatour":
                assert page.locator("#process .evidence-step").count() == 6
                assert "보험 항공+호텔" in page.locator("#process").inner_text()
                assert "16명" in page.locator("#result").inner_text()
                assert page.locator("#result .outcome-stat").count() == 4
                assert page.locator("#result .outcome-stat[data-accent='true']").count() == 2
                assert page.locator("#result .outcome-track").first.evaluate("(el)=>getComputedStyle(el).height") == "13px"
                assert [a.get_attribute("href").rsplit("#page=",1)[-1] for a in page.locator("#process .evidence-figure figcaption a").all()] == ["6","8","50","20","26","28","30","35"]
                assert page.locator('#deliverables a[aria-label="완료보고서 및 화면설계서 보기"]').count() == 1
                assert "11건 통과" in page.locator("#result").inner_text()
                assert "v.0.4" in page.locator("#result").inner_text()
                assert "v.0.3" not in page.locator("main").inner_text()
                assert "화면설계서에 반영했습니다" in page.locator("#overview").inner_text()
                assert page.locator("#result .outcome-stat-note-value").count() == 2
                for note_value in page.locator("#result .outcome-stat-note-value").all():
                    assert note_value.evaluate("(el)=>getComputedStyle(el).whiteSpace") == "nowrap"
            images = page.locator("#process .evidence-figure img")
            assert images.count() == (8 if slug == 'hanatour' else 6 if slug in ('aqui', 'jeju-emergency') else 5), (slug, images.count())
            if slug == "jeju-emergency":
                expected_pages = [3, 4, 5, 6, 8, 9]
                assert [img.get_attribute("src").rsplit("/", 1)[-1] for img in images.all()] == [f"jeju-html-{n:02d}.webp" for n in expected_pages]
                links = page.locator("#process .evidence-figure figcaption a").all()
                assert [link.get_attribute("href").rsplit("#", 1)[-1] for link in links] == [f"{n}a" for n in expected_pages]
                assert all(".html#" in link.get_attribute("href") for link in links)
                assert "HTML 발표 자료 구현" not in page.locator("#overview").inner_text()
            for row in page.locator("#overview .case-roles article").all():
                assert row.evaluate("(el)=>parseFloat(getComputedStyle(el).borderBottomWidth)") >= 1, slug
            if slug == "medi-bridge":
                assert page.locator("#process .evidence-step").nth(2).locator('a[href$="#page=54"]').count() == 1
                assert page.locator('#process a[href$="#page=43"]').count() == 0
                assert page.locator("#process .evidence-step").nth(3).locator('a[href$="#page=57"]').count() == 1
                assert page.locator("#process .evidence-step").nth(3).locator('a[href$="#page=77"]').count() == 1
                assert "타운워칭" not in page.locator("main").inner_text()
                assert "타운왓칭" in page.locator("#process").inner_text()
            page.set_viewport_size({"width":1440,"height":900})
            image_button = page.locator("#process .evidence-image-button").first
            image_button.scroll_into_view_if_needed()
            page.mouse.move(1,1)
            page.wait_for_timeout(200)
            resting_shadow = image_button.evaluate("(el)=>getComputedStyle(el).boxShadow")
            image_button.hover()
            page.wait_for_timeout(200)
            hover_shadow = image_button.evaluate("(el)=>getComputedStyle(el).boxShadow")
            assert resting_shadow != "none" and hover_shadow != "none" and hover_shadow != resting_shadow, (slug, resting_shadow, hover_shadow)
            image_button.click()
            assert page.locator(".evidence-dialog[open]").count() == 1, slug
            assert page.locator(".evidence-dialog[open]").evaluate("(el)=>getComputedStyle(el).boxShadow") != "none", slug
            page.keyboard.press("Escape")
            assert page.locator(".evidence-dialog[open]").count() == 0, slug
            for img in images.all():
                assert img.evaluate("(im) => { im.loading='eager'; return im.decode().then(()=>im.naturalWidth>0,()=>false); }"), slug
            if slug == "aqui":
                archive = page.locator("#archive")
                assert archive.get_attribute("data-layout") == "pair"
                pictures = archive.locator(".evidence-image-button")
                assert pictures.count() == 2
                a, b = pictures.nth(0).bounding_box(), pictures.nth(1).bounding_box()
                assert a and b and abs(a["y"]-b["y"]) < 2 and abs(a["height"]-b["height"]) < 2
                assert a["x"]+a["width"] < b["x"]
                assert abs(a["width"]/a["height"]-16/9) < 0.03
                preview = ROOT / "out" / "previews"
                preview.mkdir(exist_ok=True)
                page.mouse.move(1,1)
                archive.evaluate("(el)=>el.scrollIntoView({block:'center',behavior:'instant'})")
                page.evaluate("document.fonts.ready")
                page.screenshot(path=str(preview / "aqui-archive-desktop.png"), animations="disabled")
                archive.screenshot(path=str(preview / "aqui-archive-section.png"), animations="disabled")
                print("Aqui archive desktop screenshot saved", flush=True)
            if slug == "momoa":
                assert [a.get_attribute("href").rsplit("#page=",1)[-1] for a in page.locator("#process .evidence-figure figcaption a").all()] == ["16","33","28","35","67"]
                assert page.locator('#process .evidence-step').nth(3).locator('a[href$="#page=67"]').count() == 1
                assert "프로모션 전략" in page.locator("#process .evidence-step").nth(3).inner_text()
                assert "모바일 앱" in page.locator("#process .evidence-step").nth(3).inner_text()
                assert "소개 웹의 핵심 기능" not in page.locator("main").inner_text()
                assert page.locator("#result .outcome-output-label").all_text_contents() == ["모바일 앱 01","모바일 앱 02","모바일 앱 03"]
            if slug == "weverse":
                assert "92%" in page.locator("#result").inner_text()
                assert "원자료 재계산" not in page.locator("#result").inner_text()
                assert page.locator("#result .outcome-stat").count() == 2
                assert images.count() == 5
                assert all("사용성 평가를 통한 Weverse 미디어 탐색 경로 개선 (발표 자료).pdf#page=" in a.get_attribute("href") for a in page.locator("#process .evidence-figure figcaption a").all())
            print(f"Project images and route verified: {slug}", flush=True)
        browser.close()
    server.shutdown()
