"""Build the portable HTML and the linked, paginated print edition."""
from base64 import b64encode
from math import sin,cos,pi,exp
from io import BytesIO
import json
from pathlib import Path
from urllib.parse import urlparse
from zipfile import ZipFile, ZIP_DEFLATED

from PIL import Image, ImageDraw
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import simpleSplit

from guide import title, edition, scope, primer, routes, comparison, glossary, refs
from lessons import lessons

folder = Path("Book")
folder.mkdir(exist_ok=True)
media = Path("media")
products = sorted([p for file in Path("catalog").glob("*.json") for p in json.loads(file.read_text())],
                  key=lambda p: (p["vendor"].casefold(),p["product"].casefold()))
teams = len({p["vendor"] for p in products})
assert len({(p["vendor"],p["product"]) for p in products}) == len(products)
assert set(lessons) == {p["tech"] for p in products}
for p in products:
    assert p["status"] in routes and urlparse(p["url"]).netloc
    assert all(isinstance(p[k],str) and p[k] for k in "vendor product tech status year what pro con try source url".split())
def cover_art():
    image=Image.new("RGB",(2400,1350),"#072936")
    pen=ImageDraw.Draw(image)
    for r in range(120,670,80):
        pen.ellipse((1200-r,675-r,1200+r,675+r),outline="#164351",width=2)
    for sign,color in [(1,(245,170,68)),(-1,(71,219,198))]:
        for j in range(74):
            phase=j/73
            points=[]
            for x in range(0,2401,2):
                u=(x-1200)/1200
                v=sin(2*pi*u+phase*2.5)*exp(-2.8*u*u)
                points.append((x,675+sign*(v*576+105*(phase-.5))))
            tone=.54+.46*cos(phase*pi)**2
            pen.line(points,tuple(int(tone*col) for col in color),3)
    for i in range(13):
        x=264+i*156
        pen.ellipse((x-6,669,x+6,681),fill="#faf3df")
    out=BytesIO()
    image.save(out,"JPEG",quality=94)
    return out


cover = cover_art()


def html():
    data = dict(topics=lessons,products=products,refs=refs,primer=primer,comparison=comparison,
                glossary=glossary,routes=routes,edition=edition,scope=scope,
                cover=b64encode(cover.getvalue()).decode(),media={})
    for k in lessons:
        data["media"][k] = {name:b64encode((media/(k+ext)).read_bytes()).decode()
                            for name,ext in [("movie",".mp4"),("pic",".png")]}
    doc = Path("book.html").read_text()
    doc = doc.replace("/*READER*/",Path("reader.js").read_text()).replace("/*MODELS*/",Path("models.js").read_text())
    doc = doc.replace("/*DATA*/",json.dumps(data,ensure_ascii=False).replace("<","\\u003c"))
    (folder/"Quantum.html").write_text(doc)


W,H,M = 595,842,46
width = W-2*M
fonts = Path("/System/Library/Fonts/Supplemental")
for name,file in [("body","Arial"),("bold","Arial Bold"),("title","Georgia")]:
    pdfmetrics.registerFont(TTFont(name,str(fonts/(file+".ttf"))))
navy,teal,quiet,rule,gold = map(HexColor,["#072936","#006f65","#415860","#c8dbd7","#ffc477"])
keys=list(lessons)
pages=[]
def page(dest,heading,group,draw):
    pages.append((dest,heading,group,draw))


def line(x,y,s,size=11,f="body",color=navy,limit=None,target=None):
    s=str(s).replace("⁶","^6")
    if limit:
        size=min(size,limit/max(.01,pdfmetrics.stringWidth(s,f,1)))
    missing=set(c for c in s if ord(c) not in pdfmetrics.getFont(f).face.charWidths)
    assert not missing,(s,missing)
    c.setFillColor(color)
    c.setFont(f,size)
    c.drawString(x,H-y,s)
    w=pdfmetrics.stringWidth(s,f,size)
    assert x+w<W-10 and y<H-9,(s,w,y)
    if target:
        rect=(x,H-y-3,x+w,H-y+size)
        if target.startswith("http"):
            c.linkURL(target,rect,relative=0)
        else:
            c.linkRect("",target,rect,relative=0,thickness=0)


def para(y,s,size=11.6,f="body",color=navy,x=M,w=width,spacing=1.38,target=None):
    for row in simpleSplit(s.replace("⁶","^6"),f,size,w):
        line(x,y,row,size,f,color,target=target)
        y+=size*spacing
    return y


