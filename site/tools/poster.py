"""Make the 36 × 24 inch bench sheet from the viewer's exported drawing."""
import json
import os
import sys
from pathlib import Path
from reportlab.graphics.barcode import qrencoder as qr
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

assets = Path(sys.argv[1] if len(sys.argv)>1 else 'dist/proofs')
board = json.loads((assets/'board.json').read_text())
fontdir = Path(os.environ.get('FONT_DIR','/Library/Fonts'))
for abbr, name in [('R','Inter-Regular'),('S','Inter-SemiBold'),('B','Inter-Bold'),
                   ('C','BarlowCondensed-Bold'),('X','BarlowCondensed-ExtraBold')]:
    pdfmetrics.registerFont(TTFont(abbr,str(fontdir/(name+'.ttf'))))
W,H = 1764,1176
scale = 2592/W
c = Canvas('F-86-Exploded-Poster.pdf',pagesize=(2592,1728),pageCompression=1,invariant=1)
c.setTitle('F-86 Sabre throttle  /  Exploded assembly and wiring')
c.setAuthor('F-86 3D Assembly Guide  /  Adapted from AuthentiKit v1.0')
c.scale(scale,scale)
c.translate(42,0)
ink, muted, blue, green, copper = '#112F47','#415E75','#1153A9','#006D5D','#A43D09'
line, pale, white = '#C1D2DD','#EDF4F9','#FFFFFF'
url = 'https://robgrady.github.io/f86-throttle/'
project = 'https://download.authentikit.org/filebase/index.php?file/83-f-86-sabre-throttle/'
def text(x,y,t,size=11,font='S',color=ink,align='left'):
    t = str(t)
    c.setFont(font,size)
    c.setFillColor(HexColor(color))
    fn = {'left':c.drawString,'center':c.drawCentredString,'right':c.drawRightString}[align]
    fn(x,H-y-size*.35,t)
    return pdfmetrics.stringWidth(t,font,size)
def rect(x,y,w,h,color,r=0):
    c.setFillColor(HexColor(color))
    c.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
def rule(x,y,a,b,color=line,stroke=.85):
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(stroke)
    c.line(x,H-y,a,H-b)
def link(x,y,w,h,href):
    c.linkURL(href,(x,H-y-h,x+w,H-y),relative=1,thickness=0)
def steplink(n,x,y,w,h):
    link(x,y,w,h,url+'#s'+str(n))
def badge(x,y,letter,title,col=blue):
    rect(x,y,23,23,col,4)
    text(x+11.5,y+11,letter,17,'X',white,'center')
    return x+30+text(x+30,y+11,title.upper(),18,'C')
def code(x,y,size,href):
    q = qr.QRCode(6 if href == project else 4,qr.QRErrorCorrectLevel.M)
    q.addData(href)
    q.make()
    u = size/q.getModuleCount()
    for j,row in enumerate(q.modules):
        for i,on in enumerate(row):
            if on: rect(x+u*i,y+u*j,u+.04,u+.04,ink)
    link(x,y,size,size,href)
# The poster uses the same numbered steps as the interactive and offline editions.
rect(0,23,7,51,'#FF7529')
text(20,42,'F-86 SABRE  /  THROTTLE QUADRANT',41,'X')
text(21,70,'EXPLODED ASSEMBLY     •     AuthentiKit v1.0     /     47 printed pieces     /     86 screws     /     18 wires',12,'B',muted)
text(625,31,'UNOFFICIAL ASSEMBLY AID ONLY',16,'C',green)
text(625,52,'Follow AuthentiKit’s original instructions and wiring diagram.',12,'S')
text(625,71,'Blue numbers open steps. Orange marks screws. Small parts are enlarged.',11.5,'R',muted)
text(1278,39,'ORIGINAL AUTHENTIKIT F-86 PROJECT',16,'C',ink,'right')
text(1278,62,'Download files and instructions',12,'B',blue,'right')
link(1050,22,230,58,project)
code(1292,21,60,project)
rule(1377,23,1377,79)
text(1602,39,'INTERACTIVE 3D ASSEMBLY AID',16,'C',ink,'right')
text(1602,62,'robgrady.github.io/f86-throttle',12,'B',blue,'right')
link(1390,22,215,58,url+'#exploded')
code(1619,21,60,url+'#exploded')
tops = [103,378,690]
starts = [a for a,b in board['strips']]
parts = {p['id']:p for p in board['parts']}
def pos(z,y):
    i = 0 if z in 'ABCDE' else 1 if z in 'FG' else 2
    return tops[i]+y-starts[i]
for i,(y0,y1) in enumerate(board['strips']):
    top=tops[i]
    c.drawImage(str(assets/f'board-{i}.jpg'),0,H-top-(y1-y0),width=1680,height=y1-y0)
    rule(0,top-8,1680,top-8,ink,1.4)
