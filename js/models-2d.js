// Catálogo inicial dos 12 modelos canônicos do pplaneX (base v1.4)
export const PREDEFINED_MODELS_2D = [
  { id: 'polking-classic', name: 'Pplane Clássico (Polking)', varX: 'x', varY: 'y', dx: '2 * x - y + 3 * (x^2 - y^2) + 2 * x * y', dy: 'x - 3 * y - 3 * (x^2 - y^2) + 3 * x * y', bounds: [-2, 2, -2, 2], tMax: 20, params: {} },
  { id: 'vanderpol', name: 'Oscilador de Van der Pol', varX: 'x', varY: 'y', dx: 'y', dy: 'mu * (1 - x^2) * y - x', bounds: [-4, 4, -4, 4], tMax: 30, params: { mu: 1.0 } },
  { id: 'pendulum', name: 'Pêndulo Não Linear com Atrito', varX: 'theta', varY: 'omega', dx: 'omega', dy: '-w^2 * sin(theta) - b * omega', bounds: [-7, 7, -5, 5], tMax: 40, params: { b: 0.2, w: 1.0 } },
  { id: 'duffing', name: 'Oscilador de Duffing (Autônomo)', varX: 'x', varY: 'y', dx: 'y', dy: '-delta * y - beta * x - alpha * x^3', bounds: [-3, 3, -3, 3], tMax: 40, params: { alpha: 1.0, beta: -1.0, delta: 0.2 } },
  { id: 'lotka-volterra', name: 'Predador-Presa (Lotka-Volterra)', varX: 'N', varY: 'P', dx: 'a * N - b * N * P', dy: '-c * P + d * N * P', bounds: [0, 80, 0, 30], tMax: 25, params: { a: 1.0, b: 0.1, c: 1.5, d: 0.05 } },
  { id: 'murray', name: 'Competição de Duas Espécies (Murray)', varX: 'x', varY: 'y', dx: 'x * (a1 - b1 * x - c1 * y)', dy: 'y * (a2 - b2 * y - c2 * x)', bounds: [0, 1.5, 0, 1.5], tMax: 30, params: { a1: 1.0, b1: 1.0, c1: 1.0, a2: 0.7, b2: 1.0, c2: 0.5 } },
  { id: 'fitzhugh-nagumo', name: 'Neurônio de FitzHugh-Nagumo', varX: 'v', varY: 'w', dx: 'v - (v^3)/3 - w + I', dy: '(v + a - b * w) / tau', bounds: [-2.5, 2.5, -1, 2], tMax: 100, params: { a: 0.7, b: 0.8, tau: 12.5, I: 0.5 } },
  { id: 'stommel', name: 'Circulação Termoalina de Stommel', varX: 'x', varY: 'y', dx: 'delta * (1 - x) - abs((R * x - y) / lambda) * x', dy: '1 - y - abs((R * x - y) / lambda) * y', bounds: [0, 1, 0, 1], tMax: 50, params: { delta: 0.166667, R: 2, lambda: 0.2 }, seeds: [[0.14, 0.48], [0.36, 0.77], [0.45, 0.82]] },
  { id: 'kaldor', name: 'Ciclo Econômico Não Linear de Kaldor', varX: 'Y', varY: 'K', dx: 'alpha * (tanh(Y) - s * Y - gamma * K)', dy: 's * Y - delta * K', bounds: [-3.52, 3.54, -3.91, 3.15], tMax: 50, params: { alpha: 1.848, gamma: 0.48, s: 0.3, delta: 0.38 } },
  { id: 'sir', name: 'Epidemia SIR (Kermack-McKendrick)', varX: 'S', varY: 'I', dx: '-beta * S * I', dy: 'beta * S * I - gamma * I', bounds: [0, 1, 0, 0.6], tMax: 60, params: { beta: 0.5, gamma: 0.2 } },
  { id: 'polking-equilibria', name: 'Polking: Múltiplos Equilíbrios', varX: 'x', varY: 'y', dx: 'x^2 - y^2', dy: 'x * (2 - y)', bounds: [-4, 4, -2, 5], tMax: 30, params: {} },
  { id: 'linear-strogatz', name: 'Sistemas Lineares 2D (Strogatz)', varX: 'R', varY: 'J', dx: 'a * R + b * J', dy: 'c * R + d * J', bounds: [-3, 3, -3, 3], tMax: 40, params: { a: -0.1, b: 1.0, c: -1.0, d: -0.1 } },
  { id: 'brusselator', name: 'Oscilador Químico Brusselator', varX: 'x', varY: 'y', dx: 'a - (b + 1) * x + x^2 * y', dy: 'b * x - x^2 * y', bounds: [0, 5, 0, 5], tMax: 40, params: { a: 1.0, b: 3.0 } }
];
