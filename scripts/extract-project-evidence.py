"""Extract representative evidence from already-published source PDFs.

Only select pages whose actual PDF text supports the existing process stage.
Do not modify the PDFs or invent missing figures. Emit a manifest consumed by
the static Next.js build; unmatched stages remain text-only.
"""
import json
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import fitz
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/images/evidence"
OUT.mkdir(parents=True, exist_ok=True)

# Order corresponds to the existing four process descriptions per project.
RULES = {
    "medi-bridge": ("medi-bridge-plan-and-wireframes.pdf", [
        ["지역 현황", "안산시 현황", "지역 조사", "의료 접근", "다문화가정"],
        ["심층 인터뷰", "타운왓칭", "페르소나", "저니맵", "사용자 여정"],
        ["핵심 기능", "서비스 기능", "서비스 구조", "서비스 시나리오"],
        ["정보 구조도", "정보 구조", "와이어프레임", "화면설계", "플로우차트", "user flow", "IA"]]),
    "aqui": ("aqui-planning-and-wireframes.pdf", [
        ["문제 정의", "펫로스", "임종기", "보호자"],
        ["수의사 인터뷰", "사용자 조사", "설문조사", "인터뷰 결과", "페르소나"],
        ["서비스 구조", "핵심 기능", "기능 정의", "서비스 기능", "care log"],
        ["화면설계서", "와이어프레임", "정보 구조도", "user flow", "screen definition", "IA"]]),
    "hanatour": ("hanatour-report-and-wireframes.pdf", [
        ["공식인증예약센터", "타겟 선정", "타깃 선정", "사용자 조사", "기업 분석"],
        ["사용성 테스트", "태스크타임", "사용성 평가", "휴리스틱", "탐색 경로"],
        ["요구사항 정의", "개선 방향", "개선 기준", "레이블링"],
        ["TO-BE IA", "TO BE IA", "정보 구조도", "화면설계서", "와이어프레임", "user flow"]]),
    "jeju-emergency": ("jeju-emergency-presentation.pdf", [
        ["RFP", "요구사항", "현황 분석", "문제 정의"],
        ["벤치마킹", "DGER", "SA Health", "사용자 분석"],
        ["TO-BE", "TO BE", "정보 구조도", "정보 구조", "IA"],
        ["핵심 화면", "와이어프레임", "화면설계", "의료기관 상세", "데이터 만료"]]),
    "weverse": ("weverse-report-and-wireframes.pdf", [
        ["1차 사용성 평가 설계", "사용성 평가 설계", "문제 정의", "참가자 선정"],
        ["1차 사용성 평가 결과", "GazePlot", "Heatmap", "Cluster", "아이트래킹", "태스크타임"],
        ["개선안 도출", "프로토타입", "개선안 설계", "벤치마킹", "필터"],
        ["2차 사용성 평가", "개선안 검증", "Screen Definition", "최종 화면설계"]]),
    "momoa": ("momoa-planning.pdf", [
        ["트렌드 분석", "트렌드 조사", "문제 정의", "시장 조사"],
        ["페르소나", "고객 여정", "사용자 분석", "페인포인트"],
        ["메뉴 구조", "서비스 구조", "핵심 기능", "user flow", "정보 구조"],
        ["홈 화면", "핵심 화면", "화면설계", "와이어프레임", "친구 도착 현황"]]),
    "rocket-fresh": ("rocket-fresh-report.pdf", [
        ["시장 조사", "시장 분석", "사용자 조사", "타겟", "타깃"],
        ["설문조사", "설문 결과", "경쟁사 분석", "벤치마킹", "경쟁 서비스"],
        ["개선 방향", "개선 전략", "SWOT", "3C 분석"],
        ["TO-BE", "TO BE", "스토리보드", "서비스 흐름도", "와이어프레임"]]),
    "kaywon": ("kaywon-renewal-report.pdf", [
        ["프로젝트 정의", "주 사용자", "부 사용자", "타겟", "타깃"],
        ["설문조사", "사용자 조사", "벤치마킹", "경쟁사 분석"],
        ["포지셔닝맵", "SWOT", "개선 전략", "개선 방향", "3C"],
        ["TO-BE", "TO BE", "스토리보드", "모바일 화면", "와이어프레임"]]),
}

def norm(text):
    return re.sub(r"[^0-9a-z가-힣]", "", text.lower())

def title_text(page):
    rect = page.rect
    blocks = page.get_text("dict", clip=fitz.Rect(0, 0, rect.width, rect.height * .40))["blocks"]
    rows = []
    for block in blocks:
        for line in block.get("lines", []):
            spans = line.get("spans", [])
            txt = "".join(span["text"] for span in spans).strip()
            if txt:
                size = max((span["size"] for span in spans), default=0)
                rows.append((size, txt))
    rows.sort(key=lambda row: -row[0])
    return " ".join(txt for size, txt in rows[:8])

