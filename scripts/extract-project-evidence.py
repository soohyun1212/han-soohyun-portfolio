"""Extract representative evidence from already-published source PDFs.

Only select pages whose actual PDF text supports the existing process stage.
Do not modify the PDFs or invent missing figures. Emit a manifest consumed by
the static Next.js build; unmatched stages remain text-only.
"""
import json
import re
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

def read_page(page):
    text = page.get_text("text")
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    # Prefer the visible top area and early text lines, not incidental body matches.
    top = page.get_text("text", clip=fitz.Rect(0, 0, page.rect.width, page.rect.height * .34))
    heading = norm(top + " " + " ".join(lines[:8]))
    return norm(text), heading, lines

manifest = {}
for slug, (filename, stages) in RULES.items():
    source = ROOT / "public/documents" / filename
    with fitz.open(source) as doc:
        pages = []
        for n in range(1, len(doc)):
            page = doc[n]
            text, heading, lines = read_page(page)
            if len(text) < 12 or ("목차" in heading[:20]) or ("tableofcontents" in heading[:40]):
                continue
            pages.append((n, text, heading, lines))
        used = set()
        selected = []
        for stage, keywords in enumerate(stages, start=1):
            candidates = []
            for n, text, heading, lines in pages:
                if n in used:
                    continue
                matches = []
                score = 0
                for j, word in enumerate(keywords):
                    term = norm(word)
                    if not term:
                        continue
                    # Short Latin acronyms require a standalone match.
                    if len(term) <= 2 and term.isascii():
                        if not re.search(r"\b" + re.escape(word) + r"\b", " ".join(lines[:12]), re.I):
                            continue
                        in_heading = True
                    else:
                        in_heading = term in heading
                        if not in_heading:
                            continue
                    matches.append(word)
                    score += 12 + max(0, 5-j)*2 + min(len(term), 9)
                if matches:
                    candidates.append((score, n, matches))
            if not candidates:
                print(f"[evidence] {slug} step {stage}: no confidently matching text; kept text only")
                selected.append(None)
                continue
            score, n, matches = max(candidates, key=lambda item: (item[0], -item[1]))
            used.add(n)
            page = doc[n]
            scale = min(1.9, 1800 / max(page.rect.width, page.rect.height))
            pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), colorspace=fitz.csRGB, alpha=False)
            img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
            name = f"{slug}-{stage:02d}.webp"
            img.save(OUT / name, "WEBP", quality=88, method=4)
            selected.append({"image": f"/images/evidence/{name}", "document": f"/documents/{filename}", "page": n+1, "width": pix.width, "height": pix.height})
            print(f"[evidence] {slug} step {stage}: PDF page {n+1}; matched {', '.join(matches)}")
        manifest[slug] = selected
(ROOT / "src/data/project-evidence.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"[evidence] Generated {sum(item is not None for items in manifest.values() for item in items)} original PDF page images.")
