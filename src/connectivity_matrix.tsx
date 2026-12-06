// @ts-nocheck
import * as React from "react";

const MIN_SIZE      = 800;
const GUTTER        = 70;
const GRID_SPACE    = 836;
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
  gridBorder: "#cccccc",
  hoverBand: "rgba(18, 41, 74, 0.08)",
  hoverOutlineOuter: "#ffffff",
  hoverOutlineInner: "#12294a",
  labelDefault: "#333",
  labelSelected: "#f39c12",
  labelOutgoing: "#e74c3c",
  labelIncoming: "#27ae60",
  strokeOutgoing: "rgba(231, 76, 60, 0.85)",
  strokeIncoming: "rgba(46, 204, 113, 0.85)",
  legendText: "#555",
  rampLow: [207, 226, 245],  // #cfe2f5
  rampMid: [74, 144, 217],   // #4a90d9
  rampHigh: [18, 41, 74],    // #12294a
};

const DARK = {
  rootBg: "#1b1f25",
  text: "#e6e8eb",
  mutedText: "#aab2bb",
  buttonBg: "#1b1f25",
  accent: "#6aa9ee",
  clear: "#ff7b6b",
  zeroCell: "#12151a",
  zeroCellRgb: [18, 21, 26],
  gridBorder: "#2d333b",
  hoverBand: "rgba(255, 255, 255, 0.10)",
  hoverOutlineOuter: "#12151a",
  hoverOutlineInner: "#ffffff",
  labelDefault: "#c9d1d9",
  labelSelected: "#f39c12",
  labelOutgoing: "#ff7b6b",
  labelIncoming: "#4ade80",
  strokeOutgoing: "#ff7b6b",
  strokeIncoming: "#4ade80",
  legendText: "#aab2bb",
  rampLow: [38, 70, 112],
  rampMid: [74, 144, 217],
  rampHigh: [214, 232, 252],
};

const DEFAULT_HOVER_INFO  = "Hover a cell to read its value.";
const DEFAULT_SELECT_INFO = "Click a cell or a label to select a region.";

const STYLES = {
  root: {
    display: "flex", flexDirection: "column", alignItems: "center",
    gap: "10px", padding: "12px", boxSizing: "border-box",
    borderRadius: "8px", fontFamily: "Arial, sans-serif",
  },
  toolbar: {
    display: "flex", flexWrap: "wrap", alignItems: "center",
    justifyContent: "center", gap: "8px 16px", width: "100%",
  },
  leftControls: {
    display: "flex", alignItems: "center", justifyContent: "center",
    flexWrap: "wrap", gap: "8px",
  },
  modeGroup: { display: "inline-flex" },
  btnBase: {
    padding: "6px 20px", borderStyle: "solid",
    fontSize: "14px", fontWeight: "600", cursor: "pointer",
  },
  btnLeft: {
    borderRadius: "20px 0 0 20px",
    borderTopWidth: "2px", borderRightWidth: "2px", borderBottomWidth: "2px", borderLeftWidth: "2px",
  },
  btnRight: {
    borderRadius: "0 20px 20px 0",
    borderTopWidth: "2px", borderRightWidth: "2px", borderBottomWidth: "2px", borderLeftWidth: "0",
  },
  btnClear: {
    padding: "5px 14px", borderRadius: "20px",
    fontSize: "13px", cursor: "pointer",
  },
  slidersGroup: {
    display: "flex", alignItems: "center", justifyContent: "center",
    flexWrap: "wrap", gap: "8px 16px", maxWidth: "100%",
  },
  sliderRow: {
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: "8px", fontSize: "13px", flex: "1 1 240px", maxWidth: "100%",
  },
  slider: { flex: "1 1 120px", maxWidth: "180px", minWidth: 0, cursor: "pointer" },
  sliderValue: { minWidth: "52px", whiteSpace: "nowrap" },
  infoBox: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: "2px",
  },
  infoLine: {
    fontSize: "14px", lineHeight: "20px",
    minHeight: "20px", textAlign: "center",
  },
  gridOuter: { width: "100%", overflow: "hidden" },
  gridScaledBox: { position: "relative", margin: "0 auto" },
  vizContainer: {
    position: "absolute", top: 0, left: 0, display: "block",
    lineHeight: 0, transformOrigin: "top left",
  },
  canvas: { position: "absolute", top: 0, left: 0, display: "block" },
  svg:    { position: "absolute", top: 0, left: 0, background: "transparent", overflow: "visible", pointerEvents: "none" },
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


