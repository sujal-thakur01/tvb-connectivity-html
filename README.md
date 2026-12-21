# TVB Connectivity HTML

See how the regions of a TVB brain connect to each other, in a plain web page. There are two views: a **chord diagram** and an **adjacency matrix**.

![licence](https://img.shields.io/badge/licence-GPL-blue)
![no server](https://img.shields.io/badge/no%20server-client%20only-brightgreen)
![works from file://](https://img.shields.io/badge/works%20from-file%3A%2F%2F-blue)
![light and dark](https://img.shields.io/badge/theme-light%20and%20dark-555)

| Chord view | Matrix view |
| --- | --- |
| ![Chord view](docs/chord.png) | ![Matrix view](docs/matrix.png) |

**Live demo:** [Chord view](https://sujal-thakur01.github.io/tvb-connectivity-html/) and [Matrix view](https://sujal-thakur01.github.io/tvb-connectivity-html/matrix.html)

## Contents

1. [What this is, in one minute](#what-this-is-in-one-minute)
2. [What is new in this version](#what-is-new-in-this-version)
3. [How to read the chord view](#how-to-read-the-chord-view)
4. [How to read the matrix view](#how-to-read-the-matrix-view)
5. [How the two views match](#how-the-two-views-match)
6. [Light mode, dark mode and screen sizes](#light-mode-dark-mode-and-screen-sizes)
7. [What I checked](#what-i-checked)
8. [Quick start](#quick-start)
9. [Data contract](#data-contract)
10. [How the pieces fit together](#how-the-pieces-fit-together)
11. [Build and export](#build-and-export)
12. [Open questions for the TVB team](#open-questions-for-the-tvb-team)
13. [What comes next](#what-comes-next)
14. [Credits and licence](#credits-and-licence)

## What this is, in one minute

A TVB **connectivity** describes a brain as a list of regions plus two tables of numbers:

* **weights**: how strong the connection between two regions is.
* **tract lengths**: how long the fibre between two regions is, in mm.

The data here is the default connectivity that ships with TVB. It has 76 regions: 38 in the right hemisphere (names start with `r`) and 38 in the left (names start with `l`).

This repo shows that data in the browser in two ways:

| | Chord view | Matrix view |
| --- | --- | --- |
| Page | `index.html` | `matrix.html` |
| What you see | Regions on a circle, connections as lines | A 76 by 76 grid, one coloured square per pair of regions |
| Good for | Getting a feel for the overall shape | Reading exact values, spotting patterns and blocks |
| Comes from | The chord widget in [tvb-widgets](https://github.com/the-virtual-brain/tvb-widgets), unchanged | New, written for this repo |

Everything runs in the browser. You don't need Python, Jupyter or any server. You can open the files straight from your disk or host them on GitHub Pages.

## What is new in this version

* **Adjacency matrix view** (`matrix.html`, code in `src/connectivity_matrix.tsx`). It reads the same data in the same format as the chord view.
* **Tabs** at the top switch between Chord and Matrix.
* **Light and dark mode.** The page follows your system or browser setting by itself.
* **Works on every screen size.** Both views shrink to fit the window and the page never scrolls sideways.
* **Clear hover info.** Hovering a square shows the row region (receives), the column region (sends) and the value.
* **Colour themes.** A Colours menu next to the mode buttons switches the matrix between Blue, Turbo and Viridis.
* **Clear direction words.** A row is the region that receives and a column is the region that sends, as in TVB. Selecting a region shows what it receives from (red row) and what it sends to (green column).

The chord code in `src/connectivity.tsx` is still the same file as in tvb-widgets. All the new layout, tabs and dark mode for the chord page are done from outside it, in `index.html` and `style.css`.

The chord keeps its own older wording. It calls a region's row side "outgoing" and its column side "incoming". In the matrix the same row is "receives from" and the same column is "sends to". The numbers are the same, only the words differ.

## How to read the chord view

![Chord view with lA1 selected](docs/chord_region.png)

1. Each dot on the circle is one region.
2. Each line is one connection between two regions.
3. **Click a region name** to select it. Its outgoing lines turn red and its incoming lines turn green. In the picture, `lA1` is selected and shows 12 outgoing and 14 incoming.
4. Use the **Weights** and **Tract Lengths** buttons to switch which numbers are used.
5. In Tract Lengths mode, two sliders appear (**Min tract** and **Max tract**). Only connections with a length between the two values are drawn.
6. **Clear** removes the selection. It doesn't reset the sliders.

![Chord view in Tract Lengths mode with Min at 139 mm and rPFCPOL selected](docs/chord_tracts.png)

Above: Tract Lengths mode with Min at 139 mm. Only the long fibres stay. `rPFCPOL` is selected and shows 4 outgoing and 4 incoming.

## How to read the matrix view

![Matrix view with lA1 selected](docs/matrix_region.png)

### The grid

* Every **row** is a region and every **column** is a region, in the same order.
* The square at **row i, column j** holds the value between region i and region j.
* A **white** square (dark grey in dark mode) means 0, so there's no connection.
* A **coloured** square means there is a connection. The legend under the grid shows which colour means a bigger value.

### The four blocks

A thin line splits the grid into right and left hemispheres, which gives four blocks:

| | Columns: right hemisphere | Columns: left hemisphere |
| --- | --- | --- |
| **Rows: right hemisphere** | right to right (top left) | right to left (top right) |
| **Rows: left hemisphere** | left to right (bottom left) | left to left (bottom right) |

The two blocks on the main diagonal are full of squares, because most connections stay inside one hemisphere. The other two blocks are mostly empty except for a thin diagonal line. Those are the links between a region and the same region on the other side.

### Colours

The colour scale under the grid goes from 0 to the biggest value in the data:

| Mode | Scale | Biggest value |
| --- | --- | --- |
| Weights | 0 to 3.00 | 3.00 |
| Tract Lengths | 0 to 153.49 mm | 153.49 mm |

In every theme a coloured square starts a little way up the scale, not at the very bottom, so a very small value never looks the same as "no connection".

### Colour themes

| Theme | What it is |
| --- | --- |
| Blue | The default, a blue scale |
| Turbo | A rainbow like scale, sampled from matplotlib |
| Viridis | The colours TVB uses in its own heatmaps (tvb-root) |

Pick one from the Colours menu above the grid. The legend under the grid follows the theme. Empty squares stay white in light mode and dark in dark mode in every theme. Each theme is 11 colours blended smoothly, the same idea TVB uses.

![Matrix with the Turbo theme](docs/matrix_turbo.png)

### Hover

![Hovering row lA1, column rA1 in Tract Lengths mode](docs/matrix_hover.png)

Move the mouse over a square. The row and column light up, and a small box shows the row region (receives), the column region (sends) and the value. In the picture: row `lA1`, column `rA1`, tract 73.8 mm.

The same text also shows in the line above the grid. A few special cases:

* `no connection` when the value is 0.
* `outside the slider range` when a tract is hidden by the sliders.
* `self connection, not drawn in the chord view` for squares on the main diagonal (a region to itself). 66 of the 76 regions have one. The matrix shows them, but the chord view doesn't draw them and the counts skip them.

### Select a region

* **Click a square or a region name** to select that region.
* Its **row gets a red frame**. Those are the regions it receives from.
* Its **column gets a green frame**. Those are the regions it sends to.
* The names of the regions it receives from turn red and the names of the regions it sends to turn green. A region in both lists shows red. Everything else fades.
* The line above the grid shows the counts, for example `lA1: receives from 12 (red row), sends to 14 (green column)`.
* The frames have a thin outline so they stay visible on every theme.
* **Clear** removes the selection and keeps the sliders where they are.

### Tract Lengths mode

![Matrix in Tract Lengths mode with Min at 139 mm and rPFCPOL selected](docs/matrix_tracts.png)

Tract Lengths mode works the same way as in the chord view. The Min and Max sliders hide every square outside the range. Above: Min at 139 mm and `rPFCPOL` selected, it receives from 4 and sends to 4. The chord view shows the same counts as 4 outgoing and 4 incoming.

## How the two views match

Both views read the same three fields from the same file. One number shows up in both places:

```mermaid
flowchart LR
  V["weights[i][j]<br/>one number in the data"] --> M["Matrix<br/>square at row i, column j"]
  V --> C["Chord<br/>line from region i to region j"]
```

Example with 3 made up regions. The weights table on the left becomes a matrix of squares, and each nonzero cell becomes one chord line:

| row \ column | R1 | R2 | R3 |
| --- | --- | --- | --- |
| **R1** | 0 | 1.2 | 0 |
| **R2** | 0.5 | 0 | 0.8 |
| **R3** | 0 | 0 | 0 |

* R1 row, R2 column is 1.2: R1 receives from R2. The chord draws a line from R1 to R2.
* R2 row, R1 column is 0.5: R2 receives from R1. The chord draws a line from R2 to R1.
* R2 row, R3 column is 0.8: R2 receives from R3. The chord draws a line from R2 to R3.
* Every other cell is 0, so it gets no line and a white square.

For a region, its **row** holds what it receives and its **column** holds what it sends, in both views. The chord file keeps its older words, "outgoing" for the row side and "incoming" for the column side. So the same counts read `12 outgoing, 14 incoming` in the chord and `receives from 12, sends to 14` in the matrix. That is why the numbers agree even though the words differ. This matches how TVB reads a weights matrix: g_ij is the input from region j into region i.

## Light mode, dark mode and screen sizes

| Light | Dark |
| --- | --- |
| ![Matrix in light mode](docs/matrix.png) | ![Matrix in dark mode](docs/matrix_dark.png) |
| ![Chord in light mode](docs/chord.png) | ![Chord in dark mode](docs/chord_dark.png) |

* **Light and dark:** the page reads your system setting (`prefers-color-scheme`) and switches by itself, even while the page is open. There's no button to switch for now.
* **Dark matrix:** same colour rule, but empty squares are a dark panel colour. In the Blue theme bigger values are brighter blue.
* **Dark chord:** the chord file isn't touched. The page inverts its colours from outside with a CSS filter.
* **Screen sizes:** on wide screens the views show at full size. On smaller screens they shrink to fit the width, and hover and click still hit the right square. On a phone every second region name is shown and a note says to pinch to zoom.

<img src="docs/matrix_phone.png" alt="Matrix view on a 390 px wide phone screen" width="260">

## What I checked

All values were compared with `data/connectivity.json`, the file both views read. I did **not** compare the matrix with the tvb-widgets notebook. The older chord only demo was compared with the notebook and matched (same 76 regions, `lA1` 12 and 14, same edges dropped by the sliders).

The chord says out and in for the row and column. The matrix says receives from and sends to. Row count = out = receives from. Column count = in = sends to.

| Check | Chord | Matrix | Data file |
| --- | --- | --- | --- |
| Number of regions | 76 | 76 | 76 |
| `lA1` selected, Weights | 12 out, 14 in | receives 12, sends 14 | row 12, column 14 |
| `lA1` selected, Tract Lengths, default sliders | 73 out, 73 in | receives 73, sends 73 | row 73, column 73 |
| `lA1`, Min 69 mm | 30 out, 30 in | receives 30, sends 30 | row 30, column 30 |
| `rPFCPOL`, Min 139 mm | 4 out, 4 in | receives 4, sends 4 | row 4, column 4 |
| `rPFCCL`, Min 139 mm | 3 out, 3 in | receives 3, sends 3 | row 3, column 3 |
| Hover `lA1` / `rA1`, Tract Lengths | | 73.8 mm | 73.80 mm |
| Hover `rCCA` / `lCCA`, Tract Lengths | | 4.9 mm | matches |
| Hover `rA1` / `rTCS`, Weights | | 3.00 | 3.00 |

Other checks:

* Clear removes only the selection. The sliders stay where they were, in both views.
* Switching between Weights and Tract Lengths clears the selection and keeps the sliders.
* Window widths 1440, 1280, 1024, 768 and 390 px: no sideways scrolling. Hover still reads 73.8 mm for `lA1` / `rA1` when the grid is shrunk.
* Region names on the matrix don't overlap at 1440, 1280 or 1024 px.
* Light and dark mode on both pages.
* No errors in the browser console. Sharp at 200 percent zoom.
* Works from `file://` and from GitHub Pages.
* Blue looks exactly the same as before the themes were added.
* Blue, Turbo and Viridis all draw in light and dark mode, and the legend follows the theme.
* The red and green frames stay visible on all three themes.

## Quick start

1. Open `index.html` (chord) or `matrix.html` (matrix) in a browser. Or host this folder on GitHub Pages.
2. To use a view in your own page, load `data/connectivity.data.js` and `dist/connectivity.js`.
3. Call `TVBConnectivity.mount` for the chord or `TVBConnectivity.mountMatrix` for the matrix:

```html
<div id="chord"></div>
<div id="matrix"></div>
<script src="data/connectivity.data.js"></script>
<script src="dist/connectivity.js"></script>
<script>
  const data = { connectivity: window.TVB_CONNECTIVITY };
  const unmountChord = TVBConnectivity.mount(document.getElementById("chord"), data);
  const unmountMatrix = TVBConnectivity.mountMatrix(document.getElementById("matrix"), data);
</script>
```

Both functions create a React root on the element, draw the view, and give back a function that removes it again.

## Data contract

Both views read the same 3 fields:

| Field | Shape | Meaning |
| --- | --- | --- |
| `region_labels` | `n` | Array of region names |
| `weights` | `n x n` | Matrix of connection weights |
| `tract_lengths` | `n x n` | Matrix of tract lengths in mm |

Zero means no edge. Example with 3 regions:

```json
{
  "region_labels": ["R1", "R2", "R3"],
  "weights": [
    [0, 1.2, 0],
    [0.5, 0, 0.8],
    [0, 0, 0]
  ],
  "tract_lengths": [
    [0, 42.0, 0],
    [42.0, 0, 95.5],
    [0, 0, 0]
  ]
}
```

To use your own data, replace `data/connectivity.data.js` with your own `window.TVB_CONNECTIVITY` object, or pass `{ connectivity: yourData }` to `mount` or `mountMatrix`.

## How the pieces fit together

```mermaid
flowchart LR
  T["TVB default connectivity<br/>76 regions"] -->|scripts/export_data.py| J["data/connectivity.json<br/>data/connectivity.data.js"]
  C["src/connectivity.tsx<br/>chord, from tvb-widgets"] --> E["esbuild"]
  X["src/connectivity_matrix.tsx<br/>matrix, new"] --> E
  I["src/index.jsx<br/>mount and mountMatrix"] --> E
  E --> D["dist/connectivity.js<br/>one file, global TVBConnectivity"]
  J --> P1["index.html<br/>Chord tab"]
  D --> P1
  J --> P2["matrix.html<br/>Matrix tab"]
  D --> P2
  S["style.css<br/>header, tabs, light and dark"] --> P1
  S --> P2
```

### Project layout

```text
.
├── index.html                 chord page
├── matrix.html                matrix page
├── style.css                  page header, tabs, light and dark colours, sizing
├── package.json
├── data/
│   ├── connectivity.json      the data
│   └── connectivity.data.js   the same data as window.TVB_CONNECTIVITY
├── dist/
│   └── connectivity.js        built bundle used by both pages
├── docs/                      screenshots used in this README
├── scripts/
│   └── export_data.py         exports the data from TVB
└── src/
    ├── connectivity.tsx       chord view, from tvb-widgets
    ├── connectivity_matrix.tsx  matrix view
    └── index.jsx              mount and mountMatrix
```

### Size

* `dist/connectivity.js`: about 182 kB minified (esbuild reports 181.5kb).
* A whole page loads about 280 kB in 4 local files (HTML, CSS, data, bundle). Nothing comes from a CDN.

## Build and export

Install the packages once:

```sh
npm install
```

Build `dist/connectivity.js`:

```sh
npx esbuild src/index.jsx --bundle --minify --format=iife --global-name=TVBConnectivity --define:process.env.NODE_ENV='"production"' --outfile=dist/connectivity.js
```

Export the default connectivity from TVB into `data/connectivity.json` and `data/connectivity.data.js`. Run it from the repo root. It needs the TVB library, which comes with `tvb-widgets`:

```sh
python scripts/export_data.py
```

## Open questions for the TVB team

1. **Chord wording.** The matrix now follows TVB: a row is the region that receives and a column is the region that sends. The chord in `src/connectivity.tsx` is still the tvb-widgets file and calls the row side "outgoing" and the column side "incoming". Should that wording change in tvb-widgets too? I have not touched that file.
2. **Colours.** The matrix has three themes now: Blue, Turbo and Viridis, with Blue as the default. Which one should be the default, and should the list match the colour schemes in the TVB web interface?
3. **Build step.** tvb-widgets would need a JavaScript build step (`package.json` and esbuild) for these views. Is that okay inside the repo?

## What comes next

* Package the chord and the matrix as reusable HTML widgets inside tvb-widgets, as discussed with the TVB team.
* A 3D view of the connectivity that uses the region positions and draws the edges.
* Answers to the questions above, then changes based on them.

## Notes on trajecturtle

Short notes on how trajecturtle builds and exports, and how its models compare with TVB: [TRAJECTURTLE_NOTES.md](TRAJECTURTLE_NOTES.md)

## Credits and licence

The chord component in `src/connectivity.tsx` comes from [tvb-widgets](https://github.com/the-virtual-brain/tvb-widgets), (c) 2022 to 2026 TVB Widgets Team. Only the two import lines were changed.

The matrix component in `src/connectivity_matrix.tsx` and the page shell were written for this repo. They use the same data format as the chord.

This repo uses the same licence as tvb-widgets, the GNU General Public License. See [`LICENSE`](LICENSE).
