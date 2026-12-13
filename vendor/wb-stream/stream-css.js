// Ch30 Workbench Stream, Craft/Cyber Dual Style, 2x2 Spinner, 20px Grid & Free-Resize CSS (<= 800 lines, 0 innerHTML)
(function (root, factory) {
  const api = factory();
  if (root) root.__agPrismWbStreamCss = api;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismWbStreamCss = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const STYLE_ID = 'ag-prism-wb-stream-css';
  const FONT_STYLE_ID = 'ag-prism-wb-fonts-css';
  const craftThemeMod = (typeof globalThis !== 'undefined' && globalThis.__agPrismWbCraftThemeCss)
    || (typeof window !== 'undefined' && window.__agPrismWbCraftThemeCss)
    || (typeof require === 'function' ? (() => { try { return require('./craft-theme-css.js'); } catch { return null; } })() : null);
  const PULSE_CRAFT_STYLE_ID = craftThemeMod?.PULSE_CRAFT_STYLE_ID || 'ag-prism-wb-pulse-craft-css';
  const DOCK_STYLE_ID = craftThemeMod?.DOCK_STYLE_ID || 'ag-prism-wb-dock-style-css';
  const PULSE_CRAFT_SHADOW_CSS = craftThemeMod?.PULSE_CRAFT_SHADOW_CSS || '';
  const DANGEROUS_FONT_RE = /[;{}()\\<>`$\r\n\0\x01-\x1f\x7f]|url\s*\(|expression\s*\(|@import|@charset|@font-face|javascript:|data:/i;
  const SAFE_FONT_RE = /^[\p{L}\p{N} ._-]+$/u;
  const DEFAULT_SANS = "system-ui,-apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans SC','Hiragino Sans GB','Microsoft YaHei UI',sans-serif";
  const UI_SANS = `"Google Sans Flex","Google Sans",Inter,"Segoe UI Variable","Segoe UI",${DEFAULT_SANS}`;

  const ALL = 'html[data-ag-cs-style]';
  const ALL_DARK = `${ALL}:not([data-ag-cs-theme="light"])`;
  const ALL_LIGHT = `${ALL}[data-ag-cs-theme="light"]`;
  const CRAFT = `${ALL}[data-ag-wb-style="craft"]`;
  const CRAFT_DARK = `${CRAFT}:not([data-ag-cs-theme="light"])`;
  const CRAFT_LIGHT = `${CRAFT}[data-ag-cs-theme="light"]`;
  const CYBER = `${ALL}[data-ag-wb-style="cyber"]`;
  const CYBER_DARK = `${CYBER}:not([data-ag-cs-theme="light"])`;
  const CYBER_LIGHT = `${CYBER}[data-ag-cs-theme="light"]`;
  const MD = ':is([data-testid="planner-response-text"],[data-markdown-root],.prose,.markdown)';
  const TG = '[data-testid="tool-group-collapsible"][aria-expanded="true"] + div';
  const CF = '[data-testid="changed-files-card"]';
  const SP = '[data-testid="step-plan-item"]';
  const AQ = '[data-testid="ask-question-entry-readonly"]';
  const NH = 'body:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"])';
  const GH = ':is([data-ag-cs-conv-ripple-host="1"] [data-testid="overview-panel-host"],[data-testid="overview-panel-host"],.agy-home,.ag-prism-chat-home)';
  const SPN = '[data-testid="status-loading-spinner"]';
  const CSPN = ':is(.ag-wb-tab-dot4,.ag-ov-sub-spin,.ag-wb-chat-dot4)';
  const UB = ':is([data-testid="user-message-bubble"],.agy-user-bubble)';
  const CW = ':is([data-ag-code-wrap],[data-testid="planner-response-text"] pre > div,[data-markdown-root] pre > div)';
  const MDT = ':is([data-testid="planner-response-text"],[data-markdown-root],.select-text,.prose,.markdown)';
  const SUB = ':is([data-testid="subagent-node"],[data-testid="running-row"],[data-testid="background-task-row"])';
  const OV = 'calc(100% - var(--ag-ov-extra-inset,0px))';
  const CP = '.ag-prism-chat-pane';
  const ASD = '[data-agent-state-dot]';
  const CFH = '[data-testid="changed-files-card-header"]';

  const STREAM_CSS = [
    '.ag-cs-turn-fold-bar{display:inline-flex;align-items:center;gap:6px;margin:4px 0 8px;padding:4px 10px;border-radius:999px;border:1px solid var(--ag-cs-border-1,rgba(148,163,184,.24));background:var(--ag-cs-tonal-1,rgba(148,163,184,.08));color:var(--muted-foreground,#94A3B8);font-size:11.5px;font-weight:500;cursor:pointer;user-select:none;transition:border-color .16s ease,color .16s ease;}',
    '.ag-cs-turn-fold-bar:hover{border-color:var(--primary,#669DF6);color:var(--foreground,#F2F2F5);}',
    '.ag-cs-turn-folded-node{display:none!important;}',
    `html[data-ag-cs-style][data-ag-cs-wb-grid="1"]:not([data-ag-cs-theme="light"]) ${NH} ${GH}:not([data-has-browser-hole="true"]):not(#_){background-image:linear-gradient(to right,rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.06) 1px,transparent 1px)!important;background-size:20px 20px!important;background-position:-1px -1px!important;}`,
    `html[data-ag-cs-style][data-ag-cs-wb-grid="1"][data-ag-cs-theme="light"] ${NH} ${GH}:not([data-has-browser-hole="true"]):not(#_){background-image:linear-gradient(to right,rgba(20,20,19,.065) 1px,transparent 1px),linear-gradient(to bottom,rgba(20,20,19,.065) 1px,transparent 1px)!important;background-size:20px 20px!important;background-position:-1px -1px!important;}`,
    'html[data-ag-cs-wb-grid="1"] [data-testid="overview-panel-host"] > div:not([data-testid="overview-panel-host-gutter"]):not([data-has-browser-hole="true"]){background-color:transparent!important;}',
    'html[data-ag-cs-wb-grid="1"] [data-testid="overview-panel-host"] .absolute.bottom-0.pointer-events-none{background-image:none!important;background:transparent!important;}',
    'html[data-ag-cs-style][data-ag-cs-wb-width="1"]:not(#_){--_cm:min(calc(100% - var(--ag-ov-extra-inset,0px) - 32px),var(--ag-chat-col-w,768px))!important;}',
    'html[data-ag-cs-wb-width="1"] [data-main-content-body]{position:relative!important;}',
    `html[data-ag-cs-wb-width="1"] div.mx-auto[style*="--max-conversation-width"]:not(#_),html[data-ag-cs-wb-width="1"] div.items-center > div[style*="--max-conversation-width"]:not(#_),html[data-ag-cs-wb-width="1"] .agy-home > div > div[style*="--max-conversation-width"]:not(#_){--max-conversation-width:min(${OV},var(--ag-chat-col-w,768px))!important;align-self:flex-start!important;width:100%!important;max-width:min(${OV},var(--ag-chat-col-w,768px))!important;margin-left:max(0px,calc((${OV} - min(${OV},var(--ag-chat-col-w,768px))) / 2))!important;margin-right:auto!important;}`,
    'html[data-ag-cs-wb-width="1"] #ag-prism-periodic-picker-root:not([data-in-flow="0"]):not([data-composer-aligned="1"]):not(#_){padding-right:calc(10px + var(--ag-ov-extra-inset,0px))!important;}',
    'html[data-ag-cs-wb-width="1"] #ag-prism-periodic-picker-root[data-composer-aligned="1"]:not(#_){padding-left:0!important;padding-right:0!important;}',
    'html[data-ag-cs-wb-width="1"] #ag-prism-periodic-picker-root[data-in-flow="0"]:not(#_){padding-right:calc(12px + var(--ag-ov-extra-inset,0px))!important;}',
    `${ALL}:not(#_){--ag-ui-sans:${UI_SANS};}`,
    `${ALL} :is(.md-table-bleed,.md-table-bleed .md-table-host,.md-table-host,.md-table-host > .md-table-scroll,[data-testid="step-plan"],[data-testid="tool-group-collapsible"][aria-expanded="true"] + div,[data-testid="ask-question-entry-readonly"],[data-testid="changed-files-card"]):not(#_){width:100%!important;min-width:0!important;max-width:100%!important;margin-inline:0!important;box-sizing:border-box!important;transform:none!important;}`,
    `${ALL} .md-table-host > .md-table-scroll:not(#_){overflow-x:auto!important;overflow-y:hidden!important;}`,
    `${ALL} .md-table-scroll > .agy-md-table.md-table-frame:not(#_){width:fit-content!important;min-width:100%!important;max-width:none!important;margin-inline:0!important;box-sizing:border-box!important;transform:none!important;}`,
    `${ALL} [data-testid="changed-files-card"]:not(#_){padding-inline:0!important;}`,
    `${ALL} [data-testid="autoscroll-viewport"] .bleed-contain :is(.overflow-y-auto,pre):not(#_){margin-right:0!important;}`,
    `${ALL} [data-testid="autoscroll-viewport"] .bleed-contain.overflow-y-auto:not(#_),${ALL} [data-testid="autoscroll-viewport"] .bleed-contain > .overflow-y-auto:not(#_){margin-inline:0!important;padding-inline:0!important;}`,
    `${ALL} :is([data-testid="planner-response-text"],[data-testid="agent-response"],[data-markdown-root],.prose,.markdown) :is(pre,pre > div,[data-ag-code-wrap],blockquote,.markdown-alert):not(#_){width:100%!important;max-width:100%!important;margin-left:0!important;margin-right:0!important;margin-inline:0!important;box-sizing:border-box!important;}`,
    `${ALL} [data-testid="planner-response-text"].px-2 > :is(pre,.md-table-bleed):not(#_),${ALL} [data-testid="planner-response-text"].px-2 > [data-markdown-root] > :is(pre,.md-table-bleed):not(#_){width:calc(100% + 16px)!important;max-width:calc(100% + 16px)!important;margin-left:-8px!important;margin-right:-8px!important;margin-inline:-8px!important;}`,
    '.ag-cs-resize-edge{position:absolute;top:48px;bottom:24px;width:14px;cursor:ew-resize;z-index:40;touch-action:none;user-select:none;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 140ms ease;}',
    '.ag-cs-resize-edge::before{content:"";width:2px;height:100%;border-radius:999px;background:rgba(66,133,244,.45);transition:width 140ms ease,background 140ms ease;}',
    '.ag-cs-resize-edge:hover,.ag-cs-resize-edge[data-dragging="1"]{opacity:1;}',
    '.ag-cs-resize-edge[data-dragging="1"]::before{width:3px;background:#4285F4;}',
    '.ag-cs-resize-edge[data-side="left"]{left:calc((100% - var(--ag-ov-inset,0px)) / 2 - min(calc(100% - var(--ag-ov-inset,0px) - 32px),var(--ag-chat-col-w,768px)) / 2 - 12px);}',
    '.ag-cs-resize-badge{position:fixed;top:56px;left:50%;transform:translateX(-50%);padding:4px 10px;border-radius:999px;background:rgba(15,23,42,.88);color:#F8FAFC;font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums;border:1px solid rgba(102,157,246,.4);z-index:9995;pointer-events:none;}',
    'html[data-ag-cs-style][data-ces-slider-ready="1"] :is([data-ces-hide-panel="1"],[data-ag-cs-orch-l3="1"]):not(#_){display:revert!important;visibility:visible!important;pointer-events:auto!important;opacity:1!important;}',
    'html[data-ag-cs-style][data-ces-slider-ready="1"] [role="menuitem"][data-ces-effort-group-item="1"] > span.shrink-0:last-child:not(#_){display:inline-flex!important;}',

    /* =====================================================================
     * CRAFT MODE (精工模式) — Zero rainbow noise, calm graphite surfaces,
     * restored native 3x3 dot-matrix spinner & Prism Workbench typography/cards
     * ===================================================================== */
    `${CRAFT_DARK}:not(#_),${CRAFT_DARK}:not(#_) > body{--background:#212120!important;--content:#212120!important;--_cv:#212120!important;--shell:#191918!important;--sidebar:#191918!important;--ag-cs-sidebar:#191918!important;--vscode-sideBar-background:#191918!important;--sidebar-muted:#252523!important;--sidebar-secondary:#2F2F2D!important;--sidebar-border:rgba(255,255,255,.08)!important;--card:#2A2A28!important;--glass:#2A2A28!important;--_cg:#2A2A28!important;--_k0:#2A2A28!important;--_k1:#232321!important;--_k2:#343431!important;--_kh:#2F2F2C!important;--_kb:rgba(255,255,255,.10)!important;--_kd:rgba(255,255,255,.10)!important;--ag-cs-panel-bg:#2A2A28!important;--ag-cs-popover-bg:#2A2A28!important;--ag-cs-pill-bg:#323230!important;--ag-cs-hover-wash:rgba(255,255,255,.09)!important;--_aw:rgba(255,255,255,.11)!important;--ag-cs-tonal-0:#191918!important;--ag-cs-tonal-1:#212120!important;--ag-cs-tonal-2:#2A2A28!important;--ag-cs-tonal-3:#323230!important;--ag-cs-tonal-4:#3A3A37!important;--_sh:linear-gradient(180deg,rgba(255,255,255,.035),rgba(0,0,0,.03))!important;--_cx:0 8px 26px rgba(0,0,0,.24),0 1px 2px rgba(0,0,0,.18)!important;--ag-prism-b38:rgba(255,255,255,.22)!important;--ag-cs-menu-bg:rgba(38,38,36,.975)!important;--ag-cs-menu-bd:rgba(255,255,255,.12)!important;--ag-cs-dlg-bg:#212120!important;--ag-cs-dlg-nav-bg:#191918!important;--ag-cs-dlg-nav-hov:#252523!important;--ag-cs-dlg-nav-act:#2F2F2D!important;--ag-sb-bg:#191918!important;--ag-sb-canvas:#212120!important;--ag-sb-container:#2A2A28!important;--ag-sb-tray:#242422!important;--ag-sb-high:#323230!important;--ag-sb-popover:rgba(38,38,36,.96)!important;--secondary:#323230!important;--muted:#292927!important;--foreground:#ECECEA!important;--secondary-foreground:#B8B7B2!important;--muted-foreground:#8E8D88!important;--placeholder:#72716C!important;--border:rgba(255,255,255,.09)!important;--card-border:rgba(255,255,255,.10)!important;--ag-cs-border-1:rgba(255,255,255,.09)!important;--ag-cs-border-2:rgba(255,255,255,.16)!important;--link:#6CA6F0!important;}`,
    `${CRAFT_DARK}[data-ag-cs-composer="on"] .surface-composer-card:not(#_){background-color:#2A2A28!important;background-image:linear-gradient(180deg,rgba(255,255,255,.035),transparent 42%)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;z-index:auto!important;border:1px solid rgba(255,255,255,.11)!important;box-shadow:0 8px 26px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.06)!important;}`,
    `${CRAFT_DARK}[data-ag-cs-composer="on"] .surface-composer-card:focus-within:not(#_){border-color:rgba(255,255,255,.22)!important;box-shadow:0 10px 28px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.08)!important;}`,
    `${CRAFT_DARK}:not([data-ag-cs-composer="on"]) #antigravity\\.agentSidePanelInputBox:not(#_),${CRAFT_DARK}:not([data-ag-cs-composer="on"]) [data-testid="agent-input-box"]:not(#_){background-color:#2A2A28!important;border-color:rgba(255,255,255,.11)!important;box-shadow:0 8px 26px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.06)!important;}`,
    `${CRAFT_DARK} #ag-prism-periodic-picker-root:not(#_){--p2-mist-bg:rgba(42,42,40,.95)!important;--p2-float-bg:rgba(42,42,40,.97)!important;--p2-mist-bd:rgba(255,255,255,.11)!important;}`,
    `${CRAFT_DARK} #ag-cs-settings-sec .ag-cs-settings-card:not(#_){background-color:#2A2A28!important;background-image:none!important;border-color:rgba(255,255,255,.09)!important;box-shadow:0 2px 10px rgba(0,0,0,.18)!important;}`,
    `${CRAFT_DARK} #ag-cs-settings-sec .ag-cs-subtabs:not(#_),${CRAFT_DARK} #ag-cs-settings-sec .ag-cs-seg-group:not([data-ui-kind="switch"]):not(#_){background-color:#1D1D1B!important;border-color:rgba(255,255,255,.09)!important;}`,
    `${CRAFT_DARK} #ag-cs-settings-sec .ag-cs-subtab-btn[aria-selected="true"]:not(#_),${CRAFT_DARK} #ag-cs-settings-sec .ag-cs-seg-btn[aria-pressed="true"]:not(#_){background-color:#353532!important;color:#F2F2EF!important;}`,
    `${ALL} ${CP} .ag-prism-sb-new-btn:not(#_){font-size:13.5px!important;height:34px!important;}`,
    `${ALL} ${CP} .ag-prism-sb-sec:not(#_){font-size:12.5px!important;font-weight:600!important;padding:12px 10px 6px!important;}`,
    `${ALL} ${CP} .ag-prism-sb-group-head:not(#_){font-size:13.5px!important;min-height:32px!important;}`,
    `${ALL} ${CP} .ag-prism-sb-row:not(#_){font-size:13.5px!important;min-height:33px!important;}`,
    `${ALL} ${CP} .ag-prism-sb-empty:not(#_){font-size:12.5px!important;padding:6px 10px!important;}`,
    `${ALL} ${CP} .ag-prism-sb-cnt:not(#_){font-size:11.5px!important;}`,
    `${ALL} .ag-prism-chat-aura .ag-prism-aura-orb:not(#_){display:none!important;animation:none!important;}`,
    `${ALL_DARK}:not(#_){--ag-wb-glow-a:rgba(56,132,208,.18);--ag-wb-glow-b:rgba(36,86,136,.09);}`,
    `${ALL_DARK}[data-ag-cs-ambient="0.7"]:not(#_){--ag-wb-glow-a:rgba(56,132,208,.145);--ag-wb-glow-b:rgba(36,86,136,.072);}`,
    `${ALL_DARK}[data-ag-cs-ambient="0.35"]:not(#_){--ag-wb-glow-a:rgba(56,132,208,.11);--ag-wb-glow-b:rgba(36,86,136,.055);}`,
    `${ALL_LIGHT}:not(#_){--ag-wb-glow-a:rgba(59,130,246,.10);--ag-wb-glow-b:rgba(56,189,248,.045);}`,
    `${ALL_LIGHT}[data-ag-cs-ambient="0.7"]:not(#_){--ag-wb-glow-a:rgba(59,130,246,.08);--ag-wb-glow-b:rgba(56,189,248,.036);}`,
    `${ALL_LIGHT}[data-ag-cs-ambient="0.35"]:not(#_){--ag-wb-glow-a:rgba(59,130,246,.065);--ag-wb-glow-b:rgba(56,189,248,.03);}`,
    `${CRAFT}:not([data-ag-cs-ambient="0"]):not([data-ag-cs-wb-grid="1"]) ${NH} ${GH}:not([data-has-browser-hole="true"]):not(#_),${CYBER}:not([data-ag-cs-ambient="0"]):not([data-ag-cs-wb-grid="1"]) ${NH} .ag-prism-chat-home:not(#_){background-image:radial-gradient(62% 52% at 50% 48%,var(--ag-wb-glow-a) 0%,var(--ag-wb-glow-b) 38%,transparent 76%)!important;background-size:100% 100%!important;background-position:0 0!important;background-repeat:no-repeat!important;}`,
    `${CRAFT_DARK}[data-ag-cs-wb-grid="1"]:not([data-ag-cs-ambient="0"]) ${NH} ${GH}:not([data-has-browser-hole="true"]):not(#_),${CYBER_DARK}[data-ag-cs-wb-grid="1"]:not([data-ag-cs-ambient="0"]) ${NH} .ag-prism-chat-home:not(#_){background-image:radial-gradient(62% 52% at 50% 48%,var(--ag-wb-glow-a) 0%,var(--ag-wb-glow-b) 38%,transparent 76%),linear-gradient(to right,rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.05) 1px,transparent 1px)!important;background-size:100% 100%,20px 20px,20px 20px!important;background-position:0 0,-1px -1px,-1px -1px!important;background-repeat:no-repeat,repeat,repeat!important;}`,
    `${CRAFT_LIGHT}[data-ag-cs-wb-grid="1"]:not([data-ag-cs-ambient="0"]) ${NH} ${GH}:not([data-has-browser-hole="true"]):not(#_),${CYBER_LIGHT}[data-ag-cs-wb-grid="1"]:not([data-ag-cs-ambient="0"]) ${NH} .ag-prism-chat-home:not(#_){background-image:radial-gradient(62% 52% at 50% 46%,var(--ag-wb-glow-a) 0%,var(--ag-wb-glow-b) 40%,transparent 76%),linear-gradient(to right,rgba(20,20,19,.055) 1px,transparent 1px),linear-gradient(to bottom,rgba(20,20,19,.055) 1px,transparent 1px)!important;background-size:100% 100%,20px 20px,20px 20px!important;background-position:0 0,-1px -1px,-1px -1px!important;background-repeat:no-repeat,repeat,repeat!important;}`,
    `${ALL_DARK} [data-testid="overview-panel"] [data-testid="subagent-node"]:not([data-ag-sub-running="1"]) > svg:first-child:not(#_){color:#34D399!important;opacity:.92!important;}`,
    `${ALL_LIGHT} [data-testid="overview-panel"] [data-testid="subagent-node"]:not([data-ag-sub-running="1"]) > svg:first-child:not(#_){color:#16A34A!important;opacity:.92!important;}`,
    `${CRAFT}:not(#_){--_x4:linear-gradient(135deg,#3B82F6,#60A5FA)!important;--_rb:#60A5FA!important;--_rr:conic-gradient(#3B82F6,#60A5FA,#3B82F6)!important;--_ro:none!important;--ag-cs-run-wash:linear-gradient(90deg,rgba(96,165,250,.08),transparent 60%)!important;--ag-cs-menu-sheen:none!important;}`,
    `${CRAFT_LIGHT}:not(#_){--_rb:#2F75C3!important;--ag-cs-run-wash:linear-gradient(90deg,rgba(47,117,195,.07),transparent 60%)!important;}`,
    `${CRAFT} :is(.ag-cs-liftoff-veil,.ag-cs-liftoff-ring):not(#_),${CRAFT} :is([data-ag-cs-caustic="1"],[data-ag-cs-fiber-camp],[data-ag-cs-sonar="1"],[data-ag-overview-running="1"],[data-ag-sp-running="1"]):not(#_)::after,${CRAFT} [data-ag-cs-prism-mirror="1"]:not(.agy-overlay):not([data-testid="permissions-menu"]):not([data-testid="context-menu-popup"]):not([data-testid="context-menu-submenu-popup"]):not([data-ag-cs-overview-shell="1"]):not(.animate-overview-panel):not(#_)::before,${CRAFT} [data-ag-cs-prism-box="1"] .surface-composer-card:not(#_)::before{display:none!important;animation:none!important;opacity:0!important;}`,
    `${CRAFT} :is([data-testid="conversation-row-sidebar"],.agy-sidebar-row)[data-ag-cs-row-running="1"]:not(#_)::before{background:#60A5FA!important;box-shadow:none!important;}`,
    `${CRAFT} ${SUB}[data-ag-sub-running="1"]:not(#_){background-image:none!important;box-shadow:none!important;}`,
    `${CRAFT} ${SUB}[data-ag-sub-running="1"]:not(#_)::before{background:#60A5FA!important;animation:none!important;}`,
    '@keyframes agWbDot4{0%,100%{opacity:.26}25%{opacity:1}55%{opacity:.52}}',
    `${CRAFT} ${SPN}:not(#_){contain:none!important;width:11px!important;height:11px!important;min-width:11px!important;min-height:11px!important;border-radius:0!important;overflow:visible!important;background:transparent!important;box-shadow:none!important;display:inline-grid!important;grid-template-columns:repeat(2,3.5px)!important;grid-template-rows:repeat(2,3.5px)!important;gap:2px!important;align-items:center!important;justify-items:center!important;color:#60A5FA!important;}`,
    `${CRAFT_LIGHT} ${SPN}:not(#_){color:#2F75C3!important;}`,
    `${CRAFT} ${SPN}:not(#_)::before,${CRAFT} ${SPN}:not(#_)::after{content:none!important;display:none!important;animation:none!important;}`,
    `${CRAFT} ${SPN} ${ASD}:not(#_){display:block!important;position:static!important;width:3.5px!important;height:3.5px!important;min-width:3.5px!important;min-height:3.5px!important;margin:0!important;border-radius:999px!important;background:currentColor!important;box-shadow:none!important;animation:agWbDot4 1.15s ease-in-out infinite!important;}`,
    `${CRAFT} ${SPN} ${ASD}:nth-child(1):not(#_){animation-delay:0s!important;}`,
    `${CRAFT} ${SPN} ${ASD}:nth-child(2):not(#_){animation-delay:.28s!important;}`,
    `${CRAFT} ${SPN} ${ASD}:nth-child(4):not(#_){animation-delay:.56s!important;}`,
    `${CRAFT} ${SPN} ${ASD}:nth-child(3):not(#_){animation-delay:.84s!important;}`,
    `${CRAFT} ${SPN} ${ASD}:nth-child(n+5):not(#_){display:none!important;}`,
    `${CRAFT} :is([data-testid="planner-response-text"],[data-markdown-root],.select-text,.prose,.markdown,article):not(#_){font-family:var(--font-sans)!important;letter-spacing:0!important;text-shadow:none!important;text-autospace:normal!important;text-spacing-trim:normal!important;-webkit-font-smoothing:antialiased!important;}`,
    `${CRAFT} ${MD} :is(p,li,blockquote):not(#_){font-size:14px!important;line-height:1.65!important;color:var(--foreground)!important;line-break:strict!important;}`,
    `${CRAFT} ${MD} :is(ul,ol):not(.contains-task-list):not(#_){margin-top:0.45em!important;margin-bottom:0.65em!important;padding-left:1.65em!important;padding-inline-start:1.65em!important;}`,
    `${CRAFT} ${MD} ol:not(.contains-task-list):not(#_){padding-left:2.15em!important;padding-inline-start:2.15em!important;}`,
    `${CRAFT} ${MD} li + li:not(#_){margin-top:0.42em!important;}`,
    `${CRAFT} ${MD} :is(h1,h2,h3,h4):not(#_){font-weight:600!important;line-height:1.45!important;margin-top:1.05em!important;margin-bottom:0.45em!important;text-wrap:balance!important;}`,
    `${CRAFT} ${MD} h2:not(#_){font-size:15.5px!important;}`,
    `${CRAFT} ${MD} h3:not(#_){font-size:14.5px!important;}`,
    `${CRAFT} :is([data-testid="planner-response-text"],[data-markdown-root],[data-testid="user-message-content"],.agy-user-bubble,.select-text,.prose,.markdown) :is(code,pre,kbd,samp,.font-mono,.code-block,.code-line):not(#_){font-family:var(--ag-cs-mono-stack,var(--font-mono))!important;font-size:13px!important;font-variant-ligatures:contextual!important;font-feature-settings:"ss01" on,"ss04" on,"ss05" on,"ss06" on,"zero" on!important;text-autospace:no-autospace!important;text-spacing-trim:space-all!important;}`,
    `${CRAFT} ${MDT} :is(:not(pre) > code,bdi.context-scope-mention):not(#_){margin-inline:0.28em!important;border-radius:5px!important;padding:0.08em 0.38em!important;}`,
    `${CRAFT_DARK} ${MDT} :not(pre) > code:not(#_){background-color:rgba(210,152,172,.085)!important;border:1px solid rgba(210,152,172,.15)!important;color:#D6A6B7!important;}`,
    `${CRAFT_LIGHT} ${MDT} :not(pre) > code:not(#_){background-color:rgba(166,76,110,.065)!important;border:1px solid rgba(166,76,110,.14)!important;color:#9B4968!important;}`,
    `${CRAFT_DARK} ${UB}:not(#_){background-color:#1A3A6E!important;border:1px solid rgba(96,165,250,.22)!important;padding:8px 15px!important;color:#F3F7FF!important;font-size:14px!important;line-height:1.6!important;box-shadow:0 3px 12px rgba(10,24,52,.28),inset 0 1px 0 rgba(147,197,253,.16)!important;}`,
    `${CRAFT_DARK} ${UB} .select-text:not(#_){color:#F3F7FF!important;font-size:14px!important;line-height:1.6!important;}`,
    `${CRAFT_LIGHT} ${UB}:not(#_){background-color:#E8F1FD!important;border:1px solid rgba(37,99,235,.18)!important;padding:8px 15px!important;color:#102A56!important;font-size:14px!important;line-height:1.6!important;box-shadow:0 2px 8px rgba(37,99,235,.08),inset 0 1px 0 rgba(255,255,255,.85)!important;}`,
    `${CRAFT_LIGHT} ${UB} .select-text:not(#_){color:#102A56!important;font-size:14px!important;line-height:1.6!important;}`,
    `${CRAFT} [data-step-rows="true"]:not(#_){gap:4px!important;}`,
    `${CRAFT} :is([data-testid="worked-for-collapsible"],[data-testid="thinking-collapsible-trigger"],[data-testid="tool-group-collapsible"],[data-testid="ephemeral-tool-status"],[data-step-rows="true"] button):not(#_){font-family:var(--font-sans)!important;font-size:13px!important;font-weight:400!important;line-height:1.45!important;min-height:26px!important;padding-top:3px!important;padding-bottom:3px!important;}`,
    `${CRAFT_DARK} :is(${TG},${CF},[data-testid="step-plan"]):not(#_){background-color:color-mix(in srgb,var(--card,#14161D) 88%,var(--background,#0D0F14))!important;background-image:none!important;border:1px solid color-mix(in srgb,var(--foreground,#EEF2FF) 9%,transparent)!important;border-radius:12px!important;box-shadow:0 2px 10px rgba(0,0,0,.22),inset 0 1px 0 color-mix(in srgb,var(--foreground,#EEF2FF) 4%,transparent)!important;}`,
    `${CRAFT_LIGHT} :is(${TG},${CF},[data-testid="step-plan"]):not(#_){background-color:#F5F3EE!important;background-image:none!important;border:1px solid rgba(36,32,26,.12)!important;border-radius:12px!important;box-shadow:0 2px 8px rgba(28,25,21,.045)!important;}`,
    `${ALL} [data-testid="autoscroll-viewport"] ${TG}:not(#_),${ALL} ${TG}:not(#_){width:100%!important;max-width:100%!important;box-sizing:border-box!important;padding:8px 14px!important;margin:4px 0 8px 0!important;}`,
    `${ALL} ${TG} :is(.flex-col,[data-step-rows="true"]):not(#_){gap:2px!important;row-gap:2px!important;}`,
    `${ALL} ${TG} > div:not(#_),${ALL} ${TG} > div > div:not(#_),${ALL} ${TG} > div > div > div:not(#_){gap:2px!important;row-gap:2px!important;padding-top:1px!important;padding-bottom:1px!important;margin-top:0!important;margin-bottom:0!important;}`,
    `${ALL} ${TG} :is(button,a,[role="button"]):not(#_){min-height:22px!important;padding-top:1px!important;padding-bottom:1px!important;line-height:1.35!important;}`,
    `${ALL} ${CF} ${CFH}:not(#_){border:0!important;border-radius:0!important;padding:10px 14px!important;background:transparent!important;}`,
    `${ALL} ${CF} > div:not(${CFH}):not(#_){border:0!important;border-top:1px solid rgba(255,255,255,.08)!important;border-radius:0!important;padding:6px 10px 8px!important;margin:0!important;background:transparent!important;box-shadow:none!important;}`,
    `${ALL_LIGHT} ${CF} > div:not(${CFH}):not(#_){border-top-color:rgba(20,20,19,.08)!important;}`,
    `${ALL} ${CF} > div:not(${CFH}) :is(div,ul):not([data-testid="changed-files-card-file"]):not(#_){border:0!important;border-radius:0!important;background-color:transparent!important;box-shadow:none!important;}`,
    `${ALL} ${CFH} button:not(#_){border-radius:999px!important;padding-left:12px!important;padding-right:12px!important;}`,
    `${CRAFT} [data-testid="step-plan"]:not(#_){padding:10px 14px!important;}`,
    `${CRAFT} [data-testid="step-plan"] > ol:not(#_){gap:4px!important;}`,
    `${CRAFT} ${SP}:not(#_){padding:4px 8px!important;margin:0 -8px!important;border-radius:8px!important;}`,
    `${CRAFT} ${SP} > span:first-child:not(#_){border:0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;width:auto!important;height:auto!important;min-width:16px!important;}`,
    `${CRAFT} ${SP} > span:first-child:not(#_)::before,${CRAFT} ${SP} > span:first-child:not(#_)::after{content:none!important;display:none!important;}`,
    `${CRAFT} ${SP} > span:first-child > svg:not(#_){display:block!important;border:0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;}`,
    `${CRAFT} ${SP} > span:first-child > svg :is(path,circle,rect,line,polyline,polygon):not(#_){display:revert!important;}`,
    `${CRAFT_DARK} ${SP}[data-status="in_progress"]:not(#_){background-color:rgba(96,165,250,.10)!important;}`,
    `${CRAFT_LIGHT} ${SP}[data-status="in_progress"]:not(#_){background-color:rgba(47,117,195,.07)!important;}`,
    `${CRAFT_DARK} ${SP}[data-status="in_progress"] > span:nth-child(2):not(#_){color:#F5F5F3!important;font-weight:500!important;}`,
    `${ALL_DARK} ${SP}[data-status="done"] svg:not(#_){color:#34D399!important;}`,
    `${ALL_LIGHT} ${SP}[data-status="done"] svg:not(#_){color:#16A34A!important;}`,
    `${ALL_DARK} ${SP}:is([data-status="failed"],[data-status="error"]) svg:not(#_){color:#F87171!important;}`,
    `${ALL_LIGHT} ${SP}:is([data-status="failed"],[data-status="error"]) svg:not(#_){color:#DC2626!important;}`,
    `${ALL_DARK} ${SP}:is([data-status="skipped"],[data-status="cancelled"],[data-status="canceled"]) svg:not(#_){color:#9CA3AF!important;opacity:.82!important;}`,
    `${ALL_LIGHT} ${SP}:is([data-status="skipped"],[data-status="cancelled"],[data-status="canceled"]) svg:not(#_){color:#6B7280!important;opacity:.82!important;}`,
    `${CRAFT} ${SP}[data-status="done"] > span:nth-child(2):not(#_){opacity:.75!important;}`,
    `${CRAFT_DARK} ${SP}[data-status="pending"] > span:nth-child(2):not(#_){color:rgba(236,236,234,.72)!important;}`,
    `${CRAFT} ${MD} pre:not(#_),${CYBER} ${MD} pre[data-ag-cs-rich-pre="1"]:not(#_){background:transparent!important;border:0!important;padding:0!important;}`,
    `${CRAFT_DARK} ${CW}:not(#_){background-color:color-mix(in srgb,var(--card,#14161D) 90%,var(--background,#0D0F14))!important;border:1px solid color-mix(in srgb,var(--foreground,#EEF2FF) 9%,transparent)!important;border-radius:12px!important;box-shadow:0 2px 10px rgba(0,0,0,.22),inset 0 1px 0 color-mix(in srgb,var(--foreground,#EEF2FF) 4%,transparent)!important;overflow:hidden!important;}`,
    `${CRAFT_LIGHT} ${CW}:not(#_){background-color:#F5F3EE!important;border:1px solid rgba(36,32,26,.12)!important;border-radius:12px!important;box-shadow:0 2px 8px rgba(28,25,21,.045)!important;overflow:hidden!important;}`,
    `${ALL} ${AQ}:not(#_){padding:11px 14px!important;gap:6px!important;border-radius:12px!important;}`,
    `${CRAFT_DARK} ${AQ}:not(#_){background-color:color-mix(in srgb,var(--card,#14161D) 88%,var(--background,#0D0F14))!important;}`,
    `${CRAFT_LIGHT} ${AQ}:not(#_){background-color:#F5F3EE!important;border:1px solid rgba(36,32,26,.12)!important;}`,
    `${ALL} ${AQ} > div:nth-child(2):not(#_){display:flex!important;align-items:baseline!important;gap:7px!important;width:100%!important;box-sizing:border-box!important;margin-top:2px!important;padding:6px 11px 6px 10px!important;border-radius:7px!important;border-left:2.5px solid #2F75C3!important;background-color:rgba(47,117,195,.08)!important;color:#1E4E8C!important;font-size:13px!important;line-height:1.5!important;}`,
    `${CRAFT_DARK} ${AQ} > div:nth-child(2):not(#_){border-left-color:#60A5FA!important;background-color:rgba(96,165,250,.11)!important;color:#D7E8FF!important;}`,
    `${CYBER_DARK} :is(${TG},${CF},${AQ},[data-ag-code-wrap],[data-testid="planner-response-text"] pre > div,[data-markdown-root] pre > div):not(#_){background:linear-gradient(180deg,rgba(19,24,38,.86),rgba(12,15,24,.90))!important;border:1px solid rgba(147,197,253,.16)!important;border-radius:12px!important;box-shadow:0 4px 18px rgba(0,0,0,.34),inset 0 1px 0 rgba(191,219,254,.09)!important;overflow:hidden!important;}`,
    `${CYBER_LIGHT} :is(${TG},${CF},${AQ},[data-ag-code-wrap],[data-testid="planner-response-text"] pre > div,[data-markdown-root] pre > div):not(#_){background:linear-gradient(180deg,rgba(255,255,255,.94),rgba(244,248,255,.95))!important;border:1px solid rgba(37,99,235,.15)!important;border-radius:12px!important;box-shadow:0 3px 12px rgba(15,23,42,.06),inset 0 1px 0 rgba(255,255,255,.92)!important;overflow:hidden!important;}`,
    `${CYBER_DARK} ${AQ} > div:nth-child(2):not(#_){border:1px solid rgba(96,165,250,.22)!important;border-left:2.5px solid #60A5FA!important;background:linear-gradient(90deg,rgba(56,189,248,.16),rgba(96,165,250,.06))!important;color:#E0F2FE!important;box-shadow:inset 0 1px 0 rgba(191,219,254,.08)!important;}`,
    `${CYBER_LIGHT} ${AQ} > div:nth-child(2):not(#_){border:1px solid rgba(37,99,235,.18)!important;border-left:2.5px solid #2563EB!important;background:linear-gradient(90deg,rgba(37,99,235,.10),rgba(56,189,248,.04))!important;color:#1E3A8A!important;}`,
    `${CYBER_DARK} ${CF} > div:not(${CFH}):not(#_){border-top-color:rgba(147,197,253,.13)!important;}`,
    `${CYBER_LIGHT} ${CF} > div:not(${CFH}):not(#_){border-top-color:rgba(37,99,235,.12)!important;}`,
    `${ALL} ${MD} table:not(.md-table-el):not(#_){border-collapse:collapse!important;width:100%!important;margin:8px 0!important;font-size:13px!important;}`,
    `${ALL} ${MD} table.md-table-el:not(#_){margin:0!important;font-size:13px!important;}`,
    `${ALL} ${MDT} a.text-link > svg:not(#_),${ALL} ${MDT} a.text-link > span[aria-hidden="true"]:not(#_){vertical-align:middle!important;position:relative!important;top:-0.08em!important;}`,
    `${ALL} ${MDT} a.text-link > span[aria-hidden="true"]:not(#_){display:inline-flex!important;align-items:center!important;line-height:1!important;}`,
    `${ALL} ${MDT} a.text-link > span[aria-hidden="true"] svg:not(#_){display:block!important;}`,
    // Exact 0.0px sub-pixel alignment: 2px pl + 13px/2 spark = L+8.5px == ml 8px + 1px/2 border-left rail; 8+1+10=19px aligns thought text with label
    `${ALL} [data-testid="thinking-collapsible-trigger"]:not(#_){padding-left:2px!important;}`,
    `${ALL} [data-testid="thinking-collapsible-trigger"] :is(.ag-cs-thinking-spark,.ag-cs-thinking-spark > svg):not(#_){width:13px!important;height:13px!important;}`,
    `${ALL} [data-testid="autoscroll-viewport"] [data-testid="thinking-collapsible-trigger"][aria-expanded="true"] + div:not(#_),${ALL} [data-testid="thinking-collapsible-trigger"][aria-expanded="true"] + div:not(#_){width:calc(100% - 8px)!important;max-width:calc(100% - 8px)!important;box-sizing:border-box!important;margin-left:8px!important;margin-right:0!important;padding-left:10px!important;padding-right:8px!important;}`,
    // Unified sidebar vertical rhythm, single left axis (computed via CSS vars: pad + icon + gap - wrapper indent)
    `${ALL} [role="navigation"][aria-label="Sidebar"]:not(#_){--ag-sb-pad-x:10px;--ag-sb-ico-w:16px;--ag-sb-ico-gap:10px;--ag-sb-label-x:calc(var(--ag-sb-pad-x) + var(--ag-sb-ico-w) + var(--ag-sb-ico-gap));--ag-sb-row-indent:0px;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] > .px-2:not(.ag-wb-chat-native-hidden):not(#_){display:flex!important;flex-direction:column!important;gap:2px!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] > .px-2 > div:not(#_){display:flex!important;flex-direction:column!important;gap:2px!important;margin-top:0!important;margin-bottom:0!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] :is([data-testid="new-conversation-button"],[data-testid="automations-button"],a[href="/customizations"],#ag-prism-wb-proj-nav,[data-testid="plugin-sidebar-item"]):not(#_){height:32px!important;min-height:32px!important;padding:0 var(--ag-sb-pad-x)!important;font-size:13.5px!important;font-weight:450!important;line-height:20px!important;gap:var(--ag-sb-ico-gap)!important;border-radius:8px!important;color:color-mix(in srgb,var(--foreground,#ECECEA) 86%,transparent)!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] [data-testid="plugin-sidebar-item"] :is(img,svg):not(#_){width:var(--ag-sb-ico-w)!important;height:var(--ag-sb-ico-w)!important;border-radius:4px!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] > .mt-3.h-px:not(#_){height:0!important;margin:10px 0 0!important;opacity:0!important;background:transparent!important;border:0!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] > .overflow-y-auto.py-3:not(#_){padding-top:6px!important;padding-bottom:10px!important;gap:16px!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] [class*="group/section-header"]:not(#_){padding:4px 6px 4px var(--ag-sb-pad-x)!important;min-height:24px!important;margin-bottom:2px!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] [class*="group/section-header"] :is(h2,button):not(#_){font-size:12px!important;font-weight:450!important;letter-spacing:.01em!important;opacity:1!important;color:color-mix(in srgb,var(--foreground,#ECECEA) 50%,transparent)!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] button[data-testid="project-header"]:not(#_){height:32px!important;min-height:32px!important;padding:0 56px 0 var(--ag-sb-pad-x)!important;border-radius:8px!important;font-size:13.5px!important;font-weight:450!important;color:color-mix(in srgb,var(--foreground,#ECECEA) 86%,transparent)!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] button[data-testid="project-header"] > span > span:not(#_){gap:var(--ag-sb-ico-gap)!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] [data-testid="project-header-icon"]:not(#_){width:var(--ag-sb-ico-w)!important;height:var(--ag-sb-ico-w)!important;margin:0!important;color:color-mix(in srgb,var(--foreground,#ECECEA) 58%,transparent)!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-list-sidebar"] .pl-4:not(#_){--ag-sb-row-indent:calc(var(--spacing,0.25rem) * 4);padding-left:var(--ag-sb-row-indent)!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-list-sidebar"] .pl-5:not(#_){--ag-sb-row-indent:calc(var(--spacing,0.25rem) * 5);padding-left:var(--ag-sb-row-indent)!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-list-sidebar"] .pl-6:not(#_){--ag-sb-row-indent:calc(var(--spacing,0.25rem) * 6);padding-left:var(--ag-sb-row-indent)!important;}`,
    `${ALL} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-row-sidebar"]:not(#_){padding:5px var(--ag-sb-pad-x) 5px max(var(--ag-sb-pad-x),calc(var(--ag-sb-label-x) - var(--ag-sb-row-indent)))!important;min-height:32px!important;border-radius:8px!important;font-size:13.5px!important;font-weight:400!important;box-shadow:none!important;border-color:transparent!important;}`,
    // Prevent text-box:trim-both cap alphabetic descender clipping (e.g. "High", "Hydrogen", "Agent", "Planning") in composer footer pills
    `${ALL} [data-testid="model-selector-trigger"] > span:not([data-testid="model-selector-icon"]):not(.ag-pp-mini-keycap):not(#_),${ALL} [data-testid="permissions-selector-trigger"] > span:not(#_){overflow-x:clip!important;overflow-y:visible!important;}`,
    // Unified Slash/Mention menu ([data-mention-menu]) & Fastpick ([data-testid="fastpick"]) — airy left-sidebar pills + Craft/Cyber 4-theme palettes
    `${ALL} :is([data-mention-menu],[data-testid="fastpick"]):not(#_){border-radius:14px!important;font-family:var(--ag-ui-sans)!important;backdrop-filter:blur(20px) saturate(138%)!important;-webkit-backdrop-filter:blur(20px) saturate(138%)!important;}`,
    `${ALL}[data-ag-cs-perf-mode="performance"] :is([data-mention-menu],[data-testid="fastpick"]):not(#_),${ALL}[data-ag-cs-motion="off"] :is([data-mention-menu],[data-testid="fastpick"]):not(#_){backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}`,
    `${CRAFT_DARK} :is([data-mention-menu],[data-testid="fastpick"]):not(#_){background:rgba(33,33,31,.93)!important;border:1px solid rgba(255,255,255,.10)!important;box-shadow:0 18px 46px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,255,255,.07)!important;}`,
    `${CRAFT_LIGHT} :is([data-mention-menu],[data-testid="fastpick"]):not(#_){background:rgba(250,249,245,.96)!important;border:1px solid rgba(36,32,26,.12)!important;box-shadow:0 16px 40px rgba(28,25,21,.14),inset 0 1px 0 rgba(255,255,255,.92)!important;}`,
    `${CYBER_DARK} :is([data-mention-menu],[data-testid="fastpick"]):not(#_){background:linear-gradient(180deg,rgba(20,26,42,.93),rgba(12,16,26,.95))!important;border:1px solid rgba(147,197,253,.18)!important;box-shadow:0 20px 50px rgba(0,0,0,.56),inset 0 1px 0 rgba(191,219,254,.12)!important;}`,
    `${CYBER_LIGHT} :is([data-mention-menu],[data-testid="fastpick"]):not(#_){background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(244,248,255,.97))!important;border:1px solid rgba(37,99,235,.16)!important;box-shadow:0 16px 40px rgba(15,23,42,.12),inset 0 1px 0 rgba(255,255,255,.96)!important;}`,
    // Slash / Mention list spacing & UI sans-serif typography (immune to conversation-view custom mono font)
    `${ALL} [data-mention-menu] > div:not(#_){padding:6px 8px!important;max-height:296px!important;display:flex!important;flex-direction:column!important;gap:2px!important;}`,
    `${ALL} [data-mention-menu] [data-testid="menu-section-header"]:not(#_){min-height:0!important;padding:4px 10px 3px!important;margin:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;font-family:var(--ag-ui-sans)!important;font-size:11.5px!important;font-weight:500!important;line-height:16px!important;color:var(--muted-foreground,#94A3B8)!important;pointer-events:none!important;user-select:none!important;}`,
    `${ALL} [data-mention-menu] [role="option"] + [role="option"] > [data-testid="menu-section-header"]:not(#_){padding-top:8px!important;margin-top:2px!important;}`,
    `${ALL} [data-mention-menu] [role="option"] > div:not([data-testid="menu-section-header"]):not(#_){min-height:34px!important;padding:5px 10px!important;border-radius:8px!important;gap:8px!important;background:transparent!important;box-shadow:none!important;border-color:transparent!important;font-family:var(--ag-ui-sans)!important;font-size:13px!important;line-height:20px!important;color:color-mix(in srgb,var(--foreground,#ECECEA) 88%,transparent)!important;transition:background-color .13s ease,color .13s ease!important;}`,
    `${ALL} [data-mention-menu] [role="option"] > div > span:not(#_){font-family:var(--ag-ui-sans)!important;letter-spacing:0!important;}`,
    `${ALL} [data-mention-menu] [role="option"] > div > span:first-child:not(#_){width:16px!important;justify-content:center!important;opacity:.56!important;transition:color .13s ease,opacity .13s ease!important;}`,
    `${ALL} [data-mention-menu] [role="option"] > div > span:first-child svg:not(#_){width:15px!important;height:15px!important;}`,
    `${ALL} [data-mention-menu] [role="option"] > div > span:nth-child(2):not(#_){font-size:13px!important;font-weight:500!important;}`,
    `${ALL} [data-mention-menu] [role="option"] > div > span:nth-child(3):not(#_){font-size:12.5px!important;font-weight:400!important;opacity:.52!important;}`,
    // Fastpick header, search input & list spacing
    `${ALL} [data-testid="fastpick"] > div:first-child:not(#_){padding:8px 10px!important;border-bottom:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 8%,transparent)!important;}`,
    `${ALL} [data-testid="fastpick"] > div:first-child > div:not(#_){height:auto!important;min-height:34px!important;padding:0!important;gap:8px!important;}`,
    `${ALL} [data-testid="fastpick"] input:not(#_){height:32px!important;padding:0 10px!important;border-radius:8px!important;font-size:13px!important;outline:none!important;box-shadow:none!important;transition:border-color .14s ease,background-color .14s ease!important;}`,
    `${CRAFT_DARK} [data-testid="fastpick"] input:not(#_){background:rgba(0,0,0,.24)!important;border:1px solid rgba(255,255,255,.08)!important;color:#ECECEA!important;}`,
    `${CRAFT_DARK} [data-testid="fastpick"] input:focus:not(#_){border-color:rgba(255,255,255,.20)!important;}`,
    `${CRAFT_LIGHT} [data-testid="fastpick"] input:not(#_){background:rgba(36,32,26,.045)!important;border:1px solid rgba(36,32,26,.10)!important;color:#1A1917!important;}`,
    `${CRAFT_LIGHT} [data-testid="fastpick"] input:focus:not(#_){border-color:rgba(47,117,195,.42)!important;}`,
    `${CYBER_DARK} [data-testid="fastpick"] input:not(#_){background:rgba(6,10,20,.44)!important;border:1px solid rgba(147,197,253,.16)!important;color:#E0F2FE!important;}`,
    `${CYBER_DARK} [data-testid="fastpick"] input:focus:not(#_){border-color:rgba(56,189,248,.48)!important;}`,
    `${CYBER_LIGHT} [data-testid="fastpick"] input:not(#_){background:rgba(37,99,235,.045)!important;border:1px solid rgba(37,99,235,.14)!important;color:#0F172A!important;}`,
    `${CYBER_LIGHT} [data-testid="fastpick"] input:focus:not(#_){border-color:rgba(37,99,235,.44)!important;}`,
    `${ALL} [data-testid="fastpick"] .border-t:not(#_){border-top:0!important;}`,
    `${ALL} [data-testid="fastpick"] [role="listbox"]:not(#_){padding:6px 8px 8px!important;max-height:54vh!important;gap:4px!important;}`,
    `${ALL} [data-testid="fastpick"] [role="group"]:not(#_){gap:2px!important;}`,
    `${ALL} [data-testid="fastpick"] [role="option"]:not(#_){min-height:36px!important;padding:6px 10px!important;border-radius:8px!important;font-size:13px!important;border:0!important;box-shadow:none!important;background:transparent!important;color:color-mix(in srgb,var(--foreground,#ECECEA) 86%,transparent)!important;transition:background-color .13s ease,color .13s ease!important;}`,
    `${ALL} [data-testid="fastpick"] [role="option"] [data-testid="palette-conversation-icon"]:not(#_){width:15px!important;height:15px!important;opacity:.52!important;transition:color .13s ease,opacity .13s ease!important;}`,
    // Theme-adapted active/highlighted pill & icon accent for BOTH Slash & Fastpick (excluding non-interactive [data-testid="menu-section-header"])
    `${CRAFT_DARK} :is([data-mention-menu] [role="option"][aria-selected="true"] > div:not([data-testid="menu-section-header"]),[data-mention-menu] [role="option"] > div:not([data-testid="menu-section-header"]):hover,[data-testid="fastpick"] [role="option"][data-highlighted],[data-testid="fastpick"] [role="option"]:hover):not(#_){background:rgba(255,255,255,.085)!important;box-shadow:none!important;color:#F2F2EF!important;}`,
    `${CRAFT_DARK} :is([data-mention-menu] [role="option"][aria-selected="true"] > div:not([data-testid="menu-section-header"]) > span:first-child,[data-testid="fastpick"] [role="option"][data-highlighted] [data-testid="palette-conversation-icon"]):not(#_){color:#60A5FA!important;opacity:1!important;}`,
    `${CRAFT_LIGHT} :is([data-mention-menu] [role="option"][aria-selected="true"] > div:not([data-testid="menu-section-header"]),[data-mention-menu] [role="option"] > div:not([data-testid="menu-section-header"]):hover,[data-testid="fastpick"] [role="option"][data-highlighted],[data-testid="fastpick"] [role="option"]:hover):not(#_){background:rgba(36,32,26,.075)!important;box-shadow:none!important;color:#1A1917!important;}`,
    `${CRAFT_LIGHT} :is([data-mention-menu] [role="option"][aria-selected="true"] > div:not([data-testid="menu-section-header"]) > span:first-child,[data-testid="fastpick"] [role="option"][data-highlighted] [data-testid="palette-conversation-icon"]):not(#_){color:#2F75C3!important;opacity:1!important;}`,
    `${CYBER_DARK} :is([data-mention-menu] [role="option"][aria-selected="true"] > div:not([data-testid="menu-section-header"]),[data-mention-menu] [role="option"] > div:not([data-testid="menu-section-header"]):hover,[data-testid="fastpick"] [role="option"][data-highlighted],[data-testid="fastpick"] [role="option"]:hover):not(#_){background:linear-gradient(90deg,rgba(56,189,248,.16),rgba(96,165,250,.08))!important;box-shadow:inset 0 0 0 1px rgba(147,197,253,.18)!important;color:#F0F9FF!important;}`,
    `${CYBER_DARK} :is([data-mention-menu] [role="option"][aria-selected="true"] > div:not([data-testid="menu-section-header"]) > span:first-child,[data-testid="fastpick"] [role="option"][data-highlighted] [data-testid="palette-conversation-icon"]):not(#_){color:#38BDF8!important;opacity:1!important;}`,
    `${CYBER_LIGHT} :is([data-mention-menu] [role="option"][aria-selected="true"] > div:not([data-testid="menu-section-header"]),[data-mention-menu] [role="option"] > div:not([data-testid="menu-section-header"]):hover,[data-testid="fastpick"] [role="option"][data-highlighted],[data-testid="fastpick"] [role="option"]:hover):not(#_){background:linear-gradient(90deg,rgba(37,99,235,.11),rgba(56,189,248,.06))!important;box-shadow:inset 0 0 0 1px rgba(37,99,235,.16)!important;color:#0F172A!important;}`,
    `${CYBER_LIGHT} :is([data-mention-menu] [role="option"][aria-selected="true"] > div:not([data-testid="menu-section-header"]) > span:first-child,[data-testid="fastpick"] [role="option"][data-highlighted] [data-testid="palette-conversation-icon"]):not(#_){color:#2563EB!important;opacity:1!important;}`,
    // Restore native menuitemcheckbox toggle switches clobbered by .agy-overlay-item .rounded-full pill badge rule
    `${ALL} .agy-overlay-item[role="menuitemcheckbox"] > span.rounded-full:not(#_){box-sizing:border-box!important;width:30px!important;min-width:30px!important;height:18px!important;min-height:18px!important;padding:0!important;display:inline-flex!important;align-items:center!important;justify-content:flex-start!important;border-radius:999px!important;background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:none!important;}`,
    `${ALL_LIGHT} .agy-overlay-item[role="menuitemcheckbox"] > span.rounded-full:not(#_){background:rgba(15,23,42,.10)!important;border:1px solid rgba(15,23,42,.16)!important;}`,
    `${ALL_DARK} :is(.agy-overlay-item[role="menuitemcheckbox"][aria-checked="true"],.agy-overlay-item[role="menuitemcheckbox"][data-checked]) > span.rounded-full:not(#_){background:#5B9DF9!important;border-color:transparent!important;}`,
    `${CYBER_DARK} :is(.agy-overlay-item[role="menuitemcheckbox"][aria-checked="true"],.agy-overlay-item[role="menuitemcheckbox"][data-checked]) > span.rounded-full:not(#_){background:#38BDF8!important;border-color:transparent!important;}`,
    `${ALL_LIGHT} :is(.agy-overlay-item[role="menuitemcheckbox"][aria-checked="true"],.agy-overlay-item[role="menuitemcheckbox"][data-checked]) > span.rounded-full:not(#_){background:#2563EB!important;border-color:transparent!important;}`,
    `${ALL} .agy-overlay-item[role="menuitemcheckbox"] > span.rounded-full > span.rounded-full:not(#_){box-sizing:border-box!important;width:12px!important;min-width:12px!important;height:12px!important;min-height:12px!important;padding:0!important;margin:0!important;border:0!important;border-radius:999px!important;background:rgba(255,255,255,.76)!important;box-shadow:none!important;}`,
    `${ALL_LIGHT} .agy-overlay-item[role="menuitemcheckbox"] > span.rounded-full > span.rounded-full:not(#_){background:#FFFFFF!important;box-shadow:0 1px 2px rgba(15,23,42,.22)!important;}`,
    `${ALL} :is(.agy-overlay-item[role="menuitemcheckbox"][aria-checked="true"],.agy-overlay-item[role="menuitemcheckbox"][data-checked]) > span.rounded-full > span.rounded-full:not(#_){background:#FFFFFF!important;box-shadow:0 1px 2px rgba(0,0,0,.22)!important;}`,
    // Flatten nested hover when an inline-pill sits inside an interactive tool/diff row wrapper
    `${ALL} ${TG} :is(button,a,[role="button"],[class*="hover:bg-"]) :is(.inline-pill,[data-testid="entity-pill"]):not(#_),${ALL} ${TG} :is(button,a,[role="button"],[class*="hover:bg-"]) :is(.inline-pill,[data-testid="entity-pill"]):hover:not(#_){background:transparent!important;background-color:transparent!important;border-color:transparent!important;box-shadow:none!important;}`,
    // Theme-matched Prism file path hover tooltip (#ag-prism-wb-file-tip) & dark-mode guard for unstyled [role="tooltip"]
    '#ag-prism-wb-file-tip{position:fixed;z-index:2147483636;pointer-events:none;max-width:min(460px,calc(100vw - 24px));padding:5px 9px;border-radius:8px;background:var(--ag-cs-popover-bg,rgba(36,36,34,.96));color:var(--foreground,#ECECEA);border:1px solid var(--ag-cs-border-2,rgba(255,255,255,.12));box-shadow:0 8px 24px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.06);backdrop-filter:blur(14px) saturate(135%);-webkit-backdrop-filter:blur(14px) saturate(135%);font-family:var(--ag-cs-mono-stack,var(--font-mono,ui-monospace,Consolas,monospace));font-size:11px;line-height:1.38;word-break:break-all;opacity:0;transform:translateY(2px);transition:opacity .11s ease,transform .11s ease;}',
    '#ag-prism-wb-file-tip[data-open="1"]{opacity:1;transform:translateY(0);}',
    `${ALL_LIGHT} #ag-prism-wb-file-tip{background:var(--ag-cs-menu-bg-l,rgba(248,247,243,.97));color:#1A1917;border-color:rgba(15,23,42,.12);box-shadow:0 8px 22px rgba(15,23,42,.14),inset 0 1px 0 rgba(255,255,255,.85);}`,
    `${CYBER_DARK} #ag-prism-wb-file-tip{background:rgba(16,21,34,.95);color:#E2E8F0;border-color:rgba(147,197,253,.20);}`,
    `${ALL}[data-ag-cs-perf-mode="performance"] #ag-prism-wb-file-tip,${ALL}[data-ag-cs-motion="off"] #ag-prism-wb-file-tip{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;transition:none!important;}`,
    `${CRAFT_DARK} [role="tooltip"]:not([data-ag-prism-owned="1"]):not(#_){background:#2A2A28!important;color:#ECECEA!important;border:1px solid rgba(255,255,255,.12)!important;border-radius:8px!important;box-shadow:0 8px 24px rgba(0,0,0,.38)!important;}`,
    `${CYBER_DARK} [role="tooltip"]:not([data-ag-prism-owned="1"]):not(#_){background:rgba(16,21,34,.96)!important;color:#EEF2FF!important;border:1px solid rgba(147,197,253,.20)!important;border-radius:8px!important;box-shadow:0 8px 24px rgba(0,0,0,.44)!important;}`,
    `${ALL_LIGHT} [role="tooltip"]:not([data-ag-prism-owned="1"]):not(#_){background:#FFFFFF!important;color:#0F172A!important;border:1px solid rgba(15,23,42,.12)!important;border-radius:8px!important;box-shadow:0 8px 22px rgba(15,23,42,.12)!important;}`,
    // Remove nested box-shadow/background frame on effort slider row inside model-selector-panel & expand panel max-height cleanly
    `${ALL} [data-testid="model-selector-panel"].ces-ag-panel-enhanced:not(#_){max-height:min(30rem,calc(100dvh - 32px))!important;}`,
    `${ALL} [data-testid="model-selector-panel"] :is(.ces-ag-effort-row,.ces-ag-effort-row[data-ces-max="true"],[data-ces-effort-row="true"][data-ces-max="true"],[data-testid="orchestrator-effort-bar"]):not(#_){background:transparent!important;background-image:none!important;box-shadow:none!important;border:0!important;padding:5px 8px 7px!important;}`,
    // @host-compat (Antigravity >=2.38.0): hide duplicate native [data-testid="model-selector-icon"] & Orchestrator 14px [data-icon=""] spacer when Prism .ag-cs-model-glyph precedes it
    `${ALL} .ag-cs-model-glyph ~ :is([data-testid="model-selector-icon"],span[data-icon=""][aria-hidden="true"]):not(#_){display:none!important;}`,
    // Unify .ag-pp-mini-keycap atomic number (.ag-pp-mk-z) & symbol (.ag-pp-mk-sym) geometric glyph cap-height (0px delta on DirectWrite)
    `${ALL} .ag-pp-mini-keycap:not(#_){align-items:center!important;font-family:"Segoe UI",-apple-system,BlinkMacSystemFont,"Inter",system-ui,sans-serif!important;font-size:9.5px!important;font-weight:700!important;line-height:1!important;letter-spacing:.02em!important;font-variant-numeric:lining-nums tabular-nums!important;font-feature-settings:"lnum" on,"tnum" on!important;}`,
    `${ALL} :is(.ag-pp-mk-z,.ag-pp-mk-sym):not(#_){font-family:inherit!important;font-size:9.5px!important;font-weight:700!important;line-height:1!important;letter-spacing:.02em!important;opacity:1!important;vertical-align:baseline!important;}`,
    `${ALL_DARK} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-row-sidebar"][data-active="true"]:not(#_),${ALL_DARK} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-row-sidebar"][aria-current="page"]:not(#_),${ALL_DARK} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-row-sidebar"].agy-sidebar-row-selected:not(#_),${ALL_DARK} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-row-sidebar"][data-selected="true"]:not(#_){background-color:rgba(255,255,255,.085)!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;color:#F2F2EF!important;font-weight:450!important;}`,
    `${ALL_LIGHT} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-row-sidebar"][data-active="true"]:not(#_),${ALL_LIGHT} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-row-sidebar"][aria-current="page"]:not(#_),${ALL_LIGHT} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-row-sidebar"].agy-sidebar-row-selected:not(#_),${ALL_LIGHT} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-row-sidebar"][data-selected="true"]:not(#_){background-color:rgba(15,23,42,.07)!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;color:#0F172A!important;font-weight:500!important;}`,
    `${CRAFT} [role="navigation"][aria-label="Sidebar"] [data-testid="conversation-row-sidebar"]:not(#_)::before{display:none!important;}`,
    `${CRAFT_DARK} ${MD} :is(th,td):not(#_){border:1px solid rgba(255,255,255,.09)!important;padding:6px 10px!important;text-align:left!important;}`,
    `${CRAFT_LIGHT} ${MD} :is(th,td):not(#_){border:1px solid rgba(20,20,19,.10)!important;padding:6px 10px!important;text-align:left!important;}`,
    `${CYBER_DARK} ${MD} :is(th,td):not(#_){border:1px solid rgba(147,197,253,.14)!important;padding:6px 10px!important;text-align:left!important;}`,
    `${CYBER_LIGHT} ${MD} :is(th,td):not(#_){border:1px solid rgba(37,99,235,.13)!important;padding:6px 10px!important;text-align:left!important;}`,
    `${CYBER} ${CSPN}{contain:strict!important;width:14px!important;height:14px!important;min-width:14px!important;border-radius:999px!important;position:relative!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:0!important;overflow:hidden!important;background:var(--ag-cs-run-core)!important;box-shadow:var(--_ro)!important;flex-shrink:0!important;}`,
    `${CYBER} ${CSPN}::before{content:""!important;position:absolute!important;inset:-38%!important;background:var(--_rr)!important;animation-name:ag-cs-orbit-spin!important;animation-duration:2.4s!important;animation-timing-function:linear!important;animation-iteration-count:infinite!important;pointer-events:none!important;}`,
    `${CYBER} ${CSPN}::after{content:""!important;position:absolute!important;inset:1.7px!important;border-radius:999px!important;background:var(--ag-cs-run-core)!important;z-index:1!important;pointer-events:none!important;}`,
    `${CYBER} ${CSPN} > i:nth-child(n+2){display:none!important;animation:none!important;}`,
    `${CYBER} ${CSPN} > i:first-child{display:block!important;position:relative!important;z-index:2!important;width:3.5px!important;height:3.5px!important;min-width:3.5px!important;min-height:3.5px!important;margin:0!important;border-radius:999px!important;background:var(--ag-cs-run-star)!important;box-shadow:var(--_rs)!important;opacity:1!important;animation-name:ag-st-p!important;animation-duration:2.2s!important;animation-timing-function:ease-in-out!important;animation-iteration-count:infinite!important;}`,
    `${ALL}[data-ag-cs-motion="off"] ${SPN} ${ASD}:not(#_),${ALL}[data-ag-cs-motion="off"] .ag-wb-tab-dot4::before,${ALL}[data-ag-cs-motion="off"] .ag-ov-sub-spin::before,${ALL}[data-ag-cs-motion="off"] .ag-wb-tab-dot4 > i,${ALL}[data-ag-cs-motion="off"] .ag-ov-sub-spin > i{animation:none!important;}`,
    `${ALL}[data-ag-cs-blur-p="1"] ${SPN} ${ASD}:not(#_),${ALL}[data-ag-cs-blur-p="1"] .ag-wb-tab-dot4::before,${ALL}[data-ag-cs-blur-p="1"] .ag-ov-sub-spin::before,${ALL}[data-ag-cs-blur-p="1"] .ag-wb-tab-dot4 > i,${ALL}[data-ag-cs-blur-p="1"] .ag-ov-sub-spin > i,${ALL} [data-ag-offscreen="1"] ${SPN} ${ASD}:not(#_),${ALL} [data-ag-offscreen="1"] .ag-wb-tab-dot4::before,${ALL} [data-ag-offscreen="1"] .ag-ov-sub-spin::before,${ALL} [data-ag-offscreen="1"] .ag-wb-tab-dot4 > i,${ALL} [data-ag-offscreen="1"] .ag-ov-sub-spin > i{animation-play-state:paused!important;}`,
    `@media (prefers-reduced-motion:reduce){${ALL}:not([data-ag-cs-ignore-rm="1"]) ${SPN} ${ASD}:not(#_),${ALL}:not([data-ag-cs-ignore-rm="1"]) .ag-wb-tab-dot4::before,${ALL}:not([data-ag-cs-ignore-rm="1"]) .ag-ov-sub-spin::before,${ALL}:not([data-ag-cs-ignore-rm="1"]) .ag-wb-tab-dot4 > i,${ALL}:not([data-ag-cs-ignore-rm="1"]) .ag-ov-sub-spin > i{animation:none!important;}}`,
    craftThemeMod?.CRAFT_LIGHT_CSS || '',
  ].join('\n');

  function expandSubjectIsCss(s) {
    if (typeof s !== 'string' || !s.includes(':is(')) return s;
    const ext = (typeof globalThis !== 'undefined' && globalThis.__agPrismCssMgr?.expandCss)
      || (typeof window !== 'undefined' && window.__agPrismCssMgr?.expandCss)
      || (typeof require === 'function' ? (() => { try { return require('../../src/compiler/css-flatten.cjs').expandTopLevelIsCss; } catch { return null; } })() : null);
    return typeof ext === 'function' ? ext(s) : s;
  }
  let cachedStreamCss = '';
  let cachedStreamCssExpanded = false;
  const cachedActiveSlices = Object.create(null);

  function resolveCssExpander() {
    return (typeof globalThis !== 'undefined' && globalThis.__agPrismCssMgr?.expandCss)
      || (typeof window !== 'undefined' && window.__agPrismCssMgr?.expandCss)
      || (typeof require === 'function' ? (() => { try { return require('../../src/compiler/css-flatten.cjs').expandTopLevelIsCss; } catch { return null; } })() : null);
  }

  function ruleMatchesActiveSlice(line, styleMode, theme) {
    if (!line) return false;
    const hasCraft = line.includes('data-ag-wb-style="craft"');
    const hasCyber = line.includes('data-ag-wb-style="cyber"');
    if (styleMode === 'craft' && hasCyber && !hasCraft) return false;
    if (styleMode === 'cyber' && hasCraft && !hasCyber) return false;
    const hasDark = line.includes(':not([data-ag-cs-theme="light"])');
    const noNotLight = hasDark ? line.split(':not([data-ag-cs-theme="light"])').join('') : line;
    const hasLight = noNotLight.includes('[data-ag-cs-theme="light"]');
    if (theme !== 'light' && hasLight && !hasDark) return false;
    if (theme === 'light' && hasDark && !hasLight) return false;
    return true;
  }

  function getStreamCss() {
    const ext = resolveCssExpander();
    const hasExt = typeof ext === 'function';
    if (cachedStreamCss && (cachedStreamCssExpanded || !hasExt)) return cachedStreamCss;
    cachedStreamCss = hasExt ? ext(STREAM_CSS) : STREAM_CSS;
    cachedStreamCssExpanded = hasExt;
    return cachedStreamCss;
  }

  function getActiveStreamCss(styleMode, theme) {
    const mode = styleMode === 'cyber' ? 'cyber' : 'craft';
    const th = theme === 'light' ? 'light' : 'dark';
    const ext = resolveCssExpander();
    const hasExt = typeof ext === 'function';
    const key = `${mode}:${th}:${hasExt ? 1 : 0}`;
    if (cachedActiveSlices[key]) return cachedActiveSlices[key];
    const lines = STREAM_CSS.split('\n');
    const activeLines = [];
    for (let i = 0; i < lines.length; i++) {
      if (ruleMatchesActiveSlice(lines[i], mode, th)) activeLines.push(lines[i]);
    }
    const rawSlice = activeLines.join('\n');
    const expanded = hasExt ? ext(rawSlice) : rawSlice;
    cachedActiveSlices[key] = expanded;
    return expanded;
  }

  function sanitizeFontStack(raw) {
    if (typeof raw !== 'string') return '';
    let s = raw.trim();
    const m = /^["']?editor\.fontFamily["']?\s*:\s*(.+?)\s*,?$/i.exec(s);
    if (m) {
      s = m[1].trim();
      if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
        s = s.slice(1, -1).trim();
      }
    }
    if (!s) return '';
    const out = [];
    for (const seg of s.slice(0, 160).split(',')) {
      let item = seg.trim();
      if (!item || DANGEROUS_FONT_RE.test(item)) continue;
      while (item.length >= 2 && ((item[0] === '"' && item[item.length - 1] === '"') || (item[0] === "'" && item[item.length - 1] === "'"))) {
        item = item.slice(1, -1).trim();
      }
      if (!item || /['"]/.test(item) || !SAFE_FONT_RE.test(item)) continue;
      out.push(JSON.stringify(item));
      if (out.length >= 8) break;
    }
    return out.length ? `${out.join(', ')}, ${DEFAULT_SANS}` : '';
  }

  function buildWorkbenchFontsCss(cfg) {
    const conf = cfg && typeof cfg === 'object' ? cfg : {};
    const uiStack = sanitizeFontStack(conf.uiFontCustom || '');
    const ovStack = sanitizeFontStack(conf.overviewFontCustom || '');
    const scale = String(conf.cjkFontScale || '100');
    const useCjk = scale === '94.5' || scale === '95';
    const bw = String(conf.baseFontWeight || 'default');
    const useWeight = bw === '450' || bw === '500';
    if (!uiStack && !ovStack && !useCjk && !useWeight) return '';
    const rules = [];
    if (useCjk) {
      for (const name of ['PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei UI', 'Noto Sans SC']) {
        rules.push(`@font-face{font-family:'AG-Prism-CJK';src:local('${name}');size-adjust:${scale}%;unicode-range:U+2E80-2EFF,U+3000-303F,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF,U+FF00-FFEF;}`);
      }
      const base = uiStack || UI_SANS;
      const rootStack = uiStack ? `${uiStack},'AG-Prism-CJK',${DEFAULT_SANS}` : `'AG-Prism-CJK',${base}`;
      rules.push(`html[data-ag-cs-style]{--font-sans:${rootStack};--ag-ui-sans:${rootStack};}`);
    }
    if (uiStack) {
      const eff = useCjk ? `${uiStack},'AG-Prism-CJK',${DEFAULT_SANS}` : uiStack;
      rules.push(`html[data-ag-cs-style],html[data-ag-cs-style] :is(body,body[data-agy-theme],body[data-agy-font],.pdf-sdk-root){--ag-ui-sans:${eff}!important;--font-sans:${eff}!important;--vscode-font-family:${eff}!important;--default-font-family:${eff}!important;--font-family:${eff}!important;--sdk-font-family:${eff}!important;--ag-sb-font-display:${eff}!important;}`);
      rules.push(`html[data-ag-cs-style] :is(body,[data-radix-popper-content-wrapper],[role="menu"],[role="tooltip"],.ag-prism-mode-dock,.ag-prism-chat-pane,.ag-prism-chat-home),html[data-ag-cs-style] :is([data-radix-popper-content-wrapper],[role="menu"],[role="tooltip"]) button:not(.font-mono){font-family:${eff}!important;}`);
    }
    if (ovStack) {
      const effOv = useCjk ? `${ovStack},'AG-Prism-CJK',${DEFAULT_SANS}` : ovStack;
      rules.push(`html[data-ag-cs-style] [data-testid="overview-panel"]{--font-sans:${effOv}!important;--font-family:${effOv}!important;font-family:${effOv}!important;}`);
    }
    if (useWeight) {
      rules.push(`html[data-ag-cs-style] body{font-weight:${bw};}`);
      rules.push(`html[data-ag-cs-style] :is([data-testid="planner-response-text"],[data-markdown-root],.prose,.markdown) :is(p,li,blockquote,td):not(#_){font-weight:${bw}!important;}`);
      rules.push(`html[data-ag-cs-style] :is([data-testid="worked-for-collapsible"],[data-testid="thinking-collapsible-trigger"],[data-testid="tool-group-collapsible"],[data-testid="ephemeral-tool-status"],[data-testid="step-plan-item"],[data-step-rows="true"] button,[data-testid="overview-panel"] .ag-ov-chip,[data-testid="overview-panel"] .ag-ov-row,[data-testid="overview-panel"] .ag-ov-muted,[data-testid="overview-panel"] .ag-ov-path):not(#_){font-weight:${bw}!important;}`);
    }
    return expandSubjectIsCss(rules.join('\n'));
  }

  function resolveDocTheme(doc, cfg) {
    if (cfg && (cfg.theme === 'light' || cfg.theme === 'dark')) return cfg.theme;
    const de = doc && doc.documentElement;
    const attr = de && typeof de.getAttribute === 'function' ? de.getAttribute('data-ag-cs-theme') : '';
    if (attr === 'light') return 'light';
    if (de && de.classList && typeof de.classList.contains === 'function' && de.classList.contains('light') && !de.classList.contains('dark')) {
      return 'light';
    }
    return 'dark';
  }

  function resolveDocStyleMode(doc, cfg) {
    if (cfg && (cfg.workbenchStyleMode === 'cyber' || cfg.workbenchStyleMode === 'craft')) return cfg.workbenchStyleMode;
    const attr = doc?.documentElement?.getAttribute?.('data-ag-wb-style');
    return attr === 'cyber' ? 'cyber' : 'craft';
  }

  function ensureStyle(doc, cfg) {
    if (!doc || !doc.head) return null;
    const mode = resolveDocStyleMode(doc, cfg);
    const theme = resolveDocTheme(doc, cfg);
    const sliceKey = `${mode}:${theme}`;
    const css = getActiveStreamCss(mode, theme);
    let el = doc.getElementById(STYLE_ID);
    if (!el) {
      el = doc.createElement('style');
      el.id = STYLE_ID;
      el.setAttribute('data-ag-prism-owned', '1');
      el.setAttribute('data-ag-slice', sliceKey);
      el.textContent = css;
      doc.head.appendChild(el);
    } else if (el.getAttribute?.('data-ag-slice') !== sliceKey || el.textContent !== css) {
      el.setAttribute?.('data-ag-slice', sliceKey);
      el.textContent = css;
    }
    const fontCss = buildWorkbenchFontsCss(cfg);
    let fEl = doc.getElementById(FONT_STYLE_ID);
    if (!fontCss) {
      if (fEl) try { fEl.remove(); } catch {}
    } else {
      if (!fEl) {
        fEl = doc.createElement('style');
        fEl.id = FONT_STYLE_ID;
        fEl.setAttribute('data-ag-prism-owned', '1');
        doc.head.appendChild(fEl);
      }
      if (fEl.textContent !== fontCss) fEl.textContent = fontCss;
    }
    return el;
  }

  function syncPulseCraftStyle(doc, enabled) {
    craftThemeMod?.syncPulseCraftStyle?.(doc, enabled);
  }

  function syncDockStyle(doc, styleMode) {
    craftThemeMod?.syncDockStyle?.(doc, styleMode);
  }

  function removeStyle(doc) {
    try { doc?.getElementById?.(STYLE_ID)?.remove?.(); } catch {}
    try { doc?.getElementById?.(FONT_STYLE_ID)?.remove?.(); } catch {}
    syncPulseCraftStyle(doc, false);
    syncDockStyle(doc, '');
  }

  return { STYLE_ID, FONT_STYLE_ID, PULSE_CRAFT_STYLE_ID, DOCK_STYLE_ID, STREAM_CSS: getStreamCss(), getActiveStreamCss, PULSE_CRAFT_SHADOW_CSS, sanitizeFontStack, buildWorkbenchFontsCss, ensureStyle, syncPulseCraftStyle, syncDockStyle, removeStyle };
});