// Map a matrix value to its fill color using the palette's 3-stop ramp.
function cellColor(value, max, palette) {
  if (value === 0) return palette.zeroCell;
  const t = max > 0 ? value / max : 0;
  const p = 0.15 + 0.85 * t;
  if (p <= 0.5) {
    return blendRgb(palette.rampLow, palette.rampMid, p / 0.5);
  }
  return blendRgb(palette.rampMid, palette.rampHigh, (p - 0.5) / 0.5);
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
  return Math.max(MIN_SIZE, GUTTER + cell * n + 46);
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


// Build the hover info text for a matrix cell, or return the default prompt.
function getHoverText(hover, mode, labels, matrix, tractMin, tractMax) {
  if (!hover || hover.row >= labels.length || hover.col >= labels.length) {
    return DEFAULT_HOVER_INFO;
  }
  const { row, col } = hover;
  const rowName = labels[row];
  const colName = labels[col];
  const value = matrix[row][col];

  if (value === 0) return `row ${rowName}, column ${colName}, no connection`;

  if (mode === "tracts") {
    const t = value.toFixed(1);
    if (value < tractMin || value > tractMax) {
      return `row ${rowName}, column ${colName}, tract ${t} mm, outside the slider range`;
    }
    return `row ${rowName}, column ${colName}, tract ${t} mm`;
  }

  const weight = value.toPrecision(3);
  if (row === col) {
    return `row ${rowName}, column ${colName}, self connection, weight ${weight}, not drawn in the chord view`;
  }
  return `row ${rowName}, column ${colName}, weight ${weight}`;
}


// Return true when cell (i, j) counts as a connection in the current mode.
function isActiveCell(i, j, val, mode, tractMin, tractMax) {
  if (i === j || val === 0) return false;
  if (mode === "tracts" && (val < tractMin || val > tractMax)) return false;
  return true;
}


// Compute outgoing/incoming counts and connected region indices for selected region r.
function getSelectionInfo(r, matrix, n, mode, tractMin, tractMax) {
  const outSet = new Set();
  const inSet = new Set();
  if (r === null || r < 0 || r >= n) {
    return { outgoing: 0, incoming: 0, outSet, inSet };
  }
  for (let j = 0; j < n; j++) {
    if (isActiveCell(r, j, matrix[r][j], mode, tractMin, tractMax)) {
      outSet.add(j);
    }
  }
  for (let i = 0; i < n; i++) {
    if (isActiveCell(i, r, matrix[i][r], mode, tractMin, tractMax)) {
      inSet.add(i);
    }
  }
  return { outgoing: outSet.size, incoming: inSet.size, outSet, inSet };
}


// Build the info text shown when a region is selected and no cell is hovered.
function getSelectionText(name, outgoing, incoming) {
  return `${name} — ${outgoing} outgoing (red), ${incoming} incoming (green)`;
}


// Pick the axis label colour for a region index based on the current selection.
function getLabelColor(index, selected, outSet, inSet, palette) {
  if (selected === null) return palette.labelDefault;
  if (index === selected) return palette.labelSelected;
  if (outSet.has(index)) return palette.labelOutgoing;
  if (inSet.has(index)) return palette.labelIncoming;
  return palette.labelDefault;
}


// Draw the adjacency matrix and its outer border onto the canvas.
function drawMatrix(canvas, matrix, n, max, mode, tractMin, tractMax, size, selected, palette) {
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
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const val = matrix[i][j];
      const outsideRange = mode === "tracts" && (val < tractMin || val > tractMax);
      const dimmed = selected !== null && i !== selected && j !== selected;
      if (val === 0 || outsideRange) {
        ctx.fillStyle = palette.zeroCell;
      } else {
        const base = cellColor(val, max, palette);
        ctx.fillStyle = dimmed ? dimColor(base, palette) : base;
      }
      ctx.fillRect(GUTTER + j * cell, GUTTER + i * cell, cell, cell);
    }
  }

  const gridSize = n * cell;
  ctx.strokeStyle = palette.gridBorder;
  ctx.lineWidth = 1;
  ctx.strokeRect(GUTTER, GUTTER, gridSize, gridSize);
}


