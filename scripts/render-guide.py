"""Optional editorial tool: Python + reportlab. Not needed to run the app."""
from pathlib import Path
from html import escape
import re
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
root=Path(__file__).resolve().parents[1]
pages=(root/'docs/guia.md').read_text().strip().split('\n---\n')
c=Canvas(str(root/'docs/guia.pdf'),pagesize=A4);c.setTitle('VisionNestDM+ | Guía de instalación v0.1.0');c.setAuthor('VisionNestDM+')
W,H=A4
def style(key,font,size,leading,color):return ParagraphStyle(key,fontName=font,fontSize=size,leading=leading,textColor=HexColor(color))
for num,page in enumerate(pages,1):
 x=43;y=H-48
 c.setFillColor(HexColor('#163d36'));c.rect(0,H-12,W,12,stroke=0,fill=1)
 c.setFont('Helvetica-Bold',12);c.drawString(x,y,'VisionNestDM+');c.setFont('Helvetica',9);c.drawRightString(W-x,y,'MANUAL DE INSTALACIÓN   /   v0.1.0')
 y-=28
 for ln in page.strip().splitlines():
  if not ln: y-=3;continue
  tt=ln.startswith('# ');sub=ln.startswith('## ');code=ln.startswith('`')
  txt=escape(ln.lstrip('# ').strip('`'))
  txt=re.sub(r'\[([^\]]+)\]\((https://[^)]+)\)',r'<a color="#126451" href="\2"><u>\1</u></a>',txt)
  st=style('t','Helvetica-Bold',22,25,'#163d36') if tt else style('s','Helvetica-Bold',12,16,'#126451') if sub else style('c','Courier',9,13,'#16453d') if code else style('b','Helvetica',10.7,15,'#253e43')
  p=Paragraph(txt,st);_,h=p.wrap(W-x*2,900);y-=h;p.drawOn(c,x,y);y-=7 if tt else 4
 assert y>47,(num,y)
 c.setStrokeColor(HexColor('#acc8ba'));c.line(x,39,W-x,39);c.setFont('Helvetica',9);c.setFillColor(HexColor('#365953'));c.drawString(x,25,'Guía del propietario   /   instalación autónoma');c.drawRightString(W-x,25,f'{num:02} / {len(pages):02}');c.showPage()
c.save()
