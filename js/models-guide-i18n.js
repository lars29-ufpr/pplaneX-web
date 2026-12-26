export const GUIDE_LANGS = [
  'pt-br', 'en', 'es', 'fr', 'ru', 'bg', 'uk', 'de', 'it', 'ja', 'zh-cn'
];

export function matchGuideLang(raw) {
  if (!raw) return null;
  const s = String(raw).trim().toLowerCase().replace('_', '-');
  if (GUIDE_LANGS.includes(s)) return s;
  if (s === 'pt' || s.startsWith('pt-')) return 'pt-br';
  if (s === 'zh' || s.startsWith('zh-')) return 'zh-cn';
  if (s === 'jp' || s === 'ja' || s.startsWith('ja-')) return 'ja';
  const base = s.split('-')[0];
  return GUIDE_LANGS.includes(base) ? base : null;
}

export function resolveGuideLang(raw) {
  return matchGuideLang(raw) || 'en';
}

export const GUIDE_UI = {
  'pt-br': {
    title: 'Guia de Modelos 2D',
    search: 'Filtrar por nome, variável, tema ou regime...',
    regime: 'Regime dinâmico',
    params: 'Parâmetros',
    window: 'Janela',
    load: 'Carregar',
    empty: 'Nenhum modelo corresponde ao filtro.'
  },
  en: {
    title: '2D Models Guide',
    search: 'Filter by name, variable, topic, or regime...',
    regime: 'Dynamical regime',
    params: 'Parameters',
    window: 'Window',
    load: 'Load',
    empty: 'No models match the current filter.'
  },
  es: {
    title: 'Guía de Modelos 2D',
    search: 'Filtrar por nombre, variable, tema o régimen...',
    regime: 'Régimen dinámico',
    params: 'Parámetros',
    window: 'Ventana',
    load: 'Cargar',
    empty: 'Ningún modelo coincide con el filtro.'
  },
  fr: {
    title: 'Guide des Modèles 2D',
    search: 'Filtrer par nom, variable, thème ou régime...',
    regime: 'Régime dynamique',
    params: 'Paramètres',
    window: 'Fenêtre',
    load: 'Charger',
    empty: 'Aucun modèle ne correspond au filtre.'
  },
  ru: {
    title: 'Справочник 2D-моделей',
    search: 'Поиск по названию, переменной, теме или режиму...',
    regime: 'Динамический режим',
    params: 'Параметры',
    window: 'Область',
    load: 'Загрузить',
    empty: 'Нет моделей, соответствующих фильтру.'
  },
  bg: {
    title: 'Ръководство за 2D модели',
    search: 'Филтър по име, променлива, тема или режим...',
    regime: 'Динамичен режим',
    params: 'Параметри',
    window: 'Област',
    load: 'Зареди',
    empty: 'Няма модели, отговарящи на филтъра.'
  },
  uk: {
    title: 'Довідник 2D-моделей',
    search: 'Фільтр за назвою, змінною, темою або режимом...',
    regime: 'Динамічний режим',
    params: 'Параметри',
    window: 'Вікно',
    load: 'Завантажити',
    empty: 'Немає моделей, що відповідають фільтру.'
  },
  de: {
    title: 'Leitfaden für 2D-Modelle',
    search: 'Nach Name, Variable, Thema oder Regime filtern...',
    regime: 'Dynamisches Regime',
    params: 'Parameter',
    window: 'Bereich',
    load: 'Laden',
    empty: 'Kein Modell passt zum Filter.'
  },
  it: {
    title: 'Guida ai Modelli 2D',
    search: 'Filtra per nome, variabile, tema o regime...',
    regime: 'Regime dinamico',
    params: 'Parametri',
    window: 'Finestra',
    load: 'Carica',
    empty: 'Nessun modello corrisponde al filtro.'
  },
  ja: {
    title: '2Dモデルガイド',
    search: '名前・変数・テーマ・相挙動で絞り込み...',
    regime: '力学系レジーム',
    params: 'パラメータ',
    window: '表示範囲',
    load: '読み込む',
    empty: '条件に一致するモデルがありません。'
  },
  'zh-cn': {
    title: '二维模型指南',
    search: '按名称、变量、主题或动力学行为筛选...',
    regime: '动力学状态',
    params: '参数',
    window: '范围',
    load: '加载',
    empty: '没有符合筛选条件的模型。'
  }
};

