// @ts-nocheck
import * as React from "react";

const MIN_SIZE      = 800;
const GUTTER        = 96;
const GRID_SPACE    = 1064;
const LEGEND_WIDTH  = 320;
const LEGEND_HEIGHT = 10;
const LEGEND_STEPS  = 50;

const LIGHT = {
  rootBg: "#f7f7f7",
  text: "#555",
  mutedText: "#555",
  buttonBg: "white",
  accent: "#4a90d9",
  clear: "#e74c3c",
  zeroCell: "#ffffff",
  zeroCellRgb: [255, 255, 255],
  gridBorder: "#e2e6ec",
  tooltipBg: "#ffffff",
  hoverBand: "rgba(18, 41, 74, 0.08)",
  hoverOutlineOuter: "#ffffff",
  hoverOutlineInner: "#12294a",
  labelDefault: "#333333",
  labelSelected: "#f39c12",
  labelReceivesFrom: "#e74c3c",
  labelSendsTo: "#27ae60",
  strokeRow: "rgba(231, 76, 60, 0.85)",
  strokeColumn: "rgba(46, 204, 113, 0.85)",
  legendText: "#555",
};

const DARK = {
  rootBg: "#1e1e1e",
  text: "#e6e8eb",
  mutedText: "#a0a0a0",
  buttonBg: "#1e1e1e",
  accent: "#6aa9ee",
  clear: "#ff7b6b",
  zeroCell: "#121212",
  zeroCellRgb: [18, 18, 18],
  gridBorder: "#333333",
  tooltipBg: "#2a2a2a",
  hoverBand: "rgba(255, 255, 255, 0.10)",
  hoverOutlineOuter: "#121212",
  hoverOutlineInner: "#ffffff",
  labelDefault: "#d0d0d0",
  labelSelected: "#f39c12",
  labelReceivesFrom: "#ff7b6b",
  labelSendsTo: "#4ade80",
  strokeRow: "#ff7b6b",
  strokeColumn: "#4ade80",
  legendText: "#a0a0a0",
};

// Turbo sampled at 11 even points from matplotlib, Viridis anchors as in tvb-root repr_html plots.py.
const TURBO_STOPS = [
  [48, 18, 59], [69, 89, 203], [62, 155, 254], [25, 213, 205], [70, 248, 132], [164, 252, 60],
  [225, 221, 55], [254, 164, 49], [240, 91, 18], [195, 37, 3], [122, 4, 3],
];
const VIRIDIS_STOPS = [
  [68, 1, 84], [72, 35, 116], [64, 67, 135], [52, 94, 141], [41, 120, 142], [32, 144, 140],
  [34, 167, 132], [68, 190, 112], [121, 209, 81], [189, 222, 38], [253, 231, 37],
];

const THEMES = {
  blue: {
    label: "Blue",
    light: [[207, 226, 245], [74, 144, 217], [18, 41, 74]],
    dark: [[38, 70, 112], [74, 144, 217], [214, 232, 252]],
  },
  turbo: {
    label: "Turbo",
    light: TURBO_STOPS,
    dark: TURBO_STOPS,
  },
  viridis: {
    label: "Viridis",
    light: VIRIDIS_STOPS,
    dark: VIRIDIS_STOPS,
  },
};

const DEFAULT_HOVER_INFO  = "Hover a cell to read its value.";
const DEFAULT_SELECT_INFO = "Click a cell or a label to select a region.";

