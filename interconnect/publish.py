"""Check the six Markdown chapters and publish a navigable, offline EPUB 3."""

import json
import os
from pathlib import Path
import shlex
import subprocess
import tempfile
from urllib.parse import urlsplit
from xml.etree import ElementTree
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parent
CHAPTERS = (
    "00-field-guide.md",
    "01-on-chip.md",
    "02-scale-up.md",
    "03-scale-out.md",
    "04-scale-across.md",
    "05-modeling-plan.md",
)


def nodes(obj):
    if isinstance(obj, list):
        for item in obj:
            yield from nodes(item)
    elif isinstance(obj, dict):
        yield obj
        yield from nodes(obj.get("c"))


def check(doc):
    # Translate Markdown chapter links to internal EPUB destinations, not citations.
    headings = [b["c"][1][0] for b in doc["blocks"]
                if b["t"] == "Header" and b["c"][0] == 1]
    if len(headings) != len(CHAPTERS):
        raise ValueError("Expected one top-level heading per chapter")
    destinations = dict(zip(CHAPTERS, headings))
    chapter = -1
    active = None
    index = []
    reports = {}
    sources = set()
    code = []
    for block in doc["blocks"]:
        if block["t"] == "Header":
            level, (anchor, _, _), title = block["c"]
            if level == 1:
                chapter += 1
                reports[chapter] = {}
            if level <= 2:
                active = None
            elif level == 3 and 1 <= chapter <= 4:
                if not anchor or anchor in reports[chapter]:
                    raise ValueError(f"Missing or duplicate heading: {anchor}")
                active = reports[chapter][anchor] = set()
                label = "".join(
                    n["c"] if n["t"] == "Str" else " " for n in nodes(title)
                    if n["t"] in ("Str", "Space")
                )
                index.append((label, chapter, anchor))
        for node in nodes(block):
            if node["t"] == "Link":
                url = node["c"][2][0]
                if url in destinations:
                    node["c"][2][0] = "#" + destinations[url]
                    continue
                target = urlsplit(url)
                if target.scheme not in ("http", "https") or not target.hostname:
                    raise ValueError(f"Invalid source in {CHAPTERS[chapter]}: {url}")
                sources.add(url)
                if active is not None:
                    active.add(url)
            if node["t"] == "CodeBlock" and "cpp" in node["c"][0][1]:
                code.append(node["c"][1])
    if not code:
        raise ValueError("Expected a C++ interface sketch")
    for i in range(1, 5):
        missing = [key for key, urls in reports[i].items() if not urls]
        if not reports[i] or missing:
            raise ValueError(f"Check product reports in {CHAPTERS[i]}: {missing}")
        print(f"{CHAPTERS[i]}: {len(reports[i])} sourced entries")
    print(f"{len(sources)} distinct source URLs (format checked, not fetched)")
    compiler = shlex.split(os.environ.get("CXX", "c++"))
    subprocess.run(
        compiler + ["-std=c++20", "-x", "c++", "-fsyntax-only", "-"],
        text=True, input="\n".join(code), check=True,
    )
    return index


def product_index(entries):
    domains = ["", "On-chip", "Scale-up", "Scale-out", "Scale-across"]
    lines = [
        "# Vendor and product index", "",
        f"[Series overview](README.md) · {len(entries)} reports · 16 December 2026",
        "", "Includes embedded and research designs as well as commercial offerings. "
        "Counts refer to reports, not unique vendors or individually orderable SKUs.",
    ]
    initial = None
    for label, chapter, anchor in sorted(entries, key=lambda row: row[0].casefold()):
        if label[0].upper() != initial:
            initial = label[0].upper()
            lines.extend(["", f"## {initial}", ""])
        lines.append(f"- [{label}]({CHAPTERS[chapter]}#{anchor}) · {domains[chapter]}")
    return "\n".join(lines) + "\n"


def publish():
    data = subprocess.check_output(["pandoc", "-f", "gfm", "-t", "json", *CHAPTERS], cwd=ROOT)
    doc = json.loads(data)
    entries = check(doc)
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        book = Path(tmp) / "AI-interconnects.epub"
        subprocess.run([
            "pandoc", "-f", "json", "-t", "epub3", "--toc", "--toc-depth=3",
            "--split-level=1", "--metadata=lang:en", "--metadata=date:2026-12-16",
            "--metadata=title:AI Interconnects — From Silicon to Sites",
            "--metadata=subtitle:Four industry volumes and a C++ modeling plan",
            "-o", str(book),
        ], input=json.dumps(doc), text=True, check=True, cwd=ROOT)
        with ZipFile(book) as archive:
            if archive.testzip() or archive.read("mimetype") != b"application/epub+zip":
                raise ValueError("Invalid EPUB archive")
            for name in archive.namelist():
                if name.endswith((".xml", ".opf", ".xhtml", ".ncx")):
                    ElementTree.fromstring(archive.read(name))
        book.replace(ROOT / book.name)
    (ROOT / "products.md").write_text(product_index(entries), encoding="utf-8")


if __name__ == "__main__":
    publish()