for z,name,x,y,w,h in board['zones'][:-1]:
    py = pos(z,y)
    if x: rule(x-4,py+1,x-4,py+h,line)
    end=badge(x+2,py,z,{'F':'Case  /  front to back','C':'CAGE & MIC buttons','G':'Wire box & sockets'}.get(z,name))
    if z=='F':
        text(245,py+11,'Read the screw numbers from left to right or top to bottom.',11,'S',muted)
        text(1250,py+11,'Follow the dashed line from the wheel to the backplate.    →',11,'S',muted,'right')
    if z in ('H','J'): text(end+17,py+11,'The three little metal tubes are ferrules.',10.7,'S',muted)
    if z=='K': text(1676,py+11,'Choose one strip. The smooth option replaces the three-click strip.',10.5,'S',muted,'right')
for p in parts.values():
    if p.get('wire'): continue
    x,y,w,h=p['screen']
    steplink(p['step'],x,pos(p['z'],y),w,h)
seen=set()
def tag(ids,x,y,name='',size=10.8):
    # A run of identical parts is numbered from left to right or top to bottom.
    if not isinstance(ids,list): ids=[ids]
    nums=[parts[k]['step'] for k in ids]
    seen.update(ids)
    z=parts[ids[0]]['z']
    y=pos(z,y)
    color=copper if parts[ids[0]].get('spec') else blue
    label=str(nums[0])
    if len(nums)>1 and nums[-1]!=nums[0]:
        assert nums==list(range(nums[0],nums[-1]+1))
        label+='–'+str(nums[-1])
    w=pdfmetrics.stringWidth(label,'B',size)
    a=pdfmetrics.stringWidth(name,'S',size) if name else 0
    tw=w+a+(4 if a else 0)
    x-=tw/2
    rect(x-1.6,y-size*.65,tw+3.2,1.3*size,white,1.2)
    text(x,y,label,size,'B',color)
    if name: text(x+w+4,y,name,size,'S')
    steplink(nums[0],x-1,y-size*.65,tw+2,1.3*size)
# Handles and switches
tag(24,39,114,'Handle'); tag([25,26],106,44);tag(21,131,149,'Arm')
tag(20,106,231,'Short hub'); tag([22,23],119,212);tag(27,71,245)
tag(29,236,57,'Felt',10);tag(28,199,163,'Brace');tag([30,31],194,211)
tag(159,316,101,'Slider');tag(158,398,50,'Guard');tag([164,165],399,33)
tag(163,532,36,'Pin');tag(160,483,105,'Stalk');tag(161,551,105,'Pusher');tag(162,596,53)
tag([146,147],291,166);tag(141,322,181,'OUT');tag(138,400,155,'Plunger')
tag(148,477,181,'IN');tag([153,154],542,134);tag(137,399,237,'Switch body')
tag(155,530,245,'Flat cap'); tag([156,157],596,203)
for j in range(2):
    b=120+8*j
    yy=85+107*j
    text(640,pos('C',yy-44),['CAGE','MIC'][j],12,'B',muted)
    tag(['b'+str(74+8*j),'b'+str(75+8*j)],653,yy+29,'',9.8)
    for k,x,word in [(5,684,'Switch'),(1,720,'Post'),(0,760,'Body'),(2,803,'Spring'),(3,841,'Head'),(4,873,'Screw'),(7,914,'Cap')]:
        tag(b+k,x,yy+40,'',10.3)
        text(x,pos('C',yy+52),word,9.8,'S',muted,'center')
text(1006, pos('D',155),'Tubes',10,'S',muted,'center')
tag(136,1116,46,'Top');tag(119,1065,207,'Handle')
tag([166,167],985,65);tag(117,968,240);tag(118,987,240)
tag(168,1182,136,'Sleeve');tag([169,170],1236,83)
tag(171,1125,156,'Base');tag([173,174],1231,190)
tag(172,1203,239);tag(175,1114,245);tag([176,177],1037,246)
tag(76,1450,27,'Arm');tag(77,1383,109,'Left clip');tag(80,1516,109,'Right clip')
tag([78,79],1314,75);tag([81,82],1563,75);tag(83,1620,48,'Plunger')
tag(86,1653,150);tag(87,1363,211,'Damper');tag([115,116],1295,170);tag(183,1403,231)
tag(190,1542,201,'Wire clip');tag([191,192],1542,245)
# Case and electronics box
tag([33,34],82,348);tag([40,41],82,392)
tag(51,23,478);tag(50,66,511,'Wheel');tag(49,108,489,'Spacer',10)
tag([44,45,46,47,48],204,298)
for k,x,t in [(43,203,'Front cover'),(32,354,'Mounting plate'),(0,512,'Flaps plate'),
              (35,674,'Slotted plate'),(39,841,'Separator'),(198,995,'Spacer'),(52,1179,'Backplate')]:
    tag(k,x,545,t,12)