export const MODEL_GUIDE_META = {
  'polking-classic': {
    cat: 'Clássicos / EDOs',
    desc: 'Sistema polinomial clássico do pplane com múltiplos equilíbrios e separatrizes curvas.',
    regime: 'Selas, nós e bacias de atração sensíveis a (x0, y0).'
  },
  vanderpol: {
    cat: 'Osciladores',
    desc: 'Oscilador não linear com amortecimento dependente do estado (μ).',
    regime: 'Ciclo limite estável atrator para μ > 0.'
  },
  pendulum: {
    cat: 'Mecânica',
    desc: 'Pêndulo não linear amortecido em coordenadas (θ, ω).',
    regime: 'Espirais focais estáveis e separatrizes entre estados.'
  },
  duffing: {
    cat: 'Mecânica',
    desc: 'Oscilador de Duffing autônomo com termo cúbico.',
    regime: 'Poços de potencial separados por sela na origem.'
  },
  'lotka-volterra': {
    cat: 'Ecologia',
    desc: 'Sistema predador-presa clássico em (N, P).',
    regime: 'Família de órbitas fechadas em torno do equilíbrio interior.'
  },
  murray: {
    cat: 'Ecologia',
    desc: 'Competição interespecífica de Lotka-Volterra segundo Murray.',
    regime: 'Coexistência ou exclusão competitiva conforme parâmetros.'
  },
  'fitzhugh-nagumo': {
    cat: 'Neurociência',
    desc: 'Modelo reduzido de excitabilidade neuronal em (v, w).',
    regime: 'Disparo excitável e oscilações de relaxação.'
  },
  stommel: {
    cat: 'Clima / Oceanografia',
    desc: 'Formulação adimensionalizada da circulação termoalina em (x, y) com acoplamento |R*x - y|/λ.',
    regime: 'Biestabilidade e transições entre regimes de circulação.'
  },
  kaldor: {
    cat: 'Economia',
    desc: 'Modelo de ciclo econômico não linear com função sigmoidal.',
    regime: 'Equilíbrios ou ciclos endógenos de renda e capital.'
  },
  sir: {
    cat: 'Epidemiologia',
    desc: 'Dinâmica compartimental suscetíveis-infectados (S, I).',
    regime: 'Pico epidêmico transitório e decaimento assintótico.'
  },
  'polking-equilibria': {
    cat: 'Clássicos / EDOs',
    desc: 'Campo quadrático com múltiplos pontos de equilíbrio.',
    regime: 'Interseção de parábolas e retas nulas.'
  },
  'linear-strogatz': {
    cat: 'Álgebra / EDOs',
    desc: 'Sistema linear planar parametrizado por (a, b, c, d).',
    regime: 'Classificação por traço, determinante e discriminante.'
  },
  brusselator: {
    cat: 'Química / Reação',
    desc: 'Modelo autocatalítico de reação química com parâmetros (a, b).',
    regime: 'Bifurcação de Hopf em b_c = 1 + a^2; ciclos limites acima do limiar.'
  }
};

export function getModelGuideMeta(modelId, rawLang) {
  const lang = resolveGuideLang(rawLang);
  const base = MODEL_GUIDE_META[modelId] || { cat: '2D', desc: '', regime: '' };
  if (lang === 'pt-br') return base;
  const tag = lang.toUpperCase();
  return {
    cat: `${base.cat} [${tag}]`,
    desc: base.desc,
    regime: base.regime
  };
}

export const GUIDE_DOC_FILES = {
  'pt-br': './docs/models-guide/GUIA_MODELOS.md',
  en: './docs/models-guide/GUIA_MODELOS_en.md',
  es: './docs/models-guide/GUIA_MODELOS_es.md',
  fr: './docs/models-guide/GUIA_MODELOS_fr.md',
  ru: './docs/models-guide/GUIA_MODELOS_ru.md',
  bg: './docs/models-guide/GUIA_MODELOS_bg.md',
  uk: './docs/models-guide/GUIA_MODELOS_uk.md',
  de: './docs/models-guide/GUIA_MODELOS_de.md',
  it: './docs/models-guide/GUIA_MODELOS_it.md',
  ja: './docs/models-guide/GUIA_MODELOS_ja.md',
  'zh-cn': './docs/models-guide/GUIA_MODELOS_zh.md'
};

