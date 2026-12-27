// Obsidian Prism - Standard 2D Periodic Picker DOM, Hold-Ring & Live-Badge Sync Helpers
// Adapted from RMvdesi/prism-periodic-console (GPL-3.0)
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module && typeof module.exports === 'object') module.exports = api;
  var hs = [root, typeof globalThis === 'object' ? globalThis : null, typeof window === 'object' ? window : null];
  for (var i = 0; i < hs.length; i += 1) {
    if (hs[i] && typeof hs[i] === 'object' && hs[i].__agPeriodic2dView && typeof hs[i].__agPeriodic2dView === 'object') {
      hs[i].__agPeriodic2dView.__sync = api;
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  var MENU_SEL = '[data-testid="model-selector-panel"],[role="menu"],[data-radix-popper-content-wrapper],[data-radix-menu-content]';

  function isFn(v) { return typeof v === 'function'; }
  function normTarget(n) { return n && n.nodeType === 3 ? n.parentNode : n; }
  function stopEv(ev) {
    if (!ev) return;
    if (isFn(ev.preventDefault)) ev.preventDefault();
    if (isFn(ev.stopPropagation)) ev.stopPropagation();
    if (isFn(ev.stopImmediatePropagation)) ev.stopImmediatePropagation();
  }

  function isConn(docRef, n) {
    if (!n || typeof n !== 'object' || n.isConnected === false) return false;
    if (n.parentNode) {
      for (var c = n, g = 0; c && g < 64; c = c.parentNode, g += 1) {
        if (c.isConnected === false) return false;
        if (docRef && (c === docRef || c === docRef.body || c === docRef.documentElement)) return true;
      }
      return false;
    }
    return n.isConnected === true || Boolean(docRef && (n === docRef || n === docRef.body || n === docRef.documentElement));
  }

  function isIn(node, target) {
    if (!node || !target) return false;
    try { return node === target || (isFn(node.contains) && Boolean(node.contains(target))); } catch (e) { return false; }
  }

  function isEditable(ev, docRef, ownRoot) {
    var chk = function (n) {
      if (!n || typeof n !== 'object' || (ownRoot && isIn(ownRoot, n))) return false;
      var tag = typeof n.tagName === 'string' ? n.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || n.isContentEditable === true) return true;
      if (isFn(n.getAttribute)) {
        var ce = n.getAttribute('contenteditable'), r = n.getAttribute('role');
        if (ce === '' || ce === 'true' || ce === 'plaintext-only' || r === 'textbox' || r === 'searchbox' || r === 'combobox') return true;
      }
      var anc = isFn(n.closest) && n.closest('input,textarea,select,[contenteditable="true"],[contenteditable=""],[role="textbox"]');
      return Boolean(anc && (!ownRoot || !isIn(ownRoot, anc)));
    };
    return chk(ev && ev.target) || Boolean(docRef && chk(docRef.activeElement));
  }

  function mkSynthEvent(doc, rt, kind, type, init) {
    var w = (doc && doc.defaultView) || rt || (typeof globalThis !== 'undefined' ? globalThis : null);
    var Ctor = (kind === 'pointer' && w && isFn(w.PointerEvent) && w.PointerEvent) || (w && isFn(w.MouseEvent) && w.MouseEvent) || (w && isFn(w.Event) && w.Event) || null;
    if (Ctor) { try { return new Ctor(type, init); } catch (e) {} }
    return Object.assign({
      type: type, bubbles: true, cancelable: true, composed: true, defaultPrevented: false, propagationStopped: false, immediatePropagationStopped: false,
      preventDefault: function () { this.defaultPrevented = true; },
      stopPropagation: function () { this.propagationStopped = true; },
      stopImmediatePropagation: function () { this.immediatePropagationStopped = true; this.propagationStopped = true; },
    }, init);
  }

  function isNativeMenuOpen(docRef, btn, ownRoot) {
    try {
      if (btn && isFn(btn.getAttribute)) {
        if (btn.getAttribute('aria-expanded') === 'true' || btn.getAttribute('data-state') === 'open') return true;
        var pop = btn.getAttribute('data-popup-open');
        if (pop !== null && pop !== 'false') return true;
      }
      if (docRef && isFn(docRef.querySelectorAll)) {
        var ms = docRef.querySelectorAll(MENU_SEL);
        for (var i = 0; i < ms.length; i += 1) {
          var m = ms[i];
          if (!m || (ownRoot && isIn(ownRoot, m))) continue;
          if (isFn(m.getAttribute) && (m.getAttribute('data-state') === 'closed' || m.getAttribute('aria-hidden') === 'true' || (m.hasAttribute && m.hasAttribute('hidden')))) continue;
          if (isFn(m.getBoundingClientRect)) {
            var r = m.getBoundingClientRect();
            if (r && r.width === 0 && r.height === 0 && !(m.textContent && String(m.textContent).trim())) continue;
          }
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function resolveHost(doc, br, trig) {
    try {
      var eff = (trig && isConn(doc, trig) ? trig : null) || br.findFallbackModelTrigger(doc, trig);
      var conv = (eff && eff.closest && eff.closest('[data-testid="conversation-view"]')) || (doc && doc.querySelector && doc.querySelector('[data-testid="conversation-view"]'));
      if (conv && isFn(conv.appendChild)) return { host: conv, inFlow: true };
    } catch (e) {}
    return { host: doc ? doc.body : null, inFlow: false };
  }

  function resolveHoldRingStops(p) {
    if (p.accent === 'cobalt') return { track: p.isLight ? 'rgba(37,99,235,0.16)' : 'rgba(102,157,246,0.20)', stops: p.isLight ? [['0%', '#3B82F6'], ['100%', '#1D4ED8']] : [['0%', '#8AC4FF'], ['100%', '#4F8BFF']] };
    if (p.accent === 'iris') return { track: p.isLight ? 'rgba(124,58,237,0.16)' : 'rgba(165,138,248,0.20)', stops: p.isLight ? [['0%', '#8B5CF6'], ['100%', '#5B21B6']] : [['0%', '#C4B5FD'], ['100%', '#8B5CF6']] };
    if (p.accent === 'amber') return { track: p.isLight ? 'rgba(180,83,9,0.18)' : 'rgba(242,184,75,0.20)', stops: p.isLight ? [['0%', '#D97706'], ['100%', '#B45309']] : [['0%', '#FDE68A'], ['100%', '#D97706']] };
    if (p.accent === 'mono') return { track: p.isLight ? 'rgba(15,23,42,0.15)' : 'rgba(212,215,224,0.18)', stops: p.isLight ? [['0%', '#475569'], ['100%', '#0F172A']] : [['0%', '#F2F4F8'], ['100%', '#9BA3B4']] };
    if (p.id === 'warm-dark') return { track: 'rgba(245,232,212,0.18)', stops: [['0%', '#F2B18C'], ['100%', '#D97757']] };
    if (p.id === 'alabaster-light') return { track: 'rgba(52,40,26,0.15)', stops: [['0%', '#D97757'], ['100%', '#A8431E']] };
    if (p.isLight) return { track: 'rgba(15,23,42,0.14)', stops: [['0%', '#3B82F6'], ['100%', '#1D4ED8']] };
    return { track: 'rgba(218,228,255,0.16)', stops: [['0%', '#8AC4FF'], ['100%', '#669DF6']] };
  }

  function spawnHoldRing(doc, rt, sty, btn, reqRaf, holdOpenDelayMs, holdRingDelayMs) {
    if (!doc || !doc.body || !btn || !isFn(btn.getBoundingClientRect)) return null;
    var rect = btn.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    var spec = resolveHoldRingStops(sty.resolvePrismThemeProfile(doc, rt));
    var pad = 2, w = Math.round(rect.width + pad * 2), h = Math.round(rect.height + pad * 2);
    var rw = Math.max(2, w - 2), rh = Math.max(2, h - 2), maxR = Math.min(rw, rh) / 2, r = maxR;
    try {
      if (rt && isFn(rt.getComputedStyle)) {
        var parsedR = parseFloat((rt.getComputedStyle(btn) || {}).borderRadius);
        if (Number.isFinite(parsedR) && parsedR >= 0) r = Math.min(maxR, parsedR + pad - 1);
      }
    } catch (e) {}
    var rStr = r.toFixed(2);
    var wrap = sty.markPeriodicOwnedRoot(sty.mkEl(doc, 'div', 'ag-pp-hold-ring'));
    sty.setStyleVar(wrap, 'left', Math.round(rect.left - pad) + 'px');
    sty.setStyleVar(wrap, 'top', Math.round(rect.top - pad) + 'px');
    sty.setStyleVar(wrap, 'width', w + 'px');
    sty.setStyleVar(wrap, 'height', h + 'px');
    var svg = sty.mkSvg(doc, 'svg', { viewBox: '0 0 ' + w + ' ' + h, fill: 'none', 'aria-hidden': 'true' }), defs = sty.mkSvg(doc, 'defs');
    var grad = sty.mkSvg(doc, 'linearGradient', { id: 'ag-pp-ring-grad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    for (var i = 0; i < spec.stops.length; i += 1) grad.appendChild(sty.mkSvg(doc, 'stop', { offset: spec.stops[i][0], 'stop-color': spec.stops[i][1] }));
    defs.appendChild(grad); svg.appendChild(defs);
    svg.appendChild(sty.mkSvg(doc, 'rect', { x: '1', y: '1', width: String(rw), height: String(rh), rx: rStr, ry: rStr, stroke: spec.track, 'stroke-width': '0.9' }));
    var prog = sty.mkSvg(doc, 'rect', { x: '1', y: '1', width: String(rw), height: String(rh), rx: rStr, ry: rStr, pathLength: '1', stroke: 'url(#ag-pp-ring-grad)', 'stroke-width': '1.4', 'stroke-linecap': 'round', 'stroke-dasharray': '1' });
    svg.appendChild(prog); wrap.appendChild(svg); doc.body.appendChild(wrap);
    var reduced = Boolean(sty && isFn(sty.isReducedMotion) && sty.isReducedMotion(doc, rt));
    var cRaf = rt && isFn(rt.cancelAnimationFrame) ? rt.cancelAnimationFrame.bind(rt) : null;
    var stopped = false, anim = null;
    var handle = {
      el: wrap,
      raf: 0,
      anim: null,
      stop: function () {
        stopped = true;
        if (anim) {
          try { if (isFn(anim.cancel)) anim.cancel(); } catch (e2) {}
          anim = null;
          handle.anim = null;
        }
        if (handle.raf && cRaf) cRaf(handle.raf);
        handle.raf = 0;
      },
      remove: function () {
        handle.stop();
        sty.safeRemove(wrap);
      },
    };
    if (reduced) {
      prog.setAttribute('stroke-dashoffset', '0');
      prog.setAttribute('opacity', '0.78');
      return handle;
    }
    prog.setAttribute('stroke-dashoffset', '1');
    var remainMs = Math.max(80, (Number(holdOpenDelayMs) || 420) - (Number(holdRingDelayMs) || 110));
    if (isFn(prog.animate)) {
      try {
        anim = prog.animate([{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], { duration: remainMs, easing: 'linear', fill: 'forwards' });
      } catch (e3) { anim = null; }
      if (anim) {
        handle.anim = anim;
        return handle;
      }
    }
    var nowMs = function () { return rt && rt.performance && isFn(rt.performance.now) ? rt.performance.now() : Date.now(); };
    var startMs = nowMs();
    var step = function () {
      handle.raf = 0;
      if (stopped || (doc && doc.hidden) || wrap.isConnected === false) return;
      var p = Math.max(0, Math.min(1, (nowMs() - startMs) / remainMs));
      prog.setAttribute('stroke-dashoffset', p >= 1 ? '0' : (1 - p).toFixed(4));
      if (p < 1 && reqRaf) handle.raf = reqRaf(step);
    };
    if (reqRaf) handle.raf = reqRaf(step);
    else prog.setAttribute('stroke-dashoffset', '0');
    return handle;
  }

  function inferOrchBadge(ctx, rawLbl, cat, br, slotByZ, comZ) {
    var cs = [];
    if (ctx && ctx.orchestratorPick && ctx.orchestratorPick.model) cs.push(ctx.orchestratorPick.model);
    var pm = rawLbl ? /[\(\uff08]([^)\uff09]+)[\)\uff09]/.exec(String(rawLbl)) : null;
    if (pm && pm[1]) { cs.push('Gemini ' + pm[1].trim()); cs.push(pm[1].trim()); }
    else if (rawLbl) {
      var bm = /(?:orchestrator|编排|編排|调度器|調度器)\s+(.+)$/i.exec(String(rawLbl).trim());
      if (bm && bm[1]) {
        var subRaw = cat && isFn(cat.stripEffortSuffixFromLabel) ? cat.stripEffortSuffixFromLabel(bm[1]).baseName : bm[1].trim();
        if (subRaw) { cs.push(subRaw); cs.push('Gemini ' + subRaw); }
      }
    }
    if (ctx && ctx.orchestratorDefaultPlanner) cs.push(ctx.orchestratorDefaultPlanner);
    for (var i = 0; i < cs.length; i += 1) {
      var p = cat.parseElementModelLabel(cs[i]);
      if (p) return br.formatOrchElementCompactBadge(p.slotZ, slotByZ.get(p.slotZ));
      var rs = typeof cs[i] === 'string' ? cs[i] : String(cs[i].label || cs[i].modelId || '');
      if (/\b(?:opus|sonnet|haiku|claude|flash|gpt|codex)\b/i.test(rs)) return br.formatOrchAuxCompactBadge(rs, rs);
    }
    return comZ !== null ? br.formatOrchElementCompactBadge(comZ, slotByZ.get(comZ)) : '0\u00b76C';
  }

  function resolveBadge(btn, env) {
    if (!btn) return null;
    var rt = env.rt, doc = env.doc, cat = env.cat, br = env.br, vw = env.vw, olb = env.olb;
    var slotByZ = env.slotByZ, exclRe = env.exclRe;
    var ctx = br.readHostModelContext(btn, rt, doc), sel = ctx && ctx.selectedModel;
    var cln = br.readCleanButtonLabel(btn, false), cLbl = sel && typeof sel.label === 'string' ? sel.label.trim() : '';
    var getLive = function () {
      return olb && isFn(olb.resolveLiveOrchBadge)
        ? olb.resolveLiveOrchBadge(btn, { doc: doc, root: rt, catalog: cat, hostBridge: br, slotByZ: slotByZ })
        : null;
    };
    var comAux = env.getComAux ? env.getComAux(btn) : null;
    if (comAux) {
      var mBtn = cln && cln === comAux.label;
      var mCtx = (!cln || cln === cLbl) && cLbl && cLbl === comAux.label;
      if (mBtn || mCtx) {
        var lv0 = comAux.id === 'orchestrator' ? getLive() : null;
        return {
          kind: 'aux', auxId: comAux.id,
          shortLabel: lv0 ? lv0.shortLabel : comAux.shortLabel,
          miniKey: lv0 ? lv0.miniKey : comAux.miniKey || 'fallback',
          liveModel: lv0 ? lv0.liveModel : '',
        };
      }
      if (!env.isOpen() && (cln || cLbl) && env.clearComAux) env.clearComAux(btn);
    }
    var mkAux = function (raw, mid) {
      var ah = vw.classifyDirectAuxBadge(raw, mid, function () {
        return inferOrchBadge(ctx, raw, cat, br, slotByZ, env.getComZ ? env.getComZ(btn) : null);
      });
      if (ah && ah.auxId === 'orchestrator') {
        var lv = getLive();
        if (lv) { ah.shortLabel = lv.shortLabel; ah.miniKey = lv.miniKey; ah.liveModel = lv.liveModel || ''; }
        else ah.liveModel = '';
      }
      return ah;
    };
    if (cln) {
      if (!exclRe.test(cln)) {
        var dir = cat.parseElementModelLabel(cln) || (sel && sel.modelId ? cat.parseElementModelLabel({ label: cln, modelId: sel.modelId }) : null);
        if (dir) return { kind: 'element', slotZ: dir.slotZ, symbol: dir.symbol };
      }
      var ah = mkAux(cln, sel && typeof sel.modelId === 'string' && (!cLbl || cLbl === cln) ? sel.modelId : '');
      return ah || null;
    }
    if (sel) {
      var fp = cat.parseElementModelLabel(sel);
      return fp ? { kind: 'element', slotZ: fp.slotZ, symbol: fp.symbol } : mkAux(sel.label, sel.modelId);
    }
    return null;
  }

  function syncMiniKeycapOnButton(btn, prof, env) {
    if (!btn || !env.doc) return;
    var doc = env.doc, sty = env.sty, vw = env.vw, cat = env.cat;
    var ex = btn.querySelector ? btn.querySelector('.ag-pp-mini-keycap') : null;
    var d = resolveBadge(btn, env);
    if (!d) { if (ex) sty.safeRemove(ex); return; }
    var isA = d.kind === 'aux', zT = isA ? '' : String(d.slotZ), sT = isA ? d.shortLabel : d.symbol;
    var lm = isA && d.liveModel ? String(d.liveModel) : '';
    var col = cat.resolveThemeNativeMiniBadgeColors(isA ? d.miniKey : d.slotZ, prof);
    var sig = (isA ? 'aux:' + d.auxId + ':' + sT + ':' + (d.miniKey || '') + ':' + lm : d.slotZ + ':' + d.symbol) + ':' + prof.id + ':' + prof.accent + ':' + (prof.isMono ? '1' : '0');
    var b = ex || sty.markPeriodicOwnedRoot(sty.mkEl(doc, 'span', 'ag-pp-mini-keycap'));
    if (!ex) {
      b.setAttribute('aria-hidden', 'true');
      b.appendChild(sty.mkEl(doc, 'span', 'ag-pp-mk-z', zT));
      b.appendChild(sty.mkEl(doc, 'span', 'ag-pp-mk-sym', sT));
    }
    vw.placeMiniBadge(btn, b);
    if (b.getAttribute('data-sig') !== sig) {
      b.setAttribute('data-sig', sig);
      var zn = b.querySelector ? b.querySelector('.ag-pp-mk-z') : b.firstChild;
      var sn = b.querySelector ? b.querySelector('.ag-pp-mk-sym') : b.children && b.children[1];
      if (zn && zn.textContent !== zT) zn.textContent = zT;
      if (sn && sn.textContent !== sT) sn.textContent = sT;
      if (isA) {
        b.removeAttribute('data-z');
        b.setAttribute('data-aux-id', d.auxId);
        if (lm) b.setAttribute('data-live-model', lm); else b.removeAttribute('data-live-model');
      } else {
        b.removeAttribute('data-aux-id');
        b.removeAttribute('data-live-model');
        b.setAttribute('data-z', String(d.slotZ));
      }
      b.setAttribute('data-symbol', sT);
      sty.setStyleVar(b, '--mk-bg', col.bg);
      sty.setStyleVar(b, '--mk-fg', col.fg);
      sty.setStyleVar(b, '--mk-border', col.border);
    }
  }

  function buildOrchestratorRegistry(ctx, cat) {
    var az = new Set(), aa = new Set(), pz = new Map(), pa = new Map(), lbs = (cat && cat.EFFORT_LABELS) || {};
    var rec = function (raw, fe) {
      if (!raw) return;
      var o = typeof raw === 'string' ? { label: raw, value: raw } : raw;
      if (!o || typeof o.label !== 'string' || !o.label.trim()) return;
      var pe = cat.parseElementModelLabel(o);
      if (pe) {
        az.add(pe.slotZ);
        var ec = fe ? cat.normalizeEnEffortWord(fe) : pe.effort || 'high';
        if (!lbs[ec]) ec = 'high';
        var zm = pz.get(pe.slotZ) || new Map(); pz.set(pe.slotZ, zm);
        if (!zm.has(ec)) zm.set(ec, o);
        return;
      }
      var c = cat.classifyNonElementOption(o, fe);
      if (c && c.groupKey && c.groupKey !== 'orchestrator') {
        aa.add(c.groupKey);
        var am = pa.get(c.groupKey) || new Map(); pa.set(c.groupKey, am);
        if (!am.has(c.variantEffort || 'high')) am.set(c.variantEffort || 'high', o);
      }
    };
    if (ctx && Array.isArray(ctx.orchestratorPlanners)) for (var i = 0; i < ctx.orchestratorPlanners.length; i += 1) rec(ctx.orchestratorPlanners[i], '');
    if (ctx && ctx.orchestratorPlannerIndex instanceof Map) ctx.orchestratorPlannerIndex.forEach(function (m) { if (m instanceof Map) m.forEach(function (o, k) { rec(o, String(k || '')); }); });
    if (!az.size && !aa.size) { az.add(6); az.add(10); az.add(18); aa.add('claude-opus'); }
    return { allowedZSet: az, allowedAuxIdSet: aa, plannerByZ: pz, plannerByAuxId: pa };
  }

  function mergeOrderedLevels(base, pMap, cat) {
    var ord = (cat && cat.EFFORT_ORDER) || ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
    var lbs = (cat && cat.EFFORT_LABELS) || {}, byE = new Map(), out = [];
    for (var i = 0; Array.isArray(base) && i < base.length; i += 1) if (base[i] && base[i].effort) byE.set(base[i].effort, Object.assign({}, base[i]));
    if (pMap instanceof Map) pMap.forEach(function (o, e) { if (!byE.has(e)) byE.set(e, { effort: e, label: lbs[e] || e, option: o, modelOption: o }); });
    for (var k = 0; k < ord.length; k += 1) if (byE.has(ord[k])) out.push(byE.get(ord[k]));
    byE.forEach(function (lv, k) { if (ord.indexOf(k) === -1) out.push(lv); });
    return out;
  }

  var AUX_VENDOR_STYLE_ID = 'ag-prism-pp2d-aux-vendor-css';
  var AUX_VENDOR_CSS = [
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-list{gap:6px;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn{height:24px;padding:0 9px 0 7px;border-radius:6px;gap:0;background:var(--p2-idle-bg);border:1px solid var(--p2-hairline);transition:color var(--p2-cell-dur) ease,background-color var(--p2-cell-dur) ease,border-color var(--p2-cell-dur) ease;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-ico{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;margin-right:5.5px;flex:0 0 auto;color:var(--p2-v-clr,var(--p2-aux-accent));opacity:0.94;transition:opacity var(--p2-cell-dur) ease,transform var(--p2-cell-dur) ease;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-ico svg{display:block;width:100%;height:100%;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-code{font-family:var(--ag-cs-mono-stack,"JetBrains Mono",Consolas,ui-monospace,monospace);font-size:9.5px;font-weight:650;opacity:0.78;margin-right:4px;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-name{font-weight:540;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn[data-aux-vendor="claude"]{--p2-v-clr:#D97757;--p2-v-rgb:217,119,87;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn[data-aux-vendor="openai"]{--p2-v-clr:#4FD1C5;--p2-v-rgb:79,209,197;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn[data-aux-vendor="gemini"]{--p2-v-clr:#4285F4;--p2-v-rgb:66,133,244;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn[data-aux-vendor="orchestrator"]{--p2-v-clr:#4285F4;--p2-v-rgb:168,142,248;}',
    '#ag-prism-periodic-picker-root[data-theme="light"] .ag-pp2d-aux-btn[data-aux-vendor="claude"]{--p2-v-clr:#C25934;--p2-v-rgb:194,89,52;}',
    '#ag-prism-periodic-picker-root[data-theme="light"] .ag-pp2d-aux-btn[data-aux-vendor="openai"]{--p2-v-clr:#0F766E;--p2-v-rgb:15,118,110;}',
    '#ag-prism-periodic-picker-root[data-theme="light"] .ag-pp2d-aux-btn[data-aux-vendor="gemini"]{--p2-v-clr:#2563EB;--p2-v-rgb:37,99,235;}',
    '#ag-prism-periodic-picker-root[data-theme="light"] .ag-pp2d-aux-btn[data-aux-vendor="orchestrator"]{--p2-v-clr:#7C3AED;--p2-v-rgb:124,58,237;}',
    '#ag-prism-periodic-picker-root[data-accent="mono"] .ag-pp2d-aux-btn{--p2-v-clr:currentColor;--p2-v-rgb:148,163,184;}',
    '#ag-prism-periodic-picker-root[data-accent="mono"] .ag-pp2d-aux-ico{filter:grayscale(1) contrast(1.05);}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn:hover:not(.is-orch-locked){color:var(--p2-fg);background:rgba(var(--p2-v-rgb,218,232,255),0.10);border-color:rgba(var(--p2-v-rgb,218,232,255),0.32);}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn:hover:not(.is-orch-locked) .ag-pp2d-aux-ico{opacity:1;transform:scale(1.06);}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn.is-selected{color:var(--p2-fg);font-weight:620;background:rgba(var(--p2-v-rgb,217,119,87),0.14);border-color:rgba(var(--p2-v-rgb,217,119,87),0.44);}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn.is-selected::before{background:var(--p2-v-clr,var(--p2-aux-accent));}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn.is-orch-latched{color:var(--p2-orch-fg);font-weight:620;background:linear-gradient(135deg,rgba(155,125,247,0.16),rgba(223,169,75,0.14));border-color:rgba(223,169,75,0.42);}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn.is-orch-latched .ag-pp2d-aux-code{opacity:1;color:var(--p2-orch-fg);}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn:is(.is-selected,.is-orch-latched) .ag-pp2d-aux-ico{opacity:1;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn.is-orch-locked{background:transparent;border:1px dashed var(--p2-lock-dash);border-radius:6px;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn.is-orch-locked::before{display:none;}',
    '#ag-prism-periodic-picker-root .ag-pp2d-aux-btn.is-orch-locked .ag-pp2d-aux-ico{opacity:0.46;}',
    '#ag-prism-periodic-picker-root[data-compact="xs"] .ag-pp2d-aux-list{gap:4px;}',
    '#ag-prism-periodic-picker-root[data-compact="xs"] .ag-pp2d-aux-btn{height:21px;padding:0 7px 0 5px;}',
    '#ag-prism-periodic-picker-root[data-compact="xs"] .ag-pp2d-aux-ico{width:12px;height:12px;margin-right:4px;}',
  ].join('\n');

  var CLAUDE_OFFICIAL_PATH = 'M19.6 66.5l19.7-11 .3-1-.3-.5h-1l-3.3-.2-11.2-.3L14 53l-9.5-.5-2.4-.5L0 49l.2-1.5 2-1.3 2.9.2 6.3.5 9.5.6 6.9.4L38 49.1h1.6l.2-.7-.5-.4-.4-.4L29 41l-10.6-7-5.6-4.1-3-2-1.5-2-.6-4.2 2.7-3 3.7.3.9.2 3.7 2.9 8 6.1L37 36l1.5 1.2.6-.4.1-.3-.7-1.1L33 25l-6-10.4-2.7-4.3-.7-2.6c-.3-1-.4-2-.4-3l3-4.2L28 0l4.2.6L33.8 2l2.6 6 4.1 9.3L47 29.9l2 3.8 1 3.4.3 1h.7v-.5l.5-7.2 1-8.7 1-11.2.3-3.2 1.6-3.8 3-2L61 2.6l2 2.9-.3 1.8-1.1 7.7L59 27.1l-1.5 8.2h.9l1-1.1 4.1-5.4 6.9-8.6 3-3.5L77 13l2.3-1.8h4.3l3.1 4.7-1.4 4.9-4.4 5.6-3.7 4.7-5.3 7.1-3.2 5.7.3.4h.7l12-2.6 6.4-1.1 7.6-1.3 3.5 1.6.4 1.6-1.4 3.4-8.2 2-9.6 2-14.3 3.3-.2.1.2.3 6.4.6 2.8.2h6.8l12.6 1 3.3 2 1.9 2.7-.3 2-5.1 2.6-6.8-1.6-16-3.8-5.4-1.3h-.8v.4l4.6 4.5 8.3 7.5L89 80.1l.5 2.4-1.3 2-1.4-.2-9.2-7-3.6-3-8-6.8h-.5v.7l1.8 2.7 9.8 14.7.5 4.5-.7 1.4-2.6 1-2.7-.6-5.8-8-6-9-4.7-8.2-.5.4-2.9 30.2-1.3 1.5-3 1.2-2.5-2-1.4-3 1.4-6.2 1.6-8 1.3-6.4 1.2-7.9.7-2.6v-.2H49L43 72l-9 12.3-7.2 7.6-1.7.7-3-1.5.3-2.8L24 86l10-12.8 6-7.9 4-4.6-.1-.5h-.3L17.2 77.4l-4.7.6-2-2 .2-3 1-1 8-5.5z';
  var GEMINI_STAR_PATH = 'M12 1.6C12.75 7.55 16.45 11.25 22.4 12C16.45 12.75 12.75 16.45 12 22.4C11.25 16.45 7.55 12.75 1.6 12C7.55 11.25 11.25 7.55 12 1.6Z';
  var gemSvgSeq = 0;

  function auxVendorOf(slot) {
    var hay = String((slot && (slot.oledAuxId || slot.miniKey || '')) || '') + ' ' + String((slot && (slot.id || '')) || '') + ' ' + String((slot && (slot.title || slot.shortLabel || '')) || '');
    var low = hay.toLowerCase();
    if ((slot && slot.id === 'orchestrator') || /orchestrator/.test(low)) return 'orchestrator';
    if (/claude|anthropic|opus|sonnet|haiku/.test(low)) return 'claude';
    if (/gpt|openai|codex|\bo[134]\b/.test(low)) return 'openai';
    if (/gemini|flash|google/.test(low)) return 'gemini';
    return 'generic';
  }

  function mkGeminiColorSvg(doc, mkSvg) {
    var uid = 'agp2g' + (++gemSvgSeq);
    var svg = mkSvg(doc, 'svg', { width: '14', height: '14', viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' });
    var defs = mkSvg(doc, 'defs');
    var cp = mkSvg(doc, 'clipPath', { id: uid + 'c' });
    cp.appendChild(mkSvg(doc, 'path', { d: GEMINI_STAR_PATH }));
    defs.appendChild(cp);
    var grads = [
      ['r', '50%', '4%', '68%', '#EA4335'],
      ['y', '4%', '50%', '68%', '#FBBC04'],
      ['g', '50%', '96%', '68%', '#34A853'],
      ['b', '96%', '50%', '74%', '#4285F4'],
    ];
    for (var i = 0; i < grads.length; i += 1) {
      var gr = grads[i];
      var rg = mkSvg(doc, 'radialGradient', { id: uid + gr[0], cx: gr[1], cy: gr[2], r: gr[3] });
      rg.appendChild(mkSvg(doc, 'stop', { offset: '0%', 'stop-color': gr[4], 'stop-opacity': '1' }));
      rg.appendChild(mkSvg(doc, 'stop', { offset: '100%', 'stop-color': gr[4], 'stop-opacity': '0' }));
      defs.appendChild(rg);
    }
    svg.appendChild(defs);
    var grp = mkSvg(doc, 'g', { 'clip-path': 'url(#' + uid + 'c)' });
    grp.appendChild(mkSvg(doc, 'rect', { width: '24', height: '24', fill: '#4285F4' }));
    for (var j = 0; j < grads.length; j += 1) {
      grp.appendChild(mkSvg(doc, 'rect', { width: '24', height: '24', fill: 'url(#' + uid + grads[j][0] + ')' }));
    }
    svg.appendChild(grp);
    return svg;
  }

  function mkVendorSvg(doc, mkSvg, vendor) {
    if (vendor === 'claude') {
      var cSvg = mkSvg(doc, 'svg', { width: '14', height: '14', viewBox: '0 0 100 100', fill: 'currentColor', 'aria-hidden': 'true' });
      cSvg.appendChild(mkSvg(doc, 'path', { d: CLAUDE_OFFICIAL_PATH }));
      return cSvg;
    }
    if (vendor === 'orchestrator' || vendor === 'gemini') {
      return mkGeminiColorSvg(doc, mkSvg);
    }
    var svg = mkSvg(doc, 'svg', { width: '14', height: '14', viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' });
    if (vendor === 'openai') {
      svg.appendChild(mkSvg(doc, 'path', { d: 'M12 3.2a4.4 4.4 0 0 1 3.82 2.2l2.9 5a4.4 4.4 0 0 1 0 4.4l-2.9 5a4.4 4.4 0 0 1-3.82 2.2 4.4 4.4 0 0 1-3.82-2.2l-2.9-5a4.4 4.4 0 0 1 0-4.4l2.9-5A4.4 4.4 0 0 1 12 3.2Z', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linejoin': 'round' }));
      svg.appendChild(mkSvg(doc, 'path', { d: 'M12 7.4v9.2M8 9.7l8 4.6M16 9.7l-8 4.6', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }));
      return svg;
    }
    svg.appendChild(mkSvg(doc, 'path', { d: 'M12 3.5l7.2 8.5L12 20.5 4.8 12 12 3.5Z', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linejoin': 'round' }));
    svg.appendChild(mkSvg(doc, 'circle', { cx: '12', cy: '12', r: '2.2', fill: 'currentColor' }));
    return svg;
  }

  function ensureAuxVendorStyle(doc) {
    if (!doc || typeof doc.createElement !== 'function') return;
    var ex = typeof doc.getElementById === 'function' ? doc.getElementById(AUX_VENDOR_STYLE_ID) : null;
    if (ex) { if (ex.textContent !== AUX_VENDOR_CSS) ex.textContent = AUX_VENDOR_CSS; return; }
    var st = doc.createElement('style');
    st.id = AUX_VENDOR_STYLE_ID; st.setAttribute('id', AUX_VENDOR_STYLE_ID); st.setAttribute('data-ag-owned', '1'); st.textContent = AUX_VENDOR_CSS;
    var host = doc.head || doc.documentElement;
    if (host && typeof host.appendChild === 'function') host.appendChild(st);
  }

  function removeAuxVendorStyle(doc, safeRemove) {
    if (!doc || typeof doc.getElementById !== 'function') return;
    var el = doc.getElementById(AUX_VENDOR_STYLE_ID);
    if (el && typeof safeRemove === 'function') safeRemove(el);
    else if (el && typeof el.remove === 'function') el.remove();
  }

  function populateAuxButton(doc, sty, btn, sl, isO, orch, pk) {
    var vendor = auxVendorOf(sl);
    btn.setAttribute('data-aux-vendor', vendor);
    var icoWrap = sty.mkEl(doc, 'span', 'ag-pp2d-aux-ico');
    icoWrap.setAttribute('aria-hidden', 'true');
    icoWrap.appendChild(mkVendorSvg(doc, sty.mkSvg, vendor));
    btn.appendChild(icoWrap);
    if (isO) {
      btn.appendChild(sty.mkEl(doc, 'span', 'ag-pp2d-aux-name', orch ? pk.orchActive : pk.orchShort));
      return;
    }
    btn.appendChild(sty.mkEl(doc, 'span', 'ag-pp2d-aux-name', sl.shortLabel || sl.title || 'Aux'));
  }

  return {
    isFn: isFn, normTarget: normTarget, stopEv: stopEv, isConn: isConn, isIn: isIn,
    isEditable: isEditable, mkSynthEvent: mkSynthEvent, isNativeMenuOpen: isNativeMenuOpen,
    resolveHost: resolveHost, resolveHoldRingStops: resolveHoldRingStops, spawnHoldRing: spawnHoldRing,
    inferOrchBadge: inferOrchBadge, resolveBadge: resolveBadge, syncMiniKeycapOnButton: syncMiniKeycapOnButton,
    buildOrchestratorRegistry: buildOrchestratorRegistry, mergeOrderedLevels: mergeOrderedLevels,
    AUX_VENDOR_STYLE_ID: AUX_VENDOR_STYLE_ID, AUX_VENDOR_CSS: AUX_VENDOR_CSS,
    auxVendorOf: auxVendorOf, mkVendorSvg: mkVendorSvg, ensureAuxVendorStyle: ensureAuxVendorStyle,
    removeAuxVendorStyle: removeAuxVendorStyle, populateAuxButton: populateAuxButton,
  };
});
