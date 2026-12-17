"""Compile the C++20 model and publish one offline, executable HTML book."""

import base64
import csv
import html
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

from publish import CHAPTERS, ROOT, check, nodes

LAB = ROOT / "lab"
DOMAINS = ("Field guide", "On-chip", "Scale-up", "Scale-out", "Scale-across", "C++ modeling plan")
SIZES = {"": 1, "KiB": 1024, "MiB": 1024**2, "GiB": 1024**3}


def engine():
    with tempfile.TemporaryDirectory() as tmp:
        target = Path(tmp) / "model.wasm"
        subprocess.run([
            os.getenv("ZIG", "zig"), "cc", "-target", "wasm32-freestanding",
            "-x", "c++", "-std=c++20", "-O3", "-nostdlib", "-fno-exceptions",
            "-fno-rtti", "-fno-builtin", "-Wl,--no-entry", "-Wl,--strip-all",
            "-Wl,--export=simulate", "-Wl,--export=metric", "-Wl,--export=duration",
            str(LAB / "model.cpp"), "-o", str(target),
        ], check=True)
        return base64.b64encode(target.read_bytes()).decode("ascii")


def presets(entries):
    with (LAB / "profiles.psv").open(encoding="utf-8", newline="") as stream:
        rows = list(csv.DictReader(stream, delimiter="|"))
    result = []
    for label, chapter, anchor in entries:
        matches = [r for r in rows if int(r["chapter"]) == chapter
                   and anchor.startswith(r["anchor_prefix"])]
        if len(matches) != 1:
            raise ValueError(f"Need exactly one matching profile for {anchor}: {matches}")
        p = matches[0]
        rows.remove(p)
        amount, unit = re.fullmatch(r"(\d+)([KMG]iB)?", p["size"]).groups("")
        if p["basis"] not in ("assumed", "specified", "derived") or not p["scope"]:
            raise ValueError(f"Missing rate provenance for {anchor}")
        if bool(p["trunk"]) != (p["graph"] == "Split"):
            raise ValueError(f"Check trunk for {anchor}")
        result.append(dict(
            id=anchor, title=label, domain=DOMAINS[chapter], basis=p["basis"],
            scope=p["scope"], graph=p["graph"], work=p["work"], n=int(p["ranks"]),
            bytes=int(amount)*SIZES[unit], rate=float(p["rate"]),
            trunk=float(p["trunk"] or p["rate"]), km=float(p["km"] or 0),
            delay=[0, 2, 100, 250, 500][chapter],
            launch=[0, 5, 500, 2000, 5000][chapter],
            efficiency=85, chunks=8, window=8,
        ))
    if rows:
        raise ValueError(f"Unmatched product profiles: {rows}")
    return result


def reader(doc, profiles):
    ids = {p["id"] for p in profiles}
    nav = []
    chapter = -1
    seen = set()
    for block in doc["blocks"]:
        if block["t"] != "Header":
            continue
        level, (anchor, _, _), content = block["c"]
        if not anchor or anchor in seen:
            raise ValueError(f"Check heading id: {anchor}")
        seen.add(anchor)
        label = "".join(n["c"] if n["t"] == "Str" else " " for n in nodes(content)
                        if n["t"] in ("Str", "Space"))
        ref = html.escape(anchor)
        if level == 1:
            if nav:
                nav.append("</details>")
            chapter += 1
            nav.append(f'<details><summary>{chapter:02} &nbsp; {DOMAINS[chapter]}</summary>')
            label = "Chapter opening"
        nav.append(f'<a class="level-{level}" href="#{ref}">{html.escape(label)}</a>')
    nav.append("</details>")
    body = subprocess.check_output([
        "pandoc", "-f", "json", "-t", "html5", "--section-divs",
        "--wrap=none", "--syntax-highlighting=none",
    ], input=json.dumps(doc), text=True)

    def button(match):
        anchor = match[1]
        if anchor not in ids:
            return match[0]
        ids.remove(anchor)
        return (match[0] + f'\n<button class="launch" data-model="{anchor}" '
                'aria-controls="lab">Open model <span aria-hidden="true">↗</span></button>')

    body = re.sub(r'<section id="([^"]+)" class="level3">\s*<h3>.*?</h3>', button, body)
    if ids:
        raise ValueError(f"Unattached models: {ids}")
    return "\n".join(nav), body


def build():
    doc = json.loads(subprocess.check_output(
        ["pandoc", "-f", "gfm", "-t", "json", *CHAPTERS], cwd=ROOT))
    profiles = presets(check(doc))
    nav, text = reader(doc, profiles)
    parts = {
        "nav": nav, "text": text, "count": str(len(profiles)),
        "models": json.dumps(profiles, ensure_ascii=False).replace("<", r"\u003c"),
        "wasm": engine(),
        "css": (LAB / "book.css").read_text(encoding="utf-8"),
        "js": (LAB / "book.js").read_text(encoding="utf-8"),
    }
    template = (LAB / "book.html").read_text(encoding="utf-8")
    output = re.sub(r"@@(\w+)@@", lambda m: parts[m[1]], template)
    (ROOT / "AI-interconnects.html").write_text(output, encoding="utf-8")
    print(f"Published {len(profiles)} runnable models in AI-interconnects.html")


if __name__ == "__main__":
    build()
