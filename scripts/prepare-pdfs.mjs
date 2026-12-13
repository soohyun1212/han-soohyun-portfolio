import { createHash } from 'node:crypto';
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
await writeFile(path.join(documents, 'han-soohyun-resume-and-cover-letter.pdf'), resumePdf);
console.log('Prepared final resume PDF: SHA256 verified');

// Use the same names for local viewing and for the published PDF viewer.
const filenames = JSON.parse(await readFile(new URL('../src/data/pdf-filenames.json', import.meta.url), 'utf8'));
for (const [source, filename] of Object.entries(filenames)) {
  await copyFile(path.join(documents, source), path.join(documents, filename));
}
