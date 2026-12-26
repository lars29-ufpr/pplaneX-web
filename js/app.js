import { PREDEFINED_MODELS_2D } from './models-2d.js';
import { GUIDE_LANGS, resolveGuideLang, getGuideFlag, fetchModelGuideMarkdown, renderMarkdownToElement, applyInitialGuideLocale } from './models-guide-i18n.js';
import { getTribute, getTributePolking, applyAppLocale, tApp } from './i18n.js';
import { ComputeWorkerPool } from './compute-pool.js';
import { compileSystem2D } from './math-expr.js';
import { integrateBidirectional2D } from './dp54-solver.js';

const STORAGE_KEY = 'pplanex_v2_custom_models_v1';
const DEFAULT_LOGICAL_W = 960;
const DEFAULT_LOGICAL_H = 620;
const FIELD_DENSITY = 24;

const pool = new ComputeWorkerPool('./js/pplane-worker.js?v=2.0.1');

const els = {
  bgSelect: document.getElementById('bg-select'),
  langSelect: document.getElementById('lang-select'),
  navAbout: document.getElementById('nav-about'),
  navModelsGuide: document.getElementById('nav-models-guide'),
  btnModelsGuide: document.getElementById('btn-models-guide'),
  navFeatures: document.getElementById('nav-features'),
  modelSelect: document.getElementById('model-select'),
  varX: document.getElementById('var-x'),
  varY: document.getElementById('var-y'),
  exprDx: document.getElementById('expr-dx'),
  exprDy: document.getElementById('expr-dy'),
  paramsInput: document.getElementById('params-input'),
  xmin: document.getElementById('xmin'),
  xmax: document.getElementById('xmax'),
  ymin: document.getElementById('ymin'),
  ymax: document.getElementById('ymax'),
  tmin: document.getElementById('tmin'),
  tmax: document.getElementById('tmax'),
  x0: document.getElementById('x0'),
  y0: document.getElementById('y0'),
  btnPlotInit: document.getElementById('btn-plot-init'),
  chkNullclines: document.getElementById('chk-nullclines'),
  btnApply: document.getElementById('btn-apply'),
  btnEq: document.getElementById('btn-eq'),
  btnInspectEq: document.getElementById('btn-inspect-eq'),
  btnClear: document.getElementById('btn-clear'),
  btnSeparatrices: document.getElementById('btn-separatrices'),
  btnStudio: document.getElementById('btn-studio'),
  btnTimeseries: document.getElementById('btn-timeseries'),
  btnExportPng: document.getElementById('btn-export-png'),
  btnExportSvg: document.getElementById('btn-export-svg'),
  statusText: document.getElementById('status-text'),
  coordsText: document.getElementById('coords-text'),
  customName: document.getElementById('custom-name'),
  btnCustomModels: document.getElementById('btn-custom-models'),
  btnSaveCustom: document.getElementById('btn-save-custom'),
  customList: document.getElementById('custom-models-list'),
  btnExportJson: document.getElementById('btn-export-json'),
  btnImportJson: document.getElementById('btn-import-json'),
  importFileInput: document.getElementById('import-file-input'),
  canvas: document.getElementById('phase-canvas'),
  modalBackdrop: document.getElementById('modal-backdrop'),
  modalTitle: document.getElementById('modal-title'),
  modalBody: document.getElementById('modal-body'),
  btnCloseModal: document.getElementById('btn-close-modal')
};

const ctx = els.canvas.getContext('2d');

const viewport = {
  cssW: DEFAULT_LOGICAL_W,
  cssH: DEFAULT_LOGICAL_H,
  dpr: 1
};

const state = {
  generationId: pool.nextGeneration(),
  model: { ...PREDEFINED_MODELS_2D[0], params: { ...PREDEFINED_MODELS_2D[0].params } },
  evalSys: null,
  bounds: [...(PREDEFINED_MODELS_2D[0].bounds || [-2, 2, -2, 2])],
  fieldData: null,
  trajectories: [],
  equilibria: [],
  separatrices: { stable: [], unstable: [] },
  inspectingEquilibrium: false,
  customModels: loadCustomModels()
};

let activeModalCleanup = null;

function loadCustomModels() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCustomModels(list) {
  state.customModels = list;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  renderCustomModels();
}

function formatParams(params = {}) {
  return Object.entries(params)
    .map(([k, v]) => `${k}=${v}`)
    .join(', ');
}

function parseParams(raw) {
  const out = {};
  String(raw || '')
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((pair) => {
      const idx = pair.indexOf('=');
      if (idx > 0) {
        const k = pair.slice(0, idx).trim();
        const val = Number(pair.slice(idx + 1).trim());
        if (k && Number.isFinite(val)) out[k] = val;
      }
    });
  return out;
}

function formatBoundValue(val) {
  if (!Number.isFinite(val)) return '0';
  if (Math.abs(val) < 1e-12) return '0';
  return String(Number(val.toPrecision(7)));
}

function setBounds(nextBounds, { syncInputs = true } = {}) {
  if (!Array.isArray(nextBounds) || nextBounds.length !== 4) return false;
  const [xMin, xMax, yMin, yMax] = nextBounds.map(Number);
  if (![xMin, xMax, yMin, yMax].every(Number.isFinite)) return false;
  if (xMax <= xMin || yMax <= yMin) return false;
  const spanX = xMax - xMin;
  const spanY = yMax - yMin;
  if (spanX < 1e-6 || spanY < 1e-6 || spanX > 1e6 || spanY > 1e6) return false;

  state.bounds = [xMin, xMax, yMin, yMax];
  if (syncInputs) {
    els.xmin.value = formatBoundValue(xMin);
    els.xmax.value = formatBoundValue(xMax);
    els.ymin.value = formatBoundValue(yMin);
    els.ymax.value = formatBoundValue(yMax);
  }
  return true;
}

function readBoundsFromInputs() {
  return [
    Number(els.xmin.value),
    Number(els.xmax.value),
    Number(els.ymin.value),
    Number(els.ymax.value)
  ];
}

function readCurrentModelFromForm() {
  return {
    id: state.model.id || 'custom',
    name: state.model.name || 'Sistema 2D',
    varX: (els.varX.value || 'x').trim(),
    varY: (els.varY.value || 'y').trim(),
    dx: (els.exprDx.value || '0').trim(),
    dy: (els.exprDy.value || '0').trim(),
    params: parseParams(els.paramsInput.value),
    bounds: [...state.bounds],
    tMax: Number(els.tmax.value) || 20
  };
}

function getLocalizedModelName(model, lang) {
  if (!model) return '';
  if (model.id) {
    const key = `model.${model.id}`;
    const translated = tApp(lang, key);
    if (translated && translated !== key) return translated;
  }
  return model.name || '';
}

function populateModelSelect() {
  const lang = els.langSelect?.value || 'pt';
  const prevValue = els.modelSelect.value;
  els.modelSelect.innerHTML = '';
  const preGroup = document.createElement('optgroup');
  preGroup.label = tApp(lang, 'sidebar.presetGroup');
  PREDEFINED_MODELS_2D.forEach((m, idx) => {
    const opt = document.createElement('option');
    opt.value = `pre:${idx}`;
    opt.textContent = getLocalizedModelName(m, lang);
    preGroup.appendChild(opt);
  });
  els.modelSelect.appendChild(preGroup);

  const customs = Array.isArray(state.customModels) ? state.customModels : [];
  if (customs.length > 0) {
    const customGroup = document.createElement('optgroup');
    customGroup.label = tApp(lang, 'modal.customModels');
    customs.forEach((m, idx) => {
      const opt = document.createElement('option');
      opt.value = `custom:${idx}`;
      opt.textContent = m.name || tApp(lang, 'custom.defaultName', { n: idx + 1 });
      customGroup.appendChild(opt);
    });
    els.modelSelect.appendChild(customGroup);
  }
  if (prevValue) els.modelSelect.value = prevValue;
}

function loadModelIntoForm(m, clearAnalysis = true) {
  state.model = { ...m, params: { ...(m.params || {}) } };
  els.varX.value = state.model.varX || 'x';
  els.varY.value = state.model.varY || 'y';
  els.exprDx.value = state.model.dx || '0';
  els.exprDy.value = state.model.dy || '0';
  els.paramsInput.value = formatParams(state.model.params);
  setBounds(state.model.bounds || [-2, 2, -2, 2], { syncInputs: true });

  const tMaxVal = state.model.tMax ?? 20;
  els.tmin.value = -Math.min(10, tMaxVal * 0.4);
  els.tmax.value = tMaxVal;

  if (clearAnalysis) {
    state.trajectories = [];
    state.equilibria = [];
    state.separatrices = { stable: [], unstable: [] };
    const seeds = Array.isArray(m.seeds) ? m.seeds : null;
    const traceFn =
      typeof traceTrajectory === 'function' ? traceTrajectory :
      typeof addTrajectory === 'function' ? addTrajectory : null;
    if (seeds && traceFn) {
      seeds.forEach(([x0, y0], i) => {
        setTimeout(() => {
          try { traceFn(x0, y0); } catch (_) {}
        }, i * 35);
      });
    }
  }
}

function syncCanvasSize() {
  if (!els.canvas || !ctx) return viewport;
  const rect = els.canvas.getBoundingClientRect();
  const cssW = rect.width > 1 ? rect.width : DEFAULT_LOGICAL_W;
  const cssH = rect.height > 1 ? rect.height : DEFAULT_LOGICAL_H;
  const dpr = Math.max(1, window.devicePixelRatio || 1);

  const targetW = Math.max(1, Math.round(cssW * dpr));
  const targetH = Math.max(1, Math.round(cssH * dpr));

  if (els.canvas.width !== targetW) els.canvas.width = targetW;
  if (els.canvas.height !== targetH) els.canvas.height = targetH;

  viewport.cssW = cssW;
  viewport.cssH = cssH;
  viewport.dpr = dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return viewport;
}

function worldToScreen(wx, wy) {
  const [xMin, xMax, yMin, yMax] = state.bounds;
  const sx = ((wx - xMin) / (xMax - xMin || 1)) * viewport.cssW;
  const sy = viewport.cssH - ((wy - yMin) / (yMax - yMin || 1)) * viewport.cssH;
  return [sx, sy];
}

function clientToWorld(clientX, clientY) {
  const [xMin, xMax, yMin, yMax] = state.bounds;
  const rect = els.canvas.getBoundingClientRect();
  const w = rect.width > 1 ? rect.width : viewport.cssW;
  const h = rect.height > 1 ? rect.height : viewport.cssH;
  const rx = (clientX - rect.left) / w;
  const ry = (clientY - rect.top) / h;
  return [
    xMin + rx * (xMax - xMin),
    yMax - ry * (yMax - yMin)
  ];
}

function clipSegmentToRect(x1, y1, x2, y2, minX, minY, maxX, maxY) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let t0 = 0;
  let t1 = 1;

  const checks = [
    [-dx, x1 - minX],
    [dx, maxX - x1],
    [-dy, y1 - minY],
    [dy, maxY - y1]
  ];

  for (let i = 0; i < 4; i++) {
    const p = checks[i][0];
    const q = checks[i][1];
    if (Math.abs(p) < 1e-12) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return null;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return null;
        if (r < t1) t1 = r;
      }
    }
  }

  return [
    x1 + t0 * dx,
    y1 + t0 * dy,
    x1 + t1 * dx,
    y1 + t1 * dy
  ];
}

function formatEqType(type, lang = els.langSelect?.value || 'pt') {
  const activeLang = lang || els.langSelect?.value || 'pt';
  const raw = String(type || '').trim();
  const keyMap = {
    NODE: 'eq.node',
    STABLE: 'eq.stable',
    UNSTABLE: 'eq.unstable',
    NEUTRALLY_STABLE: 'eq.neutrallyStable',
    SADDLE: 'eq.saddle',
    SADDLE_POINT: 'eq.saddle',
    FOCUS: 'eq.focus',
    STABLE_FOCUS: 'eq.stableFocus',
    UNSTABLE_FOCUS: 'eq.unstableFocus',
    CENTER: 'eq.center',
    SPIRAL: 'eq.spiral',
    DEGENERATE: 'eq.degenerate',
    'Nó': 'eq.node',
    'Estável': 'eq.stable',
    'Instável': 'eq.unstable',
    'Neutramente estável': 'eq.neutrallyStable',
    'Ponto de sela': 'eq.saddle',
    'Sela': 'eq.saddle',
    'Foco': 'eq.focus',
    'Foco estável': 'eq.stableFocus',
    'Foco instável': 'eq.unstableFocus',
    'Centro': 'eq.center',
    'Espiral': 'eq.spiral',
    'Degenerado': 'eq.degenerate',
  };
  const upper = raw.toUpperCase().replace(/[\s-]+/g, '_');
  const key = keyMap[raw] || keyMap[upper];
  if (key) {
    const val = tApp(activeLang, key);
    if (val && val !== key) return val;
  }
  return raw;
}

function formatEqStability(stability, lang = 'pt') {
  const ptMap = {
    STABLE: tApp(els.langSelect?.value || 'pt', 'eq.stable'),
    UNSTABLE: tApp(els.langSelect?.value || 'pt', 'eq.unstable'),
    NEUTRALLY_STABLE: tApp(els.langSelect?.value || 'pt', 'eq.neutrallyStable'),
    UNKNOWN: 'Indeterminada'
  };
  return lang === 'pt' || !lang ? (ptMap[stability] || stability || '') : (stability || '');
}

function getPhaseCanvasBgMode() {
  const raw = (els.bgSelect?.value || 'dark').toLowerCase();
  if (raw === 'light' || raw === 'transparent') return raw;
  return 'dark';
}

function getPhaseCanvasBgColor() {
  const mode = getPhaseCanvasBgMode();
  if (mode === 'light') return '#ffffff';
  if (mode === 'transparent') return 'transparent';
  return '#0d1117';
}

function updateChrome() {
  if (els.canvas) {
    els.canvas.style.backgroundColor = getPhaseCanvasBgColor();
  }
  drawScene();
}