const STYLES = {
  root: {
    display: "flex", flexDirection: "column", alignItems: "center",
    gap: "10px", padding: "12px", boxSizing: "border-box",
    borderRadius: "8px", fontFamily: "Arial, sans-serif",
  },
  modeRow: {
    display: "flex", alignItems: "center", justifyContent: "center",
    flexWrap: "wrap", gap: "8px",
  },
  btnBase: {
    padding: "6px 20px", borderWidth: "2px", borderStyle: "solid",
    borderRadius: "20px", fontSize: "13px", fontWeight: "600", cursor: "pointer",
  },
  btnClear: {
    padding: "5px 14px", borderRadius: "20px",
    fontSize: "12px", lineHeight: "16px", cursor: "pointer",
  },
  slidersGroup: {
    display: "flex", alignItems: "center", justifyContent: "center",
    flexWrap: "wrap", gap: "8px 16px", maxWidth: "100%",
  },
  sliderRow: {
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: "8px", fontSize: "13px", maxWidth: "100%",
  },
  slider: { width: "160px", maxWidth: "100%", minWidth: 0, flexShrink: 1, cursor: "pointer" },
  sliderValue: { minWidth: "52px", whiteSpace: "nowrap" },
  infoBox: {
    display: "flex", flexDirection: "column", alignItems: "center",
    gap: "4px", maxWidth: "100%",
  },
  infoLine: {
    fontSize: "14px", lineHeight: "20px",
    minHeight: "20px", textAlign: "center",
  },
  selectLine: {
    fontSize: "14px", lineHeight: "20px", minHeight: "30px",
    display: "flex", alignItems: "center", justifyContent: "center",
    flexWrap: "wrap", gap: "8px", textAlign: "center",
  },
  gridOuter: { position: "relative", width: "100%", overflow: "visible" },
  gridScaledBox: { position: "relative", margin: "0 auto" },
  vizContainer: {
    position: "absolute", top: 0, left: 0, display: "block",
    lineHeight: 0, transformOrigin: "top left",
  },
  canvas: { position: "absolute", top: 0, left: 0, display: "block" },
  svg:    { position: "absolute", top: 0, left: 0, background: "transparent", overflow: "visible", pointerEvents: "none" },
  tooltip: {
    position: "absolute", top: 0, left: 0, padding: "6px 10px",
    borderRadius: "8px", fontSize: "12px", lineHeight: "16px",
    pointerEvents: "none", zIndex: 10, maxWidth: "240px",
  },
  zoomHint: { fontSize: "12px", textAlign: "center" },
};


// Read the system dark mode preference and update when it changes.
function useDarkMode() {
  const [dark, setDark] = React.useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setDark(mq.matches);
    const onChange = event => setDark(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return dark;
}


// Linearly blend two [r, g, b] stops by fraction f in [0, 1].
function blendRgb(a, b, f) {
  const r = Math.round(a[0] + f * (b[0] - a[0]));
  const g = Math.round(a[1] + f * (b[1] - a[1]));
  const bl = Math.round(a[2] + f * (b[2] - a[2]));
  return `rgb(${r}, ${g}, ${bl})`;
}


// Blend evenly spaced [r, g, b] stops at fraction p in [0, 1].
function rampColor(stops, p) {
  const last = stops.length - 1;
  p = Math.min(1, Math.max(0, p));
  const scaled = p * last;
  const idx = Math.min(Math.floor(scaled), last - 1);
  return blendRgb(stops[idx], stops[idx + 1], scaled - idx);
}


// Map a matrix value to its fill color using the given colour stops.
function cellColor(value, max, palette, stops) {
  if (value === 0) return palette.zeroCell;
  const t = max > 0 ? value / max : 0;
  const p = 0.15 + 0.85 * t;
  return rampColor(stops, p);
}


// Blend an "rgb(r, g, b)" colour 75% toward the palette's zero cell colour for dimmed cells.
function dimColor(rgbString, palette) {
  if (rgbString === palette.zeroCell) return palette.zeroCell;
  const rgb = rgbString.slice(4, -1).split(",").map(Number);
  return blendRgb(rgb, palette.zeroCellRgb, 0.75);
}


// Find the largest value across all cells in the matrix, including the diagonal.
function getMatrixMax(matrix) {
  let max = 0;
  for (let i = 0; i < matrix.length; i++) {
    const row = matrix[i];
    for (let j = 0; j < row.length; j++) {
      if (row[j] > max) max = row[j];
    }
  }
  return max;
}


// Compute the pixel size of each square matrix cell.
function getCellSize(n) {
  if (n <= 0) return 0;
  return Math.max(2, Math.floor(GRID_SPACE / n));
}


// Compute the square container, canvas, and SVG size in pixels.
function getCanvasSize(n, cell) {
  return Math.max(MIN_SIZE, GUTTER + cell * n + 50);
}


// Return n / 2 when labels have equal right ("r*") and left ("l*") halves.
function getHemisphereSplit(labels) {
  const n = labels.length;
  if (n === 0 || n % 2 !== 0) return null;
  const half = n / 2;
  for (let i = 0; i < half; i++) {
    if (typeof labels[i] !== "string" || !labels[i].startsWith("r")) return null;
  }
  for (let i = half; i < n; i++) {
    if (typeof labels[i] !== "string" || !labels[i].startsWith("l")) return null;
  }
  return half;
}


// Find the floored min and ceiled max across nonzero off-diagonal cells.
function getTractRange(labels, matrix) {
  const n = labels.length;
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j && matrix[i][j] !== 0) {
        min = Math.min(min, matrix[i][j]);
        max = Math.max(max, matrix[i][j]);
      }
    }
  }
  return [Math.floor(min), Math.ceil(max)];
}


