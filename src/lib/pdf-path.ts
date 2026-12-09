import filenames from '@/data/pdf-filenames.json';

const names: Record<string,string> = filenames;
export function pdfFilename(path: string): string {
  const filename = path.replace(/\.download\.json$/, '.pdf').split('/').pop() ?? '';
  return names[filename] ?? filename;
}
export function publishedPdfPath(path: string): string {
  const normalized = path.replace(/\.download\.json$/, '.pdf');
  if (!normalized.startsWith('/documents/')) return normalized;
  return '/documents/' + pdfFilename(normalized);
}