function drawArrow(sx, sy, angleRad, lenPx, color) {
  const half = lenPx * 0.5;
  const x1 = sx - Math.cos(angleRad) * half;
  const y1 = sy + Math.sin(angleRad) * half;
  const x2 = sx + Math.cos(angleRad) * half;
  const y2 = sy - Math.sin(angleRad) * half;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  const headLen = 4.2;
  const screenAngle = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(screenAngle - 0.52), y2 - headLen * Math.sin(screenAngle - 0.52));
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(screenAngle + 0.52), y2 - headLen * Math.sin(screenAngle + 0.52));
  ctx.stroke();
}

function computeNullclineSegments(evalFn, componentIdx, bounds, res = 160) {
  const [xMin, xMax, yMin, yMax] = bounds;
  const nx = res;
  const ny = res;
  const vals = new Float64Array((nx + 1) * (ny + 1));

  for (let iy = 0; iy <= ny; iy++) {
    const wy = yMin + ((yMax - yMin) * iy) / ny;
    for (let ix = 0; ix <= nx; ix++) {
      const wx = xMin + ((xMax - xMin) * ix) / nx;
      const out = evalFn(wx, wy);
      const v = out[componentIdx];
      vals[iy * (nx + 1) + ix] = Number.isFinite(v) ? v : NaN;
    }
  }

  const at = (ix, iy) => vals[iy * (nx + 1) + ix];
  const gx = (ix) => xMin + ((xMax - xMin) * ix) / nx;
  const gy = (iy) => yMin + ((yMax - yMin) * iy) / ny;
  const interp = (p1x, p1y, v1, p2x, p2y, v2) => {
    const denom = v2 - v1;
    const t = Math.abs(denom) < 1e-15 ? 0.5 : Math.max(0, Math.min(1, -v1 / denom));
    return [p1x + t * (p2x - p1x), p1y + t * (p2y - p1y)];
  };

  const segments = [];
  for (let iy = 0; iy < ny; iy++) {
    for (let ix = 0; ix < nx; ix++) {
      const v00 = at(ix, iy);
      const v10 = at(ix + 1, iy);
      const v11 = at(ix + 1, iy + 1);
      const v01 = at(ix, iy + 1);
      if (!Number.isFinite(v00) || !Number.isFinite(v10) || !Number.isFinite(v11) || !Number.isFinite(v01)) continue;

      const x0 = gx(ix), x1 = gx(ix + 1);
      const y0 = gy(iy), y1 = gy(iy + 1);

      const eBot = ((v00 <= 0 && v10 >= 0) || (v00 >= 0 && v10 <= 0)) ? interp(x0, y0, v00, x1, y0, v10) : null;
      const eRight = ((v10 <= 0 && v11 >= 0) || (v10 >= 0 && v11 <= 0)) ? interp(x1, y0, v10, x1, y1, v11) : null;
      const eTop = ((v01 <= 0 && v11 >= 0) || (v01 >= 0 && v11 <= 0)) ? interp(x0, y1, v01, x1, y1, v11) : null;
      const eLeft = ((v00 <= 0 && v01 >= 0) || (v00 >= 0 && v01 <= 0)) ? interp(x0, y0, v00, x0, y1, v01) : null;

      const edges = [eBot, eRight, eTop, eLeft].filter(Boolean);
      if (edges.length < 2) continue;

      if (edges.length === 2) {
        segments.push([edges[0][0], edges[0][1], edges[1][0], edges[1][1]]);
      } else {
        const cOut = evalFn(0.5 * (x0 + x1), 0.5 * (y0 + y1));
        const vc = cOut[componentIdx];
        const sameAs00 = Number.isFinite(vc) && ((vc >= 0 && v00 >= 0) || (vc <= 0 && v00 <= 0));
        if (sameAs00) {
          if (eBot && eLeft) segments.push([eBot[0], eBot[1], eLeft[0], eLeft[1]]);
          if (eTop && eRight) segments.push([eTop[0], eTop[1], eRight[0], eRight[1]]);
        } else {
          if (eBot && eRight) segments.push([eBot[0], eBot[1], eRight[0], eRight[1]]);
          if (eTop && eLeft) segments.push([eTop[0], eTop[1], eLeft[0], eLeft[1]]);
        }
      }
    }
  }

  return segments;
}

function drawNullclineLevel(evalFn, componentIdx, strokeColor) {
  const worldSegs = computeNullclineSegments(evalFn, componentIdx, state.bounds, 160);
  const segments = [];
  for (let i = 0; i < worldSegs.length; i++) {
    const [wx1, wy1, wx2, wy2] = worldSegs[i];
    const [sx1, sy1] = worldToScreen(wx1, wy1);
    const [sx2, sy2] = worldToScreen(wx2, wy2);
    segments.push({ x1: sx1, y1: sy1, x2: sx2, y2: sy2, used: false });
  }

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.65;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();

  const attachChain = (startSeg, tol) => {
    startSeg.used = true;
    ctx.moveTo(startSeg.x1, startSeg.y1);
    ctx.lineTo(startSeg.x2, startSeg.y2);
    let curX = startSeg.x2;
    let curY = startSeg.y2;

    let extended = true;
    while (extended) {
      extended = false;
      let bestIdx = -1;
      let bestDist = tol;
      let reverseSeg = false;

      for (let j = 0; j < segments.length; j++) {
        const cand = segments[j];
        if (cand.used) continue;
        const dStart = Math.hypot(cand.x1 - curX, cand.y1 - curY);
        if (dStart <= bestDist) {
          bestDist = dStart;
          bestIdx = j;
          reverseSeg = false;
        }
        const dEnd = Math.hypot(cand.x2 - curX, cand.y2 - curY);
        if (dEnd <= bestDist) {
          bestDist = dEnd;
          bestIdx = j;
          reverseSeg = true;
        }
      }

      if (bestIdx >= 0) {
        const chosen = segments[bestIdx];
        chosen.used = true;
        if (!reverseSeg) {
          ctx.lineTo(chosen.x2, chosen.y2);
          curX = chosen.x2;
          curY = chosen.y2;
        } else {
          ctx.lineTo(chosen.x1, chosen.y1);
          curX = chosen.x1;
          curY = chosen.y1;
        }
        extended = true;
      }
    }
  };

  for (let i = 0; i < segments.length; i++) {
    if (!segments[i].used) attachChain(segments[i], 3.2);
  }
  for (let i = 0; i < segments.length; i++) {
    if (!segments[i].used) attachChain(segments[i], 5.5);
  }

  ctx.stroke();
}

function strokeCurveList(list, color, width = 2, opts = {}) {
  const { dash = null, haloColor = null, haloWidth = width + 2.4 } = opts || {};
  const margin = 64;
  const minX = -margin;
  const minY = -margin;
  const maxX = viewport.cssW + margin;
  const maxY = viewport.cssH + margin;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const subpaths = [];
  for (const curve of list || []) {
    if (!curve || !curve.x || !curve.y) continue;
    const n = Number.isFinite(curve.count) ? Math.min(curve.count, curve.x.length, curve.y.length) : Math.min(curve.x.length, curve.y.length);
    if (n < 2) continue;

    let curPath = [];
    let hasDraw = false;
    let prevDrawX = NaN;
    let prevDrawY = NaN;

    let [px, py] = worldToScreen(curve.x[0], curve.y[0]);
    for (let i = 1; i < n; i++) {
      const [cx, cy] = worldToScreen(curve.x[i], curve.y[i]);
      if (Number.isFinite(px) && Number.isFinite(py) && Number.isFinite(cx) && Number.isFinite(cy)) {
        const clipped = clipSegmentToRect(px, py, cx, cy, minX, minY, maxX, maxY);
        if (clipped) {
          const [ax, ay, bx, by] = clipped;
          if (!hasDraw || Math.hypot(ax - prevDrawX, ay - prevDrawY) > 0.5) {
            curPath.push([ax, ay, true]);
          }
          curPath.push([bx, by, false]);
          prevDrawX = bx;
          prevDrawY = by;
          hasDraw = true;
        }
      }
      px = cx;
      py = cy;
    }

    if (curPath.length >= 2) subpaths.push(curPath);
  }

  const emitSubpaths = () => {
    for (const pts of subpaths) {
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const [x, y, isMove] = pts[i];
        if (i === 0 || isMove) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };

  if (haloColor && subpaths.length) {
    ctx.setLineDash([]);
    ctx.strokeStyle = haloColor;
    ctx.lineWidth = haloWidth;
    emitSubpaths();
  }

  if (Array.isArray(dash)) ctx.setLineDash(dash);
  else ctx.setLineDash([]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  emitSubpaths();
  ctx.restore();
}

function drawScene() {
  const { cssW: w, cssH: h } = syncCanvasSize();
  const [xMin, xMax, yMin, yMax] = state.bounds;
  const bgMode = getPhaseCanvasBgMode();
  const isLight = bgMode === 'light';

  ctx.clearRect(0, 0, w, h);
  if (bgMode === 'dark') {
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, w, h);
  } else if (bgMode === 'light') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
  }

  const gridColor = isLight ? '#e2e8f0' : bgMode === 'transparent' ? 'rgba(148, 163, 184, 0.22)' : '#162032';
  const axisColor = isLight ? 'rgba(2, 132, 199, 0.75)' : 'rgba(56, 189, 248, 0.58)';
  const arrowColor = isLight ? 'rgba(51, 65, 85, 0.55)' : 'rgba(148, 163, 184, 0.42)';
  const tickColor = isLight ? '#475569' : '#64748b';

  const colsTicks = 10;
  const rowsTicks = 10;
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.font = '10px system-ui, sans-serif';
  ctx.fillStyle = tickColor;

  for (let i = 0; i <= colsTicks; i++) {
    const gx = (w * i) / colsTicks;
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
    const wx = xMin + ((xMax - xMin) * i) / colsTicks;
    ctx.fillText(wx.toFixed(2), gx + 2, h - 4);
  }

  for (let j = 0; j <= rowsTicks; j++) {
    const gy = (h * j) / rowsTicks;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
    const wy = yMax - ((yMax - yMin) * j) / rowsTicks;
    ctx.fillText(wy.toFixed(2), 4, gy + 11);
  }

  ctx.strokeStyle = axisColor;
  ctx.lineWidth = 1.4;
  if (xMin <= 0 && xMax >= 0) {
    const [zx] = worldToScreen(0, 0);
    ctx.beginPath();
    ctx.moveTo(zx, 0);
    ctx.lineTo(zx, h);
    ctx.stroke();
  }
  if (yMin <= 0 && yMax >= 0) {
    const [, zy] = worldToScreen(0, 0);
    ctx.beginPath();
    ctx.moveTo(0, zy);
    ctx.lineTo(w, zy);
    ctx.stroke();
  }

  if (state.fieldData) {
    const { px, py, dx, dy } = state.fieldData;
    const spanX = xMax - xMin || 1;
    const spanY = yMax - yMin || 1;
    for (let i = 0; i < px.length; i++) {
      const vx = dx[i] / spanX;
      const vy = dy[i] / spanY;
      const mag = Math.hypot(vx, vy);
      if (!Number.isFinite(mag) || mag < 1e-12) continue;
      const angle = Math.atan2(vy, vx);
      const [sx, sy] = worldToScreen(px[i], py[i]);
      drawArrow(sx, sy, angle, 12, arrowColor);
    }
  }

  if (els.chkNullclines?.checked && state.evalSys) {
    drawNullclineLevel(state.evalSys, 0, isLight ? '#ca8a04' : '#facc15');
    drawNullclineLevel(state.evalSys, 1, isLight ? '#a21caf' : '#c026d3');
  }

  strokeCurveList(state.separatrices.stable, '#34d399', 2.5, { haloColor: 'rgba(2, 6, 23, 0.72)', haloWidth: 4.8 });
  strokeCurveList(state.separatrices.unstable, '#f43f5e', 2.5, { dash: [7, 4], haloColor: 'rgba(2, 6, 23, 0.72)', haloWidth: 4.8 });
  strokeCurveList(state.trajectories, '#60a5fa', 1.8);

  for (const traj of state.trajectories) {
    if (!Number.isFinite(traj?.x0) || !Number.isFinite(traj?.y0)) continue;
    const [sx0, sy0] = worldToScreen(traj.x0, traj.y0);
    if (sx0 >= -10 && sx0 <= w + 10 && sy0 >= -10 && sy0 <= h + 10) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx0, sy0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  const lang = els.langSelect?.value || 'pt';
  for (const eq of state.equilibria) {
    const [sx, sy] = worldToScreen(eq.x, eq.y);
    if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

    ctx.fillStyle = eq.type === 'SADDLE' ? '#f97316' : '#22c55e';
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();

    const label = `(${eq.x.toFixed(2)}, ${eq.y.toFixed(2)}) ${formatEqType(eq.type, lang)}`;
    ctx.font = '10px system-ui, sans-serif';
    const textW = ctx.measureText(label).width;
    const tx = sx + 8 + textW > w ? sx - 8 - textW : sx + 8;
    const ty = sy - 6 < 12 ? sy + 14 : sy - 6;

    ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.85)' : 'rgba(13, 17, 23, 0.85)';
    ctx.fillRect(tx - 2, ty - 9, textW + 4, 12);
    ctx.fillStyle = isLight ? '#0f172a' : '#e2e8f0';
    ctx.fillText(label, tx, ty);
  }
}

function computeVectorFieldData(evalSys, bounds, density = FIELD_DENSITY) {
  const [xMin, xMax, yMin, yMax] = bounds;
  const cols = Math.max(4, density);
  const rows = Math.max(4, density);
  const total = cols * rows;

  const px = new Float64Array(total);
  const py = new Float64Array(total);
  const dx = new Float64Array(total);
  const dy = new Float64Array(total);

  let idx = 0;
  for (let r = 0; r < rows; r++) {
    const y = yMin + ((yMax - yMin) * (r + 0.5)) / rows;
    for (let c = 0; c < cols; c++) {
      const x = xMin + ((xMax - xMin) * (c + 0.5)) / cols;
      const [vx, vy] = evalSys(x, y);
      px[idx] = x;
      py[idx] = y;
      dx[idx] = Number.isFinite(vx) ? vx : 0;
      dy[idx] = Number.isFinite(vy) ? vy : 0;
      idx += 1;
    }
  }

  return { cols, rows, px, py, dx, dy };
}