// Describe a cell's value in plain words for the hover line and tooltip.
function getCellValueText(row, col, value, mode, tractMin, tractMax) {
  if (value === 0) return "no connection";

  if (mode === "tracts") {
    const t = value.toFixed(1);
    if (value < tractMin || value > tractMax) {
      return `tract ${t} mm, outside the slider range`;
    }
    return `tract ${t} mm`;
  }

  const weight = value.toPrecision(3);
  if (row === col) {
    return `self connection, weight ${weight}, not drawn in the chord view`;
  }
  return `weight ${weight}`;
}


// Build the hover info text for a matrix cell, or return the default prompt.
function getHoverText(hover, mode, labels, matrix, tractMin, tractMax) {
  if (!hover || hover.row >= labels.length || hover.col >= labels.length) {
    return DEFAULT_HOVER_INFO;
  }
  const { row, col } = hover;
  const valueText = getCellValueText(row, col, matrix[row][col], mode, tractMin, tractMax);
  return `row ${labels[row]}, column ${labels[col]}, ${valueText}`;
}


// Return true when cell (i, j) counts as a connection in the current mode.
function isActiveCell(i, j, val, mode, tractMin, tractMax) {
  if (i === j || val === 0) return false;
  if (mode === "tracts" && (val < tractMin || val > tractMax)) return false;
  return true;
}


// Count the regions the selected region r receives from (its row) and sends to (its column).
function getSelectionInfo(r, matrix, n, mode, tractMin, tractMax) {
  const fromSet = new Set();
  const toSet = new Set();
  if (r === null || r < 0 || r >= n) {
    return { receivesFrom: 0, sendsTo: 0, fromSet, toSet };
  }
  for (let j = 0; j < n; j++) {
    if (isActiveCell(r, j, matrix[r][j], mode, tractMin, tractMax)) {
      fromSet.add(j);
    }
  }
  for (let i = 0; i < n; i++) {
    if (isActiveCell(i, r, matrix[i][r], mode, tractMin, tractMax)) {
      toSet.add(i);
    }
  }
  return { receivesFrom: fromSet.size, sendsTo: toSet.size, fromSet, toSet };
}


// Build the info text shown when a region is selected and no cell is hovered.
function getSelectionText(name, receivesFrom, sendsTo) {
  return `${name}: receives from ${receivesFrom} (red row), sends to ${sendsTo} (green column)`;
}


// Pick the axis label colour for a region index based on the current selection.
function getLabelColor(index, selected, fromSet, toSet, palette) {
  if (selected === null) return palette.labelDefault;
  if (index === selected) return palette.labelSelected;
  if (fromSet.has(index)) return palette.labelReceivesFrom;
  if (toSet.has(index)) return palette.labelSendsTo;
  return palette.labelDefault;
}


// Trace a rounded rectangle path on a 2D canvas context.
function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}


