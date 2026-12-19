// Integrador adaptativo Dormand-Prince 5(4) bidirecional para sistemas 2D

const A21 = 1 / 5;
const A31 = 3 / 40, A32 = 9 / 40;
const A41 = 44 / 45, A42 = -56 / 15, A43 = 32 / 9;
const A51 = 19372 / 6561, A52 = -25360 / 2187, A53 = 64448 / 6561, A54 = -212 / 729;
const A61 = 9017 / 3168, A62 = -355 / 33, A63 = 46732 / 5247, A64 = 49 / 176, A65 = -5103 / 18656;
const A71 = 35 / 384, A73 = 500 / 1113, A74 = 125 / 192, A75 = -2187 / 6784, A76 = 11 / 84;

const E1 = 71 / 57600;
const E3 = -71 / 16695;
const E4 = 71 / 1920;
const E5 = -17253 / 339200;
const E6 = 22 / 525;
const E7 = -1 / 40;

export function expandBounds(bounds, marginRatio = 0.35) {
  if (!bounds) return null;
  const [xMin, xMax, yMin, yMax] = bounds;
  const dx = (xMax - xMin) * marginRatio;
  const dy = (yMax - yMin) * marginRatio;
  return [xMin - dx, xMax + dx, yMin - dy, yMax + dy];
}

export function isInsideBounds(x, y, bounds) {
  if (!bounds) return true;
  const [xMin, xMax, yMin, yMax] = bounds;
  return x >= xMin && x <= xMax && y >= yMin && y <= yMax;
}

function integrateOneDirection(evalSystem, x0, y0, tTarget, backward, opts) {
  const {
    relTol = 1e-6,
    absTol = 1e-6,
    maxStep = 0.05,
    viewMaxStep = null,
    viewBounds = null,
    clipBounds = null,
    minStep = 1e-8,
    maxWallClockMs = 2000,
    maxIterations = 30000,
    maxCoord = 1e6
  } = opts;

  const tArr = [0];
  const xArr = [x0];
  const yArr = [y0];

  let t = 0;
  let x = x0;
  let y = y0;

  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return { t: tArr, x: xArr, y: yArr, reason: 'NON_FINITE' };
  }

  const expandedView = viewBounds ? expandBounds(viewBounds, 0.25) : null;
  const getLocalMaxStep = (cx, cy) => {
    if (expandedView && viewMaxStep != null && isInsideBounds(cx, cy, expandedView)) {
      return Math.max(minStep, Math.min(maxStep, viewMaxStep));
    }
    return Math.max(minStep, maxStep);
  };

  const dir = backward ? -1 : 1;
  const initialCap = getLocalMaxStep(x, y);
  let h = dir * Math.min(initialCap, 0.01, Math.max(minStep * 10, Math.abs(tTarget) * 0.1));
  const startMs = Date.now();
  let reason = 'REACHED_TARGET';

  const k1 = [0, 0], k2 = [0, 0], k3 = [0, 0], k4 = [0, 0], k5 = [0, 0], k6 = [0, 0], k7 = [0, 0];
  evalSystem(x, y, k1);
  if (!Number.isFinite(k1[0]) || !Number.isFinite(k1[1])) {
    return { t: tArr, x: xArr, y: yArr, reason: 'NON_FINITE' };
  }

  let iterCount = 0;
  const shouldContinue = () => (backward ? t > tTarget : t < tTarget);

  while (shouldContinue()) {
    iterCount += 1;
    if (iterCount > maxIterations) {
      reason = 'MAX_STEPS';
      break;
    }
    if (Date.now() - startMs > maxWallClockMs) {
      reason = 'TIMEOUT';
      break;
    }

    const localMaxStep = getLocalMaxStep(x, y);
    let absH = Math.min(localMaxStep, Math.max(minStep, Math.abs(h)));
    h = dir * absH;

    if ((!backward && t + h > tTarget) || (backward && t + h < tTarget)) {
      h = tTarget - t;
    }

    if (t + h === t) {
      reason = 'STAGNATION';
      break;
    }

    evalSystem(x + h * A21 * k1[0], y + h * A21 * k1[1], k2);
    evalSystem(x + h * (A31 * k1[0] + A32 * k2[0]), y + h * (A31 * k1[1] + A32 * k2[1]), k3);
    evalSystem(
      x + h * (A41 * k1[0] + A42 * k2[0] + A43 * k3[0]),
      y + h * (A41 * k1[1] + A42 * k2[1] + A43 * k3[1]),
      k4
    );
    evalSystem(
      x + h * (A51 * k1[0] + A52 * k2[0] + A53 * k3[0] + A54 * k4[0]),
      y + h * (A51 * k1[1] + A52 * k2[1] + A53 * k3[1] + A54 * k4[1]),
      k5
    );
    evalSystem(
      x + h * (A61 * k1[0] + A62 * k2[0] + A63 * k3[0] + A64 * k4[0] + A65 * k5[0]),
      y + h * (A61 * k1[1] + A62 * k2[1] + A63 * k3[1] + A64 * k4[1] + A65 * k5[1]),
      k6
    );

    const x5 = x + h * (A71 * k1[0] + A73 * k3[0] + A74 * k4[0] + A75 * k5[0] + A76 * k6[0]);
    const y5 = y + h * (A71 * k1[1] + A73 * k3[1] + A74 * k4[1] + A75 * k5[1] + A76 * k6[1]);

    const finitePos = Number.isFinite(x5) && Number.isFinite(y5);
    const withinLimit = finitePos && Math.abs(x5) <= maxCoord && Math.abs(y5) <= maxCoord;

    let finiteStages = false;
    let errNorm = Infinity;

    if (withinLimit) {
      evalSystem(x5, y5, k7);
      finiteStages = Number.isFinite(k7[0]) && Number.isFinite(k7[1]);
      if (finiteStages) {
        const errX = h * (E1 * k1[0] + E3 * k3[0] + E4 * k4[0] + E5 * k5[0] + E6 * k6[0] + E7 * k7[0]);
        const errY = h * (E1 * k1[1] + E3 * k3[1] + E4 * k4[1] + E5 * k5[1] + E6 * k6[1] + E7 * k7[1]);
        const scX = absTol + relTol * Math.max(Math.abs(x), Math.abs(x5));
        const scY = absTol + relTol * Math.max(Math.abs(y), Math.abs(y5));
        errNorm = Math.hypot(errX / scX, errY / scY) / Math.SQRT2;
      }
    }

    const reject = !withinLimit || !finiteStages || !Number.isFinite(errNorm) || errNorm > 1.0;

    if (reject) {
      if (Math.abs(h) > minStep * 1.5) {
        h = dir * Math.max(minStep, Math.abs(h) * 0.5);
        continue;
      }
      reason = !withinLimit || !finiteStages ? 'SINGULARITY' : 'MIN_STEP_ERROR';
      break;
    }

    t += h;
    x = x5;
    y = y5;
    tArr.push(t);
    xArr.push(x);
    yArr.push(y);

    k1[0] = k7[0];
    k1[1] = k7[1];

    if (clipBounds && !isInsideBounds(x, y, clipBounds)) {
      reason = 'OUT_OF_BOUNDS';
      break;
    }
    if (!shouldContinue()) {
      reason = 'REACHED_TARGET';
      break;
    }

    const safeErr = Math.max(errNorm, 1e-12);
    const factor = Math.min(5.0, Math.max(0.2, 0.9 * Math.pow(safeErr, -0.2)));
    const nextAbs = Math.min(getLocalMaxStep(x, y), Math.max(minStep, Math.abs(h) * factor));
    h = dir * nextAbs;
  }

  return { t: tArr, x: xArr, y: yArr, reason };
}