def rule_at(y):
    c.setStrokeColor(rule)
    c.line(M,H-y,W-M,H-y)


def block(y,h,p,size=11.6):
    y=para(y,h,12.3,"bold",teal)
    return para(y+2,p,size)+14


def heading(s):
    line(M,100,s,29,"title",limit=width)


def coverpage():
    c.setFillColor(navy)
    c.rect(0,0,W,H,fill=1,stroke=0)
    c.drawImage(ImageReader(BytesIO(cover.getvalue())),0,H-335,W,335)
    white=HexColor("#fffaf1")
    line(M,398,"AN ILLUSTRATED FIELD GUIDE     /     FIRST EDITION",11,"bold",gold)
    line(M,487,"How Quantum",57,"title",white)
    line(M,557,"Computers Work",57,"title",white)
    line(M,624,"From your first bit to the machines behind it",19,"body",white)
    line(M,738,f"{len(keys)} illustrated labs    /    {len(products)} profiles    /    {teams} developers and project teams",12,"bold",gold)
    line(M,773,edition+"     ·     Print companion to the interactive HTML book",11,"body",white)


def contents():
    heading("Contents")
    y=138
    for dest,h,g,_ in pages:
        if dest in ["cover","contents"] or dest.startswith(("item","practice","grid","more")):
            continue
        if dest in ("p0","circuit","matrix","directory","terms"):
            line(M,y,g.upper(),9.5,"bold",teal)
            y+=20
        line(M+12,y,h,11,"body",navy,target=dest)
        line(W-M-20,y,str(numbers[dest]),11,"bold",teal,target=dest)
        y+=18
    assert y<790,y


def introduction():
    heading("How to use this book")
    y=para(143,"Why does adding one instruction turn a random result into a certain one? Start with the two-qubit experiment, then look inside the machines.",17,"title")
    for h,p in [
        ("For a first reading","Read the four foundations in order. Each illustrated lab then stands alone. Follow the three steps, make a prediction and use the worked answer. The glossary at the back decodes unfamiliar terms."),
        ("For experiments","Open Quantum.html in a modern browser. No installation, account or connection is needed for the labs. It includes a two-qubit circuit simulator, animated sweeps and silent captioned MP4 lessons. In print, each diagram and three-step explanation replaces its film."),
        ("For a class","Use the teaching plan for a 50-minute session. Give each group a different chapter. Ask what stores information, how it changes and what is actually measured."),
        ("For product comparisons",scope),
        ("Reading links","Click the contents, product index or teal source links. External sources need internet access. Dates describe evidence, not necessarily current availability. The cover depicts overlapping waves. All diagrams are conceptual, not product photographs.")]:
        y=block(y+10,h,p)
    return y


def essay(section):
    h,rows,ids=section
    heading(h)
    y=146
    for sub,s in rows:
        y=block(y,sub,s,11.5)
    line(M,769,"References  /  "+", ".join(map(str,ids))+"    ·    Go to reading list",10,"bold",teal,target="sources")
    return y


def picture(k,y,w):
    h=w*348/960
    c.drawImage(str(media/(k+".png")),M+(width-w)/2,H-y-h,w,h)
    return y+h


def lesson(k):
    t=lessons[k]
    heading(t["title"])
    line(M,132,t["question"],14,"title",teal,limit=width)
    y=picture(k,155,width)+31
    for i,(h,p) in enumerate(t["steps"]):
        y=block(y,str(i+1)+"   /   "+h,p,11.4)
    line(M,769,"Next   /   Test the model and compare systems  →",10,"bold",teal,target="practice"+k)
    return y