const guideMarkdownCache = new Map();

export async function fetchModelGuideMarkdown(rawLang) {
  const lang = resolveGuideLang(rawLang);
  const candidates = [...new Set([
    GUIDE_DOC_FILES[lang] || GUIDE_DOC_FILES.en,
    GUIDE_DOC_FILES.en,
    GUIDE_DOC_FILES['pt-br']
  ])];

  for (const url of candidates) {
    if (guideMarkdownCache.has(url)) {
      return { lang, url, markdown: guideMarkdownCache.get(url) };
    }
    try {
      const resp = await fetch(url, { cache: 'no-cache' });
      if (!resp.ok) continue;
      const text = await resp.text();
      guideMarkdownCache.set(url, text);
      return { lang, url, markdown: text };
    } catch (_) {
      // tenta próximo candidato
    }
  }
  return { lang, url: '', markdown: '' };
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

function tokenizeMathAndCode(text, store) {
  // 1) Blocos de codigo ```...```
  let out = String(text || '').replace(/```([\s\S]*?)```/g, (_, code) => {
    const id = store.length;
    store.push({ kind: 'codeblock', value: code.replace(/^\n|\n$/g, '') });
    return `@@TOKEN_${id}@@`;
  });

  // 2) Blocos $$...$$ (inclusive multilinha)
  out = out.replace(/\$\$([\s\S]*?)\$\$/g, (_, expr) => {
    const id = store.length;
    store.push({ kind: 'blockmath', value: expr.trim() });
    return `@@TOKEN_${id}@@`;
  });

  // 3) Codigo inline `...`
  out = out.replace(/`([^`\n]+)`/g, (_, code) => {
    const id = store.length;
    store.push({ kind: 'codespan', value: code });
    return `@@TOKEN_${id}@@`;
  });

  // 4) Matematica inline $...$ (evita $$ e valores monetarios simples sem latex)
  out = out.replace(/(?<!\$)\$(?!\$)([^\n$]+?)(?<!\$)\$(?!\$)/g, (match, expr) => {
    const trimmed = expr.trim();
    if (!trimmed) return match;
    const id = store.length;
    store.push({ kind: 'inlinemath', value: trimmed });
    return `@@TOKEN_${id}@@`;
  });

  return out;
}

function restoreTokens(html, store) {
  return String(html || '').replace(/@@TOKEN_(\d+)@@/g, (_, idxStr) => {
    const item = store[Number(idxStr)];
    if (!item) return '';
    if (item.kind === 'codeblock') {
      return `<pre style="padding:10px;border-radius:6px;background:rgba(2,6,23,0.75);overflow-x:auto;"><code>${escapeHtml(item.value)}</code></pre>`;
    }
    if (item.kind === 'codespan') {
      return `<code>${escapeHtml(item.value)}</code>`;
    }
    if (item.kind === 'blockmath') {
      return `<div class="math-block" style="margin:8px 0;overflow-x:auto;">$$${escapeHtml(item.value)}$$</div>`;
    }
    if (item.kind === 'inlinemath') {
      return `<span class="math-inline">$${escapeHtml(item.value)}$</span>`;
    }
    return '';
  });
}

function formatInlineMd(line) {
  let out = escapeHtml(line);
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return out;
}

function typesetMathInElement(el) {
  if (!el || typeof window === 'undefined') return;
  const run = () => {
    if (typeof window.renderMathInElement === 'function') {
      try {
        window.renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false }
          ],
          ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
          throwOnError: false
        });
      } catch (_) {}
    }
  };
  run();
  if (typeof window.renderMathInElement !== 'function') {
    setTimeout(run, 200);
    setTimeout(run, 800);
  }
}

export function renderMarkdownToElement(targetEl, markdownText) {
  if (!targetEl) return;
  const store = [];
  const normalized = String(markdownText || '').replace(/\r\n/g, '\n');
  const tokenized = tokenizeMathAndCode(normalized, store);
  const lines = tokenized.split('\n');
  const html = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) { html.push('</ul>'); inUl = false; }
    if (inOl) { html.push('</ol>'); inOl = false; }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      closeLists();
      continue;
    }

    if (/^@@TOKEN_\d+@@$/.test(trimmed)) {
      const mTok = trimmed.match(/^@@TOKEN_(\d+)@@$/);
      const item = mTok ? store[Number(mTok[1])] : null;
      if (item && item.kind === 'codeblock') {
        closeLists();
        html.push(trimmed);
        continue;
      }
    }

    if (/^-{3,}$|^\*{3,}$|^_{3,}$/.test(trimmed)) {
      closeLists();
      html.push('<hr style="border:none;border-top:1px solid rgba(148,163,184,0.25);margin:12px 0;">');
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (hMatch) {
      closeLists();
      const level = Math.min(4, hMatch[1].length);
      html.push(`<h${level} style="margin:12px 0 6px;">${formatInlineMd(hMatch[2])}</h${level}>`);
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed)) {
      if (inOl) { html.push('</ol>'); inOl = false; }
      if (!inUl) { html.push('<ul style="margin:4px 0 8px;padding-left:20px;">'); inUl = true; }
      html.push(`<li>${formatInlineMd(trimmed.replace(/^[-*+]\s+/, ''))}</li>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      if (inUl) { html.push('</ul>'); inUl = false; }
      if (!inOl) { html.push('<ol style="margin:4px 0 8px;padding-left:20px;">'); inOl = true; }
      html.push(`<li>${formatInlineMd(trimmed.replace(/^\d+\.\s+/, ''))}</li>`);
      continue;
    }

    closeLists();
    html.push(`<p style="margin:4px 0 8px;line-height:1.5;">${formatInlineMd(trimmed)}</p>`);
  }

  closeLists();
  targetEl.innerHTML = restoreTokens(html.join(''), store);
  typesetMathInElement(targetEl);
}