function getEffectiveTimeWindow(bounds) {
  const rawMin = Number(els.tmin.value);
  const rawMax = Number(els.tmax.value);
  const baseMin = Number.isFinite(rawMin) ? rawMin : -10;
  const baseMax = Number.isFinite(rawMax) ? rawMax : 20;
  const safeMin = Math.min(baseMin, 0);
  const safeMax = Math.max(baseMax, 0);

  const [xMin, xMax, yMin, yMax] = bounds;
  const span = Math.max(Math.abs(xMax - xMin), Math.abs(yMax - yMin), 1e-6);
  const zoomOutScale = Math.max(1, span / 10);
  const tMultiplier = Math.min(8, Math.pow(zoomOutScale, 0.55));

  return {
    tMin: safeMin * tMultiplier,
    tMax: safeMax * tMultiplier,
    span
  };
}

function integrateTrajectoryAt(evalSys, x0, y0, bounds, { tMinOverride = null, tMaxOverride = null } = {}) {
  const win = getEffectiveTimeWindow(bounds);
  const tMin = tMinOverride !== null ? Math.min(win.tMin, tMinOverride) : win.tMin;
  const tMax = tMaxOverride !== null ? Math.max(win.tMax, tMaxOverride) : win.tMax;
  const tSpan = Math.max(1, Math.abs(tMax - tMin));

  const viewMaxStep = Math.min(0.08, Math.max(1e-4, win.span * 0.005));
  const globalMaxStep = Math.min(0.5, Math.max(0.05, tSpan * 0.004));
  const maxCoord = Math.max(1e6, win.span * 1000);
  const maxIterations = Math.min(20000, Math.round(12000 * Math.max(1, tSpan / 30)));

  const traj = integrateBidirectional2D(evalSys, x0, y0, {
    tMin,
    tMax,
    bounds: null,
    viewBounds: bounds,
    clipToBounds: false,
    maxStep: globalMaxStep,
    viewMaxStep,
    maxCoord,
    maxIterations
  });

  if (traj) {
    traj.x0 = x0;
    traj.y0 = y0;
  }
  return traj;
}

function getTrajectoryTimeSpan(traj) {
  if (!traj || !traj.t || traj.t.length < 2) return 0;
  const n = Number.isFinite(traj.count) ? Math.min(traj.count, traj.t.length) : traj.t.length;
  return Math.abs(traj.t[n - 1] - traj.t[0]);
}

function recomputeTrajectoriesForViewport({ preservePreviousSpan = true } = {}) {
  if (!state.evalSys || !state.trajectories.length) return;
  const bounds = state.bounds;

  const next = [];
  for (const oldTraj of state.trajectories) {
    const x0 = Number.isFinite(oldTraj?.x0) ? oldTraj.x0 : oldTraj?.x?.[0];
    const y0 = Number.isFinite(oldTraj?.y0) ? oldTraj.y0 : oldTraj?.y?.[0];
    if (!Number.isFinite(x0) || !Number.isFinite(y0)) {
      next.push(oldTraj);
      continue;
    }

    const oldLen = oldTraj?.t?.length ?? 0;
    const oldTMin = preservePreviousSpan && oldLen > 0 ? oldTraj.t[0] : null;
    const oldTMax = preservePreviousSpan && oldLen > 0 ? oldTraj.t[oldLen - 1] : null;

    const updated = integrateTrajectoryAt(state.evalSys, x0, y0, bounds, {
      tMinOverride: oldTMin,
      tMaxOverride: oldTMax
    });

    if (!updated || updated.count < 2) {
      next.push(oldTraj);
      continue;
    }

    const oldSpan = getTrajectoryTimeSpan(oldTraj);
    const newSpan = getTrajectoryTimeSpan(updated);
    const endedNaturally =
      (updated.backwardReason === 'REACHED_TARGET' || updated.backwardReason === 'SINGULARITY') &&
      (updated.forwardReason === 'REACHED_TARGET' || updated.forwardReason === 'SINGULARITY');

    if (!preservePreviousSpan || newSpan >= oldSpan * 0.95 || endedNaturally) {
      next.push(updated);
    } else {
      next.push(oldTraj);
    }
  }

  state.trajectories = next;
}

function refreshField({ clearAnalysis = false, syncBoundsFromForm = false, recomputeCurves = false } = {}) {
  state.generationId = pool.nextGeneration();

  if (syncBoundsFromForm) {
    const formBounds = readBoundsFromInputs();
    if (!setBounds(formBounds, { syncInputs: false })) {
      els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.invalidBounds');
      return false;
    }
  }

  state.model = readCurrentModelFromForm();

  if (clearAnalysis) {
    state.trajectories = [];
    state.equilibria = [];
    state.separatrices = { stable: [], unstable: [] };
  }

  try {
    state.evalSys = compileSystem2D(state.model);
    state.fieldData = computeVectorFieldData(state.evalSys, state.bounds, FIELD_DENSITY);

    if (recomputeCurves && !clearAnalysis && state.trajectories.length > 0) {
      recomputeTrajectoriesForViewport({ preservePreviousSpan: false });
    }

    drawScene();
    els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.ready');
    return true;
  } catch (err) {
    state.evalSys = null;
    els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.evalError', { err: err.message });
    return false;
  }
}

function plotTrajectoryAt(x0, y0) {
  try {
    if (!state.evalSys) {
      state.model = readCurrentModelFromForm();
      state.evalSys = compileSystem2D(state.model);
    }

    const traj = integrateTrajectoryAt(state.evalSys, x0, y0, state.bounds);
    if (traj && traj.x && traj.y && traj.x.length > 0) {
      state.trajectories.push(traj);
      drawScene();
      const nPts = traj.count ?? traj.x.length;
      els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.trajPlotted', { x: x0.toFixed(3), y: y0.toFixed(3), n: nPts, bwd: traj.backwardReason, fwd: traj.forwardReason });
    } else {
      els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.noValidPoints', { x: x0.toFixed(3), y: y0.toFixed(3) });
    }
  } catch (err) {
    els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.trajError', { err: err.message });
  }
}

async function handleFindEquilibria() {
  const gen = state.generationId;
  try {
    const res = await pool.run(
      { type: 'equilibria', model: readCurrentModelFromForm(), bounds: [...state.bounds] },
      gen
    );
    if (res && !res.stale && gen === state.generationId) {
      state.equilibria = res.equilibria || [];
      drawScene();
      els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.eqFound', { n: state.equilibria.length });
    }
  } catch (err) {
    els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.eqError', { err: err.message });
  }
}


let viewportRecalcTimer = null;
let viewportRecalcSeq = 0;
function recalculateAnalysisForViewport() {
  const seq = ++viewportRecalcSeq;
  clearTimeout(viewportRecalcTimer);
  viewportRecalcTimer = setTimeout(async () => {
    if (!state.evalSys || seq !== viewportRecalcSeq) return;
    const hasSep =
      (state.separatrices?.stable?.length || 0) > 0 ||
      (state.separatrices?.unstable?.length || 0) > 0;
    if (hasSep && typeof handleComputeSeparatrices === 'function') {
      const boundsSnapshot = JSON.stringify(state.bounds);
      await handleComputeSeparatrices();
      if (seq !== viewportRecalcSeq || JSON.stringify(state.bounds) !== boundsSnapshot) {
        return;
      }
    }
  }, 220);
}

async function handleComputeSeparatrices() {
  const gen = state.generationId;
  const model = readCurrentModelFromForm();
  const bounds = [...state.bounds];

  try {
    if (!state.equilibria.length) {
      const eqRes = await pool.run({ type: 'equilibria', model, bounds }, gen);
      if (eqRes && !eqRes.stale && gen === state.generationId) {
        state.equilibria = eqRes.equilibria || [];
      }
    }

    const sepRes = await pool.run(
      {
        type: 'separatrices',
        model,
        equilibria: state.equilibria,
        bounds,
        tMax: Math.max(10, Math.abs(Number(els.tmax.value) || 25))
      },
      gen
    );

    if (sepRes && !sepRes.stale && gen === state.generationId) {
      state.separatrices = {
        stable: sepRes.stable || [],
        unstable: sepRes.unstable || []
      };
      drawScene();
      const total = state.separatrices.stable.length + state.separatrices.unstable.length;
      els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.sepFound', { n: total });
    }
  } catch (err) {
    els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.sepError', { err: err.message });
  }
}

function resetModalChrome() {
  const backdrop = els.modalBackdrop;
  const dialog = backdrop?.querySelector('.modal-card') || els.modalBody?.parentElement;
  const header = backdrop?.querySelector('.modal-header') || els.modalTitle?.parentElement;
  if (backdrop) {
    backdrop.style.background = '';
    backdrop.style.pointerEvents = '';
  }
  if (dialog) {
    dialog.style.pointerEvents = '';
    dialog.style.position = '';
    dialog.style.left = '';
    dialog.style.right = '';
    dialog.style.top = '';
    dialog.style.bottom = '';
    dialog.style.margin = '';
    dialog.style.width = '';
    dialog.style.maxWidth = '';
    dialog.style.maxHeight = '';
    dialog.style.display = '';
    dialog.style.flexDirection = '';
    dialog.style.zIndex = '';
    dialog.style.boxShadow = '';
  }
  if (header) {
    header.style.cursor = '';
    header.onmousedown = null;
    header.querySelectorAll('[data-studio-toggle="1"]').forEach((el) => el.remove());
  }
}

function openModal(title, renderFn) {
  if (typeof activeModalCleanup === 'function') {
    activeModalCleanup();
    activeModalCleanup = null;
  }
  resetModalChrome();
  els.modalTitle.textContent = title;
  els.modalBody.innerHTML = '';
  renderFn(els.modalBody);
  els.modalBackdrop.hidden = false;
}

function closeModal() {
  if (typeof activeModalCleanup === 'function') {
    activeModalCleanup();
    activeModalCleanup = null;
  }
  els.modalBackdrop.hidden = true;
  els.modalBody.innerHTML = '';
}

function renderSingleEquilibriumDetail(container, eq, lang = 'pt') {
  const card = document.createElement('div');
  card.className = 'eq-card';

  const evs = eq.eigenvalues || [];
  let eigsText = '—';
  if (evs.length === 2 && Math.abs(evs[0].imag) > 1e-9) {
    const r = evs[0].real.toFixed(4);
    const im = Math.abs(evs[0].imag).toFixed(4);
    eigsText = `${r} + ${im}i, ${r} - ${im}i`;
  } else if (evs.length) {
    eigsText = evs
      .map((ev) => (Math.abs(ev.imag) > 1e-9 ? `${ev.real.toFixed(4)} + ${ev.imag.toFixed(4)}i` : ev.real.toFixed(4)))
      .join(', ');
  }

  let vecsText = tApp(els.langSelect?.value || 'pt', 'eq.complexVecs');
  if (Array.isArray(eq.eigenvectors) && eq.eigenvectors.length) {
    vecsText = eq.eigenvectors
      .map((v, idx) => `v${idx + 1} = (${v[0].toFixed(3)}, ${v[1].toFixed(3)})`)
      .join('  |  ');
  }

  const j = eq.jacobian || [[0, 0], [0, 0]];
  const f00 = Number(j[0][0]).toFixed(4).padStart(8, ' ');
  const f01 = Number(j[0][1]).toFixed(4).padStart(8, ' ');
  const f10 = Number(j[1][0]).toFixed(4).padStart(8, ' ');
  const f11 = Number(j[1][1]).toFixed(4).padStart(8, ' ');

  const activeLang = lang || els.langSelect?.value || 'en';
  card.textContent = [
    `${tApp(activeLang, 'eq.pointLabel')} (${eq.x.toFixed(5)}, ${eq.y.toFixed(5)}) — ${formatEqType(eq.type, activeLang)} [${formatEqStability(eq.stability, activeLang)}]`,
    tApp(activeLang, 'eq.metricsLine', { trace: eq.trace.toFixed(5), det: eq.det.toFixed(5), disc: eq.discriminant.toFixed(5) }),
    `${tApp(activeLang, 'eq.eigenvaluesLabel')} ${eigsText}`,
    `${tApp(activeLang, 'eq.eigenvectorsLabel')} ${vecsText}`,
    '',
    tApp(activeLang, 'eq.jacobianLabel'),
    `    ⎡ ${f00}   ${f01} ⎤`,
    `J = ⎢ ${f10}   ${f11} ⎥`,
    `    ⎣                     ⎦`
  ].join('\n');
  container.appendChild(card);
}

async function inspectNearestEquilibriumAt(wx, wy) {
  const gen = state.generationId;
  const model = readCurrentModelFromForm();
  const bounds = [...state.bounds];

  try {
    let candidates = state.equilibria;
    if (!candidates || !candidates.length) {
      const res = await pool.run({ type: 'equilibria', model, bounds }, gen);
      if (res && !res.stale && gen === state.generationId) {
        candidates = res.equilibria || [];
        state.equilibria = candidates;
        drawScene();
      }
    }

    if (!candidates || !candidates.length) {
      els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.noEqInWindow');
      return;
    }

    let best = candidates[0];
    let bestDist = Math.hypot(best.x - wx, best.y - wy);
    for (let i = 1; i < candidates.length; i++) {
      const c = candidates[i];
      const d = Math.hypot(c.x - wx, c.y - wy);
      if (d < bestDist) {
        best = c;
        bestDist = d;
      }
    }

    const lang = els.langSelect?.value || 'pt';
    els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.nearestEq', { x: best.x.toFixed(3), y: best.y.toFixed(3), type: formatEqType(best.type, lang) });
    openModal(tApp(els.langSelect?.value || 'pt', 'modal.inspectEq'), (container) => {
      renderSingleEquilibriumDetail(container, best, lang);
    });
  } catch (err) {
    els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.inspectEqError', { err: err.message });
  }
}

window.__pplaneXOpenInfoSection = (section = 'about') => {
  openInfoSuiteModal(section);
};

