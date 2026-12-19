// Pool de Web Workers com generationId e fallback direto na thread principal

export class ComputeWorkerPool {
  constructor(workerUrl, size = null) {
    this.workerUrl = workerUrl;
    const hw = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 2;
    this.size = size || Math.max(1, Math.min(4, hw - 1));
    this.generationId = 1;
    this.nextReqId = 1;
    this.rrIndex = 0;
    this.workers = [];
    this.pending = new Map();

    if (typeof Worker !== 'undefined') {
      for (let i = 0; i < this.size; i++) {
        const w = new Worker(workerUrl, { type: 'module' });
        w.addEventListener('message', (ev) => this._onMessage(ev));
        w.addEventListener('error', (ev) => this._onWorkerError(ev));
        this.workers.push(w);
      }
    }
  }

  nextGeneration() {
    this.generationId += 1;
    return this.generationId;
  }

  _onMessage(ev) {
    const data = ev.data || {};
    const { requestId, generationId, type, error } = data;
    if (!requestId || !this.pending.has(requestId)) return;

    const entry = this.pending.get(requestId);
    this.pending.delete(requestId);

    if (generationId !== undefined && generationId !== this.generationId) {
      entry.resolve({ stale: true, type, generationId });
      return;
    }

    if (type === 'error') {
      entry.reject(new Error(error || 'Erro no worker'));
      return;
    }

    entry.resolve({ stale: false, ...data });
  }

  _onWorkerError(ev) {
    const errMsg = ev && ev.message ? ev.message : 'Falha no Web Worker';
    for (const [reqId, entry] of this.pending.entries()) {
      this.pending.delete(reqId);
      entry.reject(new Error(errMsg));
    }
  }

  run(payload, generationId = this.generationId) {
    if (!this.workers.length) {
      return Promise.reject(new Error('Web Workers indisponíveis neste ambiente'));
    }
    const requestId = this.nextReqId++;
    const worker = this.workers[this.rrIndex % this.workers.length];
    this.rrIndex += 1;

    return new Promise((resolve, reject) => {
      this.pending.set(requestId, { resolve, reject });
      worker.postMessage({ ...payload, requestId, generationId });
    });
  }

  terminate() {
    for (const w of this.workers) {
      w.terminate();
    }
    this.workers = [];
    this.pending.clear();
  }
}