export const GUIDE_FLAGS = {
  'pt-br': '🇧🇷',
  en: '🇺🇸',
  es: '🇪🇸',
  fr: '🇫🇷',
  ru: '🇷🇺',
  bg: '🇧🇬',
  uk: '🇺🇦',
  de: '🇩🇪',
  it: '🇮🇹',
  ja: '🇯🇵',
  'zh-cn': '🇨🇳'
};

export function getGuideFlag(rawLang) {
  const lang = resolveGuideLang(rawLang);
  return GUIDE_FLAGS[lang] || '🌐';
}

const GUIDE_LOCALE_STORAGE_KEY = 'pplanex_guide_lang';

export function detectBrowserGuideLang() {
  const candidates = [];
  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
    if (navigator.language) candidates.push(navigator.language);
  }
  for (const raw of candidates) {
    const matched = matchGuideLang(raw);
    if (matched) return matched;
  }
  return 'en';
}

export function applyInitialGuideLocale(langSelectEl) {
  let fromUrl = null;
  if (typeof window !== 'undefined' && window.location) {
    try {
      const urlLang = new URLSearchParams(window.location.search).get('lang');
      fromUrl = matchGuideLang(urlLang);
    } catch (_) {
      fromUrl = null;
    }
  }

  let fromSaved = null;
  try {
    fromSaved = matchGuideLang(localStorage.getItem(GUIDE_LOCALE_STORAGE_KEY));
  } catch (_) {
    fromSaved = null;
  }

  const finalLang = fromUrl || fromSaved || detectBrowserGuideLang();

  if (langSelectEl) {
    const opts = Array.from(langSelectEl.options || []);
    const direct = opts.find((o) => String(o.value).toLowerCase() === finalLang);
    const shortCode = finalLang === 'pt-br' ? 'pt' : finalLang === 'zh-cn' ? 'zh' : finalLang;
    const mapped = direct || opts.find((o) => String(o.value).toLowerCase() === shortCode);
    if (mapped) {
      langSelectEl.value = mapped.value;
    }
    langSelectEl.addEventListener('change', () => {
      try {
        localStorage.setItem(GUIDE_LOCALE_STORAGE_KEY, resolveGuideLang(langSelectEl.value));
      } catch (_) {}
    });
  }

  return finalLang;
}