function openInfoSuiteModal(initialSection = 'about') {
  const lang = els.langSelect?.value || 'pt';
  const titles = {
    about: tApp(lang, 'modal.about'),
    models: tApp(lang, 'modal.models'),
    features: tApp(lang, 'modal.features')
  };

  openModal(titles[initialSection] || tApp(lang, 'modal.infoFallback'), (container) => {
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '12px';

    const tabs = document.createElement('div');
    tabs.style.display = 'flex';
    tabs.style.gap = '8px';
    tabs.style.flexWrap = 'wrap';

    const bodyBox = document.createElement('div');
    bodyBox.style.display = 'flex';
    bodyBox.style.flexDirection = 'column';
    bodyBox.style.gap = '10px';
    bodyBox.style.maxHeight = '62vh';
    bodyBox.style.overflowY = 'auto';

    const renderSection = (section) => {
      els.modalTitle.textContent = titles[section] || tApp(lang, 'modal.infoFallback');
      bodyBox.innerHTML = '';

      tabs.querySelectorAll('button').forEach((b) => {
        const active = b.dataset.section === section;
        b.style.background = active ? '#1f6feb' : '#21262d';
        b.style.color = active ? '#ffffff' : '#cbd5e1';
      });

      if (section === 'about') {
        const tribute = typeof getTribute === 'function' ? getTribute(lang) : '';
        const p1 = document.createElement('p');
        p1.textContent = tApp(lang, 'modal.aboutP1');
        const p2 = document.createElement('p');
        p2.textContent = tApp(lang, 'modal.aboutP2');
        bodyBox.append(p1, p2);
        if (tribute) {
          const quote = document.createElement('blockquote');
          quote.style.margin = '4px 0 0';
          quote.style.padding = '8px 12px';
          quote.style.borderLeft = '3px solid #38bdf8';
          quote.style.background = 'rgba(15, 23, 42, 0.55)';
          quote.textContent = typeof tribute === 'string' ? tribute : (tribute.text || JSON.stringify(tribute));
          bodyBox.appendChild(quote);
        }
        const polkingText = typeof getTributePolking === 'function' ? getTributePolking(lang) : '';
        if (polkingText) {
          const pPolking = document.createElement('p');
          pPolking.style.margin = '4px 0 0';
          pPolking.style.fontSize = '12.5px';
          pPolking.style.color = '#94a3b8';
          pPolking.textContent = polkingText;
          bodyBox.appendChild(pPolking);
        }
      } else if (section === 'models') {
          const guideBar = document.createElement('div');
          guideBar.style.display = 'flex';
          guideBar.style.alignItems = 'center';
          guideBar.style.justifyContent = 'space-between';
          guideBar.style.gap = '8px';
          guideBar.style.flexWrap = 'wrap';

          const langPicker = document.createElement('select');
          langPicker.className = 'select-compact';
          GUIDE_LANGS.forEach((code) => {
            const opt = document.createElement('option');
            opt.value = code;
            opt.textContent = `${getGuideFlag(code)} ${code.toUpperCase()}`;
            langPicker.appendChild(opt);
          });
          langPicker.value = resolveGuideLang(els.langSelect?.value || lang);

          const mdBox = document.createElement('div');
          mdBox.style.padding = '8px 10px';
          mdBox.style.border = '1px solid rgba(148, 163, 184, 0.22)';
          mdBox.style.borderRadius = '8px';
          mdBox.textContent = tApp(els.langSelect?.value || 'en', 'modal.loadingGuide');

          const loadGuideMd = async (code) => {
            const res = await fetchModelGuideMarkdown(code);
            if (res.markdown) {
              renderMarkdownToElement(mdBox, res.markdown);
            } else {
              mdBox.textContent = tApp(lang, 'modal.guideUnavailable');
            }
          };

          langPicker.addEventListener('change', () => {
            const chosen = langPicker.value;
            if (els.langSelect) {
              const opts = Array.from(els.langSelect.options || []);
              const shortCode = chosen === 'pt-br' ? 'pt' : chosen === 'zh-cn' ? 'zh' : chosen;
              const match = opts.find((o) => String(o.value).toLowerCase() === chosen)
                || opts.find((o) => String(o.value).toLowerCase() === shortCode);
              if (match && els.langSelect.value !== match.value) {
                els.langSelect.value = match.value;
                els.langSelect.dispatchEvent(new Event('change', { bubbles: true }));
              }
            }
            loadGuideMd(chosen);
          });
          guideBar.append(langPicker);
          bodyBox.append(guideBar, mdBox);
          loadGuideMd(langPicker.value);

} else {
        const list = document.createElement('ul');
        list.style.margin = '0';
        list.style.paddingLeft = '18px';
        list.style.display = 'flex';
        list.style.flexDirection = 'column';
        list.style.gap = '6px';
        const items = [
          tApp(lang, 'feat.1'),
          'Roda do mouse ou clique do meio (Shift+meio para afastar): zoom focal mantendo o ponto sob o cursor fixo.',
          tApp(lang, 'feat.2'),
          tApp(lang, 'feat.3'),
          tApp(lang, 'feat.4'),
          tApp(lang, 'feat.5'),
          tApp(lang, 'feat.6'),
          tApp(lang, 'feat.7'),
          tApp(lang, 'feat.8')
        ];
        items.forEach((txt) => {
          const li = document.createElement('li');
          li.textContent = txt;
          list.appendChild(li);
        });
        bodyBox.appendChild(list);
      }
    };

    ['about', 'models', 'features'].forEach((sec) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.section = sec;
      btn.className = 'btn btn-sm';
      btn.textContent = tApp(lang, sec === 'about' ? 'modal.about' : sec === 'models' ? 'modal.models' : 'modal.features');
      btn.addEventListener('click', () => renderSection(sec));
      tabs.appendChild(btn);
    });

    container.append(tabs, bodyBox);
    renderSection(initialSection);
  });
}

function openTimeseriesModal() {
  const varX = (els.varX && els.varX.value.trim()) || 'x';
  const varY = (els.varY && els.varY.value.trim()) || 'y';
  const tMin = Number(els.tmin && els.tmin.value);
  const tMax = Number(els.tmax && els.tmax.value);
  const rawTrajs = Array.isArray(state.trajectories) ? state.trajectories : [];

  openModal(tApp(els.langSelect?.value || 'pt', 'modal.timeseries', { x: varX, y: varY }), (container) => {
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '12px';

    if (!rawTrajs.length) {
      container.innerHTML = tApp(els.langSelect?.value || 'pt', 'ts.empty');
      return;
    }

    const isSeq = (v) => v && typeof v === 'object' && typeof v.length === 'number';
    const palette = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#fb923c', '#c084fc', '#2dd4bf', '#f87171'];

    const seriesList = rawTrajs
      .map((tr, idx) => {
        const cx = isSeq(tr?.x) ? tr.x : null;
        const cy = isSeq(tr?.y) ? tr.y : null;
        const ct = isSeq(tr?.t) ? tr.t : null;
        const ts = [];
        const xs = [];
        const ys = [];

        if (cx && cy) {
          const declaredCount = tr && Number.isFinite(Number(tr.count)) && Number(tr.count) > 0
            ? Number(tr.count)
            : Infinity;
          const len = Math.min(declaredCount, cx.length, cy.length);

          for (let i = 0; i < len; i++) {
            const xv = Number(cx[i]);
            const yv = Number(cy[i]);
            let tv = ct && i < ct.length ? Number(ct[i]) : NaN;
            if (!Number.isFinite(tv)) {
              tv = Number.isFinite(tMin) && Number.isFinite(tMax) && len > 1
                ? tMin + ((tMax - tMin) * i) / (len - 1)
                : i;
            }
            if (Number.isFinite(tv) && Number.isFinite(xv) && Number.isFinite(yv)) {
              ts.push(tv);
              xs.push(xv);
              ys.push(yv);
            }
          }
        }

        const x0Num = Number.isFinite(tr?.x0) ? tr.x0 : xs[0];
        const y0Num = Number.isFinite(tr?.y0) ? tr.y0 : ys[0];
        const label = Number.isFinite(x0Num) && Number.isFinite(y0Num)
          ? `Traj ${idx + 1} (${x0Num.toFixed(2)}, ${y0Num.toFixed(2)})`
          : `Traj ${idx + 1}`;

        return {
          id: idx + 1,
          label,
          color: palette[idx % palette.length],
          ts,
          xs,
          ys
        };
      })
      .filter((s) => s.ts.length > 1);

    if (!seriesList.length) {
      container.innerHTML = tApp(els.langSelect?.value || 'pt', 'ts.noValid');
      return;
    }

    const downloadCsv = (filename, csvText) => {
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    const buildSingleVarCsv = (pickArr, colName) => {
      const rows = [`trajectory,t,${colName}`];
      seriesList.forEach((s) => {
        const arr = pickArr(s);
        for (let i = 0; i < s.ts.length; i++) {
          rows.push(`${s.id},${s.ts[i]},${arr[i]}`);
        }
      });
      return rows.join('\n');
    };

    const buildCombinedCsv = () => {
      const rows = [`trajectory,t,${varX},${varY}`];
      seriesList.forEach((s) => {
        for (let i = 0; i < s.ts.length; i++) {
          rows.push(`${s.id},${s.ts[i]},${s.xs[i]},${s.ys[i]}`);
        }
      });
      return rows.join('\n');
    };

    const topBar = document.createElement('div');
    topBar.style.display = 'flex';
    topBar.style.flexWrap = 'wrap';
    topBar.style.alignItems = 'center';
    topBar.style.justifyContent = 'space-between';
    topBar.style.gap = '8px';

    const btnGroup = document.createElement('div');
    btnGroup.style.display = 'flex';
    btnGroup.style.flexWrap = 'wrap';
    btnGroup.style.gap = '6px';

    const makeCsvBtn = (text, onClick) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-secondary';
      b.textContent = text;
      b.style.padding = '5px 10px';
      b.style.fontSize = '12px';
      b.style.fontWeight = '600';
      b.style.background = '#1e293b';
      b.style.color = '#f8fafc';
      b.style.border = '1px solid #475569';
      b.style.borderRadius = '6px';
      b.style.cursor = 'pointer';
      b.addEventListener('click', onClick);
      return b;
    };

    const activeTsLang = els.langSelect?.value || 'en';
    btnGroup.append(
      makeCsvBtn(tApp(activeTsLang, 'ts.exportVarCsv', { v: varX }), () => downloadCsv(`serie_${varX}_vs_t.csv`, buildSingleVarCsv((s) => s.xs, varX))),
      makeCsvBtn(tApp(activeTsLang, 'ts.exportVarCsv', { v: varY }), () => downloadCsv(`serie_${varY}_vs_t.csv`, buildSingleVarCsv((s) => s.ys, varY))),
      makeCsvBtn(tApp(activeTsLang, 'ts.exportAllCsv'), () => downloadCsv(`series_${varX}_${varY}_vs_t.csv`, buildCombinedCsv()))
    );

    topBar.append(btnGroup);
    container.appendChild(topBar);

    const makeAxisTicks = (minV, maxV, count = 4) => {
      if (!Number.isFinite(minV) || !Number.isFinite(maxV)) return [0];
      if (Math.abs(maxV - minV) < 1e-12) return [0];
      const step = (maxV - minV) / count;
      const ticks = [];
      for (let i = 0; i <= count; i++) {
        const raw = minV + i * step;
        ticks.push(Math.abs(raw) < 1e-4 ? 0 : raw);
      }
      return ticks;
    };

    const fmtTick = (v, span = 1) => {
      if (!Number.isFinite(v)) return '';
      const eps = Math.max(1e-4, span * 1e-3);
      if (Math.abs(v) <= eps) return '0';
      if (Math.abs(v) >= 1000 || Math.abs(v) < 0.01) return v.toExponential(1);
      return Number(v.toFixed(2)).toString();
    };

    const xPalette = ['#38bdf8', '#22d3ee', '#60a5fa', '#34d399'];
    const yPalette = ['#f472b6', '#fb7185', '#facc15', '#c084fc'];

    const renderSinglePlot = (labelText, pickValues, varKind) => {
      const card = document.createElement('div');
      card.style.border = '1px solid rgba(148, 163, 184, 0.25)';
      card.style.borderRadius = '8px';
      card.style.padding = '8px 10px';
      card.style.background = 'rgba(15, 23, 42, 0.65)';

      const title = document.createElement('div');
      title.textContent = labelText;
      title.style.fontSize = '12px';
      title.style.fontWeight = '600';
      title.style.marginBottom = '6px';
      title.style.color = '#e2e8f0';

      const plotCanvas = document.createElement('canvas');
      plotCanvas.width = 640;
      plotCanvas.height = 190;
      plotCanvas.style.width = '100%';
      plotCanvas.style.height = '190px';
      plotCanvas.style.display = 'block';

      card.append(title, plotCanvas);
      container.appendChild(card);

      const pctx = plotCanvas.getContext('2d');
      const W = plotCanvas.width;
      const H = plotCanvas.height;
      const padL = 52;
      const padR = 16;
      const padT = 12;
      const padB = 28;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      let tLo = Infinity, tHi = -Infinity, vLo = Infinity, vHi = -Infinity;
      seriesList.forEach((s) => {
        const arr = pickValues(s);
        for (let i = 0; i < s.ts.length; i++) {
          const tv = s.ts[i];
          const vv = arr[i];
          if (tv < tLo) tLo = tv;
          if (tv > tHi) tHi = tv;
          if (vv < vLo) vLo = vv;
          if (vv > vHi) vHi = vv;
        }
      });

      if (!Number.isFinite(tLo) || !Number.isFinite(tHi) || Math.abs(tHi - tLo) < 1e-12) {
        tLo = 0;
        tHi = 1;
      }
      if (!Number.isFinite(vLo) || !Number.isFinite(vHi)) {
        vLo = -1;
        vHi = 1;
      }
      if (Math.abs(vHi - vLo) < 1e-12) {
        vLo -= 1;
        vHi += 1;
      } else {
        const margin = 0.08 * (vHi - vLo);
        vLo -= margin;
        vHi += margin;
      }

      const tSpan = Math.max(1e-9, tHi - tLo);
      const vSpan = Math.max(1e-9, vHi - vLo);
      const toX = (t) => padL + ((t - tLo) / tSpan) * plotW;
      const toY = (v) => padT + plotH - ((v - vLo) / vSpan) * plotH;

      pctx.clearRect(0, 0, W, H);
      const yTicks = makeAxisTicks(vLo, vHi, 4);
      const tTicks = makeAxisTicks(tLo, tHi, 6);

      pctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      pctx.lineWidth = 1;
      yTicks.forEach((yv) => {
        const py = toY(yv);
        pctx.beginPath();
        pctx.moveTo(padL, py);
        pctx.lineTo(padL + plotW, py);
        pctx.stroke();
      });
      tTicks.forEach((tv) => {
        const px = toX(tv);
        pctx.beginPath();
        pctx.moveTo(px, padT);
        pctx.lineTo(px, padT + plotH);
        pctx.stroke();
      });

      if (vLo <= 0 && vHi >= 0) {
        const yZero = toY(0);
        pctx.save();
        pctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
        pctx.setLineDash([4, 4]);
        pctx.beginPath();
        pctx.moveTo(padL, yZero);
        pctx.lineTo(padL + plotW, yZero);
        pctx.stroke();
        pctx.restore();
      }

      pctx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
      pctx.lineWidth = 1.2;
      pctx.beginPath();
      pctx.moveTo(padL, padT);
      pctx.lineTo(padL, padT + plotH);
      pctx.lineTo(padL + plotW, padT + plotH);
      pctx.stroke();

      pctx.fillStyle = '#cbd5e1';
      pctx.font = '10px sans-serif';
      pctx.textAlign = 'right';
      pctx.textBaseline = 'middle';
      yTicks.forEach((yv) => pctx.fillText(fmtTick(yv, vSpan), padL - 6, toY(yv)));

      pctx.textAlign = 'center';
      pctx.textBaseline = 'top';
      tTicks.forEach((tv) => pctx.fillText(fmtTick(tv, tSpan), toX(tv), padT + plotH + 5));

      pctx.fillStyle = '#94a3b8';
      pctx.font = '11px sans-serif';
      pctx.fillText('t', padL + plotW / 2, H - 12);

      seriesList.forEach((s, sIdx) => {
        const arr = pickValues(s);
        const pal = varKind === 'y' ? yPalette : xPalette;
        pctx.strokeStyle = pal[sIdx % pal.length];
        pctx.lineWidth = 1.8;
        pctx.beginPath();
        let started = false;
        for (let i = 0; i < s.ts.length; i++) {
          const px = toX(s.ts[i]);
          const py = toY(arr[i]);
          if (!Number.isFinite(px) || !Number.isFinite(py)) {
            started = false;
            continue;
          }
          if (!started) {
            pctx.moveTo(px, py);
            started = true;
          } else {
            pctx.lineTo(px, py);
          }
        }
        pctx.stroke();
      });
    };

    renderSinglePlot(`${varX}(t) vs. t`, (s) => s.xs, 'x');
    renderSinglePlot(`${varY}(t) vs. t`, (s) => s.ys, 'y');
  });
}

