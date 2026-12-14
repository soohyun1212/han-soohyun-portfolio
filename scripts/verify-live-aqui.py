"""Check the deployed public page with a fresh browser and record actual screenshots."""
import time
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = "https://soohyun1212.github.io/han-soohyun-portfolio/"
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (1920, 1440, 1024, 390):
        context = browser.new_context(viewport={"width":width,"height":900}, reduced_motion="reduce")
        page = context.new_page()
        for attempt in range(8):
            page.goto(URL + "?layout-check=" + str(time.time_ns()), wait_until="networkidle", timeout=45000)
            lead = page.locator('[data-layout="aqui-side-by-side-v2"]')
            if lead.count() == 1 and lead.locator('.card-honors li').count() == 2 and page.locator('.portfolio-icon[data-icon="paw"][data-icon-source="rounded-paw"]').count() == 1:
                break
            time.sleep(5)
        assert lead.count() == 1, "Public URL is not serving the new Aqui component"
        assert lead.locator('[data-icon-source="rounded-paw"] ellipse').count() == 4 and lead.locator('[data-icon-source="rounded-paw"] path').count() == 1, "Public page is still using the old paw"
        page.evaluate("document.fonts.ready")
        names = page.locator(".portfolio-home .portfolio-icon:not(.ai-stage-marker .portfolio-icon):not(.ai-work-examples .portfolio-icon)").evaluate_all("(icons) => icons.map(icon => icon.dataset.icon)")
        assert len(names) == 30 and len(set(names)) == 30, names
        assert page.locator(".ai-stage-marker .portfolio-icon").count() == 4
        assert page.locator(".ai-work-examples .portfolio-icon").count() == 3
        assert page.locator(".portfolio-home .portfolio-icon").evaluate_all("(icons) => icons.every(i => {const r=i.getBoundingClientRect();return Math.abs(r.width-r.height)<=1 && i.getAttribute('preserveAspectRatio')==='xMidYMid meet'})")
        for selector, section in (("#competencies", "competencies"), ("#planning-approach", "planning"), ("#tools-and-skills", "tools"), ("#about", "profile")):
            page.locator(selector).screenshot(path=f"/tmp/aqui-public-{section}-{width}.png", animations="disabled")
        assert page.locator(".planning-mark .portfolio-icon").evaluate_all("icons=>icons.every(i=>parseFloat(getComputedStyle(i).strokeWidth)<=1.1)")
        project_icons=page.locator(".featured-project-grid .portfolio-icon, .all-project-grid .portfolio-icon")
        assert project_icons.count() == 8
        assert project_icons.evaluate_all("""icons => icons.every(i => { const r=i.getBoundingClientRect(), b=i.getBBox(); return Math.abs(r.width-r.height)<1 && r.width>=16 && b.x>=0 && b.y>=0 && b.x+b.width<=24.05 && b.y+b.height<=24.05; })""")
        print("Eight project icons verified: "+str(project_icons.evaluate_all("icons=>icons.map(i=>i.dataset.icon)")),flush=True)
        page.locator("#projects").screenshot(path=f"/tmp/aqui-public-project-icons-{width}.png",animations="disabled")
        lead.locator("img").evaluate("(im) => im.decode()")
        lead.scroll_into_view_if_needed()
        lead.screenshot(path=f"/tmp/aqui-public-{width}.png", animations="disabled")
        cover = lead.locator(":scope > .project-cover").bounding_box()
        copy = lead.locator(":scope > .aqui-feature-copy").bounding_box()
        title = lead.locator("h3").bounding_box()
        desc = lead.locator("p").bounding_box()
        assert cover and copy and title and desc
        if width > 850:
            assert cover["x"] + cover["width"] <= copy["x"] - 12, (width, cover, copy)
            assert abs(title["x"] - desc["x"]) <= 2, (width, title, desc)
        else:
            assert cover["y"] + cover["height"] <= copy["y"], (width, cover, copy)
        assert lead.locator(".card-honors li").count() == 2
        assert "PT 우수작" in lead.locator(".card-honors").inner_text()
        assert "우수상" in lead.locator(".card-honors").inner_text()
        assert page.locator('.featured-project-grid > a[href*="/medi-bridge"] .card-honors li').count() == 1
        assert lead.locator("p").evaluate("(el) => getComputedStyle(el).textIndent") == "0px"
        assert page.locator(".featured-project-grid > .featured-card").first.get_attribute("data-layout") == "aqui-side-by-side-v2"
        print(f"Published Aqui layout verified at {width}px: cover={cover}, copy={copy}", flush=True)
        page.goto(URL+"projects/aqui/?layout-check="+str(time.time_ns()),wait_until="networkidle")
        assert page.locator("#result img").count()==0
        assert page.locator("#reflection .reflection-takeaway").evaluate("(el)=>parseFloat(getComputedStyle(el).fontSize)")<=20.1
        for step in page.locator("#process .evidence-step:has(.evidence-gallery)").all():
            copy=step.locator(".evidence-step-copy").bounding_box()
            gallery=step.locator(".evidence-gallery").bounding_box()
            assert copy and gallery and (gallery["y"]-copy["y"]-copy["height"]>=26 or gallery["x"]-copy["x"]-copy["width"]>=26)
        archive = page.locator("#archive")
        assert archive.count() == 1
        assert archive.locator(".evidence-figure").count() == 2
        for img in archive.locator("img").all():
            img.evaluate("(im)=>{im.loading='eager';return im.decode()}")
        archive.screenshot(path=f"/tmp/aqui-public-archive-{width}.png", animations="disabled")
        assert page.locator("#process .process-survey-row").count()==2
        page.locator("#process .evidence-step").nth(0).screenshot(path=f"/tmp/aqui-public-survey-{width}.png",animations="disabled")
        page.locator("#process .evidence-step").nth(1).screenshot(path=f"/tmp/aqui-public-process-{width}.png",animations="disabled")
        assert page.locator("#decisions .decision-response").count() >= 1
        page.locator("#decisions").screenshot(path=f"/tmp/aqui-public-decisions-{width}.png",animations="disabled")
        page.locator("#result").screenshot(path=f"/tmp/aqui-public-result-{width}.png",animations="disabled")
        page.locator("#reflection").screenshot(path=f"/tmp/aqui-public-reflection-{width}.png",animations="disabled")
        context.close()
    projects = json.loads((Path(__file__).resolve().parents[1] / "src/data/projects.json").read_text(encoding="utf-8"))
    context = browser.new_context(viewport={"width":1920,"height":1080}, reduced_motion="reduce")
    page = context.new_page()
    page.goto(URL + "?content-check=" + str(time.time_ns()), wait_until="networkidle")
    titles = {project["slug"]: project["title"] for project in projects}
    assert page.locator(".planning-evidence-project").all_text_contents() == [titles[k] for k in ("hanatour","jeju-emergency","aqui")]
    assert page.locator('#built-with-ai a[href*="github.com"]').count() == 0
    for project in projects:
        slug = project["slug"]
        page.goto(URL + "projects/" + slug + "/?content-check=" + str(time.time_ns()), wait_until="networkidle")
        assert page.locator(".case-lead h1").inner_text() == project["title"], slug
        assert page.locator(".case-summary").inner_text() == project["summary"], slug
        assert page.locator(".case-meta-deliverables-link .metadata-item > span:last-child").all_text_contents() == project["materials"], slug
        assert page.locator("#deliverables .deliverable-button").count() == len(project["materials"]), slug
        for material, button in zip(project["materials"], page.locator("#deliverables .deliverable-button").all()):
            assert button.get_attribute("aria-label") == material + " 보기", (slug, material)
            url = button.evaluate("(el) => el.href")
            response = page.request.head(url, timeout=30000)
            assert response.ok, (slug, material, response.status)
        assert page.locator(".footer-resolution").inner_text() == "본 포트폴리오는 1920 × 1080 해상도에 최적화되어 있습니다.", slug
        assert page.locator("#process .evidence-step h3").all_text_contents() == [step["title"] for step in project["process"]], slug
        print("Published project text and document links verified: " + slug, flush=True)
    context.close()
    browser.close()
