"""Title and optimize published PDFs; leave repository originals untouched."""
from __future__ import annotations

import sys
import json
import shutil
import tempfile
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import fitz  # PyMuPDF
import pikepdf
from PIL import Image, ImageChops, ImageStat

DOCUMENT_TITLES = {
    "han-soohyun-resume-and-cover-letter.pdf": "한수현 | 이력서 · 자기소개서",
    "medi-bridge-plan-and-wireframes.pdf": "안산시 다문화가정 의료 도우미 서비스 MEDI-BRIDGE",
    "aqui-planning-and-wireframes.pdf": "펫로스 전후 통합 지원 서비스 아키",
    "hanatour-report-and-wireframes.pdf": "하나투어 앱 UX/UI 개선 완료보고서",
    "jeju-emergency-proposal.pdf": "제주형 차세대 응급의료 정보시스템 제안 (제안서)",
    "jeju-emergency-presentation.pdf": "제주형 차세대 응급의료 정보시스템 제안 (발표 자료)",
    "weverse-presentation.pdf": "사용성 평가를 통한 Weverse 미디어 탐색 경로 개선 (발표 자료)",
    "weverse-report-and-wireframes.pdf": "사용성 평가를 통한 Weverse 미디어 탐색 경로 개선 (보고서 및 화면설계서)",
    "momoa-planning.pdf": "올인원 약속 관리 서비스 MOMOA",
    "rocket-fresh-report.pdf": "쿠팡 로켓프레시 웹사이트 메인화면 리뉴얼",
    "kaywon-renewal-report.pdf": "계원예술대학교 웹사이트 리뉴얼",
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


def optimize_worker(source: Path, candidate: Path) -> None:
    # Lossless PDF stream compression and linearization only. Avoid image
    # rewriting: malformed pattern resources caused native MuPDF crashes.
    with pikepdf.open(source) as doc:
        doc.save(candidate, linearize=True, compress_streams=True,
                 object_stream_mode=pikepdf.ObjectStreamMode.generate)
    with pikepdf.open(candidate) as doc:
        if not doc.is_linearized:
            raise RuntimeError("PDF is not linearized")
    with fitz.open(source) as before, fitz.open(candidate) as after:
        assert len(before) == len(after), "Page count changed"
        assert before.metadata.get("title") == after.metadata.get("title"), "Title changed"
        for i in range(len(before)):
            assert before[i].rect == after[i].rect
            assert before[i].rotation == after[i].rotation
        sample = sorted({0, len(before) // 2, len(before) - 1})
        for i in sample:
            if i < 0 or i >= len(before):
                continue
            a, b = before[i], after[i]
            assert a.get_text() == b.get_text(), f"Page text: {i+1}"
            assert len(a.get_links()) == len(b.get_links()), f"Page links: {i+1}"
            pix_a = a.get_pixmap(dpi=72, colorspace=fitz.csRGB, alpha=False)
            pix_b = b.get_pixmap(dpi=72, colorspace=fitz.csRGB, alpha=False)
            assert (pix_a.width, pix_a.height) == (pix_b.width, pix_b.height)
            diff = ImageChops.difference(
                Image.frombytes("RGB", (pix_a.width, pix_a.height), pix_a.samples),
                Image.frombytes("RGB", (pix_b.width, pix_b.height), pix_b.samples))
            assert max(ImageStat.Stat(diff).mean) <= 0.5, f"Visual change: {i+1}"


def optimize(pdf_path: Path) -> None:
    original_bytes = pdf_path.stat().st_size
    # A separate bounded child process protects the deployment from native
    # renderer failures, memory errors and slow documents. Never modify
    # the published source until the verified candidate is ready.
    with tempfile.TemporaryDirectory() as tmp:
        candidate = Path(tmp) / "optimized.pdf"
        try:
            result = subprocess.run(
                [sys.executable, str(Path(__file__).resolve()), "--worker",
                 str(pdf_path.resolve()), str(candidate)],
                timeout=20, capture_output=True, text=True)
            if result.returncode != 0:
                raise RuntimeError(f"worker exit {result.returncode}")
            if not candidate.is_file() or not candidate.stat().st_size:
                raise RuntimeError("Missing candidate")
            # Linearization may add a small amount of hint-table overhead.
            if candidate.stat().st_size > original_bytes * 1.02:
                raise RuntimeError("Candidate significantly larger than original")
            import shutil
            with tempfile.NamedTemporaryFile(dir=pdf_path.parent, delete=False) as f:
                staging = Path(f.name)
            try:
                shutil.copyfile(candidate, staging)
                staging.replace(pdf_path)
            finally:
                staging.unlink(missing_ok=True)
            print(f"[PDF optimize] {pdf_path.name}: {original_bytes:,} -> "
                  f"{pdf_path.stat().st_size:,} bytes; linearized", flush=True)
        except Exception as exc:
            print(f"[PDF optimize] {pdf_path.name}: retaining original ({exc})", flush=True)


def main() -> None:
    if len(sys.argv) == 4 and sys.argv[1] == "--worker":
        optimize_worker(Path(sys.argv[2]), Path(sys.argv[3]))
        return
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python scripts/set-pdf-titles.py out/documents")
    documents_dir = Path(sys.argv[1])
    paths = []
    for filename, title in DOCUMENT_TITLES.items():
        pdf_path = documents_dir / filename
        update_title(pdf_path, title)
        paths.append(pdf_path)
    # Keep title updates sequential; optimization workers operate on distinct files.
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(optimize, paths))
    # Publish the verified, optimized bytes under the same filename used by the browser.
    filenames = json.loads((Path(__file__).resolve().parent.parent / 'src/data/pdf-filenames.json').read_text(encoding='utf-8'))
    assert set(filenames) == set(DOCUMENT_TITLES)
    for source, filename in filenames.items():
        target = documents_dir / filename
        shutil.copyfile(documents_dir / source, target)
        assert target.stat().st_size == (documents_dir / source).stat().st_size
        with fitz.open(target) as pdf:
            assert pdf.metadata.get('title') == DOCUMENT_TITLES[source]
        print(f'[PDF filename] {source} -> {filename}', flush=True)


if __name__ == "__main__":
    main()
