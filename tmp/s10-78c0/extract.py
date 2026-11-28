from docx import Document
from docx.oxml.ns import qn
from docx.table import Table
from docx.text.paragraph import Paragraph
from pathlib import Path
import hashlib, zipfile, re
src=Path(r'C:\Users\danie\Downloads')
out=Path(__file__).parent
for i in range(1,10):
 f=src/('Reparix - KernelFlow'+(' '+str(i) if i>1 else '')+'.docx')
 doc=Document(f)
 s=doc.sections[0]
 with zipfile.ZipFile(f) as zz:
  parts=zz.namelist()
  summary=f"{i} {len(doc.paragraphs)} paragraphs {len(doc.tables)} tables {len(doc.sections)} sections {len(doc.inline_shapes)} shapes {len([x for x in parts if '/media/' in x])} images SHA256={hashlib.sha256(f.read_bytes()).hexdigest()}"
  print(summary)
 lines=[summary]
 for j,e in enumerate(doc.element.body):
  if e.tag==qn('w:p'):
   p=Paragraph(e,doc)
   t=''.join(n.text or '' for n in e.iter(qn('w:t')))
   hl=[doc.part.rels[h.get(qn('r:id'))].target_ref for h in e.iter(qn('w:hyperlink')) if h.get(qn('r:id')) and h.get(qn('r:id')) in doc.part.rels]
   img=len(list(e.iter(qn('w:drawing'))))
   if t.strip() or img:
    lines.append(f"P{j} [{p.style.name}] {t}" + (f" [links: {hl}]" if hl else '')+(f" [imgs: {img}]" if img else ''))
  elif e.tag==qn('w:tbl'):
   t=Table(e,doc)
   lines.append(f"T{j} [{t.style.name}]")
   for row in t.rows:
    lines.append(' | '.join(c.text.replace('\n',' / ') for c in row.cells))
 for part in doc.part.rels.values():
  if part.is_external and part.reltype.endswith('/hyperlink'):
   lines.append('LINK '+part.target_ref)
 (out/f's{i}.txt').write_text('\n'.join(lines),encoding='utf-8')
 if i in (1,9):
  print('Header', [p.text for p in s.header.paragraphs], 'Footer',[p.text for p in s.footer.paragraphs])
  for j,p in enumerate(doc.paragraphs[:20]):
   print(j,p.style.name,p.alignment,str(p.text)[:180],[(r.font.name,r.font.size.pt if r.font.size else None,r.bold) for r in p.runs[:6]])

