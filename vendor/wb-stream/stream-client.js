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

  let activeCfg = null;
  let destroyed = false;
  let mo = null;
  let passTimer = null;
  let isMutating = false;
  let edgeLeft = null;
  let edgeRight = null;
  let badgeEl = null;
  let dragState = null;
  let curOvInset = -1;
  let curOvExtra = -1;
  let resizeBound = false;
  let scrollListenersBound = false;
  let userManualScrollUp = false;
  let lastAutoScrollCid = '';
  let burstTimerA = null;
  let burstTimerB = null;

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
    const d = doc || getDoc();
    if (!d) return null;
    const msgCol = d.querySelector('[data-testid="conversation-view"] div.mx-auto[style*="--max-conversation-width"], div.mx-auto[style*="--max-conversation-width"]');
    return (msgCol && msgCol.parentElement) || null;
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
    } else if (ev.deltaY > 2 && typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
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
      if (btn.getAttribute('data-testid') === 'send-button') {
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
    const wrappers = doc.querySelectorAll('[data-testid="worked-for-collapsible"]');
    let clickedAny = false;
    const sc = getChatMessageScroller(doc);
    const stick = !userManualScrollUp && isScrollerAtBottom(sc);
    for (let i = 0; i < wrappers.length; i++) {
      const w = wrappers[i];
      const btn = w.matches('button') ? w : w.querySelector('button[aria-expanded="false"]');
      if (!btn || unfoldedBtns.has(btn)) continue;
      if (btn.getAttribute('aria-expanded') === 'false') {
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
      clearTurnFolds(doc);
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
      applyTurnFoldVisual(state);
    }
  }

  function applyTurnFoldVisual(state) {
    const count = state.nodes.length;
    for (let i = 0; i < count; i++) state.nodes[i].classList.toggle('ag-cs-turn-folded-node', state.folded);
    state.bar.textContent = state.folded
      ? `\u25b8 Show ${count} process step${count > 1 ? 's' : ''}`
      : `\u25be Hide ${count} process step${count > 1 ? 's' : ''}`;
  }

  function clearTurnFolds(doc) {
    doc.querySelectorAll('.ag-cs-turn-folded-node').forEach((n) => n.classList.remove('ag-cs-turn-folded-node'));
    doc.querySelectorAll('.ag-cs-turn-fold-bar').forEach((n) => n.remove());
  }

  function polishInlinePills(doc) {
    const pills = doc.querySelectorAll('[data-testid="planner-response-text"] :not(pre) > code, [data-testid="planner-response-text"] bdi.context-scope-mention');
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
        doc.documentElement.style.setProperty('--ag-chat-col-w', `${nextW}px`);
        showWidthBadge(doc, nextW);
      }
    });
    const finish = () => {
      if (!dragState || dragState.rail !== rail) return;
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
    const mainBody = doc.querySelector('[data-main-content-body]');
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

  function updateOverviewAvoidance(doc) {
    const mainBody = doc.querySelector('[data-main-content-body]');
    const ovPanel = doc.querySelector('[data-testid="overview-panel"]');
    let rawInset = 0;
    let extraInset = 0;
    try {
      const toggleBtn = doc.querySelector('button[data-testid="toggle-overview-panel"]');
      const closed = toggleBtn && toggleBtn.getAttribute('aria-pressed') === 'false';
      if (!closed && mainBody && ovPanel && ovPanel.offsetWidth > 60) {
        const cs = getComputedStyle(ovPanel);
        const visible = cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05 && !ovPanel.closest('[aria-hidden="true"],[data-state="closed"]');
        if (visible) {
          const mbW = mainBody.clientWidth || mainBody.offsetWidth;
          const mbR = mainBody.getBoundingClientRect();
          const ovR = ovPanel.getBoundingClientRect();
          const overlapping = ovR.left < mbR.right - 20 && ovR.right > mbR.left + 200;
          if (overlapping && mbW > 480) {
            rawInset = Math.max(0, Math.min(Math.round(mbW * 0.45), Math.round(ovPanel.offsetWidth) + 14));
            const conv = doc.querySelector('[data-testid="conversation-view"]');
            const msgCol = mainBody.querySelector('div.mx-auto[style*="--max-conversation-width"]');
            const parentPr = (msgCol && msgCol.parentElement && msgCol.parentElement !== conv)
              ? Math.round(parseFloat(getComputedStyle(msgCol.parentElement).paddingRight) || 0)
              : 0;
            extraInset = Math.max(0, rawInset - parentPr);
          }
        }
      }
    } catch {}
    if (rawInset !== curOvInset || extraInset !== curOvExtra) {
      if (curOvInset !== -1) pinBottomAfterLayoutBurst(doc);
      curOvInset = rawInset;
      curOvExtra = extraInset;
      const target = mainBody || doc.documentElement;
      if (target) {
        target.style.setProperty('--ag-ov-inset', `${rawInset}px`);
        target.style.setProperty('--ag-ov-extra-inset', `${extraInset}px`);
      }
      if (doc.documentElement && target !== doc.documentElement) {
        doc.documentElement.style.setProperty('--ag-ov-inset', `${rawInset}px`);
        doc.documentElement.style.setProperty('--ag-ov-extra-inset', `${extraInset}px`);
      }
    }
  }

  function onWinResize() {
    schedulePass();
  }

  function runPass() {
    passTimer = null;
    if (destroyed || !activeCfg || isMutating) return;
    const doc = getDoc();
    if (!doc) return;
    isMutating = true;
    try {
      updateOverviewAvoidance(doc);
      ensureResizeEdges(doc);
      syncStepUnfold(doc);
      syncTurnEndFold(doc);
      polishInlinePills(doc);
      syncStreamingBottomLock(doc);
    } finally {
      isMutating = false;
    }
  }

  function schedulePass() {
    if (destroyed || isMutating || passTimer) return;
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
    G.__agPrismWbStreamCss?.ensureStyle?.(doc, activeCfg);
    applyRootAttributes(doc, activeCfg);
    ensureResizeEdges(doc);
    updateOverviewAvoidance(doc);
    if (!resizeBound && typeof window !== 'undefined') {
      window.addEventListener('resize', onWinResize);
      resizeBound = true;
    }
    if (!scrollListenersBound) {
      doc.addEventListener('wheel', onStreamScrollWheel, { passive: true, capture: true });
      doc.addEventListener('keydown', onStreamScrollKey, true);
      doc.addEventListener('pointerdown', onStreamPointerDown, true);
      doc.addEventListener('click', onStreamScrollClick, true);
      scrollListenersBound = true;
    }
    if (!mo && typeof MutationObserver === 'function' && doc.body) {
      mo = new MutationObserver(() => schedulePass());
      mo.observe(doc.body, { childList: true, subtree: true });
    }
    schedulePass();
    return true;
  }

  function destroy() {
    destroyed = true;
    curOvInset = -1;
    curOvExtra = -1;
    userManualScrollUp = false;
    if (burstTimerA) { clearTimeout(burstTimerA); burstTimerA = null; }
    if (burstTimerB) { clearTimeout(burstTimerB); burstTimerB = null; }
    if (resizeBound && typeof window !== 'undefined') {
      window.removeEventListener('resize', onWinResize);
      resizeBound = false;
    }
    if (passTimer) { clearTimeout(passTimer); passTimer = null; }
    if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    removeResizeEdges();
    const doc = getDoc();
    if (doc) {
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
      }
    }
  }

  return {
    sync,
    destroy,
    getStatus: () => ({ status: destroyed ? 'destroyed' : 'active' }),
  };
});
