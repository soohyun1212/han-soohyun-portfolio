import { inflateSync } from 'node:zlib';

// Patch only the three body-text lines in the final, spacing-corrected PDF.
// No page reconstruction, font substitution, new layout, or redaction.
export function patchResumeMomoa(pdf) {
  const source = pdf.toString('latin1');
  function object(n) {
    const m = new RegExp('(?:^|\\n)' + n + ' 0 obj\\s*([\\s\\S]*?)endobj').exec(source);
    if (!m) throw new Error('Missing PDF object ' + n);
    return m[1];
  }
  function decodedStream(n) {
    const o = object(n);
    const length = Number(/\/Length\s+(\d+)/.exec(o)[1]);
    const start = /stream\r?\n/.exec(o);
    const offset = start.index + start[0].length;
    return inflateSync(Buffer.from(o.slice(offset, offset + length), 'latin1')).toString('latin1');
  }
  const fonts = {};
  for (const [name, obj, cmap] of [['F1',335,334], ['F3',339,338]]) {
    const widths = /\/Widths\s*\[([^\]]+)\]/.exec(object(obj))[1].trim().split(/\s+/).map(Number);
    const map = new Map([...decodedStream(cmap).matchAll(/<([0-9A-F]{2})>\s*<([0-9A-F]{4})>/g)].map(m => [m[1], String.fromCharCode(parseInt(m[2],16))]));
    fonts[name] = { widths, map };
  }
  const oldStream = decodedStream(272);
  const rows = [666.639,648.589,630.539];
  const blocks = [...oldStream.matchAll(/\bBT\b[\s\S]*?\bET\b/g)].filter(m => {
    const pos = /\b([\d.]+)\s+([\d.]+)\s+Td\b/.exec(m[0]);
    return pos && rows.includes(Number(pos[2]));
  });
  if (!blocks.length) throw new Error('Missing original cover-letter paragraph');
  const glyphs = [];
  blocks.forEach((m, block) => {
    let font;
    for (const t of m[0].matchAll(/\/(F[13])\s+11\s+Tf|<([0-9A-F]+)>/g)) {
      if (t[1]) { font = t[1]; continue; }
      for (const code of t[2].match(/../g)) {
        const ch = fonts[font].map.get(code);
        if (!ch) throw new Error('Missing original glyph ' + code);
        glyphs.push({ font, code, ch, block, width: fonts[font].widths[parseInt(code,16)] * .011 });
      }
    }
  });
  const text = glyphs.map(g=>g.ch).join('');
  const original = '‘모모아’';
  const replacement = '모모아 (MOMOA)';
  const at = text.indexOf(original);
  if (at < 0 || text.indexOf(original, at+1) >= 0 || !text.includes('6인 팀의 팀장을') || !text.endsWith('이끌었습니다.')) throw new Error('Unexpected original paragraph');
  const middle = glyphs.slice(at+1,at+4);
  const added = [...' (MOMOA)'].map(ch => {
    for (const font of ['F1','F3']) {
      const code = [...fonts[font].map.entries()].find(e=>e[1]===ch)?.[0];
      if (code) return {font,code,ch,block:middle[0].block,width:fonts[font].widths[parseInt(code,16)]*.011};
    }
    throw new Error('Missing new glyph ' + ch);
  });
  glyphs.splice(at,original.length,...middle,...added);
  if (glyphs.map(g=>g.ch).join('') !== text.replace(original,replacement)) throw new Error('Unexpected text change');
  // Keep the same three baseline positions and same font size. Wrap only
  // this paragraph; use a small uniform horizontal adjustment if required.
  const ends = glyphs.flatMap((g,i)=>g.ch===' ' && i>0 ? [i+1] : []);
  const prefix=[0]; glyphs.forEach(g=>prefix.push(prefix.at(-1)+g.width));
  let best;
  for (const a of ends) for (const b of ends) {
    if (b<=a || b>=glyphs.length) continue;
    const widths=[prefix[a],prefix[b]-prefix[a],prefix.at(-1)-prefix[b]];
    const max=Math.max(...widths);
    const score=max + .015*(Math.max(...widths)-Math.min(...widths));
    if (!best || score<best.score) best={a,b,max,score,widths};
  }
  const scale=Math.min(1,445.5/best.max);
  if (scale<.94) throw new Error('Text would be too compressed');
  const segments=Array.from({length:blocks.length},()=>[]);
  const boundaries=[0,best.a,best.b,glyphs.length];
  for (let row=0;row<3;row++) {
    let x=106.7;
    let current;
    for (const g of glyphs.slice(boundaries[row],boundaries[row+1])) {
      if (!current || current.font!==g.font || current.block!==g.block) {
        current={font:g.font,block:g.block,x,y:rows[row],hex:''};
        segments[g.block].push(current);
      }
      current.hex+=g.code;
      x+=g.width*scale;
    }
    if (x>552.3) throw new Error('Paragraph exceeds original right margin');
  }
  const blockChanges = new Map(blocks.map((m,i)=>[m.index,'BT\n'+segments[i].map(s=>
    '1 0 0 1 '+s.x.toFixed(4)+' '+s.y.toFixed(3)+' Tm\n/'+s.font+' 11 Tf\n'+(scale*100).toFixed(5)+' Tz\n<'+s.hex+'>Tj'
  ).join('\n')+'\nET']));
  const changed = oldStream.replace(/\bBT\b[\s\S]*?\bET\b/g,(m,offset)=>blockChanges.get(offset)??m);
  const previous = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(source);
  const trailer = /trailer\s*<<([\s\S]*?)>>\s*startxref\s+\d+\s+%%EOF\s*$/.exec(source);
  if (!previous || !trailer) throw new Error('Missing original PDF trailer');
  const objOffset=pdf.length+1;
  const objectBytes=Buffer.from('\n272 0 obj\n<< /Length '+Buffer.byteLength(changed,'latin1')+' >>\nstream\n'+changed+'\nendstream\nendobj\n','latin1');
  const xrefOffset=pdf.length+objectBytes.length;
  const xref=Buffer.from('xref\n272 1\n'+String(objOffset).padStart(10,'0')+' 00000 n \ntrailer\n<<'+trailer[1]+' /Prev '+previous[1]+' >>\nstartxref\n'+xrefOffset+'\n%%EOF\n','latin1');
  console.log('Resume: replaced quoted Momoa name, three original baselines retained; horizontal scale '+(scale*100).toFixed(2)+'%');
  return Buffer.concat([pdf,objectBytes,xref]);
}
