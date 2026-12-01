# TVB Connectivity HTML

The TVB Connectivity chord diagram from `tvb-widgets` in a plain HTML page.

![licence](https://img.shields.io/badge/licence-GPL-blue)
![no server](https://img.shields.io/badge/no%20server-client%20only-brightgreen)
![works from file://](https://img.shields.io/badge/works%20from-file%3A%2F%2F-blue)

![TVB Connectivity chord diagram](docs/hero.png)

## What this is

This is the TVB Connectivity chord diagram from `tvb-widgets`, packaged as a plain HTML page. Everything runs on the client side in the browser with no Python and no Jupyter server. You can open it directly from disk or host it on GitHub Pages, which makes it easy to embed in docs and papers.

## What you can do

![Region lA1 selected showing 12 outgoing red and 14 incoming green connections](docs/region.png)

Click a region to see its outgoing connections in red and incoming connections in green. Here `lA1` is selected, showing 12 outgoing and 14 incoming lines.

![Tract Lengths mode with Min slider around 139 mm](docs/tract.png)

Switch to Tract Lengths mode and drag the Min and Max sliders to filter edges by length. With Min around 139 mm, only the long tracts remain, and Clear removes the selection.

## Live demo

[Open the live demo](https://sujal-thakur01.github.io/tvb-connectivity-html/)

## Quick start

1. Open `index.html` in a browser, or host this folder on GitHub Pages.
2. To embed the diagram in another page, load `data/connectivity.data.js` and `dist/connectivity.js`.
3. Call `TVBConnectivity.mount(el, props)` with your container element and connectivity data, as in `index.html` and `src/index.jsx`:

```html
<div id="root"></div>
<script src="data/connectivity.data.js"></script>
<script src="dist/connectivity.js"></script>
<script>
  const unmount = TVBConnectivity.mount(document.getElementById("root"), {
    connectivity: window.TVB_CONNECTIVITY,
  });
</script>
```

`mount(el, props)` creates a React root on `el`, renders `<Connectivity {...props} />`, and returns a function to unmount it.

## Data contract

The component reads 3 fields:

| Field | Shape | Meaning |
| --- | --- | --- |
| `region_labels` | `n` | Array of region names |
| `weights` | `n x n` | Matrix of connection weights |
| `tract_lengths` | `n x n` | Matrix of tract lengths |

Zero means no edge. The chord diagram draws a nonzero cell at row i, column j as a line from region i to region j. TVB's simulator describes the same cell as the connection from j to i, so the arrow direction is still an open question.

Here is a small example with 3 regions:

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

To use your own data, replace `data/connectivity.data.js` with your own `window.TVB_CONNECTIVITY` object, or pass `{ connectivity: yourData }` to `TVBConnectivity.mount`.

## Size

The minified bundle `dist/connectivity.js` is 171 kB. The whole page loads 263 kB over 3 local requests, with nothing fetched from a CDN.

## Checked against the notebook

I compared the HTML page side by side with the `tvb-widgets` notebook. Both show the same 76 regions, the same lines for `lA1` (12 outgoing and 14 incoming), and the same edges dropped when moving the tract length sliders. Clicking Clear removes the selected region in both.

## Project layout

```text
.
├── index.html
├── package.json
├── data/
│   ├── connectivity.data.js
│   └── connectivity.json
├── dist/
│   └── connectivity.js
├── docs/
│   ├── hero.png
│   ├── region.png
│   └── tract.png
├── scripts/
│   └── export_data.py
└── src/
    ├── connectivity.tsx
    └── index.jsx
```

## Build and export

Build `dist/connectivity.js`:

```sh
npx esbuild src/index.jsx --bundle --minify --format=iife --global-name=TVBConnectivity --define:process.env.NODE_ENV='"production"' --outfile=dist/connectivity.js
```

Export the default connectivity data from `tvb-widgets` into `data/connectivity.json` and `data/connectivity.data.js`. Run it from the repo root. It needs `tvb-widgets` installed:

```sh
python scripts/export_data.py
```

## Notes on trajecturtle

Short notes on how trajecturtle builds and exports, and how its models compare with TVB: [TRAJECTURTLE_NOTES.md](TRAJECTURTLE_NOTES.md)

## Credits and licence

The chord diagram component in `src/connectivity.tsx` comes from [tvb-widgets](https://github.com/the-virtual-brain/tvb-widgets), (c) 2022 to 2026 TVB Widgets Team. Only the two import lines were changed.

This repo uses the same licence as tvb-widgets, the GNU General Public License. See [`LICENSE`](LICENSE).