tag(1,437,302,'Felt');tag(2,584,302,'Felt');tag(42,901,525,'Guard')
tag(199,947,302,'Felt')
for k in [239,240,242,243]: tag(k,parts[k]['x'],311,'',10)
tag(241,672,314);tag(238,800,300)
for k in range(200,206):tag(k,1080,parts[k]['y']+16)
for k,x in [(207,1334),(220,1472),(234,1606)]:tag(list(range(k,k+4)),x,296)
tag(206,1338,474,'Box');tag(219,1471,474,'Lid');tag(233,1605,474,'Mount')
tag(215,1302,520,'Post A');tag(211,1364,520,'Post B')
for k,t in [(224,'H2'),(227,'H5'),(230,'H7')]:tag(k,parts[k]['x'],540,t,11.3)
# Magnetic pivots and stops
for j in range(2):
    b=3+59*j
    dx=548*j
    tag(b,53+dx,591,'Base');tag(b+1,148+dx,591,'Sensor')
    tag(['p'+str(26+j*13+k) for k in range(3)],109+dx,605)
    for k,x,t in [(5,202,'Cork'),(7,256,'Magnet'),(6,309,'Peg'),(9,376,'Bearing'),(10,459,['Smooth','Toothed'][j])]:
        tag(b+k,x+dx,705,t,10.2)
    tag([b+11,b+12,b+13],516+dx,590)
    tag([184,185,186] if j else [17,18,19],148+dx,716)
for k,x,t in [(58,1164,'Friction felt'),(54,1317,'Three-click strip'),(53,1483,'Friction block')]:tag(k,x,713,t,11.5)
tag([55,56,57],1396,590);tag([59,60,61],1616,590)
assert seen=={k for k,p in parts.items() if not p.get('wire')}
# Leads are drawn as vector strokes. Each cut, fit and connection is a PDF link.
rule(0,872,1680,872,ink,1.4)
badge(2,881,'L','18 wires',green)
text(150,892,'Sensor legs    /    Back facing you, grooves down. L = left, M = middle, R = right.',11.5)
text(1678,892,'Socket slots    /    Opening on the left. Count up from the bottom. H2.4 means socket H2, slot 4.',11.5,'S',ink,'right')
for col in range(3):
    left=col*565
    if col:rule(left-8,916,left-8,1082)
    for title,offset in [('ID',9),('FROM',57),('COLOR',177),('LENGTH',266),('TO',333),('CUT',411),('FIT',458),('CONNECT',525)]:
        text(left+offset,922,title,10,'B',green,'center' if offset>390 else 'left')
for i,p in enumerate(a for a in parts.values() if a.get('wire')):
    left,y=(i//6)*565,945+(i%6)*24.6
    if i%2==0:rect(left,y-12,550,24.6,pale,2)
    text(left+9,y,p['id'],11,'B',muted)
    text(left+57,y,p['from'],12,'B')
    c.setLineCap(1)
    pairs=[(board['wireColor'][p['color']],4.8)]
    if p['color'] in ('white','yellow'):pairs.insert(0,(muted,6.2))
    for color,sw in pairs:
        c.setStrokeColor(HexColor(color))
        c.setLineWidth(sw)
        c.bezier(left+161,H-y,left+172,H-y-7,left+183,H-y+7,left+195,H-y)
    text(left+204,y,p['color'].capitalize(),11.5,'S')
    text(left+266,y,str(p['cm'])+' cm',12,'S')
    text(left+333,y,p['to'],12,'B')
    steplink(p['step'],left,y-12,385,24)
    for name,dx in [('cut',411),('step',458),('end',525)]:
        text(left+dx,y,p[name],12,'B',blue,'center')
        steplink(p[name],left+dx-19,y-11,38,22)
rule(0,1094,1680,1094)
text(0,1111,'AT THE BENCH',14,'C',copper)
text(105,1111,'Keep USB unplugged. An adult handles magnets, cutting, crimping and tests.',11.5)
text(587,1111,'W18',11.5,'B',copper)
text(624,1111,'Use 15 cm per assembly page 30. The H7 drawing shows 10 cm.',11.5)
steplink(14,586,1098,419,25)
text(1679,1111,'Posts A and B are in the wire box. Post C is inside the grip.',11.5,'B',ink,'right')
text(0,1131,'Thank you to the AuthentiKit team for all the work you put into designing, testing and sharing this throttle with the community.',12,'B',green)
text(1679,1131,'AuthentiKit.org',12,'B',blue,'right')
link(1578,1122,102,18,'https://authentikit.org/')
text(0,1150,'Adapted from AuthentiKit F-86 Throttle Quadrant v1.0    /    Original CAD © Phil “Shep” Shepherd and Phil Hulme    /    Original instructions and diagrams by Phil Shepherd',10.5,'R',muted)
link(0,1141,250,18,project)
text(1679,1150,'36 × 24 in     /     Personal use     /     CC BY-NC-SA 4.0',10.5,'B',muted,'right')
link(1562,1141,117,18,'https://creativecommons.org/licenses/by-nc-sa/4.0/')
c.showPage()
c.save()
