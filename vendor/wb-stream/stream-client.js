// Ch30 Workbench Stream, Centered Chat Free-Resize, 20px Grid & Typography Client (<= 800 lines, 0 innerHTML)
(function (root, factory) {
  try {
    const prev = (typeof window !== 'undefined' && window.__agPrismWbStream) || (root && root.__agPrismWbStream);
    if (prev && typeof prev.destroy === 'function') prev.destroy();
  } catch {}
  const api = factory(root);
  if (root) root.__agPrismWbStream = api;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismWbStream = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const CHAT_W_MIN = 560;
  const CHAT_W_MAX = 1440;
  const CHAT_W_DEF = 768;
  const WORD_JOINER = '\u2060';
  const CJK_CHAR_RE = /[\u3400-\u9FFF\uF900-\uFAFF]/;
  const ACTIVE_ROW_SEL = '[data-testid="step-running-indicator"], [aria-busy="true"], .animate-spin';
  const WB_BINDING = '__agPrismWbCall';
  const FILE_TIP_ID = 'ag-prism-wb-file-tip';
  const FILE_PILL_SEL = '[data-ag-diff-chip="1"],.inline-pill,[data-testid="entity-pill"],[data-testid="changed-files-card-file"],[data-testid="changed-file-row"],[data-testid="tool-group-collapsible"][aria-expanded="true"] + div [data-uri]';

  let activeCfg = null;
  let destroyed = false;
  let mo = null, busUnsub = null;
  let passTimer = null;
  let passRaf = 0;
  let isMutating = false;
  let edgeLeft = null;
  let edgeRight = null;
  let badgeEl = null;
  let dragState = null;
  let curOvInset = -1;
  let curOvExtra = -1;
  let lastOvTarget = null;
  let ovSettleRaf = 0;
  let ovSettleTimer = null;
  let resizeBound = false;
  let scrollListenersBound = false;
  let userManualScrollUp = false;
  let lastAutoScrollCid = '';
  let burstTimerA = null;
  let burstTimerB = null;
  let wheelCheckRaf = 0;
  let dragRaf = 0;
  let hasAnyTurnFolds = false;
  let pulseCraftDirty = true;
  let cachedScroller = null;
  let cachedMainBody = null;
  let lastOvPanelRef = null;
  let lastTogglePressed = '';
  let ovLayoutDirty = true;
  let convPassDirty = true;
  let edgePassDirty = true;
  let themeSliceDirty = false;
  let fullInlinePass = true;
  let lastInlineConvCid = '';
  let ro = null;
  let roMainBody = null;
  let roOvPanel = null;
  let roOvGutter = null;
  let roMsgParent = null;
  let fileTipTimer = null;
  let fileTipAnchor = null;
  let fileTipAnchorTop = 0;
  let fileTipBound = false;

  const unfoldedBtns = new WeakSet();
  const foldedTurns = new WeakMap();
  const processedInlineNodes = new WeakSet();

  const isOn = (cfg, key, def = true) => (!cfg || cfg[key] === undefined ? def : cfg[key] !== 'off' && cfg[key] !== false);
  const getDoc = () => (typeof document !== 'undefined' ? document : null);

  function saveChatWidth(widthPx) {
    try {
      const fn = (typeof window !== 'undefined' && window[WB_BINDING]) || G[WB_BINDING];
      if (typeof fn === 'function') {
        fn(JSON.stringify({ id: `cw_${Date.now()}`, action: 'suite-patch-config', params: { patch: { wbChatWidth: widthPx } } }));
      }
    } catch {}
  }

  function applyRootAttributes(doc, cfg) {
    const de = doc.documentElement;
    if (!de) return;
    de.setAttribute('data-ag-cs-wb-stream', '1');
    const styleMode = cfg?.workbenchStyleMode === 'cyber' ? 'cyber' : 'craft';
    de.setAttribute('data-ag-wb-style', styleMode);
    G.__agPrismWbStreamCss?.syncPulseCraftStyle?.(doc, styleMode === 'craft');
    G.__agPrismWbStreamCss?.syncDockStyle?.(doc, styleMode);
    try { ((typeof window !== 'undefined' && window.__agPrismRimSync) || G.__agPrismRimSync)?.(); } catch {}
    if (isOn(cfg, 'wbGridBg', false)) de.setAttribute('data-ag-cs-wb-grid', '1');
    else de.removeAttribute('data-ag-cs-wb-grid');

    const freeResizeOn = isOn(cfg, 'wbChatFreeResize', true);
    const rawW = Number(cfg?.wbChatWidth) || 0;
    const effW = rawW >= CHAT_W_MIN && rawW <= CHAT_W_MAX ? Math.round(rawW) : CHAT_W_DEF;
    if (freeResizeOn || rawW >= CHAT_W_MIN) {
      de.setAttribute('data-ag-cs-wb-width', '1');
      de.style.setProperty('--ag-chat-col-w', `${effW}px`);
    } else {
      de.removeAttribute('data-ag-cs-wb-width');
      de.style.removeProperty('--ag-chat-col-w');
    }
  }

  function getChatMessageScroller(doc) {
    if (cachedScroller && cachedScroller.isConnected) return cachedScroller;
    const d = doc || getDoc();
    if (!d) return null;
    const msgCol = d.querySelector('[data-testid="conversation-view"] div.mx-auto[style*="--max-conversation-width"], div.mx-auto[style*="--max-conversation-width"]');
    cachedScroller = (msgCol && msgCol.parentElement) || null;
    return cachedScroller;
  }

  function getMainBody(doc) {
    if (cachedMainBody && cachedMainBody.isConnected) return cachedMainBody;
    const d = doc || getDoc();
    cachedMainBody = d ? d.querySelector('[data-main-content-body]') : null;
    return cachedMainBody;
  }

  function syncResizeObservers(mainBody, ovPanel, ovGutter, msgParent) {
    if (typeof ResizeObserver !== 'function') return;
    if (!ro) {
      ro = new ResizeObserver(() => {
        scheduleOvSettle(getDoc());
      });
    }
    const swap = (prev, next) => {
      if (prev === next) return prev;
      if (prev) try { ro.unobserve(prev); } catch {}
      if (next) try { ro.observe(next); } catch {}
      return next || null;
    };
    roMainBody = swap(roMainBody, mainBody || null);
    roOvPanel = swap(roOvPanel, ovPanel || null);
    roOvGutter = swap(roOvGutter, ovGutter || null);
    roMsgParent = swap(roMsgParent, msgParent || null);
  }

  function scheduleOvSettle(doc) {
    if (destroyed) return;
    ovLayoutDirty = true;
    const d = doc || getDoc();
    if (!ovSettleRaf && typeof requestAnimationFrame === 'function') {
      ovSettleRaf = requestAnimationFrame(() => {
        ovSettleRaf = 0;
        const curDoc = getDoc();
        if (!destroyed && curDoc && !curDoc.hidden) {
          ovLayoutDirty = true;
          updateOverviewAvoidance(curDoc, true);
        }
      });
    }
    if (ovSettleTimer) clearTimeout(ovSettleTimer);
    ovSettleTimer = setTimeout(() => {
      ovSettleTimer = null;
      const curDoc = getDoc();
      if (!destroyed && curDoc && !curDoc.hidden) {
        ovLayoutDirty = true;
        updateOverviewAvoidance(curDoc, true);
      }
    }, 320);
    if (d && !passTimer) schedulePass();
  }

  function isScrollerAtBottom(sc) {
    if (!sc) return false;
    return sc.scrollHeight - sc.scrollTop - sc.clientHeight <= 84;
  }

  function isCurrentPaneRunning(doc) {
    const d = doc || getDoc();
    if (!d) return false;
    return Boolean(d.querySelector('[data-testid="input-cancel-button"], [data-testid="conversation-view"] :is([data-testid="step-running-indicator"], [data-testid="status-loading-spinner"], [aria-busy="true"])'));
  }

  function extractConvId() {
    try {
      const m = String(location?.pathname || '').match(/\/c\/([^/?#]+)/i);
      return m ? m[1] : String(location?.pathname || '');
    } catch { return ''; }
  }

  function onStreamScrollWheel(ev) {
    const doc = getDoc();
    const sc = getChatMessageScroller(doc);
    if (!sc || !ev.target || !sc.contains(ev.target)) return;
    if (ev.deltaY < -2) {
      userManualScrollUp = true;
    } else if (ev.deltaY > 2 && typeof requestAnimationFrame === 'function' && !wheelCheckRaf) {
      wheelCheckRaf = requestAnimationFrame(() => {
        wheelCheckRaf = 0;
        if (!destroyed && sc.isConnected && isScrollerAtBottom(sc)) userManualScrollUp = false;
      });
    }
  }

  function onStreamScrollKey(ev) {
    if (ev.key === 'PageUp' || ev.key === 'Home' || ev.key === 'ArrowUp') {
      const doc = getDoc();
      const ae = doc && doc.activeElement;
      if (!ae || !ae.closest('[contenteditable="true"], input, textarea')) userManualScrollUp = true;
    } else if (ev.key === 'End') {
      userManualScrollUp = false;
    }
  }

  function onStreamPointerDown(ev) {
    const doc = getDoc();
    const sc = getChatMessageScroller(doc);
    if (!sc || ev.target !== sc) return;
    try {
      const r = sc.getBoundingClientRect();
      if (ev.clientX >= r.right - 18) userManualScrollUp = true;
    } catch {}
  }

  function onStreamScrollClick(ev) {
    const target = ev.target;
    if (!target || !target.closest) return;
    const btn = target.closest('button');
    if (btn) {
      const tid = btn.getAttribute('data-testid') || '';
      if (tid === 'toggle-overview-panel') {
        scheduleOvSettle(getDoc());
        return;
      }
      if (tid === 'send-button') {
        userManualScrollUp = false;
        return;
      }
      if (/bottom|底部|最新|scroll/i.test(`${btn.getAttribute('aria-label') || ''} ${btn.getAttribute('title') || ''}`)) {
        userManualScrollUp = false;
        return;
      }
    }
    const sc = getChatMessageScroller(getDoc());
    if (sc && target === sc) userManualScrollUp = true;
  }

  function syncStreamingBottomLock(doc) {
    if (destroyed || dragState || !isOn(activeCfg, 'wbStreamBottomLock', true)) return;
    const cid = extractConvId();
    if (cid && cid !== lastAutoScrollCid) {
      lastAutoScrollCid = cid;
      userManualScrollUp = false;
    }
    if (userManualScrollUp) return;
    if (!isCurrentPaneRunning(doc)) return;
    const sc = getChatMessageScroller(doc);
    if (!sc) return;
    const gap = sc.scrollHeight - sc.scrollTop - sc.clientHeight;
    if (gap > 8 && gap <= 560) {
      sc.scrollTop = sc.scrollHeight;
    }
  }

  function pinBottomAfterLayoutBurst(doc) {
    if (destroyed || dragState || userManualScrollUp || !isOn(activeCfg, 'wbStreamBottomLock', true)) return;
    const sc = getChatMessageScroller(doc);
    if (!sc || !isScrollerAtBottom(sc)) return;
    if (burstTimerA) clearTimeout(burstTimerA);
    if (burstTimerB) clearTimeout(burstTimerB);
    burstTimerA = setTimeout(() => {
      burstTimerA = null;
      if (!destroyed && !userManualScrollUp && sc.isConnected) sc.scrollTop = sc.scrollHeight;
    }, 160);
    burstTimerB = setTimeout(() => {
      burstTimerB = null;
      if (!destroyed && !userManualScrollUp && sc.isConnected) sc.scrollTop = sc.scrollHeight;
    }, 340);
  }

  function syncStepUnfold(doc) {
    if (!isOn(activeCfg, 'wbStepUnfold', true) || isOn(activeCfg, 'wbTurnEndFold', false)) return;
    const sc = getChatMessageScroller(doc);
    const scope = sc || doc;
    const wrappers = scope.querySelectorAll('[data-testid="worked-for-collapsible"]');
    if (!wrappers.length) return;
    let clickedAny = false;
    let stick = null;
    for (let i = 0; i < wrappers.length; i++) {
      const w = wrappers[i];
      const btn = w.matches('button') ? w : w.querySelector('button[aria-expanded="false"]');
      if (!btn || unfoldedBtns.has(btn)) continue;
      if (btn.getAttribute('aria-expanded') === 'false') {
        if (stick === null) stick = !userManualScrollUp && isScrollerAtBottom(sc);
        unfoldedBtns.add(btn);
        try { btn.click(); clickedAny = true; } catch {}
      }
    }
    if (clickedAny && stick && sc && typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (!destroyed && !userManualScrollUp && sc.isConnected) sc.scrollTop = sc.scrollHeight;
      });
    }
  }

  function syncTurnEndFold(doc) {
    if (!isOn(activeCfg, 'wbTurnEndFold', false)) {
      if (hasAnyTurnFolds) clearTurnFolds(doc);
      return;
    }
    const turns = doc.querySelectorAll('[data-testid="agent-turn"], [data-testid="assistant-turn"]');
    for (let i = 0; i < turns.length; i++) {
      const turn = turns[i];
      const running = Boolean(turn.querySelector(ACTIVE_ROW_SEL));
      const finalResp = turn.querySelector('[data-testid="planner-response-text"], [data-testid="agent-response"]');
      if (running || !finalResp) continue;
      const processNodes = [];
      let cur = turn.firstElementChild;
      while (cur && !cur.contains(finalResp) && cur !== finalResp) {
        if (!cur.classList.contains('ag-cs-turn-fold-bar')) processNodes.push(cur);
        cur = cur.nextElementSibling;
      }
      if (processNodes.length === 0) continue;
      let state = foldedTurns.get(turn);
      if (!state) {
        const bar = doc.createElement('button');
        bar.type = 'button';
        bar.className = 'ag-cs-turn-fold-bar';
        bar.setAttribute('data-ag-prism-owned', '1');
        state = { bar, nodes: processNodes, folded: true };
        bar.addEventListener('click', () => { state.folded = !state.folded; applyTurnFoldVisual(state); });
        turn.insertBefore(bar, processNodes[0]);
        foldedTurns.set(turn, state);
      } else {
        state.nodes = processNodes;
      }
      hasAnyTurnFolds = true;
      applyTurnFoldVisual(state);
    }
  }

  function applyTurnFoldVisual(state) {
    const count = state.nodes.length;
    for (let i = 0; i < count; i++) {
      const n = state.nodes[i];
      const hasCls = n.classList.contains('ag-cs-turn-folded-node');
      if (hasCls !== state.folded) n.classList.toggle('ag-cs-turn-folded-node', state.folded);
    }
    const nextLabel = state.folded
      ? `\u25b8 Show ${count} process step${count > 1 ? 's' : ''}`
      : `\u25be Hide ${count} process step${count > 1 ? 's' : ''}`;
    if (state.bar.textContent !== nextLabel) state.bar.textContent = nextLabel;
  }

  function clearTurnFolds(doc) {
    hasAnyTurnFolds = false;
    doc.querySelectorAll('.ag-cs-turn-folded-node').forEach((n) => n.classList.remove('ag-cs-turn-folded-node'));
    doc.querySelectorAll('.ag-cs-turn-fold-bar').forEach((n) => n.remove());
  }

  function polishInlinePills(doc) {
    const cid = extractConvId();
    if (cid !== lastInlineConvCid) {
      lastInlineConvCid = cid;
      fullInlinePass = true;
      cachedScroller = null;
    }
    const scope = getChatMessageScroller(doc) || doc;
    const blocks = scope.querySelectorAll('[data-testid="planner-response-text"]');
    if (!blocks.length) return;
    const startIdx = fullInlinePass ? 0 : Math.max(0, blocks.length - 3);
    fullInlinePass = false;
    for (let b = startIdx; b < blocks.length; b++) {
      const pills = blocks[b].querySelectorAll(':not(pre) > code, bdi.context-scope-mention');
      for (let i = 0; i < pills.length; i++) {
        const pill = pills[i];
        if (processedInlineNodes.has(pill)) continue;
        processedInlineNodes.add(pill);
        const prev = pill.previousSibling;
        if (prev && prev.nodeType === 3 && prev.nodeValue && prev.nodeValue.endsWith(' ') && CJK_CHAR_RE.test(prev.nodeValue.slice(-2, -1))) {
          prev.nodeValue = `${prev.nodeValue.slice(0, -1)}${WORD_JOINER}`;
        }
        const next = pill.nextSibling;
        if (next && next.nodeType === 3 && next.nodeValue && next.nodeValue.startsWith(' ') && CJK_CHAR_RE.test(next.nodeValue.slice(1, 2))) {
          next.nodeValue = `${WORD_JOINER}${next.nodeValue.slice(1)}`;
        }
      }
    }
  }

  function showWidthBadge(doc, px) {
    if (!badgeEl && doc.body) {
      badgeEl = doc.createElement('div');
      badgeEl.className = 'ag-cs-resize-badge';
      badgeEl.setAttribute('data-ag-prism-owned', '1');
      doc.body.appendChild(badgeEl);
    }
    if (badgeEl) badgeEl.textContent = `${px}px`;
  }

  function hideWidthBadge() {
    if (badgeEl) { try { badgeEl.remove(); } catch {} badgeEl = null; }
  }

  function decodeFileUriToPath(rawUri) {
    let s = String(rawUri || '').trim();
    if (!s) return '';
    s = s.replace(/#.*$/, '').replace(/\?.*$/, '');
    if (/^file:\/\//i.test(s)) {
      s = s.replace(/^file:\/\/\/?/i, '');
      try { s = decodeURIComponent(s); } catch {}
      if (/^\/[A-Za-z]:\//.test(s)) s = s.slice(1);
    } else {
      try { s = decodeURIComponent(s); } catch {}
    }
    s = s.replace(/\\/g, '/').trim();
    if (!s) return '';
    if (/^[a-z]:\//.test(s)) s = s[0].toUpperCase() + s.slice(1);
    return s
      .replace(/^[A-Za-z]:\/Users\/[^/]+(?=\/|$)/i, '~')
      .replace(/^\/(?:Users|home)\/[^/]+(?=\/|$)/, '~');
  }

  function resolvePillFilePath(el) {
    if (!el || el.nodeType !== 1) return '';
    const direct = el.getAttribute('data-uri') || el.getAttribute('data-file-uri') || el.getAttribute('data-file-path') || el.getAttribute('href') || '';
    if (direct && (direct.includes('/') || direct.includes('\\') || /^file:/i.test(direct))) {
      return decodeFileUriToPath(direct);
    }
    const inner = el.querySelector?.('[data-uri], [data-file-uri]');
    if (inner) {
      const u = inner.getAttribute('data-uri') || inner.getAttribute('data-file-uri') || '';
      if (u) return decodeFileUriToPath(u);
    }
    try {
      const keys = Object.keys(el);
      const fk = keys.find((k) => k.indexOf('__reactFiber$') === 0 || k.indexOf('__reactInternalInstance$') === 0);
      for (let f = fk ? el[fk] : null, d = 0; f && d < 6; d++, f = f.return) {
        const mp = f.memoizedProps;
        if (!mp || typeof mp !== 'object') continue;
        const cand = mp['data-uri'] || mp.fileUri || mp.uri || mp.filePath || mp.relPath || mp.path || mp.file?.uri || mp.file?.filePath || mp.file?.path || '';
        if (typeof cand === 'string' && (cand.includes('/') || cand.includes('\\') || /^file:/i.test(cand))) {
          return decodeFileUriToPath(cand);
        }
      }
    } catch {}
    return '';
  }

  function hideFileTip() {
    if (fileTipTimer) { clearTimeout(fileTipTimer); fileTipTimer = null; }
    fileTipAnchor = null;
    const doc = getDoc();
    const tip = doc && doc.getElementById ? doc.getElementById(FILE_TIP_ID) : null;
    if (tip) {
      tip.removeAttribute('data-open');
      tip.style.display = 'none';
    }
  }

  function showFileTip(doc, anchor, pathStr) {
    fileTipTimer = null;
    if (destroyed || !doc || !doc.body || !anchor || !anchor.isConnected || !pathStr) return;
    let tip = doc.getElementById(FILE_TIP_ID);
    if (!tip) {
      tip = doc.createElement('div');
      tip.id = FILE_TIP_ID;
      tip.setAttribute('role', 'tooltip');
      tip.setAttribute('data-ag-prism-owned', '1');
      tip.setAttribute('data-ag-no-i18n', '1');
      doc.body.appendChild(tip);
    }
    tip.textContent = pathStr;
    tip.style.display = 'block';
    tip.style.left = '-9999px';
    tip.style.top = '-9999px';
    const r = anchor.getBoundingClientRect();
    const tw = tip.offsetWidth || 220;
    const th = tip.offsetHeight || 26;
    const vw = (typeof window !== 'undefined' && window.innerWidth) || 1280;
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 800;
    const pad = 10;
    let left = Math.min(vw - tw - pad, Math.max(pad, r.left));
    let top = r.top - th - 6;
    if (top < pad) top = Math.min(vh - th - pad, r.bottom + 6);
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
    tip.setAttribute('data-open', '1');
  }

  function onFileTipOver(ev) {
    if (destroyed) return;
    const t = ev?.target;
    if (!t || t.nodeType !== 1 || typeof t.closest !== 'function') return;
    const pill = t.closest(FILE_PILL_SEL);
    if (!pill) return;
    if (pill === fileTipAnchor) return;
    const pStr = resolvePillFilePath(pill);
    if (!pStr) return;
    let nextTop = 0;
    try { nextTop = pill.getBoundingClientRect().top; } catch { nextTop = 0; }
    if (pill.hasAttribute('title')) {
      pill.setAttribute('data-ag-orig-title', pill.getAttribute('title') || '');
      pill.removeAttribute('title');
    }
    if (fileTipTimer) { clearTimeout(fileTipTimer); fileTipTimer = null; }
    fileTipAnchor = pill;
    fileTipAnchorTop = nextTop;
    const doc = getDoc();
    fileTipTimer = setTimeout(() => showFileTip(doc, pill, pStr), 140);
  }

  function onFileTipOut(ev) {
    if (!fileTipAnchor) return;
    const rel = ev?.relatedTarget;
    if (rel && fileTipAnchor.contains && fileTipAnchor.contains(rel)) return;
    hideFileTip();
  }

  function onFileTipDismiss() {
    if (fileTipAnchor || fileTipTimer) hideFileTip();
  }

  function onFileTipScroll(ev) {
    if (!fileTipAnchor) return;
    if (!fileTipAnchor.isConnected) { hideFileTip(); return; }
    const tgt = ev?.target;
    const doc = getDoc();
    if (!tgt || tgt === doc || tgt === doc?.documentElement || (typeof tgt.contains === 'function' && tgt.contains(fileTipAnchor))) {
      hideFileTip();
    }
  }

  function bindRail(rail, dir) {
    rail.addEventListener('pointerdown', (ev) => {
      const doc = getDoc();
      const mainBody = doc && doc.querySelector('[data-main-content-body]');
      if (!doc || !mainBody) return;
      ev.preventDefault();
      const rawW = Number(activeCfg?.wbChatWidth) || CHAT_W_DEF;
      const maxAvail = Math.max(CHAT_W_MIN, Math.min(CHAT_W_MAX, Math.floor(mainBody.getBoundingClientRect().width - 32)));
      const startW = Math.max(CHAT_W_MIN, Math.min(maxAvail, rawW));
      dragState = { dir, startX: ev.clientX, startW, maxAvail, curW: startW, rail, pid: ev.pointerId };
      rail.setAttribute('data-dragging', '1');
      try { rail.setPointerCapture(ev.pointerId); } catch {}
      showWidthBadge(doc, startW);
    });
    rail.addEventListener('pointermove', (ev) => {
      if (!dragState || dragState.rail !== rail) return;
      const doc = getDoc();
      if (!doc) return;
      ev.preventDefault();
      const dx = (ev.clientX - dragState.startX) * dragState.dir;
      const nextW = Math.round(Math.max(CHAT_W_MIN, Math.min(dragState.maxAvail, dragState.startW + dx * 2)) / 8) * 8;
      if (nextW !== dragState.curW) {
        dragState.curW = nextW;
        const applyW = () => {
          dragRaf = 0;
          if (!dragState || destroyed) return;
          doc.documentElement.style.setProperty('--ag-chat-col-w', `${dragState.curW}px`);
          showWidthBadge(doc, dragState.curW);
        };
        if (typeof requestAnimationFrame === 'function') {
          if (!dragRaf) dragRaf = requestAnimationFrame(applyW);
        } else {
          applyW();
        }
      }
    });
    const finish = () => {
      if (!dragState || dragState.rail !== rail) return;
      if (dragRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(dragRaf); dragRaf = 0; }
      rail.removeAttribute('data-dragging');
      try { rail.releasePointerCapture(dragState.pid); } catch {}
      const finalW = dragState.curW === CHAT_W_DEF ? 0 : dragState.curW;
      dragState = null;
      hideWidthBadge();
      activeCfg = Object.assign({}, activeCfg, { wbChatWidth: finalW });
      const doc = getDoc();
      if (doc) applyRootAttributes(doc, activeCfg);
      saveChatWidth(finalW);
    };
    rail.addEventListener('pointerup', finish);
    rail.addEventListener('pointercancel', finish);
    rail.addEventListener('dblclick', (ev) => {
      ev.preventDefault();
      activeCfg = Object.assign({}, activeCfg, { wbChatWidth: 0 });
      const doc = getDoc();
      if (doc) applyRootAttributes(doc, activeCfg);
      saveChatWidth(0);
    });
  }

  function ensureResizeEdges(doc) {
    if (!isOn(activeCfg, 'wbChatFreeResize', true)) {
      removeResizeEdges();
      return;
    }
    const mainBody = getMainBody(doc);
    if (!mainBody) return;
    if (edgeRight) { try { edgeRight.remove(); } catch {} edgeRight = null; }
    if (!edgeLeft) {
      edgeLeft = doc.createElement('div');
      edgeLeft.className = 'ag-cs-resize-edge';
      edgeLeft.setAttribute('data-ag-prism-owned', '1');
      edgeLeft.setAttribute('data-side', 'left');
      edgeLeft.title = '\u62d6\u62fd\u5bf9\u79f0\u8c03\u6574\u5bf9\u8bdd\u5217\u5bbd\uff08\u53cc\u51fb\u91cd\u7f6e\uff09';
      bindRail(edgeLeft, -1);
    }
    if (edgeLeft.parentElement !== mainBody) mainBody.appendChild(edgeLeft);
  }

  function removeResizeEdges() {
    hideWidthBadge();
    if (edgeLeft) { try { edgeLeft.remove(); } catch {} edgeLeft = null; }
    if (edgeRight) { try { edgeRight.remove(); } catch {} edgeRight = null; }
    dragState = null;
  }

  function findVisibleOvPanel(doc) {
    const panels = doc.querySelectorAll ? doc.querySelectorAll('[data-testid="overview-panel"]') : null;
    if (!panels || !panels.length) return doc.querySelector('[data-testid="overview-panel"]');
    for (let i = 0; i < panels.length; i++) {
      const p = panels[i];
      if (p && p.offsetWidth > 60) return p;
    }
    return panels[0] || null;
  }

  function updateOverviewAvoidance(doc, force = false) {
    const mainBody = getMainBody(doc);
    const ovPanel = findVisibleOvPanel(doc);
    const ovGutter = (ovPanel && ovPanel.closest?.('[data-testid="overview-panel-host-gutter"]'))
      || doc.querySelector('[data-testid="overview-panel-host-gutter"]');
    const msgCol = mainBody ? mainBody.querySelector('div.mx-auto[style*="--max-conversation-width"]') : null;
    const msgParent = msgCol && msgCol.parentElement ? msgCol.parentElement : null;
    syncResizeObservers(mainBody, ovPanel, ovGutter, msgParent);
    const toggleBtn = doc.querySelector('button[data-testid="toggle-overview-panel"]');
    const curPressed = toggleBtn ? String(toggleBtn.getAttribute('aria-pressed') || '') : '';
    const target = mainBody || doc.documentElement;
    if (ovPanel !== lastOvPanelRef || curPressed !== lastTogglePressed || target !== lastOvTarget) {
      lastOvPanelRef = ovPanel;
      lastTogglePressed = curPressed;
      ovLayoutDirty = true;
    }
    if (!force && !ovLayoutDirty) return;
    ovLayoutDirty = false;
    let rawInset = 0;
    let extraInset = 0;
    try {
      const closed = curPressed === 'false';
      if (!closed && mainBody && ovPanel && ovPanel.offsetWidth > 60) {
        const cs = getComputedStyle(ovPanel);
        const hiddenAnc = ovPanel.closest('[aria-hidden="true"],[data-state="closed"]');
        const hiddenOwn = Boolean(hiddenAnc && (!mainBody || !hiddenAnc.contains(mainBody)));
        const visible = cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05 && !hiddenOwn;
        if (visible) {
          const mbW = mainBody.clientWidth || mainBody.offsetWidth;
          const mbR = mainBody.getBoundingClientRect();
          const ovR = ovPanel.getBoundingClientRect();
          const gutR = ovGutter ? ovGutter.getBoundingClientRect() : null;
          const effW = gutR ? Math.min(ovR.width, gutR.width) : ovR.width;
          const effLeft = gutR ? Math.max(ovR.left, gutR.left) : ovR.left;
          const effRight = gutR ? Math.min(ovR.right, gutR.right) : ovR.right;
          const overlapping = effW > 60 && effLeft < mbR.right - 20 && effRight > mbR.left + 200;
          if (overlapping && mbW > 480) {
            rawInset = Math.max(0, Math.min(Math.round(mbW * 0.45), Math.round(effW) + 14));
            const conv = doc.querySelector('[data-testid="conversation-view"]');
            const parentPr = (msgParent && msgParent !== conv)
              ? Math.round(parseFloat(getComputedStyle(msgParent).paddingRight) || 0)
              : 0;
            extraInset = Math.max(0, rawInset - parentPr);
          }
        }
      }
    } catch {}
    const insetStr = `${rawInset}px`;
    const extraStr = `${extraInset}px`;
    const domMismatch = Boolean(
      (target && (target.style.getPropertyValue('--ag-ov-inset') !== insetStr || target.style.getPropertyValue('--ag-ov-extra-inset') !== extraStr))
      || (doc.documentElement && (doc.documentElement.style.getPropertyValue('--ag-ov-inset') !== insetStr || doc.documentElement.style.getPropertyValue('--ag-ov-extra-inset') !== extraStr))
    );
    if (rawInset !== curOvInset || extraInset !== curOvExtra || target !== lastOvTarget || domMismatch) {
      if (curOvInset !== -1 && (rawInset !== curOvInset || extraInset !== curOvExtra)) pinBottomAfterLayoutBurst(doc);
      curOvInset = rawInset;
      curOvExtra = extraInset;
      lastOvTarget = target || null;
      if (target) {
        target.style.setProperty('--ag-ov-inset', insetStr);
        target.style.setProperty('--ag-ov-extra-inset', extraStr);
      }
      if (doc.documentElement && target !== doc.documentElement) {
        doc.documentElement.style.setProperty('--ag-ov-inset', insetStr);
        doc.documentElement.style.setProperty('--ag-ov-extra-inset', extraStr);
      }
    }
  }

  function onWinResize() {
    scheduleOvSettle(getDoc());
  }

  function onVisibilityChange() {
    const doc = getDoc();
    if (doc && !doc.hidden && !destroyed) {
      scheduleOvSettle(doc);
    }
  }

  function runPass() {
    passTimer = null;
    passRaf = 0;
    if (destroyed || !activeCfg || isMutating) return;
    const doc = getDoc();
    if (!doc || doc.hidden) return;
    isMutating = true;
    try {
      if (themeSliceDirty) {
        themeSliceDirty = false;
        G.__agPrismWbStreamCss?.ensureStyle?.(doc, activeCfg);
      }
      if (pulseCraftDirty) {
        pulseCraftDirty = false;
        const sm = activeCfg?.workbenchStyleMode === 'cyber' ? 'cyber' : 'craft';
        G.__agPrismWbStreamCss?.syncPulseCraftStyle?.(doc, sm === 'craft');
        G.__agPrismWbStreamCss?.syncDockStyle?.(doc, sm);
      }
      if (ovLayoutDirty || !lastOvTarget || (lastOvPanelRef && !lastOvPanelRef.isConnected)) {
        updateOverviewAvoidance(doc, false);
      }
      if (edgePassDirty || (isOn(activeCfg, 'wbChatFreeResize', true) && (!edgeLeft || !edgeLeft.isConnected))) {
        edgePassDirty = false;
        ensureResizeEdges(doc);
      }
      if (convPassDirty) {
        convPassDirty = false;
        syncStreamingBottomLock(doc);
        syncStepUnfold(doc);
        syncTurnEndFold(doc);
        polishInlinePills(doc);
      }
    } finally {
      isMutating = false;
    }
  }

  function schedulePass(fromBus = false) {
    if (destroyed || isMutating || passTimer || passRaf) return;
    if (fromBus && busUnsub) {
      if (typeof requestAnimationFrame === 'function') {
        passRaf = requestAnimationFrame(runPass);
      } else {
        passTimer = setTimeout(runPass, 16);
      }
      return;
    }
    passTimer = setTimeout(runPass, 180);
  }

  function sync(cfg) {
    destroyed = false;
    activeCfg = Object.assign({}, cfg || {});
    if (!isOn(activeCfg, 'wbStream', true)) {
      destroy();
      return false;
    }
    const doc = getDoc();
    if (!doc) return false;
    applyRootAttributes(doc, activeCfg);
    G.__agPrismWbStreamCss?.ensureStyle?.(doc, activeCfg);
    pulseCraftDirty = false;
    themeSliceDirty = false;
    convPassDirty = true;
    edgePassDirty = false;
    ensureResizeEdges(doc);
    ovLayoutDirty = true;
    updateOverviewAvoidance(doc, true);
    if (!resizeBound && typeof window !== 'undefined') {
      window.addEventListener('resize', onWinResize);
      window.addEventListener('focus', onWinResize);
      doc.addEventListener('visibilitychange', onVisibilityChange);
      resizeBound = true;
    }
    if (!scrollListenersBound) {
      doc.addEventListener('wheel', onStreamScrollWheel, { passive: true, capture: true });
      doc.addEventListener('keydown', onStreamScrollKey, true);
      doc.addEventListener('pointerdown', onStreamPointerDown, true);
      doc.addEventListener('click', onStreamScrollClick, true);
      scrollListenersBound = true;
    }
    if (!fileTipBound) {
      doc.addEventListener('mouseover', onFileTipOver, { passive: true });
      doc.addEventListener('mouseout', onFileTipOut, { passive: true });
      doc.addEventListener('mousedown', onFileTipDismiss, { passive: true });
      doc.addEventListener('contextmenu', onFileTipDismiss, { passive: true });
      doc.addEventListener('scroll', onFileTipScroll, { passive: true, capture: true });
      fileTipBound = true;
    }
    const onMut = (muts) => {
      if (destroyed || isMutating) return;
      let anyDirty = false;
      const convSeen = new WeakMap();
      for (let i = 0; i < muts.length; i++) {
        const m = muts[i];
        const rawT = m && m.target;
        const t = rawT && rawT.nodeType === 1 ? rawT : rawT?.parentElement;
        if (!t || t.nodeType !== 1) continue;
        if (t === doc.documentElement) {
          if (!m.attributeName || m.attributeName === 'data-ag-cs-theme' || m.attributeName === 'data-ag-wb-style') {
            G.__agPrismWbStreamCss?.ensureStyle?.(doc, activeCfg);
            themeSliceDirty = false;
          }
          continue;
        }
        const tid = t.getAttribute?.('data-testid') || '';
        if (t === doc.body || tid === 'overview-panel' || tid === 'overview-panel-host' || tid === 'overview-panel-host-gutter' || tid === 'toggle-overview-panel' || t.hasAttribute?.('data-main-content-body')) {
          if (tid === 'overview-panel' || tid === 'overview-panel-host' || tid === 'overview-panel-host-gutter' || tid === 'toggle-overview-panel') {
            scheduleOvSettle(doc);
          } else {
            ovLayoutDirty = true;
            edgePassDirty = true;
          }
          if (t === doc.body) {
            pulseCraftDirty = true;
            convPassDirty = true;
          }
          anyDirty = true;
          continue;
        }
        if (t.id === 'ag-prism-pulse-bar' || t.id === 'ag-pulse-status-bar' || t.id === 'ag-prism-overlay-portal' || tid === 'ag-prism-dock-host') {
          pulseCraftDirty = true;
          anyDirty = true;
          continue;
        }
        if (!convPassDirty) {
          let inConv = convSeen.get(t);
          if (inConv === undefined) {
            inConv = Boolean(t.closest?.('[data-testid="conversation-view"], [data-markdown-root]'));
            convSeen.set(t, inConv);
          }
          if (inConv) {
            convPassDirty = true;
            anyDirty = true;
          }
        } else {
          anyDirty = true;
        }
      }
      if (anyDirty || ovLayoutDirty || convPassDirty || pulseCraftDirty || themeSliceDirty) {
        schedulePass(true);
      }
    };
    const bus = G.__agDomBus || G.__agPrismDomBus;
    if (!busUnsub && !mo && bus && typeof bus.subscribe === 'function') {
      busUnsub = bus.subscribe(onMut, {
        priority: 'low',
        throttleMs: 180,
        observeOptions: { childList: true, subtree: true, attributes: true, attributeFilter: ['data-ag-cs-theme', 'data-ag-wb-style', 'aria-pressed', 'aria-expanded'] },
      });
    } else if (!busUnsub && !mo && typeof MutationObserver === 'function' && doc.body) {
      mo = new MutationObserver(onMut);
      mo.observe(doc.body, { childList: true, subtree: true });
    }
    schedulePass();
    return true;
  }

  function destroy() {
    destroyed = true;
    curOvInset = -1;
    curOvExtra = -1;
    lastOvTarget = null;
    ovLayoutDirty = true;
    convPassDirty = true;
    edgePassDirty = true;
    themeSliceDirty = false;
    fullInlinePass = true;
    lastInlineConvCid = '';
    cachedScroller = null;
    cachedMainBody = null;
    lastOvPanelRef = null;
    lastTogglePressed = '';
    userManualScrollUp = false;
    if (ro) { try { ro.disconnect(); } catch {} ro = null; roMainBody = null; roOvPanel = null; roOvGutter = null; roMsgParent = null; }
    if (ovSettleRaf && typeof cancelAnimationFrame === 'function') { try { cancelAnimationFrame(ovSettleRaf); } catch {} ovSettleRaf = 0; }
    if (ovSettleTimer) { clearTimeout(ovSettleTimer); ovSettleTimer = null; }
    if (burstTimerA) { clearTimeout(burstTimerA); burstTimerA = null; }
    if (burstTimerB) { clearTimeout(burstTimerB); burstTimerB = null; }
    if (wheelCheckRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(wheelCheckRaf); wheelCheckRaf = 0; }
    if (dragRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(dragRaf); dragRaf = 0; }
    hasAnyTurnFolds = false;
    pulseCraftDirty = true;
    if (resizeBound && typeof window !== 'undefined') {
      window.removeEventListener('resize', onWinResize);
      window.removeEventListener('focus', onWinResize);
      const d = getDoc();
      if (d) d.removeEventListener('visibilitychange', onVisibilityChange);
      resizeBound = false;
    }
    if (passTimer) { clearTimeout(passTimer); passTimer = null; }
    if (passRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(passRaf); passRaf = 0; }
    if (busUnsub) { try { busUnsub(); } catch {} busUnsub = null; }
    if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    hideFileTip();
    removeResizeEdges();
    const doc = getDoc();
    if (doc) {
      if (fileTipBound) {
        doc.removeEventListener('mouseover', onFileTipOver);
        doc.removeEventListener('mouseout', onFileTipOut);
        doc.removeEventListener('mousedown', onFileTipDismiss);
        doc.removeEventListener('contextmenu', onFileTipDismiss);
        doc.removeEventListener('scroll', onFileTipScroll, true);
        fileTipBound = false;
      }
      doc.querySelectorAll('[data-ag-orig-title]').forEach((n) => {
        const orig = n.getAttribute('data-ag-orig-title');
        if (orig) n.setAttribute('title', orig);
        n.removeAttribute('data-ag-orig-title');
      });
      try { doc.getElementById(FILE_TIP_ID)?.remove(); } catch {}
      if (scrollListenersBound) {
        doc.removeEventListener('wheel', onStreamScrollWheel, true);
        doc.removeEventListener('keydown', onStreamScrollKey, true);
        doc.removeEventListener('pointerdown', onStreamPointerDown, true);
        doc.removeEventListener('click', onStreamScrollClick, true);
        scrollListenersBound = false;
      }
      G.__agPrismWbStreamCss?.removeStyle?.(doc);
      clearTurnFolds(doc);
      const de = doc.documentElement;
      if (de) {
        de.removeAttribute('data-ag-cs-wb-stream');
        de.removeAttribute('data-ag-wb-style');
        de.removeAttribute('data-ag-cs-wb-grid');
        de.removeAttribute('data-ag-cs-wb-width');
        de.style.removeProperty('--ag-chat-col-w');
        try { ((typeof window !== 'undefined' && window.__agPrismRimSync) || G.__agPrismRimSync)?.(); } catch {}
      }
    }
  }

  return {
    sync,
    destroy,
    getStatus: () => ({ status: destroyed ? 'destroyed' : 'active' }),
  };
});
