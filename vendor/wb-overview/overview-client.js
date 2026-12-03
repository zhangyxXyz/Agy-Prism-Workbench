// Ch32 Enhanced Right Overview Panel: 4-Card Native Shortcuts + Workspace/Context/Subagents/Capabilities (<= 800 lines, 0 innerHTML)
(function (root, factory) {
  try {
    const prev = (typeof window !== 'undefined' && window.__agPrismWbOverview) || (root && root.__agPrismWbOverview);
    if (prev && typeof prev.destroy === 'function') prev.destroy();
  } catch {}
  const api = factory(root);
  if (root) root.__agPrismWbOverview = api;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismWbOverview = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const STYLE_ID = 'ag-prism-wb-overview-css';
  const HOST_ID = 'ag-prism-wb-overview-cards';
  const MODAL_ID = 'ag-prism-wb-agents-modal';
  const WB_BINDING = '__agPrismWbCall';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const SC = '[data-testid="overview-panel"][data-ag-ov-enhanced="1"] [data-ag-ov-shortcuts="1"]';
  const LT = 'html[data-ag-cs-theme="light"]';
  const FG = 'var(--foreground,#F2F2F5)';
  const MF = 'var(--muted-foreground,#94A3B8)';
  const BR = 'button[data-testid^="overview-panel-row-"]';
  const CSS_TEXT = [
    'html[data-ag-cs-style] :is([data-testid="overview-panel-host-gutter"],[data-testid="overview-panel-host-gutter"] > div,[data-testid="overview-panel-host-gutter"] > div > div,[data-ag-cs-overview-shell="1"],.animate-overview-panel,[data-testid="overview-panel"][data-ag-ov-enhanced="1"]):not(#_){background:transparent!important;background-color:transparent!important;background-image:none!important;border:0!important;border-left:0!important;border-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}',
    'html[data-ag-cs-style] :is([data-ag-cs-overview-shell="1"],.animate-overview-panel,[data-testid="overview-panel-host-gutter"]):not(#_)::before,html[data-ag-cs-style] :is([data-ag-cs-overview-shell="1"],.animate-overview-panel,[data-testid="overview-panel-host-gutter"]):not(#_)::after{content:none!important;display:none!important;opacity:0!important;}',
    `${SC}{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;padding:4px 8px 6px!important;}`,
    `${SC} > ${BR}{position:relative!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;height:48px!important;min-height:48px!important;width:100%!important;padding:5px 4px!important;padding-inline:4px!important;margin:0!important;border-radius:10px!important;border:1px solid color-mix(in srgb,var(--foreground,#EEF2FF) 9%,transparent)!important;background:color-mix(in srgb,var(--card,#14161D) 82%,transparent)!important;font-size:11px!important;overflow:hidden!important;text-align:center!important;transition:border-color .15s ease,background .15s ease!important;}`,
    `${LT} ${SC} > ${BR}{background:color-mix(in srgb,var(--card,#FFFFFF) 90%,transparent)!important;border-color:color-mix(in srgb,var(--foreground,#0F172A) 10%,transparent)!important;}`,
    `${SC} > ${BR}:hover{border-color:var(--primary,#4285F4)!important;}`,
    `${SC} > ${BR} > svg{width:15px!important;height:15px!important;opacity:.78!important;margin:0!important;flex-shrink:0!important;}`,
    `${SC} > ${BR} > :is(span.agy-hover-label,span.ag-ov-tile-lbl){flex:0 0 auto!important;font-size:11px!important;line-height:1.15!important;font-weight:500!important;opacity:.9!important;max-width:100%!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}`,
    `${SC} [data-testid="overview-panel-row-plugins"] > div.ml-auto,${SC} [data-testid="overview-panel-row-plugins"] > svg:last-of-type:not(:first-of-type){display:none!important;}`,
    `${SC} > button[data-testid="overview-panel-row-review"][data-ag-has-diff="1"] > svg{display:none!important;}`,
    `${SC} [data-testid="overview-panel-row-review-detail"]{position:static!important;order:-1!important;flex:0 0 auto!important;height:auto!important;min-height:15px!important;max-width:100%!important;min-width:0!important;padding:0!important;margin:0!important;gap:2px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;font-size:10px!important;font-weight:600!important;line-height:1.05!important;font-variant-numeric:tabular-nums!important;overflow:hidden!important;}`,
    `${SC} [data-testid="overview-panel-row-review-diff-stats"]{padding:0!important;margin:0!important;gap:3px!important;max-width:100%!important;font-size:10px!important;line-height:1.05!important;}`,
    `${SC} > button[data-testid="overview-panel-row-review"][data-ag-diff-compact="1"] [data-testid="overview-panel-row-review-diff-stats"]{font-size:9px!important;gap:2px!important;letter-spacing:-0.03em!important;}`,
    `${SC} > button[data-testid="overview-panel-row-review"][data-ag-diff-compact="2"] [data-testid="overview-panel-row-review-diff-stats"]{flex-direction:column!important;gap:0!important;font-size:8.5px!important;line-height:1!important;}`,
    `#${HOST_ID}{display:flex;flex-direction:column;gap:8px;padding:4px 8px 8px;font-size:12px;flex-shrink:0;}`,
    '.ag-ov-card{border-radius:12px;border:1px solid color-mix(in srgb,var(--foreground,#EEF2FF) 9%,transparent);background:color-mix(in srgb,var(--card,#14161D) 88%,transparent);padding:10px 11px;display:flex;flex-direction:column;gap:8px;}',
    `${LT} .ag-ov-card{background:color-mix(in srgb,var(--card,#FFFFFF) 90%,transparent);border-color:color-mix(in srgb,var(--foreground,#0F172A) 10%,transparent);}`,
    '.ag-ov-head{display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;user-select:none;min-height:20px;}',
    `.ag-ov-title{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;line-height:1.2;color:${FG};}`,
    `.ag-ov-chev{width:12px;height:12px;flex-shrink:0;color:${MF};transition:transform .16s ease;display:block;}.ag-ov-chev[data-open="1"]{transform:rotate(90deg);}`,
    `.ag-ov-sub{font-size:11px;color:${MF};font-variant-numeric:tabular-nums;}`,
    `.ag-ov-link{border:0;background:transparent;color:${MF};font-size:11px;cursor:pointer;padding:0;transition:color .14s ease;}.ag-ov-link:hover{color:${FG};}`,
    `.ag-ov-row{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:${FG};}`,
    `.ag-ov-muted{color:${MF};font-size:11px;}.ag-ov-path{font-size:10.5px;color:${MF};word-break:break-all;margin-top:-4px;opacity:.85;}`,
    '.ag-ov-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:7px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);font-size:11px;font-variant-numeric:tabular-nums;}',
    `${LT} .ag-ov-pill{border-color:rgba(15,23,42,.1);background:rgba(15,23,42,.04);}`,
    '.ag-ov-add{color:#22C55E;font-weight:600;}.ag-ov-del{color:#EF4444;font-weight:600;}',
    '.ag-ov-subbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03);}',
    `${LT} .ag-ov-subbar{border-color:rgba(15,23,42,.08);background:rgba(15,23,42,.03);}`,
    `.ag-ov-btn{height:24px;padding:0 9px;border-radius:6px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:${FG};font-size:11px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;gap:4px;}`,
    `${LT} .ag-ov-btn{border-color:rgba(15,23,42,.14);background:#F8FAFC;color:#0F172A;}.ag-ov-btn:hover{border-color:#4285F4;}`,
    '.ag-ov-bar3{display:flex;height:5px;border-radius:999px;overflow:hidden;background:rgba(148,163,184,.18);}',
    '.ag-ov-seg-cache{background:#4285F4;transition:width .25s ease;}.ag-ov-seg-new{background:#F59E0B;transition:width .25s ease;}',
    '.ag-ov-dot{display:inline-block;width:7px;height:7px;border-radius:2px;margin-right:6px;flex-shrink:0;}',
    `.ag-ov-hr{height:1px;background:rgba(255,255,255,.07);margin:1px 0;}${LT} .ag-ov-hr{background:rgba(15,23,42,.07);}`,
    '.ag-ov-blue{color:#60A5FA;font-weight:600;}.ag-ov-sub-name{display:inline-flex;align-items:center;gap:6px;min-width:0;}',
    '.ag-ov-sub-txt{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    `.ag-ov-sub-ok{width:13.5px;height:13.5px;flex-shrink:0;color:#34D399;display:block;}${LT} .ag-ov-sub-ok{color:#16A34A;}`,
    `.ag-ov-sub-err{width:13.5px;height:13.5px;flex-shrink:0;color:#F87171;display:block;}${LT} .ag-ov-sub-err{color:#DC2626;}`,
    `.ag-ov-sub-cancel{width:13.5px;height:13.5px;flex-shrink:0;color:#9CA3AF;display:block;opacity:.85;}${LT} .ag-ov-sub-cancel{color:#6B7280;}`,
    '@keyframes agOvDot4{0%,100%{opacity:.26}25%{opacity:1}55%{opacity:.52}}',
    `.ag-ov-sub-spin{display:inline-grid;grid-template-columns:repeat(2,3px);grid-template-rows:repeat(2,3px);gap:1.8px;flex-shrink:0;color:#60A5FA;width:13.5px;justify-content:center;align-content:center;}${LT} .ag-ov-sub-spin{color:#2F75C3;}`,
    '.ag-ov-sub-spin i{display:block;width:3px;height:3px;border-radius:999px;background:currentColor;animation:agOvDot4 1.15s ease-in-out infinite;}',
    '.ag-ov-sub-spin i:nth-child(1){animation-delay:0s;}.ag-ov-sub-spin i:nth-child(2){animation-delay:.28s;}.ag-ov-sub-spin i:nth-child(4){animation-delay:.56s;}.ag-ov-sub-spin i:nth-child(3){animation-delay:.84s;}',
    'html[data-ag-cs-style][data-ag-cs-motion="off"] .ag-ov-sub-spin i{animation:none!important;}',
    'html[data-ag-cs-style][data-ag-cs-blur-p="1"] .ag-ov-sub-spin i,html[data-ag-cs-style] [data-ag-offscreen="1"] .ag-ov-sub-spin i{animation-play-state:paused!important;}',
    '@media (prefers-reduced-motion:reduce){html[data-ag-cs-style]:not([data-ag-cs-ignore-rm="1"]) .ag-ov-sub-spin i{animation:none!important;}}',
    `.ag-ov-count{min-width:18px;height:18px;padding:0 5px;border-radius:6px;background:rgba(255,255,255,.08);color:${MF};font-size:10.5px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;}`,
    `.ag-ov-chips{display:flex;flex-wrap:wrap;gap:4px;}.ag-ov-chip{font-size:10.5px;padding:2px 6px;border-radius:5px;border:1px solid rgba(148,163,184,.2);color:${MF};}`,
    `#${MODAL_ID}{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9998;display:flex;align-items:center;justify-content:center;}`,
    `.ag-ov-modal-box{width:540px;max-width:90vw;padding:14px;border-radius:12px;border:1px solid rgba(148,163,184,.28);background:var(--card,#14161D);color:${FG};display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 50px rgba(0,0,0,.5);}${LT} .ag-ov-modal-box{background:#FFFFFF;color:#0F172A;}`,
    `.ag-ov-modal-ta{width:100%;min-height:260px;padding:8px;border-radius:8px;border:1px solid rgba(148,163,184,.28);background:rgba(0,0,0,.22);color:${FG};font-family:var(--font-mono,monospace);font-size:12px;resize:vertical;outline:0;}${LT} .ag-ov-modal-ta{background:#F8FAFC;color:#0F172A;}`,
  ].join('\n');

  let activeCfg = null;
  let destroyed = false;
  let mo = null;
  let busUnsub = null;
  let timerId = null;
  let renderTimer = null;
  let isMutating = false;
  let lastSnapshot = null;
  let lastWsDir = '';
  let lastRemoteSig = '';
  let pollDelayMs = 15000;
  let lastOverviewSig = '';
  let cachedReduxStore = null;
  let lastStoreScanAt = 0;
  let visBound = false;
  let rpcSeq = 0;
  const pending = new Map();
  const COLLAPSE_STORE_KEY = 'ag_prism_wb_ov_collapse_v1';
  const NATIVE_COLLAPSE_KEY = 'ag_prism_wb_ov_native_v1';
  const collapsed = (() => {
    const def = { ws: false, ctx: false, sub: false, cap: true };
    try {
      const raw = localStorage.getItem(COLLAPSE_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          for (const k of ['ws', 'ctx', 'sub', 'cap']) {
            if (typeof parsed[k] === 'boolean') def[k] = parsed[k];
          }
        }
      }
    } catch {}
    return def;
  })();

  function saveCollapseState() {
    try { localStorage.setItem(COLLAPSE_STORE_KEY, JSON.stringify(collapsed)); } catch {}
  }

  function readNativeCollapseMap() {
    try {
      const raw = localStorage.getItem(NATIVE_COLLAPSE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch { return {}; }
  }

  function saveNativeCollapseMap(map) {
    try { localStorage.setItem(NATIVE_COLLAPSE_KEY, JSON.stringify(map)); } catch {}
  }

  function bindNativeSectionMemory(panel) {
    if (!panel) return;
    const saved = readNativeCollapseMap();
    const btns = panel.querySelectorAll('button[aria-expanded]');
    for (let i = 0; i < btns.length; i++) {
      const btn = btns[i];
      if (btn.closest(`#${HOST_ID}`)) continue;
      const tid = btn.getAttribute('data-testid') || '';
      if (tid.startsWith('overview-panel-row-')) continue;
      const rawTxt = (btn.textContent || '').replace(/\d+/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
      if (!rawTxt) continue;
      const key = tid || rawTxt;
      if (!btn.__agOvMemBound) {
        btn.__agOvMemBound = true;
        if (Object.prototype.hasOwnProperty.call(saved, key)) {
          const wantOpen = Boolean(saved[key]);
          const isOpen = btn.getAttribute('aria-expanded') === 'true';
          if (wantOpen !== isOpen) {
            setTimeout(() => { try { btn.click(); } catch {} }, 40);
          }
        }
        btn.addEventListener('click', () => {
          setTimeout(() => {
            const cur = readNativeCollapseMap();
            cur[key] = btn.getAttribute('aria-expanded') === 'true';
            saveNativeCollapseMap(cur);
          }, 30);
        });
      }
    }
  }

  const isOn = (cfg) => !cfg || (cfg.wbOverviewPanel !== 'off' && cfg.wbOverviewPanel !== false);
  const getDoc = () => (typeof document !== 'undefined' ? document : null);
  const isZhDoc = (doc) => {
    try {
      const lang = doc?.documentElement?.getAttribute('data-ag-cs-lang') || doc?.documentElement?.lang || navigator.language || '';
      return /^zh/i.test(String(lang));
    } catch { return true; }
  };
  const mk = (doc, tag, cls, txt) => {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (txt !== undefined && txt !== null) el.textContent = String(txt);
    return el;
  };
  const fmtK = (n) => {
    const v = Number(n) || 0;
    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
    if (v >= 10000) return `${Math.round(v / 1000)}k`;
    if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
    return String(Math.round(v));
  };

  function makeTitleWithChevron(doc, label, isOpen) {
    const title = mk(doc, 'span', 'ag-ov-title');
    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 12 12');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('class', 'ag-ov-chev');
    svg.setAttribute('data-open', isOpen ? '1' : '0');
    const path = doc.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M4.25 2.75 7.75 6 4.25 9.25');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.45');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
    title.appendChild(svg);
    title.appendChild(doc.createTextNode(label));
    return title;
  }

  function ensureStyle(doc) {
    if (!doc || !doc.head) return;
    let st = doc.getElementById(STYLE_ID);
    if (!st) {
      st = doc.createElement('style');
      st.id = STYLE_ID;
      st.setAttribute('data-ag-prism-owned', '1');
      st.textContent = CSS_TEXT;
      doc.head.appendChild(st);
    } else if (st.textContent !== CSS_TEXT) {
      st.textContent = CSS_TEXT;
    }
  }

  function receiveRpcResponse(res) {
    if (!res || typeof res !== 'object') return;
    const cb = pending.get(String(res.id || ''));
    if (!cb) return;
    pending.delete(String(res.id || ''));
    try { cb(res); } catch {}
  }

  function callRpc(action, params) {
    return new Promise((resolve) => {
      const fn = (typeof window !== 'undefined' && window[WB_BINDING]) || G[WB_BINDING];
      if (typeof fn !== 'function') { resolve({ ok: false }); return; }
      const id = `ov_${Date.now()}_${++rpcSeq}`;
      const timer = setTimeout(() => { pending.delete(id); resolve({ ok: false }); }, 5000);
      pending.set(id, (res) => { clearTimeout(timer); resolve(res); });
      try { fn(JSON.stringify({ id, action, params: params || {} })); }
      catch { clearTimeout(timer); pending.delete(id); resolve({ ok: false }); }
    });
  }

  function decodeFileUriToPath(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    let s = raw.trim();
    if (s.startsWith('file:///')) {
      s = decodeURIComponent(s.slice(7));
      if (/^\/[A-Za-z]:\//.test(s)) s = s.slice(1);
    }
    return s;
  }

  function resolveActiveWorkspaceDir() {
    try {
      let store = cachedReduxStore;
      const now = Date.now();
      if (!store && now - lastStoreScanAt > 30000) {
        lastStoreScanAt = now;
        const rootEl = document.getElementById('root');
        const fk = rootEl && Object.keys(rootEl).find((k) => k.startsWith('__reactContainer') || k.startsWith('__reactFiber'));
        const seen = new Set();
        const walk = (node, depth) => {
          if (!node || typeof node !== 'object' || depth > 28 || store || seen.has(node)) return;
          seen.add(node);
          const p = node.memoizedProps;
          if (p && p.store && typeof p.store.getState === 'function') { store = p.store; return; }
          const mv = p && p.value;
          if (mv && mv.store && typeof mv.store.getState === 'function') { store = mv.store; return; }
          if (node.child) walk(node.child, depth + 1);
          if (node.sibling && depth < 10) walk(node.sibling, depth + 1);
        };
        if (fk) walk(rootEl[fk], 0);
        if (store) cachedReduxStore = store;
      }
      if (store) {
        const st = store.getState();
        const cidMatch = /\/c\/([0-9a-f-]+)/i.exec(location.pathname || '');
        const cid = cidMatch ? cidMatch[1] : '';
        const sum = cid && st?.trajectorySummaries?.summaries?.[cid];
        const wsList = []
          .concat(sum?.workspaces || [])
          .concat(sum?.trajectoryMetadata?.workspaces || []);
        for (const w of wsList) {
          const uri = typeof w === 'string' ? w : (w?.workspaceFolderAbsoluteUri || w?.uri || '');
          const p = decodeFileUriToPath(uri);
          if (p) return p;
        }
        const pid = new URLSearchParams(location.search || '').get('project') || sum?.projectId || '';
        const projects = st?.sidebarProjects?.projects || [];
        let matched = projects.find((x) => x && (x.id === pid || x.projectId === pid));
        if (!matched && typeof document.title === 'string') {
          const parts = document.title.split(' - ').map((s) => s.trim()).filter(Boolean);
          const repoHint = parts.length >= 2 ? parts[parts.length - 2] : '';
          if (repoHint) {
            matched = projects.find((x) => x && (x.name === repoHint || String(x.path || x.uri || '').endsWith(repoHint)));
          }
        }
        if (matched) {
          const rawP = matched.workspaceFolderAbsoluteUri || matched.path || matched.uri || (Array.isArray(matched.workspaces) && matched.workspaces[0]?.uri) || '';
          const p = decodeFileUriToPath(rawP);
          if (p) return p;
        }
      }
    } catch {}
    try {
      const tab = new URLSearchParams(location.search || '').get('tab') || '';
      const m = /file__file:\/\/\/([^&]+)/i.exec(tab);
      if (m) {
        const fp = decodeFileUriToPath(`file:///${decodeURIComponent(m[1])}`);
        if (fp) return fp.replace(/[\\/][^\\/]+$/, '');
      }
    } catch {}
    return '';
  }

  function isOverviewVisible(doc) {
    if (!doc || doc.hidden || doc.documentElement?.getAttribute?.('data-ag-cs-win-blur') === '1') return false;
    const toggle = doc.querySelector('button[data-testid="toggle-overview-panel"]');
    if (toggle && toggle.getAttribute('aria-pressed') === 'false') return false;
    const panel = doc.querySelector('[data-testid="overview-panel"]');
    return Boolean(panel && (panel.offsetWidth === undefined || panel.offsetWidth > 0));
  }

  function requestSnapshot(force = false) {
    const wsDir = resolveActiveWorkspaceDir();
    lastWsDir = wsDir || lastWsDir;
    callRpc('overview-snapshot', { workspaceDir: lastWsDir, lastSig: force ? '' : lastRemoteSig, force: Boolean(force) }).then((res) => {
      if (!res || !res.ok) return;
      if (res.unchanged) {
        pollDelayMs = Math.min(60000, pollDelayMs * 2);
        return;
      }
      pollDelayMs = 15000;
      if (typeof res.sig === 'string') lastRemoteSig = res.sig;
      lastSnapshot = res;
      renderCards();
    });
  }

  function readLiveContextData() {
    const out = {
      hasData: false, used: 0, max: 512000, rem: 512000, usedPct: 0,
      cached: 0, cachedPct: 0, fresh: 0, freshPct: 0, remPct: 100,
      hitRate: 0, totalHitRate: 0, thinkingOut: 0, respOut: 0, rounds: 0, requests: 0,
    };
    try {
      const snap = G.__agPrismTelemetry?.getLatestSnapshot?.() || null;
      const spd = snap && snap.speed;
      if (!spd) return out;
      const ctx = spd.context || {};
      const max = Number(ctx.maxTokens) || 512000;
      const used = Math.max(0, Number(ctx.usedTokens) || 0);
      const rem = Math.max(0, max - used);
      const hitRate = Number(spd.cache?.hitRate) || 0;
      const totalHitRate = Number(spd.taskUsage?.cache?.hitRate ?? hitRate) || 0;
      const cached = Math.round(used * hitRate);
      const fresh = Math.max(0, used - cached);
      out.hasData = used > 0 || (Number(spd.rounds) || 0) > 0;
      out.used = used;
      out.max = max;
      out.rem = rem;
      out.usedPct = Math.round((used / max) * 100);
      out.cached = cached;
      out.cachedPct = Number(((cached / max) * 100).toFixed(1));
      out.fresh = fresh;
      out.freshPct = Number(((fresh / max) * 100).toFixed(1));
      out.remPct = Number(((rem / max) * 100).toFixed(1));
      out.hitRate = Number((hitRate * 100).toFixed(1));
      out.totalHitRate = Number((totalHitRate * 100).toFixed(0));
      out.thinkingOut = Number(spd.counts?.thinkingOutput) || 0;
      out.respOut = Number(spd.counts?.responseOutput) || 0;
      out.rounds = Number(spd.rounds) || 0;
      out.requests = Number(spd.requests) || 0;
    } catch {}
    return out;
  }

  function readNativeSubagents(panel) {
    const items = [];
    try {
      const direct = panel.querySelectorAll('[data-testid="subagent-node"]');
      const rows = direct.length ? direct : panel.querySelectorAll('button, a');
      const seen = new Set();
      for (let i = 0; i < rows.length; i++) {
        const el = rows[i];
        if (el.closest(`#${HOST_ID}`)) continue;
        const tid = el.getAttribute('data-testid') || '';
        if (tid.startsWith('overview-panel-row-')) continue;
        const txt = (el.textContent || '').trim();
        if (!txt || txt.length > 90) continue;
        if (/^(子智能体|子 Agent|后台任务|产物文档|概览)/.test(txt)) continue;
        const isSub = tid === 'subagent-node' || (el.querySelector('svg') && /auditor|researcher|agent|explorer|reviewer|subagent/i.test(txt));
        if (!isSub) continue;
        const name = txt.replace(/\s+/g, ' ');
        if (seen.has(name)) continue;
        seen.add(name);
        const rawSt = `${el.getAttribute('data-status') || ''} ${el.getAttribute('aria-label') || ''} ${el.className || ''}`.toLowerCase();
        const svgCls = String(el.querySelector('svg')?.getAttribute('class') || '').toLowerCase();
        let state = 'done';
        if (el.getAttribute('data-ag-sub-running') === '1' || el.querySelector('[data-testid="status-loading-spinner"], .animate-spin')) state = 'running';
        else if (/fail|error|red|destructive/.test(`${rawSt} ${svgCls}`)) state = 'error';
        else if (/cancel|abort|stop|kill|skip|terminat/.test(`${rawSt} ${svgCls}`)) state = 'cancelled';
        items.push({ name, state });
      }
    } catch {}
    return items.slice(0, 6);
  }

  function makeCircleStatusSvg(doc, cls, pathD) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    for (const [k, v] of [['viewBox', '0 0 16 16'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.6'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'], ['class', cls]]) svg.setAttribute(k, v);
    const c = doc.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', '8'); c.setAttribute('cy', '8'); c.setAttribute('r', '6');
    const p = doc.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', pathD);
    svg.appendChild(c); svg.appendChild(p);
    return svg;
  }

  function openAgentsEditor(doc, scope) {
    try { doc.getElementById(MODAL_ID)?.remove(); } catch {}
    const overlay = mk(doc, 'div');
    overlay.id = MODAL_ID;
    overlay.setAttribute('data-ag-prism-owned', '1');
    const box = mk(doc, 'div', 'ag-ov-modal-box');
    const hdr = mk(doc, 'div', 'ag-ov-row');
    hdr.appendChild(mk(doc, 'strong', '', scope === 'workspace' ? 'AGENTS.md (\u5de5\u4f5c\u533a)' : 'AGENTS.md (\u5168\u5c40)'));
    const closeBtn = mk(doc, 'button', 'ag-ov-btn', '\u00d7');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => overlay.remove());
    hdr.appendChild(closeBtn);
    const ta = mk(doc, 'textarea', 'ag-ov-modal-ta');
    const foot = mk(doc, 'div', 'ag-ov-row');
    const stEl = mk(doc, 'span', 'ag-ov-muted', '\u52a0\u8f7d\u4e2d...');
    const saveBtn = mk(doc, 'button', 'ag-ov-btn', '\u4fdd\u5b58');
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', async () => {
      stEl.textContent = '\u4fdd\u5b58\u4e2d...';
      const r = await callRpc('overview-agents-save', { scope, workspaceDir: lastWsDir, content: ta.value });
      stEl.textContent = r?.ok ? '\u5df2\u4fdd\u5b58' : '\u4fdd\u5b58\u5931\u8d25';
    });
    foot.appendChild(stEl);
    foot.appendChild(saveBtn);
    box.appendChild(hdr);
    box.appendChild(ta);
    box.appendChild(foot);
    overlay.appendChild(box);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    doc.body.appendChild(overlay);
    callRpc('overview-agents-read', { scope, workspaceDir: lastWsDir }).then((r) => {
      if (r && r.ok) {
        ta.value = String(r.content || '');
        stEl.textContent = r.path || '';
      } else {
        stEl.textContent = '\u8bfb\u53d6\u5931\u8d25';
      }
    });
  }

  function triggerCompact(doc) {
    const box = doc.querySelector('[data-testid="agent-input-box"] [contenteditable="true"], [id="antigravity.agentSidePanelInputBox"] [contenteditable="true"]');
    if (!box) return;
    box.focus();
    try { if (typeof doc.execCommand === 'function') doc.execCommand('insertText', false, '/compact'); } catch {}
  }

  function localizeShortcutBtn(doc, btn, zhLabel, enLabel, zh) {
    if (!btn) return;
    const desired = zh ? zhLabel : enLabel;
    let lblEl = btn.querySelector(':scope > span.agy-hover-label, :scope > span.ag-ov-tile-lbl');
    if (!lblEl) {
      const spans = btn.querySelectorAll(':scope > span:not([data-testid="overview-panel-row-review-detail"])');
      if (spans.length > 0) lblEl = spans[0];
    }
    if (lblEl) {
      lblEl.classList.add('ag-ov-tile-lbl');
      if (lblEl.getAttribute('data-ag-no-i18n') !== '1') lblEl.setAttribute('data-ag-no-i18n', '1');
      const cur = (lblEl.textContent || '').trim();
      if (!cur || (zh && /^[A-Za-z\s]+$/.test(cur)) || cur === '\u5ba1\u67e5' || cur === '\u6587\u4ef6\u5217\u8868') {
        if (cur !== desired) lblEl.textContent = desired;
      }
    } else {
      const sp = mk(doc, 'span', 'ag-ov-tile-lbl', desired);
      sp.setAttribute('data-ag-prism-owned', '1');
      sp.setAttribute('data-ag-no-i18n', '1');
      btn.appendChild(sp);
    }
  }

  function enhanceNativeShortcuts(doc, panel) {
    const reviewBtn = panel.querySelector('button[data-testid="overview-panel-row-review"]');
    if (!reviewBtn || !reviewBtn.parentElement) return null;
    const container = reviewBtn.parentElement;
    if (container.getAttribute('data-ag-ov-shortcuts') !== '1') {
      container.setAttribute('data-ag-ov-shortcuts', '1');
    }
    const detail = reviewBtn.querySelector('[data-testid="overview-panel-row-review-detail"]');
    const detTxt = detail && detail.textContent ? detail.textContent.replace(/\s+/g, '') : '';
    const hasDiff = detTxt.length > 0;
    reviewBtn.setAttribute('data-ag-has-diff', hasDiff ? '1' : '0');
    const compactLvl = detTxt.length >= 11 ? '2' : detTxt.length >= 8 ? '1' : '';
    if (compactLvl) reviewBtn.setAttribute('data-ag-diff-compact', compactLvl);
    else reviewBtn.removeAttribute('data-ag-diff-compact');

    const zh = isZhDoc(doc);
    localizeShortcutBtn(doc, reviewBtn, '\u5ba1\u9605', 'Review', zh);
    localizeShortcutBtn(doc, container.querySelector('button[data-testid="overview-panel-row-files"]'), '\u6587\u4ef6', 'Files', zh);
    localizeShortcutBtn(doc, container.querySelector('button[data-testid="overview-panel-row-terminal"]'), '\u7ec8\u7aef', 'Terminal', zh);
    localizeShortcutBtn(doc, container.querySelector('button[data-testid="overview-panel-row-plugins"]'), '\u6269\u5c55\u63d2\u4ef6', 'Plugins', zh);
    return container;
  }

  function renderCards() {
    renderTimer = null;
    if (destroyed || isMutating) return;
    const doc = getDoc();
    if (!doc) return;
    const panel = doc.querySelector('[data-testid="overview-panel"]');
    if (!panel) return;
    isMutating = true;
    try {
      const staleHost = doc.getElementById(HOST_ID);
      if (staleHost && staleHost.style.display === 'none') staleHost.style.removeProperty('display');
      panel.setAttribute('data-ag-ov-enhanced', '1');
      const shortcutsWrap = enhanceNativeShortcuts(doc, panel);
      renderCardsInner(doc, panel, shortcutsWrap);
      bindNativeSectionMemory(panel);
    } finally {
      isMutating = false;
    }
  }

  function scheduleRender() {
    if (destroyed || isMutating || renderTimer) return;
    renderTimer = setTimeout(renderCards, 300);
  }

  function renderCardsInner(doc, panel, shortcutsWrap) {
    const snap = lastSnapshot;
    const git = snap?.git || {};
    const inv = snap?.inventory || { mcpServers: [], skills: [], agents: [], rules: [] };
    const ctx = readLiveContextData();
    const subs = readNativeSubagents(panel);
    const sig = [
      collapsed.ws ? 1 : 0, collapsed.ctx ? 1 : 0, collapsed.sub ? 1 : 0, collapsed.cap ? 1 : 0,
      snap?.platform || '', lastWsDir,
      git.available ? `${git.dir}|${git.name}|${git.branch}|${git.added}|${git.deleted}` : '',
      snap?.agentsMd ? `${snap.agentsMd.hasProject ? 1 : 0}:${snap.agentsMd.count || 0}` : '',
      `${ctx.used}:${ctx.max}:${ctx.cached}:${ctx.fresh}:${ctx.hitRate}:${ctx.totalHitRate}:${ctx.thinkingOut}:${ctx.respOut}:${ctx.rounds}:${ctx.requests}`,
      subs.map((s) => `${s.name}:${s.state}`).join(','),
      `${inv.mcpServers.length}:${inv.skills.length}:${inv.agents.length}`,
      collapsed.cap ? '' : `${inv.mcpServers.join(',')}|${inv.skills.join(',')}|${inv.agents.join(',')}`,
    ].join('\x1f');

    let host = doc.getElementById(HOST_ID);
    if (!host) {
      host = mk(doc, 'div');
      host.id = HOST_ID;
      host.setAttribute('data-ag-prism-owned', '1');
      host.setAttribute('data-ag-no-i18n', '1');
      if (shortcutsWrap && shortcutsWrap.parentElement) {
        shortcutsWrap.insertAdjacentElement('afterend', host);
      } else {
        panel.insertBefore(host, panel.firstChild);
      }
      lastOverviewSig = '';
    } else if (shortcutsWrap && host.previousElementSibling !== shortcutsWrap && shortcutsWrap.parentElement) {
      shortcutsWrap.insertAdjacentElement('afterend', host);
    }
    if (lastOverviewSig === sig && host.childElementCount > 0) return;
    lastOverviewSig = sig;
    host.replaceChildren();

    // 1. Workspace Card (工作环境)
    const wsCard = mk(doc, 'div', 'ag-ov-card');
    const wsHead = mk(doc, 'div', 'ag-ov-head');
    wsHead.appendChild(makeTitleWithChevron(doc, '\u5de5\u4f5c\u73af\u5883', !collapsed.ws));
    const openBtn = mk(doc, 'button', 'ag-ov-link', snap?.platform === 'darwin' ? 'Finder \u2197' : '\u8d44\u6e90\u7ba1\u7406\u5668 \u2197');
    openBtn.type = 'button';
    openBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (git.dir || lastWsDir) callRpc('overview-open-dir', { dir: git.dir || lastWsDir });
    });
    wsHead.appendChild(openBtn);
    wsHead.addEventListener('click', () => { collapsed.ws = !collapsed.ws; saveCollapseState(); renderCards(); });
    wsCard.appendChild(wsHead);

    if (!collapsed.ws) {
      const r1 = mk(doc, 'div', 'ag-ov-row');
      r1.appendChild(mk(doc, 'span', '', '\ud83d\udda5 \u672c\u673a\u5de5\u4f5c\u533a'));
      if (git.available) {
        const pill = mk(doc, 'span', 'ag-ov-pill');
        pill.appendChild(mk(doc, 'span', '', `${git.branch || 'HEAD'} \u00b7`));
        pill.appendChild(mk(doc, 'span', 'ag-ov-add', `+${git.added || 0}`));
        pill.appendChild(mk(doc, 'span', 'ag-ov-del', `-${git.deleted || 0}`));
        r1.appendChild(pill);
      }
      wsCard.appendChild(r1);

      const repoName = git.name || (lastWsDir ? lastWsDir.split(/[\\/]/).pop() : 'Antigravity');
      wsCard.appendChild(mk(doc, 'div', 'ag-ov-row', `\ud83d\udcc1 ${repoName}`));
      if (git.dir || lastWsDir) {
        wsCard.appendChild(mk(doc, 'div', 'ag-ov-path', (git.dir || lastWsDir).replace(/\\/g, '/')));
      }

      const agBar = mk(doc, 'div', 'ag-ov-subbar');
      const agCount = snap?.agentsMd?.count || 1;
      const scope = snap?.agentsMd?.hasProject ? 'workspace' : 'global';
      agBar.appendChild(mk(doc, 'span', 'ag-ov-muted', `\ud83d\udcc4 AGENTS.md ${scope === 'workspace' ? '\u9879\u76ee' : '\u5168\u5c40'} \u00b7 ${agCount} \u4efd`));
      const editBtn = mk(doc, 'button', 'ag-ov-btn', '\u7f16\u8f91');
      editBtn.type = 'button';
      editBtn.addEventListener('click', (e) => { e.stopPropagation(); openAgentsEditor(doc, scope); });
      agBar.appendChild(editBtn);
      wsCard.appendChild(agBar);
    }
    host.appendChild(wsCard);

    // 2. Context Card (上下文)
    const ctxCard = mk(doc, 'div', 'ag-ov-card');
    const ctxHead = mk(doc, 'div', 'ag-ov-head');
    ctxHead.appendChild(makeTitleWithChevron(doc, '\u4e0a\u4e0b\u6587', !collapsed.ctx));
    ctxHead.appendChild(mk(doc, 'span', 'ag-ov-sub', `${ctx.usedPct}% \u5df2\u7528  ${fmtK(ctx.used)} / ${fmtK(ctx.max)}`));
    ctxHead.addEventListener('click', () => { collapsed.ctx = !collapsed.ctx; saveCollapseState(); renderCards(); });
    ctxCard.appendChild(ctxHead);

    if (!collapsed.ctx) {
      const bar3 = mk(doc, 'div', 'ag-ov-bar3');
      const segC = mk(doc, 'div', 'ag-ov-seg-cache');
      segC.style.width = `${ctx.cachedPct}%`;
      const segN = mk(doc, 'div', 'ag-ov-seg-new');
      segN.style.width = `${ctx.freshPct}%`;
      bar3.appendChild(segC);
      bar3.appendChild(segN);
      ctxCard.appendChild(bar3);

      const legRows = [
        ['#4285F4', '\u7f13\u5b58\u4e0a\u4e0b\u6587', fmtK(ctx.cached), `${ctx.cachedPct}%`],
        ['#F59E0B', '\u65b0\u589e\u4e0a\u4e0b\u6587', fmtK(ctx.fresh), `${ctx.freshPct}%`],
        ['rgba(148,163,184,.45)', '\u5269\u4f59\u7a7a\u95f4', fmtK(ctx.rem), `${ctx.remPct}%`],
      ];
      for (const [color, lbl, val, pct] of legRows) {
        const r = mk(doc, 'div', 'ag-ov-row');
        const l = mk(doc, 'span');
        const dot = mk(doc, 'span', 'ag-ov-dot');
        dot.style.background = color;
        l.appendChild(dot);
        l.appendChild(doc.createTextNode(lbl));
        const rVal = mk(doc, 'span', 'ag-ov-sub');
        rVal.appendChild(mk(doc, 'strong', '', `${val}  `));
        rVal.appendChild(doc.createTextNode(pct));
        r.appendChild(l);
        r.appendChild(rVal);
        ctxCard.appendChild(r);
      }

      ctxCard.appendChild(mk(doc, 'div', 'ag-ov-hr'));
      const hitRow = mk(doc, 'div', 'ag-ov-row');
      hitRow.appendChild(mk(doc, 'span', 'ag-ov-muted', '\u7f13\u5b58\u547d\u4e2d\u7387'));
      const hitRight = mk(doc, 'span', 'ag-ov-sub');
      hitRight.appendChild(mk(doc, 'span', 'ag-ov-blue', `${ctx.hitRate}%`));
      hitRight.appendChild(doc.createTextNode(` \u00b7 \u7d2f\u8ba1 ${ctx.totalHitRate}%`));
      hitRow.appendChild(hitRight);
      ctxCard.appendChild(hitRow);

      const outRow = mk(doc, 'div', 'ag-ov-row');
      outRow.appendChild(mk(doc, 'span', 'ag-ov-muted', '\u7d2f\u8ba1\u8f93\u51fa'));
      outRow.appendChild(mk(doc, 'span', 'ag-ov-sub', `\u601d\u8003 ${fmtK(ctx.thinkingOut)} \u00b7 \u6b63\u6587 ${fmtK(ctx.respOut)}`));
      ctxCard.appendChild(outRow);

      const footRow = mk(doc, 'div', 'ag-ov-row');
      footRow.appendChild(mk(doc, 'span', 'ag-ov-muted', `${ctx.rounds} \u8f6e \u00b7 ${ctx.requests} \u8c03\u7528`));
      const cmpBtn = mk(doc, 'button', 'ag-ov-btn', '\u2702 \u538b\u7f29');
      cmpBtn.type = 'button';
      cmpBtn.addEventListener('click', (e) => { e.stopPropagation(); triggerCompact(doc); });
      footRow.appendChild(cmpBtn);
      ctxCard.appendChild(footRow);
    }
    host.appendChild(ctxCard);

    // 3. Subagents Card (子智能体)
    if (subs.length > 0) {
      const subCard = mk(doc, 'div', 'ag-ov-card');
      const subHead = mk(doc, 'div', 'ag-ov-head');
      subHead.appendChild(makeTitleWithChevron(doc, '\u5b50\u667a\u80fd\u4f53', !collapsed.sub));
      subHead.appendChild(mk(doc, 'span', 'ag-ov-count', String(subs.length)));
      subHead.addEventListener('click', () => { collapsed.sub = !collapsed.sub; saveCollapseState(); renderCards(); });
      subCard.appendChild(subHead);
      if (!collapsed.sub) {
        const stateLbl = { done: '\u5df2\u5b8c\u6210', running: '\u8fd0\u884c\u4e2d', error: '\u62a5\u9519', cancelled: '\u5df2\u53d6\u6d88' };
        for (const s of subs) {
          const sr = mk(doc, 'div', 'ag-ov-row');
          const lead = mk(doc, 'span', 'ag-ov-sub-name');
          if (s.state === 'running') {
            const sp = mk(doc, 'span', 'ag-ov-sub-spin');
            for (let i = 0; i < 4; i++) sp.appendChild(mk(doc, 'i'));
            lead.appendChild(sp);
          } else if (s.state === 'error') {
            lead.appendChild(makeCircleStatusSvg(doc, 'ag-ov-sub-err', 'M5.7 5.7L10.3 10.3M10.3 5.7L5.7 10.3'));
          } else if (s.state === 'cancelled') {
            lead.appendChild(makeCircleStatusSvg(doc, 'ag-ov-sub-cancel', 'M4.5 11.5L11.5 4.5'));
          } else {
            lead.appendChild(makeCircleStatusSvg(doc, 'ag-ov-sub-ok', 'M5.5 8.2L7.2 9.9L10.6 6.3'));
          }
          lead.appendChild(mk(doc, 'span', 'ag-ov-sub-txt', s.name));
          sr.appendChild(lead);
          sr.appendChild(mk(doc, 'span', 'ag-ov-muted', stateLbl[s.state] || '\u5df2\u5b8c\u6210'));
          subCard.appendChild(sr);
        }
      }
      host.appendChild(subCard);
    }

    // 4. Connectors & Capabilities Card (连接器与能力)
    const capCard = mk(doc, 'div', 'ag-ov-card');
    const capHead = mk(doc, 'div', 'ag-ov-head');
    capHead.appendChild(makeTitleWithChevron(doc, '\u8fde\u63a5\u5668\u4e0e\u80fd\u529b', !collapsed.cap));
    capHead.appendChild(mk(doc, 'span', 'ag-ov-muted', `${inv.mcpServers.length} MCP \u00b7 ${inv.skills.length} \u6280\u80fd`));
    capHead.addEventListener('click', () => { collapsed.cap = !collapsed.cap; saveCollapseState(); renderCards(); });
    capCard.appendChild(capHead);
    if (!collapsed.cap) {
      const chips = mk(doc, 'div', 'ag-ov-chips');
      const all = [
        ...inv.mcpServers.map((s) => `MCP: ${s}`),
        ...inv.skills.map((s) => s),
        ...inv.agents.map((s) => `Agent: ${s}`),
      ];
      for (let i = 0; i < Math.min(all.length, 32); i++) chips.appendChild(mk(doc, 'span', 'ag-ov-chip', all[i]));
      if (all.length === 0) chips.appendChild(mk(doc, 'span', 'ag-ov-chip', '\u6682\u65e0\u672c\u5730\u8fde\u63a5\u5668'));
      capCard.appendChild(chips);
    }
    host.appendChild(capCard);
  }

  function schedulePoll(delayMs = pollDelayMs) {
    if (destroyed || timerId) return;
    timerId = setTimeout(() => {
      timerId = null;
      const doc = getDoc();
      if (destroyed || !doc) return;
      if (isOverviewVisible(doc)) {
        renderCards();
        requestSnapshot(false);
      }
      schedulePoll(pollDelayMs);
    }, Math.max(8000, delayMs));
  }

  function onVisibilityChange() {
    const doc = getDoc();
    if (!destroyed && isOverviewVisible(doc)) {
      pollDelayMs = 15000;
      renderCards();
      requestSnapshot(false);
    }
  }

  function isChatStreamOnlyMutations(muts) {
    if (!muts || !muts.length) return false;
    const seen = new WeakMap();
    for (let i = 0; i < muts.length; i++) {
      const t = muts[i].target;
      if (!t || t.nodeType !== 1) return false;
      let hit = seen.get(t);
      if (hit === undefined) {
        hit = Boolean(t.closest?.('[data-testid="conversation-view"], [data-markdown-root]'));
        seen.set(t, hit);
      }
      if (!hit) return false;
    }
    return true;
  }

  function sync(cfg) {
    destroyed = false;
    activeCfg = Object.assign({}, cfg || {});
    if (!isOn(activeCfg)) { destroy(); return false; }
    const doc = getDoc();
    if (!doc) return false;
    ensureStyle(doc);
    renderCards();
    if (isOverviewVisible(doc)) requestSnapshot(false);
    if (!visBound) {
      doc.addEventListener('visibilitychange', onVisibilityChange);
      visBound = true;
    }
    const onMut = (muts) => {
      if (isMutating || doc.hidden || isChatStreamOnlyMutations(muts)) return;
      if (!doc.getElementById(HOST_ID) && doc.querySelector('[data-testid="overview-panel"]')) {
        scheduleRender();
      }
    };
    const bus = G.__agDomBus || G.__agPrismDomBus;
    if (!busUnsub && !mo && bus && typeof bus.subscribe === 'function') {
      busUnsub = bus.subscribe(onMut, { priority: 'low', throttleMs: 250 });
    } else if (!busUnsub && !mo && typeof MutationObserver === 'function' && doc.body) {
      mo = new MutationObserver(onMut);
      mo.observe(doc.body, { childList: true, subtree: true });
    }
    schedulePoll(15000);
    return true;
  }

  function destroy() {
    destroyed = true;
    lastOverviewSig = '';
    lastRemoteSig = '';
    pollDelayMs = 15000;
    cachedReduxStore = null;
    lastStoreScanAt = 0;
    if (renderTimer) { clearTimeout(renderTimer); renderTimer = null; }
    if (timerId) { clearTimeout(timerId); timerId = null; }
    if (busUnsub) { try { busUnsub(); } catch {} busUnsub = null; }
    if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    pending.clear();
    const doc = getDoc();
    if (doc) {
      if (visBound) {
        doc.removeEventListener('visibilitychange', onVisibilityChange);
        visBound = false;
      }
      try { doc.getElementById(STYLE_ID)?.remove(); } catch {}
      try { doc.getElementById(HOST_ID)?.remove(); } catch {}
      try { doc.getElementById(MODAL_ID)?.remove(); } catch {}
      doc.querySelectorAll('.ag-ov-tile-lbl[data-ag-prism-owned="1"]').forEach((n) => n.remove());
      doc.querySelectorAll('[data-ag-ov-enhanced="1"]').forEach((n) => n.removeAttribute('data-ag-ov-enhanced'));
      doc.querySelectorAll('[data-ag-ov-shortcuts="1"]').forEach((n) => n.removeAttribute('data-ag-ov-shortcuts'));
    }
  }

  return {
    sync,
    destroy,
    receiveRpcResponse,
    getStatus: () => ({ status: destroyed ? 'destroyed' : 'active' }),
  };
});
