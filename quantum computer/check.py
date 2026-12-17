from pathlib import Path
import json
import subprocess
import re
from urllib.parse import urlparse
from zipfile import ZipFile
import imageio_ffmpeg
import pymupdf
from publish import products,refs,keys,media,folder

doc=pymupdf.open(folder/"Quantum.pdf")
links=[]
for page in doc:
    text=page.get_text()
    assert "�" not in text
    assert all(0<=word[0]<word[2]<=596 and 0<=word[1]<word[3]<=842 for word in page.get_text("words"))
    if page.number:
        assert f"{page.number+1} / {len(doc)}" in text
    for l in page.get_links():
        if l["kind"]==pymupdf.LINK_GOTO:
            assert 0<=l["page"]<len(doc)
        elif l["kind"]==pymupdf.LINK_URI:
            links.append(l["uri"])
        else:
            raise ValueError(l)
    for block in page.get_text("dict",flags=pymupdf.TEXTFLAGS_DICT & ~pymupdf.TEXT_PRESERVE_IMAGES)["blocks"]:
        for line in block.get("lines",[]):
            for s in line["spans"]:
                assert s["size"]>=6.5,(page.number+1,s["text"],s["size"])
    if not page.number%10:
        assert page.get_pixmap(matrix=pymupdf.Matrix(.5,.5)).width>200
urls={url for _,url in refs}|{p["url"] for p in products}
for url in urls:
    assert urlparse(url).scheme in ["https","http"] and not re.search(r'\s',url)
    assert url in links,url
for k in keys:
    data=subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),"-v","error","-xerror","-i",
                         str(media/(k+".mp4")),"-f","null","-"],check=True)
    meta=imageio_ffmpeg.read_frames(str(media/(k+".mp4")))
    info=next(meta)
    meta.close()
    assert info["duration"]==21 and info["size"]==(960,540)
with ZipFile("Quantum-Book.zip") as z:
    assert z.testzip() is None
    for name in ("Quantum.pdf","Quantum.html"):
        assert z.read(name)==(folder/name).read_bytes()
print(len(doc),"pages;",len(urls),"unique reference URLs embedded;",len(keys),"videos decoded; archive checked.")
print("Book sizes (MB):",[(p.name,round(p.stat().st_size/1e6,2)) for p in [*folder.glob("Quantum.*"),Path("Quantum-Book.zip")]])