// Draw the rounded grid panel, matrix tiles, and outer border onto the canvas.
function drawMatrix(canvas, matrix, n, max, mode, tractMin, tractMax, size, selected, palette, stops) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = size + "px";
  canvas.style.height = size + "px";

  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, size, size);

  if (n <= 0) return;

  const cell = getCellSize(n);
  const gridSize = n * cell;
  const tile = cell >= 8 ? cell - 1 : cell;

  roundedRectPath(ctx, GUTTER, GUTTER, gridSize, gridSize, 6);
  ctx.fillStyle = palette.zeroCell;
  ctx.fill();

  ctx.save();
  roundedRectPath(ctx, GUTTER, GUTTER, gridSize, gridSize, 6);
  ctx.clip();

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const val = matrix[i][j];
      const outsideRange = mode === "tracts" && (val < tractMin || val > tractMax);
      if (val === 0 || outsideRange) continue;
      const dimmed = selected !== null && i !== selected && j !== selected;
      const base = cellColor(val, max, palette, stops);
      ctx.fillStyle = dimmed ? dimColor(base, palette) : base;
      ctx.fillRect(GUTTER + j * cell, GUTTER + i * cell, tile, tile);
    }
  }

  ctx.restore();

  roundedRectPath(ctx, GUTTER, GUTTER, gridSize, gridSize, 6);
  ctx.strokeStyle = palette.gridBorder;
  ctx.lineWidth = 1;
  ctx.stroke();
}


// Render row and column region labels, skipping every second label when scaled cells are small.
function renderAxisLabels(labels, cell, scale, hover, selected, fromSet, toSet, onSelect, palette) {
  if (cell < 6) return null;
  const step = cell * scale < 8 ? 2 : 1;
  const labelStyle = {
    fontSize: 11,
    fontFamily: "Arial",
    pointerEvents: "auto",
    cursor: "pointer",
  };
  return (
    <g>
      {labels.map((label, i) => {
        if (i % step !== 0) return null;
        const y = GUTTER + i * cell + cell / 2;
        const fontWeight = (hover && hover.row === i) || selected === i ? 700 : 400;
        const fill = getLabelColor(i, selected, fromSet, toSet, palette);
        return (
          <text
            key={"row-" + i}
            x={GUTTER - 4}
            y={y}
            textAnchor="end"
            dominantBaseline="central"
            fontWeight={fontWeight}
            fill={fill}
            style={labelStyle}
            onClick={e => {
              e.stopPropagation();
              onSelect(i);
            }}
          >
            {label}
          </text>
        );
      })}
      {labels.map((label, j) => {
        if (j % step !== 0) return null;
        const x = GUTTER + j * cell + cell / 2;
        const y = GUTTER - 4;
        const fontWeight = (hover && hover.col === j) || selected === j ? 700 : 400;
        const fill = getLabelColor(j, selected, fromSet, toSet, palette);
        return (
          <text
            key={"col-" + j}
            x={x}
            y={y}
            textAnchor="start"
            dominantBaseline="central"
            transform={`rotate(-90, ${x}, ${y})`}
            fontWeight={fontWeight}
            fill={fill}
            style={labelStyle}
            onClick={e => {
              e.stopPropagation();
              onSelect(j);
            }}
          >
            {label}
          </text>
        );
      })}
    </g>
  );
}


// Draw hemisphere captions and split divider lines when the labels split cleanly into two halves.
function renderHemispheres(split, n, cell, palette) {
  if (split === null || cell <= 0 || n <= 0) return null;
  const gridSize = n * cell;
  const splitPx = GUTTER + split * cell;
  const firstCenter = GUTTER + (split * cell) / 2;
  const secondCenter = splitPx + ((n - split) * cell) / 2;
  const captionProps = {
    textAnchor: "middle",
    dominantBaseline: "central",
    fontSize: 13,
    fontWeight: 600,
    fill: palette.mutedText,
    fontFamily: "Arial",
  };
  return (
    <g>
      <text x={firstCenter} y={16} {...captionProps}>
        Right hemisphere
      </text>
      <text x={secondCenter} y={16} {...captionProps}>
        Left hemisphere
      </text>
      <text
        x={16}
        y={firstCenter}
        transform={`rotate(-90, 16, ${firstCenter})`}
        {...captionProps}
      >
        Right hemisphere
      </text>
      <text
        x={16}
        y={secondCenter}
        transform={`rotate(-90, 16, ${secondCenter})`}
        {...captionProps}
      >
        Left hemisphere
      </text>
      <line
        x1={splitPx}
        y1={GUTTER}
        x2={splitPx}
        y2={GUTTER + gridSize}
        stroke={palette.mutedText}
        strokeWidth={1.5}
      />
      <line
        x1={GUTTER}
        y1={splitPx}
        x2={GUTTER + gridSize}
        y2={splitPx}
        stroke={palette.mutedText}
        strokeWidth={1.5}
      />
    </g>
  );
}