function openStudioModal() {
  const currentParams = parseParams(els.paramsInput.value);
  const keys = Object.keys(currentParams);

  openModal(tApp(els.langSelect?.value || 'pt', 'modal.sliders'), (container) => {
    const backdrop = els.modalBackdrop;
    const dialog = backdrop.querySelector('.modal-card') || container.parentElement;
    const header = backdrop.querySelector('.modal-header') || els.modalTitle.parentElement;
    const leftPanel = document.querySelector('.sidebar, .controls-panel, aside');

    const getCompactWidthPx = () => {
      const panelWidth = leftPanel ? leftPanel.getBoundingClientRect().width : 290;
      return Math.max(220, Math.min(290, Math.round(panelWidth - 24)));
    };

    let expanded = false;
    const wideWidth = '480px';

    const applyBoxSizing = () => {
      if (!dialog) return;
      const compactPx = getCompactWidthPx();
      dialog.style.pointerEvents = 'auto';
      dialog.style.position = 'fixed';
      dialog.style.left = '12px';
      dialog.style.bottom = '28px';
      dialog.style.right = 'auto';
      dialog.style.top = 'auto';
      dialog.style.margin = '0';
      dialog.style.width = expanded ? wideWidth : `${compactPx}px`;
      dialog.style.maxWidth = '90vw';
      dialog.style.maxHeight = '65vh';
      dialog.style.display = 'flex';
      dialog.style.flexDirection = 'column';
      dialog.style.zIndex = '40';
      dialog.style.boxShadow = '0 14px 36px rgba(0, 0, 0, 0.55)';
    };

    backdrop.style.background = 'transparent';
    backdrop.style.pointerEvents = 'none';
    applyBoxSizing();

    container.style.overflowY = 'auto';
    container.style.flex = '1';
    container.style.maxHeight = 'calc(65vh - 56px)';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.textContent = tApp(els.langSelect?.value || 'en', 'studio.expand');
    toggleBtn.style.marginLeft = 'auto';
    toggleBtn.style.padding = '2px 7px';
    toggleBtn.style.fontSize = '11px';
    toggleBtn.style.cursor = 'pointer';
    toggleBtn.style.flexShrink = '0';

    if (els.modalTitle) {
      els.modalTitle.style.whiteSpace = 'nowrap';
      els.modalTitle.style.overflow = 'hidden';
      els.modalTitle.style.textOverflow = 'ellipsis';
      els.modalTitle.style.fontSize = '13px';
      els.modalTitle.style.minWidth = '0';
    }
    if (els.btnCloseModal) els.btnCloseModal.style.flexShrink = '0';

    if (header && els.btnCloseModal && !header.contains(toggleBtn)) {
      header.style.display = 'flex';
      header.style.alignItems = 'center';
      header.style.gap = '6px';
      header.insertBefore(toggleBtn, els.btnCloseModal);
    }

    toggleBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      expanded = !expanded;
      toggleBtn.textContent = tApp(els.langSelect?.value || 'en', expanded ? 'studio.collapse' : 'studio.expand');
      if (!dialog) return;
      const compactPx = getCompactWidthPx();
      const targetWidth = expanded ? 480 : compactPx;
      const rect = dialog.getBoundingClientRect();
      dialog.style.width = expanded ? wideWidth : `${compactPx}px`;
      const clampedLeft = Math.max(8, Math.min(window.innerWidth - targetWidth - 8, rect.left));
      dialog.style.left = `${clampedLeft}px`;
    });

    let dragging = false;
    let startX = 0, startY = 0, origLeft = 0, origTop = 0;

    const onMouseDown = (ev) => {
      if (ev.target === els.btnCloseModal || ev.target === toggleBtn) return;
      if (!dialog) return;
      const rect = dialog.getBoundingClientRect();
      dialog.style.left = `${rect.left}px`;
      dialog.style.top = `${rect.top}px`;
      dialog.style.right = 'auto';
      dialog.style.bottom = 'auto';
      startX = ev.clientX;
      startY = ev.clientY;
      origLeft = rect.left;
      origTop = rect.top;
      dragging = true;
      ev.preventDefault();
    };

    const onMouseMove = (ev) => {
      if (!dragging || !dialog) return;
      const nextLeft = Math.max(8, Math.min(window.innerWidth - dialog.offsetWidth - 8, origLeft + (ev.clientX - startX)));
      const nextTop = Math.max(8, Math.min(window.innerHeight - dialog.offsetHeight - 8, origTop + (ev.clientY - startY)));
      dialog.style.left = `${nextLeft}px`;
      dialog.style.top = `${nextTop}px`;
    };

    const onMouseUp = () => { dragging = false; };

    if (header) {
      header.style.cursor = 'move';
      header.onmousedown = onMouseDown;
    }
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    activeModalCleanup = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (toggleBtn.parentElement) toggleBtn.remove();
      backdrop.style.background = '';
      backdrop.style.pointerEvents = '';
      container.style.overflowY = '';
      container.style.flex = '';
      container.style.maxHeight = '';
      if (els.modalTitle) {
        els.modalTitle.style.whiteSpace = '';
        els.modalTitle.style.overflow = '';
        els.modalTitle.style.textOverflow = '';
        els.modalTitle.style.fontSize = '';
        els.modalTitle.style.minWidth = '';
      }
      if (els.btnCloseModal) els.btnCloseModal.style.flexShrink = '';
      if (dialog) {
        dialog.style.pointerEvents = '';
        dialog.style.position = '';
        dialog.style.right = '';
        dialog.style.bottom = '';
        dialog.style.left = '';
        dialog.style.top = '';
        dialog.style.margin = '';
        dialog.style.width = '';
        dialog.style.maxWidth = '';
        dialog.style.maxHeight = '';
        dialog.style.display = '';
        dialog.style.flexDirection = '';
        dialog.style.zIndex = '';
        dialog.style.boxShadow = '';
      }
      if (header) {
        header.style.cursor = '';
        header.onmousedown = null;
      }
    };

    if (!keys.length) {
      container.innerHTML = tApp(els.langSelect?.value || 'pt', 'studio.noParams');
      return;
    }

    const modelTitleText = String(els.modelSelect?.selectedOptions?.[0]?.textContent || '').toLowerCase();
    const isStommel =
      modelTitleText.includes('stommel') ||
      (['T0', 'S0', 'R', 'mu'].every((p) => Object.prototype.hasOwnProperty.call(currentParams, p)));

    const stommelRanges = {
      T0: { min: 0, max: 4, step: 0.05 },
      S0: { min: 0, max: 4, step: 0.05 },
      R:  { min: 0.05, max: 2, step: 0.01 },
      mu: { min: 0, max: 10, step: 0.1 },
    };

    let eqTimer = null;
    keys.forEach((k) => {
      const val = Number(currentParams[k]) || 0;
      let min, max, step;

      if (isStommel && stommelRanges[k]) {
        const cfg = stommelRanges[k];
        min = Math.min(cfg.min, val);
        max = Math.max(cfg.max, val);
        step = cfg.step;
      } else {
        const span = Math.max(2, Math.abs(val) * 2 || 2);
        min = Number((-span).toFixed(3));
        max = Number((span).toFixed(3));
        step = Number((span / 100).toFixed(4)) || 0.01;
      }

      const row = document.createElement('div');
      row.className = 'slider-row';
      row.style.display = 'grid';
      row.style.gridTemplateColumns = 'auto 1fr auto';
      row.style.alignItems = 'center';
      row.style.gap = '6px';

      const lbl = document.createElement('label');
      lbl.textContent = `${k}:`;
      lbl.title = k;
      lbl.style.maxWidth = '44px';
      lbl.style.overflow = 'hidden';
      lbl.style.textOverflow = 'ellipsis';
      lbl.style.whiteSpace = 'nowrap';
      lbl.style.fontSize = '12px';

      const range = document.createElement('input');
      range.type = 'range';
      range.min = String(min);
      range.max = String(max);
      range.step = String(step);
      range.value = String(val);
      range.style.width = '100%';
      range.style.minWidth = '0';
      range.style.margin = '0';

      const valBadge = document.createElement('span');
      valBadge.textContent = String(val);
      valBadge.style.minWidth = '38px';
      valBadge.style.textAlign = 'right';
      valBadge.style.fontVariantNumeric = 'tabular-nums';
      valBadge.style.fontSize = '11px';

      range.addEventListener('input', () => {
        const n = Number(range.value);
        if (!Number.isFinite(n)) return;
        currentParams[k] = n;
        valBadge.textContent = String(n);
        els.paramsInput.value = formatParams(currentParams);
        refreshField({ clearAnalysis: false, recomputeCurves: true });
        if (state.equilibria.length > 0) {
          clearTimeout(eqTimer);
          eqTimer = setTimeout(() => handleFindEquilibria(), 120);
        }
      });

      row.append(lbl, range, valBadge);
      container.appendChild(row);
    });
  });
}

function renderCustomModels() {
  if (!els.customList) return;
  els.customList.innerHTML = '';
  state.customModels.forEach((m, idx) => {
    const li = document.createElement('li');
    li.className = 'custom-item';
    li.textContent = m.name;
    li.title = tApp(els.langSelect?.value || 'pt', 'custom.itemTitle');
    li.addEventListener('click', () => {
      loadModelIntoForm(m, true);
      refreshField({ clearAnalysis: true });
    });
    li.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      const next = state.customModels.filter((_, i) => i !== idx);
      saveCustomModels(next);
      els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.modelRemoved', { name: m.name });
    });
    els.customList.appendChild(li);
  });
}