export function integrateBidirectional2D(
  evalSystem,
  x0,
  y0,
  {
    tMin = -20,
    tMax = 20,
    bounds = null,
    viewBounds = null,
    clipToBounds = false,
    marginRatio = 0.35,
    ...opts
  } = {}
) {
  const activeView = viewBounds || bounds;
  const clipBounds = clipToBounds && bounds ? expandBounds(bounds, marginRatio) : null;

  const backward = integrateOneDirection(evalSystem, x0, y0, tMin, true, {
    ...opts,
    viewBounds: activeView,
    clipBounds
  });
  const forward = integrateOneDirection(evalSystem, x0, y0, tMax, false, {
    ...opts,
    viewBounds: activeView,
    clipBounds
  });

  const bLen = backward.t.length;
  const fLen = forward.t.length;
  const total = (bLen > 1 ? bLen - 1 : 0) + fLen;

  const t = new Float64Array(total);
  const x = new Float64Array(total);
  const y = new Float64Array(total);

  let idx = 0;
  for (let i = bLen - 1; i >= 1; i--) {
    t[idx] = backward.t[i];
    x[idx] = backward.x[i];
    y[idx] = backward.y[i];
    idx += 1;
  }
  for (let i = 0; i < fLen; i++) {
    t[idx] = forward.t[i];
    x[idx] = forward.x[i];
    y[idx] = forward.y[i];
    idx += 1;
  }

  return {
    t,
    x,
    y,
    count: total,
    x0,
    y0,
    tMin,
    tMax,
    backwardReason: backward.reason,
    forwardReason: forward.reason
  };
}