// Draw two-layer red row and green column outline rectangles around the selected region.
function renderSelectionRects(selected, n, cell, palette) {
  if (selected === null || cell <= 0 || n <= 0) return null;
  const gridSize = n * cell;
  return (
    <g>
      <rect
        x={GUTTER}
        y={GUTTER + selected * cell}
        width={gridSize}
        height={cell}
        fill="none"
        stroke={palette.hoverOutlineOuter}
        strokeWidth={4}
      />
      <rect
        x={GUTTER + selected * cell}
        y={GUTTER}
        width={cell}
        height={gridSize}
        fill="none"
        stroke={palette.hoverOutlineOuter}
        strokeWidth={4}
      />
      <rect
        x={GUTTER}
        y={GUTTER + selected * cell}
        width={gridSize}
        height={cell}
        fill="none"
        stroke={palette.strokeRow}
        strokeWidth={2}
      />
      <rect
        x={GUTTER + selected * cell}
        y={GUTTER}
        width={cell}
        height={gridSize}
        fill="none"
        stroke={palette.strokeColumn}
        strokeWidth={2}
      />
    </g>
  );
}


// Draw row/column bands and a two-layer cell outline around the hovered cell.
function renderHover(hover, n, cell, palette) {
  if (!hover || cell <= 0 || n <= 0) return null;
  const gridSize = n * cell;
  const cellX = GUTTER + hover.col * cell;
  const cellY = GUTTER + hover.row * cell;
  return (
    <g>
      <rect
        x={GUTTER}
        y={cellY}
        width={gridSize}
        height={cell}
        fill={palette.hoverBand}
      />
      <rect
        x={cellX}
        y={GUTTER}
        width={cell}
        height={gridSize}
        fill={palette.hoverBand}
      />
      <rect
        x={cellX}
        y={cellY}
        width={cell}
        height={cell}
        fill="none"
        stroke={palette.hoverOutlineOuter}
        strokeWidth={3}
      />
      <rect
        x={cellX}
        y={cellY}
        width={cell}
        height={cell}
        fill="none"
        stroke={palette.hoverOutlineInner}
        strokeWidth={1.5}
      />
    </g>
  );
}


// Render the centred colour legend bar with title and min/max labels below the grid.
function renderLegend(gridSize, max, mode, size, palette, stops) {
  const rawX = GUTTER + (gridSize - LEGEND_WIDTH) / 2;
  const legendX = Math.max(4, Math.min(rawX, size - LEGEND_WIDTH - 4));
  const legendY = Math.min(GUTTER + gridSize + 20, size - LEGEND_HEIGHT - 16);
  const stepWidth = LEGEND_WIDTH / LEGEND_STEPS;
  const titleY = legendY - 5;
  const textY = legendY + LEGEND_HEIGHT + 11;
  const textStyle = { fontSize: 11, fill: palette.legendText, fontFamily: "Arial" };
  const title = mode === "tracts" ? "Tract length" : "Weight";

  const steps = [];
  for (let k = 0; k < LEGEND_STEPS; k++) {
    const t = k / (LEGEND_STEPS - 1);
    const fill = max > 0 ? cellColor(t, 1, palette, stops) : palette.zeroCell;
    steps.push(
      <rect
        key={k}
        x={legendX + k * stepWidth}
        y={legendY}
        width={stepWidth}
        height={LEGEND_HEIGHT}
        fill={fill}
      />
    );
  }

  return (
    <g>
      <text
        x={legendX + LEGEND_WIDTH / 2}
        y={titleY}
        textAnchor="middle"
        fontSize={12}
        fontWeight={700}
        fill={palette.legendText}
        fontFamily="Arial"
      >
        {title}
      </text>
      {steps}
      <rect
        x={legendX}
        y={legendY}
        width={LEGEND_WIDTH}
        height={LEGEND_HEIGHT}
        fill="none"
        stroke={palette.gridBorder}
        strokeWidth={1}
      />
      <text x={legendX} y={textY} textAnchor="start" {...textStyle}>
        0
      </text>
      <text x={legendX + LEGEND_WIDTH} y={textY} textAnchor="end" {...textStyle}>
        {max.toFixed(2) + (mode === "tracts" ? " mm" : "")}
      </text>
    </g>
  );
}


