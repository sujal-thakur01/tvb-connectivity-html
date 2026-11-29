# trajecturtle notes

Short notes from reading and running [trajecturtle](https://github.com/maedoc/trajecturtle) (package `tvb_phaseplane` 0.1.0). Lia pointed to it as a starting point for the PhasePlane widget, so I looked at how it builds, how it exports, and how close its models sit to TVB.

Checked against `main` at commit `7544af7` on 29 Nov 2026, by reading the files and running the code. The test suite on my Mac (run on 25 Nov): 165 passed, 6 skipped.

## Build and export

1. **Build.** `scripts/build_frontend.py` joins 18 modules from `src/tvb_phaseplane/frontend/` into `static/widget.js`, and 5 more into `static/auto2000-worker.js`. There is no npm step, no bundler and no imports inside the bundle. So the notebook, a page opened from disk and an offline export all run the same code.
2. **Freshness.** `build_frontend.py --check` runs in CI and fails if the committed bundle is out of date. `package.json` is only there for the jsdom and Playwright tests. Nothing ships through npm.
3. **Export.** `to_standalone_html` in `widget.py` inlines the CSS, `widget.js`, the traits as JSON and a small `mockModel` that stands in for the anywidget model. Then it calls the same `render({ model, el })` the notebook uses. The file is 932 KB by default and 2.2 MB with `include_auto=True`. It opens from `file://` with no network. I checked that in Chrome only.
4. **Bifurcation.** AUTO2000 runs as WASM inside a Web Worker. `static/auto2000_core.wasm` is a prebuilt binary. Its C source is not in the repo.

## Models compared with TVB

How I checked: build each TVB model with the mapped parameters, call `dfun` at 500 random states inside the default plot window with zero coupling, and compare with `tvb_phaseplane.models.<Model>().f`. I report the largest value of |a − b| / (1 + |b|). The TVB side was tvb-library 2.10.0 from PyPI.

5. **Written twice.** Each model exists as Python `f` in `models.py` and as JS `f` in `frontend/models-core.js`. I compared all four. Same equations, same defaults.
6. **WilsonCowan** equals TVB `WilsonCowan` with tau 1, r 0, k 1, c 1, alpha 1, theta 0 and `shift_sigmoid` False. Largest difference: 2e-16. The defaults are different though (TVB uses c_ee 12, c_ei 4, c_ie 13, c_ii 11, tau 10 and the shifted sigmoid), so out of the box it does not look like TVB's phase plane.
7. **MPR** equals TVB `MontbrioPazoRoxin` with tau 1 and no coupling, same defaults (Delta 1, J 15, eta −5). Largest difference: 4e-15. trajecturtle drops tau, cr and cv.
8. **FitzHugh Nagumo** has no class of its own in TVB. It is a parameter point of `Generic2dOscillator`: f 1/3, e 0, g 1, alpha −1, gamma 1, c 0, b 1, beta = b, a = a, d = sqrt(eps), tau = 1/sqrt(eps). Largest difference: 7e-16. Careful: `a` and `b` mean different things in the two models.
9. **Hindmarsh Rose** (3D single neuron) has no TVB match. TVB only has `ReducedSetHindmarshRose`, a 6 variable population model, and the Epileptor family, which comes from Hindmarsh Rose but has different equations.

## The gap

10. TVB's `ModelsEnum` lists 28 models. trajecturtle covers 2 exactly and 1 as a special case. It does not ship `Generic2dOscillator`, which is the model the tvb-widgets PhasePlane uses by default. 25 TVB model classes already carry their equations as strings in `state_variable_dfuns`. That could be one source for generating the JS through `sympy_js.py`, but the strings are not always complete (the WilsonCowan comment says its strings only cover the `shift_sigmoid` True branch).

## Licence

`pyproject.toml` says MIT, but there is no LICENSE file on `main` at `7544af7`.