function openCustomModelsModal() {
  openModal(tApp(els.langSelect?.value || 'pt', 'modal.customModels'), (container) => {
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '10px';

    const cur = readCurrentModelFromForm();
    const b = Array.isArray(cur.bounds) && cur.bounds.length === 4 ? cur.bounds : [-3, 3, -3, 3];

    const mkField = (labelText, value, placeholder = '') => {
      const wrap = document.createElement('label');
      wrap.style.display = 'flex';
      wrap.style.flexDirection = 'column';
      wrap.style.gap = '4px';
      wrap.style.fontSize = '12px';
      const span = document.createElement('span');
      span.textContent = labelText;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'input-dark';
      inp.value = value;
      inp.placeholder = placeholder;
      wrap.append(span, inp);
      return { wrap, inp };
    };

    const nameF = mkField(tApp(els.langSelect?.value || 'pt', 'custom.nameLabel'), '', tApp(els.langSelect?.value || 'pt', 'custom.namePlaceholder'));
    const varsRow = document.createElement('div');
    varsRow.style.display = 'grid';
    varsRow.style.gridTemplateColumns = '1fr 1fr 1fr';
    varsRow.style.gap = '8px';
    const varXF = mkField('Var X', cur.varX || 'x');
    const varYF = mkField('Var Y', cur.varY || 'y');
    const tMaxF = mkField('t max', String(cur.tMax || 20));
    varsRow.append(varXF.wrap, varYF.wrap, tMaxF.wrap);

    const dxF = mkField('dx/dt =', cur.dx || '0');
    const dyF = mkField('dy/dt =', cur.dy || '0');
    const paramsStr = Object.entries(cur.params || {}).map(([k, v]) => `${k}=${v}`).join(', ');
    const paramsF = mkField(tApp(els.langSelect?.value || 'pt', 'custom.paramsLabel'), paramsStr, tApp(els.langSelect?.value || 'pt', 'custom.paramsPlaceholder'));

    const boundsRow = document.createElement('div');
    boundsRow.style.display = 'grid';
    boundsRow.style.gridTemplateColumns = 'repeat(4, 1fr)';
    boundsRow.style.gap = '8px';
    const bInputs = ['xmin', 'xmax', 'ymin', 'ymax'].map((lbl, i) => mkField(lbl, String(b[i])));
    bInputs.forEach((item) => boundsRow.appendChild(item.wrap));

    const actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.flexWrap = 'wrap';
    actions.style.gap = '8px';

    const activeCustomLang = els.langSelect?.value || 'en';
    const btnSaveOpen = document.createElement('button');
    btnSaveOpen.type = 'button';
    btnSaveOpen.className = 'btn btn-blue btn-sm';
    btnSaveOpen.textContent = tApp(activeCustomLang, 'custom.saveOpen');

    const btnExport = document.createElement('button');
    btnExport.type = 'button';
    btnExport.className = 'btn btn-dark-outline';
    btnExport.textContent = tApp(activeCustomLang, 'custom.exportJson');

    const btnImport = document.createElement('button');
    btnImport.type = 'button';
    btnImport.className = 'btn btn-dark-outline';
    btnImport.textContent = tApp(activeCustomLang, 'custom.importJson');

    const fileInp = document.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = '.json,application/json';
    fileInp.hidden = true;

    const buildModelFromModal = () => {
      const name = (nameF.inp.value || '').trim();
      if (!name) {
        els.statusText.textContent = tApp(els.langSelect?.value || 'en', 'status.needName');
        nameF.inp.focus();
        return null;
      }
      const parsedBounds = bInputs.map((item, idx) => {
        const n = Number(item.inp.value);
        return Number.isFinite(n) ? n : b[idx];
      });
      return {
        id: `custom-${Date.now()}`,
        name,
        varX: (varXF.inp.value || 'x').trim(),
        varY: (varYF.inp.value || 'y').trim(),
        dx: (dxF.inp.value || '0').trim(),
        dy: (dyF.inp.value || '0').trim(),
        params: parseParams(paramsF.inp.value || ''),
        bounds: parsedBounds,
        tMax: Number(tMaxF.inp.value) || 20
      };
    };

    btnSaveOpen.addEventListener('click', () => {
      const model = buildModelFromModal();
      if (!model) return;
      const nextList = [...(state.customModels || []), model];
      saveCustomModels(nextList);
      const customIdx = nextList.length - 1;
      loadModelIntoForm(model, true);
      if (els.modelSelect) els.modelSelect.value = `custom:${customIdx}`;
      refreshField({ clearAnalysis: true });
      closeModal();
      els.statusText.textContent = tApp(els.langSelect?.value || 'en', 'status.modelSavedOpened', { name: model.name });
    });

    btnExport.addEventListener('click', () => handleExportJson());
    btnImport.addEventListener('click', () => fileInp.click());
    fileInp.addEventListener('change', (ev) => {
      if (els.importFileInput) {
        const dt = new DataTransfer();
        for (const f of ev.target.files || []) dt.items.add(f);
        els.importFileInput.files = dt.files;
        handleImportJsonFile({ target: els.importFileInput });
      }
      closeModal();
    });

    actions.append(btnSaveOpen, btnExport, btnImport, fileInp);

    const listBox = document.createElement('div');
    listBox.style.display = 'flex';
    listBox.style.flexDirection = 'column';
    listBox.style.gap = '6px';
    listBox.style.maxHeight = '180px';
    listBox.style.overflowY = 'auto';
    listBox.style.borderTop = '1px solid rgba(255,255,255,0.12)';
    listBox.style.paddingTop = '8px';

    const customs = Array.isArray(state.customModels) ? state.customModels : [];
    if (!customs.length) {
      const empty = document.createElement('div');
      empty.style.fontSize = '12px';
      empty.style.opacity = '0.75';
      empty.textContent = tApp(activeCustomLang, 'custom.empty');
      listBox.appendChild(empty);
    } else {
      customs.forEach((m, idx) => {
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.justifyContent = 'space-between';
        row.style.gap = '8px';

        const title = document.createElement('span');
        title.textContent = m.name || tApp(activeCustomLang, 'custom.defaultName', { n: idx + 1 });
        title.style.fontSize = '13px';

        const btns = document.createElement('div');
        btns.style.display = 'flex';
        btns.style.gap = '6px';

        const btnOpen = document.createElement('button');
        btnOpen.type = 'button';
        btnOpen.className = 'btn btn-blue btn-sm';
        btnOpen.textContent = tApp(activeCustomLang, 'custom.open');
        btnOpen.addEventListener('click', () => {
          loadModelIntoForm(m, true);
          if (els.modelSelect) els.modelSelect.value = `custom:${idx}`;
          refreshField({ clearAnalysis: true });
          closeModal();
        });

        const btnDel = document.createElement('button');
        btnDel.type = 'button';
        btnDel.className = 'btn btn-dark-outline';
        btnDel.textContent = tApp(activeCustomLang, 'custom.delete');
        btnDel.addEventListener('click', () => {
          const next = state.customModels.filter((_, i) => i !== idx);
          saveCustomModels(next);
          openCustomModelsModal();
        });

        btns.append(btnOpen, btnDel);
        row.append(title, btns);
        listBox.appendChild(row);
      });
    }

    container.append(nameF.wrap, varsRow, dxF.wrap, dyF.wrap, paramsF.wrap, boundsRow, actions, listBox);
  });
}

function handleSaveCustomModel() {
  const name = (els.customName.value || '').trim();
  if (!name) {
    els.statusText.textContent = tApp(els.langSelect?.value || 'en', 'status.needName');
    els.customName.focus();
    return;
  }
  const snap = { ...readCurrentModelFromForm(), id: `custom-${Date.now()}`, name };
  saveCustomModels([...state.customModels, snap]);
  els.customName.value = '';
  els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.modelSaved', { name });
}

function handleExportJson() {
  const payload = JSON.stringify(state.customModels, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'pplanex-2-meus-modelos.json';
  a.click();
  URL.revokeObjectURL(url);
}

function handleImportJsonFile(ev) {
  const file = ev.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(String(reader.result || '[]'));
      if (!Array.isArray(imported)) {
        els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.invalidJsonArray');
        return;
      }
      saveCustomModels([...state.customModels, ...imported]);
      els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.importedCount', { n: imported.length });
    } catch (err) {
      els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.importError', { err: err.message });
    }
  };
  reader.readAsText(file);
  ev.target.value = '';
}

function embedPngDpi(pngBytes, dpi = 300) {
  const ppm = Math.round(dpi / 0.0254);
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    crcTable[n] = c >>> 0;
  }
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  };

  const physData = new Uint8Array(9);
  const dvData = new DataView(physData.buffer);
  dvData.setUint32(0, ppm, false);
  dvData.setUint32(4, ppm, false);
  physData[8] = 1;

  const typeAndData = new Uint8Array(13);
  typeAndData.set([0x70, 0x48, 0x59, 0x73], 0);
  typeAndData.set(physData, 4);

  const physChunk = new Uint8Array(21);
  const dvChunk = new DataView(physChunk.buffer);
  dvChunk.setUint32(0, 9, false);
  physChunk.set(typeAndData, 4);
  dvChunk.setUint32(17, crc32(typeAndData), false);

  const ihdrEnd = 33;
  if (pngBytes.length < ihdrEnd) return pngBytes;

  const out = new Uint8Array(pngBytes.length + physChunk.length);
  out.set(pngBytes.subarray(0, ihdrEnd), 0);
  out.set(physChunk, ihdrEnd);
  out.set(pngBytes.subarray(ihdrEnd), ihdrEnd + physChunk.length);
  return out;
}

async function handleExportPng() {
  const scale = 3;
  const baseW = els.canvas.width;
  const baseH = els.canvas.height;

  const offCanvas = document.createElement('canvas');
  offCanvas.width = Math.max(1, Math.round(baseW * scale));
  offCanvas.height = Math.max(1, Math.round(baseH * scale));
  const offCtx = offCanvas.getContext('2d');

  offCtx.save();
  offCtx.scale(scale, scale);
  offCtx.drawImage(els.canvas, 0, 0, baseW, baseH);
  offCtx.restore();

  const blob = await new Promise((resolve) => offCanvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    const link = document.createElement('a');
    link.download = 'pplanex-2-plano-de-fase-300dpi.png';
    link.href = offCanvas.toDataURL('image/png');
    link.click();
    els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.pngExported');
    return;
  }

  const rawBuf = new Uint8Array(await blob.arrayBuffer());
  const dpiBuf = embedPngDpi(rawBuf, 300);
  const finalBlob = new Blob([dpiBuf], { type: 'image/png' });
  const url = URL.createObjectURL(finalBlob);

  const link = document.createElement('a');
  link.download = 'pplanex-2-plano-de-fase-300dpi.png';
  link.href = url;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.pngExportedPx', { w: offCanvas.width, h: offCanvas.height });
}

