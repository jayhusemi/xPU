# C++ Fieldnotes

Open `index.html` in a current desktop browser with JavaScript and WebAssembly enabled. The HTML is the entire book: copy just that file to read and run it offline. The embedded Clang compiler accounts for most of its 40 MB. No login, server, or native C++ installation is required.

- Choose **CtCI 189** for the 17 chapters of *Cracking the Coding Interview* (6th edition) in source order, or **Classics 36** for the original topic-based track. Search both by title or enter a number such as `4.10`.
- Open a chapter’s concepts section, then **Try this example** to edit a C++ program. Java, SQL and multithreaded examples are read-only.
- In a problem, implement the given function. Select **C++17** under the editor to see the included headers and node definitions. **Run tests** (`Cmd`/`Ctrl` + `Enter`) compares the output with the listed cases. **Solution** is read-only and does not award progress.
- For a discussion, write your own answer and compare it with **Worked answer** and **Self-check**. Select **Mark reviewed** to count it toward completion. These answers are self-assessed, not automatically graded.
- **Playground** accepts a whole C++17 program and standard input. Each run has a 30-second limit including compilation. The target is wasm32-WASI, not the host OS.
- Use `Cmd`/`Ctrl` + `K` to search. Drafts, completion, bookmarks and theme are stored in browser local storage where available. Local-file storage varies by browser and path; copy important drafts before moving the file or clearing browser data.

## Sources and scope

The main track covers all 189 numbered questions in Gayle Laakmann McDowell’s *Cracking the Coding Interview*, 6th ed. (2015). It contains 134 runnable C++ adaptations with 630 cases and 55 guided discussions. Source links use physical page numbers in the supplied 712-page PDF, not printed page numbers. Keep the original `Cracking-the-Coding-Interview-6th-Edition-189-Programming-Questions-and-Solutions.pdf` beside `index.html` for those links. The PDF is not embedded or needed to use the book.

The separate Classics track has 12 chapters, 36 problems and 163 cases. It draws from [Grind 169](https://www.techinterviewhandbook.org/grind75?weeks=26&hours=40), the [Tech Interview Handbook practice list](https://www.techinterviewhandbook.org/best-practice-questions/), and CtCI §2.2 and §5.6. Its original question URLs, drafts and progress keys are unchanged.

Some exercises adapt the original interface for deterministic checking. For example, the median exercise returns a prefix history and N-Queens returns a count. The tests check sample outputs, not time complexity, object identity, or correctness for all inputs.

## Rebuild or extend

Use Node.js 26 and `npm ci`. Edit `study/chapters.js` for chapter lessons and page mappings, the question modules in `study/` for the CtCI exercises, `book.js` for Classics, `runner.js` for C++ fixtures and example programs, `reader.js` / `editor.js` / `figures.js` / `style.css` for the reader, or `compiler.js` for the worker. Delimit code in discussion answers with `~~~` on separate lines. `npm run build` regenerates `index.html` with fonts, runtime assets and third-party notices. Do not edit the generated HTML by hand.

`npm test` rebuilds the file, checks question numbering, executes all 170 reference functions and the runnable chapter examples with the bundled compiler, checks failure feedback and standard input, and exercises the packaged reader in jsdom with a Node worker. This is not a visual browser test. To check a single module during editing, use e.g. `node study/check.js linear`.
