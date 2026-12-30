/* ==========================================================================
   Helix — application shell, views and interactions
   Depends on window.HelixEngine (engine.js).
   ========================================================================== */
(function () {
  'use strict';

  const E = window.HelixEngine;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const view = $('#view');
  const sidebarEl = $('#sidebar');
  const topbarEl = $('#topbar');
  const backdropEl = $('#mobile-backdrop');
  const modalRoot = $('#modal-root');
  const toastRoot = $('#toast-root');

  /* ------------------------------------------------------------------ */
  /* Icons                                                               */
  /* ------------------------------------------------------------------ */
  const ICONS = {
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    sparkles: '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14A2 2 0 0 0 15.5 9.94l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/><path d="M20 3v4M22 5h-4M4 17v2M5 18H3"/>',
    dna: '<path d="M8 2c0 5 8 5 8 10s-8 5-8 10"/><path d="M16 2c0 5-8 5-8 10s8 5 8 10"/><path d="M9 5h6M8 8h8M8 16h8M9 19h6"/>',
    tube: '<path d="M9 3h6"/><path d="M10 3v15a2.5 2.5 0 0 0 5 0V3"/><path d="M10 10h5"/><path d="M12 7h1"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    molecule: '<circle cx="12" cy="5" r="2.4"/><circle cx="5" cy="17.5" r="2.4"/><circle cx="19" cy="17.5" r="2.4"/><path d="m10.6 7.1-4.2 8M13.4 7.1l4.2 8M7.4 17.5h9.2"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    arrowDown: '<path d="M12 5v14M5 12l7 7 7-7"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    alert: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    play: '<path d="m7 4 13 8-13 8z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    zap: '<path d="M13 2 3 14h8l-1 8 11-13h-8z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 8.8-8.8M17 6l3 3M14 9l2.5 2.5"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    terminal: '<path d="m4 17 6-6-6-6M12 19h8"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7 15h10"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 17l9 5 9-5"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M9.9 4.2A10.6 10.6 0 0 1 12 4c6.5 0 10 8 10 8a18 18 0 0 1-2.2 3.4M6.6 6.6A18 18 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.3 4.3-.9M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20"/>',
    square: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>',
    lightbulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 16 4-5 4 3 5-7"/>',
    barChart: '<path d="M3 3v18h18"/><path d="m7 16 4-5 4 3 5-7"/>',
    bars: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    pie: '<path d="M21.2 15.9A10 10 0 1 1 8.1 2.8"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>'
  };
  const icon = (name, size, cls) => {
    const s = size || 18;
    const body = ICONS[name] || ICONS.info;
    return `<svg class="icon${cls ? ' ' + cls : ''}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  };

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function fmt(n) {
    if (n == null || Number.isNaN(Number(n))) return '—';
    return Number(n).toLocaleString('en-US');
  }
  function round(n, d) { const f = Math.pow(10, d == null ? 1 : d); return Math.round((n + Number.EPSILON) * f) / f; }
  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
  function numOr(v, fallback) { const n = Number(v); return Number.isFinite(n) && v !== '' && v !== null ? n : fallback; }

  function toast(message, iconName) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `${icon(iconName || 'check', 15)}<span>${esc(message)}</span>`;
    toastRoot.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 260); }, 2400);
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  async function copyText(text, message) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; }
      else ok = fallbackCopy(text);
    } catch (e) { ok = fallbackCopy(text); }
    toast(ok ? (message || 'Copied to clipboard') : 'Copy failed — select the text and copy manually', ok ? 'check' : 'alert');
  }

  function downloadText(filename, text, mime) {
    try {
      const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast(`Downloaded ${filename}`, 'download');
    } catch (e) { toast('Download failed in this browser', 'alert'); }
  }

  function fastaFor(name, seq) {
    const safe = String(name || 'sequence').replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '') || 'sequence';
    const lines = [];
    for (let i = 0; i < seq.length; i += 70) lines.push(seq.slice(i, i + 70));
    return `>${safe}\n${lines.join('\n')}\n`;
  }

  function formatCutPosition(cut, len) {
    if (cut <= 0) return 'at start';
    if (cut >= len) return 'at end';
    return `after ${fmt(cut)}`;
  }

  /* ------------------------------------------------------------------ */
  /* AI settings + state                                                 */
  /* ------------------------------------------------------------------ */
  const AI_PRESETS = {
    deepseek: { label: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat', hint: 'Fast and cost-effective for grounded lab reasoning.' },
    openai: { label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini', hint: 'Use any OpenAI chat-completions model.' },
    openrouter: { label: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', model: 'deepseek/deepseek-chat', hint: 'One key for many hosted model providers.' },
    ollama: { label: 'Ollama (local)', baseUrl: 'http://localhost:11434/v1', model: 'llama3.1', hint: 'Runs a local model; no API key is needed by default.' },
    custom: { label: 'Custom endpoint', baseUrl: '', model: '', hint: 'Any OpenAI-compatible chat-completions endpoint.' }
  };
  const SETTINGS_KEY = 'helix.ai.settings.v1';

  function defaultSettings() {
    return { provider: 'deepseek', baseUrl: AI_PRESETS.deepseek.baseUrl, model: AI_PRESETS.deepseek.model, apiKey: '' };
  }
  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return defaultSettings();
      const parsed = JSON.parse(raw);
      return {
        provider: AI_PRESETS[parsed.provider] ? parsed.provider : 'deepseek',
        baseUrl: typeof parsed.baseUrl === 'string' ? parsed.baseUrl : AI_PRESETS.deepseek.baseUrl,
        model: typeof parsed.model === 'string' ? parsed.model : AI_PRESETS.deepseek.model,
        apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : ''
      };
    } catch (e) { return defaultSettings(); }
  }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ provider: state.ai.provider, baseUrl: state.ai.baseUrl, model: state.ai.model, apiKey: state.ai.apiKey })); } catch (e) { /* storage unavailable */ }
  }
  const AI = loadSettings();

  const initialDna = E.SAMPLES.dna[0];
  const initialProtein = E.SAMPLES.proteins[0];
  const state = {
    route: 'dashboard',
    sequenceRaw: initialDna.sequence,
    sequence: initialDna.sequence,
    sequenceName: initialDna.name,
    sequenceId: initialDna.id,
    sequenceValid: true,
    sequenceError: '',
    seqTab: 'overview',
    proteinRaw: initialProtein.sequence,
    protein: initialProtein.sequence,
    proteinName: initialProtein.name,
    proteinId: initialProtein.id,
    proteinValid: true,
    proteinError: '',
    primerAuto: true,
    primerParams: { start: 1, end: Math.min(initialDna.sequence.length, 1000), targetTm: 60, maxTmDiff: 2, minLen: 18, maxLen: 25, minGc: 40, maxGc: 60, minProduct: 70, maxProduct: 1500 },
    primerResult: null,
    primerShowAll: false,
    crispCas: 'spcas9',
    crispHighOnly: false,
    crispResult: null,
    crispSelected: null,
    digestEnzymes: E.DEFAULT_ENZYMES.slice(),
    digestCircular: false,
    digestSearch: '',
    digestLane: 'combined',
    chat: [],
    chatPending: null,
    chatStreaming: false,
    chatAbort: null,
    pendingPrompt: null,
    ai: { ...AI, hasServerKey: false, connected: false, serverReachable: false },
    aiSettingsOpen: false,
    aiTest: null
  };
  let activeTimer = null;
  function schedule(fn, ms) { if (activeTimer) clearTimeout(activeTimer); activeTimer = setTimeout(fn, ms); }
  function clearScheduled() { if (activeTimer) { clearTimeout(activeTimer); activeTimer = null; } }

  /* ------------------------------------------------------------------ */
  /* Navigation + shell                                                  */
  /* ------------------------------------------------------------------ */
  const NAV = [
    { label: 'Workspace', items: [
      { route: 'dashboard', label: 'Overview', icon: 'dashboard' },
      { route: 'copilot', label: 'Helix Copilot', icon: 'sparkles', badge: 'AI' }
    ] },
    { label: 'Design & analyze', items: [
      { route: 'sequence', label: 'Sequence Lab', icon: 'dna' },
      { route: 'primers', label: 'Primer Studio', icon: 'tube' },
      { route: 'crispr', label: 'CRISPR Design', icon: 'target' },
      { route: 'protein', label: 'Protein Inspector', icon: 'molecule' },
      { route: 'digest', label: 'Digest Studio', icon: 'scissors' }
    ] }
  ];
  const ROUTE_META = {
    dashboard: { title: 'Overview', doc: 'Helix — AI workbench for molecular biology' },
    copilot: { title: 'Helix Copilot', doc: 'Helix Copilot — AI workbench for molecular biology' },
    sequence: { title: 'Sequence Lab', doc: 'Sequence Lab — Helix' },
    primers: { title: 'Primer Studio', doc: 'Primer Studio — Helix' },
    crispr: { title: 'CRISPR Design', doc: 'CRISPR Design — Helix' },
    protein: { title: 'Protein Inspector', doc: 'Protein Inspector — Helix' },
    digest: { title: 'Digest Studio', doc: 'Digest Studio — Helix' }
  };
  const VALID_ROUTES = Object.keys(ROUTE_META);

  function parseHash() {
    const raw = (location.hash || '').replace(/^#\/?/, '').split('?')[0].trim();
    return VALID_ROUTES.includes(raw) ? raw : 'dashboard';
  }
  function navigate(route, opts) {
    if (!VALID_ROUTES.includes(route)) route = 'dashboard';
    if (state.route === route) {
      render(opts && opts.scroll === false ? false : true);
      return;
    }
    location.hash = '#/' + route;
  }
  function isMobileNav() { return window.matchMedia('(max-width: 1080px)').matches; }
  function openSidebar() {
    sidebarEl.classList.add('open');
    backdropEl.hidden = false;
    const btn = $('#menu-toggle');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }
  function closeSidebar() {
    sidebarEl.classList.remove('open');
    backdropEl.hidden = true;
    const btn = $('#menu-toggle');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function renderSidebar() {
    const navHtml = NAV.map((group) => `
      <div class="nav-label">${esc(group.label)}</div>
      ${group.items.map((item) => `
        <a class="nav-item" href="#/${item.route}" data-route="${item.route}">
          <span class="nav-icon">${icon(item.icon, 18)}</span>
          <span>${esc(item.label)}</span>
          ${item.badge ? `<span class="nav-badge">${esc(item.badge)}</span>` : ''}
        </a>`).join('')}
    `).join('');
    sidebarEl.innerHTML = `
      <a class="brand" href="#/dashboard" aria-label="Helix home">
        <span class="brand-mark">${icon('dna', 23)}</span>
        <span class="brand-text">
          <span class="brand-name">Helix<span class="brand-tag">BIO</span></span>
          <span class="brand-sub">Molecular workbench</span>
        </span>
      </a>
      <div class="sidebar-rule"></div>
      <nav aria-label="Tools">${navHtml}</nav>
      <div class="sidebar-spacer"></div>
      <div class="sidebar-note">
        <div class="sidebar-note-icon">${icon('sparkles', 15)}</div>
        <div class="sidebar-note-title">A second pair of eyes</div>
        <div class="sidebar-note-text">Ask the copilot to interpret a sequence, plan a cloning strategy, or review a primer pair.</div>
        <a class="sidebar-note-btn" href="#/copilot">Open Copilot ${icon('arrowRight', 13)}</a>
      </div>
      <div class="sidebar-footer">
        <button type="button" class="sidebar-footer-btn" id="sidebar-settings">${icon('settings', 15)} <span>AI settings</span></button>
        <div class="sidebar-disclaimer">For research planning · not clinical</div>
      </div>`;
    const settingsBtn = $('#sidebar-settings', sidebarEl);
    if (settingsBtn) settingsBtn.addEventListener('click', () => { closeSidebar(); openSettings(); });
    $$('.nav-item', sidebarEl).forEach((a) => a.addEventListener('click', () => { if (isMobileNav()) closeSidebar(); }));
    const brandLink = $('.brand', sidebarEl);
    if (brandLink) brandLink.addEventListener('click', () => { if (isMobileNav()) closeSidebar(); });
    updateNavUI();
  }

  function renderTopbar() {
    topbarEl.innerHTML = `
      <button type="button" class="menu-toggle" id="menu-toggle" aria-label="Open navigation" aria-controls="sidebar" aria-expanded="false">${icon('menu', 20)}</button>
      <div class="crumbs"><span class="crumb-root">Workspace</span><span class="crumb-sep">/</span><span id="crumb-current">Overview</span></div>
      <div class="topbar-right">
        <div class="engine-pill" title="Sequence analysis runs locally in this browser; only copilot prompts are sent to a configured model."><span class="pulse-dot"></span><span>Local engine ready</span></div>
        <button type="button" class="btn btn-ghost btn-sm topbar-ai" id="open-settings">${icon('settings', 14)} <span>AI settings</span></button>
        <div class="avatar" title="Research workspace">HX</div>
      </div>`;
    const btn = $('#menu-toggle', topbarEl);
    if (btn) btn.addEventListener('click', openSidebar);
    const settings = $('#open-settings', topbarEl);
    if (settings) settings.addEventListener('click', openSettings);
  }

  function updateNavUI() {
    $$('.nav-item', sidebarEl).forEach((a) => {
      const active = a.dataset.route === state.route;
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const crumb = $('#crumb-current');
    if (crumb) crumb.textContent = (ROUTE_META[state.route] || ROUTE_META.dashboard).title;
    document.title = (ROUTE_META[state.route] || ROUTE_META.dashboard).doc;
  }

  function render(scrollTop) {
    clearScheduled();
    const meta = ROUTE_META[state.route] || ROUTE_META.dashboard;
    let viewDef;
    switch (state.route) {
      case 'copilot': viewDef = copilotView(); break;
      case 'sequence': viewDef = sequenceView(); break;
      case 'primers': viewDef = primersView(); break;
      case 'crispr': viewDef = crisprView(); break;
      case 'protein': viewDef = proteinView(); break;
      case 'digest': viewDef = digestView(); break;
      default: viewDef = dashboardView();
    }
    updateNavUI();
    view.innerHTML = viewDef.html;
    view.classList.remove('is-entering');
    // Restart the entrance animation only when the route changes.
    if (render._lastRoute !== state.route) {
      void view.offsetWidth;
      view.classList.add('is-entering');
      render._lastRoute = state.route;
    }
    document.title = meta.doc;
    if (typeof viewDef.bind === 'function') viewDef.bind();
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ------------------------------------------------------------------ */
  /* Shared sequence editor + input handling                             */
  /* ------------------------------------------------------------------ */
  function seqChipLabel() {
    if (state.sequenceId) return state.sequenceName;
    return state.sequenceRaw ? 'Custom sequence' : 'No sequence';
  }
  function sequenceEditorHTML(opts) {
    const o = opts || {};
    const rows = o.rows || 3;
    const options = ['<option value=""' + (state.sequenceId ? '' : ' selected') + '>Custom sequence</option>']
      .concat(E.SAMPLES.dna.map((s) => `<option value="${esc(s.id)}"${state.sequenceId === s.id ? ' selected' : ''}>${esc(s.name)} · ${s.sequence.length} bp</option>`))
      .join('');
    const validity = state.sequenceValid
      ? `${fmt(state.sequence.length)} nt${state.sequenceId ? ' · sample loaded' : state.sequenceRaw ? ' · custom sequence' : ''}`
      : state.sequenceError;
    return `
      <div class="card seq-editor">
        <div class="editor-head">
          <div class="editor-title">
            <span class="editor-icon">${icon('dna', 15)}</span>
            <span>Template</span>
            <span class="context-chip" id="seq-chip">${esc(seqChipLabel())}</span>
          </div>
          <div class="editor-actions">
            <div class="select-wrap">
              <select class="select select-sm" id="sample-select" aria-label="Load a sample sequence">${options}</select>
              ${icon('chevronDown', 14)}
            </div>
            <button type="button" class="btn btn-quiet btn-sm" id="clear-seq">${icon('trash', 13)} Clear</button>
          </div>
        </div>
        <textarea id="seq-input" class="seq-textarea" rows="${rows}" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="Paste DNA or RNA — A, C, G, T, U and N are accepted…">${esc(state.sequenceRaw)}</textarea>
        <div class="editor-foot">
          <span id="seq-validity" class="${state.sequenceValid ? '' : 'error'}">${esc(validity)}</span>
          <span>FASTA headers, spaces and digits are ignored</span>
        </div>
      </div>`;
  }
  function updateSeqEditorMeta() {
    const validity = $('#seq-validity');
    const chip = $('#seq-chip');
    const sel = $('#sample-select');
    if (validity) {
      validity.textContent = state.sequenceValid
        ? `${fmt(state.sequence.length)} nt${state.sequenceId ? ' · sample loaded' : state.sequenceRaw ? ' · custom sequence' : ''}`
        : state.sequenceError;
      validity.classList.toggle('error', !state.sequenceValid);
    }
    if (chip) chip.textContent = seqChipLabel();
    if (sel) sel.value = state.sequenceId || '';
  }
  function bindSequenceEditor() {
    const input = $('#seq-input');
    const sel = $('#sample-select');
    const clear = $('#clear-seq');
    if (input) input.addEventListener('input', () => handleDnaInput(input.value));
    if (sel) sel.addEventListener('change', () => {
      if (sel.value) loadDnaSample(sel.value);
      else { sel.value = state.sequenceId || ''; }
    });
    if (clear) clear.addEventListener('click', () => {
      if (input) input.value = '';
      handleDnaInput('');
      if (input) input.focus();
    });
  }

  function resetPrimerForSequence() {
    state.primerAuto = true;
    state.primerResult = null;
    state.primerShowAll = false;
    const len = state.sequence.length;
    state.primerParams.start = 1;
    state.primerParams.end = Math.min(Math.max(len, 1), 1000);
  }
  function loadDnaSample(id) {
    const sample = E.SAMPLES.dna.find((s) => s.id === id);
    if (!sample) return;
    state.sequenceRaw = sample.sequence;
    state.sequence = sample.sequence;
    state.sequenceName = sample.name;
    state.sequenceId = sample.id;
    state.sequenceValid = true;
    state.sequenceError = '';
    state.seqTab = 'overview';
    resetPrimerForSequence();
    state.crispResult = null;
    state.crispSelected = null;
    state.digestLane = 'combined';
    if (state.route === 'dashboard') render();
    else render();
  }
  function loadProteinSample(id) {
    const sample = E.SAMPLES.proteins.find((p) => p.id === id);
    if (!sample) return;
    state.proteinRaw = sample.sequence;
    state.protein = sample.sequence;
    state.proteinName = sample.name;
    state.proteinId = sample.id;
    state.proteinValid = true;
    state.proteinError = '';
    if (state.route === 'protein') {
      const input = $('#protein-input');
      if (input) input.value = state.proteinRaw;
      const sel = $('#protein-sample-select');
      if (sel) sel.value = state.proteinId || '';
      updateProteinEditorMeta();
      renderProteinResults();
    } else {
      render();
    }
  }
  function handleDnaInput(raw) {
    state.sequenceRaw = raw;
    const norm = E.normalizeSequence(raw);
    state.sequenceValid = norm.valid;
    state.sequenceError = norm.valid ? '' : norm.error;
    state.sequence = norm.valid ? norm.sequence : '';
    state.sequenceId = null;
    state.sequenceName = norm.valid ? 'Custom sequence' : state.sequenceName;
    updateSeqEditorMeta();
    const len = norm.valid ? norm.length : 0;
    if (state.route === 'sequence') {
      schedule(() => { renderSeqResults(); }, 180);
    } else if (state.route === 'primers') {
      if (state.primerAuto) {
        state.primerParams.start = 1;
        state.primerParams.end = Math.min(Math.max(len, 1), 1000);
        const s = $('#pf-start'); const e = $('#pf-end');
        if (s) s.value = state.primerParams.start;
        if (e) e.value = state.primerParams.end;
      }
      state.primerResult = null;
      state.primerShowAll = false;
      schedule(() => { computePrimerResult(); }, 320);
    } else if (state.route === 'crispr') {
      state.crispResult = null;
      state.crispSelected = null;
      schedule(() => { computeCrispResult(); }, 300);
    } else if (state.route === 'digest') {
      state.digestLane = 'combined';
      schedule(() => { renderDigestResults(); }, 180);
    }
  }

  function handleProteinInput(raw) {
    state.proteinRaw = raw;
    const norm = E.normalizeProtein(raw);
    state.proteinValid = norm.valid;
    state.proteinError = norm.valid ? '' : norm.error;
    state.protein = norm.valid ? norm.sequence : '';
    state.proteinId = null;
    state.proteinName = norm.valid ? 'Custom protein' : state.proteinName;
    updateProteinEditorMeta();
    schedule(() => { renderProteinResults(); }, 200);
  }
  function updateProteinEditorMeta() {
    const validity = $('#protein-validity');
    const chip = $('#protein-chip');
    const sel = $('#protein-sample-select');
    if (validity) {
      validity.textContent = state.proteinValid
        ? `${fmt(state.protein.length)} aa${state.proteinId ? ' · sample loaded' : ' · custom protein'}`
        : state.proteinError;
      validity.classList.toggle('error', !state.proteinValid);
    }
    if (chip) chip.textContent = state.proteinId ? state.proteinName : (state.proteinRaw ? 'Custom protein' : 'No protein');
    if (sel) sel.value = state.proteinId || '';
  }

  /* ------------------------------------------------------------------ */
  /* Dashboard                                                           */
  /* ------------------------------------------------------------------ */
  const TOOLS = [
    { route: 'copilot', tone: '', icon: 'sparkles', cat: 'AI copilot', title: 'Helix Copilot', desc: 'Ask in plain English. Get sequence-grounded answers, protocol suggestions and practical next steps.', cta: 'Start a conversation', ai: true },
    { route: 'sequence', tone: 'tone-mint', icon: 'dna', cat: 'Analyze', title: 'Sequence Lab', desc: 'GC content, base composition, six-frame translation, ORF discovery and sequence quality checks.', cta: 'Analyze a sequence' },
    { route: 'primers', tone: 'tone-amber', icon: 'tube', cat: 'Design', title: 'Primer Studio', desc: 'Design matched primer pairs with nearest-neighbour Tm, GC, hairpin and dimer checks.', cta: 'Design a pair' },
    { route: 'crispr', tone: 'tone-blue', icon: 'target', cat: 'Design', title: 'CRISPR Design', desc: 'Rank SpCas9, SaCas9 and Cas12a guides with transparent, sequence-aware heuristics.', cta: 'Find guides' },
    { route: 'protein', tone: 'tone-violet', icon: 'molecule', cat: 'Characterize', title: 'Protein Inspector', desc: 'Molecular weight, pI, extinction coefficient, hydropathy and residue composition.', cta: 'Inspect a protein' },
    { route: 'digest', tone: 'tone-cyan', icon: 'scissors', cat: 'Simulate', title: 'Digest Studio', desc: 'Map restriction sites, simulate single or combined digests and predict agarose gel bands.', cta: 'Plan a digest' }
  ];
  const HERO_SAMPLES = [
    { kind: 'dna', id: 'egfp', name: 'EGFP coding sequence', desc: 'Fluorescent reporter · 720 bp', cta: 'Open in Sequence Lab', route: 'sequence', type: 'DNA' },
    { kind: 'dna', id: 'pet28a', name: 'pET-28a MCS cassette', desc: 'T7 expression cassette · multi-cloning site', cta: 'Simulate a digest', route: 'digest', type: 'DNA' },
    { kind: 'protein', id: 'insulin', name: 'Human insulin precursor', desc: '110 aa · preproinsulin', cta: 'Inspect in Protein Lab', route: 'protein', type: 'Protein' },
    { kind: 'protein', id: 'lysozyme', name: 'Hen egg-white lysozyme', desc: '129 aa · antibacterial enzyme', cta: 'Inspect in Protein Lab', route: 'protein', type: 'Protein' }
  ];

  function helixSVG(seq) {
    const clean = String(seq || '').toUpperCase().replace(/[^ACGT]/g, '') || 'ATGCGTACGTAGCTAGCTAGCATCGATCGATGC';
    const bases = clean.slice(0, 80);
    const W = 360, H = 420;
    const step = 5;
    const cy = 210;
    const amp = 56;
    const phase = 0.35;
    const xs = (y) => 180 + amp * Math.sin((y - 24) / 42 + phase);
    const ptsA = [], ptsB = [];
    for (let y = 20; y <= H - 14; y += step) {
      ptsA.push([180 + amp * Math.sin((y - 24) / 42 + phase), y]);
      ptsB.push([180 - amp * Math.sin((y - 24) / 42 + phase), y]);
    }
    const pathOf = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const colors = { A: '#7ce0b8', T: '#ff9070', G: '#f5c96b', C: '#80b9ff' };
    let rungs = '';
    let bi = 0;
    for (let y = 36; y <= H - 32; y += 13.5) {
      const xa = xs(y), xb = 360 - xa;
      if (Math.abs(xa - xb) < 15) { bi++; continue; }
      const b1 = bases[(bi * 3) % bases.length];
      const b2 = ({ A: 'T', T: 'A', G: 'C', C: 'G' })[b1] || 'A';
      const c1 = colors[b1] || '#c8f56a';
      const c2 = colors[b2] || '#6fe7c0';
      const mid = (xa + xb) / 2;
      rungs += `<line x1="${xa.toFixed(1)}" y1="${y.toFixed(1)}" x2="${mid.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${c1}" stroke-width="2" stroke-linecap="round" opacity=".72"/>`;
      rungs += `<line x1="${mid.toFixed(1)}" y1="${y.toFixed(1)}" x2="${xb.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${c2}" stroke-width="2" stroke-linecap="round" opacity=".72"/>`;
      if (bi % 3 === 0) {
        rungs += `<circle cx="${xa.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${c1}" opacity=".9"/><circle cx="${xb.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${c2}" opacity=".9"/>`;
      }
      bi++;
    }
    return `<svg class="helix-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Stylised DNA double helix">
      <defs>
        <linearGradient id="helixStrandA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7ff86"/><stop offset=".55" stop-color="#c8f56a"/><stop offset="1" stop-color="#6fe7c0"/></linearGradient>
        <linearGradient id="helixStrandB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#73d6f2"/><stop offset=".55" stop-color="#6fe7c0"/><stop offset="1" stop-color="#c8f56a"/></linearGradient>
        <filter id="helixGlow" x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <ellipse cx="180" cy="210" rx="96" ry="150" fill="none" stroke="rgba(200,245,106,.08)" stroke-width="1" stroke-dasharray="3 8"/>
      ${rungs}
      <path d="${pathOf(ptsA)}" fill="none" stroke="url(#helixStrandA)" stroke-width="3.4" stroke-linecap="round" filter="url(#helixGlow)"/>
      <path d="${pathOf(ptsB)}" fill="none" stroke="url(#helixStrandB)" stroke-width="3.4" stroke-linecap="round" filter="url(#helixGlow)"/>
    </svg>`;
  }

  function dashboardView() {
    let visualSeq = state.sequenceValid && state.sequence.length >= 20 ? state.sequence : E.SAMPLES.dna[0].sequence;
    let visualName = state.sequenceValid && state.sequenceRaw ? state.sequenceName : E.SAMPLES.dna[0].name;
    const a = E.analyzeSequence(visualSeq);
    const guideCount = E.findGuides(visualSeq, 'spcas9').totalSites;
    const orfValue = a.longestOrf ? `${a.longestOrf.aaLength} aa` : 'None';
    const html = `
      <section class="hero">
        <div class="hero-copy">
          <div class="hero-eyebrow"><span class="pulse-dot"></span> AI workbench for molecular biology</div>
          <h1>From sequence to<br><span class="grad-text">bench-ready insight.</span></h1>
          <p class="hero-sub">Design primers, rank CRISPR guides, inspect proteins and simulate digests — with an AI copilot that understands the sequence you're working on.</p>
          <form class="hero-prompt" id="hero-form" autocomplete="off">
            <div class="hero-prompt-top">
              <div class="prompt-icon">${icon('sparkles', 15)}</div>
              <textarea id="hero-input" rows="2" placeholder="Paste a DNA sequence or ask a biology question…" aria-label="Ask Helix or paste a sequence"></textarea>
            </div>
            <div class="prompt-foot">
              <div class="prompt-suggest">
                <button type="button" data-hero-suggest="Analyze the current sequence">Analyze sequence</button>
                <button type="button" data-hero-suggest="Design primers for the current sequence">Design primers</button>
                <button type="button" data-hero-suggest="Find the best SpCas9 guides for the current sequence">Rank guides</button>
                <button type="button" data-hero-suggest="Explain how primer Tm is calculated and what affects it">Explain Tm</button>
              </div>
              <button type="submit" class="prompt-submit" aria-label="Run prompt">${icon('arrowUp', 18)}</button>
            </div>
          </form>
          <div class="hero-meta">
            <span><i class="meta-dot green"></i> Local analysis engine</span>
            <span><i class="meta-dot blue"></i> Bring your own model</span>
            <span><i class="meta-dot amber"></i> 6 integrated tools</span>
          </div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <div class="visual-top">
            <span class="visual-kicker"><span class="visual-live"></span> Sequence intelligence</span>
            <span class="visual-file">${esc(visualName)}</span>
          </div>
          <div class="helix-stage">${helixSVG(visualSeq)}</div>
          <div class="float-chip chip-gc">
            <span class="float-chip-icon">${icon('pie', 14)}</span>
            <span><span class="float-chip-label">GC content</span><br><span class="float-chip-value">${a.gcPercent}%</span></span>
          </div>
          <div class="float-chip chip-orf">
            <span class="float-chip-icon">${icon('activity', 14)}</span>
            <span><span class="float-chip-label">Longest ORF</span><br><span class="float-chip-value">${esc(orfValue)}</span></span>
          </div>
          <div class="float-chip chip-guides">
            <span class="float-chip-icon">${icon('target', 14)}</span>
            <span><span class="float-chip-label">SpCas9 sites</span><br><span class="float-chip-value">${fmt(guideCount)}</span></span>
          </div>
          <div class="visual-foot"><span>${icon('lock', 11)} Computed locally from ${fmt(a.length)} bp</span><span>${a.type}${a.longestOrf ? ' · ' + (a.longestOrf.strand === '+' ? '+' : '−') + Math.abs(a.longestOrf.frame) : ''}</span></div>
        </div>
      </section>

      <section aria-labelledby="tools-title">
        <div class="section-head">
          <div><div class="eyebrow">The workbench</div><h2 id="tools-title">One workspace. Every assay.</h2><p>Purpose-built tools that share the same sequence context — no copy-paste between tabs.</p></div>
          <span class="section-note">6 tools · 1 shared workspace</span>
        </div>
        <div class="tool-grid">
          ${TOOLS.map((t) => `
            <a class="tool-card ${t.tone}${t.ai ? ' copilot' : ''}" href="#/${t.route}" style="text-decoration:none">
              <div class="tool-card-top">
                <div class="tool-icon">${icon(t.icon, 20)}</div>
                <div class="tool-arrow">${icon('arrowRight', 15)}</div>
              </div>
              <div class="tool-cat">${esc(t.cat)}</div>
              <div class="tool-title">${esc(t.title)}${t.ai ? '<span class="ai-chip">AI</span>' : ''}</div>
              <div class="tool-desc">${esc(t.desc)}</div>
              <div class="tool-bottom">${esc(t.cta)} ${icon('arrowRight', 12)}</div>
            </a>`).join('')}
        </div>
      </section>

      <section class="samples-section" aria-labelledby="samples-title">
        <div class="section-head">
          <div><div class="eyebrow">No sequence handy?</div><h2 id="samples-title">Start with a known sample</h2></div>
          <span class="section-note">Loads into the shared workspace</span>
        </div>
        <div class="sample-grid">
          ${HERO_SAMPLES.map((s) => `
            <button type="button" class="sample-card" data-sample-kind="${s.kind}" data-sample-id="${s.id}" data-go="${s.route}">
              <div class="sample-top">
                <span class="sample-type ${s.type === 'DNA' ? 'dna' : 'protein'}">${s.type === 'DNA' ? icon('dna', 12) : icon('molecule', 12)} ${esc(s.type)}</span>
                <span class="sample-arrow">${icon('arrowRight', 15)}</span>
              </div>
              <div class="sample-name">${esc(s.name)}</div>
              <div class="sample-desc">${esc(s.desc)}</div>
              <div class="sample-cta">${esc(s.cta)} ${icon('arrowRight', 11)}</div>
            </button>`).join('')}
        </div>
      </section>

      <div class="page-footnote">${icon('shield', 13)}<span>Helix supports research planning and education. Primer, guide and digest outputs are in-silico heuristics — confirm specificity and performance experimentally, and do not use them for clinical decisions.</span></div>`;
    return { html, bind: bindDashboard };
  }

  function bindDashboard() {
    const form = $('#hero-form');
    const input = $('#hero-input');
    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) { input.focus(); toast('Paste a sequence or ask a question first', 'info'); return; }
        const n = E.normalizeSequence(text);
        if (n.valid && n.sequence.length >= 20 && text.replace(/\s+/g, '').length >= 20 && !/[a-z]/i.test(text.replace(/[ACGTUNacgtun\s\d>]/g, ''))) {
          state.sequenceRaw = text.trim();
          state.sequence = n.sequence;
          state.sequenceName = 'Pasted sequence';
          state.sequenceId = null;
          state.sequenceValid = true;
          state.sequenceError = '';
          resetPrimerForSequence();
          state.crispResult = null;
          navigate('sequence');
        } else {
          submitHeroPrompt(text);
        }
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
      });
    }
    $$('[data-hero-suggest]', view).forEach((b) => b.addEventListener('click', () => submitHeroPrompt(b.dataset.heroSuggest)));
    $$('[data-sample-kind]', view).forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.sampleKind === 'protein') loadProteinSample(b.dataset.sampleId);
      else loadDnaSample(b.dataset.sampleId);
      navigate(b.dataset.go);
    }));
  }

  function submitHeroPrompt(text) {
    if (state.route === 'copilot') {
      sendChat(text);
    } else {
      state.pendingPrompt = text;
      navigate('copilot');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Chart helpers                                                       */
  /* ------------------------------------------------------------------ */
  function gcChartSVG(points, meanGc, length, windowSize) {
    if (!points || points.length < 2) {
      return '<div class="empty" style="min-height:170px;padding:24px"><div class="empty-text">The sequence is too short for a GC profile. Load at least 20 nt.</div></div>';
    }
    const W = 680, H = 196, pL = 36, pR = 14, pT = 14, pB = 28;
    const n = points.length;
    const x = (i) => pL + (i / (n - 1)) * (W - pL - pR);
    const y = (v) => pT + (1 - clamp(v, 0, 100) / 100) * (H - pT - pB);
    const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.gc).toFixed(1)}`).join(' ');
    const area = `${line} L ${x(n - 1).toFixed(1)} ${y(0).toFixed(1)} L ${x(0).toFixed(1)} ${y(0).toFixed(1)} Z`;
    let grid = '';
    [25, 50, 75].forEach((v) => {
      grid += `<line x1="${pL}" y1="${y(v).toFixed(1)}" x2="${W - pR}" y2="${y(v).toFixed(1)}" stroke="rgba(205,236,220,.075)" stroke-width="1" stroke-dasharray="2 5"/><text x="${pL - 8}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#60776d">${v}%</text>`;
    });
    const meanY = y(meanGc);
    const firstPos = points[0].pos;
    const lastPos = points[n - 1].pos + windowSize - 1;
    const midPos = Math.round((firstPos + lastPos) / 2);
    return `<svg class="chart-svg gc-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="GC content across the sequence, mean ${meanGc} percent">
      <defs>
        <linearGradient id="gcArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f56a" stop-opacity=".28"/><stop offset="1" stop-color="#c8f56a" stop-opacity=".015"/></linearGradient>
        <linearGradient id="gcLine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8f56a"/><stop offset="1" stop-color="#6fe7c0"/></linearGradient>
      </defs>
      ${grid}
      <line x1="${pL}" y1="${meanY.toFixed(1)}" x2="${W - pR}" y2="${meanY.toFixed(1)}" stroke="#f7c36a" stroke-opacity=".65" stroke-width="1.2" stroke-dasharray="4 4"/>
      <text x="${W - pR - 2}" y="${(meanY - 5).toFixed(1)}" text-anchor="end" font-size="9" fill="#c8a565">mean ${meanGc}%</text>
      <path d="${area}" fill="url(#gcArea)"/>
      <path d="${line}" fill="none" stroke="url(#gcLine)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${x(n - 1).toFixed(1)}" cy="${y(points[n - 1].gc).toFixed(1)}" r="3.2" fill="#6fe7c0" stroke="#07100d" stroke-width="1.5"/>
      <line x1="${pL}" y1="${H - pB}" x2="${W - pR}" y2="${H - pB}" stroke="rgba(205,236,220,.13)" stroke-width="1"/>
      <text x="${pL}" y="${H - 8}" font-size="9" fill="#60776d">${fmt(firstPos)} bp</text>
      <text x="${W - pR}" y="${H - 8}" text-anchor="end" font-size="9" fill="#60776d">${fmt(lastPos)} bp</text>
      <text x="${pL + (W - pL - pR) / 2}" y="${H - 8}" text-anchor="middle" font-size="9" fill="#60776d">${fmt(midPos)} bp</text>
    </svg>`;
  }

  /* ------------------------------------------------------------------ */
  /* Sequence Lab                                                        */
  /* ------------------------------------------------------------------ */
  function sequenceView() {
    const html = `
      <div class="page-head">
        <div class="page-head-copy">
          <div class="eyebrow">${icon('dna', 12)} Sequence Lab</div>
          <h1 class="page-title">Read the sequence <span class="grad-text">before the bench.</span></h1>
          <p class="page-sub">Composition, GC landscape, reverse complement, six-frame translation and open reading frames — recomputed live as you edit.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-ghost" id="seq-download">${icon('download', 15)} FASTA</button>
          <a class="btn btn-primary" href="#/copilot">${icon('sparkles', 15)} Ask Copilot</a>
        </div>
      </div>
      ${sequenceEditorHTML({ rows: 4 })}
      <div class="seq-results-root" id="seq-results">${seqResultsHTML()}</div>
      <div class="page-footnote">${icon('shield', 13)}<span>Nearest-neighbour Tm uses SantaLucia (1998) parameters at 50 mM Na⁺, 1.5 mM Mg²⁺, 0.2 mM dNTPs and 0.25 µM oligo. Molecular weight for DNA is the common sodium-salt approximation of 650 Da/bp.</span></div>`;
    return { html, bind: bindSequenceView };
  }
  function bindSequenceView() {
    bindSequenceEditor();
    const results = $('#seq-results');
    if (results) results.addEventListener('click', onSeqResultsClick);
    const dl = $('#seq-download');
    if (dl) dl.addEventListener('click', () => {
      if (!state.sequenceValid) { toast('Load a valid sequence first', 'alert'); return; }
      downloadText(`${(state.sequenceName || 'sequence').replace(/[^a-z0-9]+/gi, '_')}.fasta`, fastaFor(state.sequenceName, state.sequenceRaw.replace(/\s+/g, '')));
    });
  }
  function onSeqResultsClick(e) {
    const tabBtn = e.target.closest('[data-seq-tab]');
    if (tabBtn) {
      state.seqTab = tabBtn.dataset.seqTab;
      renderSeqResults();
      return;
    }
    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    if (action === 'load-egfp') { loadDnaSample('egfp'); return; }
    if (action === 'copy-rc') {
      const a = E.analyzeSequence(state.sequence);
      if (a.valid) copyText(a.reverseComplement, 'Reverse complement copied');
      return;
    }
    if (action === 'copy-frame') {
      const sf = E.sixFrameTranslation(state.sequence);
      const f = sf.frames[Number(actionEl.dataset.frame)];
      if (f) copyText(f.protein, `Frame ${f.label} translation copied`);
      return;
    }
    if (action === 'copy-orf') {
      const orf = E.findORFs(state.sequence, 20)[Number(actionEl.dataset.index)];
      if (orf) copyText(orf.protein, 'Protein sequence copied');
      return;
    }
    if (action === 'inspect-orf') {
      const orf = E.findORFs(state.sequence, 20)[Number(actionEl.dataset.index)];
      if (!orf) return;
      state.proteinRaw = orf.protein;
      state.protein = orf.protein;
      state.proteinId = null;
      state.proteinName = `ORF ${orf.strand}${Math.abs(orf.frame)} · ${orf.start}–${orf.end}`;
      state.proteinValid = true;
      state.proteinError = '';
      navigate('protein');
      return;
    }
    if (action === 'seq-to-primer') {
      const end = Math.min(state.sequence.length, 1000);
      state.primerParams.start = 1;
      state.primerParams.end = end;
      state.primerAuto = true;
      state.primerResult = null;
      navigate('primers');
      return;
    }
    if (action === 'seq-to-crisp') {
      state.crispResult = null;
      state.crispSelected = null;
      navigate('crispr');
      return;
    }
  }
  function renderSeqResults() {
    const root = $('#seq-results');
    if (!root) return;
    if (!state.sequenceValid) {
      state.seqTab = 'overview';
    }
    root.innerHTML = seqResultsHTML();
  }
  function seqResultsHTML() {
    if (!state.sequenceValid) {
      return `<div class="card"><div class="empty">
        <div class="empty-icon">${icon('alert', 22)}</div>
        <div class="empty-title">That sequence doesn't look right</div>
        <div class="empty-text">${esc(state.sequenceError || 'Paste a DNA or RNA sequence using A, C, G, T, U and N.')}</div>
        <div class="empty-actions"><button type="button" class="btn btn-primary btn-sm" data-action="load-egfp">Load EGFP sample</button></div>
      </div></div>`;
    }
    const a = E.analyzeSequence(state.sequence);
    const tabs = [
      { id: 'overview', label: 'Overview', iconName: 'pie' },
      { id: 'translation', label: 'Six-frame translation', iconName: 'layers', count: 6 },
      { id: 'orfs', label: 'ORFs', iconName: 'list', count: a.orfCount }
    ];
    const tabbar = `<div class="tabbar" role="tablist" aria-label="Sequence analysis views">
      ${tabs.map((t) => `<button type="button" role="tab" aria-selected="${state.seqTab === t.id}" class="tab${state.seqTab === t.id ? ' active' : ''}" data-seq-tab="${t.id}">${icon(t.iconName, 14)} ${esc(t.label)}${t.count !== undefined ? `<span class="tab-count">${t.count}</span>` : ''}</button>`).join('')}
    </div>`;
    const stats = `<div class="stats">
      <div class="stat"><div class="stat-label">${icon('dna', 12)} Length</div><div class="stat-value">${fmt(a.length)} <span class="stat-unit">${a.isRna ? 'nt' : 'bp'}</span></div><div class="stat-foot">${a.type}${a.mixedUT ? ' · U normalized to T' : ''}${a.note && a.mixedUT ? '' : ''}</div></div>
      <div class="stat accent"><div class="stat-label">${icon('pie', 12)} GC content</div><div class="stat-value">${a.gcPercent}<span class="stat-unit">%</span></div><div class="stat-foot">${a.ambiguous ? `${a.ambiguous} N excluded from calculation` : 'G + C among resolved bases'}</div></div>
      <div class="stat"><div class="stat-label">${icon('activity', 12)} Molecular weight</div><div class="stat-value">${a.mwKda} <span class="stat-unit">kDa</span></div><div class="stat-foot">Approx. · ${a.mwLabel}</div></div>
      <div class="stat cool"><div class="stat-label">${icon('target', 12)} Longest ORF</div><div class="stat-value">${a.longestOrf ? fmt(a.longestOrf.aaLength) : '—'}${a.longestOrf ? ' <span class="stat-unit">aa</span>' : ''}</div><div class="stat-foot">${a.longestOrf ? `Frame ${a.longestOrf.strand === '+' ? '+' : '−'}${Math.abs(a.longestOrf.frame)} · ${fmt(a.longestOrf.start)}–${fmt(a.longestOrf.end)}` : 'No ORF ≥ 20 aa on either strand'}</div></div>
    </div>`;
    let body = '';
    if (state.seqTab === 'overview') {
      const baseColors = { A: '#7ce0b8', T: '#ff9070', G: '#f5c96b', C: '#80b9ff' };
      const compTotal = a.length - a.ambiguous;
      const baseRows = ['A', 'T', 'G', 'C'].map((b) => {
        const p = compTotal > 0 ? round(a.counts[b] / compTotal * 100, 1) : 0;
        return `<div class="base-row">
          <span class="base-letter" style="--base-color:${baseColors[b]}">${b}</span>
          <div class="base-bar"><div class="base-bar-fill" style="--base-color:${baseColors[b]}; width:${Math.max(p, 0.8)}%"></div></div>
          <span class="base-count">${fmt(a.counts[b])}</span>
          <span class="base-percent">${p}%</span>
        </div>`;
      }).join('');
      const nRow = a.ambiguous ? `<div class="base-row"><span class="base-letter">N</span><div class="base-bar"><div class="base-bar-fill" style="--base-color:#8aa096; width:${Math.max(a.ambiguous / a.length * 100, 0.8)}%"></div></div><span class="base-count">${fmt(a.ambiguous)}</span><span class="base-percent">${round(a.ambiguous / a.length * 100, 1)}%</span></div>` : '';
      const C = 2 * Math.PI * 48;
      const gcArc = C * a.gcPercent / 100;
      const donut = `<div class="donut">
        <svg viewBox="0 0 120 120" role="img" aria-label="GC content ${a.gcPercent} percent">
          <defs><linearGradient id="donutGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8f56a"/><stop offset="1" stop-color="#6fe7c0"/></linearGradient></defs>
          <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,.065)" stroke-width="11"/>
          <circle cx="60" cy="60" r="48" fill="none" stroke="url(#donutGrad)" stroke-width="11" stroke-dasharray="${gcArc.toFixed(1)} ${(C - gcArc).toFixed(1)}"/>
        </svg>
        <div class="donut-center"><span class="donut-value">${a.gcPercent}%</span><span class="donut-label">GC content</span></div>
      </div>`;
      const insights = a.insights.map((t) => `<div class="insight-item"><span class="insight-icon">${icon('sparkles', 12)}</span><span>${esc(t)}</span></div>`).join('');
      body = `
        <div class="overview-grid">
          <div class="card">
            <div class="card-head">
              <div><div class="card-title">${icon('pie', 15)} Base composition</div><div class="card-sub">Resolved A/T/G/C counts and share of the sequence</div></div>
              <span class="pill neutral">${a.type}</span>
            </div>
            <div class="composition-layout">${donut}<div class="base-list">${baseRows}${nRow}</div></div>
            <div class="comp-foot">
              ${a.tm !== null ? `<span>${icon('activity', 12)} Oligo Tm <strong>${a.tm} °C</strong> <span class="faint">nearest-neighbour</span></span>` : ''}
              <span>GC skew <strong>${a.gcSkew > 0 ? '+' : ''}${a.gcSkew}</strong></span>
              <span>AT skew <strong>${a.atSkew > 0 ? '+' : ''}${a.atSkew}</strong></span>
              ${a.ambiguous ? `<span><strong>${a.ambiguous}</strong> ambiguous N</span>` : ''}
            </div>
          </div>
          <div class="card">
            <div class="card-head">
              <div><div class="card-title">${icon('sparkles', 15)} Sequence insights</div><div class="card-sub">Automatic read-out from the deterministic engine</div></div>
              <span class="card-tag">Heuristic</span>
            </div>
            <div class="insight-list">${insights}</div>
            <div class="comp-foot"><span>${icon('lock', 12)} Generated locally — no model call</span></div>
          </div>
          <div class="card">
            <div class="card-head">
              <div><div class="card-title">${icon('chart', 15)} GC content profile</div><div class="card-sub">${a.gcWindow} nt sliding window across the sequence</div></div>
            </div>
            <div class="chart-wrap">${gcChartSVG(a.gcPlot, a.gcPercent, a.length, a.gcWindow)}</div>
            <div class="chart-legend"><span class="legend-key"><span class="legend-line"></span>Window GC%</span><span class="legend-key"><span class="legend-line dashed"></span>Overall mean (${a.gcPercent}%)</span><span class="legend-key"><span class="legend-box"></span>Area under curve</span></div>
          </div>
          <div class="card">
            <div class="card-head">
              <div><div class="card-title">${icon('refresh', 15)} Reverse complement</div><div class="card-sub">Antiparallel strand, written 5′ → 3′</div></div>
              <div class="card-actions"><button type="button" class="icon-btn" data-action="copy-rc" title="Copy reverse complement" aria-label="Copy reverse complement">${icon('copy', 14)}</button></div>
            </div>
            <div class="revcomp-box">${esc(a.reverseComplement)}</div>
            <div class="revcomp-meta"><span>${a.isRna ? 'RNA' : 'DNA'} · ${fmt(a.length)} nt</span><span>${a.reverseComplement === state.sequence ? 'Palindrome / self-complementary' : 'Tap the copy icon to reuse'}</span></div>
            <div class="card-actions" style="margin-top:14px; flex-wrap:wrap">
              <button type="button" class="btn btn-ghost btn-sm" data-action="seq-to-primer">${icon('tube', 14)} Design primers</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="seq-to-crisp">${icon('target', 14)} Find guides</button>
            </div>
          </div>
        </div>`;
    } else if (state.seqTab === 'translation') {
      const sf = E.sixFrameTranslation(state.sequence);
      const maxLen = 600;
      const anyTrunc = sf.frames.some((f) => f.protein.length > maxLen);
      const rows = sf.frames.map((f, idx) => {
        const trunc = f.protein.length > maxLen;
        const shown = trunc ? f.protein.slice(0, maxLen) : f.protein;
        let seqHtml = esc(shown).replace(/\*/g, '<span class="stop">*</span>');
        if (seqHtml.startsWith('M')) seqHtml = '<span class="start">M</span>' + seqHtml.slice(1);
        return `<div class="frame-row">
          <span class="frame-label${f.strand === '-' ? ' minus' : ''}">${esc(f.label)}</span>
          <div class="frame-seq">${seqHtml || '<span class="faint">—</span>'}${trunc ? ' <span class="faint">… +' + (f.protein.length - maxLen) + ' aa</span>' : ''}</div>
          <button type="button" class="icon-btn" data-action="copy-frame" data-frame="${idx}" title="Copy frame ${esc(f.label)}" aria-label="Copy frame ${esc(f.label)}">${icon('copy', 13)}</button>
        </div>`;
      }).join('');
      body = `<div class="card">
        <div class="card-head">
          <div><div class="card-title">${icon('layers', 15)} Six-frame translation</div><div class="card-sub">Three forward frames and three reverse-complement frames, standard genetic code</div></div>
          <span class="card-tag">+1 to −3</span>
        </div>
        <div class="frame-list">${rows}</div>
        <div class="frame-note">${icon('info', 12)} <span><span class="accent-text">M</span> marks a start methionine and <span style="color:var(--red)">*</span> marks a stop codon. Character coloring is for orientation only; an ORF requires an ATG followed by an in-frame stop.</span></div>
        ${anyTrunc ? '<div class="frame-note">Frames are truncated to 600 aa for display. Use the ORFs tab for complete open reading frames.</div>' : ''}
      </div>`;
    } else {
      const orfs = a.orfs;
      const shown = orfs.slice(0, 25);
      const rows = shown.map((o, i) => `
        <tr>
          <td class="nowrap"><span class="pill ${o.strand === '+' ? 'good' : 'info'}">${o.strand}${Math.abs(o.frame)}</span></td>
          <td class="mono nowrap">${fmt(o.start)}–${fmt(o.end)}</td>
          <td class="nowrap">${fmt(o.aaLength)} aa <span class="faint">· ${fmt(o.ntLength)} nt</span></td>
          <td><span class="orf-protein" title="${esc(o.protein)}">${esc(o.protein.slice(0, 38))}${o.protein.length > 38 ? '…' : ''}</span></td>
          <td class="nowrap">
            <button type="button" class="link-btn" data-action="inspect-orf" data-index="${i}">${icon('molecule', 12)} Inspect</button>
            <button type="button" class="icon-btn" data-action="copy-orf" data-index="${i}" title="Copy protein" aria-label="Copy protein">${icon('copy', 13)}</button>
          </td>
        </tr>`).join('');
      body = `<div class="card">
        <div class="card-head">
          <div><div class="card-title">${icon('list', 15)} Open reading frames</div><div class="card-sub">ATG start, in-frame stop, minimum 20 aa — scanned on both strands</div></div>
          <span class="card-tag">${orfs.length} found</span>
        </div>
        ${orfs.length ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>Frame</th><th>Coordinates</th><th>Length</th><th>Protein (N-terminal preview)</th><th>Actions</th></tr></thead>
            <tbody>${rows}</tbody>
          </table></div>
          ${orfs.length > 25 ? `<div class="table-note">Showing the 25 longest ORFs of ${orfs.length}. Reduce sequence length or raise the minimum ORF length in code for a narrower list.</div>` : ''}
          <div class="table-note">${icon('info', 12)} ORFs are predicted from the primary sequence only — they are not evidence of expression. For a complete CDS, verify the start codon context (Kozak/Shine–Dalgarno) and the reading frame against your reference.</div>` : `<div class="empty"><div class="empty-icon">${icon('list', 22)}</div><div class="empty-title">No ORFs of 20 aa or more</div><div class="empty-text">Short oligos and non-coding sequences often have no qualifying ORF. Try a longer template such as the EGFP coding sequence.</div></div>`}
      </div>`;
    }
    return `${tabbar}${stats}${body}`;
  }

  /* ------------------------------------------------------------------ */
  /* Primer Studio                                                       */
  /* ------------------------------------------------------------------ */
  function ringClass(score) {
    if (score >= 86) return 'good';
    if (score >= 72) return 'okay';
    if (score >= 58) return 'fair';
    return 'low';
  }
  function ratingPillClass(rating) {
    if (rating === 'Excellent') return 'good';
    if (rating === 'Good') return 'info';
    if (rating === 'Fair') return 'warn';
    return 'bad';
  }
  function primersView() {
    if (state.primerResult === null) calculatePrimerResult();
    const p = state.primerParams;
    const html = `
      <div class="page-head">
        <div class="page-head-copy">
          <div class="eyebrow">${icon('tube', 12)} Primer Studio</div>
          <h1 class="page-title">Primers that <span class="grad-text">play well together.</span></h1>
          <p class="page-sub">Pick a target region and get matched primer pairs scored on Tm, GC, 3′ stability, hairpins, dimers and template matches.</p>
        </div>
        <div class="page-actions"><a class="btn btn-ghost" href="#/copilot">${icon('sparkles', 15)} Ask Copilot</a></div>
      </div>
      ${sequenceEditorHTML({ rows: 3 })}
      <div class="primer-layout">
        <div class="card param-card">
          <div class="card-head">
            <div><div class="card-title">${icon('sliders', 15)} Design parameters</div><div class="card-sub">Defaults follow common PCR practice</div></div>
          </div>
          <form class="param-form" id="primer-form" autocomplete="off">
            <div class="param-section">
              <div class="field-label">Target region <span class="hint">1-based, inclusive</span></div>
              <div class="field-grid two">
                <label class="field"><span class="field-label">Start (bp)</span><input class="input" id="pf-start" type="number" min="1" step="1" value="${p.start}"></label>
                <label class="field"><span class="field-label">End (bp)</span><input class="input" id="pf-end" type="number" min="1" step="1" value="${p.end}"></label>
              </div>
              <button type="button" class="link-btn" data-action="reset-target" style="align-self:flex-start">${icon('refresh', 12)} Reset to default target</button>
            </div>
            <div class="param-divider"></div>
            <div class="param-section">
              <div class="field-label">Thermodynamics <span class="hint">50 mM Na⁺ · 1.5 mM Mg²⁺</span></div>
              <div class="field-grid two">
                <label class="field"><span class="field-label">Target Tm (°C)</span><input class="input" id="pf-tm" type="number" min="40" max="80" step="0.5" value="${p.targetTm}"></label>
                <label class="field"><span class="field-label">Max ΔTm (°C)</span><input class="input" id="pf-diff" type="number" min="0.5" max="10" step="0.1" value="${p.maxTmDiff}"></label>
              </div>
              <div class="field-grid two">
                <label class="field"><span class="field-label">Min length (nt)</span><input class="input" id="pf-minlen" type="number" min="15" max="35" step="1" value="${p.minLen}"></label>
                <label class="field"><span class="field-label">Max length (nt)</span><input class="input" id="pf-maxlen" type="number" min="15" max="40" step="1" value="${p.maxLen}"></label>
              </div>
              <div class="field-grid two">
                <label class="field"><span class="field-label">GC min (%)</span><input class="input" id="pf-gcmin" type="number" min="10" max="90" step="1" value="${p.minGc}"></label>
                <label class="field"><span class="field-label">GC max (%)</span><input class="input" id="pf-gcmax" type="number" min="10" max="90" step="1" value="${p.maxGc}"></label>
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-block">${icon('sparkles', 15)} Design primers</button>
            <p class="field-note">Product size is limited to 70–1,500 bp. Pairs are ranked by a transparent heuristic — always check specificity with Primer-BLAST or a similar genome-wide tool before ordering.</p>
          </form>
        </div>
        <div class="primer-results" id="primer-results">${primerResultsHTML()}</div>
      </div>
      <div class="page-footnote">${icon('info', 13)}<span>Tm is calculated with SantaLucia (1998) nearest-neighbour parameters, using 50 mM Na⁺, 1.5 mM Mg²⁺, 0.2 mM dNTPs and 0.25 µM oligo. Hairpin and dimer checks are sequence heuristics, not thermodynamic simulations.</span></div>`;
    return { html, bind: bindPrimersView };
  }
  function readPrimerParams() {
    const p = state.primerParams;
    const len = state.sequence.length || 1;
    p.start = clamp(Math.round(numOr($('#pf-start') ? $('#pf-start').value : p.start, p.start)), 1, len);
    p.end = clamp(Math.round(numOr($('#pf-end') ? $('#pf-end').value : p.end, p.end)), 1, len);
    p.targetTm = clamp(numOr($('#pf-tm') ? $('#pf-tm').value : p.targetTm, 60), 40, 80);
    p.maxTmDiff = clamp(numOr($('#pf-diff') ? $('#pf-diff').value : p.maxTmDiff, 2), 0.5, 10);
    p.minLen = clamp(Math.round(numOr($('#pf-minlen') ? $('#pf-minlen').value : p.minLen, 18)), 15, 35);
    p.maxLen = clamp(Math.round(numOr($('#pf-maxlen') ? $('#pf-maxlen').value : p.maxLen, 25)), 15, 40);
    p.minGc = clamp(numOr($('#pf-gcmin') ? $('#pf-gcmin').value : p.minGc, 40), 10, 90);
    p.maxGc = clamp(numOr($('#pf-gcmax') ? $('#pf-gcmax').value : p.maxGc, 60), 10, 90);
  }
  function calculatePrimerResult() {
    if (!state.sequenceValid) {
      state.primerResult = { valid: false, error: state.sequenceError || 'Paste a valid DNA template to design primers.' };
      return state.primerResult;
    }
    const p = state.primerParams;
    const len = state.sequence.length;
    p.start = clamp(Math.round(numOr(p.start, 1)), 1, len);
    p.end = clamp(Math.round(numOr(p.end, Math.min(len, 1000))), 1, len);
    state.primerResult = E.designPrimers(state.sequence, {
      start: p.start, end: p.end, targetTm: p.targetTm, maxTmDiff: p.maxTmDiff,
      minLen: p.minLen, maxLen: p.maxLen, minGc: p.minGc, maxGc: p.maxGc,
      minProduct: p.minProduct, maxProduct: p.maxProduct
    });
    return state.primerResult;
  }
  function computePrimerResult() {
    calculatePrimerResult();
    renderPrimerResults();
  }
  function renderPrimerResults() {
    const root = $('#primer-results');
    if (!root) return;
    root.innerHTML = primerResultsHTML();
  }
  function primerResultsHTML() {
    const r = state.primerResult;
    if (!r) return '';
    if (!r.valid) {
      return `<div class="card"><div class="empty">
        <div class="empty-icon">${icon('alert', 22)}</div>
        <div class="empty-title">Let's tune the design</div>
        <div class="empty-text">${esc(r.error || 'No primer pair could be designed for this template.')}</div>
        <div class="empty-actions">
          <button type="button" class="btn btn-primary btn-sm" data-action="reset-target">${icon('refresh', 13)} Reset target</button>
          ${state.sequenceId !== 'egfp' ? `<button type="button" class="btn btn-ghost btn-sm" data-action="load-egfp">Load EGFP sample</button>` : ''}
        </div>
        <div class="empty-text" style="margin-top:14px; font-size:11px">Tips: set the target region to at least 70 bp, widen the GC/Tm window, or allow 18–25 nt primers.</div>
      </div></div>`;
    }
    const all = r.pairs;
    const shown = state.primerShowAll ? all : all.slice(0, 3);
    const best = r.best;
    const templateLabel = state.sequenceId ? state.sequenceName : 'Custom template';
    const notes = (r.notes || []).map((n) => `<div class="notes-box">${icon('alert', 14)}<span>${esc(n)}</span></div>`).join('');
    const cards = shown.map((pair, i) => {
      const idx = all.indexOf(pair);
      const ring = ringClass(pair.score);
      const warnings = pair.warnings.length
        ? pair.warnings.map((w) => `<div class="warn-item">${icon('alert', 12)}<span>${esc(w)}</span></div>`).join('')
        : `<div class="warn-item" style="color:var(--mint)">${icon('check', 12)}<span>No major flags in the heuristic secondary-structure checks.</span></div>`;
      const ff = pair.forward; const rr = pair.reverse;
      const primerBlock = (p, forward) => `
        <div class="primer-block">
          <div class="primer-block-head">
            <span class="direction${forward ? '' : ' reverse'}">${icon(forward ? 'arrowRight' : 'arrowLeft', 12)} ${forward ? 'Forward' : 'Reverse'} <span class="faint" style="letter-spacing:.02em; font-weight:500">5′→3′</span></span>
            <button type="button" class="icon-btn" data-action="copy-sequence" data-seq="${esc(p.sequence)}" title="Copy ${forward ? 'forward' : 'reverse'} primer" aria-label="Copy ${forward ? 'forward' : 'reverse'} primer">${icon('copy', 13)}</button>
          </div>
          <div class="primer-seq"><code>${esc(p.sequence)}</code></div>
          <div class="primer-metrics">
            <span><b>${p.tm} °C</b> Tm</span>
            <span><b>${p.gc}%</b> GC</span>
            <span><b>${p.length} nt</b></span>
            <span><b>${fmt(p.start)}–${fmt(p.end)}</b> template</span>
          </div>
        </div>`;
      return `<div class="pair-card${i === 0 ? ' recommended' : ''}">
        <div class="pair-head">
          <div class="pair-title-wrap">
            <div class="pair-rank">${i === 0 ? icon('star', 11) + ' Recommended · ' : ''}Pair ${i + 1}</div>
            <div class="pair-title">Amplicon ${fmt(pair.ampliconStart)}–${fmt(pair.ampliconEnd)} <span class="pill ${ratingPillClass(pair.rating)}">${esc(pair.rating)}</span></div>
            <div class="pair-sub">${fmt(pair.productSize)} bp product · ΔTm ${pair.tmDiff} °C · ${ff.length} + ${rr.length} nt primers</div>
          </div>
          <div class="pair-score">
            <div class="score-ring ${ring}" style="--score:${pair.score}"><span>${pair.score}</span></div>
            <div class="pair-score-note"><div class="pair-score-label">Heuristic score</div><div class="pair-rating">${esc(pair.rating)}</div></div>
          </div>
        </div>
        <div class="primer-rows">${primerBlock(ff, true)}${primerBlock(rr, false)}</div>
        <div class="amplicon-track">
          <span class="amplicon-end fwd">F ${ff.length} nt</span>
          <div class="amplicon-bar"><span>${fmt(pair.productSize)} bp amplicon</span></div>
          <span class="amplicon-end rev">R ${rr.length} nt</span>
        </div>
        <div class="pair-meta">
          <span>Product <b>${fmt(pair.productSize)} bp</b></span>
          <span>ΔTm <b>${pair.tmDiff} °C</b></span>
          <span>3′ cross-dimer <b>${pair.pairDimer3} bp</b></span>
          <span>Hairpin <b>${ff.hairpin} / ${rr.hairpin} bp</b></span>
          <span>Template matches <b>${ff.bindingSites} / ${rr.bindingSites}</b></span>
        </div>
        <div class="warn-list">${warnings}</div>
        <div class="pair-actions">
          <span class="pair-disclaimer">In-silico heuristic — verify specificity genome-wide before ordering.</span>
          <button type="button" class="link-btn" data-action="copy-pair" data-index="${idx}">${icon('copy', 12)} Copy pair</button>
        </div>
      </div>`;
    }).join('');
    const more = all.length > 3
      ? `<div class="show-more-row"><button type="button" class="btn btn-ghost btn-sm" data-action="toggle-pairs">${state.primerShowAll ? 'Show top 3 pairs' : `Show all ${all.length} pairs`} ${icon('chevronDown', 13)}</button></div>`
      : '';
    return `
      <div class="result-head">
        <div>
          <div class="eyebrow">Design complete</div>
          <h2>${all.length} candidate pair${all.length > 1 ? 's' : ''} for ${esc(templateLabel)}</h2>
          <p>Target ${fmt(r.start)}–${fmt(r.end)} · target Tm ${r.params.targetTm} °C · GC window ${r.params.minGc}–${r.params.maxGc}% · ${fmt(r.totalCandidates)} candidate oligos screened</p>
        </div>
        <div class="result-badges">
          <span class="pill good">${icon('star', 11)} Best score ${best.score}</span>
          <span class="pill neutral">${esc(best.rating)}</span>
          <span class="pill info">${fmt(best.productSize)} bp</span>
        </div>
      </div>
      ${notes}
      <div class="pair-list">${cards}</div>
      ${more}`;
  }
  function bindPrimersView() {
    bindSequenceEditor();
    const form = $('#primer-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        clearScheduled();
        readPrimerParams();
        computePrimerResult();
      });
      form.addEventListener('input', (e) => {
        const id = e.target && e.target.id;
        if (id === 'pf-start' || id === 'pf-end') state.primerAuto = false;
        schedule(() => { readPrimerParams(); computePrimerResult(); }, 380);
      });
    }
    const results = $('.primer-layout');
    if (results) results.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      const action = actionEl.dataset.action;
      if (action === 'copy-sequence') { copyText(actionEl.dataset.seq || '', 'Primer copied'); return; }
      if (action === 'copy-pair') {
        const pair = state.primerResult && state.primerResult.pairs ? state.primerResult.pairs[Number(actionEl.dataset.index)] : null;
        if (pair) copyText(`Forward: ${pair.forward.sequence}\nReverse: ${pair.reverse.sequence}\nAmplicon: ${pair.productSize} bp`, 'Primer pair copied');
        return;
      }
      if (action === 'toggle-pairs') { state.primerShowAll = !state.primerShowAll; renderPrimerResults(); return; }
      if (action === 'reset-target') {
        state.primerAuto = true;
        state.primerParams.start = 1;
        state.primerParams.end = Math.min(Math.max(state.sequence.length, 1), 1000);
        ['start', 'end'].forEach((k) => { const el = $(k === 'start' ? '#pf-start' : '#pf-end'); if (el) el.value = state.primerParams[k]; });
        computePrimerResult();
        return;
      }
      if (action === 'load-egfp') { loadDnaSample('egfp'); return; }
    });
  }

  /* ------------------------------------------------------------------ */
  /* CRISPR Design                                                       */
  /* ------------------------------------------------------------------ */
  function crisprView() {
    if (state.crispResult === null) calculateCrispResult();
    const cas = E.CAS_SYSTEMS[state.crispCas] || E.CAS_SYSTEMS.spcas9;
    const html = `
      <div class="page-head">
        <div class="page-head-copy">
          <div class="eyebrow">${icon('target', 12)} CRISPR Design</div>
          <h1 class="page-title">Find your guide. <span class="grad-text">Know its trade-offs.</span></h1>
          <p class="page-sub">Scan both strands for PAM-adjacent protospacers, then rank them with transparent heuristics for GC balance, sequence liabilities and in-input seed matches.</p>
        </div>
        <div class="page-actions"><a class="btn btn-ghost" href="#/copilot">${icon('sparkles', 15)} Ask Copilot</a></div>
      </div>
      ${sequenceEditorHTML({ rows: 3 })}
      <div class="card crisp-controls">
        <div class="crisp-controls-left">
          <div class="segmented" role="group" aria-label="Cas system">
            ${Object.values(E.CAS_SYSTEMS).map((c) => `<button type="button" class="seg-btn${state.crispCas === c.key ? ' active' : ''}" data-cas="${c.key}" aria-pressed="${state.crispCas === c.key}">${esc(c.name)} <span class="faint" style="font-weight:500; font-size:9.5px">${esc(c.pam)}</span></button>`).join('')}
          </div>
          <label class="switch">
            <input type="checkbox" id="crisp-high"${state.crispHighOnly ? ' checked' : ''}>
            <span class="switch-track"></span>
            <span>High-quality only <span class="faint">(score ≥ 70)</span></span>
          </label>
        </div>
        <div class="crisp-meta">${esc(cas.description)} Guide length ${cas.guideLen} nt. Edit the template above and guides refresh automatically.</div>
      </div>
      <div id="crisp-results">${crispResultsHTML()}</div>
      <div class="page-footnote">${icon('shield', 13)}<span>Guide ranking is a heuristic to help prioritise candidates — it is not a validated cleavage-efficiency or specificity prediction. Verify genome-wide off-targets with CRISPOR or similar, check your cell line and validate editing experimentally. Not for clinical use.</span></div>`;
    return { html, bind: bindCrisprView };
  }
  function calculateCrispResult() {
    if (!state.sequenceValid) {
      state.crispResult = { valid: false, error: state.sequenceError || 'Paste a valid DNA template to find guides.', guides: [], all: [] };
      state.crispSelected = null;
      return state.crispResult;
    }
    state.crispResult = E.findGuides(state.sequence, state.crispCas, { highQualityOnly: state.crispHighOnly });
    const guides = state.crispResult.guides || [];
    if (!guides.some((g) => g.id === state.crispSelected)) {
      state.crispSelected = guides.length ? guides[0].id : null;
    }
    return state.crispResult;
  }
  function computeCrispResult() {
    calculateCrispResult();
    renderCrispResults();
  }
  function renderCrispResults() {
    const root = $('#crisp-results');
    if (!root) return;
    root.innerHTML = crispResultsHTML();
  }
  function crispResultsHTML() {
    const r = state.crispResult;
    if (!r) return '';
    if (!r.valid) {
      return `<div class="card"><div class="empty"><div class="empty-icon">${icon('alert', 22)}</div><div class="empty-title">No template to scan</div><div class="empty-text">${esc(r.error || 'Paste a valid DNA sequence above to search for guides.')}</div><div class="empty-actions"><button type="button" class="btn btn-primary btn-sm" data-action="load-egfp">Load EGFP sample</button></div></div></div>`;
    }
    const cas = r.casInfo || E.CAS_SYSTEMS[state.crispCas];
    const all = r.all || [];
    if (!r.guides.length) {
      const highFiltered = state.crispHighOnly && all.length > 0;
      return `<div class="card"><div class="empty">
        <div class="empty-icon">${icon('target', 22)}</div>
        <div class="empty-title">${highFiltered ? 'No guides meet the high-quality threshold' : `No ${esc(cas.name)} sites found`}</div>
        <div class="empty-text">${highFiltered ? `${all.length} PAM-adjacent candidate${all.length > 1 ? 's were' : ' was'} found, but none score ≥ 70. Switch off the filter to review them with their warnings.` : `The current template has no ${esc(cas.label)} PAM-adjacent sites. Try another Cas system, or load the EGFP coding sequence to explore guides.`}</div>
        <div class="empty-actions">
          ${highFiltered ? `<button type="button" class="btn btn-primary btn-sm" data-action="crisp-show-all">Show all candidates</button>` : ''}
          ${state.sequenceId !== 'egfp' ? `<button type="button" class="btn btn-ghost btn-sm" data-action="load-egfp">Load EGFP sample</button>` : `<button type="button" class="btn btn-ghost btn-sm" data-action="crisp-cas-sacas9">Try SaCas9</button>`}
        </div>
      </div></div>`;
    }
    const selected = r.guides.find((g) => g.id === state.crispSelected) || r.guides[0];
    const shown = r.guides.slice(0, 20);
    const rows = shown.map((g, i) => {
      const barCls = g.score >= 70 ? '' : g.score >= 55 ? ' mid' : ' low';
      return `<tr class="guide-row${selected.id === g.id ? ' selected' : ''}" data-guide-id="${esc(g.id)}" tabindex="0" aria-selected="${selected.id === g.id}">
        <td class="guide-rank">${String(i + 1).padStart(2, '0')}</td>
        <td class="guide-seq-cell">${esc(g.guide)}</td>
        <td><span class="pam-badge" title="PAM on the guide strand">${esc(g.pam)}</span></td>
        <td class="nowrap"><span class="strand-tag ${g.strand === '+' ? 'plus' : 'minus'}">${g.strand}</span><span class="mono faint" style="font-size:10px">${fmt(g.start)}–${fmt(g.end)}</span></td>
        <td class="nowrap"><span class="mono" style="font-size:10.5px">${g.gc}%</span></td>
        <td><span class="score-cell"><b>${g.score}</b><span class="score-bar"><span class="score-bar-fill${barCls}" style="width:${g.score}%"></span></span></span></td>
        <td><span class="seed-hits${g.seedMatches > 0 ? ' risk' : ''}">${g.seedMatches > 0 ? g.seedMatches + ' extra' : '—'}</span></td>
      </tr>`;
    }).join('');
    const warnings = selected.warnings.length
      ? `<div class="detail-warnings">${selected.warnings.map((w) => `<div class="warn-item">${icon('alert', 12)}<span>${esc(w)}</span></div>`).join('')}</div>`
      : `<div class="detail-warnings"><div class="warn-item" style="color:var(--mint)">${icon('check', 12)}<span>No heuristic flags for this guide.</span></div></div>`;
    const cutLabel = cas.pamSide === '3'
      ? `after base ${fmt(selected.cutSite - 1)}`
      : `≈ after base ${fmt(selected.cutSite - 1)}`;
    const pairSeq = cas.pamSide === '5' ? `${selected.pam}${selected.guide}` : `${selected.guide}${selected.pam}`;
    const pamExtra = selected.pamPlus !== selected.pam
      ? `<div class="detail-item"><div class="detail-label">PAM on + strand</div><div class="detail-value mono">${esc(selected.pamPlus)}</div></div>`
      : '';
    const detail = `<div class="card crisp-detail">
      <div class="detail-top">
        <div><h3>Selected guide</h3><p>${esc(cas.name)} · ${esc(cas.label)} · ${esc(selected.strand)} strand</p></div>
        <div class="score-ring lg ${ringClass(selected.score)}" style="--score:${selected.score}"><span>${selected.score}</span></div>
      </div>
      <div class="guide-hero">
        <div class="guide-hero-label">Guide RNA · 5′ → 3′</div>
        <div class="guide-hero-seq">${esc(selected.guide)}<span class="pam">${esc(selected.pam)}</span></div>
        <div class="guide-hero-sub"><span class="pill ${ratingPillClass(selected.rating)}">${esc(selected.rating)}</span><span class="pill neutral">${esc(selected.strand)} strand</span><span class="pill info">${selected.gc}% GC</span></div>
      </div>
      <div class="detail-grid">
        <div class="detail-item"><div class="detail-label">Protospacer</div><div class="detail-value">${fmt(selected.start)}–${fmt(selected.end)}</div></div>
        <div class="detail-item"><div class="detail-label">Cut site</div><div class="detail-value">${cutLabel}</div></div>
        <div class="detail-item"><div class="detail-label">PAM (guide strand)</div><div class="detail-value mono">5′-${esc(selected.pam)}-3′</div></div>
        <div class="detail-item"><div class="detail-label">PAM-proximal seed</div><div class="detail-value mono">${esc(selected.seed)}</div></div>
        <div class="detail-item"><div class="detail-label">Seed GC</div><div class="detail-value">${selected.seedGc}%</div></div>
        <div class="detail-item"><div class="detail-label">Same-seed sites</div><div class="detail-value">${selected.seedMatches} extra in input</div></div>
        ${pamExtra}
      </div>
      ${warnings}
      <div class="detail-note">${icon('info', 13)}<span>${cas.pamSide === '3' ? 'The cut site is 3 bp upstream of the PAM on the plus strand.' : 'Cas12a makes a staggered cut ~18 nt into the guide; the cut site shown is approximate.'} Score blends GC balance, homopolymer/TTTT liabilities and same-seed PAM sites in this input only.</span></div>
      <div class="detail-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-action="copy-guide" data-seq="${esc(selected.guide)}">${icon('copy', 13)} Copy guide</button>
        <button type="button" class="btn btn-ghost btn-sm" data-action="copy-sequence" data-seq="${esc(pairSeq)}">${icon('copy', 13)} Copy guide + PAM</button>
      </div>
      <div class="crisp-footnote">${esc(r.note)}</div>
    </div>`;
    return `
      <div class="stats three">
        <div class="stat"><div class="stat-label">${icon('target', 12)} PAM-adjacent sites</div><div class="stat-value">${fmt(r.totalSites)}</div><div class="stat-foot">${esc(cas.name)} · both strands · ${fmt(r.length)} bp scanned</div></div>
        <div class="stat accent"><div class="stat-label">${icon('star', 12)} High-quality candidates</div><div class="stat-value">${fmt(r.highQualityCount)}</div><div class="stat-foot">Heuristic score ≥ 70</div></div>
        <div class="stat cool"><div class="stat-label">${icon('zap', 12)} Top score</div><div class="stat-value">${all.length ? all[0].score : '—'}<span class="stat-unit">/ 100</span></div><div class="stat-foot">${all.length ? `${esc(all[0].rating)} · GC ${all[0].gc}%` : 'No candidates'}</div></div>
      </div>
      <div class="crisp-layout">
        <div class="card guide-panel">
          <div class="card-head">
            <div><div class="card-title">${icon('list', 15)} Ranked guides</div><div class="card-sub">${state.crispHighOnly ? 'Filtered to score ≥ 70 · ' : ''}Showing top ${shown.length} of ${r.guides.length} candidate${r.guides.length > 1 ? 's' : ''} · click a row for details</div></div>
            <span class="card-tag">${esc(cas.name)}</span>
          </div>
          <div class="table-wrap"><table class="data-table guide-table">
            <thead><tr><th>#</th><th>Guide · 5′→3′</th><th>PAM</th><th>Position</th><th>GC</th><th>Score</th><th>Seed hits</th></tr></thead>
            <tbody>${rows}</tbody>
          </table></div>
          ${r.guides.length > 20 ? `<div class="table-note">Showing the top 20 guides by heuristic score. Refine the template or toggle “High-quality only” to narrow the list.</div>` : ''}
          <div class="table-note">${icon('info', 12)} “Seed hits” counts other PAM-adjacent sites in this input sharing the PAM-proximal ${cas.seedLen}-nt seed. It is a sequence-level warning, not a genome-wide off-target count.</div>
        </div>
        ${detail}
      </div>`;
  }
  function bindCrisprView() {
    bindSequenceEditor();
    $$('.seg-btn', view).forEach((btn) => btn.addEventListener('click', () => {
      if (state.crispCas === btn.dataset.cas) return;
      state.crispCas = btn.dataset.cas;
      state.crispResult = null;
      state.crispSelected = null;
      render();
    }));
    const high = $('#crisp-high');
    if (high) high.addEventListener('change', () => {
      state.crispHighOnly = high.checked;
      state.crispSelected = null;
      state.crispResult = null;
      calculateCrispResult();
      renderCrispResults();
    });
    const results = $('#crisp-results');
    if (results) {
      results.addEventListener('click', (e) => {
        const row = e.target.closest('tr[data-guide-id]');
        if (row) {
          state.crispSelected = row.dataset.guideId;
          renderCrispResults();
          return;
        }
        const actionEl = e.target.closest('[data-action]');
        if (!actionEl) return;
        const action = actionEl.dataset.action;
        if (action === 'copy-guide' || action === 'copy-sequence') { copyText(actionEl.dataset.seq || '', 'Sequence copied'); return; }
        if (action === 'crisp-show-all') { state.crispHighOnly = false; state.crispResult = null; state.crispSelected = null; render(); return; }
        if (action === 'load-egfp') { loadDnaSample('egfp'); return; }
        if (action === 'crisp-cas-sacas9') { state.crispCas = 'sacas9'; state.crispResult = null; state.crispSelected = null; render(); return; }
      });
      results.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('tr[data-guide-id]')) {
          e.preventDefault();
          state.crispSelected = e.target.closest('tr[data-guide-id]').dataset.guideId;
          renderCrispResults();
          const selectedRow = $(`tr[data-guide-id="${CSS.escape(state.crispSelected)}"]`, results);
          if (selectedRow) selectedRow.focus();
        }
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Protein Inspector                                                   */
  /* ------------------------------------------------------------------ */
  const AA_CLASS_COLORS = { hydrophobic: '#f5c96b', aromatic: '#e9b27d', acidic: '#ff8f8f', basic: '#86b7ff', polar: '#6fe7c0', special: '#b7a6ff' };

  function hydropathySVG(hydropathy) {
    if (!hydropathy || hydropathy.length < 2) return '<div class="empty" style="min-height:180px;padding:24px"><div class="empty-text">A hydropathy profile needs at least two residues.</div></div>';
    const W = 760, H = 252, pL = 38, pR = 14, pT = 18, pB = 30;
    const n = hydropathy.length;
    const x = (i) => pL + (i / (n - 1)) * (W - pL - pR);
    const y = (v) => pT + (1 - (clamp(v, -4.5, 4.5) + 4.5) / 9) * (H - pT - pB);
    const line = hydropathy.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ');
    const area = `${line} L ${x(n - 1).toFixed(1)} ${y(0).toFixed(1)} L ${x(0).toFixed(1)} ${y(0).toFixed(1)} Z`;
    let grid = '';
    [-4, -2, 0, 2, 4].forEach((v) => {
      const yy = y(v);
      grid += `<line x1="${pL}" y1="${yy.toFixed(1)}" x2="${W - pR}" y2="${yy.toFixed(1)}" stroke="rgba(205,236,220,${v === 0 ? '.16' : '.065'})" stroke-width="1" ${v === 0 ? '' : 'stroke-dasharray="2 5"'}/><text x="${pL - 8}" y="${(yy + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#60776d">${v > 0 ? '+' + v : v}</text>`;
    });
    const thr = y(1.6);
    const mid = Math.round(n / 2);
    return `<svg class="hydropathy-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kyte-Doolittle hydropathy profile across the protein">
      <defs>
        <linearGradient id="hydroArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f56a" stop-opacity=".38"/><stop offset=".52" stop-color="#6fe7c0" stop-opacity=".08"/><stop offset="1" stop-color="#6fe7c0" stop-opacity=".01"/></linearGradient>
        <linearGradient id="hydroLine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8f56a"/><stop offset=".55" stop-color="#6fe7c0"/><stop offset="1" stop-color="#73d6f2"/></linearGradient>
      </defs>
      ${grid}
      <line x1="${pL}" y1="${thr.toFixed(1)}" x2="${W - pR}" y2="${thr.toFixed(1)}" stroke="#f7c36a" stroke-opacity=".55" stroke-width="1.1" stroke-dasharray="4 4"/>
      <text x="${W - pR - 2}" y="${(thr - 5).toFixed(1)}" text-anchor="end" font-size="9" fill="#c8a565">+1.6 hydrophobic threshold</text>
      <path d="${area}" fill="url(#hydroArea)"/>
      <path d="${line}" fill="none" stroke="url(#hydroLine)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="${pL}" y="${H - 9}" font-size="9" fill="#60776d">1</text>
      <text x="${x(mid - 1).toFixed(1)}" y="${H - 9}" text-anchor="middle" font-size="9" fill="#60776d">${mid}</text>
      <text x="${W - pR}" y="${H - 9}" text-anchor="end" font-size="9" fill="#60776d">${n} aa</text>
    </svg>`;
  }

  function proteinView() {
    const options = ['<option value=""' + (state.proteinId ? '' : ' selected') + '>Custom protein</option>']
      .concat(E.SAMPLES.proteins.map((p) => `<option value="${esc(p.id)}"${state.proteinId === p.id ? ' selected' : ''}>${esc(p.name)} · ${p.sequence.length} aa</option>`))
      .join('');
    const validity = state.proteinValid
      ? `${fmt(state.protein.length)} aa${state.proteinId ? ' · sample loaded' : state.proteinRaw ? ' · custom protein' : ''}`
      : state.proteinError;
    const html = `
      <div class="page-head">
        <div class="page-head-copy">
          <div class="eyebrow">${icon('molecule', 12)} Protein Inspector</div>
          <h1 class="page-title">Know the protein <span class="grad-text">before the assay.</span></h1>
          <p class="page-sub">Molecular weight, theoretical pI, extinction coefficient, hydropathy and residue composition — computed from the primary sequence, with every assumption stated.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-ghost" id="protein-copy">${icon('copy', 15)} Copy sequence</button>
          <a class="btn btn-primary" href="#/copilot">${icon('sparkles', 15)} Ask Copilot</a>
        </div>
      </div>
      <div class="card seq-editor">
        <div class="editor-head">
          <div class="editor-title">
            <span class="editor-icon">${icon('molecule', 15)}</span>
            <span>Protein</span>
            <span class="context-chip" id="protein-chip">${esc(state.proteinId ? state.proteinName : (state.proteinRaw ? 'Custom protein' : 'No protein'))}</span>
          </div>
          <div class="editor-actions">
            <div class="select-wrap">
              <select class="select select-sm" id="protein-sample-select" aria-label="Load a sample protein">${options}</select>
              ${icon('chevronDown', 14)}
            </div>
            <button type="button" class="btn btn-quiet btn-sm" id="clear-protein">${icon('trash', 13)} Clear</button>
          </div>
        </div>
        <textarea id="protein-input" class="seq-textarea" rows="4" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="Paste a protein sequence in single-letter code — e.g. MVSKGEELFTGVVPILVELDGDVNGHKFSVSG…">${esc(state.proteinRaw)}</textarea>
        <div class="editor-foot">
          <span id="protein-validity" class="${state.proteinValid ? '' : 'error'}">${esc(validity)}</span>
          <span>20 standard amino acids + X · spaces, digits and terminal * ignored</span>
        </div>
      </div>
      <div id="protein-results">${proteinResultsHTML()}</div>
      <div class="page-footnote">${icon('info', 13)}<span>Values are theoretical and assume reduced cysteines unless stated. pI uses standard EMBOSS pKa values; mass uses average residue masses; hydropathy uses Kyte–Doolittle. Post-translational modifications, disulfides and buffers can shift experimental values.</span></div>`;
    return { html, bind: bindProteinView };
  }
  function bindProteinView() {
    const input = $('#protein-input');
    const sel = $('#protein-sample-select');
    const clear = $('#clear-protein');
    if (input) input.addEventListener('input', () => handleProteinInput(input.value));
    if (sel) sel.addEventListener('change', () => { if (sel.value) loadProteinSample(sel.value); else sel.value = state.proteinId || ''; });
    if (clear) clear.addEventListener('click', () => {
      if (input) input.value = '';
      handleProteinInput('');
      if (input) input.focus();
    });
    const copyBtn = $('#protein-copy');
    if (copyBtn) copyBtn.addEventListener('click', () => { if (state.proteinValid) copyText(state.protein, 'Protein sequence copied'); else toast('Load a valid protein first', 'alert'); });
    const results = $('#protein-results');
    if (results) results.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      if (actionEl.dataset.action === 'load-lysozyme') loadProteinSample('lysozyme');
    });
  }
  function renderProteinResults() {
    const root = $('#protein-results');
    if (!root) return;
    root.innerHTML = proteinResultsHTML();
  }
  function proteinResultsHTML() {
    if (!state.proteinValid) {
      return `<div class="card"><div class="empty">
        <div class="empty-icon">${icon('alert', 22)}</div>
        <div class="empty-title">That protein doesn't look right</div>
        <div class="empty-text">${esc(state.proteinError || 'Paste a protein sequence in single-letter amino-acid code.')}</div>
        <div class="empty-actions"><button type="button" class="btn btn-primary btn-sm" data-action="load-lysozyme">Load lysozyme sample</button></div>
      </div></div>`;
    }
    const a = E.analyzeProtein(state.protein);
    const maxShow = 1200;
    const seqToShow = a.sequence.slice(0, maxShow);
    let mapLines = '';
    for (let i = 0; i < seqToShow.length; i += 50) {
      const chunk = seqToShow.slice(i, i + 50);
      const chars = chunk.split('').map((ch) => `<span class="aa ${E.AA_CLASS[ch] || 'special'}" title="${esc(E.AA_NAMES[ch] || ch)}">${esc(ch)}</span>`).join('');
      mapLines += `<div class="seq-map-line"><span class="seq-map-pos">${i + 1}</span><span class="seq-map-chars">${chars}</span></div>`;
    }
    const composition = a.composition.slice().sort((x, y) => y.count - x.count || x.aa.localeCompare(y.aa));
    const maxCount = Math.max(1, ...composition.map((c) => c.count));
    const compRows = composition.map((c) => `
      <div class="comp-row">
        <span class="comp-aa" style="color:${AA_CLASS_COLORS[c.class] || 'var(--text)'}">${c.aa}</span>
        <span class="comp-name" title="${esc(c.name)}">${esc(c.name)}</span>
        <span class="comp-bar"><span class="comp-bar-fill" style="width:${Math.max(round(c.count / maxCount * 100, 1), c.count ? 2 : 0)}%; background:${AA_CLASS_COLORS[c.class] || 'var(--accent)'}"></span></span>
        <span class="comp-count">${c.count}</span>
        <span class="comp-percent">${c.percent}%</span>
      </div>`).join('');
    const segments = a.hydroSegments.length
      ? `<div class="segment-list">${a.hydroSegments.map((s) => `<span class="segment-chip">${icon('activity', 11)} ${s.start}–${s.end}</span>`).join('')}</div>`
      : `<span class="faint" style="font-size:11px">None above 1.6 mean (window 19)</span>`;
    const legend = ['hydrophobic', 'aromatic', 'acidic', 'basic', 'polar', 'special'].map((cls) => `<span class="legend-item"><span class="legend-dot" style="background:${AA_CLASS_COLORS[cls]}"></span>${cls[0].toUpperCase() + cls.slice(1)}</span>`).join('');
    const unknownNote = a.unknown ? `<div class="protein-note">${a.unknown} unknown residue${a.unknown > 1 ? 's' : ''} (X) included in length and approximated at 110 Da for mass; excluded from composition percentages and pI charge.</div>` : '';
    const extFoot = `reduced Cys · oxidized ${fmt(a.extinctionOxidized)}`;
    return `
      <div class="stats five">
        <div class="stat"><div class="stat-label">${icon('molecule', 12)} Length</div><div class="stat-value">${fmt(a.length)} <span class="stat-unit">aa</span></div><div class="stat-foot">Single continuous chain</div></div>
        <div class="stat"><div class="stat-label">${icon('activity', 12)} Molecular weight</div><div class="stat-value">${a.mwKda} <span class="stat-unit">kDa</span></div><div class="stat-foot">${fmt(a.mwDa)} Da · average masses + H₂O</div></div>
        <div class="stat accent"><div class="stat-label">${icon('zap', 12)} Theoretical pI</div><div class="stat-value">${a.pI}</div><div class="stat-foot">Reduced Cys · EMBOSS pKa set</div></div>
        <div class="stat cool"><div class="stat-label">${icon('star', 12)} Ext. coefficient</div><div class="stat-value" style="font-size:23px">${fmt(a.extinctionReduced)} <span class="stat-unit">M⁻¹ cm⁻¹</span></div><div class="stat-foot">${extFoot}</div></div>
        <div class="stat"><div class="stat-label">${icon('chart', 12)} GRAVY</div><div class="stat-value">${a.gravy > 0 ? '+' : ''}${a.gravy}</div><div class="stat-foot">Kyte–Doolittle mean · ${a.gravy < 0 ? 'hydrophilic' : 'hydrophobic'} overall</div></div>
      </div>
      <div class="protein-grid">
        <div class="card">
          <div class="card-head">
            <div><div class="card-title">${icon('activity', 15)} Hydropathy profile</div><div class="card-sub">Kyte–Doolittle hydropathy, 9-residue sliding window</div></div>
            <span class="card-tag">Local hydrophobicity</span>
          </div>
          <div class="hydropathy-wrap">${hydropathySVG(a.hydropathy)}</div>
          <div class="chart-legend"><span class="legend-key"><span class="legend-line"></span>Window hydropathy (positive = hydrophobic)</span><span class="legend-key"><span class="legend-line dashed"></span>+1.6 threshold used for segment calls</span></div>
          <div class="protein-note">Hydrophobic segments are called where the 19-residue mean exceeds +1.6 and merged when adjacent. Treat this as a screening heuristic, not a transmembrane topology prediction.</div>
        </div>
        <div class="card">
          <div class="card-head">
            <div><div class="card-title">${icon('sliders', 15)} Physicochemical profile</div><div class="card-sub">Charge, sulfur and structural propensity proxies</div></div>
          </div>
          <div class="profile-list">
            <div class="profile-row"><span class="profile-label">Net charge at pH 7.4</span><span class="profile-value">${a.netCharge7_4 > 0 ? '+' : ''}${a.netCharge7_4}</span></div>
            <div class="profile-row"><span class="profile-label">Cysteine residues</span><span class="profile-value">${a.cys}<small>${a.cys >= 2 ? Math.floor(a.cys / 2) + ' potential disulfide' + (Math.floor(a.cys / 2) > 1 ? 's' : '') : 'no disulfide pair'}</small></span></div>
            <div class="profile-row"><span class="profile-label">Aromatic residues</span><span class="profile-value">${a.aromaticity}%<small>${a.trp} Trp · ${a.tyr} Tyr · ${a.counts.F} Phe</small></span></div>
            <div class="profile-row"><span class="profile-label">Aliphatic index</span><span class="profile-value">${a.aliphaticIndex}<small>Thermal-stability proxy (Ikai)</small></span></div>
            <div class="profile-row"><span class="profile-label">Hydrophobic segments</span><div class="profile-value" style="max-width:62%">${segments}</div></div>
            <div class="profile-row"><span class="profile-label">Termini</span><span class="profile-value" style="font-size:10.5px">${esc(a.nTerm)}<small>→ ${esc(a.cTerm)}</small></span></div>
          </div>
        </div>
        <div class="card span-full">
          <div class="card-head">
            <div><div class="card-title">${icon('list', 15)} Residue map</div><div class="card-sub">Colored by side-chain class · ${fmt(seqToShow.length)} of ${fmt(a.length)} residues shown</div></div>
            <span class="card-tag">Single-letter code</span>
          </div>
          <div class="seq-map">${mapLines}</div>
          <div class="aa-legend">${legend}</div>
          ${a.length > maxShow ? `<div class="protein-note">Residue map truncated at ${fmt(maxShow)} aa for display; all statistics above use the complete sequence.</div>` : ''}
          ${unknownNote}
        </div>
        <div class="card span-full">
          <div class="card-head">
            <div><div class="card-title">${icon('barChart', 15)} Amino acid composition</div><div class="card-sub">Counts and share of ${fmt(a.length)} residues, sorted by abundance</div></div>
            <span class="card-tag">20 standard residues</span>
          </div>
          <div class="composition-grid">${compRows}</div>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* Digest Studio                                                       */
  /* ------------------------------------------------------------------ */
  function digestView() {
    const enzymeChips = E.ENZYMES.map((enz) => {
      const active = state.digestEnzymes.includes(enz.name);
      return `<button type="button" class="enzyme-chip${active ? ' active' : ''}" data-enzyme="${esc(enz.name)}" aria-pressed="${active}" title="${esc(enz.site)} · cuts after base +${enz.offset}"><span class="enzyme-dot" style="--c:${enz.color}"></span>${esc(enz.name)}</button>`;
    }).join('');
    const html = `
      <div class="page-head">
        <div class="page-head-copy">
          <div class="eyebrow">${icon('scissors', 12)} Digest Studio</div>
          <h1 class="page-title">Map the cuts. <span class="grad-text">Predict the gel.</span></h1>
          <p class="page-sub">Choose restriction enzymes, switch between linear and circular topology, and see cut sites, fragment sizes and a simulated agarose gel before you pipette.</p>
        </div>
        <div class="page-actions"><a class="btn btn-ghost" href="#/copilot">${icon('sparkles', 15)} Ask Copilot</a></div>
      </div>
      ${sequenceEditorHTML({ rows: 2 })}
      <div class="digest-layout">
        <div class="card enzyme-panel">
          <div class="enzyme-panel-head">
            <div><div class="card-title">${icon('scissors', 15)} Enzymes</div><div class="enzyme-count"><span id="enzyme-count">${state.digestEnzymes.length}</span> of ${E.ENZYMES.length} selected</div></div>
          </div>
          <div class="enzyme-search">${icon('search', 14)}<input class="input" id="enzyme-search" type="search" placeholder="Filter enzymes…" aria-label="Filter enzymes" value="${esc(state.digestSearch)}"></div>
          <div class="enzyme-actions">
            <button type="button" class="btn btn-quiet" data-enzyme-action="common">Common</button>
            <button type="button" class="btn btn-quiet" data-enzyme-action="all">All 27</button>
            <button type="button" class="btn btn-quiet" data-enzyme-action="clear">Clear</button>
          </div>
          <div class="enzyme-list" id="enzyme-list">${enzymeChips}</div>
          <div class="enzyme-panel-foot">Recognition sites are palindromic, so a single top-strand search finds both orientations. Cut positions follow the standard top-strand convention.</div>
        </div>
        <div class="digest-main" id="digest-results">${digestResultsHTML()}</div>
      </div>
      <div class="page-footnote">${icon('info', 13)}<span>Gel bands are a log-size simulation; real migration depends on agarose percentage, voltage, buffer, DNA topology and loading. Circular plasmids with no cut sites are not simulated as supercoiled DNA — pick at least one enzyme to linearise.</span></div>`;
    return { html, bind: bindDigestView };
  }
  function applyEnzymeFilter() {
    const q = (state.digestSearch || '').trim().toLowerCase();
    $$('.enzyme-chip', $('#enzyme-list') || document).forEach((b) => { b.style.display = !q || b.dataset.enzyme.toLowerCase().includes(q) ? '' : 'none'; });
  }
  function updateEnzymeChipUI() {
    $$('.enzyme-chip').forEach((b) => {
      const active = state.digestEnzymes.includes(b.dataset.enzyme);
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    const count = $('#enzyme-count');
    if (count) count.textContent = state.digestEnzymes.length;
  }
  function toggleEnzyme(name) {
    const set = new Set(state.digestEnzymes);
    if (set.has(name)) set.delete(name); else set.add(name);
    state.digestEnzymes = E.ENZYMES.map((e) => e.name).filter((n) => set.has(n));
    state.digestLane = 'combined';
    updateEnzymeChipUI();
    renderDigestResults();
  }
  function bindDigestView() {
    bindSequenceEditor();
    const search = $('#enzyme-search');
    if (search) search.addEventListener('input', () => { state.digestSearch = search.value; applyEnzymeFilter(); });
    applyEnzymeFilter();
    const panel = $('.enzyme-panel');
    if (panel) panel.addEventListener('click', (e) => {
      const chip = e.target.closest('.enzyme-chip');
      if (chip) { toggleEnzyme(chip.dataset.enzyme); return; }
      const actionEl = e.target.closest('[data-enzyme-action]');
      if (!actionEl) return;
      const action = actionEl.dataset.enzymeAction;
      if (action === 'common') state.digestEnzymes = E.DEFAULT_ENZYMES.slice();
      else if (action === 'all') state.digestEnzymes = E.ENZYMES.map((x) => x.name);
      else if (action === 'clear') state.digestEnzymes = [];
      state.digestLane = 'combined';
      state.digestSearch = '';
      render();
    });
    const results = $('#digest-results');
    if (results) {
      results.addEventListener('click', (e) => {
        const topo = e.target.closest('[data-topology]');
        if (topo) {
          const next = topo.dataset.topology === 'circular';
          if (next !== state.digestCircular) { state.digestCircular = next; renderDigestResults(); }
          return;
        }
        const actionEl = e.target.closest('[data-action]');
        if (!actionEl) return;
        const action = actionEl.dataset.action;
        if (action === 'use-common') { state.digestEnzymes = E.DEFAULT_ENZYMES.slice(); state.digestLane = 'combined'; state.digestSearch = ''; render(); return; }
        if (action === 'use-all') { state.digestEnzymes = E.ENZYMES.map((x) => x.name); state.digestLane = 'combined'; state.digestSearch = ''; render(); return; }
        if (action === 'load-pet') {
          state.digestEnzymes = E.DEFAULT_ENZYMES.slice();
          state.digestLane = 'combined';
          state.digestCircular = false;
          loadDnaSample('pet28a');
          return;
        }
        if (action === 'copy-sizes') {
          const d = E.digest(state.sequence, state.digestEnzymes, state.digestCircular);
          let lane = null;
          if (state.digestLane === 'combined' && d.combined) lane = d.combined;
          else lane = d.perEnzyme.find((x) => x.name === state.digestLane) || d.combined || d.perEnzyme[0];
          if (lane) copyText(lane.fragments.map((f) => f.size).join(', '), 'Fragment sizes copied');
          return;
        }
      });
      results.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'digest-lane-select') {
          state.digestLane = e.target.value;
          renderDigestResults();
        }
      });
    }
  }
  function renderDigestResults() {
    const root = $('#digest-results');
    if (!root) return;
    root.innerHTML = digestResultsHTML();
  }
  function digestEmpty(title, text, actions) {
    return `<div class="card"><div class="empty">
      <div class="empty-icon">${icon('scissors', 22)}</div>
      <div class="empty-title">${esc(title)}</div>
      <div class="empty-text">${esc(text)}</div>
      <div class="empty-actions">${actions}</div>
    </div></div>`;
  }
  function digestResultsHTML() {
    if (!state.sequenceValid) {
      return digestEmpty('No valid template', state.sequenceError || 'Paste a valid DNA sequence above to map restriction sites.', `<button type="button" class="btn btn-primary btn-sm" data-action="load-pet">Load pET-28a cassette</button>`);
    }
    if (!state.digestEnzymes.length) {
      return digestEmpty('Pick at least one enzyme', 'Select enzymes from the panel on the left to map cut sites and simulate a digest.', `<button type="button" class="btn btn-primary btn-sm" data-action="use-common">Use common enzymes</button><button type="button" class="btn btn-ghost btn-sm" data-action="use-all">Select all 27</button>`);
    }
    const d = E.digest(state.sequence, state.digestEnzymes, state.digestCircular);
    if (!d.valid) {
      return digestEmpty('Could not digest this sequence', d.error || 'Check the template sequence.', `<button type="button" class="btn btn-primary btn-sm" data-action="load-pet">Load pET-28a cassette</button>`);
    }
    if (!d.perEnzyme.length) {
      return digestEmpty('No cut sites for this enzyme set', `${state.sequenceName || 'The current template'} has no recognition sites for the ${state.digestEnzymes.length} selected enzyme${state.digestEnzymes.length > 1 ? 's' : ''}. Select more enzymes, or load the pET-28a MCS cassette to explore a multi-site digest.`, `<button type="button" class="btn btn-primary btn-sm" data-action="load-pet">Load pET-28a cassette</button><button type="button" class="btn btn-ghost btn-sm" data-action="use-all">Select all 27</button>`);
    }
    const laneOptions = [];
    if (d.combined) laneOptions.push({ key: 'combined', label: `All selected · ${d.combined.fragments.length} fragments`, lane: d.combined });
    d.perEnzyme.forEach((x) => laneOptions.push({ key: x.name, label: `${x.name} · ${x.lane.fragments.length} fragment${x.lane.fragments.length > 1 ? 's' : ''}`, lane: x.lane }));
    let active = laneOptions.find((o) => o.key === state.digestLane);
    if (!active) { active = laneOptions[0]; state.digestLane = active.key; }
    const lane = active.lane;
    const frags = lane.fragments;
    const maxFrag = Math.max(1, ...frags.map((f) => f.size));
    const minFrag = Math.min(...frags.map((f) => f.size));
    const cutPositions = d.combinedCuts || [];
    const cutWord = cutPositions.length === 1 ? 'site' : 'sites';
    const mapSvg = state.digestCircular ? circularMapSVG(d) : linearMapSVG(d);
    const legend = d.perEnzyme.slice().sort((a, b) => a.cuts[0] - b.cuts[0]).map((item) => {
      const color = (E.ENZYME_MAP[item.name] || {}).color || '#c8f56a';
      return `<span class="map-legend-item"><span class="map-legend-dot" style="--c:${color}"></span>${esc(item.name)} <span class="faint">· ${item.cuts.map((c) => formatCutPosition(c, d.length)).join(', ')}</span></span>`;
    }).join('');
    const gelLanes = [];
    if (d.combined) gelLanes.push({ name: 'All cut', fragments: d.combined.fragments, accent: true });
    d.perEnzyme.forEach((x) => {
      if (x.lane.fragments.length) gelLanes.push({ name: x.name, fragments: x.lane.fragments, accent: false });
    });
    const ladderInfo = buildLadder(gelLanes);
    const gel = gelSVG(gelLanes, ladderInfo.ladder);
    const fragRows = laneOptions.length > 1
      ? `<div class="select-wrap lane-select"><select class="select lane-select" id="digest-lane-select" aria-label="Fragment list to show">${laneOptions.map((o) => `<option value="${esc(o.key)}"${o.key === active.key ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select>${icon('chevronDown', 13)}</div>`
      : '';
    const tableRows = frags.map((f, i) => `
      <tr>
        <td class="guide-rank">${String(i + 1).padStart(2, '0')}</td>
        <td class="frag-size">${fmt(f.size)} bp</td>
        <td><div class="frag-bar-wrap"><span class="frag-bar" style="width:${Math.max(3, round(f.size / maxFrag * 100, 0))}%"></span><span class="frag-region">${fragmentRegion(f, d.length, state.digestCircular)}</span></div></td>
        <td class="mono faint" style="white-space:nowrap">${round(f.size / d.length * 100, 1)}%</td>
      </tr>`).join('');
    return `
      <div class="stats">
        <div class="stat"><div class="stat-label">${icon('scissors', 12)} Unique cut sites</div><div class="stat-value">${fmt(cutPositions.length)}</div><div class="stat-foot">${d.perEnzyme.length} of ${state.digestEnzymes.length} selected enzymes cut</div></div>
        <div class="stat accent"><div class="stat-label">${icon('layers', 12)} Fragments</div><div class="stat-value">${fmt(frags.length)}</div><div class="stat-foot">${active.key === 'combined' ? 'Combined digest of all selected enzymes' : esc(active.key) + ' single digest'}</div></div>
        <div class="stat cool"><div class="stat-label">${icon('chart', 12)} Longest fragment</div><div class="stat-value">${fmt(maxFrag)} <span class="stat-unit">bp</span></div><div class="stat-foot">${round(maxFrag / d.length * 100, 1)}% of the ${fmt(d.length)} bp template</div></div>
        <div class="stat"><div class="stat-label">${icon('activity', 12)} Shortest fragment</div><div class="stat-value">${fmt(minFrag)} <span class="stat-unit">bp</span></div><div class="stat-foot">Smallest band in this digest view</div></div>
      </div>
      <div class="card digest-map-card">
        <div class="digest-toolbar">
          <div class="digest-toolbar-left">
            <div class="digest-title">${icon('scissors', 15)} ${state.digestCircular ? 'Circular' : 'Linear'} map <span class="pill neutral">${fmt(d.length)} bp</span></div>
            <span class="faint" style="font-size:10.5px">${fmt(cutPositions.length)} ${cutWord} · ${esc(state.sequenceName || 'Custom template')}</span>
          </div>
          <div class="digest-toolbar-right">
            <div class="segmented" role="group" aria-label="Template topology">
              <button type="button" class="seg-btn${!state.digestCircular ? ' active' : ''}" data-topology="linear" aria-pressed="${!state.digestCircular}">Linear</button>
              <button type="button" class="seg-btn${state.digestCircular ? ' active' : ''}" data-topology="circular" aria-pressed="${state.digestCircular}">Circular</button>
            </div>
          </div>
        </div>
        <div class="map-canvas" style="margin-top:10px">${mapSvg}</div>
        <div class="map-legend">${legend}</div>
      </div>
      <div class="digest-bottom${gelLanes.length > 6 ? ' stacked' : ''}">
        <div class="card gel-card">
          <div class="card-head">
            <div><div class="card-title">${icon('bars', 15)} Predicted gel</div><div class="card-sub">${esc(ladderInfo.label)} · log-size migration</div></div>
          </div>
          <div class="gel-scroll">${gel}</div>
          <div class="gel-legend"><span><span class="gel-legend-dot" style="background:#8ea79a"></span>Ladder</span><span><span class="gel-legend-dot" style="background:#c8f56a"></span>All selected</span><span><span class="gel-legend-dot" style="background:#b7efd2"></span>Single digest</span></div>
          <div class="gel-note">Band positions are simulated from fragment length on a log scale; brightness is a rough mass cue. Run an actual gel to confirm, especially for fragments under ~100 bp or comigrating bands.</div>
        </div>
        <div class="card fragments-card">
          <div class="fragments-head">
            <div><div class="card-title">${icon('list', 15)} Fragments</div><div class="card-sub">${active.key === 'combined' ? 'All selected enzymes combined' : esc(active.key) + ' single digest'}</div></div>
            <div class="card-actions">
              ${fragRows}
              <button type="button" class="link-btn" data-action="copy-sizes">${icon('copy', 12)} Copy sizes</button>
            </div>
          </div>
          <div class="frag-table table-wrap"><table class="data-table">
            <thead><tr><th>#</th><th>Size</th><th>Region / relative size</th><th>Share</th></tr></thead>
            <tbody>${tableRows}</tbody>
          </table></div>
          <div class="table-note">${icon('info', 12)} Regions are 1-based on the ${state.digestCircular ? 'circular map; fragments crossing the origin are written as “end / start”' : 'linear template'}. Cut sites are ${state.digestCircular ? 'numbered from the origin at the top of the map' : 'numbered from the left end'}.</div>
        </div>
      </div>
      <div class="page-footnote" style="margin-top:16px">${icon('info', 13)}<span>Map marks are color-coded by enzyme; the legend lists cut positions as “after base N” on the top strand. ${state.digestCircular ? 'For circular DNA, the map origin is at 0 bp and a single cut yields one full-length linear fragment.' : 'For linear DNA, each cut adds one fragment.'}</span></div>`;
  }
  function fragmentRegion(f, len, circular) {
    if (!circular) return `${fmt(f.start + 1)}–${fmt(f.end)}`;
    if (f.wrap || f.end > len) return `${fmt(f.start + 1)}–${fmt(len)} / 1–${fmt(f.end - len)}`;
    return `${fmt(f.start + 1)}–${fmt(f.end)}`;
  }
  function linearMapSVG(d) {
    const len = d.length;
    const cuts = d.combinedCuts || [];
    const W = 900, H = 128, x0 = 42, x1 = 858, y = 62;
    const X = (pos) => x0 + (pos / len) * (x1 - x0);
    const boundaries = [0, ...cuts.filter((c) => c > 0 && c < len), len];
    let segments = '';
    for (let i = 0; i < boundaries.length - 1; i++) {
      const a = X(boundaries[i]); const b = X(boundaries[i + 1]);
      if (b - a < 0.4) continue;
      const fill = i % 2 === 0 ? 'rgba(200,245,106,.10)' : 'rgba(111,231,192,.065)';
      segments += `<rect x="${a.toFixed(1)}" y="${y - 9}" width="${(b - a).toFixed(1)}" height="18" fill="${fill}"/>`;
    }
    let ticks = '';
    const seen = new Set();
    for (const item of d.perEnzyme) {
      const color = (E.ENZYME_MAP[item.name] || {}).color || '#c8f56a';
      for (const cut of item.cuts) {
        const key = cut + ':' + item.name;
        if (seen.has(key)) continue;
        seen.add(key);
        const xx = X(clamp(cut, 0, len));
        ticks += `<line x1="${xx.toFixed(1)}" y1="${y - 24}" x2="${xx.toFixed(1)}" y2="${y + 24}" stroke="${color}" stroke-width="2" opacity=".9"/><circle cx="${xx.toFixed(1)}" cy="${y - 24}" r="3.4" fill="${color}"/><title>${esc(item.name)} · ${esc(formatCutPosition(cut, len))}</title>`;
      }
    }
    const centerLabel = cuts.length ? `${cuts.length} unique cut site${cuts.length > 1 ? 's' : ''} · linear` : 'No cut sites';
    return `<svg class="map-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Linear restriction map with ${cuts.length} cut sites">
      <defs><linearGradient id="mapTrack" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgba(200,245,106,.14)"/><stop offset="1" stop-color="rgba(111,231,192,.10)"/></linearGradient></defs>
      <rect x="${x0}" y="${y - 13}" width="${x1 - x0}" height="26" rx="6" fill="url(#mapTrack)" stroke="rgba(205,236,220,.16)" stroke-width="1"/>
      ${segments}
      <line x1="${x0}" y1="${y - 24}" x2="${x0}" y2="${y + 24}" stroke="rgba(205,236,220,.35)" stroke-width="2"/><line x1="${x1}" y1="${y - 24}" x2="${x1}" y2="${y + 24}" stroke="rgba(205,236,220,.35)" stroke-width="2"/>
      ${ticks}
      <text x="${x0}" y="${y + 47}" text-anchor="start" font-size="9.5" fill="#8aa096">0 bp</text>
      <text x="${x1}" y="${y + 47}" text-anchor="end" font-size="9.5" fill="#8aa096">${fmt(len)} bp</text>
      <text x="${(x0 + x1) / 2}" y="${y + 47}" text-anchor="middle" font-size="9.5" fill="#60776d">${esc(centerLabel)}</text>
    </svg>`;
  }
  function circularMapSVG(d) {
    const len = d.length;
    const cuts = d.combinedCuts || [];
    const W = 560, H = 324, cx = 280, cy = 158, r = 90;
    const pt = (angle, radius) => {
      const a = (angle - 90) * Math.PI / 180;
      return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
    };
    let arcs = '';
    if (cuts.length === 1) {
      arcs = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#c8f56a" stroke-width="16" opacity=".55"/>`;
    } else if (cuts.length > 1) {
      const colors = ['#c8f56a', '#6fe7c0', '#73d6f2', '#b7a6ff'];
      for (let i = 0; i < cuts.length; i++) {
        const a1 = -90 + (cuts[i] / len) * 360;
        const nextCut = i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + len;
        const a2 = -90 + (nextCut / len) * 360;
        if (a2 - a1 > 359.9) {
          arcs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="16" opacity=".46"/>`;
          continue;
        }
        const p1 = pt(a1, r), p2 = pt(a2, r);
        const large = (a2 - a1) > 180 ? 1 : 0;
        arcs += `<path d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A${r} ${r} 0 ${large} 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="16" opacity=".46"/>`;
      }
    }
    let ticks = '';
    for (const item of d.perEnzyme) {
      const color = (E.ENZYME_MAP[item.name] || {}).color || '#c8f56a';
      for (const cut of item.cuts) {
        const angle = -90 + (clamp(cut, 0, len) / len) * 360;
        const p1 = pt(angle, r - 16), p2 = pt(angle, r + 18);
        ticks += `<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${p2[0].toFixed(1)}" cy="${p2[1].toFixed(1)}" r="3.4" fill="${color}"/><title>${esc(item.name)} · ${esc(formatCutPosition(cut, len))}</title>`;
      }
    }
    const top = pt(-90, r + 24);
    return `<svg class="map-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Circular restriction map with ${cuts.length} cut sites" style="min-width:360px;max-width:560px;margin:0 auto">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(205,236,220,.10)" stroke-width="16"/>
      ${arcs}
      ${ticks}
      <line x1="${cx}" y1="${cy - r - 24}" x2="${cx}" y2="${cy - r - 36}" stroke="rgba(205,236,220,.4)" stroke-width="1.5"/>
      <text x="${cx}" y="${cy - r - 41}" text-anchor="middle" font-size="9" fill="#8aa096">origin · 0 bp</text>
      <text x="${cx}" y="${cy - 7}" text-anchor="middle" font-size="9.5" font-weight="700" letter-spacing="1.4" fill="#60776d">CIRCULAR</text>
      <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="23" font-weight="750" fill="#edf6f1">${fmt(len)} bp</text>
      <text x="${cx}" y="${cy + 36}" text-anchor="middle" font-size="9.5" fill="#8aa096">${cuts.length} cut site${cuts.length > 1 ? 's' : ''}</text>
    </svg>`;
  }
  function buildLadder(lanes) {
    const sizes = lanes.flatMap((l) => l.fragments.map((f) => f.size));
    const maxSize = sizes.length ? Math.max(...sizes) : 1000;
    let ladder, label;
    if (maxSize <= 150) { ladder = [300, 200, 150, 100, 75, 50, 25, 10]; label = 'Simulated low-range ladder'; }
    else if (maxSize <= 700) { ladder = [1500, 1000, 700, 500, 400, 300, 200, 150, 100, 75, 50, 25]; label = 'Simulated mid-range ladder'; }
    else if (maxSize <= 3000) { ladder = [5000, 3000, 2000, 1500, 1000, 700, 500, 300, 200, 100, 50]; label = 'Simulated mid-range ladder'; }
    else if (maxSize <= 10000) { ladder = [10000, 8000, 6000, 5000, 4000, 3000, 2500, 2000, 1500, 1000, 750, 500, 250, 100]; label = 'Simulated 1 kb Plus ladder'; }
    else { ladder = [20000, 15000, 10000, 8000, 6000, 5000, 4000, 3000, 2000, 1500, 1000, 500, 250]; label = 'Simulated high-range ladder'; }
    return { ladder, label };
  }
  function gelSVG(lanes, ladder) {
    const laneW = 60, gap = 8, padL = 50, padR = 18, top = 22, bottom = 326, H = 386;
    const allLanes = [{ name: 'Ladder', ladder: true, fragments: ladder.map((size) => ({ size })), accent: false }, ...lanes];
    const total = allLanes.length;
    const W = padL + total * laneW + (total - 1) * gap + padR;
    const logMax = Math.log10(ladder[0]);
    const logMin = Math.log10(ladder[ladder.length - 1]);
    const yFor = (size) => {
      const s = clamp(size, ladder[ladder.length - 1], ladder[0]);
      return top + ((logMax - Math.log10(s)) / (logMax - logMin)) * (bottom - top);
    };
    let out = `<svg class="gel-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Simulated agarose gel with ${lanes.length} sample lanes">`;
    out += `<defs><linearGradient id="gelLane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1d16"/><stop offset="1" stop-color="#07130e"/></linearGradient></defs>`;
    allLanes.forEach((lane, i) => {
      const lx = padL + i * (laneW + gap);
      const center = lx + laneW / 2;
      out += `<rect x="${lx}" y="12" width="${laneW}" height="330" rx="8" fill="url(#gelLane)" stroke="${lane.ladder ? 'rgba(205,236,220,.10)' : 'rgba(205,236,220,.07)'}" stroke-width="1"/>`;
      if (i === 0) {
        for (const { size } of lane.fragments) {
          const yy = yFor(size);
          out += `<rect x="${lx + 11}" y="${(yy - 1.4).toFixed(1)}" width="${laneW - 22}" height="2.8" rx="1.4" fill="#93aa9d" opacity=".72"/>`;
          const label = size >= 1000 ? (size / 1000) + 'k' : String(size);
          out += `<text x="${lx - 7}" y="${(yy + 3).toFixed(1)}" text-anchor="end" font-size="8.5" fill="#748a80">${label}</text>`;
        }
      } else {
        const fill = lane.accent ? '#c8f56a' : '#b7efd2';
        for (const f of lane.fragments) {
          const yy = yFor(f.size);
          const norm = (logMax - Math.log10(clamp(f.size, ladder[ladder.length - 1], ladder[0]))) / (logMax - logMin);
          const opacity = clamp(0.42 + norm * 0.5, 0.32, 0.94);
          out += `<rect x="${lx + 10}" y="${(yy - 2.5).toFixed(1)}" width="${laneW - 20}" height="5" rx="2.5" fill="${fill}" opacity="${opacity.toFixed(2)}"><title>${esc(lane.name)} · ${fmt(f.size)} bp</title></rect>`;
        }
      }
      out += `<text x="${center}" y="361" text-anchor="middle" font-size="9.2" font-weight="${lane.ladder ? '500' : lane.accent ? '700' : '500'}" fill="${lane.accent ? '#c8f56a' : lane.ladder ? '#748a80' : '#9db4aa'}">${esc(lane.name)}</text>`;
    });
    out += `</svg>`;
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* Copilot: grounded local responses                                   */
  /* ------------------------------------------------------------------ */
  function getContext() {
    const seqValid = state.sequenceValid && state.sequence.length > 0;
    const analysis = seqValid ? E.analyzeSequence(state.sequence) : null;
    const proteinValid = state.proteinValid && state.protein.length > 0;
    const protein = proteinValid ? E.analyzeProtein(state.protein) : null;
    return {
      seqValid, sequence: seqValid ? state.sequence : '', analysis,
      name: state.sequenceId ? state.sequenceName : (state.sequenceRaw ? 'Custom sequence' : 'No sequence'),
      proteinValid, protein,
      proteinName: state.proteinId ? state.proteinName : 'Custom protein'
    };
  }
  function extractDnaFromText(text) {
    const matches = String(text || '').match(/(?:[ACGTUNacgtun][ \t\r\n]*){12,}/g) || [];
    let best = null;
    for (const m of matches) {
      const n = E.normalizeSequence(m);
      if (n.valid && n.sequence.length >= 12 && (!best || n.sequence.length > best.sequence.length)) best = n;
    }
    return best;
  }
  function extractProteinFromText(text) {
    const tokens = String(text || '').match(/\b[ACDEFGHIKLMNPQRSTVWYX]{20,}\b/g) || [];
    for (const t of tokens) {
      if (/^[ACGTUN]+$/.test(t)) continue; // likely DNA, not protein
      const n = E.normalizeProtein(t);
      if (n.valid && n.sequence.length >= 20) return n;
    }
    return null;
  }
  function captureContextFromPrompt(text) {
    let changed = false;
    const dna = extractDnaFromText(text);
    if (dna) {
      state.sequenceRaw = dna.raw;
      state.sequence = dna.sequence;
      state.sequenceName = 'Pasted sequence';
      state.sequenceId = null;
      state.sequenceValid = true;
      state.sequenceError = '';
      resetPrimerForSequence();
      state.crispResult = null;
      state.crispSelected = null;
      state.digestLane = 'combined';
      changed = true;
    }
    const prot = extractProteinFromText(text);
    if (prot) {
      state.proteinRaw = prot.sequence;
      state.protein = prot.sequence;
      state.proteinName = 'Pasted protein';
      state.proteinId = null;
      state.proteinValid = true;
      state.proteinError = '';
      changed = true;
    }
    return changed;
  }
  function askForSequence() {
    return "I don't have a valid DNA template in the workspace yet. Paste a sequence here — or load a sample in **Sequence Lab** — and I can analyse it, design primers, rank guides or map a digest.";
  }
  function localSequenceAnalysis(ctx) {
    const a = ctx.analysis;
    const bullets = a.insights.slice(0, 5).map((x) => `- ${x}`).join('\n');
    let next;
    if (a.cdsLike) next = 'This looks like a complete CDS. Check the ORF against your reference, then design a full-length primer pair or inspect the translated protein.';
    else if (a.length >= 70) next = 'Open **Primer Studio** to amplify a target region, or **Digest Studio** to check available cloning sites.';
    else next = 'For a short oligo, composition and Tm are the most useful read-outs. Move to a longer template for primer, ORF or guide design.';
    return `### Sequence snapshot — ${ctx.name}\n\n**${fmt(a.length)} ${a.type}** · **${a.gcPercent}% GC** · ~${a.mwKda} kDa${a.tm !== null ? ` · Tm ${a.tm} °C` : ''}${a.ambiguous ? ` · ${a.ambiguous} ambiguous N` : ''}\n\n${bullets}\n\n**Suggested next step:** ${next}`;
  }
  function localPrimerReply(ctx) {
    const a = ctx.analysis;
    const end = Math.min(a.length, a.length <= 1000 ? a.length : 1000);
    const design = E.designPrimers(ctx.sequence, { start: 1, end });
    if (!design.valid) {
      return `I couldn't find a primer pair for bases 1–${end} of **${ctx.name}** under the default constraints.\n\n${design.error}\n\nIn **Primer Studio** you can narrow the target region, widen the GC/Tm window or change primer lengths.`;
    }
    const p = design.best;
    const warningText = p.warnings.length ? p.warnings.slice(0, 4).map((w) => `- ${w}`).join('\n') : '- No obvious hairpin or dimer flags in the heuristic checks.';
    return `### Candidate primer pair — ${ctx.name}\n\nI screened ${fmt(design.totalCandidates)} candidate oligos for bases ${fmt(design.start)}–${fmt(design.end)}. Best heuristic pair:\n\n- **Forward (5′→3′):** \`${p.forward.sequence}\` — Tm ${p.forward.tm} °C, GC ${p.forward.gc}%, ${p.forward.length} nt\n- **Reverse (5′→3′):** \`${p.reverse.sequence}\` — Tm ${p.reverse.tm} °C, GC ${p.reverse.gc}%, ${p.reverse.length} nt\n- **Product:** ${fmt(p.productSize)} bp (${fmt(p.ampliconStart)}–${fmt(p.ampliconEnd)}) · ΔTm ${p.tmDiff} °C · score **${p.score}/100** (${p.rating})\n\n**Flags:**\n${warningText}\n\n${design.notes && design.notes.length ? design.notes.map((n) => `> ${n}`).join('\n') + '\n\n' : ''}Open **Primer Studio** to change the target region or parameters and review all pairs. These are in-silico candidates — confirm specificity genome-wide with Primer-BLAST and test on the bench before ordering.`;
  }
  function localGuideReply(ctx) {
    const r = E.findGuides(ctx.sequence, 'spcas9');
    if (!r.totalSites) {
      return `No SpCas9 (NGG PAM) sites were found in **${ctx.name}**. Try **SaCas9** (NNGRRT) or **Cas12a** (TTTV) in CRISPR Design, or choose a different target region.`;
    }
    const top = r.guides.slice(0, 3);
    const list = top.map((g, i) => `${i + 1}. **${g.guide}** · PAM \`${g.pam}\` — score **${g.score}/100** (${g.rating}), GC ${g.gc}%, ${g.strand} strand ${fmt(g.start)}–${fmt(g.end)}${g.warnings.length ? ` · ${g.warnings[0]}` : ''}`).join('\n');
    return `### Top SpCas9 guides — ${ctx.name}\n\nI found **${r.totalSites}** PAM-adjacent sites across both strands; **${r.highQualityCount}** score ≥ 70. Top three by heuristic:\n\n${list}\n\n**Read:** GC balance sits in a practical window, and none of these carry a poly-T tract or high same-seed load in this input. Scores blend GC, homopolymer/TTTT penalties and same-seed PAM sites within the supplied sequence only — they are **not** a validated efficacy or off-target prediction.\n\nOpen **CRISPR Design** to compare SaCas9/Cas12a, filter by quality and inspect cut sites. Before ordering, check genome-wide off-targets with CRISPOR or similar and validate editing experimentally.`;
  }
  function localDigestReply(ctx, question) {
    const mentioned = E.ENZYMES.filter((e) => new RegExp('\\b' + e.name + '\\b', 'i').test(question)).map((e) => e.name);
    const chosen = mentioned.length ? mentioned : E.DEFAULT_ENZYMES;
    const d = E.digest(ctx.sequence, chosen, false);
    if (!d.perEnzyme.length) {
      return `None of ${mentioned.length ? 'the enzymes you named' : 'the 14 default cloning enzymes'} cut **${ctx.name}**. Open **Digest Studio** and select more enzymes (or try the pET-28a MCS cassette) to find usable sites.`;
    }
    const cutLines = d.perEnzyme.slice(0, 10).map((item) => `- **${item.name}**: cut${item.cuts.length > 1 ? 's' : ''} after base ${item.cuts.map((c) => fmt(c)).join(', ')}`).join('\n');
    const combined = d.combined || d.perEnzyme[0].lane;
    const sizes = combined.fragments.slice(0, 14).map((f) => fmt(f.size)).join(', ');
    return `### Restriction digest — ${ctx.name}\n\nUsing ${mentioned.length ? 'the enzymes you named' : 'the 14 default cloning enzymes'}, I found **${d.totalSites}** site${d.totalSites > 1 ? 's' : ''} across **${d.perEnzyme.length}** enzyme${d.perEnzyme.length > 1 ? 's' : ''}.\n\n${cutLines}\n\n**Combined fragments (bp):** ${sizes}${combined.fragments.length > 14 ? '…' : ''}\n\nOpen **Digest Studio** to switch topology, toggle enzymes and see a simulated gel. Verify the predicted map against an actual digest before using it for cloning decisions.`;
  }
  function localOrfReply(ctx, q) {
    const a = ctx.analysis;
    const orfs = a.orfs.slice(0, 5);
    const list = orfs.length
      ? orfs.map((o) => `- Frame **${o.strand}${Math.abs(o.frame)}**, bases ${fmt(o.start)}–${fmt(o.end)} — **${o.aaLength} aa**; begins \`${o.protein.slice(0, 24)}${o.protein.length > 24 ? '…' : ''}\``).join('\n')
      : 'No ORF of at least 20 aa was found on either strand.';
    let translation = '';
    if (/translat/.test(q)) {
      const frame1 = E.translate(ctx.sequence, 0, '+');
      translation = `\n\n**Frame +1 translation (first 70 aa):**\n\`${frame1.slice(0, 70)}${frame1.length > 70 ? '…' : ''}\`\n`;
    }
    return `### Translation & ORFs — ${ctx.name}\n\n${a.cdsLike ? 'This template is consistent with a complete CDS: it begins with ATG, ends with an in-frame stop and has no internal stops in frame +1.\n\n' : ''}${list}${translation}\n\nOpen **Sequence Lab → ORFs** for all predictions and **Inspect** to send any ORF to the Protein Inspector. Predicted ORFs are sequence features only; they are not evidence of expression.`;
  }
  function localProteinReply(ctx) {
    const p = ctx.protein;
    const segs = p.hydroSegments.length ? p.hydroSegments.map((s) => `${s.start}–${s.end}`).join(', ') : 'none above the +1.6 cutoff';
    return `### Protein snapshot — ${ctx.proteinName}\n\n**${fmt(p.length)} aa** · **${p.mwKda} kDa** · **pI ${p.pI}** · **GRAVY ${p.gravy > 0 ? '+' : ''}${p.gravy}**\n\n- **Extinction coefficient (280 nm):** ${fmt(p.extinctionReduced)} M⁻¹ cm⁻¹ (reduced Cys); ${fmt(p.extinctionOxidized)} M⁻¹ cm⁻¹ if cystines form\n- **Cysteines:** ${p.cys}${p.cys >= 2 ? ` (${Math.floor(p.cys / 2)} potential disulfide${Math.floor(p.cys / 2) > 1 ? 's' : ''})` : ''} · **Aromaticity:** ${p.aromaticity}% · **Aliphatic index:** ${p.aliphaticIndex}\n- **Net charge at pH 7.4:** ${p.netCharge7_4 > 0 ? '+' : ''}${p.netCharge7_4}\n- **Hydrophobic segments (19-aa mean > +1.6):** ${segs}\n\n**Assumptions:** pI assumes reduced cysteines and standard EMBOSS pKa values; mass uses average residue masses; hydropathy uses Kyte–Doolittle. Disulfides, tags, PTMs and buffer can shift experimental values. Open **Protein Inspector** for the hydropathy plot and residue composition.`;
  }
  function helpMarkdown(ctx) {
    let contextLine = 'No valid DNA sequence is loaded yet — paste one here or pick a sample in Sequence Lab.';
    if (ctx.seqValid) contextLine = `Right now I'm looking at **${ctx.name}** (${fmt(ctx.analysis.length)} bp, ${ctx.analysis.gcPercent}% GC).`;
    return `### What I can do\n\nI'm grounded in the DNA, protein and analysis context of this workspace, and I can drive the deterministic tools behind the scenes:\n\n- **Sequence Lab** — composition, GC profile, six-frame translation and ORFs\n- **Primer Studio** — matched primer pairs with Tm, GC, hairpin and dimer checks\n- **CRISPR Design** — SpCas9, SaCas9 and Cas12a guide ranking\n- **Protein Inspector** — MW, pI, extinction coefficient, hydropathy and composition\n- **Digest Studio** — restriction maps, fragments and simulated gels\n\nTry: “Summarize the current sequence”, “Design primers for the full template”, “Rank SpCas9 guides”, “What enzymes cut this?”, or “Inspect the active protein”.\n\n${contextLine}\n\nLocal mode runs every calculation immediately. Connect a model in **AI settings** if you want open-ended protocol reasoning or brainstorming.`;
  }
  function knowledgeReply(topic, ctx, question) {
    const q = (question || '').toLowerCase();
    if (topic === 'tm' || /\btm\b|melting temp/.test(q)) {
      return `### How Tm is calculated\n\nTm is the temperature at which half of the duplex is melted. It depends on **length, nearest-neighbour stacking, salt, Mg²⁺ and strand concentration** — not just GC%.\n\nHelix uses the SantaLucia (1998) unified nearest-neighbour parameters. Defaults: **50 mM Na⁺, 1.5 mM Mg²⁺, 0.2 mM dNTPs, 0.25 µM oligo**. Mg²⁺ is folded into an equivalent monovalent concentration with the von Ahsen approximation, then the salt correction is applied.\n\nPractical notes:\n- Two primers in a PCR pair should sit within ~1–2 °C of each other and close to your annealing target.\n- GC-rich primers can have high Tm and secondary structure; AT-rich primers need more length.\n- A calculated Tm is a starting point: anneal in a gradient and confirm by gel.\n\nFor a short oligo in the workspace${ctx.seqValid && ctx.analysis.tm !== null ? ` (currently **${ctx.analysis.tm} °C**)` : ''}, the Sequence Lab shows the same calculation.`;
    }
    if (topic === 'primer' || /(primer|pcr)/.test(q)) {
      return `### What makes a good primer pair\n\n- **Length and Tm:** 18–25 nt is typical; aim for Tm ~58–62 °C and keep the pair within 1–2 °C. GC 40–60% is a practical starting window.\n- **3′ end:** end in G/C (a single clamp) if possible, avoid runs and avoid >3 G/C in the last five bases; a stable 3′ end drives extension but also mispriming and dimers.\n- **Secondary structure:** avoid hairpins, self-dimers and 3′ cross-dimers. Helix flags stems and complementary runs heuristically.\n- **Specificity:** check both primers genome-wide with Primer-BLAST; matching once in your template is not proof of specificity.\n- **Amplicon:** 70–300 bp is efficient for qPCR; longer products need proofreading polymerase and longer extension.\n\nDesign a pair in **Primer Studio**, or ask me to “design primers for the full template” while a sequence is loaded.`;
    }
    if (topic === 'crispr' || /(crispr|cas9|sgrna|guide rna|knockout)/.test(q)) {
      return `### CRISPR guide design — the essentials\n\nFor **SpCas9**, a 20-nt guide sits immediately 5′ of an **NGG PAM**; the cut is ~3 bp upstream of the PAM. **SaCas9** uses 21-nt guides with NNGRRT, and **Cas12a** uses a 5′ TTTV PAM and a staggered cut.\n\nUseful heuristics when choosing guides:\n- GC 40–60% with a balanced PAM-proximal seed; avoid extreme seed GC.\n- Avoid **TTTT** tracts (Pol III termination risk) and long homopolymers.\n- Prefer guides unique across the genome, especially in the seed; check with **CRISPOR** or similar and confirm the target locus in your cell line.\n- Test 2–3 guides per target and validate editing by sequencing or a functional assay.\n\nHelix's score is a transparent prioritisation heuristic, not a cleavage-efficiency prediction. Open **CRISPR Design** to compare guides, positions and PAMs.`;
    }
    if (topic === 'protein' || /(protein|isoelectric|extinction coefficient|hydropathy)/.test(q)) {
      return `### Reading a protein's sequence properties\n\n- **Molecular weight** sums average residue masses plus one water; tags add substantially (e.g. a 6×His tag adds ~0.84 kDa).\n- **Theoretical pI** solves for zero net charge using standard pKa values. It assumes reduced cysteines; disulfides and PTMs can shift it.\n- **Extinction coefficient at 280 nm** comes mostly from Trp (5,500 M⁻¹ cm⁻¹) and Tyr (1,490), plus cystine (125 per disulfide). Use it to estimate concentration from A280.\n- **GRAVY / hydropathy** gives a coarse hydrophobic character; hydrophobic segments are a screening heuristic, not a transmembrane predictor.\n\nOpen **Protein Inspector** for the full profile and hydropathy plot.`;
    }
    if (/central dogma|transcription|translation|dna.*rna.*protein|rna.*protein/.test(q)) {
      return `### The central dogma, in practice\n\n**DNA → RNA → protein.** Transcription copies a DNA template into mRNA (U replaces T); translation reads mRNA in codons, starting at AUG and ending at a stop codon (UAA/UAG/UGA).\n\nIn Helix, **Six-frame translation** reads all three forward frames of the DNA and all three reverse-complement frames, so you can see every possible protein product. An **ORF** requires a start codon followed by an in-frame stop; a long ORF is a candidate coding region, not proof of expression.\n\nTry “translate the current sequence” or open **Sequence Lab → ORFs**.`;
    }
    if (/clon|plasmid|vector|gibson|golden gate|ligat|restriction/.test(q)) {
      return `### Choosing a cloning strategy\n\n- **Restriction–ligation:** simple and well-characterised; pick enzymes that cut the vector MCS cleanly and do not cut your insert (or add compatible sites by PCR). Check for internal sites and compatible overhangs.\n- **Gibson / NEBuilder:** homology-based, scarless-ish and sequence-flexible; needs 20–40 bp overlaps and a clean linear vector.\n- **Golden Gate (e.g. BsaI/BsmBI):** one-pot, directional and high-efficiency for modular assembly; domesticated parts must lack internal sites.\n\nAlways map your construct in silico first: **Digest Studio** checks sites and fragments; then verify the final plasmid by sequencing. Want a digest of the current template? Ask “what enzymes cut this?”.`;
    }
    if (/pcr|polymerase|anneal|denatur|cycle|amplicon/.test(q)) {
      return `### PCR in brief\n\nA cycle has three steps: **denature** (~95 °C), **anneal** (~55–65 °C, near primer Tm), and **extend** (~72 °C for Taq, 68 °C for high-fidelity enzymes). Extension is roughly 1 min per kb for Taq and 15–30 s per kb for proofreading polymerases.\n\nFor a new template, run a Tm gradient and include a no-template control. GC-rich templates may need a GC buffer or additive; long amplicons (>1 kb) benefit from proofreading polymerase. Primer design matters most: open **Primer Studio** to see candidate pairs and their flags.`;
    }
    return null;
  }
  function localReply(question) {
    const q = String(question || '').toLowerCase().trim();
    const ctx = getContext();
    if (/^(hi|hello|hey|good (morning|afternoon|evening)|howdy)\b/.test(q)) {
      return `Hi — I'm Helix, your lab copilot. ${ctx.seqValid ? `I can see **${ctx.name}** (${fmt(ctx.analysis.length)} bp) in the workspace.` : 'There is no DNA loaded yet, but you can paste one.'} Ask me to summarize the sequence, design primers, rank CRISPR guides, inspect a protein or plan a digest.`;
    }
    if (/^(thanks|thank you|cheers|great|nice)\b/.test(q)) return "You're welcome. If you want, I can take the next step — design primers, check a digest, or inspect an ORF.";
    if (/(what can you do|how can you help|capabilit|what do you do|getting started|^\s*help\s*$)/.test(q)) return helpMarkdown(ctx);

    const wantsDesign = /(design|find|pick|suggest|give me|generate|recommend|best|make|need|pair|rank|show|scan|look for|amplif)/.test(q);
    const explicitAction = /(for (my|the|this|current|our|full)|current sequence|this sequence|my sequence|egfp|template|find|rank|pick|suggest|generate|recommend|give me|show me|design .* for)/.test(q);
    const knowledgeOnly = /(what is|what are|what makes|how does|how do|explain|why|principle|tips|good guide|good primer|off-target|consider|factors)/.test(q) && !explicitAction;
    const guideIntent = /(crispr|cas9|cas12|sacas9|sgrna|guide rna|\bguide\b|knockout|knock-in)/.test(q);
    const primerIntent = /(primer|\bpcr\b|amplif)/.test(q);
    const digestIntent = /(restriction|digest|enzyme|ecori|bamhi|hindiii|noti|ndel|xhoi|sali|psti|xbai|kpni|saci|ncoi|bsrgi|\bgel\b|cut site|cut this|digest map)/.test(q);
    const proteinIntent = /(protein|isoelectric|\bpi\b|extinction|hydropathy|gravy|amino acid|residue)/.test(q);
    const translateIntent = /(translate|translation|open reading frame|\borf\b|reading frame|coding sequence)/.test(q);
    const analysisIntent = /(analy[sz]e|summary|summari[sz]e|gc content|gc%|composition|length|quality|inspect|review|check|what stands out|what.s in|my sequence|current sequence|this sequence|sequence snapshot)/.test(q);
    const tmIntent = /\btm\b|melting temp/.test(q);

    if (guideIntent) {
      if (knowledgeOnly) return knowledgeReply('crispr', ctx, question);
      if (!ctx.seqValid) return askForSequence();
      return localGuideReply(ctx);
    }
    if (primerIntent) {
      if (tmIntent && !wantsDesign) return knowledgeReply('tm', ctx, question);
      if (knowledgeOnly) return knowledgeReply('primer', ctx, question);
      if (!ctx.seqValid) return askForSequence();
      return localPrimerReply(ctx);
    }
    if (digestIntent) {
      if (!ctx.seqValid) return askForSequence();
      return localDigestReply(ctx, question);
    }
    if (translateIntent) {
      if (!ctx.seqValid) return askForSequence();
      return localOrfReply(ctx, q);
    }
    if (proteinIntent) {
      if (knowledgeOnly) return knowledgeReply('protein', ctx, question) || helpMarkdown(ctx);
      if (!ctx.proteinValid) return "I don't have a valid protein sequence in the workspace yet. Paste one (single-letter code) or load a sample in **Protein Inspector**.";
      return localProteinReply(ctx);
    }
    if (tmIntent) return knowledgeReply('tm', ctx, question);
    if (analysisIntent) {
      if (!ctx.seqValid) return askForSequence();
      return localSequenceAnalysis(ctx);
    }
    if (ctx.seqValid && /(what do you think|any concerns|anything wrong|ready|thoughts|about it|use this)/.test(q)) return localSequenceAnalysis(ctx);
    const kb = knowledgeReply('auto', ctx, question);
    if (kb) return kb;
    if (aiActive()) {
      return "I couldn't map that to one of the local sequence tools. Try asking me to summarize the current sequence, design primers, rank CRISPR guides, map a digest or inspect the active protein.";
    }
    return `I'm running in **local science mode**, so I can answer things I can compute from your workspace sequence or explain core molecular-biology concepts. Try a sequence task or a question like “What makes a good primer pair?”.\n\nConnect a model in **AI settings** for open-ended protocol reasoning and brainstorming.`;
  }

  /* ------------------------------------------------------------------ */
  /* Copilot: markdown, model streaming and chat UI                      */
  /* ------------------------------------------------------------------ */
  function escapeHtml(value) { return esc(value); }
  function inlineMd(s) {
    const codes = [];
    let t = escapeHtml(s).replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    t = t.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${codes[Number(i)]}</code>`);
    return t;
  }
  function mdToHtml(md) {
    const lines = String(md == null ? '' : md).replace(/\r\n?/g, '\n').split('\n');
    let html = '', paragraph = [], listType = null, inCode = false, codeBuf = [];
    const flushP = () => { if (paragraph.length) { html += `<p>${inlineMd(paragraph.join(' '))}</p>`; paragraph = []; } };
    const closeList = () => { if (listType) { html += `</${listType}>`; listType = null; } };
    for (const raw of lines) {
      if (raw.trim().startsWith('```')) {
        flushP(); closeList();
        if (inCode) { html += `<pre><code>${escapeHtml(codeBuf.join('\n'))}</code></pre>`; codeBuf = []; inCode = false; }
        else { inCode = true; }
        continue;
      }
      if (inCode) { codeBuf.push(raw); continue; }
      const line = raw.trim();
      if (!line) { flushP(); closeList(); continue; }
      const h = line.match(/^(#{1,4})\s+(.*)$/);
      if (h) { flushP(); closeList(); const lvl = h[1].length <= 2 ? 3 : 4; html += `<h${lvl}>${inlineMd(h[2])}</h${lvl}>`; continue; }
      if (/^[-*]\s+/.test(line)) {
        flushP();
        if (listType !== 'ul') { closeList(); html += '<ul>'; listType = 'ul'; }
        html += `<li>${inlineMd(line.replace(/^[-*]\s+/, ''))}</li>`;
        continue;
      }
      if (/^\d+[.)]\s+/.test(line)) {
        flushP();
        if (listType !== 'ol') { closeList(); html += '<ol>'; listType = 'ol'; }
        html += `<li>${inlineMd(line.replace(/^\d+[.)]\s+/, ''))}</li>`;
        continue;
      }
      if (/^>\s?/.test(line)) { flushP(); closeList(); html += `<blockquote>${inlineMd(line.replace(/^>\s?/, ''))}</blockquote>`; continue; }
      if (/^---+$/.test(line)) { flushP(); closeList(); html += '<hr>'; continue; }
      flushP(); closeList(); paragraph.push(line);
    }
    flushP(); closeList();
    if (inCode) html += `<pre><code>${escapeHtml(codeBuf.join('\n'))}</code></pre>`;
    return html;
  }

  function uid() { return 'm' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  function aiUsesServerKey() { return state.ai.hasServerKey && !String(state.ai.apiKey || '').trim(); }
  function aiActive() {
    return aiUsesServerKey() || !!(String(state.ai.apiKey || '').trim() && String(state.ai.baseUrl || '').trim() && String(state.ai.model || '').trim());
  }
  function effectiveModel() {
    if (aiUsesServerKey()) return 'deepseek-chat';
    return String(state.ai.model || '').trim() || 'model';
  }
  function aiProviderLabel() { return (AI_PRESETS[state.ai.provider] || {}).label || 'Custom'; }
  function chatStatusHTML() {
    let dot = '', text;
    if (state.chatStreaming) text = 'Generating a response…';
    else if (aiActive()) {
      text = state.ai.connected ? `Model connected · ${effectiveModel()}` : `Model configured · ${effectiveModel()}`;
    } else {
      dot = ' local'; text = 'Local science mode · no model connected';
    }
    return `<span class="status-dot${dot}"></span><span>${esc(text)}</span>`;
  }
  function modelDescription() {
    if (aiUsesServerKey()) return 'Using the server-side DeepSeek key. Prompts go from the local Helix server to DeepSeek; sequence calculations stay in your browser.';
    if (aiActive()) return `Prompts are sent to ${aiProviderLabel()} (${effectiveModel()}). Sequence calculations stay in your browser.`;
    return 'Local mode answers with deterministic sequence tools. Connect a model to get open-ended protocol reasoning and brainstorming.';
  }

  function buildSystemPrompt() {
    const ctx = getContext();
    const L = [];
    L.push('You are Helix Copilot, a careful and practical molecular-biology assistant embedded in the Helix workbench.');
    L.push('Answer concisely (usually under 220 words) using short Markdown headings and bullets. Ground sequence-specific claims in the workspace context below. Never invent sequences, measurements, citations or external database results.');
    L.push('If asked to design primers, CRISPR guides, a restriction digest or protein properties for the workspace sequence, use the deterministic tool snapshots below rather than inventing candidate sequences. Clearly mark them as in-silico heuristics.');
    L.push('Always recommend genome-wide specificity checks (Primer-BLAST, CRISPOR) and bench validation where relevant. Never describe a primer as specific or a guide as validated. This is research planning support, not clinical or diagnostic advice.');
    if (ctx.seqValid) {
      const a = ctx.analysis;
      L.push(`\nWORKSPACE DNA CONTEXT\nName: ${ctx.name}\nLength: ${a.length} bp; type: ${a.type}; GC: ${a.gcPercent}%; approximate dsDNA MW: ${a.mwKda} kDa; ambiguous N: ${a.ambiguous}.`);
      if (a.cdsLike) L.push('Frame +1 begins with ATG and ends with an in-frame stop with no internal stops; it looks like a complete CDS.');
      L.push(`Top ORFs: ${a.orfs.slice(0, 4).map((o) => `${o.strand}${Math.abs(o.frame)} ${o.start}-${o.end} (${o.aaLength} aa)`).join('; ') || 'none >= 20 aa'}.`);
      L.push(`Common cloning sites: ${a.commonSites.join(', ') || 'none among the 14 default enzymes'}.`);
      L.push(`Sequence (5'->3', ${a.length > 3500 ? 'first 3500 nt of ' + a.length : 'complete'}):\n${ctx.sequence.slice(0, 3500)}`);
      const end = Math.min(a.length, a.length <= 1000 ? a.length : 1000);
      const design = E.designPrimers(ctx.sequence, { start: 1, end });
      if (design.valid && design.best) {
        const p = design.best;
        L.push(`PRIMER TOOL SNAPSHOT (default parameters, target ${design.start}-${design.end}): best pair F=${p.forward.sequence} (Tm ${p.forward.tm} C, GC ${p.forward.gc}%, ${p.forward.length} nt); R=${p.reverse.sequence} (Tm ${p.reverse.tm} C, GC ${p.reverse.gc}%, ${p.reverse.length} nt); product ${p.productSize} bp; deltaTm ${p.tmDiff} C; score ${p.score}/100 (${p.rating}). Warnings: ${p.warnings.join('; ') || 'none'}.`);
      } else {
        L.push(`PRIMER TOOL SNAPSHOT: no valid pair under default parameters (${design.error || 'no pair'}). Suggest refining target/parameters in Primer Studio.`);
      }
      const guides = E.findGuides(ctx.sequence, 'spcas9');
      if (guides.totalSites) {
        L.push(`SPCAS9 GUIDE SNAPSHOT: ${guides.totalSites} PAM-adjacent sites, ${guides.highQualityCount} score >= 70. Top: ${guides.guides.slice(0, 4).map((g) => `${g.guide} + ${g.pam} (score ${g.score}, GC ${g.gc}%, ${g.strand} strand ${g.start}-${g.end}, seed-extra ${g.seedMatches})`).join('; ')}. Off-target counts are only within this input.`);
      } else {
        L.push('SPCAS9 GUIDE SNAPSHOT: no NGG PAM sites found in this sequence.');
      }
      const dg = E.digest(ctx.sequence, E.DEFAULT_ENZYMES, false);
      if (dg.totalSites) {
        L.push(`DIGEST SNAPSHOT (linear, 14 default enzymes): ${dg.totalSites} sites; ${dg.perEnzyme.map((x) => `${x.name} cuts after ${x.cuts.join(',')}`).join('; ')}. Combined fragment sizes: ${(dg.combined || dg.perEnzyme[0].lane).fragments.map((f) => f.size).join(', ')} bp.`);
      } else {
        L.push('DIGEST SNAPSHOT: none of the 14 default enzymes cut this sequence.');
      }
    } else {
      L.push('\nWORKSPACE DNA CONTEXT: no valid DNA sequence is loaded.');
    }
    if (ctx.proteinValid) {
      const p = ctx.protein;
      L.push(`\nWORKSPACE PROTEIN CONTEXT\nName: ${ctx.proteinName}; ${p.length} aa; MW ${p.mwKda} kDa; theoretical pI ${p.pI}; GRAVY ${p.gravy}; reduced extinction coefficient ${p.extinctionReduced} M^-1 cm^-1; Cys ${p.cys}; aromaticity ${p.aromaticity}%; aliphatic index ${p.aliphaticIndex}; hydrophobic segments (19-aa mean > 1.6): ${p.hydroSegments.map((s) => s.start + '-' + s.end).join(', ') || 'none'}. Sequence: ${p.sequence.slice(0, 900)}${p.length > 900 ? '...' : ''}`);
    } else {
      L.push('\nWORKSPACE PROTEIN CONTEXT: no valid protein sequence is loaded.');
    }
    L.push('\nAvailable app tools: Sequence Lab, Primer Studio, CRISPR Design, Protein Inspector, Digest Studio, Helix Copilot. When a task is better done interactively, point the user to the relevant tool.');
    return L.join('\n');
  }
  function buildChatMessages() {
    const history = state.chat
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.content && !m.streaming)
      .map((m) => ({ role: m.role, content: m.content }));
    return [{ role: 'system', content: buildSystemPrompt() }, ...history.slice(-14)];
  }

  async function streamChat(messages, onDelta, signal) {
    const direct = location.protocol === 'file:' || !state.ai.serverReachable;
    let url, headers, payload;
    if (direct) {
      const base = String(state.ai.baseUrl || '').trim().replace(/\/+$/, '');
      if (!base) throw new Error('Set an API base URL in AI settings');
      url = /\/chat\/completions$/.test(base) ? base : base + '/chat/completions';
      headers = { 'Content-Type': 'application/json' };
      if (String(state.ai.apiKey || '').trim()) headers.Authorization = 'Bearer ' + String(state.ai.apiKey).trim();
      payload = { model: state.ai.model || 'deepseek-chat', messages, stream: true, temperature: 0.3, max_tokens: 1400 };
    } else {
      url = '/api/chat';
      headers = { 'Content-Type': 'application/json' };
      payload = {
        settings: { provider: state.ai.provider, baseUrl: state.ai.baseUrl, model: state.ai.model, apiKey: state.ai.apiKey },
        messages
      };
    }
    let res;
    try {
      res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload), signal });
    } catch (err) {
      if (err && err.name === 'AbortError') throw err;
      throw new Error(direct ? 'Could not reach the model endpoint from this page. Check the base URL and CORS, or run the app with npm start.' : 'Could not reach the local Helix server. Run npm start and reload.');
    }
    if (!res.ok) {
      let detail = '';
      try {
        const text = await res.text();
        try { const j = JSON.parse(text); detail = j.error && j.error.message ? j.error.message : (j.error || j.message || text); } catch (e) { detail = text; }
      } catch (e) { detail = ''; }
      throw new Error(String(detail || `Request failed with status ${res.status}`).replace(/\s+/g, ' ').slice(0, 400));
    }
    const ctype = (res.headers.get('content-type') || '').toLowerCase();
    if (ctype.includes('application/json')) {
      const j = await res.json();
      const content = j && j.choices && j.choices[0] ? ((j.choices[0].message && j.choices[0].message.content) || (j.choices[0].delta && j.choices[0].delta.content) || '') : '';
      if (content) onDelta(content);
      return;
    }
    if (!res.body) throw new Error('The model returned an empty response stream');
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, idx).trim();
          buffer = buffer.slice(idx + 1);
          if (!line || !line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (data === '[DONE]') return;
          try {
            const j = JSON.parse(data);
            const choice = j.choices && j.choices[0];
            const delta = choice ? ((choice.delta && choice.delta.content) || (choice.message && choice.message.content) || choice.text || '') : '';
            if (delta) onDelta(delta);
          } catch (e) { /* ignore keep-alive or partial non-JSON lines */ }
        }
      }
    } finally {
      try { reader.releaseLock(); } catch (e) { /* noop */ }
    }
  }

  function chatMessageHTML(msg) {
    if (msg.role === 'user') {
      return `<div class="msg user"><div class="msg-user-bubble">${esc(msg.content)}</div></div>`;
    }
    const typing = '<div class="typing-dots" aria-label="Thinking"><i></i><i></i><i></i></div>';
    const body = msg.content ? mdToHtml(msg.content) : typing;
    const label = msg.local ? 'Local science mode' : (msg.streaming ? 'Thinking…' : 'AI copilot');
    const note = msg.errorNote ? `<div class="msg-note">${icon('alert', 13)}<span>${esc(msg.errorNote)}</span></div>` : '';
    const actions = !msg.streaming && msg.content ? `<div class="msg-actions"><button type="button" class="msg-action" data-copy-msg="${esc(msg.id)}">${icon('copy', 11)} Copy</button></div>` : '';
    return `<div class="msg assistant" data-msg-id="${esc(msg.id)}"><div class="msg-avatar">${icon('dna', 14)}</div><div class="msg-content"><div class="msg-name">Helix <span>${esc(label)}</span></div>${note}<div class="msg-body md">${body}</div>${actions}</div></div>`;
  }
  function chatEmptyHTML() {
    const cards = [
      { prompt: 'Analyze the current sequence', icon: 'pie', title: 'Summarize my sequence', sub: 'GC, ORFs, composition and what stands out' },
      { prompt: 'Design primers for the full template', icon: 'tube', title: 'Design primers', sub: 'A matched pair with Tm, GC and dimer checks' },
      { prompt: 'Find the best SpCas9 guides for the current sequence', icon: 'target', title: 'Rank CRISPR guides', sub: 'Top candidates, cut sites and trade-offs' },
      { prompt: 'Explain how primer Tm is calculated and what affects it', icon: 'activity', title: 'Explain primer Tm', sub: 'Nearest-neighbour model and PCR salts' }
    ];
    return `<div class="chat-empty">
      <div class="chat-orb">${icon('sparkles', 25)}</div>
      <h2>What are we working on?</h2>
      <p>Ask about the sequence in your workspace, plan a cloning or CRISPR experiment, or think through a protocol. I stay grounded in your data and hand off to the tools when a calculation is needed.</p>
      <div class="mode-note" id="chat-mode-note">${aiActive() ? icon('zap', 12) + ' ' + esc(aiProviderLabel()) + ' · ' + esc(effectiveModel()) : icon('lock', 12) + ' Local science mode · no model connected'}</div>
      <div class="prompt-grid">
        ${cards.map((c) => `<button type="button" class="prompt-card" data-prompt="${esc(c.prompt)}"><span class="prompt-card-title">${icon(c.icon, 14)} ${esc(c.title)}</span><span class="prompt-card-sub">${esc(c.sub)}</span></button>`).join('')}
      </div>
    </div>`;
  }
  function renderChatMessages() {
    const scroll = $('#chat-scroll');
    if (!scroll) return;
    scroll.innerHTML = state.chat.length ? `<div class="chat-messages">${state.chat.map(chatMessageHTML).join('')}</div>` : chatEmptyHTML();
  }
  function updateStreamingMessage(msg) {
    const body = $(`[data-msg-id="${CSS.escape(msg.id)}"] .msg-body`);
    if (body) body.innerHTML = msg.content ? mdToHtml(msg.content) : '<div class="typing-dots" aria-label="Thinking"><i></i><i></i><i></i></div>';
    scrollChat();
  }
  function scrollChat() {
    const scroll = $('#chat-scroll');
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
  }
  function updateSendButton() {
    const btn = $('#send-chat');
    if (!btn) return;
    const ta = $('#chat-input');
    if (state.chatStreaming && state.chatAbort) {
      btn.classList.add('stop');
      btn.innerHTML = icon('square', 13);
      btn.disabled = false;
      btn.setAttribute('aria-label', 'Stop generating');
      btn.title = 'Stop generating';
    } else {
      btn.classList.remove('stop');
      btn.innerHTML = icon('arrowUp', 17);
      btn.disabled = state.chatStreaming || !(ta && ta.value.trim());
      btn.setAttribute('aria-label', state.chatStreaming ? 'Generating response' : 'Send message');
      btn.title = state.chatStreaming ? 'Generating response' : 'Send message (Enter)';
    }
  }
  function updateCopilotStatus() {
    const status = $('#chat-status');
    if (status) status.innerHTML = chatStatusHTML();
    const mode = $('#composer-mode');
    if (mode) mode.textContent = state.chatStreaming ? 'Generating…' : (aiActive() ? `${aiProviderLabel()} · ${effectiveModel()}` : 'Local science mode');
    const note = $('#chat-mode-note');
    if (note) note.innerHTML = `${aiActive() ? icon('zap', 12) + ' ' + esc(aiProviderLabel()) + ' · ' + esc(effectiveModel()) : icon('lock', 12) + ' Local science mode · no model connected'}`;
  }
  function autoGrowChatInput() {
    const ta = $('#chat-input');
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(150, Math.max(42, ta.scrollHeight)) + 'px';
  }
  function safeLocalReply(prompt) {
    try { return localReply(prompt); }
    catch (e) {
      return `I hit an unexpected problem while running the local analysis (${esc(String(e && e.message ? e.message : e).slice(0, 160))}). Check the sequence in Sequence Lab, or try a different question.`;
    }
  }

  async function sendChat(text) {
    const prompt = String(text || '').trim();
    if (!prompt) return;
    if (state.chatStreaming) { toast('A response is still being generated', 'info'); return; }
    if (state.route !== 'copilot') { state.pendingPrompt = prompt; navigate('copilot'); return; }
    if (captureContextFromPrompt(prompt)) updateChatContextPanel();
    const runId = (state.chatRun || 0) + 1;
    state.chatRun = runId;
    state.chatStreaming = true;
    const userMsg = { id: uid(), role: 'user', content: prompt };
    const assistant = { id: uid(), role: 'assistant', content: '', streaming: true, local: false, errorNote: null };
    state.chat.push(userMsg, assistant);
    const ta = $('#chat-input');
    if (ta) { ta.value = ''; ta.style.height = 'auto'; }
    renderChatMessages();
    scrollChat();
    updateCopilotStatus();
    updateSendButton();
    updateChatContextPanel();

    if (aiActive()) {
      const controller = new AbortController();
      state.chatAbort = controller;
      updateSendButton();
      try {
        await streamChat(buildChatMessages(), (delta) => {
          if (runId !== state.chatRun) return;
          assistant.content += delta;
          updateStreamingMessage(assistant);
        }, controller.signal);
        if (runId !== state.chatRun) return;
        if (!assistant.content.trim()) throw new Error('The model returned an empty response');
        assistant.local = false;
        state.ai.connected = true;
        state.ai.lastError = '';
      } catch (err) {
        if (runId !== state.chatRun) return;
        const aborted = err && (err.name === 'AbortError' || /abort/i.test(String(err.message || '')));
        if (aborted) {
          assistant.content = assistant.content.trim() ? assistant.content + '\n\n*(generation stopped)*' : '*Generation stopped.*';
          assistant.errorNote = null;
        } else {
          state.ai.connected = false;
          state.ai.lastError = String(err && err.message ? err.message : err).slice(0, 300);
          assistant.content = safeLocalReply(prompt);
          assistant.local = true;
          assistant.errorNote = `Model request failed: ${String(err && err.message ? err.message : err).replace(/\s+/g, ' ').slice(0, 240)}. Showing a local science-mode answer instead.`;
        }
      } finally {
        if (state.chatAbort === controller) state.chatAbort = null;
      }
    } else {
      await sleep(420);
      if (runId !== state.chatRun) return;
      assistant.content = safeLocalReply(prompt);
      assistant.local = true;
    }
    if (runId !== state.chatRun) return;
    assistant.streaming = false;
    state.chatStreaming = false;
    renderChatMessages();
    scrollChat();
    updateCopilotStatus();
    updateSendButton();
    updateChatContextPanel();
  }
  function stopChat() {
    if (state.chatAbort) { try { state.chatAbort.abort(); } catch (e) { /* noop */ } }
  }

  function chatContextHTML() {
    const ctx = getContext();
    let dnaCard;
    if (ctx.seqValid) {
      const a = ctx.analysis;
      dnaCard = `<div class="card context-card">
        <div class="context-head"><div class="context-title">${icon('dna', 14)} Sequence context</div><a class="context-edit" href="#/sequence">Edit ${icon('arrowRight', 11)}</a></div>
        <div class="context-name"><span class="dot"></span><span>${esc(ctx.name)}</span></div>
        <div class="context-seq">${esc(ctx.sequence.slice(0, 260))}${ctx.sequence.length > 260 ? '…' : ''}</div>
        <div class="context-meta"><span><b>${fmt(a.length)} bp</b></span><span>GC <b>${a.gcPercent}%</b></span><span>ORF <b>${a.longestOrf ? a.longestOrf.aaLength + ' aa' : '—'}</b></span></div>
        <div class="quick-actions">
          <button type="button" class="quick-btn" data-quick-prompt="Analyze the current sequence">${icon('pie', 13)} Summarize this sequence</button>
          <button type="button" class="quick-btn" data-quick-prompt="Design primers for the full template">${icon('tube', 13)} Design a primer pair</button>
          <button type="button" class="quick-btn" data-quick-prompt="Find the best SpCas9 guides for the current sequence">${icon('target', 13)} Rank SpCas9 guides</button>
          <button type="button" class="quick-btn" data-quick-prompt="What enzymes cut this sequence and what fragments do I get?">${icon('scissors', 13)} Map a restriction digest</button>
        </div>
      </div>`;
    } else {
      dnaCard = `<div class="card context-card">
        <div class="context-head"><div class="context-title">${icon('dna', 14)} Sequence context</div><a class="context-edit" href="#/sequence">Open Lab ${icon('arrowRight', 11)}</a></div>
        <div class="context-empty">No valid DNA sequence is loaded. Paste one in your message, or load a sample in Sequence Lab. The copilot can still explain concepts, but sequence calculations need a template.</div>
      </div>`;
    }
    let proteinCard = '';
    if (ctx.proteinValid) {
      const p = ctx.protein;
      proteinCard = `<div class="card context-card">
        <div class="context-head"><div class="context-title">${icon('molecule', 14)} Protein context</div><a class="context-edit" href="#/protein">Inspect ${icon('arrowRight', 11)}</a></div>
        <div class="context-name"><span class="dot" style="background:var(--violet)"></span><span>${esc(ctx.proteinName)}</span></div>
        <div class="context-seq">${esc(p.sequence.slice(0, 180))}${p.sequence.length > 180 ? '…' : ''}</div>
        <div class="context-meta"><span><b>${fmt(p.length)} aa</b></span><span>pI <b>${p.pI}</b></span><span>MW <b>${p.mwKda} kDa</b></span></div>
        <div class="quick-actions"><button type="button" class="quick-btn" data-quick-prompt="Inspect the active protein and its properties">${icon('activity', 13)} Interpret this protein</button></div>
      </div>`;
    }
    return `${dnaCard}${proteinCard}
      <div class="card model-card">
        <div class="model-row">
          <div class="model-name"><span class="status-dot${state.chatStreaming ? ' off' : aiActive() ? '' : ' local'}"></span><span>${state.chatStreaming ? 'Generating…' : aiActive() ? (state.ai.connected ? 'Model connected' : 'Model configured') + ' · ' + esc(effectiveModel()) : 'Local science mode'}</span></div>
          <button type="button" class="link-btn" data-open-settings>${icon('settings', 12)} Configure</button>
        </div>
        <div class="model-desc">${esc(modelDescription())}</div>
      </div>`;
  }
  function updateChatContextPanel() {
    const panel = $('#chat-context-panel');
    if (panel) panel.innerHTML = chatContextHTML();
  }
  function copilotView() {
    const html = `
      <div class="page-head">
        <div class="page-head-copy">
          <div class="eyebrow">${icon('sparkles', 12)} Helix Copilot</div>
          <h1 class="page-title">Think it through. <span class="grad-text">Then pipette.</span></h1>
          <p class="page-sub">A lab copilot that reads your sequence context, answers in plain language, and hands calculations to the deterministic tools behind it.</p>
        </div>
        <div class="page-actions"><button type="button" class="btn btn-ghost" id="new-chat">${icon('plus', 15)} New conversation</button></div>
      </div>
      <div class="copilot-layout">
        <div class="card chat-shell">
          <div class="chat-head">
            <div class="chat-head-left">
              <div class="chat-mark">${icon('dna', 18)}</div>
              <div><div class="chat-head-title">Helix Copilot <span class="ai-chip">AI</span></div><div class="chat-status" id="chat-status">${chatStatusHTML()}</div></div>
            </div>
            <div class="chat-head-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-open-settings>${icon('settings', 13)} Model</button>
            </div>
          </div>
          <div class="chat-scroll" id="chat-scroll">${state.chat.length ? `<div class="chat-messages">${state.chat.map(chatMessageHTML).join('')}</div>` : chatEmptyHTML()}</div>
          <div class="composer">
            <div class="composer-box">
              <textarea id="chat-input" rows="1" placeholder="Ask about your sequence, primers, CRISPR or a protocol…" aria-label="Message Helix Copilot" maxlength="6000"></textarea>
              <div class="composer-foot">
                <div class="composer-hint">
                  <span>${icon('shield', 11)} Research planning only</span>
                  <span class="faint">·</span>
                  <span id="composer-mode">${aiActive() ? esc(aiProviderLabel() + ' · ' + effectiveModel()) : 'Local science mode'}</span>
                  <span class="faint">·</span>
                  <span><kbd>Enter</kbd> send · <kbd>Shift</kbd>+<kbd>Enter</kbd> newline</span>
                </div>
                <button type="button" class="send-btn" id="send-chat" aria-label="Send message" disabled>${icon('arrowUp', 17)}</button>
              </div>
            </div>
            <div class="chat-footnote"><span>${aiActive() ? 'Prompts are sent to your configured model. Sequence calculations happen in your browser.' : 'No model connected — answers come from the local sequence engine and curated guidance.'}</span><button type="button" class="link-btn" data-open-settings style="font-size:9px;padding:3px 6px">${aiActive() ? 'Change model' : 'Connect a model'}</button></div>
          </div>
        </div>
        <div class="chat-context-panel" id="chat-context-panel">${chatContextHTML()}</div>
      </div>
      <div class="page-footnote">${icon('shield', 13)}<span>Copilot answers and tool outputs are for research planning and education. They can be incomplete or wrong; verify designs experimentally and do not use them for clinical decisions. Model-generated text is not stored on the Helix server.</span></div>`;
    return { html, bind: bindCopilotView };
  }
  function bindCopilotView() {
    const shell = $('.chat-shell');
    const input = $('#chat-input');
    const newChat = $('#new-chat');
    if (newChat) newChat.addEventListener('click', resetChat);
    if (shell) {
      shell.addEventListener('click', (e) => {
        const promptCard = e.target.closest('[data-prompt]');
        if (promptCard) { sendChat(promptCard.dataset.prompt); return; }
        const copyBtn = e.target.closest('[data-copy-msg]');
        if (copyBtn) {
          const msg = state.chat.find((m) => m.id === copyBtn.dataset.copyMsg);
          if (msg) copyText(msg.content, 'Answer copied');
          return;
        }
        if (e.target.closest('#send-chat')) {
          if (state.chatStreaming) { stopChat(); return; }
          if (input) sendChat(input.value);
        }
      });
    }
    if (input) {
      input.addEventListener('input', () => { autoGrowChatInput(); updateSendButton(); });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          if (state.chatStreaming) return;
          if (input.value.trim()) sendChat(input.value);
        }
      });
      autoGrowChatInput();
    }
    const panel = $('#chat-context-panel');
    if (panel) panel.addEventListener('click', (e) => {
      const quick = e.target.closest('[data-quick-prompt]');
      if (quick) { sendChat(quick.dataset.quickPrompt); }
    });
    updateSendButton();
    scrollChat();
    if (state.pendingPrompt) {
      const p = state.pendingPrompt;
      state.pendingPrompt = null;
      sendChat(p);
    }
  }

  /* ------------------------------------------------------------------ */
  /* AI settings modal                                                   */
  /* ------------------------------------------------------------------ */
  function settingsModalHTML() {
    const s = state.ai;
    const providers = Object.entries(AI_PRESETS).map(([key, p]) => `<option value="${key}"${s.provider === key ? ' selected' : ''}>${esc(p.label)}</option>`).join('');
    return `<div class="modal-backdrop" id="settings-backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <div class="modal-head">
          <div class="modal-title-wrap">
            <div class="modal-icon">${icon('key', 18)}</div>
            <div><div class="modal-title" id="settings-title">AI settings</div><div class="modal-sub">Connect a model for open-ended reasoning. Every local tool works with or without one.</div></div>
          </div>
          <button type="button" class="modal-close" id="close-settings" aria-label="Close settings">${icon('x', 18)}</button>
        </div>
        <div class="modal-body">
          ${state.ai.hasServerKey
            ? `<div class="callout good">${icon('shield', 14)}<span>A server-side <strong>DEEPSEEK_API_KEY</strong> is active. Leave the key blank to use it; a key entered here overrides it.</span></div>`
            : `<div class="callout info">${icon('lock', 14)}<span>No server key detected. Enter a provider key to enable generative replies. Keys are stored only in this browser and sent only to your chosen provider.</span></div>`}
          <label class="field">
            <span class="field-label">Provider</span>
            <div class="select-wrap"><select class="select" id="ai-provider">${providers}</select>${icon('chevronDown', 15)}</div>
            <span class="field-note" id="ai-provider-hint"></span>
          </label>
          <div class="field-grid two">
            <label class="field"><span class="field-label">Base URL</span><input class="input" id="ai-base" type="url" placeholder="https://api.deepseek.com/v1" value="${esc(s.baseUrl)}" spellcheck="false" autocomplete="off"></label>
            <label class="field"><span class="field-label">Model</span><input class="input" id="ai-model" type="text" placeholder="deepseek-chat" value="${esc(s.model)}" spellcheck="false" autocomplete="off"></label>
          </div>
          <label class="field">
            <span class="field-label">API key <span class="hint">optional with a server key or local Ollama</span></span>
            <div class="key-row">
              <input class="input" id="ai-key" type="password" placeholder="sk-…" value="${esc(s.apiKey)}" autocomplete="off" spellcheck="false">
              <button type="button" class="btn btn-ghost btn-sm key-toggle" id="ai-key-toggle">Show</button>
            </div>
          </label>
          <div class="form-error" id="settings-error" role="alert"></div>
          <div class="callout warn">${icon('alert', 14)}<span>Prompts and the current sequence/protein context are sent to the configured model provider. Do not paste patient-identifiable or regulated data. Model output is not validated; verify designs at the bench.</span></div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-quiet btn-sm" id="reset-settings">${icon('refresh', 13)} Reset defaults</button>
          <div class="modal-foot-right"><button type="button" class="btn btn-ghost" id="cancel-settings">Cancel</button><button type="button" class="btn btn-primary" id="save-settings">${icon('check', 15)} Save settings</button></div>
        </div>
      </div>
    </div>`;
  }
  function updateProviderHint() {
    const sel = $('#ai-provider');
    const hint = $('#ai-provider-hint');
    if (!sel || !hint) return;
    const preset = AI_PRESETS[sel.value];
    hint.textContent = preset ? preset.hint : '';
  }
  function openSettings() {
    state.aiSettingsOpen = true;
    modalRoot.innerHTML = settingsModalHTML();
    const provider = $('#ai-provider');
    const backdrop = $('#settings-backdrop');
    const close = () => closeSettings();
    updateProviderHint();
    if (provider) {
      provider.addEventListener('change', () => {
        const preset = AI_PRESETS[provider.value];
        if (preset) {
          const base = $('#ai-base'); const model = $('#ai-model');
          if (base && preset.baseUrl) base.value = preset.baseUrl;
          if (model && preset.model) model.value = preset.model;
        }
        updateProviderHint();
      });
    }
    const closeBtn = $('#close-settings'); if (closeBtn) closeBtn.addEventListener('click', close);
    const cancelBtn = $('#cancel-settings'); if (cancelBtn) cancelBtn.addEventListener('click', close);
    if (backdrop) backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
    const toggle = $('#ai-key-toggle');
    if (toggle) toggle.addEventListener('click', () => {
      const input = $('#ai-key');
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      toggle.textContent = show ? 'Hide' : 'Show';
    });
    const reset = $('#reset-settings');
    if (reset) reset.addEventListener('click', () => {
      const d = defaultSettings();
      const setVal = (id, v) => { const el = $(id); if (el) el.value = v; };
      setVal('#ai-provider', d.provider); setVal('#ai-base', d.baseUrl); setVal('#ai-model', d.model); setVal('#ai-key', '');
      const err = $('#settings-error'); if (err) err.textContent = '';
      updateProviderHint();
    });
    const save = $('#save-settings');
    if (save) save.addEventListener('click', () => {
      const errEl = $('#settings-error');
      const providerVal = $('#ai-provider') ? $('#ai-provider').value : 'deepseek';
      const preset = AI_PRESETS[providerVal] || AI_PRESETS.deepseek;
      let baseUrl = ($('#ai-base') ? $('#ai-base').value : '').trim();
      let model = ($('#ai-model') ? $('#ai-model').value : '').trim();
      const apiKey = ($('#ai-key') ? $('#ai-key').value : '').trim();
      if (!baseUrl && providerVal !== 'custom') baseUrl = preset.baseUrl || '';
      if (!model && providerVal !== 'custom') model = preset.model || '';
      if (baseUrl && !/^https?:\/\//i.test(baseUrl)) {
        if (errEl) errEl.textContent = 'Base URL must start with https:// (or http:// for a local endpoint such as Ollama).';
        return;
      }
      if (apiKey && (!baseUrl || !model)) {
        if (errEl) errEl.textContent = 'Enter both a base URL and a model name when supplying an API key.';
        return;
      }
      if (baseUrl) {
        try { new URL(baseUrl); } catch (e) {
          if (errEl) errEl.textContent = 'That base URL is not a valid URL.';
          return;
        }
      }
      state.ai = { ...state.ai, provider: providerVal, baseUrl, model, apiKey, connected: false, lastError: '' };
      saveSettings();
      closeSettings();
      toast('AI settings saved');
      if (state.route === 'copilot') {
        if (!state.chat.length) render(false);
        else { updateCopilotStatus(); updateChatContextPanel(); updateSendButton(); }
      }
    });
    const focusTarget = $('#ai-provider');
    if (focusTarget) setTimeout(() => { try { focusTarget.focus(); } catch (e) { /* noop */ } }, 40);
  }
  function closeSettings() {
    state.aiSettingsOpen = false;
    modalRoot.innerHTML = '';
  }

  /* ------------------------------------------------------------------ */
  /* Init + global events                                                */
  /* ------------------------------------------------------------------ */
  async function checkServer() {
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      state.ai.serverReachable = true;
      const hadServerKey = state.ai.hasServerKey;
      state.ai.hasServerKey = !!data.serverKey;
      if (state.route === 'copilot' && (hadServerKey !== state.ai.hasServerKey)) {
        updateCopilotStatus();
        updateChatContextPanel();
      }
    } catch (e) { /* opened directly from file:// or no server */ }
  }
  function onHashChange() {
    const next = parseHash();
    if (next === state.route) return;
    if (state.route === 'copilot' && state.chatStreaming && state.chatAbort) {
      try { state.chatAbort.abort(); } catch (e) { /* noop */ }
    }
    state.route = next;
    closeSidebar();
    render(true);
  }
  function resetChat() {
    state.chatRun = (state.chatRun || 0) + 1;
    if (state.chatAbort) { try { state.chatAbort.abort(); } catch (e) { /* noop */ } state.chatAbort = null; }
    state.chatStreaming = false;
    state.chat = [];
    state.chatPending = null;
    render(false);
  }
  function init() {
    renderSidebar();
    renderTopbar();
    window.addEventListener('hashchange', onHashChange);
    if (backdropEl) backdropEl.addEventListener('click', closeSidebar);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (state.aiSettingsOpen) closeSettings();
        else closeSidebar();
      }
    });
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-settings]');
      if (trigger) { e.preventDefault(); openSettings(); }
    });
    state.route = parseHash();
    if (location.hash && !VALID_ROUTES.includes(location.hash.replace(/^#\/?/, '').split('?')[0].trim())) {
      try { history.replaceState(null, '', '#/dashboard'); } catch (e) { location.hash = '#/dashboard'; }
    }
    render(true);
    checkServer();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
