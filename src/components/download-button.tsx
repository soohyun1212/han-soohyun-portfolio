import { withBasePath } from '@/lib/site-path';
import { publishedPdfPath } from '@/lib/pdf-path';

export function DownloadButton({ label, href, className = '' }: { label: string; href?: string; className?: string }) {
  const isHtml = href?.endsWith('.html');
  const pdfHref = href ? (isHtml ? href : publishedPdfPath(href)) : undefined;
  const content = <><span className="pdf-view-caption"><span>{label}</span><span className="pdf-view-word">보기</span></span><span className="download-label"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" stroke="currentColor" strokeWidth="1.5"/></svg></span></>;
  return pdfHref
    ? <a className={`${className} download-button`} href={withBasePath(pdfHref)} target="_blank" rel="noopener noreferrer" aria-label={`${label} 보기`} title={isHtml ? "새 탭에서 HTML 발표 자료 보기" : "새 탭에서 PDF 보기"}>{content}</a>
    : <button className={`${className} download-button`} type="button" disabled aria-label={`${label} 보기 (파일 연결 전)`} title="파일 연결 전">{content}</button>;
}