// Render a floating card near the pointer with row, column, and value lines.
function HoverTooltip({ hover, pointer, mode, labels, matrix, tractMin, tractMax, dark, palette }) {
  const tipRef = React.useRef(null);
  const valid = Boolean(hover && pointer && hover.row < labels.length && hover.col < labels.length);
  const valueText = valid
    ? getCellValueText(hover.row, hover.col, matrix[hover.row][hover.col], mode, tractMin, tractMax)
    : "";

  React.useLayoutEffect(() => {
    const el = tipRef.current;
    if (!el || !valid) return;
    const tipW = el.offsetWidth;
    const tipH = el.offsetHeight;
    let left = pointer.x + 14;
    let top = pointer.y + 14;
    if (left + tipW > pointer.wrapW) left = pointer.x - 14 - tipW;
    if (top + tipH > pointer.wrapH) top = pointer.y - 14 - tipH;
    el.style.left = Math.max(0, left) + "px";
    el.style.top = Math.max(0, top) + "px";
  }, [valid, pointer, hover, valueText]);

  if (!valid) return null;

  const shadow = dark
    ? "0 4px 12px rgba(0, 0, 0, 0.45)"
    : "0 2px 8px rgba(0, 0, 0, 0.14)";

  return (
    <div
      ref={tipRef}
      style={{
        ...STYLES.tooltip,
        background: palette.tooltipBg,
        color: palette.text,
        boxShadow: shadow,
      }}
    >
      <div>Row {labels[hover.row]} (receives)</div>
      <div>Column {labels[hover.col]} (sends)</div>
      <div>{valueText}</div>
    </div>
  );
}