function handleExportSvg() {
  const [xMin, xMax, yMin, yMax] = state.bounds;
  const w = viewport.cssW;
  const h = viewport.cssH;
  const bgMode = getPhaseCanvasBgMode();
  const isTransparent = bgMode === 'transparent';
  const isLight = bgMode === 'light';

  const gridColor = isLight ? '#e2e8f0' : bgMode === 'transparent' ? 'rgba(148, 163, 184, 0.22)' : '#162032';
  const axisColor = isLight ? 'rgba(2, 132, 199, 0.75)' : 'rgba(56, 189, 248, 0.58)';
  const arrowColor = isLight ? 'rgba(51, 65, 85, 0.55)' : 'rgba(148, 163, 184, 0.42)';
  const tickColor = isLight ? '#475569' : '#64748b';

  const toSvgX = (wx) => ((wx - xMin) / (xMax - xMin || 1)) * w;
  const toSvgY = (wy) => h - ((wy - yMin) / (yMax - yMin || 1)) * h;
  const fmt2 = (n) => Number(n).toFixed(2);
  const escXml = (s) => String(s)
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');

  const parts = [`<svg xmlns="http://www.w3.org/2000/svg" width="${fmt2(w)}" height="${fmt2(h)}" viewBox="0 0 ${fmt2(w)} ${fmt2(h)}">`];
  if (!isTransparent) {
    parts.push(`<rect width="${fmt2(w)}" height="${fmt2(h)}" fill="${getPhaseCanvasBgColor()}"/>`);
  }

  const colsTicks = 10;
  const rowsTicks = 10;
  parts.push(`<g stroke="${gridColor}" stroke-width="1" fill="${tickColor}" font-family="system-ui, sans-serif" font-size="10">`);
  for (let i = 0; i <= colsTicks; i++) {
    const gx = (w * i) / colsTicks;
    const wx = xMin + ((xMax - xMin) * i) / colsTicks;
    parts.push(`<line x1="${fmt2(gx)}" y1="0" x2="${fmt2(gx)}" y2="${fmt2(h)}"/>`);
    parts.push(`<text x="${fmt2(gx + 2)}" y="${fmt2(h - 4)}" stroke="none">${fmt2(wx)}</text>`);
  }
  for (let j = 0; j <= rowsTicks; j++) {
    const gy = (h * j) / rowsTicks;
    const wy = yMax - ((yMax - yMin) * j) / rowsTicks;
    parts.push(`<line x1="0" y1="${fmt2(gy)}" x2="${fmt2(w)}" y2="${fmt2(gy)}"/>`);
    parts.push(`<text x="4" y="${fmt2(gy + 11)}" stroke="none">${fmt2(wy)}</text>`);
  }
  parts.push('</g>');

  parts.push(`<g stroke="${axisColor}" stroke-width="1.4">`);
  if (xMin <= 0 && xMax >= 0) {
    const zx = toSvgX(0);
    parts.push(`<line x1="${fmt2(zx)}" y1="0" x2="${fmt2(zx)}" y2="${fmt2(h)}"/>`);
  }
  if (yMin <= 0 && yMax >= 0) {
    const zy = toSvgY(0);
    parts.push(`<line x1="0" y1="${fmt2(zy)}" x2="${fmt2(w)}" y2="${fmt2(zy)}"/>`);
  }
  parts.push('</g>');

  if (state.fieldData) {
    const { px, py, dx, dy } = state.fieldData;
    const spanX = xMax - xMin || 1;
    const spanY = yMax - yMin || 1;
    const lenArrow = 12;
    const headLen = 4;

    parts.push(`<g stroke="${arrowColor}" stroke-width="1.15" fill="none">`);
    for (let i = 0; i < px.length; i++) {
      const vx = dx[i] / spanX;
      const vy = dy[i] / spanY;
      const mag = Math.hypot(vx, vy);
      if (!Number.isFinite(mag) || mag < 1e-12) continue;

      const angle = Math.atan2(-vy, vx);
      const sx = toSvgX(px[i]);
      const sy = toSvgY(py[i]);
      const x1 = sx - Math.cos(angle) * (lenArrow * 0.5);
      const y1 = sy - Math.sin(angle) * (lenArrow * 0.5);
      const x2 = sx + Math.cos(angle) * (lenArrow * 0.5);
      const y2 = sy + Math.sin(angle) * (lenArrow * 0.5);

      const hx1 = x2 - Math.cos(angle - Math.PI / 6) * headLen;
      const hy1 = y2 - Math.sin(angle - Math.PI / 6) * headLen;
      const hx2 = x2 - Math.cos(angle + Math.PI / 6) * headLen;
      const hy2 = y2 - Math.sin(angle + Math.PI / 6) * headLen;

      parts.push(`<line x1="${fmt2(x1)}" y1="${fmt2(y1)}" x2="${fmt2(x2)}" y2="${fmt2(y2)}"/>`);
      parts.push(`<polyline points="${fmt2(hx1)},${fmt2(hy1)} ${fmt2(x2)},${fmt2(y2)} ${fmt2(hx2)},${fmt2(hy2)}"/>`);
    }
    parts.push('</g>');
  }

  if (els.chkNullclines?.checked && state.evalSys) {
    const addNullclineSvg = (compIndex, color) => {
      const segs = computeNullclineSegments(state.evalSys, compIndex, state.bounds, 120);
      if (!segs.length) return;
      parts.push(`<g stroke="${color}" stroke-width="1.6" stroke-linecap="round">`);
      for (const [wx1, wy1, wx2, wy2] of segs) {
        parts.push(`<line x1="${fmt2(toSvgX(wx1))}" y1="${fmt2(toSvgY(wy1))}" x2="${fmt2(toSvgX(wx2))}" y2="${fmt2(toSvgY(wy2))}"/>`);
      }
      parts.push('</g>');
    };
    addNullclineSvg(0, isLight ? '#ca8a04' : '#facc15');
    addNullclineSvg(1, isLight ? '#a21caf' : '#c026d3');
  }

  const trajToSvgPath = (list, stroke, width) => {
    const margin = 64;
    for (const c of list || []) {
      if (!c || !c.x || !c.y) continue;
      const declared = Number.isFinite(Number(c.count)) && Number(c.count) > 0 ? Number(c.count) : Infinity;
      const len = Math.min(declared, c.x.length, c.y.length);
      if (len < 2) continue;

      const cmds = [];
      let prevDrawnX = NaN;
      let prevDrawnY = NaN;
      let px = toSvgX(Number(c.x[0]));
      let py = toSvgY(Number(c.y[0]));

      for (let i = 1; i < len; i++) {
        const cx = toSvgX(Number(c.x[i]));
        const cy = toSvgY(Number(c.y[i]));
        if (Number.isFinite(px) && Number.isFinite(py) && Number.isFinite(cx) && Number.isFinite(cy)) {
          const clipped = clipSegmentToRect(px, py, cx, cy, -margin, -margin, w + margin, h + margin);
          if (clipped) {
            const [ax, ay, bx, by] = clipped;
            if (!cmds.length || Math.hypot(ax - prevDrawnX, ay - prevDrawnY) > 0.5) {
              cmds.push(`M${fmt2(ax)},${fmt2(ay)}`);
            }
            cmds.push(`L${fmt2(bx)},${fmt2(by)}`);
            prevDrawnX = bx;
            prevDrawnY = by;
          }
        }
        px = cx;
        py = cy;
      }
      if (cmds.length >= 2) {
        parts.push(`<path d="${cmds.join(' ')}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`);
      }
    }
  };

  trajToSvgPath(state.separatrices.stable, '#34d399', 2.5);
  trajToSvgPath(state.separatrices.unstable, '#f43f5e', 2.5);
  trajToSvgPath(state.trajectories, '#38bdf8', 2);

  const lang = els.langSelect?.value || 'pt';
  for (const eq of state.equilibria) {
    const sx = toSvgX(eq.x);
    const sy = toSvgY(eq.y);
    if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

    const fill = eq.type === 'SADDLE' ? '#f97316' : '#22c55e';
    const label = `(${eq.x.toFixed(2)}, ${eq.y.toFixed(2)}) ${formatEqType(eq.type, lang)}`;
    const estW = label.length * 5.6;
    const tx = sx + 8 + estW > w ? sx - 8 - estW : sx + 8;
    const ty = sy - 6 < 12 ? sy + 14 : sy - 6;

    parts.push(`<circle cx="${fmt2(sx)}" cy="${fmt2(sy)}" r="5" fill="${fill}"/>`);
    parts.push(`<rect x="${fmt2(tx - 2)}" y="${fmt2(ty - 9)}" width="${fmt2(estW + 4)}" height="12" fill="${isLight ? 'rgba(255, 255, 255, 0.85)' : 'rgba(13, 17, 23, 0.85)'}"/>`);
    parts.push(`<text x="${fmt2(tx)}" y="${fmt2(ty)}" font-family="system-ui, sans-serif" font-size="10" fill="${isLight ? '#0f172a' : '#e2e8f0'}">${escXml(label)}</text>`);
  }

  parts.push('</svg>');
  const blob = new Blob([parts.join('\n')], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'pplanex-2-plano-de-fase.svg';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.svgExported');
}

function setupCanvasInteraction() {
  const canvas = els.canvas;
  if (!canvas) return;

  let pan = {
    active: false,
    pointerId: null,
    moved: false,
    startX: 0,
    startY: 0,
    startBounds: null
  };
  let suppressClickUntil = 0;
  let trajDebounceTimer = null;

  const scheduleTrajectoriesAndDraw = (preservePreviousSpan = true) => {
    if (trajDebounceTimer !== null) clearTimeout(trajDebounceTimer);
    trajDebounceTimer = setTimeout(() => {
      trajDebounceTimer = null;
      recomputeTrajectoriesForViewport({ preservePreviousSpan });
      drawScene();
    }, 120);
  };

  const applyViewportChange = (nextBounds, { immediateCurves = false } = {}) => {
    if (!setBounds(nextBounds, { syncInputs: true })) return;
    state.generationId = pool.nextGeneration();
    if (state.evalSys) {
      state.fieldData = computeVectorFieldData(state.evalSys, state.bounds, FIELD_DENSITY);
    }
    if (immediateCurves) {
      recomputeTrajectoriesForViewport({ preservePreviousSpan: true });
      drawScene();
    } else {
      drawScene();
      scheduleTrajectoriesAndDraw(true);
    }
  };

  const zoomAtClient = (clientX, clientY, zoomFactor) => {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width > 1 ? rect.width : viewport.cssW;
    const h = rect.height > 1 ? rect.height : viewport.cssH;

    const rx = (clientX - rect.left) / w;
    const ry = (clientY - rect.top) / h;

    const [xMin, xMax, yMin, yMax] = state.bounds;
    const focusX = xMin + rx * (xMax - xMin);
    const focusY = yMax - ry * (yMax - yMin);

    const newSpanX = (xMax - xMin) * zoomFactor;
    const newSpanY = (yMax - yMin) * zoomFactor;

    applyViewportChange([
      focusX - rx * newSpanX,
      focusX + (1 - rx) * newSpanX,
      focusY - (1 - ry) * newSpanY,
      focusY + ry * newSpanY
    ]);
  };

  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  if (canvas.dataset.pplanexTouchGestureBound !== '1') {
    canvas.dataset.pplanexTouchGestureBound = '1';
    canvas.style.touchAction = 'none';

    let tMode = null; // 'pan' | 'pinch'
    let tMoved = false;
    let tStartX = 0;
    let tStartY = 0;
    let tLastX = 0;
    let tLastY = 0;
    let tStartBounds = null;
    let tLastDist = 0;
    let tLastMidX = 0;
    let tLastMidY = 0;

    const touchDist = (a, b) => Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);

    const finalizeTouchViewport = () => {
      if (!tMoved) return;
      suppressClickUntil = performance.now() + 40;
      if (typeof trajDebounceTimer !== 'undefined' && trajDebounceTimer !== null) {
        clearTimeout(trajDebounceTimer);
        trajDebounceTimer = null;
      }
      if (state.evalSys) {
        state.fieldData = computeVectorFieldData(state.evalSys, state.bounds, FIELD_DENSITY);
        recomputeTrajectoriesForViewport({ preservePreviousSpan: true });
      }
      drawScene();
      recalculateAnalysisForViewport();
    };

    canvas.addEventListener('touchstart', (ev) => {
      if (!ev.touches || !ev.touches.length) return;
      if (ev.touches.length >= 2) ev.preventDefault();
      tStartBounds = Array.isArray(state.bounds) ? [...state.bounds] : null;
      if (ev.touches.length === 1) {
        tMode = 'pan';
        tMoved = false;
        tStartX = tLastX = ev.touches[0].clientX;
        tStartY = tLastY = ev.touches[0].clientY;
      } else if (ev.touches.length >= 2) {
        tMode = 'pinch';
        tMoved = true;
        tLastMidX = 0.5 * (ev.touches[0].clientX + ev.touches[1].clientX);
        tLastMidY = 0.5 * (ev.touches[0].clientY + ev.touches[1].clientY);
        tLastDist = Math.max(1, touchDist(ev.touches[0], ev.touches[1]));
      }
    }, { passive: false });

    canvas.addEventListener('touchmove', (ev) => {
      if (!ev.touches || !ev.touches.length || !tStartBounds) return;
      ev.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const w = rect.width > 1 ? rect.width : viewport.cssW;
      const h = rect.height > 1 ? rect.height : viewport.cssH;

      if (ev.touches.length === 1 && tMode === 'pan') {
        const curX = ev.touches[0].clientX;
        const curY = ev.touches[0].clientY;
        if (!tMoved && Math.hypot(curX - tStartX, curY - tStartY) < 12) return;
        tMoved = true;
        const dxPixels = curX - tStartX;
        const dyPixels = curY - tStartY;
        const [sxMin, sxMax, syMin, syMax] = tStartBounds;
        const dxWorld = (dxPixels / w) * (sxMax - sxMin);
        const dyWorld = -(dyPixels / h) * (syMax - syMin);
        applyViewportChange([
          sxMin - dxWorld,
          sxMax - dxWorld,
          syMin - dyWorld,
          syMax - dyWorld
        ]);
        tLastX = curX;
        tLastY = curY;
      } else if (ev.touches.length >= 2) {
        tMoved = true;
        const midX = 0.5 * (ev.touches[0].clientX + ev.touches[1].clientX);
        const midY = 0.5 * (ev.touches[0].clientY + ev.touches[1].clientY);
        const dist = Math.max(1, touchDist(ev.touches[0], ev.touches[1]));

        const panDx = midX - tLastMidX;
        const panDy = midY - tLastMidY;
        if (Math.hypot(panDx, panDy) > 0.5 && Array.isArray(state.bounds)) {
          const [xMin, xMax, yMin, yMax] = state.bounds;
          const dxWorld = (panDx / w) * (xMax - xMin);
          const dyWorld = -(panDy / h) * (yMax - yMin);
          applyViewportChange([xMin - dxWorld, xMax - dxWorld, yMin - dyWorld, yMax - dyWorld]);
        }

        if (tLastDist > 0 && dist > 0) {
          const zoomFactor = tLastDist / dist; // afastar os dedos aproxima
          if (Number.isFinite(zoomFactor) && zoomFactor > 0.2 && zoomFactor < 5) {
            zoomAtClient(midX, midY, zoomFactor);
          }
        }

        tLastDist = dist;
        tLastMidX = midX;
        tLastMidY = midY;
      }
    }, { passive: false });

    const onTouchEnd = (ev) => {
      if (!ev.touches || ev.touches.length === 0) {
        const hadMove = tMoved;
        tMode = null;
        tStartBounds = null;
        tLastDist = 0;
        tMoved = false;
        if (hadMove) finalizeTouchViewport();
      } else if (ev.touches.length === 1) {
        tMode = 'pan';
        tStartBounds = Array.isArray(state.bounds) ? [...state.bounds] : null;
        tStartX = tLastX = ev.touches[0].clientX;
        tStartY = tLastY = ev.touches[0].clientY;
      }
    };

    canvas.addEventListener('touchend', onTouchEnd, { passive: false });
    canvas.addEventListener('touchcancel', onTouchEnd, { passive: false });
  }

  canvas.addEventListener(
    'wheel',
    (ev) => {
      ev.preventDefault();
      if (ev.deltaY === 0) return;
      const zoomFactor = ev.deltaY < 0 ? 0.85 : 1 / 0.85;
      zoomAtClient(ev.clientX, ev.clientY, zoomFactor);
    },
    { passive: false }
  );

  canvas.addEventListener('pointerdown', (ev) => {
    if (ev.button === 1) {
      ev.preventDefault();
      const zoomFactor = ev.shiftKey ? 1 / 0.85 : 0.85;
      zoomAtClient(ev.clientX, ev.clientY, zoomFactor);
      return;
    }

    if (ev.button === 2) {
      ev.preventDefault();
      pan = {
        active: true,
        pointerId: ev.pointerId,
        moved: false,
        startX: ev.clientX,
        startY: ev.clientY,
        startBounds: [...state.bounds]
      };
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        // fallback caso o navegador recuse captura
      }
    }
  });

  const finishPan = (ev) => {
    if (!pan.active) return;
    if (pan.pointerId !== null && ev.pointerId !== undefined && ev.pointerId !== pan.pointerId) return;

    const didMove = pan.moved;
    const capturedId = pan.pointerId;
    pan = { active: false, pointerId: null, moved: false, startX: 0, startY: 0, startBounds: null };
    canvas.style.cursor = '';

    if (capturedId !== null) {
      try {
        if (canvas.hasPointerCapture?.(capturedId)) {
          canvas.releasePointerCapture(capturedId);
        }
      } catch {
        // ignora
      }
    }

    if (didMove) {
      suppressClickUntil = performance.now() + 120;
      if (trajDebounceTimer !== null) {
        clearTimeout(trajDebounceTimer);
        trajDebounceTimer = null;
      }
      if (state.evalSys) {
        state.fieldData = computeVectorFieldData(state.evalSys, state.bounds, FIELD_DENSITY);
        recomputeTrajectoriesForViewport({ preservePreviousSpan: true });
      }
      drawScene();
    }
    recalculateAnalysisForViewport();
};

  window.addEventListener('pointermove', (ev) => {
    if (ev.target === canvas || pan.active) {
      const [wx, wy] = clientToWorld(ev.clientX, ev.clientY);
      els.coordsText.textContent = `x: ${wx.toFixed(3)} | y: ${wy.toFixed(3)}`;
    }

    if (!pan.active || !pan.startBounds) return;
    if ((ev.buttons & 2) === 0) {
      finishPan(ev);
      return;
    }

    const dxPixels = ev.clientX - pan.startX;
    const dyPixels = ev.clientY - pan.startY;
    if (!pan.moved && Math.hypot(dxPixels, dyPixels) < 4) return;

    pan.moved = true;
    canvas.style.cursor = 'grabbing';

    const rect = canvas.getBoundingClientRect();
    const w = rect.width > 1 ? rect.width : viewport.cssW;
    const h = rect.height > 1 ? rect.height : viewport.cssH;

    const [sxMin, sxMax, syMin, syMax] = pan.startBounds;
    const dxWorld = (dxPixels / w) * (sxMax - sxMin);
    const dyWorld = -(dyPixels / h) * (syMax - syMin);

    applyViewportChange([
      sxMin - dxWorld,
      sxMax - dxWorld,
      syMin - dyWorld,
      syMax - dyWorld
    ]);
  });

  window.addEventListener('pointerup', finishPan);
  window.addEventListener('pointercancel', finishPan);

  canvas.addEventListener('click', (ev) => {
    if (ev.button !== 0 || performance.now() < suppressClickUntil) return;
    const [wx, wy] = clientToWorld(ev.clientX, ev.clientY);
    if (state.inspectingEquilibrium) {
      state.inspectingEquilibrium = false;
      inspectNearestEquilibriumAt(wx, wy);
      return;
    }
    els.x0.value = wx.toFixed(3);
    els.y0.value = wy.toFixed(3);
    plotTrajectoryAt(wx, wy);
  });
}

