# How Quantum Computers Work

Open `Book/Quantum.html` in Safari, Chrome or Firefox with JavaScript enabled. No server, account or installation is needed. The illustrations, videos and models are embedded. External readings require an internet connection. For printing use `Book/Quantum.pdf`. `Quantum-Book.zip` contains both complete editions.

Suggested sequence: Foundations → Build a two-qubit experiment → Illustrated labs → Technology comparison → Compare two products. For a class, see the teaching plan on PDF page 40. Product comparisons begin on page 46.

The 16 December 2026 edition is a selected, source-linked survey, not a live inventory or a procurement recommendation. The catalog includes research teams and historical projects. A product’s exercise is specific to the profile; diagrams, captioned movies and parameter models are shared at the technology level. They are not device emulators.

## Rebuilding on macOS

The publishing scripts use Arial and Georgia in `/System/Library/Fonts/Supplemental`. Run from this directory. `art.py` is necessary only when changing illustrations or film captions.

```sh
python3 -m venv .venv
.venv/bin/pip install pillow imageio-ffmpeg reportlab pymupdf
npm install --no-save --no-package-lock jsdom
.venv/bin/python art.py
.venv/bin/python publish.py
.venv/bin/python check.py
node check.js
```

`guide.py` and `lessons.py` hold the manuscript. `catalog/` holds the product profiles and citations. `models.js` implements the numerical examples. `reader.js` and `book.html` form the offline reader. `media/` contains the individual MP4 and PNG files. `publish.py` outputs both editions and the ZIP.

The checks exercise the numerical models and reader DOM, verify PDF destinations and embedded source URLs, decode every MP4 and check the archive. They do not re-fetch websites, benchmark hardware or validate playback in every browser.
