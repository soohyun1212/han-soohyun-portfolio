import { personalDocument } from '@/data/documents';
import { DownloadButton } from './download-button';
import { withBasePath } from '@/lib/site-path';
import { publishedPdfPath, pdfFilename } from '@/lib/pdf-path';
import './personal-downloads.css';

export function PersonalDownloads({ className = 'personal-download', allowDownload = false }: { className?: string; allowDownload?: boolean }) {
  return <div className="personal-downloads" role="group" aria-label="이력서 및 자기소개서 보기">
    <DownloadButton
      label={personalDocument.label}
      href={personalDocument.href}
      className={className}
    />
    {allowDownload && personalDocument.href && <a className="personal-download personal-save" href={withBasePath(publishedPdfPath(personalDocument.href))} download={pdfFilename(personalDocument.href)} aria-label="이력서 및 자기소개서 PDF 다운로드">PDF 다운로드 <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14m-5-5 5 5 5-5" stroke="currentColor" strokeWidth="1.5"/></svg></a>}
  </div>;
}