function bindUiListeners() {
  els.bgSelect.addEventListener('change', updateChrome);
  els.langSelect.addEventListener('change', () => { applyAppLocale(els.langSelect.value); populateModelSelect(); updateChrome(); });
  applyAppLocale(els.langSelect?.value || 'en');

  els.navAbout?.addEventListener('click', () => openInfoSuiteModal('about'));
  els.navModelsGuide?.addEventListener('click', () => openInfoSuiteModal('models'));
  els.btnModelsGuide?.addEventListener('click', () => openInfoSuiteModal('models'));
  els.navFeatures?.addEventListener('click', () => openInfoSuiteModal('features'));

    els.modelSelect.addEventListener('change', () => {
    const raw = String(els.modelSelect.value || '');
    const [kind, idxStr] = raw.split(':');
    const idx = Number(idxStr);
    const chosen =
      kind === 'custom'
        ? state.customModels?.[idx]
        : PREDEFINED_MODELS_2D[Number.isFinite(idx) ? idx : Number(raw)];
    if (chosen) {
      loadModelIntoForm(chosen, true);
      refreshField({ clearAnalysis: true });
    }
  });

  els.btnApply.addEventListener('click', () => {
    state.equilibria = [];
    state.separatrices = { stable: [], unstable: [] };
    refreshField({ clearAnalysis: false, syncBoundsFromForm: true, recomputeCurves: true });
  });

  els.btnEq.addEventListener('click', handleFindEquilibria);
  els.btnInspectEq.addEventListener('click', () => {
    state.inspectingEquilibrium = true;
    els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.clickNearEq');
  });
  els.btnSeparatrices.addEventListener('click', handleComputeSeparatrices);
  els.btnStudio.addEventListener('click', openStudioModal);
  els.btnTimeseries.addEventListener('click', openTimeseriesModal);
  els.btnExportPng.addEventListener('click', handleExportPng);
  els.btnExportSvg.addEventListener('click', handleExportSvg);

  els.btnClear.addEventListener('click', () => {
    state.trajectories = [];
    state.equilibria = [];
    state.separatrices = { stable: [], unstable: [] };
    drawScene();
    els.statusText.textContent = tApp(els.langSelect?.value || 'pt', 'status.cleared');
  });

  els.btnPlotInit.addEventListener('click', () => {
    const px = Number(els.x0.value);
    const py = Number(els.y0.value);
    if (Number.isFinite(px) && Number.isFinite(py)) {
      plotTrajectoryAt(px, py);
    }
  });

  els.chkNullclines.addEventListener('change', drawScene);
  if (els.btnCustomModels) els.btnCustomModels.addEventListener('click', openCustomModelsModal);
  if (els.btnSaveCustom) els.btnSaveCustom.addEventListener('click', handleSaveCustomModel);
  if (els.btnExportJson) els.btnExportJson.addEventListener('click', handleExportJson);
  if (els.btnImportJson && els.importFileInput) {
    els.btnImportJson.addEventListener('click', () => els.importFileInput.click());
  }
  if (els.importFileInput) {
    els.importFileInput.addEventListener('change', handleImportJsonFile);
  }

  els.btnCloseModal.addEventListener('click', closeModal);
  els.modalBackdrop.addEventListener('click', (ev) => {
    if (ev.target === els.modalBackdrop) closeModal();
  });

  window.addEventListener('resize', drawScene);
  if (typeof ResizeObserver !== 'undefined' && els.canvas) {
    const ro = new ResizeObserver(() => drawScene());
    ro.observe(els.canvas);
  }
}

function init() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  populateModelSelect();
  loadModelIntoForm(PREDEFINED_MODELS_2D[0], true);
  renderCustomModels();
  
  const lobbyLangSelect = document.getElementById('lobby-lang-select');
  const lobbyView = document.getElementById('lobby-view');
  const lobbyCopy = {
    'pt-br': {
      kicker: 'Suíte EDO · DMAT - UFPR',
      desc: 'Laboratório interativo para análise qualitativa e numérica de sistemas dinâmicos planares 2D: campo de vetores, trajetórias Dormand-Prince 5(4), isóclinas nulas, equilíbrios e separatrizes.',
      enter: 'Abrir Plano de Fase',
      models: 'Guia de Modelos',
      about: 'Sobre e Homenagens'
    },
    en: {
      kicker: 'ODE Suite · DMAT - UFPR',
      desc: 'Interactive laboratory for qualitative and numerical analysis of 2D planar dynamical systems: vector fields, Dormand-Prince 5(4) trajectories, nullclines, equilibria, and separatrices.',
      enter: 'Open Phase Plane',
      models: 'Models Guide',
      about: 'About & Tributes'
    },
    es: {
      kicker: 'Suite EDO · DMAT - UFPR',
      desc: 'Laboratorio interactivo para análisis cualitativo y numérico de sistemas dinámicos planos 2D: campo vectorial, trayectorias Dormand-Prince 5(4), isoclinas nulas, equilibrios y separatrices.',
      enter: 'Abrir Plano de Fase',
      models: 'Guía de Modelos',
      about: 'Acerca y Homenajes'
    },
    fr: {
      kicker: 'Suite EDO · DMAT - UFPR',
      desc: 'Laboratoire interactif pour l’analyse qualitative et numérique des systèmes dynamiques plans 2D : champ de vecteurs, trajectoires Dormand-Prince 5(4), isoclines nulles, équilibres et séparatrices.',
      enter: 'Ouvrir le Plan de Phase',
      models: 'Guide des Modèles',
      about: 'À Propos et Hommages'
    },
    ru: {
      kicker: 'Пакет ОДУ · DMAT - UFPR',
      desc: 'Интерактивная лаборатория качественного и численного анализа плоских динамических систем 2D: векторное поле, траектории Дорманда–Принса 5(4), нуль-изоклины, равновесия и сепаратрисы.',
      enter: 'Открыть фазовую плоскость',
      models: 'Руководство по моделям',
      about: 'О проекте и благодарности'
    },
    bg: {
      kicker: 'Пакет ОДУ · DMAT - UFPR',
      desc: 'Интерактивна лаборатория за качествен и числен анализ на равнинни динамични системи 2D: векторно поле, траектории Дорманд–Принс 5(4), нулеви изоклини, равновесия и сепаратриси.',
      enter: 'Отвори фазова равнина',
      models: 'Ръководство за модели',
      about: 'За проекта и признателност'
    },
    uk: {
      kicker: 'Пакет ЗДР · DMAT - UFPR',
      desc: 'Інтерактивна лабораторія якісного та чисельного аналізу плоских динамічних систем 2D: векторне поле, траєкторії Дорманда–Прінса 5(4), нуль-ізокліни, рівноваги та сепаратриси.',
      enter: 'Відкрити фазову площину',
      models: 'Путівник моделями',
      about: 'Про проєкт і подяки'
    },
    de: {
      kicker: 'DGL-Suite · DMAT - UFPR',
      desc: 'Interaktives Labor für qualitative und numerische Analyse ebener dynamischer Systeme 2D: Vektorfeld, Dormand-Prince-5(4)-Trajektorien, Nullklinen, Gleichgewichte und Separatrizen.',
      enter: 'Phasenebene öffnen',
      models: 'Modellhandbuch',
      about: 'Über & Ehrungen'
    },
    it: {
      kicker: 'Suite EDO · DMAT - UFPR',
      desc: 'Laboratorio interattivo per l’analisi qualitativa e numerica di sistemi dinamici piani 2D: campo vettoriale, traiettorie Dormand-Prince 5(4), isocline nulle, equilibri e separatrici.',
      enter: 'Apri Piano delle Fasi',
      models: 'Guida ai Modelli',
      about: 'Informazioni e Riconoscimenti'
    },
    ja: {
      kicker: '常微分方程式スイート · DMAT - UFPR',
      desc: '2次元平面力学系の定性的・数値的解析のための対話型ラボ：ベクトル場、Dormand-Prince 5(4) 軌道、零傾線、平衡点、分離線。',
      enter: '相平面を開く',
      models: 'モデルガイド',
      about: '概要と謝辞'
    },
    'zh-cn': {
      kicker: '常微分方程套件 · DMAT - UFPR',
      desc: '面向二维平面动力系统定性与数值分析的交互实验室：向量场、Dormand-Prince 5(4) 轨线、零倾线、平衡点与分界线。',
      enter: '打开相平面',
      models: '模型指南',
      about: '关于与致谢'
    }
  };

  const applyLobbyLocale = (rawLang) => {
    const code = resolveGuideLang(rawLang);
    const t = lobbyCopy[code] || lobbyCopy.en || lobbyCopy['pt-br'];
    if (lobbyView) {
      const kickerEl = lobbyView.querySelector('p[style*="letter-spacing"]');
      const descEl = lobbyView.querySelector('p[style*="max-width:540px"]');
      if (kickerEl) kickerEl.textContent = t.kicker;
      if (descEl) descEl.textContent = t.desc;
    }
    const btnEnter = document.getElementById('btn-lobby-enter');
    const btnModels = document.getElementById('btn-lobby-models');
    const btnAbout = document.getElementById('btn-lobby-about');
    if (btnEnter) btnEnter.textContent = t.enter;
    if (btnModels) btnModels.textContent = t.models;
    if (btnAbout) btnAbout.textContent = t.about;
    if (lobbyLangSelect && lobbyLangSelect.value !== code) {
      lobbyLangSelect.value = code;
    }
    applyAppLocale(code);
  };

  const initialGuideLang = applyInitialGuideLocale(els.langSelect);
  applyLobbyLocale(initialGuideLang);
  populateModelSelect();
  renderCustomModels();

  if (lobbyLangSelect) {
    lobbyLangSelect.addEventListener('change', () => {
      const chosen = resolveGuideLang(lobbyLangSelect.value);
      try { localStorage.setItem('pplanex_guide_lang', chosen); } catch (_) {}
      if (els.langSelect) {
        const opts = Array.from(els.langSelect.options || []);
        const shortCode = chosen === 'pt-br' ? 'pt' : chosen === 'zh-cn' ? 'zh' : chosen;
        const match = opts.find((o) => String(o.value).toLowerCase() === chosen)
          || opts.find((o) => String(o.value).toLowerCase() === shortCode);
        if (match && els.langSelect.value !== match.value) {
          els.langSelect.value = match.value;
          els.langSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      applyLobbyLocale(chosen);
    });
  }

  if (els.langSelect) {
    els.langSelect.addEventListener('change', () => {
      applyLobbyLocale(els.langSelect.value);
    });
  }

  bindUiListeners();
  setupCanvasInteraction();

  // Alternador de tema Claro / Escuro compartilhado com a Suíte EDO
  const SUITE_THEME_KEY = 'suite-edo-theme';
  const applyUiTheme = (theme, { syncCanvas = true, persist = true } = {}) => {
    const nextTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    document.body.classList.toggle('bg-light', nextTheme === 'light');
    document.body.classList.toggle('bg-dark', nextTheme !== 'light');
    if (persist) {
      try { localStorage.setItem(SUITE_THEME_KEY, nextTheme); } catch (_) {}
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', nextTheme === 'light' ? '#f1f5f9' : '#0d1117');
    }
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', nextTheme === 'light' ? 'true' : 'false');
      const icon = btn.querySelector('.theme-icon');
      if (icon) icon.textContent = nextTheme === 'light' ? '☾' : '☀';
    });
    if (syncCanvas && els.bgSelect) {
      els.bgSelect.value = nextTheme === 'light' ? 'light' : 'dark';
    }
    updateChrome();
  };

  let initialUiTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  try {
    const savedTheme = localStorage.getItem(SUITE_THEME_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') initialUiTheme = savedTheme;
  } catch (_) {}
  applyUiTheme(initialUiTheme, { syncCanvas: true, persist: false });

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyUiTheme(current === 'light' ? 'dark' : 'light', { syncCanvas: true, persist: true });
    });
  });

  refreshField({ clearAnalysis: true });
}

init();

// Controle de escala de fonte (A- / A / A+) persistido em localStorage
(() => {
  const STORAGE_KEY = 'pplanex_web_ui_scale';
  const MIN_SCALE = 0.8;
  const MAX_SCALE = 1.4;
  const STEP = 0.1;

  const initFontControls = () => {
    const btnDec = document.getElementById('btn-font-dec');
    const btnReset = document.getElementById('btn-font-reset');
    const btnInc = document.getElementById('btn-font-inc');
    const zoomLabel = document.getElementById('font-zoom-label');
    if (!btnDec && !btnReset && !btnInc && !zoomLabel) return;

    const clampScale = (v) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(v * 10) / 10));
    let uiScale = 1.0;
    try {
      const saved = parseFloat(localStorage.getItem(STORAGE_KEY) || '1');
      if (Number.isFinite(saved)) uiScale = clampScale(saved);
    } catch (_) {}

    const applyScale = (persist = true) => {
      document.documentElement.style.setProperty('--ui-scale', uiScale.toFixed(2));
      if (zoomLabel) zoomLabel.textContent = `${Math.round(uiScale * 100)}%`;
      if (btnDec) btnDec.disabled = uiScale <= MIN_SCALE;
      if (btnInc) btnInc.disabled = uiScale >= MAX_SCALE;
      if (persist) {
        try { localStorage.setItem(STORAGE_KEY, String(uiScale)); } catch (_) {}
      }
      if (typeof drawScene === 'function') drawScene();
      else if (typeof refreshField === 'function') refreshField({ clearAnalysis: false });
    };

    btnDec?.addEventListener('click', () => { uiScale = clampScale(uiScale - STEP); applyScale(); });
    btnReset?.addEventListener('click', () => { uiScale = 1.0; applyScale(); });
    btnInc?.addEventListener('click', () => { uiScale = clampScale(uiScale + STEP); applyScale(); });

    applyScale(false);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFontControls, { once: true });
  } else {
    initFontControls();
  }
})();
