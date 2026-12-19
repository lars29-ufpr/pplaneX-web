// Worker ES Module para cálculos numéricos e qualitativos do pplaneX 2.0
import { compileSystem2D } from './math-expr.js?v=2.0.1';
import { integrateBidirectional2D } from './dp54-solver.js';
import { scanEquilibria2D, approximateJacobian2D } from './analysis-2d.js';
import { computeSaddleSeparatrices2D } from './separatrices-2d.js';

self.addEventListener('message', (event) => {
  const msg = event.data || {};
  const { type, generationId, requestId } = msg;

  if (type === 'ping') {
    self.postMessage({ type: 'pong', generationId, requestId });
    return;
  }

  try {
    if (type === 'trajectory') {
      const { model, x0, y0, tMin, tMax, bounds, solverOpts = {} } = msg;
      const evalSys = compileSystem2D(model);
      const traj = integrateBidirectional2D(evalSys, x0, y0, {
        tMin,
        tMax,
        bounds,
        viewBounds: bounds,
        clipToBounds: false,
        ...solverOpts
      });
      const transfer = [traj.t.buffer, traj.x.buffer, traj.y.buffer];
      self.postMessage(
        {
          type: 'trajectory',
          generationId,
          requestId,
          t: traj.t,
          x: traj.x,
          y: traj.y,
          count: traj.count,
          backwardReason: traj.backwardReason,
          forwardReason: traj.forwardReason
        },
        transfer
      );
      return;
    }

    if (type === 'equilibria') {
      const { model, bounds, scanOpts = {} } = msg;
      const evalSys = compileSystem2D(model);
      const equilibria = scanEquilibria2D(evalSys, bounds, scanOpts);
      self.postMessage({
        type: 'equilibria',
        generationId,
        requestId,
        equilibria
      });
      return;
    }

    if (type === 'separatrices') {
      const { model, equilibria, bounds, tMax = 25 } = msg;
      const evalSys = compileSystem2D(model);
      const { stable, unstable } = computeSaddleSeparatrices2D(evalSys, equilibria, bounds, { tMax });
      const transfer = [];
      for (const b of [...stable, ...unstable]) {
        transfer.push(b.t.buffer, b.x.buffer, b.y.buffer);
      }
      self.postMessage(
        {
          type: 'separatrices',
          generationId,
          requestId,
          stable,
          unstable
        },
        transfer
      );
      return;
    }

    if (type === 'field') {
      const { model, bounds, density = 24 } = msg;
      const evalSys = compileSystem2D(model);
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

      self.postMessage(
        {
          type: 'field',
          generationId,
          requestId,
          cols,
          rows,
          px,
          py,
          dx,
          dy
        },
        [px.buffer, py.buffer, dx.buffer, dy.buffer]
      );
      return;
    }

    if (type === 'jacobian') {
      const { model, x, y, eps = 1e-6 } = msg;
      const evalSys = compileSystem2D(model);
      const jacobian = approximateJacobian2D(evalSys, x, y, eps);
      self.postMessage({
        type: 'jacobian',
        generationId,
        requestId,
        x,
        y,
        jacobian
      });
    }
  } catch (err) {
    self.postMessage({
      type: 'error',
      generationId,
      requestId,
      error: err && err.message ? err.message : String(err)
    });
  }
});