// Render row and column region labels when cells are at least 6 pixels wide.
function renderAxisLabels(labels, cell, hover, selected, outSet, inSet, onSelect, palette) {
  if (cell < 6) return null;
  const labelStyle = {
    fontSize: 10,
    fontFamily: "Arial",
    pointerEvents: "auto",
    cursor: "pointer",
  };
  return (
    <g>
      {labels.map((label, i) => {
        const y = GUTTER + i * cell + cell / 2;
        const fontWeight = (hover && hover.row === i) || selected === i ? 700 : 400;
        const fill = getLabelColor(i, selected, outSet, inSet, palette);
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
        const x = GUTTER + j * cell + cell / 2;
        const y = GUTTER - 4;
        const fontWeight = (hover && hover.col === j) || selected === j ? 700 : 400;
        const fill = getLabelColor(j, selected, outSet, inSet, palette);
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


// Draw red row and green column outline rectangles around the selected region.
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
        stroke={palette.strokeOutgoing}
        strokeWidth={2}
      />
      <rect
        x={GUTTER + selected * cell}
        y={GUTTER}
        width={cell}
        height={gridSize}
        fill="none"
        stroke={palette.strokeIncoming}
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
function renderLegend(gridSize, max, mode, size, palette) {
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
    const fill = max > 0 ? cellColor(t, 1, palette) : palette.zeroCell;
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


export default function ConnectivityMatrix({ connectivity }) {
  const canvasRef = React.useRef(null);
  const wrapRef = React.useRef(null);
  const [wrapWidth, setWrapWidth] = React.useState(0);
  const [mode, setMode] = React.useState("weights");
  const [hover, setHover] = React.useState(null);
  const [selected, setSelected] = React.useState(null);

  const dark = useDarkMode();
  const palette = dark ? DARK : LIGHT;

  const labels = connectivity.region_labels;
  const matrix = mode === "weights" ? connectivity.weights : connectivity.tract_lengths;
  const n = labels.length;
  const cell = getCellSize(n);
  const gridSize = n * cell;
  const size = getCanvasSize(n, cell);
  const scale = wrapWidth > 0 ? Math.min(1, wrapWidth / size) : 1;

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
      drawMatrix(canvasRef.current, matrix, n, max, mode, tractMin, tractMax, size, selected, palette);
    }
  }, [matrix, n, max, mode, tractMin, tractMax, size, selected, dark]);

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

  // Toggle selection for a region index; clicking the selected region clears it.
  function toggleRegion(index) {
    setSelected(prev => (prev === index ? null : index));
  }

  // Update hover state when the pointer moves to a different cell.
  function handleMouseMove(event) {
    const next = cellFromMouse(event, event.currentTarget);
    setHover(prev => {
      if (prev === next) return prev;
      if (prev && next && prev.row === next.row && prev.col === next.col) return prev;
      return next;
    });
  }

  // Clear hover state when the pointer leaves vizContainer.
  function handleMouseLeave() {
    setHover(null);
  }

  // Select the row region when clicking/tapping a grid cell and set hover for touch screens.
  function handleGridClick(event) {
    const hit = cellFromMouse(event, event.currentTarget);
    if (hit) {
      setHover(prev => (prev && prev.row === hit.row && prev.col === hit.col ? prev : hit));
      toggleRegion(hit.row);
    }
  }

  const hoverText = getHoverText(hover, mode, labels, matrix, tractMin, tractMax);
  const selectText = selected !== null
    ? getSelectionText(labels[selected], selectionInfo.outgoing, selectionInfo.incoming)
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
    color: palette.buttonBg,
  };

  return (
    <div style={{ ...STYLES.root, background: palette.rootBg, color: palette.text }}>
      <div style={STYLES.toolbar}>
        <div style={STYLES.leftControls}>
          {/* Mode toggle */}
          <div style={STYLES.modeGroup}>
            <button
              style={{
                ...(mode === "weights" ? btnActiveStyle : btnInactiveStyle),
                ...STYLES.btnLeft,
              }}
              onClick={() => setMode("weights")}>Weights</button>
            <button
              style={{
                ...(mode === "tracts" ? btnActiveStyle : btnInactiveStyle),
                ...STYLES.btnRight,
              }}
              onClick={() => setMode("tracts")}>Tract Lengths</button>
          </div>
          <button
            style={{
              ...STYLES.btnClear,
              border: `1.5px solid ${palette.clear}`,
              background: palette.buttonBg,
              color: palette.clear,
              visibility: selected === null ? "hidden" : "visible",
            }}
            onClick={() => setSelected(null)}>
            ✕ Clear</button>
        </div>

        {/* Tract length range sliders — kept in layout in weights mode to avoid jumps */}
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
      </div>

      <div style={STYLES.infoBox}>
        <div style={{ ...STYLES.infoLine, fontWeight: 600, color: palette.text }}>{hoverText}</div>
        <div style={{ ...STYLES.infoLine, color: palette.mutedText }}>{selectText}</div>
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
              {renderAxisLabels(labels, cell, hover, selected, selectionInfo.outSet, selectionInfo.inSet, toggleRegion, palette)}
              {renderSelectionRects(selected, n, cell, palette)}
              {renderHover(hover, n, cell, palette)}
              {renderLegend(gridSize, max, mode, size, palette)}
            </svg>
          </div>
        </div>
      </div>

      {scale < 0.7 && (
        <div style={{ ...STYLES.zoomHint, color: palette.mutedText }}>
          Pinch to zoom for a closer look.
        </div>
      )}
    </div>
  );
}
