// Avaliador de expressões matemáticas para sistemas autônomos 2D

const MATH_SCOPE_NAMES = [
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
  'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
  'exp', 'log', 'log10', 'log2', 'sqrt', 'cbrt', 'abs',
  'floor', 'ceil', 'round', 'sign', 'min', 'max', 'pow'
];

const MATH_SCOPE_VALUES = MATH_SCOPE_NAMES.map((name) => {
  if (name === 'log') return (x) => Math.log(x);
  return Math[name];
});

function rewriteCaretPower(expr) {
  let out = '';
  let i = 0;
  const n = expr.length;

  function readAtomBackward(s, endIdx) {
    let idx = endIdx;
    while (idx >= 0 && /\s/.test(s[idx])) idx--;
    if (idx < 0) return null;

    if (s[idx] === ')') {
      let depth = 0;
      let start = idx;
      while (start >= 0) {
        if (s[start] === ')') depth++;
        else if (s[start] === '(') {
          depth--;
          if (depth === 0) break;
        }
        start--;
      }
      if (depth !== 0) return null;
      // Inclui nome de função imediatamente anterior a '(', se houver
      let fnStart = start - 1;
      while (fnStart >= 0 && /[A-Za-z0-9_$]/.test(s[fnStart])) fnStart--;
      fnStart++;
      // Inclui operador unário imediatamente anterior ao átomo, se estiver em posição unária
      let uIdx = fnStart - 1;
      while (uIdx >= 0 && /\s/.test(s[uIdx])) uIdx--;
      if (uIdx >= 0 && (s[uIdx] === '-' || s[uIdx] === '+' || s[uIdx] === '!')) {
        let prev = uIdx - 1;
        while (prev >= 0 && /\s/.test(s[prev])) prev--;
        if (prev < 0 || /[(+\-*/^,?:=!<>&|]/.test(s[prev])) {
          return { start: uIdx, end: idx + 1, text: s.slice(uIdx, idx + 1), hasUnary: true };
        }
      }
      return { start: fnStart, end: idx + 1, text: s.slice(fnStart, idx + 1), hasUnary: false };
    }

    if (/[A-Za-z0-9_$.]/.test(s[idx])) {
      let start = idx;
      while (start >= 0 && /[A-Za-z0-9_$.]/.test(s[start])) start--;
      start++;
      let uIdx = start - 1;
      while (uIdx >= 0 && /\s/.test(s[uIdx])) uIdx--;
      if (uIdx >= 0 && (s[uIdx] === '-' || s[uIdx] === '+' || s[uIdx] === '!')) {
        let prev = uIdx - 1;
        while (prev >= 0 && /\s/.test(s[prev])) prev--;
        if (prev < 0 || /[(+\-*/^,?:=!<>&|]/.test(s[prev])) {
          return { start: uIdx, end: idx + 1, text: s.slice(uIdx, idx + 1), hasUnary: true };
        }
      }
      return { start, end: idx + 1, text: s.slice(start, idx + 1), hasUnary: false };
    }

    return null;
  }

  while (i < n) {
    if (expr[i] === '^') {
      const atom = readAtomBackward(out, out.length - 1);
      if (atom) {
        const baseStr = atom.hasUnary ? `(${atom.text})` : atom.text;
        out = out.slice(0, atom.start) + `${baseStr}**`;
      } else {
        out += '**';
      }
      i += 1;
    } else {
      out += expr[i];
      i += 1;
    }
  }
  return out;
}

function normalizeExpression(rawExpr) {
  let s = String(rawExpr || '').trim();
  if (!s) return '0';
  // Converte exponenciação '^' para '**' respeitando precedência e sinais unários
  s = rewriteCaretPower(s);
  // Constantes matemáticas comuns
  s = s.replace(/\bPI\b/gi, 'Math.PI');
  s = s.replace(/\bE\b/g, 'Math.E');
  return s;
}

export function compileSystem2D({ varX = 'x', varY = 'y', dx = '0', dy = '0', params = {} }) {
  const vx = String(varX || 'x').trim();
  const vy = String(varY || 'y').trim();
  const paramEntries = Object.entries(params || {}).filter(([k]) => k !== vx && k !== vy);
  const paramNames = paramEntries.map(([k]) => k);
  const paramValues = paramEntries.map(([, v]) => Number(v));

  const bodyDx = normalizeExpression(dx);
  const bodyDy = normalizeExpression(dy);

  const argNames = [vx, vy, ...paramNames, ...MATH_SCOPE_NAMES];
  const fnDx = new Function(...argNames, `"use strict"; return (${bodyDx});`);
  const fnDy = new Function(...argNames, `"use strict"; return (${bodyDy});`);

  return function evalSystem(x, y, out = null) {
    const args = [x, y, ...paramValues, ...MATH_SCOPE_VALUES];
    const fx = Number(fnDx(...args));
    const fy = Number(fnDy(...args));
    if (out) {
      out[0] = fx;
      out[1] = fy;
      return out;
    }
    return [fx, fy];
  };
}
