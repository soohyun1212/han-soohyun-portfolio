import { createHash } from 'node:crypto';
import { patchResumeMomoa } from './patch-resume-momoa.mjs';
import { readFile, readdir, writeFile, copyFile } from 'node:fs/promises';
import path from 'node:path';

const publicRoot = path.resolve('public');
const documents = path.join(publicRoot, 'documents');
const manifests = (await readdir(documents)).filter(name => name.endsWith('.download.json'));

for (const name of manifests) {
  const manifest = JSON.parse(await readFile(path.join(documents, name), 'utf8'));
  const parts = await Promise.all(manifest.parts.map(async part => {
    if (typeof part !== 'string' || !part.startsWith('/documents/')) throw new Error('Invalid PDF part path');
    const file = path.resolve(publicRoot, `.${part}`);
    if (!file.startsWith(`${documents}${path.sep}`)) throw new Error('PDF part is outside documents');
    return readFile(file);
  }));
  const pdf = Buffer.concat(parts);
  if (pdf.length !== manifest.size || createHash('sha256').update(pdf).digest('hex') !== manifest.sha256) {
    throw new Error(`PDF integrity check failed: ${name}`);
  }
  const filename = name.replace(/\.download\.json$/, '.pdf');
  await writeFile(path.join(documents, filename), pdf);
  console.log(`Prepared ${filename}: ${pdf.length} bytes; original SHA256 verified`);
}

// Reconstruct the approved resume from its lossless, text-safe source.
const resumePdf = Buffer.from(await readFile(new URL('./resume-spacing-fixed.b64', import.meta.url), 'utf8'), 'base64');
if (resumePdf.length !== 236374 || createHash('sha256').update(resumePdf).digest('hex') !== 'b2db0baa7decc412b2e6dfee6dd626b730f7d17a3bae94d20bab34384216cc4c') {
  throw new Error('Final resume PDF integrity check failed');
}
await writeFile(path.join(documents, 'han-soohyun-resume-and-cover-letter.pdf'), patchResumeMomoa(resumePdf));
console.log('Prepared final resume PDF: SHA256 verified');

// Restore the exact uploaded standalone final HTML deck from text chunks.
const jejuHtmlParts = await Promise.all(Array.from({length: 11}, (_, i) => readFile(new URL('./jeju-html-parts/' + String(i).padStart(2, '0') + '.txt', import.meta.url))));
const jejuHtml = Buffer.concat(jejuHtmlParts);
if (jejuHtml.length !== 6930952 || createHash('sha256').update(jejuHtml).digest('hex') !== '43e95619489d59d00d02bf18515cd7c945e8a1a2d7d8bf24a9b49a47f1e1ed4a') throw new Error('Final Jeju HTML integrity check failed');
await writeFile(path.join(documents, "제주형 차세대 응급의료 정보시스템 구축사업 (1차년도) (발표 자료).html"), jejuHtml);

// Prefer the uploaded final proposal only after verifying its original bytes.
try {
  const finalJejuPdf = await readFile(path.join(documents, 'jeju-emergency-proposal-final.pdf'));
  if (finalJejuPdf.length !== 17838040 || createHash('sha256').update(finalJejuPdf).digest('hex') !== 'e336433b81db7c297881e3ce05e709cb23c95ac012a176990263c859bb43683f') throw new Error('Final Jeju proposal integrity check failed');
  await writeFile(path.join(documents, 'jeju-emergency-proposal.pdf'), finalJejuPdf);
} catch (error) { if (error.code !== 'ENOENT') throw error; }

// Use the same names for local viewing and for the published PDF viewer.
const filenames = JSON.parse(await readFile(new URL('../src/data/pdf-filenames.json', import.meta.url), 'utf8'));
for (const [source, filename] of Object.entries(filenames)) {
  await copyFile(path.join(documents, source), path.join(documents, filename));
}
