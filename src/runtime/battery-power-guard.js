// 笔记本离电自动省电守卫（Issue #315）：仅在 batterySaver === 'on' 时通过 navigator.getBattery() 监听充放电，离电时瞬态降级运行期动效与性能模式且绝不改写 config.json
(function (root, factory) {
  const api = factory(root);
  if (root) root.__agPrismBatteryPowerGuard = api;
  if (typeof window !== 'undefined' && window !== root) window.__agPrismBatteryPowerGuard = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function (G) {
  'use strict';

  const BATTERY_ATTR = 'data-ag-cs-battery-saving', MOTION_ATTR = 'data-ag-cs-motion', PERF_MODE_ATTR = 'data-ag-cs-perf-mode';
  const EVENT_NAME = 'ag-prism-battery-saver-change', PERF_EVENT_NAME = 'ag-prism-perf-mode-change', RM_EVENT_NAME = 'ag-prism-rm-change';
  const ACTIVE_BY_DOC = typeof WeakMap === 'function' ? new WeakMap() : null;

  const isFn = (v) => typeof v === 'function', toOn = (v) => v === true || v === 'on' || v === '1' || v === 1;
  const safe = (fn) => { try { return fn(); } catch { return undefined; } };

  const resolveDoc = (d, w) => (d?.documentElement ? d : w?.document || (typeof document !== 'undefined' ? document : G?.document || null));
  const resolveWin = (w, doc) => (w && (w.navigator || isFn(w.dispatchEvent) || w.document) ? w : doc?.defaultView || (typeof window !== 'undefined' ? window : G || null));

  function getAttr(el, attr, dsKey) {
    if (!el) return null;
    if (isFn(el.getAttribute)) {
      const v = safe(() => el.getAttribute(attr));
      if (v != null && v !== '') return String(v);
      if (el.hasAttribute && !safe(() => el.hasAttribute(attr))) return null;
    }
    return dsKey && el.dataset?.[dsKey] !== undefined ? String(el.dataset[dsKey]) : null;
  }

  function setAttr(el, attr, dsKey, val) {
    if (!el) return false;
    const prev = getAttr(el, attr, dsKey), next = val == null ? null : String(val);
    if (prev === next) return false;
    if (next === null) {
      if (isFn(el.removeAttribute)) safe(() => el.removeAttribute(attr));
      if (dsKey && el.dataset && dsKey in el.dataset) safe(() => { delete el.dataset[dsKey]; });
    } else if (isFn(el.setAttribute)) safe(() => el.setAttribute(attr, next));
    else if (dsKey && el.dataset) safe(() => { el.dataset[dsKey] = next; });
    return true;
  }

  function dispatchEv(win, doc, name, detail) {
    const targets = [];
    if (isFn(win?.dispatchEvent)) targets.push(win);
    if (doc !== win && isFn(doc?.dispatchEvent)) targets.push(doc);
    for (const t of targets) {
      safe(() => {
        const CE = win?.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
        const EV = win?.Event || (typeof Event === 'function' ? Event : null);
        t.dispatchEvent(CE ? new CE(name, { detail }) : EV ? Object.assign(new EV(name), { detail }) : { type: name, detail });
      });
    }
  }

  function sanitizeBaseline(raw) {
    if (!raw || typeof raw !== 'object') return { motionLevel: null, performanceMode: null };
    const m = typeof raw.motionLevel === 'string' && /^(?:off|subtle|standard|ultra)$/.test(raw.motionLevel) ? raw.motionLevel : null;
    const pRaw = typeof raw.performanceMode === 'string' ? raw.performanceMode.trim().toLowerCase() : '';
    const p = pRaw === 'eco' || pRaw === 'performance' ? 'performance' : pRaw === 'quality' ? 'quality' : pRaw === 'balanced' || pRaw === 'auto' ? 'balanced' : null;
    return { motionLevel: m, performanceMode: p };
  }

  const isBatterySaving = (docOv) => getAttr(resolveDoc(docOv, null)?.documentElement, BATTERY_ATTR, 'agCsBatterySaving') === '1';

  function mountBatteryPowerGuard(opts) {
    const o = opts && typeof opts === 'object' ? opts : {}, doc = resolveDoc(o.doc, o.win), win = resolveWin(o.win, doc);
    const onStateChange = isFn(o.onStateChange) ? o.onStateChange : null;
    if (ACTIVE_BY_DOC && doc) safe(() => ACTIVE_BY_DOC.get(doc)?.destroy?.());

    let destroyed = false, enabled = toOn(o.enabled), saving = false, charging = null;
    let batteryMgr = null, probeEpoch = 0, probing = false, baseline = sanitizeBaseline(o.baseline), snapshot = null;

    const getNav = () => win?.navigator || (typeof navigator !== 'undefined' ? navigator : null);
    const getDomBus = () => win?.__agPrismDomBus || G?.__agPrismDomBus || null;
    const getRmGuard = () => win?.__agPrismReducedMotionGuard || G?.__agPrismReducedMotionGuard || null;
    const getState = () => ({ enabled, saving, charging, destroyed, supported: Boolean(batteryMgr || isFn(getNav()?.getBattery)) });

    const notifyMotionConsumers = () => {
      const rm = getRmGuard();
      if (isFn(rm?.notifyChange)) return safe(() => rm.notifyChange(doc, win));
      const rmFn = win?.__agPrismReducedMotion || G?.__agPrismReducedMotion;
      dispatchEv(win, doc, RM_EVENT_NAME, { batterySaving: saving, reduced: isFn(rmFn) ? Boolean(safe(() => rmFn(doc, win))) : saving });
    };

    const applyPerfToDom = (mode) => {
      const bus = getDomBus(), de = doc?.documentElement;
      if (mode && isFn(bus?.applyPerformanceMode)) return safe(() => bus.applyPerformanceMode(mode, doc, win));
      if (setAttr(de, PERF_MODE_ATTR, 'agCsPerfMode', mode) && mode) {
        dispatchEv(win, doc, PERF_EVENT_NAME, { mode, caps: bus?.PERF_CAPS_TABLE?.[mode] });
      }
    };

    const applyDomState = (nextSaving) => {
      const de = doc?.documentElement;
      if (nextSaving === saving) return false;
      if (nextSaving) {
        if (!snapshot && de) {
          const curM = getAttr(de, MOTION_ATTR, 'agCsMotion'), curP = getAttr(de, PERF_MODE_ATTR, 'agCsPerfMode');
          snapshot = { hadMotion: curM !== null, motion: curM, hadPerf: curP !== null, perf: curP };
        }
        saving = true;
        setAttr(de, BATTERY_ATTR, 'agCsBatterySaving', '1');
        setAttr(de, MOTION_ATTR, 'agCsMotion', 'off');
        applyPerfToDom('performance');
      } else {
        saving = false;
        setAttr(de, BATTERY_ATTR, 'agCsBatterySaving', null);
        const snap = snapshot;
        snapshot = null;
        setAttr(de, MOTION_ATTR, 'agCsMotion', baseline.motionLevel ?? (snap?.hadMotion ? snap.motion : null));
        applyPerfToDom(baseline.performanceMode ?? (snap?.hadPerf ? snap.perf : null));
      }
      notifyMotionConsumers();
      dispatchEv(win, doc, EVENT_NAME, getState());
      if (onStateChange) safe(() => onStateChange(getState()));
      return true;
    };

    const reconcile = () => applyDomState(Boolean(!destroyed && enabled && charging === false));
    const syncCharging = (bm) => { charging = typeof bm?.charging === 'boolean' ? bm.charging : null; reconcile(); };
    const onChargingChange = () => { if (!destroyed && enabled && batteryMgr) syncCharging(batteryMgr); };

    const stopProbe = () => {
      probeEpoch += 1; probing = false; charging = null;
      if (batteryMgr) {
        if (isFn(batteryMgr.removeEventListener)) safe(() => batteryMgr.removeEventListener('chargingchange', onChargingChange));
        batteryMgr = null;
      }
    };

    const startProbe = () => {
      if (destroyed || !enabled) return;
      if (batteryMgr) return syncCharging(batteryMgr);
      if (probing) return;
      const nav = getNav();
      if (!isFn(nav?.getBattery)) return syncCharging(null);
      probing = true;
      const ep = ++probeEpoch;
      let p;
      try { p = Promise.resolve(nav.getBattery()); } catch { probing = false; return syncCharging(null); }
      p.then(
        (bm) => {
          probing = false;
          if (destroyed || !enabled || ep !== probeEpoch) return;
          if (!bm || typeof bm !== 'object') return syncCharging(null);
          batteryMgr = bm;
          if (isFn(bm.addEventListener)) safe(() => bm.addEventListener('chargingchange', onChargingChange));
          syncCharging(bm);
        },
        () => { probing = false; if (!destroyed && ep === probeEpoch) syncCharging(null); }
      );
    };

    const ctl = {
      setEnabled(next) {
        const nx = toOn(next);
        if (destroyed || nx === enabled) return getState();
        enabled = nx;
        if (!enabled) { stopProbe(); reconcile(); } else startProbe();
        return getState();
      },
      isEnabled: () => enabled,
      isSaving: () => saving,
      getState,
      updateBaseline(nextBaseline) { return (baseline = sanitizeBaseline(nextBaseline)); },
      refresh() { if (!destroyed && enabled) startProbe(); return getState(); },
      destroy() {
        if (destroyed) return;
        destroyed = true; enabled = false;
        stopProbe(); applyDomState(false);
        if (ACTIVE_BY_DOC && doc && ACTIVE_BY_DOC.get(doc) === ctl) ACTIVE_BY_DOC.delete(doc);
      },
    };
    ctl.dispose = ctl.destroy;
    if (ACTIVE_BY_DOC && doc) ACTIVE_BY_DOC.set(doc, ctl);
    if (enabled) startProbe();
    return ctl;
  }

  function dispose(docOv, winOv) {
    const doc = resolveDoc(docOv, winOv);
    if (ACTIVE_BY_DOC && doc) {
      safe(() => ACTIVE_BY_DOC.get(doc)?.destroy?.());
      ACTIVE_BY_DOC.delete(doc);
    }
    setAttr(doc?.documentElement, BATTERY_ATTR, 'agCsBatterySaving', null);
  }

  return { BATTERY_ATTR, MOTION_ATTR, PERF_MODE_ATTR, EVENT_NAME, isBatterySaving, mountBatteryPowerGuard, dispose };
});
