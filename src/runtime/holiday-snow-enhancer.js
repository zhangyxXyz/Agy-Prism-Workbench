// Ch1 Holiday Snow Enhancer (Antigravity 2.38.0): snow-coverage-aware realistic mist/dust FX, VSync dynamic pacing & mEd pointermove guard
(function (G) {
  'use strict';

  const fn = (v) => typeof v === 'function';
  const LOGIC_H = 112;
  const RIDGE_Y = 56;
  const MAX_PARTICLES = 128;
  const TYPE_COOLDOWN_MS = 85;
  const BURST_COOLDOWN_MS = 260;
  const INTERACT_WINDOW_MS = 1200;
  const IDLE_QUIESCE_MS = 2500;
  const MIN_SNOW_LOAD = 0.04;
  const POINTER_BOTTOM_ZONE_PX = 260;
  const SAMPLE_COLS = 64;
  const OVERLAY_CANVAS_SEL = '[data-testid="holiday-snow-overlay"] canvas:not(.ag-cs-snow-shed-cv),[data-testid="holiday-frost-overlay"] canvas';
  const DRAW_METHODS = ['clearRect', 'fillRect', 'strokeRect', 'drawImage', 'putImageData', 'fill', 'stroke'];

  const PRISM_RAF_RE = /__agPrism|ag-cs-|convAura|smoothCaret|ripple|mascot|snow-shed|stepShed|__agSnowShed|wakeWinBlur|prismRimCtl/i;
  const SNOW_STRONG_RE = /\b(?:holidaySnow|snowOverlay|snowRidge|flakePuffs|snowPuffs)\b/i;
  const SNOW_COMBO_A_RE = /\b(?:snowFlake|snowPuff|holidayFrost)\b/i;
  const SNOW_COMBO_B_RE = /\b(?:stepAndDraw|hasActivePuffs|snowRidge|flakePuffs|snowOverlay)\b/i;
  const PM_SNOW_HINT_RE = /holiday-snow|holidaySnow|snowRidge|hasActivePuffs|stepAndDraw|ridgeHit/i;

  const clamp01 = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);
  const weightLoad = (load, h) => clamp01(load * (0.15 + 0.85 * h));
  const blendEff = (l, g) => Math.max(l * 0.55 + g * 0.45, g * 0.65);
  const ZERO_COVERAGE = Object.freeze({ globalLoad: 0, localLoad: 0, heightFactor: 0, effectiveLoad: 0, burstLoad: 0, activeXs: Object.freeze([]) });

  const memoSrcMatch = (cb, cache, pred) => {
    if (!fn(cb)) return false;
    const hit = cache?.get(cb);
    if (hit !== undefined) return hit;
    let matched = false;
    try {
      const src = '' + cb;
      if (!PRISM_RAF_RE.test(src)) matched = Boolean(pred(src));
    } catch { matched = false; }
    cache?.set(cb, matched);
    return matched;
  };

  const isSnowRafCallback = (cb, cache) => memoSrcMatch(cb, cache, (src) =>
    (src.includes('hasActivePuffs') && src.includes('stepAndDraw')) ||
    SNOW_STRONG_RE.test(src) ||
    (SNOW_COMBO_A_RE.test(src) && SNOW_COMBO_B_RE.test(src)));

  const isHostSnowPointerMove = (listener, cache) => memoSrcMatch(listener, cache, (src) =>
    PM_SNOW_HINT_RE.test(src) ||
    (src.includes('getBoundingClientRect') && src.includes('clientY') && /buttons\s*={2,3}\s*0|buttons\s*!={1,2}\s*0|pointerType|requestAnimationFrame/.test(src)));

  function measureSnowCoverage(overlayEl, caretRatio, customSampler) {
    if (fn(customSampler)) {
      const raw = customSampler(overlayEl, caretRatio);
      if (!raw || typeof raw !== 'object') return ZERO_COVERAGE;
      const gLoad = clamp01(Number(raw.globalLoad));
      const hFactor = clamp01(raw.heightFactor !== undefined ? Number(raw.heightFactor) : gLoad);
      const wGlobal = weightLoad(gLoad, hFactor);
      const lLoad = raw.localLoad !== undefined ? clamp01(Number(raw.localLoad)) : wGlobal;
      const eff = raw.effectiveLoad !== undefined ? clamp01(Number(raw.effectiveLoad)) : blendEff(lLoad, wGlobal);
      const burst = raw.burstLoad !== undefined ? clamp01(Number(raw.burstLoad)) : wGlobal;
      return { globalLoad: gLoad, localLoad: lLoad, heightFactor: hFactor, effectiveLoad: eff, burstLoad: burst, activeXs: Array.isArray(raw.activeXs) ? raw.activeXs : [] };
    }

    const hostCv = overlayEl?.querySelector?.('canvas') || null;
    if (!hostCv) return ZERO_COVERAGE;
    const cw = hostCv.width | 0;
    const ch = hostCv.height | 0;
    if (cw < 8 || ch < 8) return ZERO_COVERAGE;
    const hostCtx = hostCv.getContext?.('2d');
    if (!fn(hostCtx?.getImageData)) return ZERO_COVERAGE;

    // Official mEd snow ridge sits in bottom 64%..80% vertical band (e.g. y=79..99 on 124px canvas)
    const y0 = Math.max(0, Math.floor(ch * 0.64));
    const y1 = Math.min(ch, Math.max(y0 + 1, Math.ceil(ch * 0.8)));
    const bandH = y1 - y0;
    let data;
    try { data = hostCtx.getImageData(0, y0, cw, bandH)?.data; } catch { return ZERO_COVERAGE; }
    if (!data || data.length < cw * bandH * 4) return ZERO_COVERAGE;

    const hasCaret = Number.isFinite(caretRatio);
    const clampedCaret = hasCaret ? Math.max(0.05, Math.min(0.95, caretRatio)) : 0.5;
    const cols = Math.min(SAMPLE_COLS, cw);
    const yStep = bandH > 12 ? 2 : 1;
    const sampledRows = Math.max(1, Math.ceil(bandH / yStep));

    let coveredCols = 0, heightSum = 0, localTotal = 0, localCovered = 0, localHeightSum = 0;
    const activeXs = [];

    for (let c = 0; c < cols; c++) {
      const u = (c + 0.5) / cols;
      const x = Math.min(cw - 1, Math.floor(u * cw));
      let snowRows = 0;
      for (let ry = 0; ry < bandH; ry += yStep) {
        const idx = (ry * cw + x) * 4;
        if (data[idx + 3] >= 28 && data[idx] + data[idx + 1] + data[idx + 2] >= 420) snowRows += 1;
      }
      const colFrac = snowRows / sampledRows;
      if (colFrac > 0) {
        coveredCols += 1;
        heightSum += colFrac;
        activeXs.push(u);
      }
      if (hasCaret && Math.abs(u - clampedCaret) <= 0.12) {
        localTotal += 1;
        if (colFrac > 0) {
          localCovered += 1;
          localHeightSum += colFrac;
        }
      }
    }
    if (coveredCols === 0) return ZERO_COVERAGE;

    const globalLoad = coveredCols / cols;
    const heightFactor = clamp01(heightSum / coveredCols);
    const weightedGlobal = weightLoad(globalLoad, heightFactor);
    const localHeight = localCovered > 0 ? clamp01(localHeightSum / localCovered) : 0;
    const localLoad = hasCaret && localTotal > 0 ? weightLoad(localCovered / localTotal, localHeight) : weightedGlobal;
    const effectiveLoad = blendEff(localLoad, weightedGlobal);

    return { globalLoad, localLoad, heightFactor, effectiveLoad, burstLoad: weightedGlobal, activeXs };
  }

  function mountHolidaySnowEnhancer(o = {}) {
    const W = o.root || window, D = o.doc || W.document, h = D.documentElement, R = Math.random;
    const cT = W.clearTimeout || clearTimeout, sT = W.setTimeout || setTimeout;
    const nowMs = () => (W.performance || Date).now();
    const hAttr = (k) => h?.getAttribute?.(k);
    const customSampler = fn(o.measureSnowCoverage) ? o.measureSnowCoverage : null;
    const getDomBus = fn(o.getDomBus) ? o.getDomBus : () => W.__agPrismDomBus || G.__agPrismDomBus || null;

    const sn = new Map(), cvMap = new Map(), cc = new WeakMap(), pmCache = new WeakMap(), observedRafs = new WeakSet(), sl = new Map(), pmWrappers = new Map(), pool = [];
    const mountedAt = nowMs();

    let dead = 0, ep = 0, gOn = false, winBlurred = false, domBusUnsub = null;
    let oR = 0, oC = 0, oAdd = null, oRm = null, sq = 1e8;
    let lastRunTs = 0, lastInteractAt = -1e9, lastResizeAt = -1e9, shedClearAt = -1e9, interceptedPointerMoves = 0;
    let lastStreamCheckAt = -1e9, cachedSubtreeStreaming = false, rafTickSeq = 0, activeRafTick = 0, currentRafCb = null, observedSnowRafCount = 0;
    let cv = null, ctx = null, activeShell = null, cvWidth = 0, cvDpr = 1;
    let sR = 0, prevTs = 0, lastTypeAt = 0, lastBurstAt = 0, lastSnowLoad = 0, writeCursor = 0;
    let spriteTheme = '', mistSprite = null, dustSprite = null;

    const isRidgeMelting = (now) => now - shedClearAt < 8600;
    const isHardPaused = () => Boolean(D.hidden || winBlurred || hAttr('data-ag-cs-win-blur') === '1');
    const susp = () => Boolean(isHardPaused() || hAttr('data-ag-cs-motion') === 'off' || hAttr('data-ag-cs-perf-mode') === 'performance');
    const isIdleQuiesced = (now) => (now - Math.max(mountedAt, lastInteractAt, lastResizeAt)) > IDLE_QUIESCE_MS && !isRidgeMelting(now);
    const minInitFrames = (rec) => (rec.kind === 'frost' ? 1 : 2);
    const canIdleFreezeCanvases = (now) => {
      if (!cvMap.size || !isIdleQuiesced(now)) return false;
      for (const rec of cvMap.values()) {
        if (rec.paintCount < minInitFrames(rec) || (now - Math.max(mountedAt, lastInteractAt, rec.attachedAt, rec.lastResizeAt)) <= IDLE_QUIESCE_MS) return false;
      }
      return true;
    };

    const isStreaming = () => {
      if (hAttr('data-ag-cs-stream-active') === '1' || hAttr('data-ag-cs-thought-streaming') === '1') return true;
      if (!sn.size || !fn(D.querySelector)) return false;
      const t = nowMs();
      if (t - lastStreamCheckAt >= 400) {
        lastStreamCheckAt = t;
        try { cachedSubtreeStreaming = Boolean(D.querySelector('[data-ag-cs-thought-streaming="1"]')); } catch { cachedSubtreeStreaming = false; }
      }
      return cachedSubtreeStreaming;
    };

    const isBusyOrStreaming = () => {
      if (isStreaming() || hAttr('data-ag-perf-busy') === '1') return true;
      try { return Boolean(getDomBus()?.isBusy?.()); } catch { return false; }
    };

    const wakeHeldRafs = () => { if (!dead && !susp() && oR) sl.forEach((s, k) => { if (s.h) scheduleAlignedRaf(k, s); }); };
    const markInteraction = () => { lastInteractAt = nowMs(); wakeHeldRafs(); };
    const getSnowMinGapMs = (now) => (now - lastInteractAt <= INTERACT_WINDOW_MS ? 16 : 33);

    const getDpr = () => Math.min(2, Math.max(1, Number(W.devicePixelRatio) || 1));
    const onVisChg = fn(o.onVisibilityChange) ? o.onVisibilityChange : null;
    const inv = () => {
      ep++;
      lastResizeAt = nowMs();
      for (const rec of cvMap.values()) { rec.lastResizeAt = lastResizeAt; rec.paintCount = 0; }
      wakeHeldRafs();
      if (!cv || !activeShell) return;
      const targetDpr = getDpr();
      for (const e of sn.keys()) {
        if (e.parentElement === activeShell) {
          const w = e.getBoundingClientRect().width | 0;
          if (w >= 80 && (w !== cvWidth || targetDpr !== cvDpr)) ensureCanvas(activeShell, w);
          break;
        }
      }
    };

    const rF = (f, ownerCb = f) => oR.call(W, (ts) => {
      activeRafTick = ++rafTickSeq;
      const prevCb = currentRafCb;
      currentRafCb = ownerCb;
      try { return f(ts); } finally { currentRafCb = prevCb; activeRafTick = 0; }
    });
    const cF = (k) => oC.call(W, k);
    const armPreWake = (k, s, rem) => {
      s.t = sT(() => {
        s.t = 0;
        if (!sl.has(k)) return;
        if (susp()) s.h = 1; else scheduleAlignedRaf(k, s);
      }, Math.max(4, Math.round(rem - 8)));
    };
    const scheduleAlignedRaf = (k, s) => {
      s.h = s.t = 0;
      s.r = rF((ts) => {
        s.r = 0;
        if (!sl.has(k)) return;
        if (susp()) { s.h = 1; return; }
        const curTs = Number.isFinite(ts) && ts > 0 ? ts : nowMs();
        const rem = lastRunTs > 0 ? getSnowMinGapMs(curTs) - (curTs - lastRunTs) : 0;
        if (rem > 3) {
          if (rem >= 20) armPreWake(k, s, rem);
          else scheduleAlignedRaf(k, s);
          return;
        }
        sl.delete(k);
        lastRunTs = curTs;
        s.c(ts);
      }, s.c);
    };

    function wR(cb) {
      if (!isSnowRafCallback(cb, cc)) return rF(cb);
      const k = ++sq, s = { c: cb, h: +susp(), t: 0, r: 0 };
      sl.set(k, s);
      if (!s.h) {
        const now = nowMs(), gap = getSnowMinGapMs(now);
        const remaining = lastRunTs > 0 ? Math.max(0, gap - (now - lastRunTs)) : gap;
        if (remaining >= 20) armPreWake(k, s, remaining);
        else scheduleAlignedRaf(k, s);
      }
      return k;
    }

    function wC(k) {
      const s = sl.get(k);
      if (!s) return cF(k);
      sl.delete(k);
      if (s.t) cT(s.t);
      if (s.r) cF(s.r);
    }

    const onWinBlur = () => { winBlurred = true; syncState(); };
    const onWinFocus = () => { winBlurred = false; syncState(); };
    const onPassiveInteract = () => { if (!dead) markInteraction(); };
    const onPassiveMove = (ev) => {
      if (dead) return;
      const y = ev?.clientY;
      if (Number.isFinite(y) && y >= (Number(W.innerHeight) || 900) - POINTER_BOTTOM_ZONE_PX) markInteraction();
    };
    const optCaptureKey = (opts) => (typeof opts === 'boolean' ? (opts ? '1' : '0') : opts?.capture ? '1' : '0');

    const invokeRaw = (listener, ctx, ev) => (fn(listener) ? listener.call(ctx, ev) : listener?.handleEvent?.(ev));
    const dropPmEntry = (listener, capKey) => {
      const m = pmWrappers.get(listener), e = m?.get(capKey);
      if (!e) return null;
      m.delete(capKey);
      if (!m.size) pmWrappers.delete(listener);
      if (e.onAbort) e.sig?.removeEventListener?.('abort', e.onAbort);
      return e;
    };

    function wAdd(type, listener, opts) {
      if (type === 'pointermove' && isHostSnowPointerMove(listener, pmCache)) {
        const isObj = opts && typeof opts === 'object', sig = isObj ? opts.signal : null;
        if (sig?.aborted) return oAdd.call(W, type, listener, opts);
        const capKey = optCaptureKey(opts);
        let byCap = pmWrappers.get(listener);
        if (!byCap) pmWrappers.set(listener, (byCap = new Map()));
        if (byCap.has(capKey)) return;
        let wasNearComposer = false;
        const once = Boolean(isObj && opts.once);
        const wrapped = function guardedSnowPointerMove(ev) {
          if (dead) return invokeRaw(listener, this, ev);
          if (susp()) { interceptedPointerMoves += 1; return; }
          const y = ev?.clientY;
          if (Number.isFinite(y) && y < (Number(W.innerHeight) || 900) - POINTER_BOTTOM_ZONE_PX) {
            if (!wasNearComposer) { interceptedPointerMoves += 1; return; }
            wasNearComposer = false;
          } else {
            wasNearComposer = true;
            markInteraction();
          }
          if (once) dropPmEntry(listener, capKey);
          return invokeRaw(listener, this, ev);
        };
        const entry = { wrapped, opts, sig, onAbort: null };
        if (sig?.addEventListener) {
          entry.onAbort = () => { dropPmEntry(listener, capKey); oRm?.call(W, type, wrapped, opts); };
          sig.addEventListener('abort', entry.onAbort, { once: true });
        }
        byCap.set(capKey, entry);
        return oAdd.call(W, type, wrapped, opts);
      }
      return oAdd.call(W, type, listener, opts);
    }

    function wRm(type, listener, opts) {
      if (type === 'pointermove') {
        const entry = dropPmEntry(listener, optCaptureKey(opts));
        if (entry) return oRm.call(W, type, entry.wrapped, opts);
      }
      return oRm.call(W, type, listener, opts);
    }

    const bindGuardListeners = (wFn, dFn) => {
      const cap = { capture: true, passive: true };
      if (wFn) {
        for (const t of ['scroll', 'resize', 'ag-prism-composer-geom-dirty']) wFn.call(W, t, inv, cap);
        wFn.call(W, 'blur', onWinBlur); wFn.call(W, 'focus', onWinFocus);
      }
      if (fn(dFn)) { for (const t of ['keydown', 'pointerdown']) dFn.call(D, t, onPassiveInteract, cap); dFn.call(D, 'pointermove', onPassiveMove, cap); }
    };

    const guard = (on) => {
      if (on === gOn) return;
      gOn = on;
      if (on) {
        if (fn(W.addEventListener) && fn(W.removeEventListener)) {
          oAdd = W.addEventListener; oRm = W.removeEventListener;
          bindGuardListeners(oAdd, D.addEventListener);
          W.addEventListener = wAdd; W.removeEventListener = wRm;
        }
        if (fn(W.requestAnimationFrame) && fn(W.cancelAnimationFrame)) {
          oR = W.requestAnimationFrame; oC = W.cancelAnimationFrame;
          W.requestAnimationFrame = wR; W.cancelAnimationFrame = wC;
        }
        return;
      }
      clr();
      if (oAdd && oRm) {
        if (W.addEventListener === wAdd) W.addEventListener = oAdd;
        if (W.removeEventListener === wRm) W.removeEventListener = oRm;
        bindGuardListeners(oRm, D.removeEventListener);
        pmWrappers.forEach((byCap, listener) => {
          byCap.forEach((entry) => {
            if (entry.onAbort && entry.sig?.removeEventListener) entry.sig.removeEventListener('abort', entry.onAbort);
            oRm.call(W, 'pointermove', entry.wrapped, entry.opts);
            if (!entry.sig?.aborted) oAdd.call(W, 'pointermove', listener, entry.opts);
          });
        });
        pmWrappers.clear();
        oAdd = oRm = null;
      }
      if (oR) {
        if (W.requestAnimationFrame === wR) W.requestAnimationFrame = oR;
        if (W.cancelAnimationFrame === wC) W.cancelAnimationFrame = oC;
        sl.forEach((s) => {
          if (s.t) cT(s.t);
          if (s.r) cF(s.r);
          rF(s.c);
        });
        sl.clear();
        oR = oC = 0;
        lastRunTs = 0;
        winBlurred = false;
      }
    };

    const isHidCss = (s) => Boolean(s && (s.display === 'none' || s.visibility === 'hidden' || (String(s.opacity) !== '' && Number(s.opacity) === 0)));
    const isOverlayVisible = (el) => {
      if (!el || el.isConnected === false) return false;
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hidden || cur.getAttribute?.('aria-hidden') === 'true' || isHidCss(cur.style)) return false;
        if (fn(W.getComputedStyle)) { try { if (isHidCss(W.getComputedStyle(cur))) return false; } catch {} }
        if (cur === D.body || cur === h) break;
      }
      return true;
    };

    const restoreProp = (obj, k, has, desc) => {
      if (has && desc) Object.defineProperty(obj, k, desc);
      else if (!has) delete obj[k];
    };
    const unwrap = (el, r) => {
      r.o?.disconnect(); r.ls?.clear(); r.mo?.disconnect();
      if (r.w) el.getBoundingClientRect = r.f;
      else delete el.getBoundingClientRect;
      sn.delete(el);
    };

    const resolveCanvasKind = (canvas) => {
      for (let cur = canvas, steps = 0; cur && steps < 8; cur = cur.parentElement, steps++) {
        if (cur.getAttribute?.('data-testid') === 'holiday-frost-overlay') return 'frost';
      }
      return 'snow';
    };
    const shouldAllowHostCanvasPaint = (rec, now) => {
      if (dead) return true;
      if (isHardPaused()) return false;
      if (susp()) return rec.kind === 'frost' && rec.paintCount === 0;
      if (rec.paintCount < minInitFrames(rec)) return true;
      const lastAct = Math.max(mountedAt, lastInteractAt, rec.attachedAt, rec.lastResizeAt);
      if (now - lastAct > IDLE_QUIESCE_MS && !(rec.kind === 'snow' && (isBusyOrStreaming() || isRidgeMelting(now)))) return false;
      const minGap = getSnowMinGapMs(now);
      return !(rec.lastPaintAt > 0 && now - rec.lastPaintAt < minGap - 3);
    };
    const drawSnowRidgeMelt = (c2, origFn, args, dtMs) => {
      if (dtMs >= 160 && dtMs < 2200) return;
      const fly = dtMs < 160, u = fly ? 1 - dtMs / 160 : (dtMs - 2200) / 6300;
      const alpha = fly ? u * u : u * u * (3 - 2 * u), sy = fly ? 0.25 + 0.75 * u : 0.08 + 0.92 * alpha;
      if (fn(c2.save) && fn(c2.restore)) {
        c2.save();
        c2.globalAlpha *= alpha;
        if (fly && fn(c2.translate)) c2.translate(0, -12 * (1 - u));
        if (fn(c2.translate) && fn(c2.scale)) { c2.translate(0, 96.6 * (1 - sy)); c2.scale(1, sy); }
        try { return origFn.apply(c2, args); } finally { c2.restore(); }
      }
      if (fly) return;
      const pa = c2.globalAlpha;
      c2.globalAlpha = pa * alpha;
      try { return origFn.apply(c2, args); } finally { c2.globalAlpha = pa; }
    };
    const unwrapCtx = (rec) => {
      if (!rec.ctx || !rec.origMethods) return;
      rec.origMethods.forEach((orig, m) => restoreProp(rec.ctx, m, orig.hasOwn, orig.desc));
      rec.ctx = rec.origMethods = null;
    };
    const wrapCtx = (rec, ctxObj) => {
      if (!ctxObj || typeof ctxObj !== 'object' || rec.ctx === ctxObj) return;
      unwrapCtx(rec);
      rec.ctx = ctxObj;
      rec.origMethods = new Map();
      for (const m of DRAW_METHODS) {
        const origFn = ctxObj[m];
        if (!fn(origFn)) continue;
        const isPathOp = m === 'fill' || m === 'stroke';
        rec.origMethods.set(m, { hasOwn: Object.hasOwn(ctxObj, m), desc: Object.getOwnPropertyDescriptor(ctxObj, m) });
        ctxObj[m] = function guardedHostCanvasDraw(...args) {
          if (dead) return origFn.apply(this, args);
          const now = nowMs(), tid = activeRafTick || 0;
          if (tid) {
            if (currentRafCb && !observedRafs.has(currentRafCb)) { observedRafs.add(currentRafCb); observedSnowRafCount += 1; }
            if (rec.lastTickId !== tid) {
              rec.lastTickId = tid;
              rec.skipThisTick = !shouldAllowHostCanvasPaint(rec, now);
              if (rec.skipThisTick) rec.skippedFrames += 1; else { rec.paintCount += 1; rec.lastPaintAt = now; }
            }
            if (rec.skipThisTick) return;
          }
          if (isPathOp && rec.kind === 'snow' && args[0] && typeof args[0] === 'object') {
            const dtMs = now - shedClearAt;
            if (dtMs >= 0 && dtMs < 8500) return drawSnowRidgeMelt(this, origFn, args, dtMs);
          }
          return origFn.apply(this, args);
        };
      }
    };
    const unwrapHostCanvas = (canvas, rec) => {
      rec.ro?.disconnect();
      unwrapCtx(rec);
      restoreProp(canvas, 'getContext', rec.hasOwnGetCtx, rec.getCtxDesc);
      cvMap.delete(canvas);
    };
    const wrapHostCanvas = (canvas) => {
      if (!canvas || canvas.isConnected === false) return;
      const existing = cvMap.get(canvas);
      if (existing) {
        existing.kind = resolveCanvasKind(canvas);
        if ((canvas.width | 0) !== existing.lastW || (canvas.height | 0) !== existing.lastH) {
          existing.lastW = canvas.width | 0; existing.lastH = canvas.height | 0;
          existing.paintCount = 0; existing.lastResizeAt = nowMs();
        }
        return;
      }
      const origGetCtx = canvas.getContext;
      const rec = {
        kind: resolveCanvasKind(canvas), ctx: null, origMethods: null, ro: null,
        hasOwnGetCtx: Object.hasOwn(canvas, 'getContext'),
        getCtxDesc: Object.getOwnPropertyDescriptor(canvas, 'getContext'),
        attachedAt: nowMs(), lastResizeAt: -1e9, lastPaintAt: 0,
        lastTickId: -1, skipThisTick: false, paintCount: 0, skippedFrames: 0,
        lastW: canvas.width | 0, lastH: canvas.height | 0,
      };
      if (fn(origGetCtx)) {
        canvas.getContext = function guardedSnowGetContext(type) {
          const out = origGetCtx.apply(this, arguments);
          if (type === '2d' && out && !dead) wrapCtx(rec, out);
          return out;
        };
      }
      if (fn(W.ResizeObserver)) {
        try { rec.ro = new W.ResizeObserver(() => { if (!dead) inv(); }); rec.ro.observe(canvas); } catch {}
      }
      cvMap.set(canvas, rec);
    };
    const syncCanvases = () => {
      const curSet = new Set(!dead && fn(D.querySelectorAll) ? D.querySelectorAll(OVERLAY_CANVAS_SEL) || [] : []);
      if (!dead) sn.forEach((_, e) => { const c = e.querySelector?.('canvas'); if (c && c !== cv) curSet.add(c); });
      cvMap.forEach((rec, cEl) => { if (!curSet.has(cEl) || cEl.isConnected === false) unwrapHostCanvas(cEl, rec); });
      curSet.forEach(wrapHostCanvas);
    };
    const obsLay = (el, r) => {
      if (!r.o) return;
      const cand = new Set([el, el.parentElement]);
      try { cand.add(el.closest?.('[data-tiling-pane]')); cand.add(el.closest?.('[data-testid="conversation-view"]')); } catch {}
      try { D.querySelectorAll?.('[data-testid="sidebar-split"]>div:first-child,[data-testid="aux-pane-split"],.agy-sheet')?.forEach((c) => cand.add(c)); } catch {}
      const next = new Set();
      for (const c of cand) if (c && c.isConnected !== false) next.add(c);
      if (r.ls) for (const old of r.ls) if (!next.has(old)) { try { r.o.unobserve?.(old); } catch {} }
      for (const c of next) if (!r.ls?.has(c)) { try { r.o.observe(c); } catch {} }
      r.ls = next;
    };
    const readCtxFrac = (e) => { const v = parseFloat(e?.getAttribute?.('data-context-fraction')); return Number.isFinite(v) ? v : -1; };
    const syncOverlays = () => {
      if (dead) return;
      const nl = D.querySelectorAll?.('[data-testid="holiday-snow-overlay"]');
      if (nl) {
        const cur = new Set(nl);
        for (const [el, r] of sn) if (!cur.has(el) || el.isConnected === false) unwrap(el, r);
        for (const el of cur) {
          if (sn.has(el)) { obsLay(el, sn.get(el)); continue; }
          const g = el.getBoundingClientRect;
          if (!fn(g)) continue;
          const r = { f: g, w: Object.hasOwn(el, 'getBoundingClientRect'), o: null, mo: null, ls: null, cf: readCtxFrac(el) };
          el.getBoundingClientRect = function () { return r.b && r.e === ep ? r.b : ((r.e = ep), (r.b = r.f.call(this))); };
          if (fn(W.ResizeObserver)) { r.o = new W.ResizeObserver(inv); obsLay(el, r); }
          if (fn(W.MutationObserver)) {
            try {
              r.mo = new W.MutationObserver(() => {
                if (dead) return;
                const nf = readCtxFrac(el), pf = r.cf;
                if (nf !== pf) {
                  r.cf = nf;
                  if (nf >= 0 && pf >= 0) {
                    markInteraction();
                    if (pf - nf >= 0.12) triggerShed(el, { mode: 'burst', minLoad: clamp01(0.22 + pf * 0.78) });
                  }
                }
                onVisChg?.();
              });
              r.mo.observe(el, { attributes: true, attributeFilter: ['style', 'class', 'hidden', 'aria-hidden', 'data-context-fraction'] });
            } catch {}
          }
          sn.set(el, r);
        }
      }
      syncCanvases();
      guard(sn.size > 0 || cvMap.size > 0);
    };

    const clr = () => {
      if (sR) { if (oC) cF(sR); sR = 0; }
      if (cv) { cv.remove?.(); cv = null; }
      ctx = activeShell = null; cvWidth = prevTs = writeCursor = 0; pool.length = 0;
    };

    const bakeRadialSprite = (size, stops) => {
      const c = D.createElement?.('canvas');
      if (!c) return null;
      c.width = size; c.height = size;
      const c2 = c.getContext?.('2d');
      if (c2 && fn(c2.createRadialGradient) && fn(c2.fillRect)) {
        const half = size / 2, g = c2.createRadialGradient(half, half, 0, half, half, half);
        for (const [pos, col] of stops) g.addColorStop(pos, col);
        c2.fillStyle = g; c2.fillRect(0, 0, size, size);
      }
      return c;
    };

    const ensureSprites = (isLight) => {
      const key = isLight ? 'light' : 'dark';
      if (spriteTheme === key && mistSprite && dustSprite) return;
      spriteTheme = key;
      const mk = (arr, def) => arr.map(([p, a, c = def]) => [p, `rgba(${c},${a})`]);
      mistSprite = bakeRadialSprite(32, isLight
        ? mk([[0, 0.92, '148,184,220'], [0.28, 0.62, '164,196,228'], [0.58, 0.22, '176,204,232'], [0.82, 0.05], [1, 0]], '186,212,236')
        : mk([[0, 0.92, '238,246,255'], [0.28, 0.58, '220,236,255'], [0.58, 0.2, '206,228,252'], [0.82, 0.05], [1, 0]], '196,222,250'));
      dustSprite = bakeRadialSprite(12, isLight
        ? mk([[0, 0.95, '138,176,214'], [0.45, 0.45], [1, 0]], '156,190,224')
        : mk([[0, 0.96, '244,249,255'], [0.45, 0.46], [1, 0]], '220,236,255'));
    };

    const pushParticle = (p) => { if (pool.length < MAX_PARTICLES) pool.push(p); else { pool[writeCursor] = p; writeCursor = (writeCursor + 1) % MAX_PARTICLES; } };

    const pickSnowX = (w, isType, caretRatio, activeXs) => {
      const pad = 12, clampX = (x) => Math.max(pad, Math.min(w - pad, x));
      const hasCaret = isType && Number.isFinite(caretRatio), targetU = hasCaret ? Math.max(0.05, Math.min(0.95, caretRatio)) : 0.5;
      if (activeXs && activeXs.length > 0) {
        let candidates = activeXs;
        if (hasCaret && R() < 0.8) { const near = activeXs.filter((u) => Math.abs(u - targetU) <= 0.16); if (near.length > 0) candidates = near; }
        const u = candidates[(R() * candidates.length) | 0];
        return clampX(u * w + (R() - 0.5) * (w / SAMPLE_COLS) * 1.6);
      }
      if (hasCaret && R() < 0.78) return clampX(targetU * w + (R() + R() - 1) * 90);
      return pad + R() * Math.max(20, w - pad * 2);
    };

    const spawnParticles = (w, isType, caretRatio, cov, loadOv) => {
      const load = Number.isFinite(loadOv) ? loadOv : (isType ? cov.effectiveLoad : cov.burstLoad), norm = clamp01((load - MIN_SNOW_LOAD) / (1 - MIN_SNOW_LOAD)), activeXs = cov.activeXs;
      const mid = (load - 0.3) / 0.35, hi = Math.min(1, (load - 0.65) / 0.35), rnd = Math.round;
      const [mistCount, dustCount, flakeCount] = isType
        ? (load < 0.3 ? [2 + rnd(norm * 5), 3 + rnd(norm * 8), 0]
          : load < 0.65 ? [4 + rnd(mid * 4), 6 + rnd(mid * 6), mid > 0.5 ? 2 : 1]
          : [7 + rnd(hi * 5), 10 + rnd(hi * 6), 2 + rnd(hi * 2)])
        : [rnd(8 + norm * 24), rnd(14 + norm * 34), rnd(4 + norm * 8)];
      const spreadScale = (isType ? 0.72 : 1.05) + norm * 0.55, sizeScale = 0.85 + norm * 0.55, mistBase = (isType ? 0.055 : 0.085) + norm * 0.125;
      const layers = [
        [mistCount, 4, 38, isType ? [-8, 20] : [-24, -42], 10 * sizeScale, 10 * sizeScale, () => mistBase * (0.78 + R() * 0.42), 0.52, 0.28, 6, 8, 2.8, 2.2, 1.9, 0.7, isType ? 18 : 32, 24],
        [dustCount, 4, 62, isType ? [-10, 24] : [-38, -68], 0.65, 0.85, () => (isType ? 0.32 : 0.4) + norm * 0.34 + R() * 0.18, 0.48, 0.32, 8, 10, 4.2, 3.3, 2.1, 1.1, isType ? 35 : 82, isType ? 40 : 52],
        [flakeCount, 3, 48, isType ? [-14, 26] : [-46, -72], 1.45, 0.75, () => (isType ? 0.45 : 0.54) + norm * 0.32 + R() * 0.12, 0.52, 0.28, 10, 10, 4.0, 2.6, 1.6, 0.7, isType ? 55 : 92, isType ? 40 : 52],
      ];
      layers.forEach(([cnt, yJit, vxS, [vy0, vyS], r0, rS, mkA, l0, lS, sw0, swS, fq0, fqS, dg0, dgS, g0, gS], kind) => {
        for (let i = 0; i < cnt; i++) {
          pushParticle({
            x: pickSnowX(w, isType, caretRatio, activeXs), kind, age: 0, phase: R() * 6.283,
            y: RIDGE_Y + (R() - 0.5) * yJit, vx: (R() - 0.5) * vxS * spreadScale, vy: vy0 + R() * vyS,
            r: r0 + R() * rS, alpha: mkA(), life: l0 + R() * lS, sway: sw0 + R() * swS,
            freq: fq0 + R() * fqS, drag: dg0 + R() * dgS, g: g0 + R() * gS,
          });
        }
      });
    };

    const stepShed = (ts) => {
      sR = 0;
      if (dead || susp() || !oR || !cv || !ctx || cv.isConnected === false) return clr();
      const dt = prevTs ? Math.min(0.05, Math.max(0.004, (ts - prevTs) / 1000)) : 0.016;
      prevTs = ts;
      if (fn(ctx.setTransform)) ctx.setTransform(cvDpr, 0, 0, cvDpr, 0, 0);
      ctx.clearRect(0, 0, cvWidth, LOGIC_H);
      const isLight = hAttr('data-ag-cs-theme') === 'light';
      ensureSprites(isLight);
      const canDrawImg = fn(ctx.drawImage) && mistSprite && dustSprite;
      let writeIdx = 0;
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];
        p.age += dt;
        if (p.age >= p.life) continue;
        const damp = Math.exp(-p.drag * dt);
        p.vx *= damp; p.vy = p.vy * damp + p.g * dt;
        const swayVx = p.sway ? Math.sin(p.age * p.freq + p.phase) * p.sway : 0;
        p.x += (p.vx + swayVx) * dt; p.y += p.vy * dt;
        if (p.y > LOGIC_H + 24 || p.x < -32 || p.x > cvWidth + 32) continue;
        const progress = p.age / p.life, rem = 1 - progress, fadeIn = p.age < 0.06 ? p.age / 0.06 : 1, a = p.alpha * fadeIn * rem * rem;
        if (a > 0.005) {
          ctx.globalAlpha = a;
          if (canDrawImg) {
            const isMist = p.kind === 0, rad = isMist ? p.r * (0.7 + 0.9 * progress) : p.r * (p.kind === 2 ? 2.1 : 1.9);
            ctx.drawImage(isMist ? mistSprite : dustSprite, p.x - rad, p.y - rad, rad * 2, rad * 2);
          } else if (fn(ctx.beginPath) && fn(ctx.arc) && fn(ctx.fill)) {
            ctx.fillStyle = isLight ? '#94b8dc' : '#dcecff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.kind === 0 ? p.r * 0.4 : p.r, 0, 6.2832); ctx.fill();
          }
        }
        pool[writeIdx++] = p;
      }
      pool.length = writeIdx;
      if (writeCursor >= pool.length) writeCursor = 0;
      if (pool.length === 0) return clr();
      sR = rF(stepShed);
    };

    const sizeCv = (c, c2, w, dpr) => {
      c.width = Math.round(w * dpr); c.height = Math.round(LOGIC_H * dpr);
      if (!fn(c2.setTransform) && dpr !== 1) c2.scale?.(dpr, dpr);
    };
    const ensureCanvas = (sh, w) => {
      const nextDpr = getDpr();
      if (cv && ctx && activeShell === sh && cv.isConnected !== false) {
        if (cvWidth !== w || cvDpr !== nextDpr) { cvWidth = w; cvDpr = nextDpr; sizeCv(cv, ctx, w, nextDpr); }
        return true;
      }
      if (cv) { cv.remove?.(); cv = ctx = null; }
      const c = D.createElement('canvas'), c2 = c?.getContext?.('2d');
      if (!c2) return false;
      c.className = 'ag-cs-snow-shed-cv'; sizeCv(c, c2, w, nextDpr);
      sh.appendChild(c); cv = c; ctx = c2; activeShell = sh; cvWidth = w; cvDpr = nextDpr;
      return true;
    };

    const nodeContains = (parent, child) => {
      if (!parent || !child) return false;
      if (fn(parent.contains)) return parent.contains(child);
      for (let cur = child; cur; cur = cur.parentElement || cur.parentNode) if (cur === parent) return true;
      return false;
    };

    const triggerShed = (sc, opts = null) => {
      const now = nowMs();
      const isType = Boolean(opts && opts.mode === 'type');
      if (dead || susp() || !sn.size || !oR) return false;
      if (isType ? now - lastTypeAt < TYPE_COOLDOWN_MS : now - lastBurstAt < BURST_COOLDOWN_MS) return false;

      let el = null;
      for (const e of sn.keys()) {
        if (!isOverlayVisible(e)) continue;
        if (!sc || sc === e || nodeContains(e.parentElement, sc)) { el = e; break; }
      }
      const sh = el?.parentElement;
      if (!el || !sh) return false;

      // Sample real host snow accumulation (< 0.05ms, only on trigger; 0 snow => strict 0 FX / 0 DOM / 0 rAF)
      const cov = measureSnowCoverage(el, opts?.caretRatio, customSampler);
      const minLoad = !isType && Number.isFinite(opts?.minLoad) ? clamp01(opts.minLoad) : 0;
      const load = Math.max(isType ? cov.effectiveLoad : cov.burstLoad, minLoad);
      lastSnowLoad = load;
      if (load < MIN_SNOW_LOAD) return false;

      const w = el.getBoundingClientRect().width | 0;
      if (w < 80 || !ensureCanvas(sh, w)) return false;

      markInteraction();
      if (isType) lastTypeAt = now;
      else { lastBurstAt = shedClearAt = now; }

      spawnParticles(w, isType, opts?.caretRatio, cov, load);
      if (!sR) {
        prevTs = 0;
        sR = rF(stepShed);
      }
      return true;
    };

    const triggerTypingShed = (sc, opts = null) => triggerShed(sc, { ...(opts || {}), mode: 'type' });

    const syncState = () => {
      if (dead) return;
      lastStreamCheckAt = -1e9;
      syncCanvases();
      if (susp()) clr(); else wakeHeldRafs();
    };

    const bus = getDomBus();
    if (fn(bus?.subscribe)) {
      try {
        domBusUnsub = bus.subscribe('holiday-snow-enhancer', () => { if (!dead) syncOverlays(); }, {
          doc: D, win: W, priority: 'low', throttleMs: 120,
          observeOptions: { childList: true, subtree: true, attributes: true, attributeFilter: ['data-testid'] },
        });
      } catch { domBusUnsub = null; }
    }
    syncOverlays();
    return {
      syncState, syncOverlays, invalidateRects: inv, markInteraction, triggerShed, triggerTypingShed,
      getStatus: () => {
        let held = 0, skippedCanvasFrames = 0;
        sl.forEach((s) => (held += s.h));
        cvMap.forEach((rec) => { skippedCanvasFrames += rec.skippedFrames; });
        return {
          status: dead ? 'destroyed' : 'active', wrappedOverlays: sn.size, wrappedCanvases: cvMap.size,
          rafGuarded: !!oR, pointerGuarded: !!oAdd, heldSlots: held, shedActive: !!cv,
          particleCount: pool.length, snowLoad: lastSnowLoad, minGapMs: getSnowMinGapMs(nowMs()),
          streamingThrottled: isBusyOrStreaming(), interceptedPointerMoves,
          idleQuiesced: canIdleFreezeCanvases(nowMs()), observedSnowRafCount, skippedCanvasFrames,
        };
      },
      destroy: () => {
        if (dead) return;
        dead = 1; clr();
        try { domBusUnsub?.(); } catch {}
        domBusUnsub = null;
        sn.forEach((r, e) => unwrap(e, r));
        cvMap.forEach((rec, cEl) => unwrapHostCanvas(cEl, rec));
        guard(0); mistSprite = dustSprite = null;
      },
    };
  }

  const api = { isSnowRafCallback, isHostSnowPointerMove, measureSnowCoverage, mountHolidaySnowEnhancer };
  typeof module < 'u' && (module.exports = api);
  G.__agPrismSnowEnhancerFactory = api;
})(globalThis);
