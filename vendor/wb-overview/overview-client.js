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
  const TIP_ID = 'ag-prism-wb-ov-tip';
  const MENU_ID = 'ag-prism-wb-ov-ctx-menu';
  const WB_BINDING = '__agPrismWbCall';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const OV_CSS_MOD = (
    G.__agPrismWbOverviewCss
    || (typeof window !== 'undefined' && window.__agPrismWbOverviewCss)
    || (typeof require === 'function' ? (() => { try { return require('./overview-css.js'); } catch { return null; } })() : null)
  );
  const CSS_TEXT = OV_CSS_MOD?.CSS_TEXT || '';

  let activeCfg = null;
  let destroyed = false;
  let mo = null;
  let hostMo = null;
  let hostMoEl = null;
  let busUnsub = null;
  let timerId = null;
  let renderTimer = null;
  let isMutating = false;
  let lastSnapshot = null;
  let lastWsDir = '';
  let lastCid = '';
  let lastRouteKey = '';
  let lastRemoteSig = '';
  let pollDelayMs = 15000;
  let lastOverviewSig = '';
  let cachedReduxStore = null;
  let cachedLsClient = null;
  let lastStoreScanAt = 0;
  let liveCaps = { loaded: false, ts: 0, mcps: [], pluginCaps: [], skills: [], agents: [] };
  let hostCapsInFlight = null;
  let mcpRetryTimer = null;
  let mcpRetryCount = 0;
  let visBound = false;
  let navBound = false;
  let navCheckTimer = null;
  let tipTimer = null;
  let tipAnchor = null;
  let ctxMenuEl = null;
  let ctxDismissCleanup = null;
  let lensTarget = null;
  let lensRect = null;
  let lensRaf = 0;
  let lensClientX = -9999;
  let lensClientY = -9999;
  let lensPanelCleanup = null;
  let panelTipCleanup = null;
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
  const capSubOpen = { rules: false, skills: false, agents: false };

  function saveCollapseState() {
    try { localStorage.setItem(COLLAPSE_STORE_KEY, JSON.stringify(collapsed)); } catch {}
  }

  let nativeCollapseMapCache = null;

  function readNativeCollapseMap() {
    if (nativeCollapseMapCache) return nativeCollapseMapCache;
    try {
      const raw = localStorage.getItem(NATIVE_COLLAPSE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      nativeCollapseMapCache = parsed && typeof parsed === 'object' ? parsed : {};
      return nativeCollapseMapCache;
    } catch {
      nativeCollapseMapCache = {};
      return nativeCollapseMapCache;
    }
  }

  function saveNativeCollapseMap(map) {
    nativeCollapseMapCache = map && typeof map === 'object' ? map : {};
    try { localStorage.setItem(NATIVE_COLLAPSE_KEY, JSON.stringify(nativeCollapseMapCache)); } catch {}
  }

  function bindNativeSectionMemory(panel) {
    if (!panel) return;
    const saved = readNativeCollapseMap();
    const btns = panel.querySelectorAll('button[aria-expanded]');
    for (let i = 0; i < btns.length; i++) {
      const btn = btns[i];
      if (btn.closest(`#${HOST_ID}, [data-ag-ov-native-subagents-hidden="1"]`)) continue;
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
    if (!doc || !doc.head) return null;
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
    return st;
  }

  function syncStyleHibernation(doc, forceAwake = false) {
    if (!doc) return;
    const st = ensureStyle(doc);
    if (!st) return;
    let awake = Boolean(forceAwake || ctxMenuEl || doc.getElementById?.(MODAL_ID));
    if (!awake) {
      const panel = doc.querySelector?.('[data-testid="overview-panel"]');
      if (panel) {
        const toggle = doc.querySelector?.('button[data-testid="toggle-overview-panel"]');
        const pressedFalse = toggle && toggle.getAttribute?.('aria-pressed') === 'false';
        awake = !pressedFalse || panel.offsetWidth === undefined || panel.offsetWidth > 0;
      }
    }
    const wantDisabled = !awake;
    if (Boolean(st.disabled) !== wantDisabled) st.disabled = wantDisabled;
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
      const shared = (G.__agPrismWbHostRefs = G.__agPrismWbHostRefs || {});
      if (!cachedReduxStore && shared.store) cachedReduxStore = shared.store;
      if (!cachedLsClient && shared.lsMcpClient) cachedLsClient = shared.lsMcpClient;
      let store = cachedReduxStore;
      let ls = cachedLsClient;
      const now = Date.now();
      const scanCooldown = (!ls ? 4000 : 30000);
      if ((!store || !ls) && now - lastStoreScanAt > scanCooldown) {
        lastStoreScanAt = now;
        const rootEl = document.getElementById('root');
        const fk = rootEl && Object.keys(rootEl).find((k) => k.startsWith('__reactContainer') || k.startsWith('__reactFiber'));
        const seen = new Set();
        let visited = 0;
        const walk = (node, depth) => {
          if (!node || typeof node !== 'object' || depth > 48 || visited > 2500 || (store && ls) || seen.has(node)) return;
          seen.add(node);
          visited += 1;
          const p = node.memoizedProps;
          const mv = p && p.value;
          if (!store) {
            if (p && p.store && typeof p.store.getState === 'function') store = p.store;
            else if (mv && mv.store && typeof mv.store.getState === 'function') store = mv.store;
          }
          if (!ls) {
            for (const rawC of [p?.agentService, mv?.agentService, p?.languageServerClient, p?.lsClient, mv?.languageServerClient, mv?.lsClient, mv]) {
              const c = typeof rawC === 'function' ? (() => { try { return rawC(false) || rawC(); } catch { return null; } })() : rawC;
              if (c && typeof c.getMcpServerStates === 'function') { ls = c; break; }
            }
          }
          if (store && ls) return;
          if (node.child) walk(node.child, depth + 1);
          if (node.sibling && depth < 24) walk(node.sibling, depth + 1);
        };
        if (fk) walk(rootEl[fk], 0);
        if (store) { cachedReduxStore = store; shared.store = store; }
        if (ls) { cachedLsClient = ls; shared.lsMcpClient = ls; }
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

  function normalizeMcpStatus(rawStatus, toolCount) {
    if (typeof rawStatus === 'number' && Number.isFinite(rawStatus)) {
      if (rawStatus === 0 && toolCount > 0) return 2;
      return rawStatus;
    }
    const s = String(rawStatus || '').toUpperCase();
    if (s.includes('CONNECTED') && !s.includes('DISCONNECTED')) return 2;
    if (s.includes('CONNECTING') || s.includes('STARTING') || s.includes('INITIALIZING')) return 1;
    if (s.includes('ERROR') || s.includes('FAIL')) return 3;
    const n = Number(rawStatus);
    if (Number.isFinite(n) && n > 0) return n;
    return toolCount > 0 ? 2 : 0;
  }

  function schedulePendingMcpRetry() {
    if (destroyed || mcpRetryTimer || mcpRetryCount >= 3) return;
    const doc = getDoc();
    if (!doc || !isOverviewVisible(doc)) return;
    mcpRetryCount += 1;
    mcpRetryTimer = setTimeout(() => {
      mcpRetryTimer = null;
      if (!destroyed && isOverviewVisible(getDoc())) refreshHostCapabilities(true);
    }, 2500);
  }

  function refreshHostCapabilities(force = false) {
    if (!cachedLsClient) resolveActiveWorkspaceDir();
    const ls = cachedLsClient;
    if (!ls || hostCapsInFlight) return;
    if (!force && liveCaps.loaded && Date.now() - liveCaps.ts < 15000) return;
    hostCapsInFlight = (async () => {
      try {
        const [mr, pr] = await Promise.all([
          typeof ls.getMcpServerStates === 'function' ? ls.getMcpServerStates({}).catch(() => null) : null,
          typeof ls.getAllPlugins === 'function' ? ls.getAllPlugins({}).catch(() => null) : null,
        ]);
        const rawM = Array.isArray(mr?.states) ? mr.states : Array.isArray(mr?.serverStates) ? mr.serverStates : [];
        const mSeen = new Set();
        const mcps = [];
        for (const s of rawM) {
          const sp = s?.spec;
          const name = String(sp?.serverName || s?.serverName || '').trim();
          if (!name || mSeen.has(name.toLowerCase())) continue;
          mSeen.add(name.toLowerCase());
          const toolCount = Array.isArray(s?.tools) ? s.tools.length : (Number(s?.toolCount) || 0);
          const scopePath = decodeFileUriToPath(String(sp?.configPath || sp?.pluginRoot || sp?.cwd || '')).trim();
          const normScope = scopePath.replace(/\\/g, '/');
          const cScope = sp?.customizationScope;
          const isExplicitWsScope = cScope === 2 || (typeof cScope === 'string' && /WORKSPACE|PROJECT|REPO/i.test(cScope));
          const isGlobalPath = Boolean(normScope && /\/\.gemini\/(?:config|antigravity)(?:\/|$)/i.test(normScope));
          mcps.push({
            name,
            origName: String(sp?.originalServerName || '').trim(),
            isGlobal: sp?.isGlobal === true || isGlobalPath || (!normScope && !isExplicitWsScope),
            disabled: Boolean(sp?.disabled),
            scopePath,
            status: normalizeMcpStatus(s?.status, toolCount),
            toolCount,
          });
        }
        const rawP = Array.isArray(pr?.plugins) ? pr.plugins : Array.isArray(pr?.installedPlugins) ? pr.installedPlugins : [];
        const pluginCaps = [];
        const sSet = new Set();
        const aSet = new Set();
        const extractNames = (arr) =>
          (Array.isArray(arr) ? arr : [])
            .map((x) => String(typeof x === 'string' ? x : (x?.name || x?.id || '')).trim())
            .filter(Boolean);
        for (const p of rawP) {
          if (!p || p.disabled || p.forceDisabled || p.isBuiltin || p.builtin) continue;
          const scopePath = decodeFileUriToPath(String(p.path || p.pluginRoot || '')).trim();
          const normP = scopePath.replace(/\\/g, '/');
          const isGlobal = !normP || /\/\.gemini\/(?:config\/plugins|antigravity\/builtin\/plugins)(?:\/|$)/i.test(normP);
          const skills = extractNames(p.skills);
          const agents = extractNames(p.agents);
          const rules = extractNames(p.rules);
          pluginCaps.push({ isGlobal, scopePath, skills, agents, rules });
          if (isGlobal) {
            for (const n of skills) sSet.add(n);
            for (const n of agents) aSet.add(n);
          }
        }
        liveCaps = {
          loaded: Boolean(mr || pr),
          ts: Date.now(),
          mcps,
          pluginCaps,
          skills: Array.from(sSet).sort((a, b) => a.localeCompare(b)),
          agents: Array.from(aSet).sort((a, b) => a.localeCompare(b)),
        };
        if (!destroyed) renderCards();
      } catch {}
    })().finally(() => { hostCapsInFlight = null; });
  }

  function getActiveCid() {
    try {
      const m = /\/c\/([0-9a-f-]+)/i.exec(location.pathname || '');
      return m ? m[1] : '';
    } catch { return ''; }
  }

  function syncRouteAndWorkspace(triggerFetch = true) {
    const routeKey = `${location?.pathname || ''}|${location?.search || ''}`;
    const cid = getActiveCid();
    const cidChanged = cid !== lastCid;
    const routeChanged = routeKey !== lastRouteKey;
    const wsDir = resolveActiveWorkspaceDir();
    const nextWs = cidChanged ? wsDir : (wsDir || lastWsDir);
    const wsChanged = nextWs !== lastWsDir;
    lastRouteKey = routeKey;
    lastCid = cid;
    if (wsChanged) {
      lastWsDir = nextWs;
      lastRemoteSig = '';
      lastSnapshot = null;
      pollDelayMs = 15000;
    }
    if (triggerFetch && (wsChanged || cidChanged || routeChanged)) {
      const doc = getDoc();
      if (isOverviewVisible(doc)) {
        requestSnapshot(true);
        renderCards();
      }
    }
    return wsChanged || cidChanged;
  }

  function mergeCapabilities(inv, hasProjectAgents = false) {
    if (typeof OV_CSS_MOD?.mergeCapabilities === 'function') {
      return OV_CSS_MOD.mergeCapabilities(liveCaps, inv, lastWsDir || '', hasProjectAgents);
    }
    return { mcps: [], skills: inv?.skills || [], agents: inv?.agents || [], rules: inv?.rules || [], onlineCount: 0, hasLive: false };
  }

  function requestSnapshot(force = false) {
    const cid = getActiveCid();
    const wsDir = resolveActiveWorkspaceDir();
    const cidChanged = cid !== lastCid;
    const nextWs = cidChanged ? wsDir : (wsDir || lastWsDir);
    const wsChanged = nextWs !== lastWsDir;
    lastCid = cid;
    lastWsDir = nextWs;
    if (wsChanged) { lastRemoteSig = ''; lastSnapshot = null; }
    const reqWs = lastWsDir;
    refreshHostCapabilities(force || wsChanged || cidChanged);
    callRpc('overview-snapshot', { workspaceDir: reqWs, lastSig: (force || wsChanged || cidChanged) ? '' : lastRemoteSig, force: Boolean(force || wsChanged || cidChanged) }).then((res) => {
      if (!res || !res.ok || reqWs !== lastWsDir) return;
      if (res.unchanged) {
        pollDelayMs = Math.min(60000, pollDelayMs * 2);
        return;
      }
      pollDelayMs = 15000;
      mcpRetryCount = 0;
      if (typeof res.sig === 'string') lastRemoteSig = res.sig;
      lastSnapshot = res;
      refreshHostCapabilities(true);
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
        items.push({ name, state, cascadeId: el.getAttribute('data-cascade-id') || '', el });
      }
    } catch {}
    return items.slice(0, 6);
  }

  const CUSTOMIZE_MENU_ZH = {
    'Customize Sections': '\u81ea\u5b9a\u4e49\u5206\u533a',
    'Pull Requests': '\u62c9\u53d6\u8bf7\u6c42',
    Subagents: '\u5b50\u667a\u80fd\u4f53',
    'Side Questions': '\u4fa7\u8fb9\u8ffd\u95ee',
    'Background Tasks': '\u540e\u53f0\u4efb\u52a1',
    Goals: '\u957f\u671f\u76ee\u6807',
    Documents: '\u6587\u6863',
    Artifacts: '\u4ea7\u7269\u6587\u6863',
    Links: '\u94fe\u63a5',
    'Modified Files': '\u5df2\u4fee\u6539\u6587\u4ef6',
    Uploads: '\u5df2\u4e0a\u4f20\u6587\u4ef6',
    'Skills Used': '\u5df2\u7528\u6280\u80fd',
  };

  function localizeCustomizeSectionsMenu(doc) {
    if (!doc || !isZhDoc(doc) || typeof doc.querySelectorAll !== 'function') return;
    const menus = doc.querySelectorAll('.agy-overlay[role="menu"]');
    for (let i = 0; i < menus.length; i++) {
      const menu = menus[i];
      const hdr = menu.querySelector('[role="presentation"]');
      const hdrTxt = (hdr?.textContent || '').trim();
      if (hdrTxt !== 'Customize Sections' && hdrTxt !== '\u81ea\u5b9a\u4e49\u5206\u533a') continue;
      if (hdrTxt === 'Customize Sections') hdr.textContent = CUSTOMIZE_MENU_ZH['Customize Sections'];
      const items = menu.querySelectorAll('[role="menuitemcheckbox"] > span:first-child');
      for (let j = 0; j < items.length; j++) {
        const sp = items[j];
        const raw = (sp.textContent || '').trim();
        if (Object.prototype.hasOwnProperty.call(CUSTOMIZE_MENU_ZH, raw)) {
          sp.textContent = CUSTOMIZE_MENU_ZH[raw];
        }
      }
    }
  }

  function syncNativeSubagentSection(panel, shortcutsWrap) {
    if (!panel || typeof panel.querySelectorAll !== 'function') return;
    const scroller = panel.querySelector('.divide-y') || shortcutsWrap?.parentElement || panel;
    const kids = scroller.children || [];
    for (let i = 0; i < kids.length; i++) {
      const sec = kids[i];
      if (!sec || sec.id === HOST_ID || sec.getAttribute?.('data-ag-ov-shortcuts') === '1') continue;
      const hasSubNode = Boolean(sec.querySelector?.('[data-testid="subagent-node"]'));
      const hdrBtn = sec.querySelector?.(':scope > button[aria-expanded], button[aria-expanded]');
      const hdrLbl = hdrBtn
        ? (hdrBtn.querySelector?.('.agy-hover-label')?.textContent || hdrBtn.textContent || '').replace(/\d+/g, '').replace(/\s+/g, ' ').trim()
        : '';
      const isSubSec = hasSubNode || /^(?:subagents?|\u5b50\u667a\u80fd\u4f53|\u5b50\s*agent)$/i.test(hdrLbl);
      if (isSubSec) {
        if (sec.getAttribute('data-ag-ov-native-subagents-hidden') !== '1') {
          sec.setAttribute('data-ag-ov-native-subagents-hidden', '1');
        }
        if (hdrBtn && hdrBtn.getAttribute('aria-expanded') === 'false' && !hdrBtn.__agOvAutoExpanded) {
          hdrBtn.__agOvAutoExpanded = true;
          setTimeout(() => {
            try {
              if (!destroyed && hdrBtn.isConnected && hdrBtn.getAttribute('aria-expanded') === 'false') hdrBtn.click();
            } catch {}
          }, 16);
        }
      } else if (sec.hasAttribute?.('data-ag-ov-native-subagents-hidden')) {
        sec.removeAttribute('data-ag-ov-native-subagents-hidden');
      }
    }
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
    syncStyleHibernation(doc, true);
    try { doc.getElementById(MODAL_ID)?.remove(); } catch {}
    const overlay = mk(doc, 'div');
    overlay.id = MODAL_ID;
    overlay.setAttribute('data-ag-prism-owned', '1');
    const box = mk(doc, 'div', 'ag-ov-modal-box');
    const hdr = mk(doc, 'div', 'ag-ov-row');
    hdr.appendChild(mk(doc, 'strong', '', scope === 'workspace' ? 'AGENTS.md (\u9879\u76ee)' : 'AGENTS.md (\u5168\u5c40)'));
    const closeBtn = mk(doc, 'button', 'ag-ov-btn', '\u00d7');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => overlay.remove());
    hdr.appendChild(closeBtn);
    const ta = mk(doc, 'textarea', 'ag-ov-modal-ta no-focus-ring');
    const foot = mk(doc, 'div', 'ag-ov-row');
    const stEl = mk(doc, 'span', 'ag-ov-muted', '\u52a0\u8f7d\u4e2d...');
    const saveBtn = mk(doc, 'button', 'ag-ov-btn', '\u4fdd\u5b58');
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', async () => {
      stEl.textContent = '\u4fdd\u5b58\u4e2d...';
      const r = await callRpc('overview-agents-save', { scope, workspaceDir: lastWsDir, content: ta.value });
      stEl.textContent = r?.ok ? '\u5df2\u4fdd\u5b58' : '\u4fdd\u5b58\u5931\u8d25';
      if (r?.ok) requestSnapshot(true);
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
    const cur = String(box.textContent || '').trim();
    if (cur === '/compact' || cur.endsWith(' /compact')) return;
    const prefix = cur.length > 0 ? ' /compact' : '/compact';
    try { if (typeof doc.execCommand === 'function') doc.execCommand('insertText', false, prefix); } catch {}
  }

  function shortenPathForTip(rawPath) {
    const p = String(rawPath || '').replace(/\\/g, '/').trim();
    if (!p) return '';
    return p
      .replace(/^[A-Za-z]:\/Users\/[^/]+(?=\/|$)/i, '~')
      .replace(/^\/(?:Users|home)\/[^/]+(?=\/|$)/, '~');
  }

  function makeTipIconSvg(doc, kind) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    for (const [k, v] of [['viewBox', '0 0 16 16'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.45'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'], ['class', 'ag-ov-tip-ico']]) {
      svg.setAttribute(k, v);
    }
    const p = doc.createElementNS(SVG_NS, 'path');
    if (kind === 'folder') {
      p.setAttribute('d', 'M2 4.5A1.5 1.5 0 0 1 3.5 3h3l1.35 1.5h4.65A1.5 1.5 0 0 1 14 6v5.5A1.5 1.5 0 0 1 12.5 13h-9A1.5 1.5 0 0 1 2 11.5z');
    } else if (kind === 'globe') {
      p.setAttribute('d', 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2ZM2.4 8h11.2M8 2c1.7 1.6 2.5 3.7 2.5 6S9.7 12.4 8 14c-1.7-1.6-2.5-3.7-2.5-6S6.3 3.6 8 2Z');
    } else if (kind === 'context') {
      p.setAttribute('d', 'M2.5 4.5h11M2.5 8h8M2.5 11.5h6');
    } else {
      p.setAttribute('d', 'M4 2.5h5.2L12.5 5.8V13a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Zm5 0V6h3.5');
    }
    svg.appendChild(p);
    return svg;
  }

  function makeRowIconSvg(doc, kind, cls = 'ag-ov-item-ico') {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    for (const [k, v] of [['viewBox', '0 0 16 16'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.45'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'], ['class', cls], ['data-ico', kind]]) {
      svg.setAttribute(k, v);
    }
    const p = doc.createElementNS(SVG_NS, 'path');
    if (kind === 'folder') {
      p.setAttribute('d', 'M2 4.5A1.5 1.5 0 0 1 3.5 3h3l1.35 1.5h4.65A1.5 1.5 0 0 1 14 6v5.5A1.5 1.5 0 0 1 12.5 13h-9A1.5 1.5 0 0 1 2 11.5z');
      p.setAttribute('fill', 'currentColor');
      p.setAttribute('fill-opacity', '0.18');
    } else if (kind === 'monitor') {
      p.setAttribute('d', 'M2.5 3.5h11A1 1 0 0 1 14.5 4.5v6a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1ZM6 13.5h4M8 11.5v2');
      p.setAttribute('fill', 'currentColor');
      p.setAttribute('fill-opacity', '0.14');
    } else if (kind === 'external') {
      p.setAttribute('d', 'M5.5 10.5L11.5 4.5M7 4.5h4.5V9');
    } else {
      p.setAttribute('d', 'M4 2.5h5.2L12.5 5.8V13a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Zm5 0V6h3.5');
      p.setAttribute('fill', 'currentColor');
      p.setAttribute('fill-opacity', '0.14');
    }
    svg.appendChild(p);
    return svg;
  }

  function hideHoverTip() {
    if (tipTimer) { clearTimeout(tipTimer); tipTimer = null; }
    tipAnchor = null;
    const doc = getDoc();
    if (!doc) return;
    const el = doc.getElementById(TIP_ID);
    if (el) {
      el.removeAttribute('data-open');
      el.style.display = 'none';
    }
  }

  function renderHoverTip(doc, tgt) {
    tipTimer = null;
    if (destroyed || !doc || !doc.body || !tgt || !tgt.isConnected || ctxMenuEl) return;
    const label = tgt.getAttribute('data-ag-ov-label') || tgt.getAttribute('data-ag-ov-name') || '';
    if (!label) return;
    const kind = tgt.getAttribute('data-ag-ov-kind') || '';
    const scope = tgt.getAttribute('data-ag-ov-scope') || '';
    const meta = tgt.getAttribute('data-ag-ov-meta') || '';
    const extra = tgt.getAttribute('data-ag-ov-extra') || '';
    const st = tgt.getAttribute('data-ag-ov-st') || '';
    const rawPath = tgt.getAttribute('data-ag-ov-path') || '';

    let tip = doc.getElementById(TIP_ID);
    if (!tip) {
      tip = mk(doc, 'div');
      tip.id = TIP_ID;
      tip.setAttribute('role', 'tooltip');
      tip.setAttribute('data-ag-prism-owned', '1');
      tip.setAttribute('data-ag-no-i18n', '1');
      doc.body.appendChild(tip);
    }
    tip.replaceChildren();
    tip.appendChild(mk(doc, 'div', 'ag-ov-tip-title', label));

    if (meta) {
      const r1 = mk(doc, 'div', 'ag-ov-tip-row');
      if (kind === 'mcp') {
        const dot = mk(doc, 'span', 'ag-ov-tip-dot');
        if (st) dot.setAttribute('data-st', st);
        r1.appendChild(dot);
      } else if (kind === 'context') {
        r1.appendChild(makeTipIconSvg(doc, 'context'));
      } else {
        r1.appendChild(makeTipIconSvg(doc, scope === 'project' ? 'folder' : 'globe'));
      }
      r1.appendChild(mk(doc, 'span', '', meta));
      tip.appendChild(r1);
    }

    if (extra) {
      const rx = mk(doc, 'div', 'ag-ov-tip-row');
      rx.appendChild(mk(doc, 'span', '', extra));
      tip.appendChild(rx);
    }

    if (rawPath) {
      const r2 = mk(doc, 'div', 'ag-ov-tip-row');
      r2.appendChild(makeTipIconSvg(doc, kind === 'workspace' ? 'folder' : 'file'));
      r2.appendChild(mk(doc, 'span', 'ag-ov-tip-path', shortenPathForTip(rawPath)));
      tip.appendChild(r2);
    }

    tip.style.display = 'flex';
    tip.style.left = '-9999px';
    tip.style.top = '-9999px';
    const rect = tgt.getBoundingClientRect();
    const tw = tip.offsetWidth || 240;
    const th = tip.offsetHeight || 66;
    const vw = (typeof window !== 'undefined' && window.innerWidth) || 1280;
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 800;
    const pad = 10;
    let left = rect.left - tw - 10;
    let top = rect.top - 4;
    if (left < pad) {
      left = Math.min(vw - tw - pad, Math.max(pad, rect.left));
      top = rect.top - th - 8;
      if (top < pad) top = rect.bottom + 8;
    }
    top = Math.min(vh - th - pad, Math.max(pad, top));
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
    tip.setAttribute('data-open', '1');
  }

  function copyPlainText(doc, text) {
    const str = String(text || '');
    if (!str) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(str).catch(() => {});
        return;
      }
    } catch {}
    try {
      if (!doc || !doc.body) return;
      const ta = doc.createElement('textarea');
      ta.value = str;
      ta.setAttribute('readonly', 'true');
      ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
      doc.body.appendChild(ta);
      ta.select();
      if (typeof doc.execCommand === 'function') doc.execCommand('copy');
      ta.remove();
    } catch {}
  }

  function closeContextMenu() {
    if (ctxDismissCleanup) {
      try { ctxDismissCleanup(); } catch {}
      ctxDismissCleanup = null;
    }
    if (ctxMenuEl) {
      try { ctxMenuEl.remove(); } catch {}
      ctxMenuEl = null;
    }
    const doc = getDoc();
    if (doc) {
      try { doc.getElementById(MENU_ID)?.remove(); } catch {}
    }
  }

  function toLocalFileUri(rawPath) {
    const p = String(rawPath || '').replace(/\\/g, '/').trim();
    if (!p) return '';
    if (/^file:\/\//i.test(p)) return p;
    const withSlash = /^[A-Za-z]:\//.test(p) ? `/${p}` : (p.startsWith('/') ? p : `/${p}`);
    return encodeURI(`file://${withSlash}`).replace(/#/g, '%23').replace(/\?/g, '%3F');
  }

  async function revealPathInFileManager(localPath, kind = '') {
    const clean = String(localPath || '').trim();
    if (!clean) return false;
    const isDirEntry = kind === 'workspace' || (kind === 'skill' && !/\.[A-Za-z0-9]{1,8}$/.test(clean));
    if (!isDirEntry) {
      const revealFn = typeof window !== 'undefined' ? window.electronNative?.revealInFilePicker : null;
      if (typeof revealFn === 'function') {
        const fileUri = toLocalFileUri(clean);
        if (fileUri) {
          try {
            await revealFn(fileUri);
            return true;
          } catch {}
        }
      }
    }
    const res = await callRpc('overview-reveal-path', { path: clean });
    return Boolean(res && res.ok);
  }

  function openItemContextMenu(doc, ev, tgt) {
    if (destroyed || !doc || !doc.body || !tgt) return;
    closeContextMenu();
    hideHoverTip();

    const rawName = tgt.getAttribute('data-ag-ov-name') || '';
    const label = tgt.getAttribute('data-ag-ov-label') || rawName;
    const kind = tgt.getAttribute('data-ag-ov-kind') || '';
    const localPath = tgt.getAttribute('data-ag-ov-path') || '';
    const agentsScope = tgt.getAttribute('data-ag-ov-agents-scope') || '';
    const zh = isZhDoc(doc);
    const isMac = lastSnapshot?.platform === 'darwin' || (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || ''));
    const copyKbd = isMac ? '\u2318C' : 'Ctrl+C';
    let selTxt = '';
    try { selTxt = String((typeof window !== 'undefined' && window.getSelection ? window.getSelection() : doc.getSelection?.())?.toString?.() || '').trim(); } catch {}

    const menu = mk(doc, 'div', 'ag-ov-ctx-menu');
    menu.id = MENU_ID;
    menu.setAttribute('role', 'menu');
    menu.setAttribute('tabindex', '-1');
    menu.setAttribute('data-ag-prism-owned', '1');
    menu.setAttribute('data-ag-no-i18n', '1');
    menu.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); });

    menu.appendChild(mk(doc, 'div', 'ag-ov-ctx-hdr', rawName || label));

    const addItem = (text, onRun, kbd = '') => {
      const btn = mk(doc, 'button', 'ag-ov-ctx-item');
      btn.type = 'button';
      btn.setAttribute('role', 'menuitem');
      btn.appendChild(mk(doc, 'span', '', text));
      if (kbd) btn.appendChild(mk(doc, 'span', 'ag-ov-ctx-kbd', kbd));
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeContextMenu();
        try { onRun(); } catch {}
      });
      menu.appendChild(btn);
    };

    let hasFileGroup = false;
    if (localPath) {
      hasFileGroup = true;
      const revealLbl = zh ? (isMac ? '\u5728\u8bbf\u8fbe\u4e2d\u663e\u793a' : '\u5728\u6587\u4ef6\u5939\u4e2d\u663e\u793a') : (isMac ? 'Reveal in Finder' : 'Reveal in Folder');
      addItem(revealLbl, () => revealPathInFileManager(localPath, kind));
      if (kind !== 'workspace') {
        const openLbl = zh ? '\u4f7f\u7528\u7cfb\u7edf\u9ed8\u8ba4\u7a0b\u5e8f\u6253\u5f00' : 'Open in Default App';
        addItem(openLbl, () => callRpc('overview-open-path', { path: localPath }));
      }
    }
    if (agentsScope === 'workspace' || agentsScope === 'global') {
      hasFileGroup = true;
      const editLbl = zh ? '\u5728\u5f39\u7a97\u4e2d\u7f16\u8f91' : 'Edit in Modal';
      addItem(editLbl, () => openAgentsEditor(doc, agentsScope));
    }

    if (hasFileGroup) menu.appendChild(mk(doc, 'div', 'ag-ov-ctx-sep'));

    if (selTxt) {
      addItem(zh ? '\u590d\u5236\u9009\u4e2d\u5185\u5bb9' : 'Copy Selection', () => copyPlainText(doc, selTxt), copyKbd);
    }
    if (rawName || label) {
      addItem(zh ? '\u590d\u5236\u540d\u79f0' : 'Copy Name', () => copyPlainText(doc, rawName || label), selTxt ? '' : copyKbd);
    }
    if (localPath) {
      addItem(zh ? '\u590d\u5236\u8def\u5f84' : 'Copy Path', () => copyPlainText(doc, localPath));
    }

    menu.style.left = '-9999px';
    menu.style.top = '-9999px';
    doc.body.appendChild(menu);
    const mw = menu.offsetWidth || 216;
    const mh = menu.offsetHeight || 120;
    const vw = (typeof window !== 'undefined' && window.innerWidth) || 1280;
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 800;
    const pad = 8;
    const left = Math.min(vw - mw - pad, Math.max(pad, Number(ev?.clientX) || 0));
    const top = Math.min(vh - mh - pad, Math.max(pad, Number(ev?.clientY) || 0));
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    ctxMenuEl = menu;

    const onDown = (e) => {
      if (ctxMenuEl && e?.target && ctxMenuEl.contains(e.target)) return;
      closeContextMenu();
    };
    const onKey = (e) => { if (e?.key === 'Escape') closeContextMenu(); };
    const onScroll = (e) => {
      if (ctxMenuEl && e?.target && ctxMenuEl.contains(e.target)) return;
      closeContextMenu();
    };
    const onBlur = () => closeContextMenu();
    doc.addEventListener('mousedown', onDown, true);
    doc.addEventListener('keydown', onKey, true);
    doc.addEventListener('scroll', onScroll, true);
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('blur', onBlur);
    }
    ctxDismissCleanup = () => {
      doc.removeEventListener('mousedown', onDown, true);
      doc.removeEventListener('keydown', onKey, true);
      doc.removeEventListener('scroll', onScroll, true);
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('blur', onBlur);
      }
    };
  }

  function clearLensHover() {
    if (lensRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(lensRaf);
      lensRaf = 0;
    }
    if (lensTarget) {
      try { lensTarget.removeAttribute('data-ag-ov-lens'); } catch {}
      lensTarget = null;
    }
    lensRect = null;
  }

  function flushLensPos() {
    lensRaf = 0;
    if (destroyed || !lensTarget || !lensRect || !lensTarget.isConnected) {
      clearLensHover();
      return;
    }
    lensTarget.style.setProperty('--ag-ov-lx', `${Math.round(lensClientX - lensRect.left)}px`);
    lensTarget.style.setProperty('--ag-ov-ly', `${Math.round(lensClientY - lensRect.top)}px`);
  }

  function bindPanelLens(panel) {
    if (!panel || panel.__agOvLensBound) return;
    if (lensPanelCleanup) { try { lensPanelCleanup(); } catch {} lensPanelCleanup = null; }
    panel.__agOvLensBound = true;
    const findLensEl = (t) => (
      t && t.nodeType === 1
        ? t.closest('.ag-ov-card, [data-ag-ov-shortcuts="1"] > button[data-testid^="overview-panel-row-"]')
        : null
    );
    const onOver = (e) => {
      if (destroyed) return;
      const el = findLensEl(e.target);
      if (el === lensTarget) return;
      const nextRect = el ? el.getBoundingClientRect() : null;
      if (lensTarget) { try { lensTarget.removeAttribute('data-ag-ov-lens'); } catch {} }
      lensTarget = el;
      if (!el || !nextRect) { lensRect = null; return; }
      lensRect = nextRect;
      lensClientX = e.clientX;
      lensClientY = e.clientY;
      el.style.setProperty('--ag-ov-lx', `${Math.round(lensClientX - lensRect.left)}px`);
      el.style.setProperty('--ag-ov-ly', `${Math.round(lensClientY - lensRect.top)}px`);
      el.setAttribute('data-ag-ov-lens', '1');
    };
    const onMove = (e) => {
      if (destroyed || !lensTarget || !lensRect) return;
      lensClientX = e.clientX;
      lensClientY = e.clientY;
      if (!lensRaf && typeof requestAnimationFrame === 'function') {
        lensRaf = requestAnimationFrame(flushLensPos);
      }
    };
    const onLeave = () => clearLensHover();
    panel.addEventListener('mouseover', onOver, { passive: true });
    panel.addEventListener('pointermove', onMove, { passive: true });
    panel.addEventListener('pointerleave', onLeave, { passive: true });
    panel.addEventListener('scroll', onLeave, { passive: true, capture: true });
    lensPanelCleanup = () => {
      panel.removeEventListener('mouseover', onOver);
      panel.removeEventListener('pointermove', onMove);
      panel.removeEventListener('pointerleave', onLeave);
      panel.removeEventListener('scroll', onLeave, true);
      panel.__agOvLensBound = false;
    };
  }

  function upgradeNativePanelTooltips(panel) {
    if (!panel || typeof panel.querySelectorAll !== 'function') return;
    const nodes = panel.querySelectorAll('[title]');
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.closest?.(`#${HOST_ID}`)) continue;
      const t = (el.getAttribute('title') || '').trim();
      if (!t) continue;
      el.setAttribute('data-ag-ov-orig-title', t);
      el.removeAttribute('title');
      el.setAttribute('data-ag-ov-ctx', '1');
      el.setAttribute('data-ag-ov-native-tip', '1');
      const visibleTxt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      const label = visibleTxt && visibleTxt.length <= 80 ? visibleTxt : t;
      el.setAttribute('data-ag-ov-label', label);
      if (t !== label) el.setAttribute('data-ag-ov-extra', t);
      else el.removeAttribute('data-ag-ov-extra');
    }
  }

  function bindPanelHoverTips(doc, panel) {
    if (!panel || panel.__agOvTipBound) return;
    if (panelTipCleanup) { try { panelTipCleanup(); } catch {} panelTipCleanup = null; }
    panel.__agOvTipBound = true;
    const onOver = (e) => {
      if (destroyed || ctxMenuEl) return;
      const tgt = e.target && e.target.nodeType === 1 ? e.target.closest('[data-ag-ov-ctx="1"]') : null;
      if (!tgt || tgt === tipAnchor) return;
      if (tipTimer) { clearTimeout(tipTimer); tipTimer = null; }
      tipAnchor = tgt;
      tipTimer = setTimeout(() => renderHoverTip(doc, tgt), 160);
    };
    const onOut = (e) => {
      if (!tipAnchor) return;
      const rel = e.relatedTarget;
      if (rel && tipAnchor.contains(rel)) return;
      hideHoverTip();
    };
    const onDown = () => hideHoverTip();
    panel.addEventListener('mouseover', onOver, { passive: true });
    panel.addEventListener('mouseout', onOut, { passive: true });
    panel.addEventListener('mousedown', onDown, { passive: true });
    panelTipCleanup = () => {
      panel.removeEventListener('mouseover', onOver);
      panel.removeEventListener('mouseout', onOut);
      panel.removeEventListener('mousedown', onDown);
      panel.__agOvTipBound = false;
    };
  }

  function bindHostInteractions(doc, host) {
    if (!host || host.__agOvInteractBound) return;
    host.__agOvInteractBound = true;
    host.addEventListener('contextmenu', (e) => {
      if (destroyed) return;
      const tgt = e.target && e.target.nodeType === 1 ? e.target.closest('[data-ag-ov-ctx="1"]') : null;
      if (!tgt || tgt.getAttribute('data-ag-ov-native-tip') === '1') return;
      e.preventDefault();
      e.stopPropagation();
      openItemContextMenu(doc, e, tgt);
    }, true);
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
      if (!lblEl.classList.contains('ag-ov-tile-lbl')) lblEl.classList.add('ag-ov-tile-lbl');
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
    const hasDiff = detTxt.length > 0 && !/^(?:0|\+0-0|\+0|-0)$/.test(detTxt);
    const hasDiffVal = hasDiff ? '1' : '0';
    if (reviewBtn.getAttribute('data-ag-has-diff') !== hasDiffVal) reviewBtn.setAttribute('data-ag-has-diff', hasDiffVal);
    const compactLvl = hasDiff ? (detTxt.length >= 12 ? '2' : detTxt.length >= 8 ? '1' : '') : '';
    if (compactLvl) {
      if (reviewBtn.getAttribute('data-ag-diff-compact') !== compactLvl) reviewBtn.setAttribute('data-ag-diff-compact', compactLvl);
    } else if (reviewBtn.hasAttribute('data-ag-diff-compact')) {
      reviewBtn.removeAttribute('data-ag-diff-compact');
    }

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
    if (!panel) {
      syncStyleHibernation(doc, false);
      return;
    }
    syncStyleHibernation(doc, true);
    isMutating = true;
    try {
      const staleHost = doc.getElementById(HOST_ID);
      if (staleHost && staleHost.style.display === 'none') staleHost.style.removeProperty('display');
      if (panel.getAttribute('data-ag-ov-enhanced') !== '1') panel.setAttribute('data-ag-ov-enhanced', '1');
      bindPanelLens(panel);
      bindPanelHoverTips(doc, panel);
      const shortcutsWrap = enhanceNativeShortcuts(doc, panel);
      syncNativeSubagentSection(panel, shortcutsWrap);
      renderCardsInner(doc, panel, shortcutsWrap);
      upgradeNativePanelTooltips(panel);
      bindNativeSectionMemory(panel);
    } finally {
      isMutating = false;
    }
  }

  function scheduleRender(delayMs = 120) {
    if (destroyed || isMutating || renderTimer) return;
    renderTimer = setTimeout(renderCards, delayMs);
  }

  function renderCardsInner(doc, panel, shortcutsWrap) {
    const cid = getActiveCid();
    const curWs = resolveActiveWorkspaceDir();
    const cidChanged = cid !== lastCid;
    const nextWs = cidChanged ? curWs : (curWs || lastWsDir);
    if (cidChanged || nextWs !== lastWsDir) {
      lastCid = cid;
      lastRouteKey = `${location?.pathname || ''}|${location?.search || ''}`;
      if (nextWs !== lastWsDir) { lastWsDir = nextWs; lastRemoteSig = ''; lastSnapshot = null; }
      requestSnapshot(true);
    }
    const snap = lastSnapshot;
    const git = snap?.git || {};
    const sameWs = !git.dir || !lastWsDir || OV_CSS_MOD?.isPathInWorkspace?.(git.dir, lastWsDir) || OV_CSS_MOD?.isPathInWorkspace?.(lastWsDir, git.dir);
    const inv = (sameWs && snap?.inventory) || { mcpServers: [], skills: [], agents: [], rules: [] };
    const hasProjAgents = Boolean(sameWs && snap?.agentsMd?.hasProject);
    const cap = mergeCapabilities(inv, hasProjAgents);
    if (cap.mcps.some((m) => m && (m.status === 0 || m.status === 1))) {
      schedulePendingMcpRetry();
    } else {
      mcpRetryCount = 0;
    }
    const ctx = readLiveContextData();
    const subs = readNativeSubagents(panel);
    const rulesList = Array.isArray(cap.rules) ? cap.rules : Array.from(new Set([
      ...(Array.isArray(inv.rules) ? inv.rules : []),
      ...(hasProjAgents ? ['AGENTS.md (\u9879\u76ee)'] : []),
    ]));
    const sig = [
      collapsed.ws ? 1 : 0, collapsed.ctx ? 1 : 0, collapsed.sub ? 1 : 0, collapsed.cap ? 1 : 0,
      capSubOpen.rules ? 1 : 0, capSubOpen.skills ? 1 : 0, capSubOpen.agents ? 1 : 0,
      snap?.platform || '', lastWsDir,
      git.available ? `${git.dir}|${git.name}|${git.branch}|${git.added}|${git.deleted}` : '',
      snap?.agentsMd ? `${snap.agentsMd.hasProject ? 1 : 0}:${snap.agentsMd.hasGlobal ? 1 : 0}:${snap.agentsMd.count || 0}` : '',
      `${ctx.used}:${ctx.max}:${ctx.cached}:${ctx.fresh}:${ctx.hitRate}:${ctx.totalHitRate}:${ctx.thinkingOut}:${ctx.respOut}:${ctx.rounds}:${ctx.requests}`,
      subs.map((s) => `${s.name}:${s.state}`).join(','),
      `${cap.onlineCount}/${cap.mcps.length}:${cap.skills.length}:${cap.agents.length}:${rulesList.length}:${cap.pathCount || 0}`,
      collapsed.cap ? '' : `${cap.mcps.map((m) => `${m.name}:${m.status}:${m.toolCount}:${m.path ? 1 : 0}`).join(',')}|${cap.skills.join(',')}|${cap.agents.join(',')}|${rulesList.join(',')}`,
    ].join('\x1f');

    let host = doc.getElementById(HOST_ID);
    if (!host) {
      host = mk(doc, 'div');
      host.id = HOST_ID;
      host.setAttribute('data-ag-prism-owned', '1');
      host.setAttribute('data-ag-no-i18n', '1');
      host.setAttribute('data-omni-ignore', '1');
      if (shortcutsWrap && shortcutsWrap.parentElement) {
        shortcutsWrap.insertAdjacentElement('afterend', host);
      } else {
        panel.insertBefore(host, panel.firstChild);
      }
      lastOverviewSig = '';
    } else if (shortcutsWrap && host.previousElementSibling !== shortcutsWrap && shortcutsWrap.parentElement) {
      shortcutsWrap.insertAdjacentElement('afterend', host);
    }
    bindHostInteractions(doc, host);
    if (lastOverviewSig === sig && host.childElementCount > 0) return;
    lastOverviewSig = sig;
    hideHoverTip();
    host.replaceChildren();

    // 1. Workspace Card (工作环境 — full information density, crisp SVG alignment, zero inner dividers)
    const wsCard = mk(doc, 'div', 'ag-ov-card');
    const wsHead = mk(doc, 'div', 'ag-ov-head');
    wsHead.appendChild(makeTitleWithChevron(doc, '\u5de5\u4f5c\u73af\u5883', !collapsed.ws));
    const openBtn = mk(doc, 'button', 'ag-ov-link');
    openBtn.type = 'button';
    openBtn.appendChild(mk(doc, 'span', '', snap?.platform === 'darwin' ? 'Finder' : '\u8d44\u6e90\u7ba1\u7406\u5668'));
    openBtn.appendChild(makeRowIconSvg(doc, 'external', 'ag-ov-item-arrow'));
    openBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (git.dir || lastWsDir) callRpc('overview-open-dir', { dir: git.dir || lastWsDir });
    });
    wsHead.appendChild(openBtn);
    wsHead.addEventListener('click', () => { collapsed.ws = !collapsed.ws; saveCollapseState(); renderCards(); });
    wsCard.appendChild(wsHead);

    if (!collapsed.ws) {
      const r1 = mk(doc, 'div', 'ag-ov-row');
      const r1Lead = mk(doc, 'span', 'ag-ov-row-lead');
      r1Lead.appendChild(makeRowIconSvg(doc, 'monitor'));
      r1Lead.appendChild(mk(doc, 'span', 'ag-ov-row-txt', '\u672c\u673a\u5de5\u4f5c\u533a'));
      r1.appendChild(r1Lead);
      if (git.available) {
        const pill = mk(doc, 'span', 'ag-ov-pill');
        pill.appendChild(mk(doc, 'span', '', `${git.branch || 'HEAD'} \u00b7`));
        pill.appendChild(mk(doc, 'span', 'ag-ov-add', `+${git.added || 0}`));
        pill.appendChild(mk(doc, 'span', 'ag-ov-del', `-${git.deleted || 0}`));
        r1.appendChild(pill);
      }
      wsCard.appendChild(r1);

      const wsDisplayPath = (git.dir || lastWsDir || '').replace(/\\/g, '/');
      const repoName = git.name || (lastWsDir ? lastWsDir.split(/[\\/]/).pop() : 'Antigravity');
      const r2 = mk(doc, 'div', 'ag-ov-row');
      if (wsDisplayPath) {
        r2.setAttribute('data-ag-ov-ctx', '1');
        r2.setAttribute('data-ag-ov-kind', 'workspace');
        r2.setAttribute('data-ag-ov-name', repoName);
        r2.setAttribute('data-ag-ov-label', repoName);
        r2.setAttribute('data-ag-ov-scope', 'project');
        r2.setAttribute('data-ag-ov-meta', '\u9879\u76ee \u00b7 \u672c\u5730\u5de5\u4f5c\u533a');
        r2.setAttribute('data-ag-ov-path', wsDisplayPath);
      }
      const r2Lead = mk(doc, 'span', 'ag-ov-row-lead');
      r2Lead.appendChild(makeRowIconSvg(doc, 'folder'));
      r2Lead.appendChild(mk(doc, 'span', 'ag-ov-row-txt', repoName));
      r2.appendChild(r2Lead);
      wsCard.appendChild(r2);

      if (wsDisplayPath) {
        const wsPathEl = mk(doc, 'div', 'ag-ov-path', wsDisplayPath);
        wsPathEl.setAttribute('data-ag-ov-ctx', '1');
        wsPathEl.setAttribute('data-ag-ov-kind', 'workspace');
        wsPathEl.setAttribute('data-ag-ov-name', repoName);
        wsPathEl.setAttribute('data-ag-ov-label', repoName);
        wsPathEl.setAttribute('data-ag-ov-scope', 'project');
        wsPathEl.setAttribute('data-ag-ov-meta', '\u9879\u76ee \u00b7 \u672c\u5730\u5de5\u4f5c\u533a');
        wsPathEl.setAttribute('data-ag-ov-path', wsDisplayPath);
        wsCard.appendChild(wsPathEl);
      }

      const agList = mk(doc, 'div', 'ag-ov-sublist');
      agList.setAttribute('data-testid', 'prism-ov-agents-list');
      const hasGlobalAgents = Boolean(snap?.agentsMd?.hasGlobal || cap.paths?.rules?.['AGENTS.md']);
      const agEntries = [
        {
          scope: 'global',
          scopeKind: 'global',
          scopeLbl: '\u5168\u5c40',
          ruleKey: 'AGENTS.md',
          exists: hasGlobalAgents,
          filePath: String(cap.paths?.rules?.['AGENTS.md'] || ''),
        },
      ];
      if (wsDisplayPath || hasProjAgents) {
        agEntries.push({
          scope: 'workspace',
          scopeKind: 'project',
          scopeLbl: '\u9879\u76ee',
          ruleKey: 'AGENTS.md (\u9879\u76ee)',
          exists: Boolean(hasProjAgents),
          filePath: String(cap.paths?.rules?.['AGENTS.md (\u9879\u76ee)'] || (wsDisplayPath ? `${wsDisplayPath}/AGENTS.md` : '')),
        });
      }
      for (const entry of agEntries) {
        const agRow = mk(doc, 'div', 'ag-ov-sublist-row');
        agRow.setAttribute('data-testid', `prism-ov-agents-row-${entry.scopeKind}`);
        agRow.setAttribute('data-ag-ov-ctx', '1');
        agRow.setAttribute('data-ag-ov-kind', 'rule');
        agRow.setAttribute('data-ag-ov-name', entry.ruleKey);
        agRow.setAttribute('data-ag-ov-label', entry.ruleKey);
        agRow.setAttribute('data-ag-ov-scope', entry.scopeKind);
        agRow.setAttribute('data-ag-ov-meta', `${entry.scopeLbl} \u00b7 ${entry.exists ? '\u5df2\u751f\u6548' : '\u672a\u521b\u5efa'}`);
        agRow.setAttribute('data-ag-ov-agents-scope', entry.scope);
        if (entry.filePath) agRow.setAttribute('data-ag-ov-path', entry.filePath);
        const agLead = mk(doc, 'span', 'ag-ov-row-lead');
        agLead.appendChild(makeRowIconSvg(doc, 'file'));
        agLead.appendChild(mk(doc, 'span', 'ag-ov-muted', 'AGENTS.md'));
        const tag = mk(doc, 'span', 'ag-ov-scope-tag', entry.scopeLbl);
        tag.setAttribute('data-scope', entry.scopeKind);
        agLead.appendChild(tag);
        agRow.appendChild(agLead);
        const editBtn = mk(doc, 'button', 'ag-ov-btn');
        editBtn.type = 'button';
        editBtn.setAttribute('data-testid', `prism-ov-agents-edit-${entry.scopeKind}`);
        editBtn.appendChild(mk(doc, 'span', '', entry.exists ? '\u7f16\u8f91' : '\u521b\u5efa'));
        editBtn.addEventListener('click', (e) => { e.stopPropagation(); openAgentsEditor(doc, entry.scope); });
        agRow.appendChild(editBtn);
        agList.appendChild(agRow);
      }
      wsCard.appendChild(agList);
    }
    host.appendChild(wsCard);

    // 2. Context Card (上下文 — modern layered telemetry card + Usage-popup-synced amber /compact pill & warn palette)
    const ctxCard = mk(doc, 'div', 'ag-ov-card ag-ov-ctx-card');
    const isCtxWarn = ctx.usedPct >= 80;
    ctxCard.setAttribute('data-ctx-lvl', isCtxWarn ? 'warn' : 'ok');
    const ctxHead = mk(doc, 'div', 'ag-ov-head');
    ctxHead.appendChild(makeTitleWithChevron(doc, '\u4e0a\u4e0b\u6587', !collapsed.ctx));
    const headMeta = mk(doc, 'span', 'ag-ov-ctx-head-meta');
    const pctBadge = mk(doc, 'strong', 'ag-ov-ctx-pct', `${ctx.usedPct}%`);
    pctBadge.setAttribute('data-lvl', isCtxWarn ? 'warn' : 'ok');
    headMeta.appendChild(pctBadge);
    headMeta.appendChild(mk(doc, 'span', 'ag-ov-sub', `${fmtK(ctx.used)} / ${fmtK(ctx.max)}`));
    ctxHead.appendChild(headMeta);
    ctxHead.addEventListener('click', () => { collapsed.ctx = !collapsed.ctx; saveCollapseState(); renderCards(); });
    ctxCard.appendChild(ctxHead);

    if (!collapsed.ctx) {
      const bar3 = mk(doc, 'div', 'ag-ov-bar3');
      if (ctx.cachedPct > 0 && ctx.freshPct > 0) bar3.setAttribute('data-dual', '1');
      const segC = mk(doc, 'div', 'ag-ov-seg-cache');
      segC.style.width = `${ctx.cachedPct}%`;
      const segN = mk(doc, 'div', 'ag-ov-seg-new');
      segN.style.width = `${ctx.freshPct}%`;
      bar3.appendChild(segC);
      bar3.appendChild(segN);
      ctxCard.appendChild(bar3);

      const legList = mk(doc, 'div', 'ag-ov-leg-list');
      const legRows = [
        ['cache', '\u7f13\u5b58\u4e0a\u4e0b\u6587', fmtK(ctx.cached), `${ctx.cachedPct}%`],
        ['new', '\u65b0\u589e\u4e0a\u4e0b\u6587', fmtK(ctx.fresh), `${ctx.freshPct}%`],
        ['rem', '\u5269\u4f59\u7a7a\u95f4', fmtK(ctx.rem), `${ctx.remPct}%`],
      ];
      for (const [seg, lbl, val, pct] of legRows) {
        const r = mk(doc, 'div', 'ag-ov-leg-row');
        const l = mk(doc, 'span', 'ag-ov-row-lead');
        const dot = mk(doc, 'span', 'ag-ov-dot');
        dot.setAttribute('data-seg', seg);
        l.appendChild(dot);
        l.appendChild(mk(doc, 'span', '', lbl));
        const rVal = mk(doc, 'span', 'ag-ov-leg-val');
        rVal.appendChild(mk(doc, 'strong', 'ag-ov-leg-num', val));
        rVal.appendChild(mk(doc, 'span', 'ag-ov-leg-pct', pct));
        r.appendChild(l);
        r.appendChild(rVal);
        legList.appendChild(r);
      }
      ctxCard.appendChild(legList);

      const statGrid = mk(doc, 'div', 'ag-ov-stat-grid');
      const hitTile = mk(doc, 'div', 'ag-ov-stat-tile');
      hitTile.appendChild(mk(doc, 'span', 'ag-ov-stat-lbl', '\u7f13\u5b58\u547d\u4e2d\u7387'));
      const hitVal = mk(doc, 'span', 'ag-ov-stat-val');
      hitVal.appendChild(mk(doc, 'span', 'ag-ov-blue', `${ctx.hitRate}%`));
      hitVal.appendChild(mk(doc, 'span', 'ag-ov-stat-sub', `\u7d2f\u8ba1 ${ctx.totalHitRate}%`));
      hitTile.appendChild(hitVal);
      statGrid.appendChild(hitTile);

      const outTile = mk(doc, 'div', 'ag-ov-stat-tile');
      outTile.appendChild(mk(doc, 'span', 'ag-ov-stat-lbl', '\u7d2f\u8ba1\u8f93\u51fa'));
      const outVal = mk(doc, 'span', 'ag-ov-stat-val');
      const thSpan = mk(doc, 'span', 'ag-ov-stat-pair', '\u601d\u8003 ');
      thSpan.appendChild(mk(doc, 'strong', '', fmtK(ctx.thinkingOut)));
      const rpSpan = mk(doc, 'span', 'ag-ov-stat-pair', '\u6b63\u6587 ');
      rpSpan.appendChild(mk(doc, 'strong', '', fmtK(ctx.respOut)));
      outVal.appendChild(thSpan);
      outVal.appendChild(mk(doc, 'span', 'ag-ov-stat-sep', '\u00b7'));
      outVal.appendChild(rpSpan);
      outTile.appendChild(outVal);
      statGrid.appendChild(outTile);
      ctxCard.appendChild(statGrid);

      const footRow = mk(doc, 'div', 'ag-ov-ctx-foot');
      footRow.appendChild(mk(doc, 'span', 'ag-ov-ctx-turns', `${ctx.rounds} \u8f6e \u00b7 ${ctx.requests} \u8c03\u7528`));
      const cmpBtn = mk(doc, 'button', 'ag-ov-cmd-pill');
      cmpBtn.type = 'button';
      cmpBtn.setAttribute('data-testid', 'overview-compact-btn');
      cmpBtn.appendChild(mk(doc, 'span', 'ag-ov-cmd-slash', '/compact'));
      cmpBtn.appendChild(mk(doc, 'span', 'ag-ov-cmd-lbl', '\u538b\u7f29'));
      cmpBtn.addEventListener('click', (e) => { e.stopPropagation(); triggerCompact(doc); });
      footRow.appendChild(cmpBtn);
      ctxCard.appendChild(footRow);
    }
    host.appendChild(ctxCard);

    // 3. Subagents Card (子智能体 — deduplicates hidden native Subagents section & respects Customize Sections toggle)
    if (subs.length > 0) {
      const subCard = mk(doc, 'div', 'ag-ov-card');
      subCard.setAttribute('data-testid', 'prism-ov-subagents-card');
      const subHead = mk(doc, 'div', 'ag-ov-head');
      subHead.appendChild(makeTitleWithChevron(doc, '\u5b50\u667a\u80fd\u4f53', !collapsed.sub));
      subHead.appendChild(mk(doc, 'span', 'ag-ov-count', String(subs.length)));
      subHead.addEventListener('click', () => { collapsed.sub = !collapsed.sub; saveCollapseState(); renderCards(); });
      subCard.appendChild(subHead);
      if (!collapsed.sub) {
        const stateLbl = { done: '\u5df2\u5b8c\u6210', running: '\u8fd0\u884c\u4e2d', error: '\u62a5\u9519', cancelled: '\u5df2\u53d6\u6d88' };
        for (const s of subs) {
          const sr = mk(doc, 'div', 'ag-ov-row ag-ov-sub-row');
          sr.setAttribute('role', 'button');
          sr.tabIndex = 0;
          const activateSub = (ev) => {
            ev?.stopPropagation?.();
            const liveBtn = (s.cascadeId && panel.querySelector?.(`[data-testid="subagent-node"][data-cascade-id="${s.cascadeId}"]`))
              || (s.el && s.el.isConnected !== false ? s.el : null);
            try { liveBtn?.click?.(); } catch {}
          };
          sr.addEventListener('click', activateSub);
          sr.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activateSub(ev); }
          });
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
    if (typeof OV_CSS_MOD?.buildCapabilitiesCard === 'function') {
      host.appendChild(OV_CSS_MOD.buildCapabilitiesCard(doc, {
        cap,
        rulesList,
        collapsed,
        capSubOpen,
        mk,
        makeTitleWithChevron,
        onToggleCard: () => { collapsed.cap = !collapsed.cap; saveCollapseState(); renderCards(); },
        onToggleSub: (k) => { capSubOpen[k] = !capSubOpen[k]; renderCards(); },
      }));
    }
  }

  function schedulePoll(delayMs = pollDelayMs) {
    const doc = getDoc();
    if (destroyed || timerId || !doc || doc.hidden) return;
    timerId = setTimeout(() => {
      timerId = null;
      const d = getDoc();
      if (destroyed || !d || d.hidden) return;
      if (isOverviewVisible(d)) {
        renderCards();
        requestSnapshot(false);
      }
      schedulePoll(pollDelayMs);
    }, Math.max(8000, delayMs));
  }

  function onVisibilityChange() {
    const doc = getDoc();
    if (!doc) return;
    if (doc.hidden) {
      if (timerId) { clearTimeout(timerId); timerId = null; }
      hideHoverTip();
      return;
    }
    if (!destroyed) {
      if (isOverviewVisible(doc)) {
        pollDelayMs = 15000;
        renderCards();
        requestSnapshot(false);
      }
      schedulePoll(pollDelayMs);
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

  function onNavEvent() {
    if (destroyed) return;
    if (navCheckTimer) clearTimeout(navCheckTimer);
    navCheckTimer = setTimeout(() => {
      navCheckTimer = null;
      if (!destroyed) syncRouteAndWorkspace(true);
    }, 80);
  }

  function ensureHostMountObserver(doc) {
    if (destroyed || !doc || typeof MutationObserver !== 'function') return;
    const panelHost = doc.querySelector('[data-testid="overview-panel-host"]');
    if (!panelHost) return;
    if (hostMo && hostMoEl === panelHost) return;
    if (hostMo) { try { hostMo.disconnect(); } catch {} hostMo = null; }
    hostMoEl = panelHost;
    hostMo = new MutationObserver(() => {
      if (destroyed || isMutating || doc.hidden) return;
      const panel = doc.querySelector('[data-testid="overview-panel"]');
      if (panel && (panel.getAttribute('data-ag-ov-enhanced') !== '1' || !doc.getElementById(HOST_ID))) {
        renderCards();
      }
    });
    hostMo.observe(panelHost, { childList: true, subtree: false });
  }

  function onSidebarClick(e) {
    if (destroyed) return;
    const t = e?.target;
    if (!t || t.nodeType !== 1) return;
    if (t.closest?.('[data-testid="overview-panel-customize-trigger"]')) {
      const d = getDoc();
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => { if (!destroyed) localizeCustomizeSectionsMenu(d); });
      }
      setTimeout(() => { if (!destroyed) localizeCustomizeSectionsMenu(d); }, 32);
      return;
    }
    if (t.closest?.('button[data-testid="toggle-overview-panel"]')) {
      const doc = getDoc();
      syncStyleHibernation(doc, true);
      ensureHostMountObserver(doc);
      mcpRetryCount = 0;
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => {
          if (destroyed) return;
          renderCards();
          syncStyleHibernation(doc, false);
          if (isOverviewVisible(doc)) refreshHostCapabilities(true);
        });
      }
      return;
    }
    if (t.closest?.('[data-testid="conversation-row-sidebar"], [data-testid="conversation-list-sidebar"], .agy-sidebar-row, .ag-prism-sb-row')) {
      onNavEvent();
    }
  }

  function sync(cfg) {
    destroyed = false;
    activeCfg = Object.assign({}, cfg || {});
    if (!isOn(activeCfg)) { destroy(); return false; }
    const doc = getDoc();
    if (!doc) return false;
    ensureStyle(doc);
    ensureHostMountObserver(doc);
    renderCards();
    syncStyleHibernation(doc, false);
    if (isOverviewVisible(doc)) requestSnapshot(false);
    if (!visBound) {
      doc.addEventListener('visibilitychange', onVisibilityChange);
      visBound = true;
    }
    if (!navBound) {
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('popstate', onNavEvent);
      }
      doc.addEventListener('click', onSidebarClick, { capture: true, passive: true });
      navBound = true;
    }
    const onMut = (muts) => {
      if (isMutating || doc.hidden || isChatStreamOnlyMutations(muts)) return;
      ensureHostMountObserver(doc);
      const routeNow = `${location?.pathname || ''}|${location?.search || ''}`;
      if (routeNow !== lastRouteKey) {
        syncRouteAndWorkspace(true);
        return;
      }
      const panel = doc.querySelector('[data-testid="overview-panel"]');
      let hasMenuMut = false;
      let hasPanelMut = false;
      for (let i = 0; i < muts.length; i++) {
        const m = muts[i];
        const rawTgt = m?.target;
        const tgt = rawTgt && rawTgt.nodeType === 1 ? rawTgt : rawTgt?.parentElement;
        if (!hasMenuMut) {
          if (tgt && tgt.closest?.('.agy-overlay, [role="menu"], [data-radix-popper-content-wrapper]')) {
            hasMenuMut = true;
          } else if (m?.addedNodes && m.addedNodes.length) {
            for (let j = 0; j < m.addedNodes.length; j++) {
              const n = m.addedNodes[j];
              if (n && n.nodeType === 1 && (n.matches?.('.agy-overlay, [role="menu"], [data-radix-popper-content-wrapper]') || n.querySelector?.('.agy-overlay, [role="menu"]'))) {
                hasMenuMut = true;
                break;
              }
            }
          }
        }
        if (panel && !hasPanelMut && tgt && panel.contains(tgt) && !tgt.closest?.(`#${HOST_ID}`)) {
          hasPanelMut = true;
        }
        if (hasMenuMut && hasPanelMut) break;
      }
      if (hasMenuMut) localizeCustomizeSectionsMenu(doc);
      if (!panel) return;
      if (panel.getAttribute('data-ag-ov-enhanced') !== '1' || !doc.getElementById(HOST_ID)) {
        renderCards();
        return;
      }
      if (hasPanelMut) scheduleRender(120);
    };
    const bus = G.__agDomBus || G.__agPrismDomBus;
    if (!busUnsub && !mo && bus && typeof bus.subscribe === 'function') {
      busUnsub = bus.subscribe(onMut, { priority: 'low', throttleMs: 250, skipProse: true });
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
    lastCid = '';
    lastRouteKey = '';
    pollDelayMs = 15000;
    cachedReduxStore = null;
    cachedLsClient = null;
    lastStoreScanAt = 0;
    liveCaps = { loaded: false, ts: 0, mcps: [], pluginCaps: [], skills: [], agents: [] };
    hostCapsInFlight = null;
    if (renderTimer) { clearTimeout(renderTimer); renderTimer = null; }
    if (timerId) { clearTimeout(timerId); timerId = null; }
    if (navCheckTimer) { clearTimeout(navCheckTimer); navCheckTimer = null; }
    if (mcpRetryTimer) { clearTimeout(mcpRetryTimer); mcpRetryTimer = null; }
    mcpRetryCount = 0;
    hideHoverTip();
    closeContextMenu();
    clearLensHover();
    if (lensPanelCleanup) { try { lensPanelCleanup(); } catch {} lensPanelCleanup = null; }
    if (panelTipCleanup) { try { panelTipCleanup(); } catch {} panelTipCleanup = null; }
    if (busUnsub) { try { busUnsub(); } catch {} busUnsub = null; }
    if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    if (hostMo) { try { hostMo.disconnect(); } catch {} hostMo = null; }
    hostMoEl = null;
    pending.clear();
    const doc = getDoc();
    if (doc) {
      if (visBound) {
        doc.removeEventListener('visibilitychange', onVisibilityChange);
        visBound = false;
      }
      if (navBound) {
        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
          window.removeEventListener('popstate', onNavEvent);
        }
        doc.removeEventListener('click', onSidebarClick, true);
        navBound = false;
      }
      try { doc.getElementById(STYLE_ID)?.remove(); } catch {}
      try { doc.getElementById(HOST_ID)?.remove(); } catch {}
      try { doc.getElementById(MODAL_ID)?.remove(); } catch {}
      try { doc.getElementById(TIP_ID)?.remove(); } catch {}
      try { doc.getElementById(MENU_ID)?.remove(); } catch {}
      doc.querySelectorAll('.ag-ov-tile-lbl[data-ag-prism-owned="1"]').forEach((n) => n.remove());
      doc.querySelectorAll('[data-ag-ov-orig-title]').forEach((n) => {
        const orig = n.getAttribute('data-ag-ov-orig-title');
        if (orig) n.setAttribute('title', orig);
        n.removeAttribute('data-ag-ov-orig-title');
        n.removeAttribute('data-ag-ov-ctx');
        n.removeAttribute('data-ag-ov-native-tip');
        n.removeAttribute('data-ag-ov-label');
        n.removeAttribute('data-ag-ov-extra');
      });
      doc.querySelectorAll('[data-ag-ov-native-subagents-hidden]').forEach((n) => n.removeAttribute('data-ag-ov-native-subagents-hidden'));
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