export default function ConnectivityMatrix({ connectivity }) {
  const canvasRef = React.useRef(null);
  const wrapRef = React.useRef(null);
  const [wrapWidth, setWrapWidth] = React.useState(0);
  const [mode, setMode] = React.useState("weights");
  const [hover, setHover] = React.useState(null);
  const [pointer, setPointer] = React.useState(null);
  const [selected, setSelected] = React.useState(null);
  const [theme, setTheme] = React.useState("blue");

  const dark = useDarkMode();
  const palette = dark ? DARK : LIGHT;
  const stops = dark ? THEMES[theme].dark : THEMES[theme].light;

  const labels = connectivity.region_labels;
  const matrix = mode === "weights" ? connectivity.weights : connectivity.tract_lengths;
  const n = labels.length;
  const cell = getCellSize(n);
  const gridSize = n * cell;
  const size = getCanvasSize(n, cell);
  const scale = wrapWidth > 0 ? Math.min(1, wrapWidth / size) : 1;

  const hemisphereSplit = React.useMemo(() => {
    return getHemisphereSplit(labels);
  }, [labels]);

  const tractRange = React.useMemo(() => {
    return getTractRange(labels, connectivity.tract_lengths);
  }, [labels, connectivity.tract_lengths]);

  const [tractMin, setTractMin] = React.useState(tractRange[0]);
  const [tractMax, setTractMax] = React.useState(tractRange[1]);

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    setWrapWidth(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(entries => {
      if (entries[0]) setWrapWidth(entries[0].contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    setTractMin(tractRange[0]);
    setTractMax(tractRange[1]);
  }, [tractRange]);

  React.useEffect(() => {
    setHover(null);
    setPointer(null);
    setSelected(null);
  }, [mode, matrix, n]);

  const max = React.useMemo(() => {
    return getMatrixMax(matrix);
  }, [matrix]);

  const selectionInfo = React.useMemo(() => {
    return getSelectionInfo(selected, matrix, n, mode, tractMin, tractMax);
  }, [selected, matrix, n, mode, tractMin, tractMax]);

  React.useEffect(() => {
    if (canvasRef.current) {
      drawMatrix(canvasRef.current, matrix, n, max, mode, tractMin, tractMax, size, selected, palette, stops);
    }
  }, [matrix, n, max, mode, tractMin, tractMax, size, selected, dark, theme]);

  // Map mouse coordinates inside vizContainer to { row, col }, or null if outside the grid.
  function cellFromMouse(event, containerElement) {
    if (!containerElement || cell <= 0) return null;
    const rect = containerElement.getBoundingClientRect();
    const ratio = rect.width / size;
    if (ratio <= 0) return null;
    const x = (event.clientX - rect.left) / ratio;
    const y = (event.clientY - rect.top) / ratio;
    if (x < GUTTER || y < GUTTER) return null;
    const col = Math.floor((x - GUTTER) / cell);
    const row = Math.floor((y - GUTTER) / cell);
    if (row < 0 || row >= n || col < 0 || col >= n) return null;
    return { row, col };
  }

  // Compute pointer coordinates relative to the outer grid wrapper.
  function pointerFromEvent(event) {
    const wrapEl = wrapRef.current;
    if (!wrapEl) return null;
    const rect = wrapEl.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      wrapW: rect.width,
      wrapH: rect.height,
    };
  }

  // Toggle selection for a region index; clicking the selected region clears it.
  function toggleRegion(index) {
    setSelected(prev => (prev === index ? null : index));
  }

  // Update hover state and tooltip pointer coordinates on mouse move.
  function handleMouseMove(event) {
    const next = cellFromMouse(event, event.currentTarget);
    setHover(prev => {
      if (prev === next) return prev;
      if (prev && next && prev.row === next.row && prev.col === next.col) return prev;
      return next;
    });
    setPointer(next ? pointerFromEvent(event) : null);
  }

  // Clear hover state and tooltip when the pointer leaves vizContainer.
  function handleMouseLeave() {
    setHover(null);
    setPointer(null);
  }

  // Select the row region when clicking/tapping a grid cell and set hover for touch screens.
  function handleGridClick(event) {
    const hit = cellFromMouse(event, event.currentTarget);
    if (hit) {
      setHover(prev => (prev && prev.row === hit.row && prev.col === hit.col ? prev : hit));
      setPointer(pointerFromEvent(event));
      toggleRegion(hit.row);
    }
  }

  const hoverText = getHoverText(hover, mode, labels, matrix, tractMin, tractMax);
  const selectText = selected !== null
    ? getSelectionText(labels[selected], selectionInfo.receivesFrom, selectionInfo.sendsTo)
    : DEFAULT_SELECT_INFO;

  const btnInactiveStyle = {
    ...STYLES.btnBase,
    borderColor: palette.accent,
    background: palette.buttonBg,
    color: palette.accent,
  };
  const btnActiveStyle = {
    ...btnInactiveStyle,
    background: palette.accent,
    color: "white",
  };

  return (
    <div style={{ ...STYLES.root, background: palette.rootBg, color: palette.text }}>
      {/* Row 1: Mode toggle buttons */}
      <div style={STYLES.modeRow}>
        <button
          style={mode === "weights" ? btnActiveStyle : btnInactiveStyle}
          onClick={() => setMode("weights")}>Weights</button>
        <button
          style={mode === "tracts" ? btnActiveStyle : btnInactiveStyle}
          onClick={() => setMode("tracts")}>Tract Lengths</button>
        <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", color: palette.text }}>
          Colours
          <select
            value={theme}
            onChange={e => setTheme(e.target.value)}
            style={{
              color: palette.text,
              background: palette.buttonBg,
              border: `2px solid ${palette.accent}`,
              borderRadius: "20px",
              fontSize: "13px",
              padding: "5px 10px",
              cursor: "pointer",
              colorScheme: dark ? "dark" : "light",
            }}
          >
            {Object.entries(THEMES).map(([key, item]) => (
              <option key={key} value={key} style={{ color: palette.text, background: palette.buttonBg }}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Row 2: Tract length range sliders, kept in layout in weights mode to avoid jumps */}
      <div style={{ ...STYLES.slidersGroup, visibility: mode === "tracts" ? "visible" : "hidden" }}>
        <div style={{ ...STYLES.sliderRow, color: palette.text }}>
          <span style={{ whiteSpace: "nowrap" }}>Min tract:</span>
          <input type="range" style={STYLES.slider}
            min={tractRange[0]} max={tractRange[1]} step={1}
            value={tractMin}
            onChange={e => {
              const v = Number(e.target.value);
              setTractMin(v);
              if (v > tractMax) setTractMax(v);
            }} />
          <span style={STYLES.sliderValue}>{tractMin} mm</span>
        </div>
        <div style={{ ...STYLES.sliderRow, color: palette.text }}>
          <span style={{ whiteSpace: "nowrap" }}>Max tract:</span>
          <input type="range" style={STYLES.slider}
            min={tractRange[0]} max={tractRange[1]} step={1}
            value={tractMax}
            onChange={e => {
              const v = Number(e.target.value);
              setTractMax(v);
              if (v < tractMin) setTractMin(v);
            }} />
          <span style={STYLES.sliderValue}>{tractMax} mm</span>
        </div>
      </div>

      {/* Rows 3 & 4: Hover info line and selection info line with Clear pill */}
      <div style={STYLES.infoBox}>
        <div style={{ ...STYLES.infoLine, fontWeight: 600, color: palette.text }}>{hoverText}</div>
        <div style={{ ...STYLES.selectLine, color: palette.mutedText }}>
          <span>{selectText}</span>
          {selected !== null && (
            <button
              style={{
                ...STYLES.btnClear,
                border: `1.5px solid ${palette.clear}`,
                background: palette.buttonBg,
                color: palette.clear,
              }}
              onClick={() => setSelected(null)}>
              ✕ Clear</button>
          )}
        </div>
      </div>

      <div ref={wrapRef} style={STYLES.gridOuter}>
        <div style={{ ...STYLES.gridScaledBox, width: size * scale + "px", height: size * scale + "px" }}>
          <div
            style={{
              ...STYLES.vizContainer,
              width: size + "px",
              height: size + "px",
              transform: `scale(${scale})`,
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleGridClick}
          >
            <canvas
              ref={canvasRef}
              width={size}
              height={size}
              style={STYLES.canvas}
            />
            <svg width={size} height={size} style={STYLES.svg}>
              {renderHemispheres(hemisphereSplit, n, cell, palette)}
              {renderAxisLabels(labels, cell, scale, hover, selected, selectionInfo.fromSet, selectionInfo.toSet, toggleRegion, palette)}
              {renderSelectionRects(selected, n, cell, palette)}
              {renderHover(hover, n, cell, palette)}
              {renderLegend(gridSize, max, mode, size, palette, stops)}
            </svg>
          </div>
        </div>
        <HoverTooltip
          hover={hover}
          pointer={pointer}
          mode={mode}
          labels={labels}
          matrix={matrix}
          tractMin={tractMin}
          tractMax={tractMax}
          dark={dark}
          palette={palette}
        />
      </div>

      {scale < 0.7 && (
        <div style={{ ...STYLES.zoomHint, color: palette.mutedText }}>
          Pinch to zoom for a closer look.
        </div>
      )}
    </div>
  );
}
