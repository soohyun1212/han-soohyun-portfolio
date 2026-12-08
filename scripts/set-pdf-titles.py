"""Title and optimize published PDFs; leave repository originals untouched."""
from __future__ import annotations

import sys
import tempfile
from pathlib import Path

import fitz  # PyMuPDF
import pikepdf
from PIL import Image, ImageChops, ImageStat

DOCUMENT_TITLES = {
    "han-soohyun-resume-and-cover-letter.pdf": "한수현 | 이력서 · 자기소개서",
    "medi-bridge-plan-and-wireframes.pdf": "메디브릿지 | 기획서 및 화면설계서",
    "aqui-planning-and-wireframes.pdf": "아키 | 기획서 및 화면설계서",
    "hanatour-report-and-wireframes.pdf": "하나투어 앱 UX/UI 개선 | 보고서 및 화면설계서",
    "jeju-emergency-proposal.pdf": "제주형 차세대 응급의료 정보시스템 | 제안서",
    "jeju-emergency-presentation.pdf": "제주형 차세대 응급의료 정보시스템 | 발표자료",
    "weverse-presentation.pdf": "위버스 미디어 탐색 경로 개선 | 발표자료",
    "weverse-report-and-wireframes.pdf": "위버스 미디어 탐색 경로 개선 | 보고서 및 화면설계서",
    "momoa-planning.pdf": "모모아 | 기획서",
    "rocket-fresh-report.pdf": "쿠팡 로켓프레시 메인화면 리뉴얼 | 기획서",
    "kaywon-renewal-report.pdf": "계원예술대학교 웹사이트 리뉴얼 | 기획서",
}


def update_title(pdf_path: Path, title: str) -> None:
    if not pdf_path.is_file():
        raise FileNotFoundError(f"Published project PDF is missing: {pdf_path}")

    with fitz.open(pdf_path) as pdf:
        if pdf.is_encrypted:
            raise RuntimeError(f"Encrypted PDF cannot be titled: {pdf_path.name}")
        pages_before = len(pdf)
        original_metadata = dict(pdf.metadata)
        if original_metadata.get("title") != title:
            original_metadata["title"] = title
            pdf.set_metadata(original_metadata)
            pdf.saveIncr()  # Metadata-only incremental update; keep pages & links intact.

    with fitz.open(pdf_path) as verified:
        if verified.metadata.get("title") != title or len(verified) != pages_before:
            raise RuntimeError(f"PDF metadata verification failed: {pdf_path.name}")
    print(f"[PDF title] {pdf_path.name}: {title} ({pages_before} pages)")


def verify(source: Path, candidate: Path, visual: bool = True) -> None:
    """Reject page, text, link, title or meaningful sampled visual changes."""
    with fitz.open(source) as before, fitz.open(candidate) as after:
        assert len(before) == len(after), "Page count changed"
        assert before.metadata.get("title") == after.metadata.get("title"), "Title changed"
        for i in range(len(before)):
            a, b = before[i], after[i]
            assert a.rect == b.rect and a.rotation == b.rotation, f"Page geometry: {i+1}"
            assert a.get_text() == b.get_text(), f"Page text: {i+1}"
            assert len(a.get_links()) == len(b.get_links()), f"Page links: {i+1}"
        if visual and len(before):
            sample = sorted({round(i * (len(before) - 1) / 9) for i in range(10)})
            for i in sample:
                a = before[i].get_pixmap(dpi=120, colorspace=fitz.csRGB, alpha=False)
                b = after[i].get_pixmap(dpi=120, colorspace=fitz.csRGB, alpha=False)
                assert (a.width, a.height) == (b.width, b.height)
                diff = ImageChops.difference(Image.frombytes("RGB", (a.width, a.height), a.samples),
                                             Image.frombytes("RGB", (b.width, b.height), b.samples))
                assert max(ImageStat.Stat(diff).mean) <= 2.0, f"Visual change: {i+1}"
                for channel in diff.split():
                    hist = channel.histogram()
                    assert sum(hist[33:]) / (a.width * a.height) <= 0.025, f"Visual change: {i+1}"


def optimize(pdf_path: Path) -> None:
    original_bytes = pdf_path.stat().st_size
    with tempfile.TemporaryDirectory(dir=pdf_path.parent) as tmp:
        work = Path(tmp)
        best = pdf_path
        for mode in (["lossless", "image"] if original_bytes > 8_000_000 else ["lossless"]):
            candidate = work / (mode + ".pdf")
            try:
                with fitz.open(pdf_path) as doc:
                    if mode == "image":
                        # Keep text/vector elements intact; compress only oversized
                        # color/grayscale images, not monochrome line art.
                        doc.rewrite_images(dpi_threshold=300, dpi_target=220, quality=91,
                                           lossy=True, lossless=True, bitonal=False)
                    doc.save(candidate, garbage=4, deflate=True, deflate_images=True,
                             deflate_fonts=True, use_objstms=1)
                if candidate.stat().st_size < best.stat().st_size:
                    verify(pdf_path, candidate)
                    best = candidate
            except Exception as exc:
                print(f"[PDF optimize] {pdf_path.name}: {mode} skipped ({exc})")
        # Linearization orders first-page objects for progressive PDF loading.
        # Keep it only if the quality/integrity checks pass.
        linear = work / "linear.pdf"
        try:
            with pikepdf.open(best) as doc:
                doc.save(linear, linearize=True)
            verify(pdf_path, linear, visual=True)
            with pikepdf.open(linear) as doc:
                assert doc.is_linearized, "Not linearized"
            best = linear
        except Exception as exc:
            print(f"[PDF optimize] {pdf_path.name}: linearization skipped ({exc})")
        if best != pdf_path:
            best.replace(pdf_path)
        print(f"[PDF optimize] {pdf_path.name}: {original_bytes:,} -> "
              f"{pdf_path.stat().st_size:,} bytes "
              f"({100 * (1 - pdf_path.stat().st_size / original_bytes):.1f}% saved)")



def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python scripts/set-pdf-titles.py out/documents")
    documents_dir = Path(sys.argv[1])
    for filename, title in DOCUMENT_TITLES.items():
        pdf_path = documents_dir / filename
        update_title(pdf_path, title)
        optimize(pdf_path)


if __name__ == "__main__":
    main()