def ocr_title(data):
    try:
        return subprocess.run(["tesseract", "stdin", "stdout", "-l", "kor+eng", "--psm", "11"],
                              input=data, capture_output=True, timeout=18, check=True).stdout.decode("utf-8", "replace")
    except (OSError, subprocess.SubprocessError):
        return ""

def usable(title):
    return len(re.findall(r"[가-힣]", title)) >= 4

def candidate_score(title, keywords):
    compact = norm(title)
    if not compact or any(term in compact[:35] for term in ("목차", "contents", "index", "tableofcontents")):
        return (0, [])
    matches = []
    score = 0
    for j, word in enumerate(keywords):
        term = norm(word)
        hit = bool(re.search(r"\b" + re.escape(word) + r"\b", title, re.I)) if len(term) <= 2 and term.isascii() else term in compact
        if hit:
            matches.append(word)
            score += 12 + max(0, 7-j)*3 + min(len(term), 12)
    # A single exact topic is useful, a dense list of unrelated headings is not.
    if len(title) > 250:
        score *= .65
    return score, matches

manifest = {}
for slug, (filename, stages) in RULES.items():
    source = ROOT / "public/documents" / filename
    with fitz.open(source) as doc:
        # Exclude cover and contents, including English/unlabelled tables of contents.
        titles = {n: title_text(doc[n]) for n in range(2, len(doc))}
        # Outlined/vector Korean text is not machine-readable in some originals.
        # OCR only where text extraction fails, using one upper-page raster per page.
        missing = [n for n, t in titles.items() if not usable(t)]
        if len(missing) > len(titles) * .55:
            # Render sequentially (PyMuPDF page objects are not thread-safe).
            inputs = []
            for n in missing:
                page = doc[n]
                rect = page.rect
                clip = fitz.Rect(0, 0, rect.width, rect.height * .40)
                scale = 1450 / max(1, rect.width)
                inputs.append(page.get_pixmap(matrix=fitz.Matrix(scale, scale), clip=clip, colorspace=fitz.csGRAY, alpha=False).tobytes("png"))
            with ThreadPoolExecutor(max_workers=4) as pool:
                for n, recognized in zip(missing, pool.map(ocr_title, inputs)):
                    titles[n] = recognized if usable(recognized) else titles[n]
            print(f"[evidence] {slug}: OCR used for {len(missing)} title areas")
        # Reserve the best match for each stage before adding supporting pages.
        # This prevents an early broad topic from taking every later stage's evidence.
        ranked = []
        for keywords in stages:
            candidates = []
            for n, title in titles.items():
                score, matches = candidate_score(title, keywords)
                if score > 0:
                    candidates.append((score, n, matches))
            ranked.append(sorted(candidates, key=lambda row: (-row[0], row[1])))
        used = set()
        groups = [[] for _ in stages]
        for i, candidates in enumerate(ranked):
            best = next((row for row in candidates if row[1] not in used), None)
            if best:
                groups[i].append(best)
                used.add(best[1])
        for i, candidates in enumerate(ranked):
            if not groups[i]:
                continue
            for row in candidates:
                if len(groups[i]) >= 3:
                    break
                if row[1] in used or row[0] < max(20, groups[i][0][0] * .40):
                    continue
                # Prefer pages whose best topic is the current stage.
                if any(other != i and candidate_score(titles[row[1]], stages[other])[0] > row[0] for other in range(len(stages))):
                    continue
                groups[i].append(row)
                used.add(row[1])
        selected = []
        for stage, group in enumerate(groups, start=1):
            images = []
            for j, (score, n, matches) in enumerate(group, start=1):
                page = doc[n]
                scale = min(1.9, 1800 / max(page.rect.width, page.rect.height))
                pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), colorspace=fitz.csRGB, alpha=False)
                img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                name = f"{slug}-{stage:02d}-{j:02d}.webp"
                img.save(OUT / name, "WEBP", quality=86, method=4)
                images.append({"image": f"/images/evidence/{name}", "document": f"/documents/{filename}", "page": n+1, "width": pix.width, "height": pix.height})
                print(f"[evidence] {slug} step {stage}, image {j}: PDF page {n+1}; matched {', '.join(matches)}; title: {' '.join(titles[n].split())[:180]}")
            selected.append(images)
        manifest[slug] = selected
(ROOT / "src/data/project-evidence.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"[evidence] Generated {sum(len(group) for groups in manifest.values() for group in groups)} original PDF page images.")
