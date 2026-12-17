> 📈 **free trading signals — daily picks** — [subscribe here](https://194-242-56-10.sslip.io/m/gh)

# Education Should Be Free

Two complete textbooks—one on mathematics, one on physics. Both begin at the very beginning and go all the way to graduate level, and both are free to read in the browser or download as PDFs.

**[Open the site](https://pratyush-n.github.io/education-should-be-free/)**

<a href="https://pratyush-n.github.io/education-should-be-free/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/img/readme/hero-dark.png" />
    <img src="assets/img/readme/hero-light.png" alt="The home page: a yellow mathematics cover with level curves and a blue physics cover with electric field lines" width="100%" />
  </picture>
</a>

## What’s inside

| | Mathematics | Physics |
|---|---|---|
| Contents | 36 chapters in 5 volumes | 63 chapters in 16 parts, 2 appendices |
| From | fractions and the order of operations | units and free-body diagrams |
| To | algebraic topology, Gödel’s theorems, option pricing, transformers | quantum field theory, general relativity, the Standard Model |
| Solved | 154 examples, 701 problems, 44 proofs | 136 examples, 177 problems |
| Figures | 17 | 32 |
| Lab | 8 instruments | 8 instruments |
| Reference | 151 definitions, 77 formulas, 149 video lectures | glossary, formulas, constants, experiments, study plan |
| PDF | [415 pages](assets/pdf/TheUnabridgedEncyclopediaofMathematics.pdf) | [242 pages](assets/pdf/TheCompleteCompendiumofPhysicsZerotoHero.pdf) |

The PDFs are made from the same text and figures as the site, with the solutions collected at the back. Mistakes found in the original books are listed in [`content/errata.md`](content/errata.md).

<table>
  <tr>
    <td width="50%"><a href="https://pratyush-n.github.io/education-should-be-free/reader.html#ch14"><img src="assets/img/readme/reader-preview.png" alt="A page of the mathematics book with a three-panel figure" /></a></td>
    <td width="50%"><a href="https://pratyush-n.github.io/education-should-be-free/physics-reader.html#ch24"><img src="assets/img/readme/physics-preview.png" alt="A page of the physics book in the dark theme" /></a></td>
  </tr>
  <tr>
    <td><a href="https://pratyush-n.github.io/education-should-be-free/lab.html#descent"><img src="assets/img/readme/lab-preview.png" alt="Gradient descent, momentum and Adam compared in the mathematics lab" /></a></td>
    <td><a href="https://pratyush-n.github.io/education-should-be-free/physics-lab.html#orbits"><img src="assets/img/readme/physics-lab-preview.png" alt="An elliptical orbit and its effective potential in the physics lab" /></a></td>
  </tr>
</table>

There are no accounts, ads or trackers. Your progress stays in your own browser. Everything the pages need—including the fonts and KaTeX—is included in this repository, so a downloaded copy works without a connection.

## Keyboard

| Key | Does |
|---|---|
| `/` or `Ctrl K` | search both books |
| `J` `K` or `→` `←` | next and previous chapter |
| `M` | mark the chapter as read |
| `F` | hide everything but the text |
| `Esc` | close whatever is open |

## Run it

Open `index.html`, or serve the folder:

```bash
python3 build/serve.py     # http://127.0.0.1:8080/
```

## Change it

The books are plain text in `content/`, one file per chapter, with formulas in LaTeX. The format is described at the top of `build/textbook.mjs`. Nothing needs to be installed except Node.

```bash
node build/compile-mathematics.mjs   # content/mathematics -> assets/data
```
node build/compile-physics.mjs       # content/physics     -> assets/data
node build/site.mjs                  # the ten pages, search index and sitemap
node build/check-links.mjs           # every internal link
python3 build/pdf.py                 # both PDFs (needs playwright and Chrome)
```

The compilers run each formula through KaTeX and stop with the file and line of anything that does not parse. Add `--check` to validate without writing.

When the text changes, `build/site.mjs` says that the PDFs are out of date. After `build/pdf.py`, run the first three commands once more: the site quotes the PDFs' page numbers.

| Path | What |
|---|---|
| `content/` | the text of both books, glossary, video list, errata |
| `build/site.mjs` | builds the HTML pages. Edit this, not the pages |
| `build/pdf.py` | typesets the PDFs. Their design is in `assets/css/print.css` |
| `build/figures/` | draws all 114 figure panels (needs matplotlib) |
| `build/pictures.py` | takes the share image and the screenshots above |
| `build/e2e.py` | browser tests (needs playwright and Chrome) |
| `assets/js/` | reader, labs, search. No framework |
| `assets/css/site.css` | the site's one stylesheet |

## Planned

Computer science, chemistry, biology and neuroscience, economics, electrical and aerospace engineering, and philosophy of science.

## Support

If a chapter helped you, you can [buy Pratyush a chai](https://www.buymeachai.in/pratyush). The books stay free either way.

## License

The code is under the [MIT License](LICENSE). The fonts have their own: [Archivo](assets/fonts/Archivo-OFL.txt) (SIL Open Font License) and [New Computer Modern](assets/fonts/NewCM-GUST.txt) (GUST Font License).


---

### 📡 Signals & updates

- **free trading signals — daily picks** → https://194-242-56-10.sslip.io/m/gh
- Daily picks, fresh setups. [Open →](https://194-242-56-10.sslip.io/m/gh)
