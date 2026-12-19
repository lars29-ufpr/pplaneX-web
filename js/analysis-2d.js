// Jacobiano por diferenças finitas centrais, Newton-Raphson 2D e classificação de equilíbrios

export function approximateJacobian2D(evalSystem, x, y, eps = 1e-6) {
  const [fxp, gxp] = evalSystem(x + eps, y);
  const [fxm, gxm] = evalSystem(x - eps, y);
  const [fyp, gyp] = evalSystem(x, y + eps);
  const [fym, gym] = evalSystem(x, y - eps);

  return [
    [(fxp - fxm) / (2 * eps), (fyp - fym) / (2 * eps)],
    [(gxp - gxm) / (2 * eps), (gyp - gym) / (2 * eps)]
  ];
}

export function classifyEquilibrium2D(evalSystem, x, y) {
  const jacobian = approximateJacobian2D(evalSystem, x, y);
  const [[a, b], [c, d]] = jacobian;

  const trace = a + d;
  const det = a * d - b * c;
  const discriminant = trace * trace - 4 * det;

  let type = 'DEGENERATE';
  let stability = 'UNKNOWN';
  let eigenvalues = [];
  let eigenvectors = null;

  if (Math.abs(det) < 1e-8) {
    type = 'DEGENERATE';
    stability = 'UNKNOWN';
  } else if (det < 0) {
    type = 'SADDLE';
    stability = 'UNSTABLE';
  } else {
    if (discriminant >= 0) {
      type = 'NODE';
    } else {
      type = Math.abs(trace) < 1e-7 ? 'CENTER' : 'SPIRAL';
    }

    if (trace < -1e-8) stability = 'STABLE';
    else if (trace > 1e-8) stability = 'UNSTABLE';
    else stability = 'NEUTRALLY_STABLE';
  }

  if (discriminant >= 0) {
    const sqrtD = Math.sqrt(discriminant);
    const l1 = 0.5 * (trace + sqrtD);
    const l2 = 0.5 * (trace - sqrtD);
    eigenvalues = [
      { real: l1, imag: 0 },
      { real: l2, imag: 0 }
    ];
    eigenvectors = [
      realEigenvector2x2(a, b, c, d, l1),
      realEigenvector2x2(a, b, c, d, l2)
    ];
  } else {
    const re = 0.5 * trace;
    const im = 0.5 * Math.sqrt(-discriminant);
    eigenvalues = [
      { real: re, imag: im },
      { real: re, imag: -im }
    ];
  }

  return { x, y, jacobian, trace, det, discriminant, type, stability, eigenvalues, eigenvectors };
}

function realEigenvector2x2(a, b, c, d, lambda) {
  const r1x = a - lambda;
  const r1y = b;
  const r2x = c;
  const r2y = d - lambda;

  if (Math.hypot(r1x, r1y) >= Math.hypot(r2x, r2y)) {
    if (Math.hypot(r1x, r1y) < 1e-12) return [1, 0];
    const vx = -r1y;
    const vy = r1x;
    const norm = Math.hypot(vx, vy) || 1;
    return [vx / norm, vy / norm];
  } else {
    if (Math.hypot(r2x, r2y) < 1e-12) return [1, 0];
    const vx = -r2y;
    const vy = r2x;
    const norm = Math.hypot(vx, vy) || 1;
    return [vx / norm, vy / norm];
  }
}

export function findEquilibrium2D(
  evalSystem,
  initialX,
  initialY,
  { bounds = null, maxIter = 100, tolF = 1e-9, tolX = 1e-9 } = {}
) {
  let x = initialX;
  let y = initialY;

  for (let iter = 0; iter < maxIter; iter++) {
    const [fx, fy] = evalSystem(x, y);
    if (!Number.isFinite(fx) || !Number.isFinite(fy)) return null;

    const res = Math.hypot(fx, fy);
    if (res < tolF) {
      if (bounds && (x < bounds[0] || x > bounds[1] || y < bounds[2] || y > bounds[3])) {
        return null;
      }
      return classifyEquilibrium2D(evalSystem, x, y);
    }

    const [[a, b], [c, d]] = approximateJacobian2D(evalSystem, x, y);
    const det = a * d - b * c;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-14) return null;

    const invDet = 1 / det;
    const dx = -invDet * (d * fx - b * fy);
    const dy = -invDet * (-c * fx + a * fy);

    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null;
    x += dx;
    y += dy;

    if (Math.hypot(dx, dy) < tolX) {
      if (bounds && (x < bounds[0] || x > bounds[1] || y < bounds[2] || y > bounds[3])) {
        return null;
      }
      return classifyEquilibrium2D(evalSystem, x, y);
    }
  }

  return null;
}

export function scanEquilibria2D(evalSystem, bounds, { gridN = 14, dedupTol = 1e-4 } = {}) {
  const [xMin, xMax, yMin, yMax] = bounds;
  const found = [];

  for (let ix = 0; ix <= gridN; ix++) {
    const x0 = xMin + ((xMax - xMin) * ix) / gridN;
    for (let iy = 0; iy <= gridN; iy++) {
      const y0 = yMin + ((yMax - yMin) * iy) / gridN;
      const eq = findEquilibrium2D(evalSystem, x0, y0, { bounds });
      if (!eq) continue;
      const duplicate = found.some((item) => Math.hypot(item.x - eq.x, item.y - eq.y) < dedupTol);
      if (!duplicate) {
        found.push(eq);
      }
    }
  }

  return found;
}
