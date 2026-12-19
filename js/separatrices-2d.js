// Cálculo de separatrizes de pontos de sela com proteção contra curvas em "gota"

import { expandBounds } from './dp54-solver.js';

function integrateBranch(evalSystem, xStart, yStart, tTarget, expandedBounds, otherEquilibria, captureRadius, opts) {
  const {
    relTol = 1e-6,
    absTol = 1e-6,
    maxStep = 0.08,
    minStep = 1e-8,
    maxIterations = 35000
  } = opts;

  const backward = tTarget < 0;
  const dir = backward ? -1 : 1;
  const xs = [xStart];
  const ys = [yStart];
  const ts = [0];

  let t = 0;
  let x = xStart;
  let y = yStart;
  let h = dir * Math.min(0.01, Math.max(minStep * 10, Math.abs(tTarget) * 0.02));

  const xInit = xStart;
  const yInit = yStart;
  let maxDistFromStart = 0;
  let totalTurnAngle = 0;
  let prevHeading = NaN;
  const maxWindingAngle = 1.85 * Math.PI;

  const [xMin, xMax, yMin, yMax] = expandedBounds || [-Infinity, Infinity, -Infinity, Infinity];
  const shouldContinue = () => (backward ? t > tTarget : t < tTarget);

  for (let iter = 0; iter < maxIterations && shouldContinue(); iter++) {
    if (t + h === t) break;
    if (!backward && t + h > tTarget) h = tTarget - t;
    if (backward && t + h < tTarget) h = tTarget - t;
    if (Math.abs(h) < minStep) h = dir * minStep;

    const [k1x, k1y] = evalSystem(x, y);
    if (!Number.isFinite(k1x) || !Number.isFinite(k1y)) break;

    const [k2x, k2y] = evalSystem(x + 0.5 * h * k1x, y + 0.5 * h * k1y);
    const [k3x, k3y] = evalSystem(x + 0.5 * h * k2x, y + 0.5 * h * k2y);
    const [k4x, k4y] = evalSystem(x + h * k3x, y + h * k3y);

    const nx = x + (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    const ny = y + (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);

    if (!Number.isFinite(nx) || !Number.isFinite(ny)) break;
    if (nx < xMin || nx > xMax || ny < yMin || ny > yMax) break;

    const hitEq = (otherEquilibria || []).find(
      (eq) => Math.hypot(nx - eq.x, ny - eq.y) < captureRadius
    );
    if (hitEq) {
      xs.push(nx, hitEq.x);
      ys.push(ny, hitEq.y);
      ts.push(t + h, t + h);
      break;
    }

    const distStart = Math.hypot(nx - xInit, ny - yInit);
    if (distStart > maxDistFromStart) {
      maxDistFromStart = distStart;
    }

    // Proteção anti-"gota" (portada do pplaneX v1.4): limita voltas redundantes e retorno à sela
    const segDx = nx - x;
    const segDy = ny - y;
    if (Math.hypot(segDx, segDy) > 1e-12) {
      const heading = Math.atan2(segDy, segDx);
      if (!Number.isNaN(prevHeading)) {
        let dTheta = heading - prevHeading;
        while (dTheta > Math.PI) dTheta -= 2.0 * Math.PI;
        while (dTheta < -Math.PI) dTheta += 2.0 * Math.PI;
        totalTurnAngle += Math.abs(dTheta);
      }
      prevHeading = heading;
    }
    if (totalTurnAngle >= maxWindingAngle && iter > 25 && maxDistFromStart > captureRadius * 2.0) {
      break;
    }
    if (iter > 25 && maxDistFromStart > captureRadius * 2.5 && distStart < captureRadius * 0.85) {
      break;
    }

    const errEst = Math.hypot(nx - (x + h * k1x), ny - (y + h * k1y));
    const scale = absTol + relTol * Math.hypot(nx, ny);
    const ratio = errEst / Math.max(scale, 1e-15);

    t += h;
    x = nx;
    y = ny;
    xs.push(x);
    ys.push(y);
    ts.push(t);

    if (ratio > 2.0) {
      h = dir * Math.max(minStep, Math.abs(h) * 0.6);
    } else if (ratio < 0.25) {
      h = dir * Math.min(maxStep, Math.abs(h) * 1.25);
    }
  }

  if (xs.length >= 2) {
    const saddleX = xStart - (opts.anchorOffsetX || 0);
    const saddleY = yStart - (opts.anchorOffsetY || 0);
    if (Number.isFinite(saddleX) && Number.isFinite(saddleY)) {
      // Evita "cotovelo" se o ponto 1 já estiver muito distante da sela
      const dist1 = Math.hypot(xs[1] - saddleX, ys[1] - saddleY);
      if (dist1 <= Math.max(captureRadius * 4, 1e-2)) {
        xs[0] = saddleX;
        ys[0] = saddleY;
      }
    }
  }

  return {
    t: Float64Array.from(ts),
    x: Float64Array.from(xs),
    y: Float64Array.from(ys),
    count: xs.length
  };
}

export function computeSaddleSeparatrices2D(evalSystem, equilibria, bounds, { tMax = 90 } = {}) {
  if (!Array.isArray(equilibria) || !bounds) {
    return { stable: [], unstable: [] };
  }

  const [xMin, xMax, yMin, yMax] = bounds;
  const span = Math.max(1e-6, Math.hypot(xMax - xMin, yMax - yMin));
  const eps = Math.min(2e-3, Math.max(1e-4, span * 2.5e-4));
  const captureRadius = Math.max(eps * 2.0, span * 0.003);
  const expanded = expandBounds(bounds, 0.2);

  const stable = [];
  const unstable = [];

  for (const eq of equilibria) {
    if (eq.type !== 'SADDLE' || !Array.isArray(eq.eigenvalues) || !Array.isArray(eq.eigenvectors)) {
      continue;
    }

    const others = equilibria.filter((other) => Math.hypot(other.x - eq.x, other.y - eq.y) > captureRadius);

    for (let i = 0; i < 2; i++) {
      const ev = eq.eigenvalues[i];
      const vec = eq.eigenvectors[i];
      if (!ev || !vec || Math.abs(ev.imag || 0) > 1e-9) continue;
      const norm = Math.hypot(vec[0], vec[1]);
      if (!Number.isFinite(norm) || norm < 1e-12) continue;
      const ux = vec[0] / norm;
      const uy = vec[1] / norm;

      for (const sign of [-1, 1]) {
        const sx0 = eq.x + sign * eps * ux;
        const sy0 = eq.y + sign * eps * uy;

        if ((ev.real || 0) < 0) {
          const branch = integrateBranch(
            evalSystem,
            sx0,
            sy0,
            -Math.abs(tMax),
            expanded,
            others,
            captureRadius,
            { anchorOffsetX: sign * eps * ux, anchorOffsetY: sign * eps * uy }
          );
          if (branch.count > 1) stable.push(branch);
        } else if ((ev.real || 0) > 0) {
          const branch = integrateBranch(
            evalSystem,
            sx0,
            sy0,
            Math.abs(tMax),
            expanded,
            others,
            captureRadius,
            { anchorOffsetX: sign * eps * ux, anchorOffsetY: sign * eps * uy }
          );
          if (branch.count > 1) unstable.push(branch);
        }
      }
    }
  }

  return { stable, unstable };
}
