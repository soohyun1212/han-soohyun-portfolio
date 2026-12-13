"""Verify the final resume against the exact original spacing-corrected source."""
import base64
import re
from pathlib import Path
import fitz
from PIL import Image, ImageChops

root = Path(__file__).resolve().parents[1]
original = fitz.open(stream=base64.b64decode((root/'scripts/resume-spacing-fixed.b64').read_bytes()),filetype='pdf')
published = root/'out/documents'
for filename in ['han-soohyun-resume-and-cover-letter.pdf','한수현_이력서 및 자기소개서.pdf']:
    edited=fitz.open(published/filename)
    assert len(original)==len(edited)==4
    for i,(a,b) in enumerate(zip(original,edited)):
        assert a.rect==b.rect
        pa=a.get_pixmap(matrix=fitz.Matrix(2,2),alpha=False)
        pb=b.get_pixmap(matrix=fitz.Matrix(2,2),alpha=False)
        diff=ImageChops.difference(Image.frombytes('RGB',(pa.width,pa.height),pa.samples),Image.frombytes('RGB',(pb.width,pb.height),pb.samples)).getbbox()
        if i!=3:
            assert diff is None, (filename,i,diff)
            assert a.get_text()==b.get_text(), (filename,i,'text changed')
        else:
            # Original paragraph only, in top-origin coordinates. Other text,
            # dividers, margins and numeric spacing must be pixel-identical.
            assert diff and diff[0]>=210 and diff[1]>=320 and diff[2]<=1110 and diff[3]<=435, (filename,diff)
            before=a.get_text()
            after=b.get_text()
            compact=lambda s:re.sub(r'\s+','',s)
            assert compact(after)==compact(before.replace('‘모모아’','모모아 (MOMOA)')), (filename,'unexpected content change')
            assert '모모아 (MOMOA)' in after.replace('\n',' '), (filename,'incorrect Momoa typography')
            assert '6인' in after.replace('\n',''), (filename,'unexpected number spacing')
    print('Verified: '+filename+'; only Momoa paragraph pixels changed, all other page pixels identical',flush=True)