def practice(k):
    t=lessons[k]
    heading("Lab   /   "+t["title"])
    name,lo,hi,_,_,unit=t["knob"]
    line(M,137,f"CONTROL     {name}    /    {lo}{unit} to {hi}{unit}",11,"bold",quiet)
    y=170
    for sub,s in [("Make a prediction",t["exercise"]),("The model and its limits",t["model"]),
                  ("Worked answer",t["answer"]),("Why choose it?",t["pro"]),("Where it struggles",t["con"])]:
        y=block(y,sub,s)
    y+=6
    line(M,y,"Explore the profiles   /   pages",12,"bold",teal)
    y+=21
    matching=[(p,i) for i,p in enumerate(products) if p["tech"]==k]
    for j,(p,i) in enumerate(matching):
        dest="item"+str(i)
        line(M+(j%2)*257,y+16*(j//2),f"{numbers[dest]}   {p['vendor']} · {p['product']}",9.7,"body",navy,245,dest)
    y+=16*((len(matching)+1)//2)
    line(M,769,"Reading   /   "+", ".join(map(str,t["refs"]))+"    ·    Open sources",10,"bold",teal,target="sources")
    return y


def matrix(chunk):
    heading("Technology comparison")
    y=138
    for k in chunk:
        t=lessons[k]
        rule_at(y-14)
        line(M,y+3,t["title"],13,"bold",teal,target=k)
        line(M,y+21,t["use"],10.5,"body",quiet,limit=width)
        para(y+41,t["pro"],10.4,w=238)
        para(y+41,t["con"],10.4,x=M+254,w=248)
        y+=94
    line(M,772,"Left: strength    /    Right: limitation    ·    Select a heading to open the lab.",9.5,"body",quiet)


def directory():
    heading("How to read a profile")
    y=para(142,f"{len(products)} profiles, indexed alphabetically by {teams} developer and team labels. These include research institutions, joint projects, previous brands and developers of prototypes. They are not {teams} independent commercial suppliers.",13)
    y=para(y+10,"Each profile cites an announcement, paper, product page or host. Capabilities are reported claims, not independent benchmarks. Strengths, caveats and activities are editorial interpretation. Year means evidence year; n.d. means no date assigned. One access label records a documented route or stage, not an exclusive classification or live order status.")+22
    for h,s in routes.items():
        y=block(y,h,s,11)
    return para(y+6,"Each profile links to a shared technology lesson. Its picture is an illustration of the family, not this model. The family example can differ from the product’s encoding or implementation. Use the HTML directory to compare any two entries side by side.",11.2,"body",teal)


def index(start):
    heading("Developer and system index")
    y=136
    for i,p in list(enumerate(products))[start:start+28]:
        dest="item"+str(i)
        line(M,y,p["vendor"],10,"bold",teal,168,dest)
        line(M+178,y,p["product"],10,"body",navy,204,dest)
        line(M+390,y,p["status"],9,"body",quiet)
        line(W-M-23,y,str(numbers[dest]),10,"bold",teal,target=dest)
        rule_at(y+6)
        y+=22.4
    return y-12


def system_comparison(rows):
    heading("Systems by technology")
    line(M,129,"Compare the trade-offs, not the raw counts. Select a name for its evidence and tutorial.",10.6,"body",quiet)
    y=161
    for x,s in [(M,"SYSTEM   /   PAGE"),(M+160,"STRENGTH"),(M+336,"LIMITATION")]:
        line(x,y,s,9.6,"bold",teal)
    y+=24
    for i,p in rows:
        dest="item"+str(i)
        rule_at(y-13)
        left=para(y,p["vendor"],10,"bold",teal,w=150,spacing=1.1,target=dest)
        left=para(left+2,p["product"],10,w=150,spacing=1.1,target=dest)
        line(M,left+3,lessons[p["tech"]]["title"],9,"body",quiet,148,p["tech"])
        line(M,left+16,f"{p['status']}   /   p. {numbers[dest]}",9,"bold",quiet,target=dest)
        mid=para(y,p["pro"],10.1,x=M+160,w=164,spacing=1.24)
        right=para(y,p["con"],10.1,x=M+336,w=167,spacing=1.24)
        y=max(y+70,left+39,mid+16,right+16)
    return y-10


def report(i):
    p=products[i]
    k=p["tech"]
    heading(p["product"])
    line(M,132,p["vendor"],16,"bold",teal,limit=width)
    line(M,157,f"{p['status']}    /    {p['year']}    /    {lessons[k]['title']}",11,"bold",quiet,limit=width)
    y=picture(k,174,374)
    line(M,y+17,"Family illustration only    ·    Full tutorial & worked lab   /   pp. "+str(numbers[k])+"–"+str(numbers[k]+1),10,"body",teal,target=k)
    y=para(y+49,p["what"],12.5)+16
    for sub,s in [("Strength",p["pro"]),("Constraint",p["con"]),("Try it on paper",p["try"])]:
        y=block(y,sub,s)
    y+=4
    rule_at(y)
    line(M,y+20,"SOURCE    /    "+urlparse(p["url"]).netloc,9,"bold",quiet)
    source=p["source"]
    if not source.isascii() and any(ord(ch)>0x3000 for ch in source):
        source=p["vendor"]+" · "+p["product"]+" (original-language source)"
    y=para(y+40,source+"  →",10.5,"body",teal,target=p["url"])
    return y


def terms():
    heading("Glossary")
    y=135
    for h,s in glossary:
        line(M,y,h,11,"bold",teal)
        y=para(y+15,s,10.6,spacing=1.21)+11
    return y


def bibliography(start):
    heading("Reading list")
    y=para(135,"Follow a title to open the source. Individual system sources appear on the profile pages. The diagrams and teaching equations are explanatory models, not vendor performance data.",11)+24
    for n,(h,url) in list(enumerate(refs,1))[start:start+12]:
        line(M,y,f"{n:02}",11,"bold",quiet)
        line(M+30,y,h,11,"bold",teal,limit=width-30,target=url)
        line(M+30,y+16,url,9.1,"body",quiet,limit=width-30,target=url)
        y+=47
    return y-18


def pdf():
    global c,numbers
    pages.clear()
    page("cover",title,"Start",coverpage)
    page("contents","Contents","Start",contents)
    page("intro","How to use this book","Start",introduction)
    for i,part in enumerate(primer):
        page("p"+str(i),part[0],"01   Foundations",lambda part=part:essay(part))
    for i,(k,t) in enumerate(lessons.items()):
        page(k,f"{i+1:02}    {t['title']}","02   Illustrated labs",lambda k=k:lesson(k))
        page("practice"+k,"Lab: "+t["title"],"02   Illustrated labs",lambda k=k:practice(k))
    page("matrix","Technology comparison","03   Compare",lambda:matrix(keys[:7]))
    page("moreMatrix","Technology comparison II","03   Compare",lambda:matrix(keys[7:]))
    for i,part in enumerate(comparison):
        page("w"+str(i),part[0],"03   Compare",lambda part=part:essay(part))
    page("directory","How to read a profile","04   Field guide",directory)
    for start in range(0,len(products),28):
        page("index" if not start else "moreIndex"+str(start),"Developer index"+(" (continued)" if start else ""),"04   Field guide",lambda start=start:index(start))
    by_family=sorted(enumerate(products),key=lambda row:keys.index(row[1]["tech"]))
    for start in range(0,len(products),7):
        rows=by_family[start:start+7]
        page("versus" if not start else "grid"+str(start),
             "Product comparisons" if not start else f"Comparison {start//7+1}: "+lessons[rows[0][1]["tech"]]["title"],
             "04   Field guide",lambda rows=rows:system_comparison(rows))
    for i,p in enumerate(products):
        page("item"+str(i),p["vendor"]+" · "+p["product"],"04   Field guide",lambda i=i:report(i))
    page("terms","Glossary","05   Reference",terms)
    for start in range(0,len(refs),12):
        page("sources" if not start else "moreSources","Reading list"+(" (continued)" if start else ""),"05   Reference",lambda start=start:bibliography(start))
    numbers={page[0]:i for i,page in enumerate(pages,1)}
    c=Canvas(str(folder/"Quantum.pdf"),pagesize=(W,H),pageCompression=1)
    c.setTitle(title)
    c.setAuthor("Quantum field guide · Educational edition")
    last=None
    for n,(dest,h,g,draw) in enumerate(pages,1):
        c.bookmarkPage(dest)
        if g!=last:
            c.addOutlineEntry(g,dest,0,closed=True)
            last=g
        c.addOutlineEntry(h,dest,1)
        if n>1:
            line(M,39,g.upper(),9.3,"bold",teal)
            line(W-M-104,39,"QUANTUM   /   2026",9.3,"bold",quiet)
            rule_at(52)
            rule_at(789)
            line(M,810,"Contents",9,"bold",teal,target="contents")
            line(M+70,810,"System index",9,"bold",teal,target="index")
            line(M+159,810,"Glossary",9,"bold",teal,target="terms")
            line(M+223,810,"Product comparisons",9,"bold",teal,target="versus")
            line(W-M-40,810,f"{n} / {len(pages)}",9,"body",quiet)
        y=draw()
        if y and y> (764 if dest.startswith("practice") or dest in keys or dest[0] in "pw" else 792):
            raise ValueError(("page overflow",dest,y))
        c.showPage()
    c.save()
    print(len(pages),"pages,",len(products),"profiles,",teams,"developer labels")


if __name__=="__main__":
    html()
    pdf()
    with ZipFile("Quantum-Book.zip","w",ZIP_DEFLATED) as out:
        for file in [folder/"Quantum.pdf",folder/"Quantum.html"]:
            out.write(file,file.name)
