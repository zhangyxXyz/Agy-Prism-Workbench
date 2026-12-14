// Ch31 Workbench Sidebar Profile Footer (Prism Smooth Progress Bars + Right-Anchored Popover + Code/Chat Background Spinner + Folder Badges, <= 800 lines, 0 innerHTML)
(function (root, factory) {
  try {
    const prev = (typeof window !== 'undefined' && window.__agPrismWbSidebarFooter) || (root && root.__agPrismWbSidebarFooter);
    if (prev && typeof prev.destroy === 'function') prev.destroy();
  } catch {}
  const api = factory(root);
  if (root) root.__agPrismWbSidebarFooter = api;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismWbSidebarFooter = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const STYLE_ID = 'ag-prism-wb-footer-css';
  const FOOTER_ID = 'ag-prism-wb-sidebar-footer';
  const POPOVER_ID = 'ag-prism-wb-quota-popover';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const CSS_TEXT = [
    'html[data-ag-sb-footer="on"] [role="navigation"] [data-testid="settings-button"]{display:none !important;}',
    `#${FOOTER_ID}{display:flex;flex-direction:column;gap:10px;padding:8px 8px 10px;margin:0;background:transparent;border:none;outline:none;user-select:none;font-family:var(--font-sans);--ag-sb-track:rgba(255,255,255,.11);}`,
    `html[data-ag-cs-theme="light"] #${FOOTER_ID}{--ag-sb-track:rgba(20,20,19,.10);}`,
    '.ag-sb-prof-row{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;}',
    '.ag-sb-prof-left{display:flex;align-items:center;gap:9px;min-width:0;flex:1 1 auto;cursor:pointer;}',
    '.ag-sb-avatar{width:28px;height:28px;border-radius:999px;flex-shrink:0;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#2F75C3,#5B8DEF);color:#fff;font-size:12.5px;font-weight:600;}',
    '.ag-sb-avatar img{width:100%;height:100%;object-fit:cover;display:block;}',
    '.ag-sb-prof-meta{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:2px;}',
    '.ag-sb-prof-name-line{display:flex;align-items:center;gap:6px;min-width:0;}',
    '.ag-sb-prof-name{font-size:12.5px;font-weight:550;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--foreground,#ECECEA);}',
    '.ag-sb-plan-pill{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;line-height:1;padding:3px 7px;border-radius:999px;background:rgba(96,165,250,.16);color:#93C5FD;}',
    'html[data-ag-cs-theme="light"] .ag-sb-plan-pill{background:rgba(47,117,195,.12);color:#245FA0;}',
    '.ag-sb-prof-sub{font-size:11px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted-foreground,#8E8D88);}',
    '.ag-sb-gear-btn{appearance:none;border:none;background:transparent;width:28px;height:28px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--muted-foreground,#8E8D88);cursor:pointer;transition:background-color .12s ease,color .12s ease;}',
    '.ag-sb-gear-btn:hover{background:rgba(128,128,128,.14);color:var(--foreground,#ECECEA);}',
    '.ag-sb-bars-wrap{display:flex;flex-direction:column;gap:9px;padding:2px 2px 0;cursor:pointer;}',
    '.ag-sb-meter-item{display:flex;flex-direction:column;gap:4px;font-variant-numeric:tabular-nums;}',
    '.ag-sb-meter-hdr{display:flex;align-items:center;justify-content:space-between;font-size:11.5px;line-height:1.2;}',
    '.ag-sb-meter-left{display:inline-flex;align-items:center;gap:6px;color:var(--muted-foreground,#A6A5A0);font-weight:450;}',
    '.ag-sb-meter-dot{width:6px;height:6px;border-radius:999px;display:inline-block;flex-shrink:0;}',
    '.ag-sb-meter-pct{font-weight:600;color:var(--foreground,#ECECEA);}',
    /* Prism-matched sleek smooth rounded progress bar with optional time-elapsed cursor */
    '.ag-sb-smooth-track{position:relative;height:5px;border-radius:999px;background:var(--ag-sb-track);overflow:visible;}',
    '.ag-sb-smooth-fill{height:100%;border-radius:999px;transition:width .25s ease;}',
    '.ag-sb-smooth-cursor{position:absolute;top:-2px;width:2px;height:9px;border-radius:1px;transform:translateX(-50%);background:rgba(241,245,249,.82);pointer-events:none;}',
    'html[data-ag-cs-theme="light"] .ag-sb-smooth-cursor{background:rgba(15,23,42,.62);}',
    `#${POPOVER_ID}{position:fixed;z-index:9600;width:308px;max-height:min(520px,calc(100vh - 32px));overflow-y:auto;border-radius:13px;padding:12px;font-family:var(--font-sans);font-variant-numeric:tabular-nums;backdrop-filter:blur(20px) saturate(145%);-webkit-backdrop-filter:blur(20px) saturate(145%);background:rgba(24,24,26,.94);border:1px solid rgba(255,255,255,.1);box-shadow:0 16px 40px rgba(0,0,0,.45);color:var(--foreground,#F2F2F5);display:flex;flex-direction:column;gap:9px;--ag-sb-track:rgba(255,255,255,.11);}`,
    `html[data-ag-cs-theme="light"] #${POPOVER_ID}{--ag-sb-track:rgba(20,20,19,.09);background:rgba(255,255,255,.94);border-color:rgba(20,20,19,.1);box-shadow:0 14px 36px rgba(15,15,14,.14);color:#141413;}`,
    '.ag-sb-pop-hdr{display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:600;}',
    '.ag-sb-pop-title{display:inline-flex;align-items:center;gap:6px;}',
    '.ag-sb-qbox{display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:9px;border:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.03);}',
    'html[data-ag-cs-theme="light"] .ag-sb-qbox{border-color:rgba(20,20,19,.07);background:rgba(20,20,19,.025);}',
    '.ag-sb-qrow{display:flex;align-items:center;justify-content:space-between;font-size:11.5px;}',
    '.ag-sb-reset{font-size:10.5px;color:var(--muted-foreground,#94A3B8);}',
    /* Non-overlapping right-aligned badge cluster on inactive Code/Chat tab (zero-flash suppression of .ag-prism-sb-dot) */
    '@keyframes agWbDot4{0%,100%{opacity:.26}25%{opacity:1}55%{opacity:.52}}',
    'html[data-ag-sb-footer="on"] .ag-prism-sb-mode-btn{position:relative !important;}',
    'html[data-ag-sb-footer="on"] .ag-prism-sb-mode-btn .ag-prism-sb-dot{display:none !important;}',
    '.ag-wb-tab-badges{position:static !important;display:inline-flex !important;align-items:center !important;gap:4px !important;margin-left:2px !important;pointer-events:none !important;flex-shrink:0 !important;}',
    '.ag-wb-tab-dot4{display:inline-grid !important;grid-template-columns:repeat(2,3px) !important;grid-template-rows:repeat(2,3px) !important;gap:1.8px !important;color:#60A5FA !important;}',
    'html[data-ag-cs-theme="light"] .ag-wb-tab-dot4{color:#2F75C3 !important;}',
    '.ag-wb-tab-dot4 i{display:block;width:3px;height:3px;border-radius:999px;background:currentColor;animation:agWbDot4 1.15s ease-in-out infinite;}',
    '.ag-wb-tab-dot4 i:nth-child(1){animation-delay:0s;}.ag-wb-tab-dot4 i:nth-child(2){animation-delay:.28s;}.ag-wb-tab-dot4 i:nth-child(4){animation-delay:.56s;}.ag-wb-tab-dot4 i:nth-child(3){animation-delay:.84s;}',
    'html[data-ag-cs-style][data-ag-cs-motion="off"] .ag-wb-tab-dot4 i{animation:none !important;}',
    'html[data-ag-cs-style][data-ag-cs-blur-p="1"] .ag-wb-tab-dot4 i,html[data-ag-cs-style] [data-ag-offscreen="1"] .ag-wb-tab-dot4 i{animation-play-state:paused !important;}',
    '@media (prefers-reduced-motion:reduce){html[data-ag-cs-style]:not([data-ag-cs-ignore-rm="1"]) .ag-wb-tab-dot4 i{animation:none !important;}}',
    '.ag-wb-tab-dot-err,.ag-wb-tab-dot-unread{display:inline-block !important;width:6px !important;height:6px !important;border-radius:999px !important;flex-shrink:0 !important;}',
    '.ag-wb-tab-dot-err{background:#EF4444 !important;box-shadow:0 0 6px rgba(239,68,68,.55) !important;}',
    '.ag-wb-tab-dot-unread{background:#60A5FA !important;box-shadow:0 0 6px rgba(96,165,250,.55) !important;}',
    'html[data-ag-cs-theme="light"] .ag-wb-tab-dot-unread{background:#2F75C3 !important;box-shadow:0 0 5px rgba(47,117,195,.45) !important;}',
    '.ag-cs-folder-badges{display:inline-flex;align-items:center;gap:4px;margin-left:auto;padding-left:6px;flex-shrink:0;}',
    '.ag-cs-fb-dot{display:inline-flex;align-items:center;gap:2px;font-size:10px;font-weight:600;padding:1px 5px;border-radius:999px;}',
    '.ag-cs-fb-dot[data-kind="running"]{background:rgba(59,130,246,.18);color:#60A5FA;}',
    '.ag-cs-fb-dot[data-kind="pending"]{background:rgba(245,158,11,.18);color:#FBBF24;}',
    '.ag-cs-fb-dot[data-kind="unread"]{background:rgba(16,185,129,.18);color:#34D399;}',
  ].join('\n');

  let activeCfg = null;
  let destroyed = false;
  let timerId = null;
  let mo = null;
  let busUnsub = null;
  let syncTimer = null;
  let isMutating = false;
  let lastFooterSig = '';
  let lastPopSig = '';
  let popOpen = false;
  let docListenersBound = false;
  let cachedProfile = { name: '', email: '', avatarUrl: '', tier: '' };
  let lastFiberScanAt = 0;
  let fiberScanCount = 0;
  let rootBfsAttempts = 0;
  let cachedReduxStore = null;
  let cachedCloudSvc = null;
  let reduxSubStore = null;
  let reduxUnsub = null;
  let lastReduxQuotaQueries = null;
  let lastReduxSummaries = null;
  let lastRunningCount = 0;
  let cachedCloudQuota = { at: 0, rawGroups: null };
  let lastCloudRefreshAt = 0;
  let cloudRefreshPending = false;
  let turnEndQuotaTimer = null;
  let lastSpinSummaries = null;
  let lastSpinViews = null;
  let lastSpinActiveId = '';
  let lastSpinFocus = null;
  let lastSpinCounts = null;
  let folderDomDirty = true;

  const isOn = (cfg, key, def = true) => (!cfg || cfg[key] === undefined ? def : cfg[key] !== 'off' && cfg[key] !== false);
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

  function makeGearSvg(doc) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    for (const [k, v] of [['width', '15'], ['height', '15'], ['viewBox', '0 0 24 24'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.8'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) svg.setAttribute(k, v);
    const c = doc.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', '12'); c.setAttribute('cy', '12'); c.setAttribute('r', '3');
    const p = doc.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z');
    svg.appendChild(c); svg.appendChild(p);
    return svg;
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

  function normalizeTierBadge(rawName) {
    const s = String(rawName || '').trim();
    if (!s) return '';
    if (/ultra/i.test(s)) return 'Ultra';
    if (/pro/i.test(s)) return 'Pro';
    if (/enterprise|business/i.test(s)) return 'Enterprise';
    if (/free|basic/i.test(s)) return 'Free';
    return s.replace(/^google\s+ai\s+/i, '').trim().slice(0, 12);
  }

  function scanFiberUserProfile(doc) {
    const out = { name: cachedProfile.name, email: cachedProfile.email, avatarUrl: cachedProfile.avatarUrl, tier: cachedProfile.tier };
    const seen = new Set();
    const isComplete = () => Boolean(out.name && out.email && out.avatarUrl && out.tier && cachedReduxStore);

    const inspectObj = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      if (!cachedReduxStore && typeof obj.getState === 'function' && typeof obj.dispatch === 'function') {
        cachedReduxStore = obj;
      }
      if (!cachedCloudSvc && typeof obj.retrieveUserQuotaSummary === 'function') {
        cachedCloudSvc = obj;
      }
      if (!out.tier && obj.userTier && typeof obj.userTier === 'object' && typeof obj.userTier.name === 'string' && obj.userTier.name.trim()) {
        out.tier = normalizeTierBadge(obj.userTier.name);
      }
      const em = (typeof obj.email === 'string' && obj.email.includes('@') && obj.email.trim()) ||
        (typeof obj.userEmail === 'string' && obj.userEmail.includes('@') && obj.userEmail.trim()) || '';
      if (!out.email && em) out.email = em;
      const av =
        (typeof obj.profilePictureUrl === 'string' && obj.profilePictureUrl.trim()) ||
        (typeof obj.profilePicture === 'string' && obj.profilePicture.trim()) ||
        (typeof obj.photoUrl === 'string' && obj.photoUrl.trim()) ||
        (typeof obj.avatarUrl === 'string' && obj.avatarUrl.trim()) ||
        (typeof obj.picture === 'string' && obj.picture.trim()) || '';
      if (!out.avatarUrl && av && (/^https?:|^data:image\//.test(av))) out.avatarUrl = av;
      if (!out.name && (em || av || obj.userTier)) {
        const nm =
          (typeof obj.name === 'string' && obj.name.trim()) ||
          (typeof obj.displayName === 'string' && obj.displayName.trim()) ||
          (typeof obj.fullName === 'string' && obj.fullName.trim()) || '';
        if (nm && !nm.includes('@')) out.name = nm;
      }
    };

    const walkObj = (obj, depth) => {
      if (isComplete() || !obj || typeof obj !== 'object' || depth > 5 || seen.has(obj)) return;
      if (obj instanceof Node || obj instanceof Window) return;
      seen.add(obj);
      try { inspectObj(obj); } catch {}
      if (isComplete()) return;
      if (typeof obj.getState === 'function') {
        try { walkObj(obj.getState(), depth + 1); } catch {}
      }
      let keys = [];
      try { keys = Object.keys(obj).slice(0, 64); } catch {}
      for (let i = 0; i < keys.length && !isComplete(); i++) {
        try {
          const v = obj[keys[i]];
          if (v && typeof v === 'object') walkObj(v, depth + 1);
        } catch {}
      }
    };

    const inspectFiber = (fiber) => {
      if (!fiber || isComplete()) return;
      walkObj(fiber.memoizedProps, 0);
      if (!isComplete()) walkObj(fiber.memoizedState, 0);
      for (let dep = fiber.dependencies && fiber.dependencies.firstContext; dep && !isComplete(); dep = dep.next) {
        walkObj(dep.memoizedValue, 0);
      }
    };

    try {
      const seeds = [
        doc.querySelector('#antigravity\\.agentSidePanelInputBox'),
        doc.querySelector('[data-testid="agent-input-box"]'),
        doc.querySelector('[contenteditable="true"]'),
        doc.querySelector('[role="navigation"]'),
        doc.querySelector('button[data-testid="settings-button"]'),
      ].filter(Boolean);

      for (const seed of seeds) {
        if (isComplete()) break;
        const fk = Object.keys(seed).find((k) => k.startsWith('__reactFiber') || k.startsWith('__reactContainer'));
        let cur = fk ? seed[fk] : null;
        for (let step = 0; step < 55 && cur && !isComplete(); step++, cur = cur.return) {
          inspectFiber(cur);
          if (!isComplete() && cur.alternate) inspectFiber(cur.alternate);
        }
      }

      if (!isComplete() && (!cachedReduxStore || rootBfsAttempts < 2)) {
        rootBfsAttempts += 1;
        const root = doc.getElementById('root');
        const rfk = root && Object.keys(root).find((k) => k.startsWith('__reactContainer') || k.startsWith('__reactFiber'));
        if (rfk && root[rfk]) {
          const q = [root[rfk]];
          const visited = new Set();
          while (q.length && visited.size < 500 && !isComplete()) {
            const node = q.shift();
            if (!node || visited.has(node)) continue;
            visited.add(node);
            inspectFiber(node);
            if (node.child && !visited.has(node.child)) q.push(node.child);
            if (node.sibling && !visited.has(node.sibling)) q.push(node.sibling);
          }
        }
      }
    } catch {}
    return out;
  }

  function extractUserProfile(doc) {
    const shared = (G.__agPrismWbHostRefs = G.__agPrismWbHostRefs || {});
    if (!cachedReduxStore && shared.store) cachedReduxStore = shared.store;
    const now = Date.now();
    const missing = !cachedProfile.name || !cachedProfile.email || !cachedProfile.avatarUrl || !cachedProfile.tier;
    const hasIdentity = Boolean(cachedProfile.email || cachedProfile.name);
    const exhausted = Boolean(cachedReduxStore && (fiberScanCount >= 4 || (hasIdentity && fiberScanCount >= 1)));
    const cooldown = cachedReduxStore ? 30000 : 4000;
    if (missing && !exhausted && now - lastFiberScanAt > cooldown) {
      lastFiberScanAt = now;
      fiberScanCount += 1;
      cachedProfile = scanFiberUserProfile(doc);
      if (cachedReduxStore && !shared.store) shared.store = cachedReduxStore;
    }

    let { name, email, avatarUrl, tier } = cachedProfile;
    try {
      if (!avatarUrl) {
        const img = doc.querySelector('img[src*="googleusercontent"], img[src*="ggpht"], [data-testid="user-avatar"] img');
        if (img && img.src) { avatarUrl = String(img.src); cachedProfile.avatarUrl = avatarUrl; }
      }
      if (!name) {
        const greet = doc.querySelector('.agy-home h1, .agy-home h2');
        const m = greet && greet.textContent && greet.textContent.match(/(?:Welcome back|Hello there|Hi),?\s+([^.!?,\n]+)/i);
        if (m && m[1]) { name = m[1].trim(); cachedProfile.name = name; }
      }
    } catch {}

    if (!name && email) name = email.split('@')[0];
    if (!name) name = 'Antigravity';
    const initial = (name.trim().charAt(0) || 'A').toUpperCase();
    return { name, email, avatarUrl, tier, initial };
  }

  function fmtUsedPct(raw) {
    const v = Math.max(0, Math.min(100, Number(raw) || 0));
    if (v <= 0) return '0';
    if (v < 10) return Number(v.toFixed(1)).toString();
    return String(Math.round(v));
  }

  function usedRawFromWin(win) {
    if (!win || typeof win !== 'object') return null;
    if (Number.isFinite(Number(win.remaining))) return Math.max(0, Math.min(100, (1 - Number(win.remaining)) * 100));
    if (Number.isFinite(Number(win.usedPercent))) return Math.max(0, Math.min(100, Number(win.usedPercent)));
    if (Number.isFinite(Number(win.remainingPct))) return Math.max(0, Math.min(100, 100 - Number(win.remainingPct)));
    return null;
  }

  function computeElapsedPct(resetAt, windowMs) {
    if (!resetAt || !windowMs) return null;
    const ts = typeof resetAt === 'number' ? resetAt : Date.parse(String(resetAt));
    if (!Number.isFinite(ts)) return null;
    const remMs = ts - Date.now();
    if (remMs <= 0 || remMs > windowMs) return null;
    return Math.max(0, Math.min(100, Math.round((1 - remMs / windowMs) * 100)));
  }

  function formatResetLabel(resetAt, zh) {
    if (!resetAt) return '';
    const ts = typeof resetAt === 'number' ? resetAt : Date.parse(String(resetAt));
    if (!Number.isFinite(ts)) return '';
    const diffMs = ts - Date.now();
    if (diffMs <= 0) return zh ? '\u5373\u5c06\u91cd\u7f6e' : 'Resets soon';
    const mins = Math.ceil(diffMs / 60000);
    if (mins < 60) return zh ? `${mins} \u5206\u949f\u540e\u91cd\u7f6e` : `Resets in ${mins}m`;
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    if (hours < 24) return zh ? `${hours} \u5c0f\u65f6 ${remMins} \u5206\u540e\u91cd\u7f6e` : `Resets in ${hours}h ${remMins}m`;
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    return zh ? `${days} \u5929 ${remHours} \u5c0f\u65f6\u540e\u91cd\u7f6e` : `Resets in ${days}d ${remHours}h`;
  }

  function quotaColor(usedRaw) {
    if (usedRaw >= 90) return '#EF4444';
    if (usedRaw >= 75) return '#F59E0B';
    return '#4285F4';
  }

  function quotaGradient(usedRaw) {
    if (usedRaw >= 90) return 'linear-gradient(90deg,#EF4444,#F87171)';
    if (usedRaw >= 75) return 'linear-gradient(90deg,#D97706,#F59E0B)';
    return 'linear-gradient(90deg,#3B82F6,#60A5FA)';
  }

  function makeSmoothBar(doc, usedRaw, elapsedPct) {
    const track = mk(doc, 'div', 'ag-sb-smooth-track');
    const fill = mk(doc, 'div', 'ag-sb-smooth-fill');
    fill.style.width = `${Math.max(0, Math.min(100, usedRaw))}%`;
    fill.style.background = quotaGradient(usedRaw);
    track.appendChild(fill);
    if (elapsedPct !== null && elapsedPct >= 0 && elapsedPct <= 100) {
      const cur = mk(doc, 'span', 'ag-sb-smooth-cursor');
      cur.style.left = `${elapsedPct}%`;
      track.appendChild(cur);
    }
    return track;
  }

  function parseProtoResetMs(raw) {
    if (!raw) return NaN;
    if (typeof raw === 'number' || typeof raw === 'bigint') {
      const n = Number(raw);
      return Number.isFinite(n) && n > 0 ? (n > 1e11 ? n : n * 1000) : NaN;
    }
    if (typeof raw === 'string') return Date.parse(raw);
    if (typeof raw === 'object' && raw.seconds !== undefined) {
      const s = Number(raw.seconds);
      const ns = Number(raw.nanos || 0);
      return Number.isFinite(s) && s > 0 ? s * 1000 + Math.floor((Number.isFinite(ns) ? ns : 0) / 1e6) : NaN;
    }
    return NaN;
  }

  function classifyQuotaGroup(idRaw, nameRaw) {
    const id = String(idRaw || '').toLowerCase();
    const rawName = String(nameRaw || '').toLowerCase();
    const label =
      (id === 'claude' || /claude|anthropic|gpt|openai/.test(rawName)) ? 'Claude/GPT'
      : (id === 'gemini-argon' || /argon/.test(rawName)) ? 'Gemini (Argon)'
      : (id === 'gemini' || /gemini|google|neon|orchestrator|carbon|hydrogen/.test(rawName)) ? 'Gemini'
      : (String(nameRaw || idRaw || '').trim() || 'Quota');
    const kind = label === 'Claude/GPT' ? 'claude' : label === 'Gemini' ? 'gemini' : (id || label.toLowerCase());
    return { id, kind, label };
  }

  function normalizeRawQuotaGroups(rawList, zh) {
    const H5 = 5 * 3600 * 1000;
    const W7 = 7 * 24 * 3600 * 1000;
    if (!Array.isArray(rawList) || !rawList.length) return [];
    const now = Date.now();
    const groupsOut = [];
    for (const rawG of rawList) {
      if (!rawG || typeof rawG !== 'object') continue;
      const { id, kind, label } = classifyQuotaGroup(rawG.id || rawG.groupId || '', rawG.displayName || rawG.name || '');
      const rawBuckets = Array.isArray(rawG.buckets) ? rawG.buckets : [];
      let b5 = null;
      let bw = null;
      for (const b of rawBuckets) {
        if (!b || typeof b !== 'object') continue;
        const remObj = b.remaining && typeof b.remaining === 'object' ? b.remaining : null;
        const rawFrac = b.remainingFraction !== undefined
          ? b.remainingFraction
          : (remObj?.case === 'remainingFraction' ? remObj.value : remObj?.remainingFraction ?? (typeof b.remaining === 'number' ? b.remaining : undefined));
        const frac = rawFrac !== undefined && rawFrac !== null && rawFrac !== '' ? Number(rawFrac) : NaN;
        if (!Number.isFinite(frac) || frac < 0 || frac > 1) continue;
        const resetMs = parseProtoResetMs(b.resetTime ?? b.resetAt);
        const winHint = `${b.window || ''} ${b.bucketId || ''} ${b.displayName || ''}`.toLowerCase();
        const isWeekly = /week|7d|7_days/.test(winHint) || (!/5\s*h|five_?hour/.test(winHint) && Number.isFinite(resetMs) && resetMs - now > 12 * 3600 * 1000);
        const spanMs = isWeekly ? W7 : H5;
        const usedRaw = Math.max(0, Math.min(100, (1 - frac) * 100));
        const resetVal = Number.isFinite(resetMs) ? resetMs : null;
        const entry = {
          winKey: isWeekly ? 'weekly' : '5h',
          winTag: isWeekly ? (zh ? '\u6bcf\u5468' : 'Weekly') : '5h',
          usedRaw,
          usedStr: fmtUsedPct(usedRaw),
          disabled: b.disabled === true,
          elapsedPct: computeElapsedPct(resetVal, spanMs),
          resetTxt: formatResetLabel(resetVal, zh),
        };
        if (isWeekly) { if (!bw || (bw.disabled && !entry.disabled)) bw = entry; }
        else { if (!b5 || (b5.disabled && !entry.disabled)) b5 = entry; }
      }
      const buckets = [b5, bw].filter(Boolean);
      if (buckets.length) groupsOut.push({ id, kind, label, buckets });
    }
    return groupsOut;
  }

  function readReduxQuotaModel(zh) {
    const empty = { at: 0, groups: [] };
    try {
      const store = cachedReduxStore || G.__agPrismWbHostRefs?.store || null;
      const queries = store && typeof store.getState === 'function' ? store.getState()?.modelQuotaApi?.queries : null;
      if (!queries || typeof queries !== 'object') return empty;
      let best = null;
      let bestScore = -1;
      let bestAt = 0;
      for (const k of Object.keys(queries)) {
        const q = queries[k];
        if (!q || typeof q !== 'object' || q.status !== 'fulfilled' || !Array.isArray(q.data?.groups) || !q.data.groups.length) continue;
        const isExact = q.endpointName === 'getModelQuota' || /getModelQuota/i.test(k);
        const ft = Number(q.fulfilledTimeStamp || 0);
        const safeFt = Number.isFinite(ft) && ft > 0 ? ft : 0;
        const score = (isExact ? 1e15 : 0) + safeFt;
        if (score > bestScore) { bestScore = score; best = q.data.groups; bestAt = safeFt; }
      }
      if (!best) return empty;
      return { at: bestAt, groups: normalizeRawQuotaGroups(best, zh) };
    } catch {
      return empty;
    }
  }

  function findCloudSvc(doc) {
    if (cachedCloudSvc && typeof cachedCloudSvc.retrieveUserQuotaSummary === 'function') return cachedCloudSvc;
    const shared = G.__agPrismWbHostRefs;
    if (shared?.cloudCodeService && typeof shared.cloudCodeService.retrieveUserQuotaSummary === 'function') {
      cachedCloudSvc = shared.cloudCodeService;
      return cachedCloudSvc;
    }
    try {
      const refBox = G.__agPrismCloudSvcRef;
      const deref = refBox && (typeof refBox.r?.deref === 'function' ? refBox.r.deref() : refBox.r || refBox);
      if (deref && typeof deref.retrieveUserQuotaSummary === 'function') {
        cachedCloudSvc = deref;
        if (shared) shared.cloudCodeService = deref;
        return cachedCloudSvc;
      }
    } catch {}
    try {
      if (!doc || typeof doc.querySelectorAll !== 'function') return null;
      const seeds = doc.querySelectorAll('[data-testid="agent-input-box"], [data-testid="new-conversation-button"], [role="navigation"]');
      for (let i = 0; i < seeds.length; i++) {
        const el = seeds[i];
        const fk = el && Object.keys(el).find((k) => k.startsWith('__reactFiber'));
        for (let f = fk && el[fk], d = 0; f && d < 60; f = f.return, d++) {
          const mp = f.memoizedProps;
          const cand = mp?.cloudCodeService || mp?.core?.cloudCodeService || mp?.value?.cloudCodeService || mp?.value?.core?.cloudCodeService;
          if (cand && typeof cand.retrieveUserQuotaSummary === 'function') {
            cachedCloudSvc = cand;
            if (shared) shared.cloudCodeService = cand;
            return cachedCloudSvc;
          }
          for (let dep = f.dependencies && f.dependencies.firstContext; dep; dep = dep.next) {
            const mv = dep.memoizedValue;
            const c2 = mv?.cloudCodeService || mv?.core?.cloudCodeService || mv?.value?.cloudCodeService || mv?.value?.core?.cloudCodeService;
            if (c2 && typeof c2.retrieveUserQuotaSummary === 'function') {
              cachedCloudSvc = c2;
              if (shared) shared.cloudCodeService = c2;
              return cachedCloudSvc;
            }
          }
        }
      }
    } catch {}
    return null;
  }

  function triggerPassiveQuotaRefresh(cooldownMs = 60000) {
    const doc = getDoc();
    if (destroyed || cloudRefreshPending || !doc || doc.hidden) return false;
    const now = Date.now();
    if (now - lastCloudRefreshAt < cooldownMs) return false;
    const cloud = findCloudSvc(doc);
    if (!cloud) return false;
    cloudRefreshPending = true;
    lastCloudRefreshAt = now;
    Promise.resolve()
      .then(() => cloud.retrieveUserQuotaSummary(false))
      .then((rawQs) => {
        if (destroyed) return;
        const rawGroups = (rawQs && Array.isArray(rawQs.groups) && rawQs.groups) || (rawQs && rawQs.response && Array.isArray(rawQs.response.groups) && rawQs.response.groups) || null;
        if (!rawGroups || !rawGroups.length) return;
        const ts = Date.now();
        cachedCloudQuota = { at: ts, rawGroups };
        try {
          const prevLazy = G.__agPrismLazyQuota;
          const nextLazy = {
            at: ts,
            attemptAt: ts,
            email: cachedProfile.email || prevLazy?.email || '',
            summary: { groups: rawGroups },
            sig: prevLazy?.sig,
            traj: prevLazy?.traj,
          };
          Object.defineProperty(G, '__agPrismLazyQuota', { value: nextLazy, configurable: true, writable: true, enumerable: false });
        } catch {}
        scheduleSync(30);
      })
      .catch(() => {})
      .finally(() => { cloudRefreshPending = false; });
    return true;
  }

  function countRunningSummaries(summaries) {
    if (!summaries || typeof summaries !== 'object') return 0;
    let running = 0;
    for (const cid of Object.keys(summaries)) {
      const s = summaries[cid];
      if (!s || s.killed || s.archived) continue;
      const stNum = typeof s.status === 'number' ? s.status : -1;
      const stStr = String(s.status || s.runStatus || s.cascadeStatus || '').toUpperCase();
      if (stNum === 2 || stNum === 3 || stNum === 4 || Boolean(s.hasRunningSubagents) || stStr.includes('RUNNING') || s.isRunning === true) {
        running += 1;
      }
    }
    return running;
  }

  function readLiveQuotaModel(zh) {
    const H5 = 5 * 3600 * 1000;
    const W7 = 7 * 24 * 3600 * 1000;
    const snapGroups = [];
    let snapAt = 0;
    try {
      const snap = G.__agPrismTelemetry?.getLatestSnapshot?.() || null;
      const parsedAt = snap?.quotaUpdatedAt ? Date.parse(String(snap.quotaUpdatedAt)) : NaN;
      if (Number.isFinite(parsedAt) && parsedAt > 0) snapAt = parsedAt;
      const groups = Array.isArray(snap?.groups) ? snap.groups : [];
      for (const g of groups) {
        const { id, kind, label } = classifyQuotaGroup(g?.id, g?.name);
        const wins = g?.windows || {};
        const w5 = wins['5h'] || wins.fiveHour || null;
        const ww = wins.weekly || wins.week || null;
        const buckets = [];
        const pushWin = (winKey, winTag, w, spanMs) => {
          const u = usedRawFromWin(w);
          if (u !== null) buckets.push({ winKey, winTag, usedRaw: u, usedStr: fmtUsedPct(u), disabled: Boolean(w?.disabled), elapsedPct: computeElapsedPct(w?.resetAt, spanMs), resetTxt: formatResetLabel(w?.resetAt, zh) });
        };
        pushWin('5h', '5h', w5, H5);
        pushWin('weekly', zh ? '\u6bcf\u5468' : 'Weekly', ww, W7);
        if (buckets.length) snapGroups.push({ id, kind, label, buckets });
      }
    } catch {}
    const rx = readReduxQuotaModel(zh);
    const cloudGroups = cachedCloudQuota.rawGroups ? normalizeRawQuotaGroups(cachedCloudQuota.rawGroups, zh) : [];
    const candidates = [
      { at: cachedCloudQuota.at, groups: cloudGroups },
      { at: rx.at, groups: rx.groups },
      { at: snapAt, groups: snapGroups },
    ].filter((c) => c.groups.length > 0);
    if (!candidates.length) return [];
    candidates.sort((a, b) => b.at - a.at);
    return candidates[0].groups;
  }

  function ensureReduxQuotaSub() {
    const store = cachedReduxStore || G.__agPrismWbHostRefs?.store || null;
    if (!store || typeof store.subscribe !== 'function' || store === reduxSubStore) return;
    if (reduxUnsub) { try { reduxUnsub(); } catch {} reduxUnsub = null; }
    reduxSubStore = store;
    try {
      const st = store.getState?.();
      lastReduxQuotaQueries = st?.modelQuotaApi?.queries || null;
      lastReduxSummaries = st?.trajectorySummaries?.summaries || null;
      lastRunningCount = countRunningSummaries(lastReduxSummaries);
    } catch {
      lastReduxQuotaQueries = null;
      lastReduxSummaries = null;
      lastRunningCount = 0;
    }
    try {
      reduxUnsub = store.subscribe(() => {
        if (destroyed) return;
        try {
          const st = store.getState?.();
          const q = st?.modelQuotaApi?.queries || null;
          if (q !== lastReduxQuotaQueries) {
            lastReduxQuotaQueries = q;
            if (!getDoc()?.hidden) scheduleSync(60);
          }
          const sums = st?.trajectorySummaries?.summaries || null;
          if (sums !== lastReduxSummaries) {
            lastReduxSummaries = sums;
            const nowRun = countRunningSummaries(sums);
            const finished = lastRunningCount > 0 && nowRun < lastRunningCount;
            lastRunningCount = nowRun;
            if (finished && !getDoc()?.hidden) {
              if (turnEndQuotaTimer) clearTimeout(turnEndQuotaTimer);
              turnEndQuotaTimer = setTimeout(() => {
                turnEndQuotaTimer = null;
                triggerPassiveQuotaRefresh(60000);
              }, 1800);
            }
          }
        } catch {}
      });
    } catch {
      reduxUnsub = null;
    }
  }

  function pickCompactRows(groups) {
    const ordered = [];
    const primaryGemini = groups.find((g) => g.kind === 'gemini');
    const primaryClaude = groups.find((g) => g.kind === 'claude');
    if (primaryGemini) ordered.push(primaryGemini);
    if (primaryClaude && primaryClaude !== primaryGemini) ordered.push(primaryClaude);
    for (const g of groups) {
      if (ordered.length >= 2) break;
      if (!ordered.includes(g)) ordered.push(g);
    }
    const rows = [];
    for (const g of ordered) {
      const b5 = g.buckets.find((b) => b.winKey === '5h' && !b.disabled);
      const bw = g.buckets.find((b) => b.winKey === 'weekly');
      const pick = b5 || bw || g.buckets[0];
      if (pick) rows.push({ label: g.label, ...pick });
      if (rows.length >= 2) break;
    }
    return rows;
  }

  // Inactive Code/Chat tab badges (replaces overlapping .ag-prism-sb-dot):
  // running -> 2x2 blue spinner; error -> red dot OR completed-unread -> blue dot (red overrides blue; never overlap)
  function syncInactiveModeTabSpinner(doc) {
    try {
      const protoSec = (ts) => (!ts ? 0 : typeof ts === 'number' ? (ts > 1e12 ? ts / 1000 : ts) : (Number(ts.seconds) || 0));
      const hasIdx = (idx, id) => Boolean(idx && id && (typeof idx.has === 'function' ? idx.has(id) : Array.isArray(idx) ? idx.includes(id) : Object.prototype.hasOwnProperty.call(idx, id)));
      const idxSz = (idx) => (!idx ? 0 : typeof idx.size === 'number' ? idx.size : Array.isArray(idx) ? idx.length : Object.keys(idx).length);
      const counts = { code: { running: 0, error: 0, unread: 0 }, chat: { running: 0, error: 0, unread: 0 } };
      let hasRedux = false;
      if (cachedReduxStore && typeof cachedReduxStore.getState === 'function') {
        const st = cachedReduxStore.getState();
        const tsRoot = st?.trajectorySummaries;
        const summaries = tsRoot?.summaries;
        if (summaries && typeof summaries === 'object') {
          hasRedux = true;
          const idxs = tsRoot.indexes || {};
          const sbSz = idxSz(idxs.sidebar);
          const activeId = st?.conversation?.activeConversationId || st?.conversation?.currentConversationId || '';
          const localViews = st?.conversation?.localLastViewedTimes || {};
          const hasFocus = typeof doc.hasFocus === 'function' ? doc.hasFocus() : true;
          if (
            lastSpinCounts &&
            summaries === lastSpinSummaries &&
            localViews === lastSpinViews &&
            activeId === lastSpinActiveId &&
            hasFocus === lastSpinFocus
          ) {
            counts.code = lastSpinCounts.code;
            counts.chat = lastSpinCounts.chat;
          } else {
            const sbOwnerFn =
              typeof G.__agPrismWbChat?.getSessionOwnerMode === 'function'
                ? G.__agPrismWbChat.getSessionOwnerMode
                : typeof G.__agPrismSidebar?.getSessionOwnerMode === 'function'
                  ? G.__agPrismSidebar.getSessionOwnerMode
                  : null;
            for (const cid of Object.keys(summaries)) {
              const s = summaries[cid];
              if (!s || s.archived || s.annotations?.archived || hasIdx(idxs.archived, cid)) continue;
              const tt = s.trajectoryType;
              if (tt === 'SIDE_QUESTION' || tt === 'COMMIT_MESSAGE_GENERATION' || tt === 2 || tt === 3) continue;
              const meta = s.trajectoryMetadata;
              if (meta?.parentConversationId || meta?.isBattleModeFork || meta?.sourceMetadata?.hideFromConversationList) continue;
              if (sbSz > 0 && !s.annotations?.pinned && !hasIdx(idxs.pinned, cid) && !hasIdx(idxs.sidebar, cid)) continue;
              const pid = s.projectId || meta?.projectId || '';
              const isChat = sbOwnerFn
                ? sbOwnerFn(cid) === 'chat'
                : !Boolean(s.workspaces?.length || meta?.workspaces?.length || (pid && pid !== 'outside-of-project'));
              const bucket = isChat ? counts.chat : counts.code;
              const stNum = typeof s.status === 'number' ? s.status : -1;
              const stStr = String(s.status || s.runStatus || s.cascadeStatus || '').toUpperCase();
              const isRunning = !s.killed && (stNum === 2 || stNum === 3 || stNum === 4 || Boolean(s.hasRunningSubagents) || ((stNum === 0 || stNum === 1) && Boolean(s.notFullyIdle)) || stStr.includes('RUNNING') || s.isRunning === true);
              const marked = Boolean(s.annotations?.markedAsUnread);
              const lastMod = protoSec(s.lastModifiedTime);
              const lastView = Math.max(protoSec(s.annotations?.lastUserViewTime), protoSec(localViews[cid]));
              const isUnviewed = marked || (!(activeId === cid && hasFocus) && lastMod > 0 && lastMod > lastView);
              const isError = (stNum === 5 || stNum === 6 || stStr.includes('ERROR') || stStr.includes('FAIL') || Boolean(s.error || s.lastError || s.errorMessage)) && (isUnviewed || lastMod === 0);
              if (isRunning) bucket.running += 1;
              else if (isError) bucket.error += 1;
              else if (!s.notFullyIdle && isUnviewed) bucket.unread += 1;
            }
            lastSpinSummaries = summaries;
            lastSpinViews = localViews;
            lastSpinActiveId = activeId;
            lastSpinFocus = hasFocus;
            lastSpinCounts = { code: Object.assign({}, counts.code), chat: Object.assign({}, counts.chat) };
          }
        }
      }
      const nav = doc.querySelector('[role="navigation"], .bg-sidebar');
      if (!nav) return;
      let codeBtn = nav.querySelector('button[data-mode-btn="code"]');
      let chatBtn = nav.querySelector('button[data-mode-btn="chat"]');
      if (!codeBtn || !chatBtn) {
        for (const b of Array.from(nav.querySelectorAll('button, [role="tab"]')).slice(0, 16)) {
          const txt = (b.textContent || '').replace(/\s+/g, ' ').trim();
          if (!codeBtn && (/^(Code|Work)$/i.test(txt) || /\bCode\b/i.test(txt))) codeBtn = b;
          else if (!chatBtn && (/^Chat(\s*BETA)?$/i.test(txt) || /\bChat\b/i.test(txt))) chatBtn = b;
        }
      }
      const isChatRoute = /^\/chat\b/i.test(String(location?.pathname || '')) || doc.documentElement?.getAttribute('data-ag-wb-mode') === 'chat' || doc.documentElement?.getAttribute('data-ag-prism-mode') === 'chat';
      const applyState = (btn, stat, tabKind) => {
        if (!btn) return;
        const isActive = btn.hasAttribute('data-active')
          ? btn.getAttribute('data-active') === '1' || btn.getAttribute('data-active') === 'true'
          : ((tabKind === 'chat' ? isChatRoute : !isChatRoute) || btn.getAttribute('aria-selected') === 'true' || btn.getAttribute('aria-current') === 'page');
        if (isActive || !hasRedux) {
          if (btn.__agWbTabSig !== 'off') {
            btn.__agWbTabSig = 'off';
            btn.removeAttribute('data-ag-wb-tab-managed');
            btn.querySelectorAll('.ag-wb-tab-badges').forEach((n) => n.remove());
          }
          return;
        }
        if (btn.getAttribute('data-ag-wb-tab-managed') !== '1') btn.setAttribute('data-ag-wb-tab-managed', '1');
        const showRun = stat.running > 0;
        const dotKind = stat.error > 0 ? 'err' : (stat.unread > 0 ? 'unread' : '');
        const sig = `${showRun ? 1 : 0}:${dotKind}`;
        if (btn.__agWbTabSig === sig) return;
        btn.__agWbTabSig = sig;
        btn.querySelectorAll('.ag-wb-tab-badges').forEach((n) => n.remove());
        if (!showRun && !dotKind) return;
        const wrap = mk(doc, 'span', 'ag-wb-tab-badges');
        wrap.setAttribute('data-ag-prism-owned', '1');
        wrap.setAttribute('aria-hidden', 'true');
        if (showRun) {
          const sp = mk(doc, 'span', 'ag-wb-tab-dot4');
          for (let i = 0; i < 4; i++) sp.appendChild(mk(doc, 'i'));
          wrap.appendChild(sp);
        }
        if (dotKind) wrap.appendChild(mk(doc, 'span', dotKind === 'err' ? 'ag-wb-tab-dot-err' : 'ag-wb-tab-dot-unread'));
        btn.appendChild(wrap);
      };
      applyState(codeBtn, counts.code, 'code');
      applyState(chatBtn, counts.chat, 'chat');
    } catch {}
  }

  function quotaPopSig(groups) {
    return groups.map((g) => `${g.label}:${g.buckets.map((b) => `${b.winTag}=${b.usedStr}:${b.disabled ? 1 : 0}:${b.elapsedPct}`).join(',')}`).join('|');
  }

  function closePopover(doc) {
    popOpen = false;
    lastPopSig = '';
    try { doc?.getElementById?.(POPOVER_ID)?.remove?.(); } catch {}
  }

  function renderQuotaPopover(doc) {
    closePopover(doc);
    popOpen = true;
    const zh = isZhDoc(doc);
    const profile = extractUserProfile(doc);
    const groups = readLiveQuotaModel(zh);
    lastPopSig = quotaPopSig(groups);
    const pop = mk(doc, 'div');
    pop.id = POPOVER_ID;
    pop.setAttribute('data-ag-prism-owned', '1');
    pop.setAttribute('data-ag-no-i18n', '1');

    const sb = doc.querySelector('[role="navigation"]');
    const card = doc.getElementById(FOOTER_ID);
    const rect = sb ? sb.getBoundingClientRect() : (card ? card.getBoundingClientRect() : null);
    pop.style.left = rect ? `${Math.round(rect.right + 10)}px` : '268px';
    pop.style.bottom = '12px';

    const hdr = mk(doc, 'div', 'ag-sb-pop-hdr');
    const ttl = mk(doc, 'div', 'ag-sb-pop-title');
    ttl.appendChild(mk(doc, 'span', '', zh ? '\u5957\u9910\u914d\u989d' : 'Plan Quotas'));
    if (profile.tier) ttl.appendChild(mk(doc, 'span', 'ag-sb-plan-pill', profile.tier));
    const closeBtn = mk(doc, 'button', 'ag-sb-gear-btn', '\u00d7');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closePopover(doc); });
    hdr.appendChild(ttl);
    hdr.appendChild(closeBtn);
    pop.appendChild(hdr);

    if (!groups.length) {
      pop.appendChild(mk(doc, 'div', 'ag-sb-reset', zh ? '\u6682\u65e0\u5b9e\u65f6\u914d\u989d\u6570\u636e' : 'No live quota data yet'));
    } else {
      for (const g of groups) {
        for (const b of g.buckets) {
          const box = mk(doc, 'div', 'ag-sb-qbox');
          const row = mk(doc, 'div', 'ag-sb-qrow');
          const col = quotaColor(b.usedRaw);
          const left = mk(doc, 'span', 'ag-sb-meter-left');
          const dot = mk(doc, 'i', 'ag-sb-meter-dot');
          dot.style.background = col;
          left.appendChild(dot);
          left.appendChild(doc.createTextNode(`${g.label} \u00b7 ${b.winTag}`));
          row.appendChild(left);
          row.appendChild(mk(doc, 'span', 'ag-sb-meter-pct', b.disabled ? (zh ? '\u5df2\u6682\u505c' : 'Paused') : `${b.usedStr}% ${zh ? '\u5df2\u7528' : 'used'}`));
          box.appendChild(row);
          box.appendChild(makeSmoothBar(doc, b.usedRaw, b.elapsedPct));
          if (b.resetTxt) box.appendChild(mk(doc, 'div', 'ag-sb-reset', b.resetTxt));
          pop.appendChild(box);
        }
      }
    }

    doc.body.appendChild(pop);
  }

  function resolveFooterHost(doc) {
    const nav = doc.querySelector('[role="navigation"]');
    if (nav && nav.lastElementChild) return nav.lastElementChild;
    const settingsBtn = doc.querySelector('button[data-testid="settings-button"]');
    if (settingsBtn && settingsBtn.parentElement) return settingsBtn.parentElement;
    return doc.querySelector('.bg-sidebar, aside');
  }

  function syncSidebarFooter(doc) {
    if (!isOn(activeCfg, 'wbSidebarFooter', true)) {
      doc.documentElement?.removeAttribute('data-ag-sb-footer');
      try { doc.getElementById(FOOTER_ID)?.remove(); } catch {}
      closePopover(doc);
      return;
    }
    if (doc.documentElement && doc.documentElement.getAttribute('data-ag-sb-footer') !== 'on') {
      doc.documentElement.setAttribute('data-ag-sb-footer', 'on');
    }
    const staleFooter = doc.getElementById(FOOTER_ID);
    if (staleFooter && staleFooter.style.display === 'none') staleFooter.style.removeProperty('display');

    const host = resolveFooterHost(doc);
    if (!host) return;

    const zh = isZhDoc(doc);
    const profile = extractUserProfile(doc);
    ensureReduxQuotaSub();
    const groups = readLiveQuotaModel(zh);
    const rows = pickCompactRows(groups);
    const popSig = quotaPopSig(groups);
    if (popOpen && popSig !== lastPopSig) {
      lastPopSig = popSig;
      renderQuotaPopover(doc);
    }
    const avSig = profile.avatarUrl ? `${profile.avatarUrl.length}:${profile.avatarUrl.slice(0, 32)}` : '';
    const sig = [
      profile.name, profile.email, avSig, profile.tier,
      rows.map((r) => `${r.label}:${r.winTag}:${r.usedStr}:${r.elapsedPct}`).join(';'),
    ].join('|');

    let card = doc.getElementById(FOOTER_ID);
    if (card && card.parentElement === host && lastFooterSig === sig) return;
    lastFooterSig = sig;

    if (!card) {
      card = mk(doc, 'div');
      card.id = FOOTER_ID;
      card.setAttribute('data-ag-prism-owned', '1');
      card.setAttribute('data-ag-no-i18n', '1');
      host.appendChild(card);
    } else if (card.parentElement !== host) {
      host.appendChild(card);
    }

    card.replaceChildren();
    const profRow = mk(doc, 'div', 'ag-sb-prof-row');
    const profLeft = mk(doc, 'div', 'ag-sb-prof-left');
    profLeft.title = zh ? '\u70b9\u51fb\u5c55\u5f00\u5b8c\u6574\u914d\u989d\u8be6\u60c5' : 'Click for full quota details';
    profLeft.addEventListener('click', (e) => {
      e.stopPropagation();
      if (popOpen) closePopover(doc);
      else { renderQuotaPopover(doc); triggerPassiveQuotaRefresh(30000); }
    });

    const av = mk(doc, 'div', 'ag-sb-avatar');
    if (profile.avatarUrl) {
      const img = doc.createElement('img');
      img.src = profile.avatarUrl;
      img.alt = profile.name;
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => { av.textContent = profile.initial; });
      av.appendChild(img);
    } else {
      av.textContent = profile.initial;
    }

    const meta = mk(doc, 'div', 'ag-sb-prof-meta');
    const nameLine = mk(doc, 'div', 'ag-sb-prof-name-line');
    nameLine.appendChild(mk(doc, 'span', 'ag-sb-prof-name', profile.name));
    if (profile.tier) nameLine.appendChild(mk(doc, 'span', 'ag-sb-plan-pill', profile.tier));
    meta.appendChild(nameLine);
    if (profile.email) meta.appendChild(mk(doc, 'div', 'ag-sb-prof-sub', profile.email));

    profLeft.appendChild(av);
    profLeft.appendChild(meta);

    const gear = mk(doc, 'button', 'ag-sb-gear-btn');
    gear.type = 'button';
    gear.title = zh ? '\u8bbe\u7f6e' : 'Settings';
    gear.appendChild(makeGearSvg(doc));
    gear.addEventListener('click', (e) => {
      e.stopPropagation();
      closePopover(doc);
      const nativeSettings = doc.querySelector('[role="navigation"] [data-testid="settings-button"], button[data-testid="settings-button"]');
      if (nativeSettings) nativeSettings.click();
    });

    profRow.appendChild(profLeft);
    profRow.appendChild(gear);
    card.appendChild(profRow);

    const barsWrap = mk(doc, 'div', 'ag-sb-bars-wrap');
    barsWrap.title = zh ? '\u70b9\u51fb\u5c55\u5f00\u5b8c\u6574 5h \u4e0e\u6bcf\u5468\u914d\u989d' : 'Click for full 5h & weekly quotas';
    barsWrap.addEventListener('click', (e) => {
      e.stopPropagation();
      if (popOpen) closePopover(doc);
      else { renderQuotaPopover(doc); triggerPassiveQuotaRefresh(30000); }
    });

    for (const r of rows) {
      const item = mk(doc, 'div', 'ag-sb-meter-item');
      const hdr = mk(doc, 'div', 'ag-sb-meter-hdr');
      const col = quotaColor(r.usedRaw);
      const left = mk(doc, 'span', 'ag-sb-meter-left');
      const dot = mk(doc, 'i', 'ag-sb-meter-dot');
      dot.style.background = col;
      left.appendChild(dot);
      left.appendChild(doc.createTextNode(`${r.label} \u00b7 ${r.winTag}`));
      hdr.appendChild(left);
      hdr.appendChild(mk(doc, 'span', 'ag-sb-meter-pct', `${r.usedStr}%`));
      item.appendChild(hdr);
      item.appendChild(makeSmoothBar(doc, r.usedRaw, r.elapsedPct));
      barsWrap.appendChild(item);
    }
    card.appendChild(barsWrap);
  }

  function syncCollapsedFolderBadges(doc) {
    if (!isOn(activeCfg, 'wbFolderStatus', true)) {
      doc.querySelectorAll('.ag-cs-folder-badges').forEach((n) => n.remove());
      return;
    }
    const nav = doc.querySelector('[role="navigation"], .bg-sidebar');
    if (!nav) return;
    const folders = nav.querySelectorAll('[data-testid="project-folder-header"], button[aria-expanded="false"][data-testid*="project"]');
    for (let i = 0; i < folders.length; i++) {
      const hdr = folders[i];
      const expanded = hdr.getAttribute('aria-expanded') === 'true';
      const existing = hdr.querySelector('.ag-cs-folder-badges');
      if (expanded) { if (existing) existing.remove(); continue; }
      const container = hdr.parentElement;
      if (!container) continue;
      const running = container.querySelectorAll('[data-status="running"], .animate-spin').length;
      const pending = container.querySelectorAll('[data-status="waiting"], [data-testid*="approval"]').length;
      const unread = container.querySelectorAll('[data-unread="true"], .bg-blue-500.rounded-full').length;
      if (!running && !pending && !unread) { if (existing) existing.remove(); continue; }
      const fSig = `${running}:${pending}:${unread}`;
      if (existing && hdr.__agFolderSig === fSig) continue;
      hdr.__agFolderSig = fSig;
      const wrap = existing || mk(doc, 'span', 'ag-cs-folder-badges');
      wrap.setAttribute('data-ag-prism-owned', '1');
      wrap.replaceChildren();
      if (pending) wrap.appendChild(mk(doc, 'span', 'ag-cs-fb-dot', `!${pending}`)).setAttribute('data-kind', 'pending');
      if (running) wrap.appendChild(mk(doc, 'span', 'ag-cs-fb-dot', `\u25cf${running}`)).setAttribute('data-kind', 'running');
      if (unread) wrap.appendChild(mk(doc, 'span', 'ag-cs-fb-dot', `${unread}`)).setAttribute('data-kind', 'unread');
      if (!existing) hdr.appendChild(wrap);
    }
  }

  function onGlobalMouseDown(ev) {
    const doc = getDoc();
    if (!doc) return;
    if (ev.target && ev.target.closest && ev.target.closest('.ag-prism-sb-mode-btn')) {
      setTimeout(() => runSync(), 40);
      setTimeout(() => runSync(), 180);
    }
    if (!popOpen) return;
    const pop = doc.getElementById(POPOVER_ID);
    const ft = doc.getElementById(FOOTER_ID);
    if (pop && !pop.contains(ev.target) && (!ft || !ft.contains(ev.target))) closePopover(doc);
  }

  function onGlobalKeyDown(ev) {
    if (popOpen && ev.key === 'Escape') closePopover(getDoc());
  }

  function onVisibilityChange() {
    const doc = getDoc();
    if (!destroyed && doc && !doc.hidden) {
      folderDomDirty = true;
      scheduleSync();
    }
  }

  function isChatOnlyMuts(muts) {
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

  function runSync(fromPoll = false) {
    syncTimer = null;
    if (destroyed || !activeCfg || isMutating) return;
    const doc = getDoc();
    if (!doc || doc.hidden) return;
    const shared = G.__agPrismWbHostRefs;
    if (!cachedReduxStore && shared?.store) cachedReduxStore = shared.store;
    ensureReduxQuotaSub();
    isMutating = true;
    try {
      syncSidebarFooter(doc);
      if (!fromPoll || folderDomDirty) {
        folderDomDirty = false;
        syncCollapsedFolderBadges(doc);
      }
      syncInactiveModeTabSpinner(doc);
    } finally {
      isMutating = false;
    }
  }

  function scheduleSync(delayMs = 350) {
    if (destroyed || isMutating) return;
    if (syncTimer) {
      if (delayMs >= 350) return;
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    syncTimer = setTimeout(() => runSync(false), delayMs);
  }

  function sync(cfg) {
    destroyed = false;
    activeCfg = Object.assign({}, cfg || {});
    if (!isOn(activeCfg, 'wbSidebarFooter', true) && !isOn(activeCfg, 'wbFolderStatus', true)) {
      destroy();
      return false;
    }
    const doc = getDoc();
    if (!doc) return false;
    ensureStyle(doc);
    if (!docListenersBound) {
      doc.addEventListener('mousedown', onGlobalMouseDown, true);
      doc.addEventListener('keydown', onGlobalKeyDown, true);
      doc.addEventListener('visibilitychange', onVisibilityChange);
      docListenersBound = true;
    }
    const onMut = (muts) => {
      if (!isMutating && !doc.hidden && !isChatOnlyMuts(muts)) {
        folderDomDirty = true;
        scheduleSync();
      }
    };
    const bus = G.__agDomBus || G.__agPrismDomBus;
    if (!busUnsub && !mo && bus && typeof bus.subscribe === 'function') {
      busUnsub = bus.subscribe(onMut, { priority: 'low', throttleMs: 350, skipProse: true });
    } else if (!busUnsub && !mo && typeof MutationObserver === 'function' && doc.body) {
      mo = new MutationObserver(onMut);
      mo.observe(doc.body, { childList: true, subtree: true });
    }
    if (!timerId) {
      timerId = setInterval(() => {
        if (!doc.hidden && doc.documentElement?.getAttribute?.('data-ag-cs-win-blur') !== '1') runSync(true);
      }, 5000);
    }
    lastFooterSig = '';
    folderDomDirty = true;
    runSync(false);
    return true;
  }

  function destroy() {
    destroyed = true;
    lastFooterSig = '';
    lastPopSig = '';
    fiberScanCount = 0;
    rootBfsAttempts = 0;
    lastSpinSummaries = null;
    lastSpinViews = null;
    lastSpinCounts = null;
    if (reduxUnsub) { try { reduxUnsub(); } catch {} reduxUnsub = null; }
    if (turnEndQuotaTimer) { clearTimeout(turnEndQuotaTimer); turnEndQuotaTimer = null; }
    reduxSubStore = null;
    lastReduxQuotaQueries = null;
    lastReduxSummaries = null;
    lastRunningCount = 0;
    cloudRefreshPending = false;
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (busUnsub) { try { busUnsub(); } catch {} busUnsub = null; }
    if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    const doc = getDoc();
    if (doc) {
      doc.documentElement?.removeAttribute('data-ag-sb-footer');
      if (docListenersBound) {
        doc.removeEventListener('mousedown', onGlobalMouseDown, true);
        doc.removeEventListener('keydown', onGlobalKeyDown, true);
        doc.removeEventListener('visibilitychange', onVisibilityChange);
        docListenersBound = false;
      }
      try { doc.getElementById(STYLE_ID)?.remove(); } catch {}
      try { doc.getElementById(FOOTER_ID)?.remove(); } catch {}
      closePopover(doc);
      doc.querySelectorAll('.ag-cs-folder-badges, .ag-wb-tab-badges, .ag-wb-tab-dot4, .ag-wb-tab-dot-err, .ag-wb-tab-dot-warn').forEach((n) => n.remove());
      doc.querySelectorAll('[data-ag-wb-has-dot4="1"], [data-ag-wb-tab-managed="1"]').forEach((n) => {
        n.removeAttribute('data-ag-wb-has-dot4');
        n.removeAttribute('data-ag-wb-tab-managed');
      });
    }
  }

  return {
    sync,
    destroy,
    getStatus: () => ({ status: destroyed ? 'destroyed' : 'active' }),
  };
});
