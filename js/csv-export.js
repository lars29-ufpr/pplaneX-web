// Utilitário reutilizável de exportação de séries temporais em CSV (pplaneX / dfieldX)

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildTrajectoryCsv({ t, x, y, varX = 'x', varY = 'y', trajectoryIndex = null }) {
  const len = Math.min(t?.length || 0, x?.length || 0, y?.length || 0);
  const header = trajectoryIndex !== null
    ? ['trajectory', 't', varX, varY]
    : ['t', varX, varY];

  const lines = [header.map(escapeCsvCell).join(',')];
  for (let i = 0; i < len; i++) {
    const ti = Number(t[i]);
    const xi = Number(x[i]);
    const yi = Number(y[i]);
    if (!Number.isFinite(ti) || !Number.isFinite(xi) || !Number.isFinite(yi)) continue;
    const row = trajectoryIndex !== null
      ? [trajectoryIndex, ti.toPrecision(12), xi.toPrecision(12), yi.toPrecision(12)]
      : [ti.toPrecision(12), xi.toPrecision(12), yi.toPrecision(12)];
    lines.push(row.map(escapeCsvCell).join(','));
  }
  return lines.join('\n') + '\n';
}

export function buildMultiTrajectoryCsv(trajectories, { varX = 'x', varY = 'y' } = {}) {
  const lines = [`trajectory,t,${escapeCsvCell(varX)},${escapeCsvCell(varY)}`];
  (trajectories || []).forEach((traj, idx) => {
    const len = Math.min(traj?.t?.length || 0, traj?.x?.length || 0, traj?.y?.length || 0);
    for (let i = 0; i < len; i++) {
      const ti = Number(traj.t[i]);
      const xi = Number(traj.x[i]);
      const yi = Number(traj.y[i]);
      if (!Number.isFinite(ti) || !Number.isFinite(xi) || !Number.isFinite(yi)) continue;
      lines.push(`${idx + 1},${ti.toPrecision(12)},${xi.toPrecision(12)},${yi.toPrecision(12)}`);
    }
  });
  return lines.join('\n') + '\n';
}

export function downloadCsvFile(filename, csvContent) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
