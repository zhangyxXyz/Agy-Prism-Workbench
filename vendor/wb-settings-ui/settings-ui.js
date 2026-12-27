// Ch34 Prism Workbench Settings Tab + Merged Workspace Font Controls (Native Prism DOM, <= 800 lines, 0 innerHTML)
(function (root, factory) {
  try {
    const prev = (typeof window !== 'undefined' && window.__agPrismWbSettingsUi) || (root && root.__agPrismWbSettingsUi);
    if (prev && typeof prev.dispose === 'function') prev.dispose();
  } catch {}
  const api = factory(root);
  if (root) root.__agPrismWbSettingsUi = api;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismWbSettingsUi = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const STYLE_ID = 'ag-prism-workbench-tab-css';
  const TAB_ID = 'workbench';
  const WB_BINDING = '__agPrismWbCall';
  const STORAGE_SUBTAB_KEY = 'ag-prism:settings-subtab';
  const CARD_CLS = 'ag-cs-settings-card divide-y';
  const SEG_BTN_CLS = 'ag-cs-seg-btn data-[pressed]:bg-secondary data-[pressed]:text-foreground';

  const TAB_CSS = [
    '.ag-cs-wb-inp-row{display:inline-flex;align-items:center;gap:6px;flex:0 1 auto;min-width:0;max-width:100%;}',
    '.ag-cs-wb-inp,.ag-cs-wb-inp:focus,.ag-cs-wb-inp:focus-visible{width:210px;min-width:0;max-width:100%;height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--ag-cs-border-1,rgba(255,255,255,.10)) !important;background:var(--_k1,#1F1F1D) !important;color:var(--foreground,#ECECEA);font-size:12px;outline:none !important;box-shadow:none !important;box-sizing:border-box;transition:border-color .14s ease;}',
    '.ag-cs-wb-inp:focus,.ag-cs-wb-inp:focus-visible{border-color:rgba(108,166,240,.52) !important;}',
    'html[data-ag-cs-theme="light"] .ag-cs-wb-inp,html[data-ag-cs-theme="light"] .ag-cs-wb-inp:focus{background:#FFFFFF !important;color:#0F172A;border-color:rgba(15,23,42,.16) !important;}',
    '.ag-cs-wb-clr{height:30px;padding:0 11px;border-radius:8px;border:1px solid var(--ag-cs-border-1,rgba(255,255,255,.10));background:var(--ag-cs-pill-bg,#323230);color:var(--secondary-foreground,#B8B7B2);font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap;flex-shrink:0;transition:color .14s ease,border-color .14s ease;}',
    '.ag-cs-wb-clr:hover{color:var(--foreground,#ECECEA);border-color:var(--ag-cs-border-2,rgba(255,255,255,.18));}',
    'html[data-ag-cs-theme="light"] .ag-cs-wb-clr{background:#F1F5F9;color:#334155;border-color:rgba(15,23,42,.14);}',
  ].join('\n');

  const isZh = (lang) => /^zh/i.test(String(lang || ''));
  const t = (lang, zh, en) => (isZh(lang) ? zh : en);
  const mk = (doc, tag, cls, txt) => {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (txt !== undefined && txt !== null) el.textContent = String(txt);
    return el;
  };

  let rpcSeq = 0;
  const pendingRpc = new Map();
  let suiteCfgCache = null;
  let hostIntegrationsCache = null;
  let suiteCfgHydrating = null;
  let settingsMo = null;
  let settingsBusUnsub = null;
  let settingsMoTimer = null;
  const DOCK_SLOT_IDS = Object.freeze(['wb-style-mode', 'wb-typo-ext', 'wb-workbench-suite']);
  const REMOTE_ACCENT_OPTIONS = (lang) => [
    ['cyan', t(lang, '\u5929\u9752', 'Cyan')],
    ['accent', t(lang, '\u5f3a\u8c03\u8272', 'Accent')],
    ['violet', t(lang, '\u6781\u5149\u7d2b', 'Violet')],
    ['amber', t(lang, '\u7425\u73c0', 'Amber')],
    ['emerald', t(lang, '\u7fe1\u7fe0', 'Emerald')],
    ['muted', t(lang, '\u5f31\u5316', 'Muted')],
  ];

  function applyRemoteToneAttr(doc, cfg) {
    if (!doc?.documentElement) return;
    const raw = String(cfg?.wbRemoteAccent || 'cyan');
    const tone = ['cyan', 'accent', 'violet', 'amber', 'emerald', 'muted'].includes(raw) ? raw : 'cyan';
    if (doc.documentElement.getAttribute('data-ag-wb-remote-tone') !== tone) {
      doc.documentElement.setAttribute('data-ag-wb-remote-tone', tone);
    }
  }

  function ensureStyle(doc) {
    if (!doc || !doc.head) return;
    let st = doc.getElementById(STYLE_ID);
    if (!st) {
      st = doc.createElement('style');
      st.id = STYLE_ID;
      st.setAttribute('data-ag-prism-owned', '1');
      st.textContent = TAB_CSS;
      doc.head.appendChild(st);
    } else if (st.textContent !== TAB_CSS) {
      st.textContent = TAB_CSS;
    }
  }

  function receiveRpcResponse(res) {
    if (!res || typeof res !== 'object') return;
    const cb = pendingRpc.get(String(res.id || ''));
    if (!cb) return;
    pendingRpc.delete(String(res.id || ''));
    try { cb(res); } catch {}
  }

  function callWbRpc(action, params, timeoutMs = 6000) {
    return new Promise((resolve) => {
      const fn = (typeof window !== 'undefined' && window[WB_BINDING]) || G[WB_BINDING];
      if (typeof fn !== 'function') { resolve({ ok: false, error: 'bridge_unavailable' }); return; }
      const id = `csui_${Date.now()}_${++rpcSeq}`;
      const waitMs = Number.isFinite(Number(timeoutMs)) && Number(timeoutMs) > 0 ? Number(timeoutMs) : 6000;
      const timer = setTimeout(() => { pendingRpc.delete(id); resolve({ ok: false, error: 'timeout' }); }, waitMs);
      pendingRpc.set(id, (res) => { clearTimeout(timer); resolve(res); });
      try { fn(JSON.stringify({ id, action, params: params || {} })); }
      catch (err) { clearTimeout(timer); pendingRpc.delete(id); resolve({ ok: false, error: String(err && err.message || err) }); }
    });
  }

  function readVal(key, fallback) {
    if (suiteCfgCache && Object.prototype.hasOwnProperty.call(suiteCfgCache, key)) return suiteCfgCache[key];
    return fallback;
  }

  async function saveSuitePatch(patch, doc) {
    suiteCfgCache = Object.assign({}, suiteCfgCache || {}, patch);
    try {
      (G.__agPrismWbStream || window.__agPrismWbStream)?.sync?.(suiteCfgCache);
      (G.__agPrismWbSidebarFooter || window.__agPrismWbSidebarFooter)?.sync?.(suiteCfgCache);
      (G.__agPrismWbOverview || window.__agPrismWbOverview)?.sync?.(suiteCfgCache);
      (G.__agPrismWbWorkspace || window.__agPrismWbWorkspace)?.sync?.(suiteCfgCache);
      (G.__agPrismWbChat || window.__agPrismWbChat)?.sync?.(suiteCfgCache);
    } catch {}
    const res = await callWbRpc('suite-patch-config', { patch });
    if (res && res.ok && res.config) suiteCfgCache = res.config;
    if (doc && G.__agPrismWbStreamCss?.ensureStyle) {
      G.__agPrismWbStreamCss.ensureStyle(doc, suiteCfgCache);
    }
    if (doc) applyRemoteToneAttr(doc, suiteCfgCache);
    if (doc && patch && Object.prototype.hasOwnProperty.call(patch, 'workbenchStyleMode')) {
      const sm = patch.workbenchStyleMode === 'cyber' ? 'cyber' : 'craft';
      try { doc.documentElement?.setAttribute?.('data-ag-wb-style', sm); } catch {}
      G.__agPrismWbStreamCss?.syncPulseCraftStyle?.(doc, sm === 'craft');
      G.__agPrismWbStreamCss?.syncDockStyle?.(doc, sm);
    }
  }

  function ensureSuiteCfgHydrated(onDone) {
    if (suiteCfgCache) return;
    if (!suiteCfgHydrating) {
      suiteCfgHydrating = callWbRpc('suite-get-config', {}).then((res) => {
        if (res && res.ok) {
          if (res.config) {
            suiteCfgCache = res.config;
            applyRemoteToneAttr(doc, suiteCfgCache);
          }
          if (res.host) hostIntegrationsCache = res.host;
          const doc = typeof document !== 'undefined' ? document : null;
          if (doc && suiteCfgCache) {
            const sm = suiteCfgCache.workbenchStyleMode === 'cyber' ? 'cyber' : 'craft';
            G.__agPrismWbStreamCss?.syncDockStyle?.(doc, sm);
            applyRemoteToneAttr(doc, suiteCfgCache);
          }
        }
        return res;
      }).finally(() => { suiteCfgHydrating = null; });
    }
    if (typeof onDone === 'function') {
      suiteCfgHydrating.then((res) => { if (res && res.ok) onDone(); }).catch(() => {});
    }
  }

  // Matches settings-panel.js buildRow() DOM 1:1 (div[data-ag-cs-row] > div.py-2 > [div.flex-1, div.shrink-0])
  function makePrismRow(doc, rowKey, title, desc, controlEl) {
    const row = mk(doc, 'div');
    row.setAttribute('data-ag-cs-row', rowKey);
    row.setAttribute('data-ag-wb-owned', '1');
    const inner = mk(doc, 'div', 'py-2');
    const tSpan = mk(doc, 'span', '', title);
    tSpan.setAttribute('data-k', 't');
    const dSpan = mk(doc, 'span', 'whitespace-pre-wrap', desc || '');
    dSpan.setAttribute('data-k', 'd');
    const titleLine = mk(doc, 'div', 'ag-cs-settings-title-line');
    titleLine.appendChild(tSpan);
    const textCol = mk(doc, 'div', 'flex-1');
    textCol.appendChild(titleLine);
    if (desc) textCol.appendChild(dSpan);
    inner.appendChild(textCol);
    if (controlEl) {
      const ctrlWrap = mk(doc, 'div', 'shrink-0');
      ctrlWrap.appendChild(controlEl);
      inner.appendChild(ctrlWrap);
    }
    row.appendChild(inner);
    return row;
  }

  // Matches settings-panel.js native sliding switch control 1:1
  function makePrismSwitch(doc, isOn, lang, onToggle) {
    const grp = mk(doc, 'div', 'ag-cs-seg-group');
    grp.setAttribute('role', 'group');
    grp.setAttribute('data-ui-kind', 'switch');
    grp.setAttribute('data-switch-on', isOn ? '1' : '0');
    const thumb = mk(doc, 'span', 'ag-cs-switch-thumb');
    thumb.setAttribute('aria-hidden', 'true');
    grp.appendChild(thumb);

    const opts = [
      [true, t(lang, '\u5f00\u542f', 'On')],
      [false, t(lang, '\u5173\u95ed', 'Off')],
    ];
    for (const [val, lbl] of opts) {
      const b = mk(doc, 'button', SEG_BTN_CLS, lbl);
      b.type = 'button';
      const active = val === Boolean(isOn);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (active) b.setAttribute('data-pressed', '');
      b.tabIndex = active ? -1 : 0;
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onToggle(!isOn, grp);
      });
      grp.appendChild(b);
    }
    return grp;
  }

  // Matches settings-panel.js native segmented picker 1:1
  function makePrismSegmented(doc, options, activeVal, onSelect) {
    const grp = mk(doc, 'div', 'ag-cs-seg-group');
    grp.setAttribute('role', 'group');
    for (const [val, lbl] of options) {
      const b = mk(doc, 'button', SEG_BTN_CLS, lbl);
      b.type = 'button';
      const active = String(val) === String(activeVal);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (active) b.setAttribute('data-pressed', '');
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (!active) onSelect(val);
      });
      grp.appendChild(b);
    }
    return grp;
  }

  // Merge non-overlapping font slots directly as native rows inside Prism's Workspace card
  function syncMergedFontsIntoWorkspace(rootEl, doc, lang) {
    const wsGroup = rootEl.querySelector('[data-ag-cs-group="interaction"]');
    if (!wsGroup) return;
    const card = wsGroup.querySelector('.ag-cs-settings-card') || wsGroup;
    const anchor = card.querySelector('[data-ag-cs-row="codeFont"]') || card.querySelector('[data-ag-cs-row="chatFont"]');
    if (!anchor || !anchor.parentElement) return;

    card.querySelectorAll('[data-ag-wb-merged-font="1"]').forEach((n) => n.remove());
    let insertAfter = anchor.nextElementSibling && anchor.nextElementSibling.hasAttribute('data-ag-cs-ext-custom')
      ? anchor.nextElementSibling
      : anchor;

    const appendRow = (el) => {
      el.setAttribute('data-ag-wb-merged-font', '1');
      insertAfter.insertAdjacentElement('afterend', el);
      insertAfter = el;
    };

    // 1. CJK Optical Font Scale
    const curScale = String(readVal('cjkFontScale', '100'));
    const cjkSeg = makePrismSegmented(
      doc,
      [['94.5', '94.5%'], ['95', '95%'], ['100', '100%']],
      curScale,
      async (val) => {
        await saveSuitePatch({ cjkFontScale: val }, doc);
        syncMergedFontsIntoWorkspace(rootEl, doc, lang);
      }
    );
    appendRow(makePrismRow(
      doc,
      'cjkFontScale',
      t(lang, '\u4e2d\u6587\u5b57\u4f53\u5b57\u9ad8\u6821\u51c6', 'CJK Optical Font Scale'),
      t(lang, '\u8c03\u6574\u6c49\u5b57\u4e0e\u897f\u6587\u89c6\u89c9\u5b57\u9ad8\u6bd4\u4f8b\uff08\u914d\u5408\u4e0a\u65b9\u5bf9\u8bdd/\u4ee3\u7801\u5b57\u4f53\uff09', 'Adjust CJK glyph height relative to Latin text'),
      cjkSeg
    ));

    // 1b. Base Font Weight (improves legibility on thin or light typefaces at 400 weight)
    const curWeight = String(readVal('baseFontWeight', 'default'));
    const weightSeg = makePrismSegmented(
      doc,
      [
        ['default', t(lang, '\u9ed8\u8ba4 (400)', 'Default (400)')],
        ['450', t(lang, '\u9002\u4e2d (450)', 'Medium-Light (450)')],
        ['500', t(lang, '\u6e05\u6670 (500)', 'Crisp (500)')],
      ],
      curWeight,
      async (val) => {
        await saveSuitePatch({ baseFontWeight: val }, doc);
        syncMergedFontsIntoWorkspace(rootEl, doc, lang);
      }
    );
    appendRow(makePrismRow(
      doc,
      'baseFontWeight',
      t(lang, '\u57fa\u7840\u5b57\u91cd\u8865\u507f', 'Base Font Weight'),
      t(lang, '\u9002\u5f53\u63d0\u9ad8\u6b63\u6587\u57fa\u7840\u5b57\u91cd\uff0c\u6539\u5584\u90e8\u5206\u7ec6\u4f53\u5b57\u5e93\u5728 400 \u5b57\u91cd\u4e0b\u504f\u7ec6\u53d1\u865a\u7684\u95ee\u9898', 'Slightly boost base body font weight to improve legibility on thin or light typefaces'),
      weightSeg
    ));

    // 2. Global UI Font & Overview Panel Font
    const extraSlots = [
      ['uiFontCustom', t(lang, '\u5168\u5c40 UI \u5b57\u4f53', 'Global UI Font'), t(lang, '\u8986\u76d6\u4fa7\u680f\u3001\u83dc\u5355\u4e0e\u8bbe\u7f6e\uff08\u7559\u7a7a\u4f7f\u7528\u7cfb\u7edf\u9ed8\u8ba4\uff09', 'Override sidebar, menu & settings font')],
      ['overviewFontCustom', t(lang, '\u53f3\u4fa7\u6982\u89c8\u9762\u677f\u5b57\u4f53', 'Overview Panel Font'), t(lang, '\u7559\u7a7a\u7ee7\u627f\u5168\u5c40 UI \u5b57\u4f53', 'Blank inherits Global UI Font')],
    ];
    for (const [k, ttl, dsc] of extraSlots) {
      const box = mk(doc, 'div', 'ag-cs-wb-inp-row');
      const inp = mk(doc, 'input', 'ag-cs-wb-inp');
      inp.type = 'text';
      inp.maxLength = 160;
      inp.setAttribute('list', 'ag-prism-local-fonts-list');
      inp.value = String(readVal(k, '') || '');
      inp.placeholder = "'Inter', 'PingFang SC', 'Microsoft YaHei UI'";
      const commit = () => saveSuitePatch({ [k]: String(inp.value || '').trim().slice(0, 160) }, doc);
      inp.addEventListener('change', commit);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); inp.blur(); } });
      const clr = mk(doc, 'button', 'ag-cs-wb-clr', t(lang, '\u6e05\u7a7a', 'Clear'));
      clr.type = 'button';
      clr.addEventListener('click', () => { inp.value = ''; commit(); });
      box.appendChild(inp);
      box.appendChild(clr);
      appendRow(makePrismRow(doc, k, ttl, dsc, box));
    }
  }

  const WORKBENCH_ITEMS = [
    ['wbChatMode', '\u72ec\u7acb Chat \u5bf9\u8bdd\u6a21\u5f0f', 'Standalone Chat Mode', '\u5728\u4fa7\u680f\u9876\u90e8\u6dfb\u52a0 Work / Chat \u5207\u6362\uff0cChat \u4ec5\u5305\u542b\u65b0\u5efa\u4e0e\u4e0d\u5173\u8054\u9879\u76ee\u7684\u72ec\u7acb\u4f1a\u8bdd\uff0c\u4e14\u81ea\u52a8\u5728 Work \u5217\u8868\u4e2d\u9690\u85cf', 'Add Work / Chat sidebar switcher for standalone non-project chats, automatically hidden from Work list'],
    ['wbAgentsRule', '\u5199\u5165 AGENTS.md \u8fb9\u505a\u8fb9\u6c47\u62a5\u89c4\u5219', 'Write AGENTS.md Execution Sync Rule', '\u5411 ~/.gemini/AGENTS.md \u5e42\u7b49\u6ce8\u5165\u4ea4\u9519\u5f0f\u8fdb\u5c55\u6c47\u62a5\u4e0e\u6e05\u5355\u89c4\u5219', 'Inject interleaved progress & checklist rules into ~/.gemini/AGENTS.md', 'rules-toggle'],
    ['wbStepUnlock', '\u89e3\u9501\u5b8c\u6574\u6b65\u9aa4\u6d41\u5c55\u793a', 'Unlock Verbose Step Stream', '\u5f00\u542f verboseConversationSteps \u4e0e\u5f00\u53d1\u8005\u89c6\u56fe\u4fdd\u7559\u5de5\u5177\u8bb0\u5f55', 'Enable verboseConversationSteps and developer skin', 'step-unlock-toggle'],
    ['wbCliStatusline', 'Antigravity CLI (agy) \u72b6\u6001\u680f', 'Antigravity CLI (agy) Status Line', '\u90e8\u7f72\u96f6\u4f9d\u8d56\u7ec8\u7aef\u72b6\u6001\u680f\u5230 ~/.gemini/antigravity-cli', 'Deploy zero-dependency statusLine to ~/.gemini/antigravity-cli', 'cli-statusline-toggle'],
    ['wbOverviewPanel', '\u53f3\u4fa7\u300c\u6982\u89c8\u300d\u56db\u4ef6\u5957\u4e0e\u5c0f\u5361\u7247\u4eea\u8868\u76d8', 'Right Overview 4-Grid & Dashboard Cards', '\u9876\u90e8\u56db\u4ef6\u5957 + \u5de5\u4f5c\u73af\u5883(Git/AGENTS) + \u4e0a\u4e0b\u6587\u4e0e\u4e00\u952e\u538b\u7f29 + MCP/\u6280\u80fd', '4-card shortcuts, Workspace/Git, Context/Cache & Compact, MCP/Skills'],
    ['wbSidebarFooter', '\u5de6\u4e0b\u89d2\u5934\u50cf\u4e0e\u53cc\u6c60\u914d\u989d\u8fdb\u5ea6\u6761', 'Bottom-Left Profile & Dual Quota Bar', '\u63a5\u7ba1\u4fa7\u680f\u5e95\u90e8\u5c55\u793a\u771f\u5b9e\u5934\u50cf\u4e0e Gemini/Claude\u00b7GPT \u5e73\u6ed1\u914d\u989d\u6761\uff0c\u70b9\u51fb\u53f3\u4fa7\u5c55\u5f00\u8be6\u60c5', 'Show real avatar & dual smooth quota meters with side popover'],
    ['wbFolderStatus', '\u6298\u53e0\u9879\u76ee\u6587\u4ef6\u5939\u72b6\u6001\u805a\u5408\u89d2\u6807', 'Collapsed Folder Status Badges', '\u9879\u76ee\u6298\u53e0\u65f6\u5728\u53f3\u4fa7\u6c47\u603b\u8fd0\u884c\u4e2d/\u5f85\u5ba1\u6279/\u672a\u8bfb\u72b6\u6001', 'Show aggregated running/pending/unread counts on collapsed folders'],
    ['wbGridBg', '\u5bf9\u8bdd\u4e0e\u6982\u89c8\u753b\u5e03 20px \u65b9\u683c\u7f51\u683c\u5e95\u7eb9', 'Canvas 20px Graph-Paper Grid', '\u5728\u4e3b\u753b\u5e03\u53e0\u52a0\u7ec6\u817b 20px \u5de5\u7a0b\u65b9\u683c\u5e95\u7eb9\uff08\u81ea\u52a8\u907f\u5f00\u6d4f\u89c8\u5668\u6316\u5b54\uff09', 'Overlay crisp 20px engineering grid on main canvas'],
    ['wbChatFreeResize', '\u4f1a\u8bdd\u5c45\u4e2d\u4e0e\u5bf9\u79f0\u81ea\u7531\u62c9\u4f38', 'Centered Chat & Symmetrical Free Resize', '\u5bf9\u8bdd\u5217\u5c45\u4e2d\uff0c\u62d6\u62fd\u5de6\u53f3\u8fb9\u7f18\u5bf9\u79f0\u8c03\u6574\u5217\u5bbd (560-1440px\uff0c\u53cc\u51fb\u91cd\u7f6e)', 'Center chat column & drag edges symmetrically (560-1440px, dblclick resets)'],
    ['wbStepUnfold', '\u81ea\u52a8\u5e73\u94fa\u5c55\u5f00\u56de\u5408\u6b65\u9aa4', 'Auto-Unfold Turn Steps', '\u62c6\u9664\u5916\u5c42 worked-for \u4e8c\u6b21\u6298\u53e0\uff0c\u4fdd\u6301\u6b65\u9aa4\u5e73\u94fa\u53ef\u89c1', 'Unfold outer worked-for wrappers so steps stay inline'],
    ['wbTurnEndFold', '\u56de\u5408\u7ed3\u675f\u6536\u8d77\u8fc7\u7a0b (Codex \u6a21\u5f0f)', 'Collapse Process on Turn End (Codex Mode)', '\u6267\u884c\u4e2d\u5e73\u94fa\uff0c\u5b8c\u6210\u540e\u6536\u4e3a\u5355\u884c\u5f00\u5173', 'Collapse steps into one toggle when a turn completes'],
    ['wbStreamBottomLock', '\u8fd0\u884c\u4e2d\u81ea\u52a8\u8d34\u5e95\u4fdd\u6301', 'Streaming Auto-Stick Bottom', '\u5361\u7247\u5c55\u5f00\u5bfc\u81f4\u9ad8\u5ea6\u589e\u957f\u65f6\u81ea\u52a8\u4fdd\u6301\u8d34\u5e95\uff0c\u7528\u6237\u4e0a\u6ed1\u5373\u7acb\u523b\u8ba9\u6743\u4e0d\u62a2\u6eda\u52a8\u6761', 'Keep viewport pinned to bottom as cards expand while streaming; yields immediately on manual scroll up'],
    ['wbInlineUndo', '\u539f\u5730\u64a4\u56de\u91cd\u7f16\u6d88\u606f', 'In-Bubble Undo & Edit', '\u70b9\u51fb\u64a4\u56de\u5728\u539f\u6c14\u6ce1\u76f4\u63a5\u7f16\u8f91\u5e76\u56de\u586b\u8f93\u5165\u6846', 'Edit withdrawn user messages inline inside the original bubble'],
    ['wbDragMention', '\u5de6\u680f\u5bf9\u8bdd\u62d6\u62fd @\u5f15\u7528', 'Sidebar Drag-to-@Mention', '\u5c06\u5de6\u680f\u5bf9\u8bdd\u62d6\u8fdb\u8f93\u5165\u6846\u63d2\u5165 @\u5f15\u7528 (Alt \u4fdd\u7559\u5206\u5c4f)', 'Drag sidebar chats into composer to insert @mention pills'],
    ['wbProjects', '\u4fa7\u680f\u300c\u9879\u76ee\u300d\u672c\u5730\u5de5\u4f5c\u533a\u5165\u53e3', 'Sidebar Projects Entry', '\u5728\u4fa7\u680f\u6dfb\u52a0\u539f\u751f\u98ce\u683c\u300c\u9879\u76ee\u300d\u5165\u53e3\u7ba1\u7406\u672c\u5730 AGENTS.md', 'Add native-styled Projects nav entry to edit local AGENTS.md files'],
    ['wbCustomizations', '\u6280\u80fd\u9875\u5feb\u6377\u521b\u5efa SKILL.md', 'Skills Page Quick Creator', '\u5728\u6280\u80fd\u9875\u9876\u90e8\u63d0\u4f9b\u4e00\u952e\u521b\u5efa\u672c\u5730\u6280\u80fd\u811a\u624b\u67b6', 'Add quick skill scaffold bar on Customizations page'],
  ];

  function renderWorkbenchGroup(doc, grpEl, lang, rootEl) {
    grpEl.replaceChildren();
    grpEl.appendChild(mk(doc, 'div', 'ag-cs-settings-subhead', t(lang, '\u5de5\u4f5c\u53f0\u589e\u5f3a\u4e0e\u98ce\u683c (Prism Workbench)', 'Prism Workbench & Style')));
    const card = mk(doc, 'div', CARD_CLS);

    // 1. Visual Style Mode: Craft (精工) vs Cyber (赛博)
    const curStyle = readVal('workbenchStyleMode', 'craft') === 'cyber' ? 'cyber' : 'craft';
    const styleSeg = makePrismSegmented(
      doc,
      [
        ['craft', 'Craft'],
        ['cyber', 'Cyber'],
      ],
      curStyle,
      async (val) => {
        await saveSuitePatch({ workbenchStyleMode: val }, doc);
        renderWorkbenchGroup(doc, grpEl, lang, rootEl);
      }
    );
    card.appendChild(makePrismRow(
      doc,
      'workbenchStyleMode',
      t(lang, '\u89c6\u89c9\u98ce\u683c\u6a21\u5f0f', 'Visual Style Mode'),
      t(lang, 'Craft\uff1a\u53bb\u5f69\u8679\u5149\u6655\u3001\u8fd8\u539f 2\u00d72 \u70b9\u9635\u65cb\u8f6c\u4e0e\u6e05\u723d\u6392\u7248\uff1bCyber\uff1a\u4fdd\u7559 Prism \u539f\u751f\u68f1\u955c\u9713\u8679', 'Craft: calm warm-graphite palette, 2x2 dot-matrix spinner & clean typography; Cyber: native Prism neon'),
      styleSeg
    ));

    // 2. Native sliding toggle switches
    for (const [key, zhTitle, enTitle, zhDesc, enDesc, rpcAction] of WORKBENCH_ITEMS) {
      let curOn = readVal(key, 'off') === 'on' || readVal(key, false) === true;
      if (rpcAction === 'rules-toggle' && hostIntegrationsCache?.agentsRule) curOn = Boolean(hostIntegrationsCache.agentsRule.installed);
      if (rpcAction === 'step-unlock-toggle' && hostIntegrationsCache?.stepUnlock) curOn = Boolean(hostIntegrationsCache.stepUnlock.unlocked);
      if (rpcAction === 'cli-statusline-toggle' && hostIntegrationsCache?.cliStatusline) curOn = Boolean(hostIntegrationsCache.cliStatusline.installed);

      const sw = makePrismSwitch(doc, curOn, lang, async (nextOn) => {
        const patch = { [key]: nextOn ? 'on' : 'off' };
        if (key === 'wbTurnEndFold' && nextOn) patch.wbStepUnfold = 'off';
        if (key === 'wbStepUnfold' && nextOn) patch.wbTurnEndFold = 'off';
        await saveSuitePatch(patch, doc);
        if (rpcAction) {
          await callWbRpc(rpcAction, { enabled: nextOn });
          const st = await callWbRpc('rules-status', {});
          if (st && st.ok) hostIntegrationsCache = st;
        }
        renderWorkbenchGroup(doc, grpEl, lang, rootEl);
      });
      card.appendChild(makePrismRow(doc, key, t(lang, zhTitle, enTitle), t(lang, zhDesc, enDesc), sw));
    }

    // 3. Chat column width numeric row
    const wBox = mk(doc, 'div', 'ag-cs-wb-inp-row');
    const wInp = mk(doc, 'input', 'ag-cs-wb-inp');
    wInp.style.width = '92px';
    wInp.type = 'number';
    wInp.min = '0';
    wInp.max = '1440';
    wInp.step = '16';
    const curW = Number(readVal('wbChatWidth', 0)) || 0;
    wInp.value = curW > 0 ? String(curW) : '';
    wInp.placeholder = '768';
    wInp.addEventListener('change', () => {
      const raw = parseInt(wInp.value, 10);
      const clamped = Number.isFinite(raw) && raw > 0 ? Math.max(560, Math.min(1440, raw)) : 0;
      wInp.value = clamped > 0 ? String(clamped) : '';
      saveSuitePatch({ wbChatWidth: clamped }, doc);
    });
    const wClr = mk(doc, 'button', 'ag-cs-wb-clr', t(lang, '\u9ed8\u8ba4', 'Reset'));
    wClr.type = 'button';
    wClr.addEventListener('click', () => { wInp.value = ''; saveSuitePatch({ wbChatWidth: 0 }, doc); });
    wBox.appendChild(wInp);
    wBox.appendChild(wClr);
    card.appendChild(makePrismRow(
      doc,
      'wbChatWidth',
      t(lang, '\u5bf9\u8bdd\u5217\u5bbd (px)', 'Chat Column Width (px)'),
      t(lang, '0 \u4e3a\u9ed8\u8ba4 768px\uff0c\u53ef\u8bbe 560-1440px', '0 uses default 768px; custom range 560-1440px'),
      wBox
    ));

    const curRemoteTone = String(readVal('wbRemoteAccent', 'cyan') || 'cyan');
    const toneSeg = makePrismSegmented(
      doc,
      REMOTE_ACCENT_OPTIONS(lang),
      curRemoteTone,
      async (val) => {
        await saveSuitePatch({ wbRemoteAccent: val }, doc);
        renderWorkbenchGroup(doc, grpEl, lang, rootEl);
      }
    );
    card.appendChild(makePrismRow(
      doc,
      'wbRemoteAccent',
      t(lang, '\u8fdc\u7a0b\u8bbe\u5907\u6807\u8bc6\u8272\u8c03', 'Remote Device Highlight'),
      t(lang, '\u7edf\u4e00\u63a7\u5236\u4fa7\u680f\u7f6e\u9876\u3001\u9879\u76ee\u5217\u8868\u3001Chat \u4e0e\u9879\u76ee\u62bd\u5c49\u4e2d\u8fdc\u7a0b\u8bbe\u5907\u540d\u7684\u533a\u5206\u8272', 'Tint color for remote machine names across Pinned, Projects, Chat & drawer'),
      toneSeg
    ));

    grpEl.appendChild(card);
  }

  function applyTabVisibility(rootEl, activeId) {
    const subBtns = rootEl.querySelectorAll('.ag-cs-subtab-btn[data-ag-cs-subtab]');
    subBtns.forEach((b) => {
      const sid = b.getAttribute('data-ag-cs-subtab');
      b.setAttribute('aria-selected', sid === activeId ? 'true' : 'false');
    });
    const groups = rootEl.querySelectorAll('.ag-cs-settings-group[data-ag-cs-group]');
    groups.forEach((g) => {
      const gid = g.getAttribute('data-ag-cs-group');
      const show = activeId === 'all' || gid === activeId;
      g.style.display = '';
      g.hidden = !show;
    });
  }

  function sync(rootEl, ctx) {
    if (!rootEl) return false;
    const doc = rootEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
    if (!doc) return false;
    ensureStyle(doc);

    const subTabBar = rootEl.querySelector('.ag-cs-subtabs');
    const groupsWrap = rootEl.querySelector('.ag-cs-settings-groups');
    if (!subTabBar || !groupsWrap) return false;

    const lang = ctx?.lang || doc.documentElement?.getAttribute?.('data-ag-cs-lang') || 'zh-CN';
    rootEl.querySelectorAll('[data-ag-prism-wb-suite-sec="1"]').forEach((n) => n.remove());

    let tabBtn = subTabBar.querySelector(`[data-ag-cs-subtab="${TAB_ID}"]`);
    let grpEl = groupsWrap.querySelector(`[data-ag-cs-group="${TAB_ID}"]`);

    if (!grpEl) {
      grpEl = mk(doc, 'div', 'ag-cs-settings-group');
      grpEl.setAttribute('data-ag-cs-group', TAB_ID);
      grpEl.setAttribute('data-ag-wb-owned', '1');
      grpEl.setAttribute('data-ag-no-i18n', '1');
      grpEl.setAttribute('translate', 'no');
      groupsWrap.appendChild(grpEl);
    }

    if (!tabBtn) {
      tabBtn = mk(doc, 'button', 'ag-cs-subtab-btn', t(lang, '\u5de5\u4f5c\u53f0', 'Workbench'));
      tabBtn.type = 'button';
      tabBtn.setAttribute('role', 'tab');
      tabBtn.setAttribute('data-ag-cs-subtab', TAB_ID);
      tabBtn.setAttribute('data-ag-wb-owned', '1');
      tabBtn.setAttribute('aria-selected', 'false');
      tabBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        try { localStorage.setItem(STORAGE_SUBTAB_KEY, TAB_ID); } catch {}
        applyTabVisibility(rootEl, TAB_ID);
      });
      const allBtn = subTabBar.querySelector('[data-ag-cs-subtab="all"]');
      if (allBtn) subTabBar.insertBefore(tabBtn, allBtn);
      else subTabBar.appendChild(tabBtn);

      if (!subTabBar.__agWbSyncBound) {
        subTabBar.__agWbSyncBound = true;
        subTabBar.addEventListener('click', (ev) => {
          const btn = ev.target && ev.target.closest ? ev.target.closest('.ag-cs-subtab-btn[data-ag-cs-subtab]') : null;
          if (!btn) return;
          const sid = btn.getAttribute('data-ag-cs-subtab');
          if (sid && sid !== TAB_ID) {
            try { localStorage.setItem(STORAGE_SUBTAB_KEY, sid); } catch {}
            const syncOther = () => {
              const g = groupsWrap.querySelector(`[data-ag-cs-group="${TAB_ID}"]`);
              const tb = subTabBar.querySelector(`[data-ag-cs-subtab="${TAB_ID}"]`);
              if (tb) tb.setAttribute('aria-selected', 'false');
              if (g) {
                g.style.display = '';
                g.hidden = sid !== 'all';
              }
            };
            syncOther();
            setTimeout(syncOther, 0);
          }
        }, true);
      }
    } else {
      const lbl = t(lang, '\u5de5\u4f5c\u53f0', 'Workbench');
      if (tabBtn.textContent !== lbl) tabBtn.textContent = lbl;
    }

    if (!suiteCfgCache) {
      callWbRpc('suite-get-config', {}).then((res) => {
        if (res && res.ok) {
          if (res.config) {
            suiteCfgCache = res.config;
            applyRemoteToneAttr(doc, suiteCfgCache);
          }
          if (res.host) hostIntegrationsCache = res.host;
          renderWorkbenchGroup(doc, grpEl, lang, rootEl);
          syncMergedFontsIntoWorkspace(rootEl, doc, lang);
        }
      });
    }

    renderWorkbenchGroup(doc, grpEl, lang, rootEl);
    syncMergedFontsIntoWorkspace(rootEl, doc, lang);

    const activeBtn = subTabBar.querySelector('.ag-cs-subtab-btn[aria-selected="true"]');
    const curSid = activeBtn ? activeBtn.getAttribute('data-ag-cs-subtab') : '';
    let savedSid = '';
    try { savedSid = localStorage.getItem(STORAGE_SUBTAB_KEY) || ''; } catch {}
    if (savedSid === TAB_ID && curSid !== TAB_ID) {
      applyTabVisibility(rootEl, TAB_ID);
    } else {
      const show = curSid === TAB_ID || curSid === 'all';
      grpEl.style.display = '';
      grpEl.hidden = !show;
    }
    return true;
  }

  function tryAutoMountOnOpenSettings() {
    settingsMoTimer = null;
    const doc = typeof document !== 'undefined' ? document : null;
    if (!doc) return;
    const rootEl = doc.getElementById('ag-cs-settings-sec');
    if (rootEl && rootEl.querySelector('.ag-cs-subtabs') && !rootEl.querySelector(`[data-ag-cs-subtab="${TAB_ID}"]`)) {
      const lang = doc.documentElement?.getAttribute?.('data-ag-cs-lang') || 'zh-CN';
      sync(rootEl, { lang, win: typeof window !== 'undefined' ? window : G });
    }
  }

  function startSettingsWatcher() {
    const doc = typeof document !== 'undefined' ? document : null;
    if (!doc || !doc.body || settingsBusUnsub || settingsMo) return;
    const onSettingsMut = (muts) => {
      if (settingsMoTimer || doc.hidden) return;
      if (Array.isArray(muts) && muts.length > 0) {
        const seen = new WeakSet();
        let relevant = false;
        for (let i = 0; i < muts.length; i++) {
          const t = muts[i].target;
          if (!t || t.nodeType !== 1) { relevant = true; break; }
          if (seen.has(t)) continue;
          seen.add(t);
          if (!t.closest?.('[data-testid="conversation-view"], [data-markdown-root]')) {
            relevant = true;
            break;
          }
        }
        if (!relevant) return;
      }
      const rootEl = doc.getElementById('ag-cs-settings-sec');
      if (rootEl && rootEl.querySelector('.ag-cs-subtabs') && !rootEl.querySelector(`[data-ag-cs-subtab="${TAB_ID}"]`)) {
        settingsMoTimer = setTimeout(tryAutoMountOnOpenSettings, 100);
      }
    };
    const bus = G.__agDomBus || G.__agPrismDomBus;
    if (bus && typeof bus.subscribe === 'function') {
      settingsBusUnsub = bus.subscribe(onSettingsMut, {
        priority: 'low',
        throttleMs: 250,
        skipProse: true,
        filter: (m) => [...(m?.addedNodes || [])].some((n) => n && (n.nodeType === 1 || typeof n.tagName === 'string') && (n.matches?.('#ag-cs-settings-sec, .ag-cs-subtabs') || n.querySelector?.('#ag-cs-settings-sec, .ag-cs-subtabs') || n.closest?.('#ag-cs-settings-sec, .ag-cs-subtabs'))),
      });
    } else if (typeof MutationObserver === 'function') {
      settingsMo = new MutationObserver(onSettingsMut);
      settingsMo.observe(doc.body, { childList: true, subtree: true });
    }
    tryAutoMountOnOpenSettings();
  }

  function resolveDockKit(ctx) {
    return ctx?.uiKit || (typeof window !== 'undefined' && window.__agPrismDockUiKit) || G.__agPrismDockUiKit || null;
  }

  function resolveDockLang(ctx, doc) {
    return ctx?.lang || ctx?.state?.lang || doc?.documentElement?.getAttribute?.('data-ag-cs-lang') || 'zh-CN';
  }

  function buildDockStyleRow(kit, ctx, doc, lang, onUpdated) {
    const curStyle = readVal('workbenchStyleMode', doc?.documentElement?.getAttribute?.('data-ag-wb-style') || 'craft') === 'cyber' ? 'cyber' : 'craft';
    return kit.segmentRow(ctx, {
      key: 'workbenchStyleMode',
      title: t(lang, '\u89c6\u89c9\u98ce\u683c\u6a21\u5f0f', 'Visual Style Mode'),
      desc: t(lang, 'Craft\uff1a\u6c89\u7a33\u6696\u77f3\u58a8/\u6696\u77f3\u7eb8\u3001\u53bb\u5f69\u8679\u5149\u6655\u4e0e\u6e05\u723d\u6392\u7248\uff1bCyber\uff1a\u68f1\u955c\u9713\u8679\u5149\u5203\u4e0e\u8d5b\u535a\u8d28\u611f', 'Craft: calm warm-graphite/stone palette & clean typography; Cyber: Prism neon blade & cyber accents'),
      value: curStyle,
      defaultValue: 'craft',
      reset: false,
      options: [['craft', 'Craft'], ['cyber', 'Cyber']],
      onChange: async (val) => {
        await saveSuitePatch({ workbenchStyleMode: val }, doc);
        if (typeof onUpdated === 'function') onUpdated();
      },
    });
  }

  function renderDockStyleSlot(container, ctx) {
    const kit = resolveDockKit(ctx);
    const doc = ctx?.doc || (typeof document !== 'undefined' ? document : null);
    if (!container || !kit || !doc) return;
    const lang = resolveDockLang(ctx, doc);
    const paint = () => {
      kit.clr(container);
      const row = buildDockStyleRow(kit, ctx, doc, lang, paint);
      if (row) container.appendChild(row);
    };
    paint();
    ensureSuiteCfgHydrated(() => { if (container.isConnected !== false) paint(); });
  }

  function renderDockTypoSlot(container, ctx) {
    const kit = resolveDockKit(ctx);
    const doc = ctx?.doc || (typeof document !== 'undefined' ? document : null);
    if (!container || !kit || !doc) return;
    const lang = resolveDockLang(ctx, doc);
    const paint = () => {
      kit.clr(container);
      const curScale = String(readVal('cjkFontScale', '100'));
      container.appendChild(kit.segmentRow(ctx, {
        key: 'cjkFontScale',
        title: t(lang, '\u4e2d\u6587\u5b57\u4f53\u5b57\u9ad8\u6821\u51c6', 'CJK Optical Font Scale'),
        desc: t(lang, '\u8c03\u6574\u6c49\u5b57\u4e0e\u897f\u6587\u89c6\u89c9\u5b57\u9ad8\u6bd4\u4f8b', 'Adjust CJK glyph height relative to Latin text'),
        value: curScale,
        defaultValue: '100',
        reset: false,
        options: [['94.5', '94.5%'], ['95', '95%'], ['100', '100%']],
        onChange: async (val) => { await saveSuitePatch({ cjkFontScale: val }, doc); paint(); },
      }));

      const curWeight = String(readVal('baseFontWeight', 'default'));
      container.appendChild(kit.segmentRow(ctx, {
        key: 'baseFontWeight',
        title: t(lang, '\u57fa\u7840\u5b57\u91cd\u8865\u507f', 'Base Font Weight'),
        desc: t(lang, '\u9002\u5f53\u63d0\u9ad8\u6b63\u6587\u57fa\u7840\u5b57\u91cd\uff0c\u6539\u5584\u7ec6\u4f53\u5b57\u5e93\u5728 400 \u5b57\u91cd\u4e0b\u504f\u7ec6\u53d1\u865a', 'Boost base body font weight on thin or light typefaces'),
        value: curWeight,
        defaultValue: 'default',
        reset: false,
        options: [
          ['default', t(lang, '\u9ed8\u8ba4 (400)', 'Default (400)')],
          ['450', t(lang, '\u9002\u4e2d (450)', 'Medium (450)')],
          ['500', t(lang, '\u6e05\u6670 (500)', 'Crisp (500)')],
        ],
        onChange: async (val) => { await saveSuitePatch({ baseFontWeight: val }, doc); paint(); },
      }));

      const ovInp = kit.mk(ctx, 'input', {
        type: 'text',
        class: 'prism-input is-full',
        value: String(readVal('overviewFontCustom', '') || ''),
        placeholder: "'Inter', 'PingFang SC', 'Microsoft YaHei UI'",
        maxlength: '160',
        autocomplete: 'off',
        spellcheck: 'false',
        'data-testid': 'prism-dock-overviewFontCustom-input',
      });
      const commitOv = () => saveSuitePatch({ overviewFontCustom: String(ovInp.value || '').trim().slice(0, 160) }, doc);
      ovInp.addEventListener('change', commitOv);
      ovInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commitOv(); ovInp.blur?.(); } });
      const clrBtn = kit.mk(ctx, 'button', {
        type: 'button',
        class: 'btn-subtle',
        text: t(lang, '\u6e05\u7a7a', 'Clear'),
        on: { click: () => { ovInp.value = ''; commitOv(); } },
      });
      container.appendChild(kit.mk(ctx, 'div', {
        class: 'ctrl-row is-stacked',
        'data-prism-control': 'overviewFontCustom',
        'data-testid': 'prism-dock-ctrl-overviewFontCustom',
      }, [
        kit.mk(ctx, 'div', { class: 'ctrl-label-wrap' }, [
          kit.mk(ctx, 'div', { class: 'ctrl-label-line' }, [kit.mk(ctx, 'span', { class: 'ctrl-label', text: t(lang, '\u53f3\u4fa7\u6982\u89c8\u9762\u677f\u5b57\u4f53', 'Overview Panel Font') })]),
          kit.mk(ctx, 'div', { class: 'ctrl-desc', text: t(lang, '\u7559\u7a7a\u7ee7\u627f\u5168\u5c40 UI \u5b57\u4f53', 'Blank inherits Global UI Font') }),
        ]),
        kit.mk(ctx, 'div', { style: 'display:flex;gap:6px;width:100%' }, [ovInp, clrBtn]),
      ]));
    };
    paint();
    ensureSuiteCfgHydrated(() => { if (container.isConnected !== false) paint(); });
  }

  function renderDockWorkbenchSlot(container, ctx) {
    const kit = resolveDockKit(ctx);
    const doc = ctx?.doc || (typeof document !== 'undefined' ? document : null);
    if (!container || !kit || !doc) return;
    const lang = resolveDockLang(ctx, doc);
    const paint = () => {
      kit.clr(container);
      const rows = [buildDockStyleRow(kit, ctx, doc, lang, paint)];

      for (const [key, zhTitle, enTitle, zhDesc, enDesc, rpcAction] of WORKBENCH_ITEMS) {
        let curOn = readVal(key, 'off') === 'on' || readVal(key, false) === true;
        if (rpcAction === 'rules-toggle' && hostIntegrationsCache?.agentsRule) curOn = Boolean(hostIntegrationsCache.agentsRule.installed);
        if (rpcAction === 'step-unlock-toggle' && hostIntegrationsCache?.stepUnlock) curOn = Boolean(hostIntegrationsCache.stepUnlock.unlocked);
        if (rpcAction === 'cli-statusline-toggle' && hostIntegrationsCache?.cliStatusline) curOn = Boolean(hostIntegrationsCache.cliStatusline.installed);

        rows.push(kit.toggleRow(ctx, {
          key,
          prismKey: key,
          title: t(lang, zhTitle, enTitle),
          desc: t(lang, zhDesc, enDesc),
          checked: curOn,
          reset: false,
          onChange: async (nextOn) => {
            const patch = { [key]: nextOn ? 'on' : 'off' };
            if (key === 'wbTurnEndFold' && nextOn) patch.wbStepUnfold = 'off';
            if (key === 'wbStepUnfold' && nextOn) patch.wbTurnEndFold = 'off';
            await saveSuitePatch(patch, doc);
            if (rpcAction) {
              await callWbRpc(rpcAction, { enabled: nextOn });
              const st = await callWbRpc('rules-status', {});
              if (st && st.ok) hostIntegrationsCache = st;
            }
            paint();
          },
        }));
      }

      const curRemoteTone = String(readVal('wbRemoteAccent', 'cyan') || 'cyan');
      rows.push(kit.segmentRow(ctx, {
        key: 'wbRemoteAccent',
        title: t(lang, '\u8fdc\u7a0b\u8bbe\u5907\u6807\u8bc6\u8272\u8c03', 'Remote Device Highlight'),
        desc: t(lang, '\u7edf\u4e00\u63a7\u5236\u4fa7\u680f\u7f6e\u9876\u3001\u9879\u76ee\u5217\u8868\u3001Chat \u4e0e\u9879\u76ee\u62bd\u5c49\u4e2d\u8fdc\u7a0b\u8bbe\u5907\u540d\u7684\u533a\u5206\u8272', 'Tint color for remote machine names across Pinned, Projects, Chat & drawer'),
        value: curRemoteTone,
        defaultValue: 'cyan',
        reset: false,
        options: REMOTE_ACCENT_OPTIONS(lang),
        onChange: async (val) => {
          await saveSuitePatch({ wbRemoteAccent: val }, doc);
          paint();
        },
      }));

      const curW = Number(readVal('wbChatWidth', 0)) || 0;
      const wInp = kit.mk(ctx, 'input', {
        type: 'number',
        class: 'prism-input',
        style: 'width:92px',
        min: '0',
        max: '1440',
        step: '16',
        value: curW > 0 ? String(curW) : '',
        placeholder: '768',
        'data-testid': 'prism-dock-wbChatWidth-input',
      });
      wInp.addEventListener('change', () => {
        const raw = parseInt(wInp.value, 10);
        const clamped = Number.isFinite(raw) && raw > 0 ? Math.max(560, Math.min(1440, raw)) : 0;
        wInp.value = clamped > 0 ? String(clamped) : '';
        saveSuitePatch({ wbChatWidth: clamped }, doc);
      });
      const wClr = kit.mk(ctx, 'button', {
        type: 'button',
        class: 'btn-subtle',
        text: t(lang, '\u9ed8\u8ba4', 'Reset'),
        on: { click: () => { wInp.value = ''; saveSuitePatch({ wbChatWidth: 0 }, doc); } },
      });
      rows.push(kit.mk(ctx, 'div', {
        class: 'ctrl-row',
        'data-prism-control': 'wbChatWidth',
        'data-testid': 'prism-dock-ctrl-wbChatWidth',
      }, [
        kit.mk(ctx, 'div', { class: 'ctrl-label-wrap' }, [
          kit.mk(ctx, 'div', { class: 'ctrl-label-line' }, [kit.mk(ctx, 'span', { class: 'ctrl-label', text: t(lang, '\u5bf9\u8bdd\u5217\u5bbd (px)', 'Chat Column Width (px)') })]),
          kit.mk(ctx, 'div', { class: 'ctrl-desc', text: t(lang, '0 \u4e3a\u9ed8\u8ba4 768px\uff0c\u53ef\u8bbe 560-1440px', '0 uses default 768px; custom range 560-1440px') }),
        ]),
        kit.mk(ctx, 'div', { class: 'ctrl-action', style: 'display:flex;gap:6px;align-items:center' }, [wInp, wClr]),
      ]));

      container.appendChild(kit.section(ctx, {
        id: 'wb-workbench-suite-card',
        title: t(lang, '\u5de5\u4f5c\u53f0\u589e\u5f3a (Prism Workbench)', 'Prism Workbench'),
        children: rows,
      }));
    };
    paint();
    ensureSuiteCfgHydrated(() => { if (container.isConnected !== false) paint(); });
  }

  function getSharedDockSlots() {
    const win = typeof window !== 'undefined' ? window : null;
    if (!Array.isArray(G.__agPrismDockSlots)) G.__agPrismDockSlots = [];
    if (win && win !== G) {
      if (Array.isArray(win.__agPrismDockSlots) && win.__agPrismDockSlots !== G.__agPrismDockSlots) {
        G.__agPrismDockSlots = win.__agPrismDockSlots;
      } else {
        try { win.__agPrismDockSlots = G.__agPrismDockSlots; } catch {}
      }
    }
    return G.__agPrismDockSlots;
  }

  function unregisterDockSlots() {
    const slots = getSharedDockSlots();
    for (let i = slots.length - 1; i >= 0; i--) {
      if (DOCK_SLOT_IDS.includes(slots[i]?.id)) slots.splice(i, 1);
    }
  }

  function registerDockSlots() {
    unregisterDockSlots();
    const slots = getSharedDockSlots();
    slots.push(
      { id: 'wb-style-mode', tab: 'appearance', section: 'appearance-theme', order: 20, render: renderDockStyleSlot },
      { id: 'wb-typo-ext', tab: 'appearance', section: 'appearance-typo', order: 20, render: renderDockTypoSlot },
      { id: 'wb-workbench-suite', tab: 'workspace', order: 80, render: renderDockWorkbenchSlot }
    );
    try {
      const dk = (typeof window !== 'undefined' && window.__agPrismDock) || G.__agPrismDock;
      if (dk && typeof dk.refresh === 'function' && dk.getState?.()?.open) dk.refresh();
    } catch {}
  }

  function dispose(docOverride) {
    if (settingsMoTimer) { clearTimeout(settingsMoTimer); settingsMoTimer = null; }
    if (settingsBusUnsub) { try { settingsBusUnsub(); } catch {} settingsBusUnsub = null; }
    if (settingsMo) { try { settingsMo.disconnect(); } catch {} settingsMo = null; }
    unregisterDockSlots();
    pendingRpc.clear();
    const doc = docOverride || (typeof document !== 'undefined' ? document : null);
    if (!doc) return;
    try { doc.getElementById(STYLE_ID)?.remove(); } catch {}
    try { doc.querySelectorAll('[data-ag-wb-owned="1"]').forEach((n) => n.remove()); } catch {}
  }

  registerDockSlots();
  startSettingsWatcher();

  return {
    STYLE_ID,
    DOCK_SLOT_IDS,
    sync,
    registerDockSlots,
    unregisterDockSlots,
    dispose,
    receiveRpcResponse,
    callWbRpc,
  };
});
