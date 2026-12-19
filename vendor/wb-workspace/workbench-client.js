// Ch33 Prism Workbench Productivity Client: Inline Undo, Drag-@Mention, Projects & Customizations (<= 800 lines, 0 innerHTML)
(function (root, factory) {
  try {
    const prev = (typeof window !== 'undefined' && window.__agPrismWbWorkspace) || (root && root.__agPrismWbWorkspace);
    if (prev && typeof prev.destroy === 'function') prev.destroy();
  } catch {}
  const api = factory(root);
  if (root) root.__agPrismWbWorkspace = api;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismWbWorkspace = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const STYLE_ID = 'ag-prism-wb-css';
  const PROJ_NAV_ID = 'ag-prism-wb-proj-nav';
  const PROJ_DRAWER_ID = 'ag-prism-wb-proj-drawer';
  const CUST_BAR_ID = 'ag-prism-wb-cust-bar';
  const WB_BINDING = '__agPrismWbCall';
  const COMPOSER_SEL = '[data-testid="agent-input-box"], [id="antigravity.agentSidePanelInputBox"]';

  const CSS_TEXT = [
    '.ag-cs-inline-edit-box{display:flex;flex-direction:column;gap:8px;margin-top:8px;padding:12px 14px 10px;border-radius:14px;border:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 11%,transparent);background:color-mix(in srgb,var(--card,#2A2A28) 92%,var(--background,#212120));box-shadow:0 8px 24px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.04);transition:border-color .16s ease;}',
    '.ag-cs-inline-edit-box:focus-within{border-color:rgba(108,166,240,.42);}',
    'html[data-ag-cs-theme="light"] .ag-cs-inline-edit-box{background:#FFFFFF;border-color:rgba(20,20,19,.12);box-shadow:0 6px 20px rgba(15,23,42,.08);}',
    'html[data-ag-cs-style] .ag-cs-inline-edit-box textarea.ag-cs-inline-edit-ta:not(#_),html[data-ag-cs-style] .ag-cs-inline-edit-box textarea.ag-cs-inline-edit-ta:hover:not(#_),html[data-ag-cs-style] .ag-cs-inline-edit-box textarea.ag-cs-inline-edit-ta:focus:not(#_),html[data-ag-cs-style] .ag-cs-inline-edit-box textarea.ag-cs-inline-edit-ta:focus-visible:not(#_){width:100%;min-height:48px;max-height:220px;padding:0;margin:0;border:0 !important;border-radius:0 !important;background:transparent !important;color:var(--foreground,#ECECEA);font-family:var(--font-sans,inherit);font-size:13.5px;line-height:1.6;resize:none;outline:none !important;outline-width:0 !important;outline-offset:0 !important;box-shadow:none !important;--tw-ring-shadow:0 0 #0000 !important;--tw-ring-offset-shadow:0 0 #0000 !important;appearance:none;}',
    '.ag-cs-inline-edit-acts{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding-top:4px;}',
    '.ag-cs-inline-edit-hint{margin-right:auto;font-size:11px;color:var(--muted-foreground,#8E8D88);opacity:.8;}',
    '.ag-cs-wb-btn{height:27px;padding:0 12px;border-radius:8px;border:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 11%,transparent);background:color-mix(in srgb,var(--foreground,#ECECEA) 5%,transparent);color:var(--secondary-foreground,#B8B7B2);font-size:12px;font-weight:500;cursor:pointer;transition:background-color .14s ease,color .14s ease,border-color .14s ease;}',
    '.ag-cs-wb-btn:hover{background:color-mix(in srgb,var(--foreground,#ECECEA) 10%,transparent);color:var(--foreground,#ECECEA);}',
    '.ag-cs-wb-btn[data-primary="1"]{background:#2F71E3;border-color:rgba(108,166,240,.35);color:#fff;}',
    '.ag-cs-wb-btn[data-primary="1"]:hover{background:#2563EB;color:#fff;}',
    '.ag-cs-drop-highlight{outline:2px dashed #4285F4 !important;outline-offset:2px !important;}',
    '.ag-cs-proj-nav-chev{margin-left:auto;width:13px;height:13px;opacity:.48;flex-shrink:0;transition:opacity .14s ease;}',
    `#${PROJ_NAV_ID}{width:100%;box-sizing:border-box;flex-shrink:0;}`,
    `#${PROJ_NAV_ID}:hover .ag-cs-proj-nav-chev,#${PROJ_NAV_ID}[data-active="1"] .ag-cs-proj-nav-chev{opacity:.92;}`,
    `#${PROJ_NAV_ID}[data-active="1"]{background:color-mix(in srgb,var(--foreground,#ECECEA) 8%,transparent) !important;color:var(--foreground,#ECECEA) !important;}`,
    `#${PROJ_DRAWER_ID}{position:fixed;left:256px;top:36px;right:0;bottom:0;background:var(--background,#212120);color:var(--foreground,#ECECEA);z-index:9400;display:flex;flex-direction:column;overflow-y:auto;font-family:var(--font-sans,inherit);}`,
    `html[data-ag-cs-theme="light"] #${PROJ_DRAWER_ID}{background:var(--background,#F6F6F4);color:#141413;}`,
    '.ag-cs-pd-wrap{width:100%;max-width:860px;margin:0 auto;padding:34px 28px 64px;display:flex;flex-direction:column;gap:18px;box-sizing:border-box;}',
    '.ag-cs-pd-head{display:flex;align-items:center;justify-content:space-between;gap:12px;}',
    '.ag-cs-pd-title{font-size:18px;font-weight:600;letter-spacing:-.01em;color:var(--foreground,#ECECEA);}',
    '.ag-cs-pd-actions{display:inline-flex;align-items:center;gap:8px;}',
    '.ag-cs-pd-search{display:flex;align-items:center;gap:8px;height:36px;padding:0 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 10%,transparent);background:color-mix(in srgb,var(--card,#2A2A28) 70%,var(--background,#212120));transition:border-color .15s ease;}',
    '.ag-cs-pd-search:focus-within{border-color:rgba(108,166,240,.45);}',
    'html[data-ag-cs-style] .ag-cs-pd-search input:not(#_),html[data-ag-cs-style] .ag-cs-pd-search input:focus:not(#_),html[data-ag-cs-style] .ag-cs-pd-search input:focus-visible:not(#_){flex:1 1 auto;min-width:0;border:0 !important;outline:none !important;outline-width:0 !important;box-shadow:none !important;--tw-ring-shadow:0 0 #0000 !important;--tw-ring-offset-shadow:0 0 #0000 !important;background:transparent !important;color:var(--foreground,#ECECEA);font-size:13px;font-family:inherit;}',
    '.ag-cs-pd-sec-hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:4px;}',
    '.ag-cs-pd-sec-left{display:inline-flex;align-items:baseline;gap:8px;}',
    '.ag-cs-pd-sec-right{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;}',
    '.ag-cs-pd-sec-title{font-size:13.5px;font-weight:600;color:var(--foreground,#ECECEA);}',
    '.ag-cs-pd-sec-sub{font-size:11.5px;color:var(--muted-foreground,#8E8D88);}',
    '.ag-cs-pd-sort-seg{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:8px;border:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 10%,transparent);background:color-mix(in srgb,var(--card,#2A2A28) 76%,var(--background,#212120));}',
    '.ag-cs-pd-sort-pill{height:22px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--muted-foreground,#8E8D88);font-size:11px;font-weight:500;cursor:pointer;transition:background-color .13s ease,color .13s ease;}',
    '.ag-cs-pd-sort-pill:hover{color:var(--foreground,#ECECEA);}',
    '.ag-cs-pd-sort-pill[data-active="1"]{background:color-mix(in srgb,var(--foreground,#ECECEA) 11%,transparent);color:var(--foreground,#ECECEA);}',
    'html[data-ag-cs-theme="light"] .ag-cs-pd-sort-seg{background:rgba(15,23,42,.04);border-color:rgba(15,23,42,.10);}',
    'html[data-ag-cs-theme="light"] .ag-cs-pd-sort-pill[data-active="1"]{background:#FFFFFF;color:#141413;box-shadow:0 1px 2px rgba(15,23,42,.08);}',
    '.ag-cs-pd-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}',
    '@media (max-width:760px){.ag-cs-pd-grid{grid-template-columns:1fr;}}',
    '.ag-cs-pd-card{padding:14px 16px;border-radius:12px;border:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 9%,transparent);background:color-mix(in srgb,var(--card,#2A2A28) 88%,var(--background,#212120));cursor:pointer;display:flex;align-items:center;gap:12px;position:relative;touch-action:none;user-select:none;transition:border-color .15s ease,background-color .15s ease,box-shadow .12s ease;}',
    '.ag-cs-pd-card:hover{border-color:color-mix(in srgb,var(--primary,#669DF6) 50%,transparent);background:color-mix(in srgb,var(--card,#2A2A28) 100%,var(--foreground,#ECECEA) 3%);}',
    '.ag-cs-pd-card[data-drop-pos="before"]{border-color:var(--primary,#669DF6) !important;box-shadow:inset 3px 0 0 var(--primary,#669DF6);}',
    '.ag-cs-pd-card[data-drop-pos="after"]{border-color:var(--primary,#669DF6) !important;box-shadow:inset -3px 0 0 var(--primary,#669DF6);}',
    '[data-testid="conversation-list-sidebar"] [data-testid="project-header-container"]{touch-action:none;}',
    '.ag-wb-proj-drag-src{opacity:.42 !important;transition:opacity .12s ease;}',
    '.ag-wb-proj-drop-line{position:fixed;z-index:9996;height:2px;border-radius:2px;background:var(--ag-prism-accent,var(--primary,#669DF6));box-shadow:0 0 8px rgba(102,157,246,.45);pointer-events:none;}',
    '.ag-wb-proj-drag-ghost{position:fixed;z-index:9997;max-width:240px;padding:5px 10px;border-radius:10px;background:var(--ag-prism-bg-popover,var(--card,#2A2A28));border:1px solid var(--ag-prism-border-default,rgba(148,163,184,.24));box-shadow:0 10px 26px rgba(0,0,0,.28);color:var(--ag-prism-text-primary,var(--foreground,#ECECEA));font:500 12px/1.3 var(--font-sans,system-ui,sans-serif);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none;transform:translate3d(12px,-50%,0);}',
    'html[data-ag-cs-theme="light"] .ag-wb-proj-drag-ghost{background:#FFFFFF;border-color:rgba(20,20,19,.14);color:#141413;box-shadow:0 8px 22px rgba(15,23,42,.12);}',
    'html[data-ag-cs-theme="light"] .ag-cs-pd-card{background:#FFFFFF;border-color:rgba(20,20,19,.09);}',
    '.ag-cs-pd-ico{width:34px;height:34px;border-radius:9px;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;background:rgba(96,165,250,.13);color:#60A5FA;}',
    'html[data-ag-cs-theme="light"] .ag-cs-pd-ico{background:rgba(47,117,195,.10);color:#2F75C3;}',
    '.ag-cs-pd-ico[data-remote="1"]{background:var(--ag-wb-remote-bg,rgba(56,189,248,.14));color:var(--ag-wb-remote-fg,#38BDF8);}',
    '.ag-cs-pd-meta{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px;}',
    '.ag-cs-pd-name-row{display:flex;align-items:center;gap:7px;min-width:0;}',
    '.ag-cs-pd-name{font-size:13.5px;font-weight:600;color:var(--foreground,#ECECEA);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.ag-cs-pd-badge{flex-shrink:0;font-size:10.5px;padding:1px 7px;border-radius:999px;background:color-mix(in srgb,var(--foreground,#ECECEA) 7%,transparent);color:var(--muted-foreground,#8E8D88);}',
    '.ag-cs-pd-dev-badge{flex-shrink:0;font-size:10.5px;font-weight:500;padding:1px 7px;border-radius:999px;background:color-mix(in srgb,var(--foreground,#ECECEA) 6%,transparent);color:var(--muted-foreground,#8E8D88);max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.ag-cs-pd-dev-badge[data-remote="1"]{background:var(--ag-wb-remote-bg,rgba(56,189,248,.13));color:var(--ag-wb-remote-txt,#7DD3FC);border:1px solid var(--ag-wb-remote-bd,rgba(56,189,248,.24));}',
    'html{--ag-wb-remote-fg:#38BDF8;--ag-wb-remote-txt:#7DD3FC;--ag-wb-remote-sub:color-mix(in srgb,#38BDF8 78%,var(--muted-foreground,#8E8D88));--ag-wb-remote-bg:rgba(56,189,248,.13);--ag-wb-remote-bd:rgba(56,189,248,.26);}',
    'html[data-ag-cs-theme="light"]{--ag-wb-remote-fg:#0284C7;--ag-wb-remote-txt:#0369A1;--ag-wb-remote-sub:color-mix(in srgb,#0284C7 80%,var(--muted-foreground,#64748B));--ag-wb-remote-bg:rgba(2,132,199,.10);--ag-wb-remote-bd:rgba(2,132,199,.24);}',
    'html[data-ag-wb-remote-tone="accent"]{--ag-wb-remote-fg:var(--ag-cs-accent,var(--primary,#60A5FA));--ag-wb-remote-txt:color-mix(in srgb,var(--ag-cs-accent,var(--primary,#60A5FA)) 88%,var(--foreground,#ECECEA));--ag-wb-remote-sub:color-mix(in srgb,var(--ag-cs-accent,var(--primary,#60A5FA)) 80%,var(--muted-foreground,#8E8D88));--ag-wb-remote-bg:color-mix(in srgb,var(--ag-cs-accent,var(--primary,#60A5FA)) 14%,transparent);--ag-wb-remote-bd:color-mix(in srgb,var(--ag-cs-accent,var(--primary,#60A5FA)) 28%,transparent);}',
    'html[data-ag-wb-remote-tone="violet"]{--ag-wb-remote-fg:#A78BFA;--ag-wb-remote-txt:#C4B5FD;--ag-wb-remote-sub:color-mix(in srgb,#A78BFA 80%,var(--muted-foreground,#8E8D88));--ag-wb-remote-bg:rgba(167,139,250,.14);--ag-wb-remote-bd:rgba(167,139,250,.28);}',
    'html[data-ag-cs-theme="light"][data-ag-wb-remote-tone="violet"]{--ag-wb-remote-fg:#7C3AED;--ag-wb-remote-txt:#6D28D9;--ag-wb-remote-sub:color-mix(in srgb,#7C3AED 78%,var(--muted-foreground,#64748B));--ag-wb-remote-bg:rgba(124,58,237,.10);--ag-wb-remote-bd:rgba(124,58,237,.24);}',
    'html[data-ag-wb-remote-tone="amber"]{--ag-wb-remote-fg:#FBBF24;--ag-wb-remote-txt:#FDE68A;--ag-wb-remote-sub:color-mix(in srgb,#FBBF24 78%,var(--muted-foreground,#8E8D88));--ag-wb-remote-bg:rgba(251,191,36,.13);--ag-wb-remote-bd:rgba(251,191,36,.28);}',
    'html[data-ag-cs-theme="light"][data-ag-wb-remote-tone="amber"]{--ag-wb-remote-fg:#D97706;--ag-wb-remote-txt:#B45309;--ag-wb-remote-sub:color-mix(in srgb,#D97706 80%,var(--muted-foreground,#64748B));--ag-wb-remote-bg:rgba(217,119,6,.10);--ag-wb-remote-bd:rgba(217,119,6,.24);}',
    'html[data-ag-wb-remote-tone="emerald"]{--ag-wb-remote-fg:#34D399;--ag-wb-remote-txt:#6EE7B7;--ag-wb-remote-sub:color-mix(in srgb,#34D399 78%,var(--muted-foreground,#8E8D88));--ag-wb-remote-bg:rgba(52,211,153,.13);--ag-wb-remote-bd:rgba(52,211,153,.28);}',
    'html[data-ag-cs-theme="light"][data-ag-wb-remote-tone="emerald"]{--ag-wb-remote-fg:#059669;--ag-wb-remote-txt:#047857;--ag-wb-remote-sub:color-mix(in srgb,#059669 80%,var(--muted-foreground,#64748B));--ag-wb-remote-bg:rgba(5,150,105,.10);--ag-wb-remote-bd:rgba(5,150,105,.24);}',
    'html[data-ag-wb-remote-tone="muted"]{--ag-wb-remote-fg:var(--muted-foreground,#8E8D88);--ag-wb-remote-txt:var(--secondary-foreground,#B8B7B2);--ag-wb-remote-sub:var(--muted-foreground,#8E8D88);--ag-wb-remote-bg:rgba(148,163,184,.10);--ag-wb-remote-bd:rgba(148,163,184,.20);}',
    '[data-testid="conversation-list-sidebar"] button[data-testid="project-header"][data-project-icon="remote_control"] [data-testid="project-header-icon"] svg,[data-testid="conversation-list-sidebar"] button[data-testid="project-header"][data-location-id^="rc~"] [data-testid="project-header-icon"] svg{color:var(--ag-wb-remote-fg,#38BDF8) !important;opacity:.9;}',
    '[data-testid="conversation-list-sidebar"] button[data-testid="project-header"][data-project-icon="remote_control"] [data-testid="project-header-machine"],[data-testid="conversation-list-sidebar"] button[data-testid="project-header"][data-location-id^="rc~"] [data-testid="project-header-machine"]{color:var(--ag-wb-remote-sub,#38BDF8) !important;font-size:11.5px;}',
    '[data-testid="conversation-list-sidebar"] [data-testid="conversation-row-sidebar"][data-cascade-id^="rc~"][data-subtext] > div:nth-child(2) > div > span{color:var(--ag-wb-remote-sub,#38BDF8) !important;}',
    '[data-testid="conversation-list-sidebar"] button[data-testid="project-header"]:not([data-project-icon="remote_control"]):not([data-location-id^="rc~"]) [data-testid="project-header-machine"]{font-size:11.5px;opacity:.56;}',
    '[data-testid="conversation-list-sidebar"] button[data-testid="project-header"] [data-testid="project-header-offline"]{color:#F59E0B !important;font-size:11px;}',
    'html[data-ag-cs-theme="light"] [data-testid="conversation-list-sidebar"] button[data-testid="project-header"] [data-testid="project-header-offline"]{color:#D97706 !important;}',
    'html[data-ag-wb-single-device="1"] [data-testid="conversation-list-sidebar"] button[data-testid="project-header"] [data-testid="project-header-machine"]{display:none !important;}',
    'html[data-ag-wb-single-device="1"] [data-testid="conversation-list-sidebar"] [data-testid="conversation-row-sidebar"][data-pinned="true"][data-ag-wb-mach-sub="1"] > div:nth-child(2) > div > span{display:none !important;}',
    'html[data-ag-wb-single-device="1"] .ag-wb-chat-row-mach{display:none !important;}',
    '[data-ag-wb-pin-hide="1"]{display:none !important;}',
    '[data-ag-wb-pin-shifted="1"] > div:not([data-ag-wb-pin-hdr="1"]):not([data-ag-wb-pin-row="1"]):not([data-ag-wb-pin-hide="1"]):not([style*="sticky"]){margin-top:var(--ag-wb-pin-shift,0px) !important;}',
    '[data-ag-wb-pin-hdr="1"][data-ag-wb-pin-empty="1"]{height:0 !important;min-height:0 !important;overflow:visible !important;padding:0 !important;margin:0 !important;background:transparent !important;pointer-events:none !important;z-index:25 !important;}',
    '[data-ag-wb-pin-hdr="1"][data-ag-wb-pin-empty="1"]:not(#_),[data-ag-wb-pin-hdr="1"][data-ag-wb-pin-empty="1"] div:not(#_){background:transparent !important;background-color:transparent !important;}',
    '[data-ag-wb-pin-hdr="1"][data-ag-wb-pin-empty="1"] [data-testid="pinned-section-header"]{padding-top:0 !important;padding-bottom:0 !important;pointer-events:none !important;}',
    '[data-ag-wb-pin-hdr="1"][data-ag-wb-pin-empty="1"] [data-testid="pinned-section-header"] button:not([data-testid="customize-sidebar-button"]){visibility:hidden !important;pointer-events:none !important;}',
    '[data-ag-wb-pin-hdr="1"][data-ag-wb-pin-empty="1"] [data-testid="pinned-section-header"] > h2,[data-ag-wb-pin-hdr="1"][data-ag-wb-pin-empty="1"] [data-testid="pinned-section-header"] > div:first-child{visibility:hidden !important;pointer-events:none !important;}',
    '[data-ag-wb-pin-hdr="1"][data-ag-wb-pin-empty="1"] button[data-testid="customize-sidebar-button"]{visibility:visible !important;pointer-events:auto !important;}',
    '[data-ag-wb-pin-hdr="1"][data-ag-wb-pin-empty="1"] ~ [data-sidebar-section-drop-id="main-section-header"] [data-testid="sidebar-add-project-button"]{margin-right:24px !important;}',
    '.ag-wb-dev-wrap{margin-top:6px;}',
    '.ag-wb-dev-wrap[hidden]{display:none !important;}',
    '.ag-wb-dev-select{box-sizing:border-box;width:100%;height:30px;padding:0 8px 0 5px;border-radius:9px;border:1px solid rgba(255,255,255,.072);background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.018));box-shadow:0 1px 2px rgba(0,0,0,.20),inset 0 1px 0 rgba(255,255,255,.045);color:color-mix(in srgb,var(--ag-wc-fg,var(--foreground,#ECECEA)) 90%,transparent);font-size:12.5px;font-weight:450;letter-spacing:.01em;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;user-select:none;transition:border-color 150ms ease,background 150ms ease,box-shadow 150ms ease,color 150ms ease;}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-select{border-color:rgba(15,23,42,.085);background:linear-gradient(180deg,rgba(255,255,255,.88),rgba(255,255,255,.64));box-shadow:0 1px 2px rgba(15,23,42,.05),inset 0 1px 0 rgba(255,255,255,.92);color:#0F172A;}',
    '.ag-wb-dev-select:hover,.ag-wb-dev-select[data-open="1"]{background:linear-gradient(180deg,rgba(255,255,255,.074),rgba(255,255,255,.036));border-color:rgba(255,255,255,.13);color:var(--ag-wc-fg,var(--foreground,#ECECEA));}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-select:hover,html[data-ag-cs-theme="light"] .ag-wb-dev-select[data-open="1"]{background:#FFFFFF;border-color:rgba(15,23,42,.15);color:#0F172A;}',
    '.ag-wb-dev-select[data-remote="1"]{border-color:color-mix(in srgb,var(--ag-wb-remote-fg,#38BDF8) 28%,rgba(255,255,255,.08));background:linear-gradient(180deg,color-mix(in srgb,var(--ag-wb-remote-fg,#38BDF8) 10%,rgba(255,255,255,.03)),color-mix(in srgb,var(--ag-wb-remote-fg,#38BDF8) 4%,transparent));}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-select[data-remote="1"]{border-color:color-mix(in srgb,var(--ag-wb-remote-fg,#0284C7) 26%,rgba(15,23,42,.08));background:linear-gradient(180deg,color-mix(in srgb,var(--ag-wb-remote-fg,#0284C7) 9%,#FFFFFF),color-mix(in srgb,var(--ag-wb-remote-fg,#0284C7) 4%,#FFFFFF));}',
    '.ag-wb-dev-sel-l{display:inline-flex;align-items:center;gap:7px;min-width:0;flex:1 1 auto;}',
    '.ag-wb-dev-ico{width:20px;height:20px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;background:rgba(96,165,250,.13);color:#7CB4FF;transition:background-color 140ms ease,color 140ms ease;}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-ico{background:rgba(37,99,235,.10);color:#2563EB;}',
    '.ag-wb-dev-select[data-scope="all"] .ag-wb-dev-ico,.ag-wb-dev-select[data-scope="multi"] .ag-wb-dev-ico{background:rgba(255,255,255,.065);color:color-mix(in srgb,var(--ag-wc-fg,var(--foreground,#ECECEA)) 82%,transparent);}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-select[data-scope="all"] .ag-wb-dev-ico,html[data-ag-cs-theme="light"] .ag-wb-dev-select[data-scope="multi"] .ag-wb-dev-ico{background:rgba(15,23,42,.06);color:#334155;}',
    '.ag-wb-dev-select[data-remote="1"] .ag-wb-dev-ico{background:var(--ag-wb-remote-bg,rgba(56,189,248,.14));color:var(--ag-wb-remote-fg,#38BDF8);}',
    '.ag-wb-dev-sel-txt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.2;font-weight:500;}',
    '.ag-wb-dev-select[data-remote="1"] .ag-wb-dev-sel-txt{color:var(--ag-wb-remote-txt,#7DD3FC);}',
    '.ag-wb-dev-sel-r{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;color:var(--ag-wc-muted,var(--muted-foreground,#9B9A94));}',
    '.ag-wb-dev-badge{font-size:10.5px;font-weight:500;font-variant-numeric:tabular-nums;line-height:1;padding:2.5px 6px;border-radius:999px;background:rgba(255,255,255,.055);color:color-mix(in srgb,var(--ag-wc-fg,var(--foreground,#ECECEA)) 56%,transparent);letter-spacing:.02em;}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-badge{background:rgba(15,23,42,.055);color:#64748B;}',
    '.ag-wb-dev-select[data-remote="1"] .ag-wb-dev-badge{background:var(--ag-wb-remote-bg,rgba(56,189,248,.13));color:var(--ag-wb-remote-txt,#7DD3FC);}',
    '.ag-wb-dev-chev{display:inline-flex;align-items:center;justify-content:center;opacity:.68;transition:transform 180ms cubic-bezier(.22,1,.36,1),opacity 140ms ease;}',
    '.ag-wb-dev-select:hover .ag-wb-dev-chev{opacity:.9;}',
    '.ag-wb-dev-select[data-open="1"] .ag-wb-dev-chev{transform:rotate(180deg);opacity:1;}',
    '.ag-wb-dev-select.ag-cs-pd-dev-select{width:auto;min-width:176px;max-width:256px;height:28px;border-radius:8px;padding:0 8px 0 4px;font-size:12px;}',
    '.ag-cs-pd-dev-select .ag-wb-dev-ico{width:19px;height:19px;border-radius:5.5px;}',
    '@keyframes agWbDevPopIn{from{opacity:0;transform:translateY(-4px) scale(.988);}to{opacity:1;transform:translateY(0) scale(1);}}',
    '.ag-wb-dev-pop{position:fixed;z-index:2147483005;display:flex;flex-direction:column;color:var(--foreground,#ECECEA);box-sizing:border-box !important;min-width:196px;max-width:calc(100vw - 16px) !important;padding:5px !important;border-radius:11px !important;border:1px solid rgba(255,255,255,.105) !important;background:linear-gradient(180deg,rgba(38,38,36,.96),rgba(30,30,28,.97)) !important;backdrop-filter:blur(20px) saturate(145%);-webkit-backdrop-filter:blur(20px) saturate(145%);box-shadow:0 16px 36px rgba(0,0,0,.48),0 3px 10px rgba(0,0,0,.26),inset 0 1px 0 rgba(255,255,255,.075) !important;gap:2px !important;animation:agWbDevPopIn 135ms cubic-bezier(.22,1,.36,1);}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-pop{color:#0F172A;border-color:rgba(15,23,42,.11) !important;background:linear-gradient(180deg,rgba(255,255,255,.98),rgba(247,246,242,.97)) !important;box-shadow:0 14px 32px rgba(15,23,42,.14),0 2px 6px rgba(15,23,42,.06),inset 0 1px 0 #FFFFFF !important;}',
    'html[data-ag-cs-motion="off"] .ag-wb-dev-pop{animation:none !important;}',
    '.ag-wb-dev-pop-sep{height:1px;margin:3px 5px !important;background:rgba(255,255,255,.07) !important;}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-pop-sep{background:rgba(15,23,42,.075) !important;}',
    '.ag-wb-dev-opt-ico{width:22px;height:22px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;background:rgba(255,255,255,.045);color:color-mix(in srgb,var(--foreground,#ECECEA) 64%,transparent);transition:background-color 130ms ease,color 130ms ease;}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-opt-ico{background:rgba(15,23,42,.045);color:#475569;}',
    '.ag-wb-chat-dev-opt[data-active="1"]:not([data-remote="1"]):not([data-device-id="all"]) .ag-wb-dev-opt-ico{background:rgba(96,165,250,.15);color:#7CB4FF;}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-dev-opt[data-active="1"]:not([data-remote="1"]):not([data-device-id="all"]) .ag-wb-dev-opt-ico{background:rgba(37,99,235,.12);color:#2563EB;}',
    '.ag-wb-chat-dev-opt[data-device-id="all"][data-active="1"] .ag-wb-dev-opt-ico{background:rgba(255,255,255,.09);color:var(--foreground,#ECECEA);}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-dev-opt[data-device-id="all"][data-active="1"] .ag-wb-dev-opt-ico{background:rgba(15,23,42,.08);color:#0F172A;}',
    '.ag-wb-chat-dev-opt[data-remote="1"] .ag-wb-dev-opt-ico{background:color-mix(in srgb,var(--ag-wb-remote-fg,#38BDF8) 10%,transparent);color:var(--ag-wb-remote-fg,#38BDF8);}',
    '.ag-wb-chat-dev-opt[data-remote="1"][data-active="1"] .ag-wb-dev-opt-ico{background:var(--ag-wb-remote-bg,rgba(56,189,248,.16));color:var(--ag-wb-remote-fg,#38BDF8);}',
    '.ag-wb-chat-dev-opt-r{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;}',
    '.ag-wb-dev-opt-cnt{font-size:10.5px;font-variant-numeric:tabular-nums;color:var(--muted-foreground,#8E8D88);opacity:.8;}',
    '.ag-wb-dev-chk{width:16px;height:16px;border-radius:5px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.02);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;color:transparent;transition:background-color 130ms ease,border-color 130ms ease,color 130ms ease;}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-chk{border-color:rgba(15,23,42,.15);background:rgba(15,23,42,.02);}',
    '.ag-wb-dev-chk[data-checked="1"]{background:color-mix(in srgb,var(--ag-wc-accent,#5B9DF9) 22%,transparent);border-color:color-mix(in srgb,var(--ag-wc-accent,#5B9DF9) 54%,transparent);color:#8ABCFB;box-shadow:inset 0 1px 0 rgba(255,255,255,.12);}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-chk[data-checked="1"]{background:rgba(37,99,235,.12);border-color:rgba(37,99,235,.42);color:#2563EB;box-shadow:none;}',
    '.ag-wb-chat-dev-opt[data-remote="1"] .ag-wb-dev-chk[data-checked="1"]{background:var(--ag-wb-remote-bg,rgba(56,189,248,.16));border-color:var(--ag-wb-remote-bd,rgba(56,189,248,.38));color:var(--ag-wb-remote-fg,#38BDF8);}',
    '.ag-wb-dev-only{display:none;padding:1.5px 6px;border-radius:5px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:var(--muted-foreground,#8E8D88);font-size:10.5px;font-weight:450;line-height:1.25;cursor:pointer;flex-shrink:0;transition:background-color 120ms ease,color 120ms ease,border-color 120ms ease;}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-only{border-color:rgba(15,23,42,.12);background:rgba(15,23,42,.03);color:#64748B;}',
    '.ag-wb-chat-dev-opt:hover .ag-wb-dev-only{display:inline-block;}',
    '.ag-wb-dev-only:hover{color:var(--foreground,#ECECEA);background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.24);}',
    'html[data-ag-cs-theme="light"] .ag-wb-dev-only:hover{color:#0F172A;background:rgba(15,23,42,.07);border-color:rgba(15,23,42,.22);}',
    '.ag-wb-chat-row-mach{max-width:86px;padding:1px 5px;border-radius:4px;background:var(--ag-wb-remote-bg,rgba(56,189,248,.11));color:var(--ag-wb-remote-txt,#7DD3FC);font-size:10px;font-weight:500;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex-shrink:0;}',
    '.ag-wb-chat-dev-sec-lbl{padding:3px 9px 2px;font-size:11px;font-weight:500;color:var(--muted-foreground,#8E8D88);user-select:none;}',
    '.ag-wb-chat-dev-opt{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:32px;height:32px;padding:0 7px 0 5px;border:0;border-radius:8px;background:transparent;color:color-mix(in srgb,var(--foreground,#ECECEA) 74%,transparent);font-size:12.5px;cursor:pointer;text-align:left;transition:background-color 120ms ease,color 120ms ease;}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-dev-opt{color:#334155;}',
    '.ag-wb-chat-dev-opt:hover{background:rgba(255,255,255,.065);color:var(--foreground,#ECECEA);}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-dev-opt:hover{background:rgba(15,23,42,.05);color:#0F172A;}',
    '.ag-wb-chat-dev-opt[data-active="1"]{background:rgba(255,255,255,.04);color:var(--foreground,#ECECEA);font-weight:500;}',
    '.ag-wb-chat-dev-opt[data-active="1"]:hover{background:rgba(255,255,255,.075);}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-dev-opt[data-active="1"]{background:rgba(15,23,42,.04);color:#0F172A;}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-dev-opt[data-active="1"]:hover{background:rgba(15,23,42,.07);}',
    '.ag-wb-chat-dev-opt[data-remote="1"][data-active="1"]{color:var(--ag-wb-remote-txt,#7DD3FC);}',
    '.ag-wb-chat-dev-opt-left{display:inline-flex;align-items:center;gap:8px;min-width:0;overflow:hidden;flex:1 1 auto;}',
    '.ag-wb-chat-dev-opt-left > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.ag-wb-work-menu-val{display:inline-flex;align-items:center;gap:4px;max-width:128px;font-size:12px;color:var(--muted-foreground,#8E8D88);}',
    '.ag-wb-work-menu-val > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.ag-wb-work-menu-item[data-remote-active="1"] .ag-wb-work-menu-val{color:var(--ag-wb-remote-fg,#38BDF8);}',
    '.ag-wb-work-env-sub{min-width:184px;max-width:248px;}',
    '.ag-cs-pd-path{font-size:11.5px;color:var(--muted-foreground,#8E8D88);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.ag-cs-pd-card-acts{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;}',
    '.ag-cs-pd-act-btn{height:25px;padding:0 9px;border-radius:7px;border:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 11%,transparent);background:color-mix(in srgb,var(--foreground,#ECECEA) 5%,transparent);color:var(--secondary-foreground,#B8B7B2);font-size:11.5px;font-weight:500;cursor:pointer;white-space:nowrap;transition:background-color .14s ease,color .14s ease,border-color .14s ease;}',
    '.ag-cs-pd-act-btn:hover{background:color-mix(in srgb,var(--primary,#669DF6) 15%,transparent);border-color:color-mix(in srgb,var(--primary,#669DF6) 38%,transparent);color:var(--foreground,#ECECEA);}',
    'html[data-ag-cs-theme="light"] .ag-cs-pd-act-btn{background:rgba(15,23,42,.04);border-color:rgba(15,23,42,.12);color:#334155;}',
    '.ag-cs-pd-addbar{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 10%,transparent);background:color-mix(in srgb,var(--card,#2A2A28) 84%,var(--background,#212120));}',
    '.ag-cs-pd-inp{height:30px;padding:0 10px;border-radius:7px;border:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 11%,transparent);background:color-mix(in srgb,var(--background,#212120) 70%,transparent);color:var(--foreground,#ECECEA);font-size:12.5px;flex:1 1 auto;min-width:0;outline:none;}',
    '.ag-cs-pd-editor-card{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:12px;border:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 9%,transparent);background:color-mix(in srgb,var(--card,#2A2A28) 90%,var(--background,#212120));}',
    '.ag-cs-pd-editor-ta{width:100%;min-height:360px;padding:10px 12px;border-radius:8px;border:1px solid color-mix(in srgb,var(--foreground,#ECECEA) 10%,transparent);background:color-mix(in srgb,var(--background,#212120) 72%,transparent);color:var(--foreground,#ECECEA);font-family:var(--font-mono,monospace);font-size:12.5px;line-height:1.6;resize:vertical;outline:none;box-sizing:border-box;}',
    `#${CUST_BAR_ID}{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;margin:0 0 10px;border-radius:10px;border:1px solid var(--ag-cs-border-1,rgba(148,163,184,.22));background:var(--ag-cs-tonal-1,rgba(148,163,184,.06));}`,
    '.ag-cs-cust-tabs{display:inline-flex;gap:4px;}',
  ].join('\n');

  const ORDER_STORAGE_KEY = 'ag-prism:wb-project-order.v1';
  const PROJ_DRAG_THRESHOLD_PX = 5;
  const PROJ_EDGE_ZONE_PX = 40;
  const SKIP_SIDEBAR_DROP_IDS = new Set(['main-section-header', 'standalone', 'pinned']);
  const FORBIDDEN_ORDER_IDS = new Set(['__proto__', 'constructor', 'prototype']);

  let activeCfg = null;
  let destroyed = false;
  let mo = null, busUnsub = null;
  let syncTimer = null;
  let resizeRaf = 0;
  let isMutating = false;
  let listenersBound = false;
  let draggingMention = null;
  let cachedReduxStore = null;
  let cachedStorageService = null;
  let projDrag = null;
  let projGhostEl = null;
  let projDropLineEl = null;
  let projDropCardEl = null;
  let projScrollRaf = 0;
  let projScrollEl = null;
  let projScrollSpeed = 0;
  let suppressClickUntil = 0;
  let activeProjectsDrawerRefresh = null;
  let activeProjectsDrawerReorder = null;
  let drawerStorageUnsub = null;
  let drawerDevPopCleanup = null;
  let rpcSeq = 0;
  const pending = new Map();
  const knownLocationLabels = new Map();

  const isOn = (cfg, key, def = true) => !cfg || cfg[key] === undefined ? def : (cfg[key] !== 'off' && cfg[key] !== false);
  const getDoc = () => (typeof document !== 'undefined' ? document : null);
  const mk = (doc, tag, cls, txt) => {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (txt !== undefined && txt !== null) el.textContent = String(txt);
    return el;
  };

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
      if (typeof fn !== 'function') { resolve({ ok: false, error: 'no_bridge' }); return; }
      const id = `wb_${Date.now()}_${++rpcSeq}`;
      const timer = setTimeout(() => { pending.delete(id); resolve({ ok: false, error: 'timeout' }); }, 6000);
      pending.set(id, (res) => { clearTimeout(timer); resolve(res); });
      try { fn(JSON.stringify({ id, action, params: params || {} })); }
      catch { clearTimeout(timer); pending.delete(id); resolve({ ok: false, error: 'send_failed' }); }
    });
  }

  function insertTextIntoComposer(doc, text) {
    const editor = doc.querySelector(`${COMPOSER_SEL} [contenteditable="true"], ${COMPOSER_SEL} textarea`);
    if (!editor) return false;
    editor.focus();
    try {
      if (editor.tagName === 'TEXTAREA') {
        editor.value = `${editor.value}${text}`;
        editor.dispatchEvent(new Event('input', { bubbles: true }));
      } else if (typeof doc.execCommand === 'function') {
        doc.execCommand('insertText', false, text);
      }
      return true;
    } catch {
      return false;
    }
  }

  // 1. Inline Undo & Re-Edit + auto-close Projects full-pane view when navigating elsewhere in sidebar
  function onDocumentClick(ev) {
    if (destroyed) return;
    if (suppressClickUntil > 0) {
      const now = Date.now();
      if (now < suppressClickUntil) {
        suppressClickUntil = 0;
        ev.preventDefault?.();
        ev.stopPropagation?.();
        return;
      }
      suppressClickUntil = 0;
    }
    const doc = getDoc();
    const projView = doc && doc.getElementById(PROJ_DRAWER_ID);
    if (projView && ev.target && ev.target.closest) {
      const inNav = ev.target.closest('[role="navigation"], .bg-sidebar');
      if (inNav && !ev.target.closest(`#${PROJ_NAV_ID}, #ag-prism-wb-sidebar-footer, #ag-prism-wb-quota-popover`)) {
        const navAction = ev.target.closest('button, a, [role="tab"], [data-testid="conversation-row-sidebar"]');
        if (navAction) closeProjectsView(doc);
      }
    }
    if (!isOn(activeCfg, 'wbInlineUndo', true)) return;
    const target = ev.target && ev.target.closest ? ev.target.closest('button[aria-label*="Undo" i], button[title*="Undo" i], button[data-testid*="undo"]') : null;
    if (!target) return;
    const bubble = target.closest('[data-testid="user-message"], .agy-user-bubble');
    if (!bubble || bubble.querySelector('.ag-cs-inline-edit-box')) return;
    const textNode = bubble.querySelector('[data-testid="user-message-content"]') || bubble;
    const origText = (textNode.textContent || '').trim();
    if (!origText) return;
    ev.preventDefault();
    ev.stopPropagation();

    if (!doc) return;
    const box = mk(doc, 'div', 'ag-cs-inline-edit-box');
    box.setAttribute('data-ag-prism-owned', '1');
    const ta = mk(doc, 'textarea', 'ag-cs-inline-edit-ta no-focus-ring');
    ta.value = origText;
    ta.rows = Math.min(6, Math.max(2, origText.split('\n').length));
    const acts = mk(doc, 'div', 'ag-cs-inline-edit-acts');
    const isZh = /^zh/i.test(String(doc.documentElement?.getAttribute('data-ag-cs-lang') || navigator.language || 'zh'));
    acts.appendChild(mk(doc, 'span', 'ag-cs-inline-edit-hint', isZh ? 'Esc \u53d6\u6d88 \u00b7 Ctrl+Enter \u586b\u5165' : 'Esc cancel \u00b7 Ctrl+Enter apply'));
    const cancelBtn = mk(doc, 'button', 'ag-cs-wb-btn', isZh ? '\u53d6\u6d88' : 'Cancel');
    cancelBtn.type = 'button';
    cancelBtn.addEventListener('click', () => box.remove());
    const sendBtn = mk(doc, 'button', 'ag-cs-wb-btn', isZh ? '\u586b\u5165\u8f93\u5165\u6846' : 'Copy to Composer');
    sendBtn.type = 'button';
    sendBtn.setAttribute('data-primary', '1');
    const submitEdit = () => {
      insertTextIntoComposer(doc, ta.value.trim());
      box.remove();
    };
    sendBtn.addEventListener('click', submitEdit);
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); box.remove(); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submitEdit(); }
    });
    acts.appendChild(cancelBtn);
    acts.appendChild(sendBtn);
    box.appendChild(ta);
    box.appendChild(acts);
    bubble.appendChild(box);
    ta.focus();
  }

  // 2. Sidebar Drag-to-@Mention
  function onDragStart(ev) {
    if (destroyed || !isOn(activeCfg, 'wbDragMention', true) || ev.altKey) return;
    const row = ev.target && ev.target.closest ? ev.target.closest('[data-testid="conversation-row-sidebar"], aside a[href^="/c/"]') : null;
    if (!row) return;
    const title = (row.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);
    if (!title) return;
    draggingMention = `@${title} `;
    try { ev.dataTransfer?.setData('text/plain', draggingMention); } catch {}
  }

  function onDragOver(ev) {
    if (!draggingMention) return;
    const box = ev.target && ev.target.closest ? ev.target.closest(COMPOSER_SEL) : null;
    if (!box) return;
    ev.preventDefault();
    box.classList.add('ag-cs-drop-highlight');
  }

  function onDragLeave(ev) {
    const box = ev.target && ev.target.closest ? ev.target.closest(COMPOSER_SEL) : null;
    if (box) box.classList.remove('ag-cs-drop-highlight');
  }

  function onDrop(ev) {
    if (!draggingMention) return;
    const doc = getDoc();
    const box = ev.target && ev.target.closest ? ev.target.closest(COMPOSER_SEL) : null;
    if (box) box.classList.remove('ag-cs-drop-highlight');
    const text = draggingMention;
    draggingMention = null;
    if (box && doc) {
      ev.preventDefault();
      ev.stopPropagation();
      insertTextIntoComposer(doc, text);
    }
  }

  // 3. Projects Workspace Drawer (auto-discovers all live native Antigravity workspace projects + custom folders)
  function decodeProjectUri(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    let s = raw.trim();
    if (s.startsWith('file:///')) {
      s = decodeURIComponent(s.slice(7));
      if (/^\/[A-Za-z]:\//.test(s)) s = s.slice(1);
    }
    return s;
  }

  const VIRTUAL_PROJECT_IDS = new Set(['outside-of-project', 'default-cli-project']);

  function isRealWorkspaceProject(rp, dir) {
    if (!rp || typeof rp !== 'object') return false;
    const id = String(rp.id || '').trim();
    if (VIRTUAL_PROJECT_IDS.has(id)) return false;
    if (!dir || typeof dir !== 'string' || !dir.trim()) return false;
    return true;
  }

  function enterProjectInSidebar(doc, proj) {
    closeProjectsView(doc);
    if (!proj) return;
    if (!proj.isNative || !proj.id) {
      if (proj.dir) void callRpc('overview-open-dir', { dir: proj.dir });
      return;
    }
    try {
      const wbChat = (typeof window !== 'undefined' && window.__agPrismWbChat) || G.__agPrismWbChat;
      if (wbChat && typeof wbChat.setMode === 'function' && wbChat.getStatus?.()?.mode === 'chat') {
        wbChat.setMode('code');
      }
    } catch {}
    const focusSidebarProject = () => {
      try {
        const list = doc.querySelector('[data-testid="conversation-list-sidebar"]');
        if (!list) return false;
        const pid = String(proj.id || '').trim();
        const dropMatch = pid
          ? Array.from(list.querySelectorAll('[data-sidebar-section-drop-id]')).find(
              (el) => el.getAttribute('data-sidebar-section-drop-id') === pid
            )
          : null;
        const projHref = `/?project=${pid}`;
        const link =
          list.querySelector(`a[href="${projHref}"]`) ||
          Array.from(list.querySelectorAll('a[href]')).find(
            (a) => decodeURIComponent(String(a.getAttribute('href') || '')) === projHref
          );
        let container = dropMatch
          ? (dropMatch.querySelector('[data-testid="project-header-container"]') || dropMatch)
          : link
            ? (link.closest('[data-testid="project-header-container"]') || link.parentElement)
            : null;
        if (!container) {
          const wantName = String(proj.name || '').trim();
          const wantRemote = Boolean(proj.isRemote);
          container = Array.from(list.querySelectorAll('[data-testid="project-header-container"]')).find((el) => {
            const btn = el.querySelector('button[data-testid="project-header"]');
            const lbl = btn?.getAttribute('data-project-label') || el.querySelector('[data-testid="project-header-name"]')?.textContent || el.textContent || '';
            if (lbl.trim() !== wantName) return false;
            const locId = String(btn?.getAttribute('data-location-id') || '');
            const rowRemote = locId.startsWith('rc~') || btn?.getAttribute('data-project-icon') === 'remote_control';
            return rowRemote === wantRemote;
          });
        }
        if (container) {
          const toggleBtn = container.querySelector('button[data-testid="project-header"]');
          if (toggleBtn && toggleBtn.getAttribute('aria-expanded') === 'false') {
            toggleBtn.click();
          }
          if (typeof container.scrollIntoView === 'function') {
            container.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
          if (!link && toggleBtn) return true;
        }
        if (link && typeof link.click === 'function') {
          link.click();
          return true;
        }
      } catch {}
      return false;
    };
    if (!focusSidebarProject()) {
      setTimeout(() => { focusSidebarProject(); }, 80);
    }
  }

  function sanitizeOrderIds(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    const seen = new Set();
    for (const item of raw) {
      if (out.length >= 500) break;
      const id = typeof item === 'string' ? item.trim().slice(0, 128) : '';
      if (!id || FORBIDDEN_ORDER_IDS.has(id) || seen.has(id)) continue;
      seen.add(id);
      out.push(id);
    }
    return out;
  }

  function computeReorderedProjectIds(currentIds, srcId, dstId, before) {
    const clean = sanitizeOrderIds(currentIds);
    const sid = typeof srcId === 'string' ? srcId.trim() : '';
    const did = typeof dstId === 'string' ? dstId.trim() : '';
    if (!sid || !did || sid === did) return { changed: false, order: clean };
    const withoutSrc = clean.filter((id) => id !== sid);
    const dstIdx = withoutSrc.indexOf(did);
    if (dstIdx < 0) return { changed: false, order: clean };
    withoutSrc.splice(before ? dstIdx : dstIdx + 1, 0, sid);
    const changed = withoutSrc.length !== clean.length || withoutSrc.some((id, i) => id !== clean[i]);
    return { changed, order: withoutSrc };
  }

  function ensureHostRefs(doc) {
    const shared = (G.__agPrismWbHostRefs = G.__agPrismWbHostRefs || {});
    if (!cachedReduxStore && shared.store) cachedReduxStore = shared.store;
    if (!cachedStorageService && shared.storageService) cachedStorageService = shared.storageService;
    if (cachedReduxStore && cachedStorageService) {
      return { store: cachedReduxStore, storageService: cachedStorageService };
    }
    try {
      const rootEl = doc && (doc.getElementById?.('root') || doc.body?.firstElementChild);
      const fk = rootEl && Object.keys(rootEl).find((k) => k.startsWith('__reactContainer') || k.startsWith('__reactFiber'));
      const start = fk ? (rootEl[fk]?.current || rootEl[fk]?.stateNode?.current || rootEl[fk]) : null;
      if (start) {
        const visited = new Set();
        const queue = [start];
        for (let i = 0; i < queue.length && i < 6000 && (!cachedReduxStore || !cachedStorageService); i++) {
          const node = queue[i];
          if (!node || typeof node !== 'object' || visited.has(node)) continue;
          visited.add(node);
          const p = node.memoizedProps;
          if (!cachedReduxStore) {
            if (p?.store && typeof p.store.getState === 'function') cachedReduxStore = p.store;
            else if (p?.value?.store && typeof p.value.store.getState === 'function') cachedReduxStore = p.value.store;
          }
          if (!cachedStorageService) {
            const stSvc = p?.core?.storageService || p?.value?.core?.storageService;
            if (stSvc && typeof stSvc.get === 'function' && typeof stSvc.store === 'function') {
              cachedStorageService = stSvc;
            }
          }
          if (node.child) queue.push(node.child);
          if (node.sibling) queue.push(node.sibling);
        }
      }
      if (cachedReduxStore) shared.store = cachedReduxStore;
      if (cachedStorageService) shared.storageService = cachedStorageService;
    } catch {}
    return { store: cachedReduxStore, storageService: cachedStorageService };
  }

  function readHostFolderSortMode(doc) {
    const { storageService } = ensureHostRefs(doc);
    try {
      const raw = storageService?.get?.('projectsFolderSortBy');
      if (raw === 'last_updated' || raw === 'last_prompt' || raw === 'custom') return raw;
    } catch {}
    return 'custom';
  }

  function readHostGroupBy(doc) {
    const { storageService } = ensureHostRefs(doc);
    try {
      const raw = storageService?.get?.('projectsGroupBy');
      if (typeof raw === 'string' && raw.trim()) return raw.trim();
    } catch {}
    return 'project';
  }

  function setHostFolderSortMode(doc, nextMode, currentIds) {
    const mode = nextMode === 'last_updated' || nextMode === 'last_prompt' ? nextMode : 'custom';
    const { storageService } = ensureHostRefs(doc);
    if (!storageService || typeof storageService.store !== 'function') return mode;
    try {
      const prevMode = readHostFolderSortMode(doc);
      if (mode === 'custom' && prevMode !== 'custom') {
        const existingOrder = readHostStorageProjectOrder(doc);
        if (!existingOrder.length && Array.isArray(currentIds) && currentIds.length) {
          const nativeIds = sanitizeOrderIds(currentIds).filter((id) => !id.startsWith('dir:'));
          if (nativeIds.length) storageService.store('projectsOrder', JSON.stringify(nativeIds));
        }
      }
      storageService.store('projectsFolderSortBy', mode);
    } catch {}
    return mode;
  }

  function readHostStorageProjectOrder(doc) {
    const { storageService } = ensureHostRefs(doc);
    if (!storageService) return [];
    try {
      const raw = storageService.get('projectsOrder');
      if (Array.isArray(raw)) return sanitizeOrderIds(raw);
      if (typeof raw === 'string' && raw.trim()) return sanitizeOrderIds(JSON.parse(raw));
    } catch {}
    return [];
  }

  function readVirtualizerHeaderIds(doc) {
    const out = [];
    const seen = new Set();
    try {
      const listEl = doc?.querySelector?.('[data-testid="conversation-list-sidebar"]');
      if (listEl) {
        const fk = Object.keys(listEl).find((k) => k.startsWith('__reactFiber'));
        for (let d = 0, f = fk ? listEl[fk] : null; d < 14 && f; d++, f = f.return) {
          const items = f.memoizedProps?.items;
          if (Array.isArray(items)) {
            for (let i = 0; i < items.length; i++) {
              const it = items[i];
              if (it?.type === 'header' && typeof it.id === 'string' && it.id.startsWith('header-')) {
                const id = it.id.slice(7).trim();
                if (id && !SKIP_SIDEBAR_DROP_IDS.has(id) && !FORBIDDEN_ORDER_IDS.has(id) && !seen.has(id)) {
                  seen.add(id);
                  out.push(id);
                }
              }
            }
            break;
          }
        }
      }
    } catch {}
    return out;
  }

  function readDomDropRowIds(doc) {
    const out = [];
    const seen = new Set();
    try {
      const listEl = doc?.querySelector?.('[data-testid="conversation-list-sidebar"]');
      listEl?.querySelectorAll?.('[data-sidebar-section-drop-id]')?.forEach?.((row) => {
        if (row.closest?.('.ag-prism-partitions-root')) return;
        const id = String(row.getAttribute?.('data-sidebar-section-drop-id') || '').trim();
        if (id && !SKIP_SIDEBAR_DROP_IDS.has(id) && !FORBIDDEN_ORDER_IDS.has(id) && !seen.has(id)) {
          seen.add(id);
          out.push(id);
        }
      });
    } catch {}
    return out;
  }

  function readLiveSidebarProjectIds(doc) {
    const out = [];
    const seen = new Set();
    const pushAll = (arr) => {
      for (const id of arr) {
        if (id && !seen.has(id)) { seen.add(id); out.push(id); }
      }
    };
    const mode = readHostFolderSortMode(doc);
    const virtIds = readVirtualizerHeaderIds(doc);
    if (mode === 'custom') {
      pushAll(virtIds);
      pushAll(readHostStorageProjectOrder(doc));
      pushAll(readDomDropRowIds(doc));
    } else {
      pushAll(virtIds);
      pushAll(readDomDropRowIds(doc));
    }
    try {
      const store = ensureHostRefs(doc).store;
      const rawProjs = store?.getState?.()?.sidebarProjects?.projects;
      if (Array.isArray(rawProjs)) {
        for (const rp of rawProjs) {
          const id = typeof rp?.id === 'string' ? rp.id.trim() : '';
          if (id && id !== 'outside-of-project' && !SKIP_SIDEBAR_DROP_IDS.has(id) && !FORBIDDEN_ORDER_IDS.has(id) && !seen.has(id)) {
            seen.add(id);
            out.push(id);
          }
        }
      }
    } catch {}
    return out;
  }

  function readLocalOrderFallback() {
    try {
      const ls = (typeof window !== 'undefined' && window.localStorage) || G.localStorage;
      const raw = ls?.getItem?.(ORDER_STORAGE_KEY);
      if (raw) return sanitizeOrderIds(JSON.parse(raw));
    } catch {}
    return [];
  }

  function readUnifiedProjectOrder(doc, rpcOrder) {
    const merged = [];
    const seen = new Set();
    const addAll = (arr) => {
      for (const id of sanitizeOrderIds(arr)) {
        if (!seen.has(id)) {
          seen.add(id);
          merged.push(id);
        }
      }
    };
    addAll(readLiveSidebarProjectIds(doc));
    addAll(readLocalOrderFallback());
    addAll(rpcOrder);
    return merged;
  }

  function persistUnifiedProjectOrder(doc, nextOrderIds, opts = {}) {
    const clean = sanitizeOrderIds(nextOrderIds);
    if (!clean.length) return clean;
    try {
      const ls = (typeof window !== 'undefined' && window.localStorage) || G.localStorage;
      ls?.setItem?.(ORDER_STORAGE_KEY, JSON.stringify(clean));
    } catch {}
    try {
      const { storageService } = ensureHostRefs(doc);
      if (storageService && typeof storageService.store === 'function') {
        const nativeIds = clean.filter((id) => !id.startsWith('dir:'));
        if (nativeIds.length > 0) {
          storageService.store('projectsOrder', JSON.stringify(nativeIds));
        }
        if (readHostFolderSortMode(doc) !== 'custom') {
          storageService.store('projectsFolderSortBy', 'custom');
        }
      }
    } catch {}
    void callRpc('projects-reorder', { order: clean });
    if (!opts.fromDrawer && typeof activeProjectsDrawerRefresh === 'function') {
      try { activeProjectsDrawerRefresh(clean); } catch {}
    }
    return clean;
  }

  function parseSummaryTimestampMs(raw) {
    if (!raw) return 0;
    if (typeof raw === 'number') return raw < 1e11 ? Math.floor(raw * 1000) : Math.floor(raw);
    if (typeof raw === 'string') {
      const n = Number(raw);
      if (Number.isFinite(n) && n > 0) return n < 1e11 ? Math.floor(n * 1000) : Math.floor(n);
      const p = Date.parse(raw);
      return Number.isFinite(p) && p > 0 ? p : 0;
    }
    if (typeof raw === 'object') {
      const sec = Number(raw.seconds ?? raw.sec);
      if (Number.isFinite(sec) && sec > 0) return Math.floor(sec * 1000 + (Number(raw.nanos || 0) / 1e6));
    }
    return 0;
  }

  function resolveProjectOrderKey(proj) {
    if (!proj || typeof proj !== 'object') return '';
    const id = String(proj.id || '').trim();
    if (id && !id.startsWith('proj_')) return id;
    const dir = String(proj.dir || '').trim().toLowerCase();
    return id || (dir ? `dir:${dir}` : '');
  }

  function sortProjectItemsByOrder(list, orderIds) {
    if (!Array.isArray(list) || list.length < 2 || !Array.isArray(orderIds) || !orderIds.length) return list;
    const rank = new Map();
    for (let i = 0; i < orderIds.length; i++) rank.set(orderIds[i], i);
    return [...list].sort((a, b) => {
      const ra = rank.get(resolveProjectOrderKey(a)) ?? rank.get(String(a?.id || '')) ?? 1e9;
      const rb = rank.get(resolveProjectOrderKey(b)) ?? rank.get(String(b?.id || '')) ?? 1e9;
      return ra - rb;
    });
  }

  function harvestSidebarLocationMeta(doc) {
    const byDropId = new Map();
    try {
      const wbChat = (typeof window !== 'undefined' && window.__agPrismWbChat) || G.__agPrismWbChat;
      wbChat?.getKnownMachines?.();
      const sharedLabels = G.__agPrismWbHostRefs?.machineLabels;
      if (sharedLabels && typeof sharedLabels.forEach === 'function') {
        sharedLabels.forEach((lbl, id) => {
          if (id && lbl) knownLocationLabels.set(id, lbl);
        });
      }
      const list = doc?.querySelector?.('[data-testid="conversation-list-sidebar"]');
      const btns = list?.querySelectorAll?.('button[data-testid="project-header"]');
      if (!btns) return byDropId;
      btns.forEach((btn) => {
        const locId = String(btn.getAttribute('data-location-id') || '').trim();
        const icon = String(btn.getAttribute('data-project-icon') || '').trim();
        const dropId = String(btn.closest?.('[data-sidebar-section-drop-id]')?.getAttribute?.('data-sidebar-section-drop-id') || '').trim();
        const rawMachine = String(btn.querySelector?.('[data-testid="project-header-machine"]')?.textContent || '')
          .replace(/^\s*\u00b7\s*/, '')
          .trim();
        let ariaMachine = '';
        if (!rawMachine) {
          const aria = String(btn.getAttribute('aria-label') || '');
          const pLbl = String(btn.getAttribute('data-project-label') || '');
          if (pLbl && aria.startsWith(`${pLbl}, `)) ariaMachine = aria.slice(pLbl.length + 2).trim();
        }
        const machineLabel = rawMachine || ariaMachine;
        const isRemote = (locId && locId !== 'local' && locId.startsWith('rc~')) || icon === 'remote_control';
        if (locId && machineLabel) knownLocationLabels.set(locId, machineLabel);
        if (dropId) byDropId.set(dropId, { locationId: locId || (isRemote ? 'remote' : 'local'), isRemote, machineLabel });
      });
    } catch {}
    return byDropId;
  }

  function collectNativeOpenProjects(doc) {
    const out = [];
    const seen = new Set();
    const domLocByDropId = harvestSidebarLocationMeta(doc);
    try {
      const { store } = ensureHostRefs(doc);
      if (store) {
        const st = store.getState();
        const summaries = st?.trajectorySummaries?.summaries || {};
        const countByPid = new Map();
        const dirByPid = new Map();
        const lastUpdByPid = new Map();
        const lastPromptByPid = new Map();
        for (const sum of Object.values(summaries)) {
          if (!sum) continue;
          const meta = sum.trajectoryMetadata || {};
          if (meta.parentConversationId || meta.isBattleModeFork) continue;
          const pid = sum.projectId || meta.projectId || '';
          if (pid && !sum.archived && !sum.annotations?.archived) {
            countByPid.set(pid, (countByPid.get(pid) || 0) + 1);
            const updTs = parseSummaryTimestampMs(sum.lastModifiedTime || sum.updatedAt || sum.createdTime);
            if (updTs > (lastUpdByPid.get(pid) || 0)) lastUpdByPid.set(pid, updTs);
            const prmTs = parseSummaryTimestampMs(
              sum.lastUserInputTime || sum.lastPromptTime || meta.lastUserInputTime || meta.lastUserMessageTime || sum.lastModifiedTime || sum.createdTime
            );
            if (prmTs > (lastPromptByPid.get(pid) || 0)) lastPromptByPid.set(pid, prmTs);
          }
          const ws = (sum.workspaces && sum.workspaces[0]) || (meta.workspaces && meta.workspaces[0]);
          const u = typeof ws === 'string' ? ws : (ws?.workspaceFolderAbsoluteUri || ws?.uri || '');
          const dp = decodeProjectUri(u);
          if (pid && dp && !dirByPid.has(pid)) dirByPid.set(pid, dp);
        }
        const rawProjs = st?.sidebarProjects?.projects || [];
        for (const rp of rawProjs) {
          if (!rp) continue;
          const rpId = String(rp.id || '').trim();
          if (/^rc~[^~]+~(?:outside-of-project|default-cli-project)$/.test(rpId)) continue;
          const firstFolderUri = Array.isArray(rp.folderUris) && rp.folderUris.length > 0 ? rp.folderUris[0] : '';
          const rawP =
            firstFolderUri ||
            rp.workspaceFolderAbsoluteUri ||
            rp.path ||
            rp.uri ||
            (Array.isArray(rp.workspaces) && rp.workspaces[0]?.uri) ||
            dirByPid.get(rpId) ||
            '';
          const dir = decodeProjectUri(rawP);
          if (!isRealWorkspaceProject(rp, dir)) continue;
          const name = String(rp.name || (dir ? dir.split(/[\\/]/).filter(Boolean).pop() : '') || '').trim();
          if (!name) continue;
          const rcMatch = /^rc~([^~]+)~/.exec(rpId);
          const domInfo = domLocByDropId.get(rpId);
          const locationId = domInfo?.locationId || (rcMatch ? `rc~${rcMatch[1]}` : 'local');
          const isRemote = Boolean(domInfo?.isRemote || rcMatch || (locationId && locationId !== 'local'));
          const machineLabel = domInfo?.machineLabel || knownLocationLabels.get(locationId) || '';
          const key = `${locationId}::${dir.toLowerCase()}`;
          if (seen.has(key)) continue;
          seen.add(key);
          out.push({
            id: rpId || key,
            name,
            dir,
            locationId,
            isRemote,
            machineLabel,
            convCount: countByPid.get(rpId) || 0,
            lastUpdatedAt: lastUpdByPid.get(rpId) || 0,
            lastPromptAt: lastPromptByPid.get(rpId) || 0,
            isNative: true,
          });
        }
      }
    } catch {}
    return out;
  }

  function positionProjectsView(doc, view) {
    if (!view || !view.isConnected) return;
    try {
      const mainHost = doc.querySelector('[data-main-content-body], [data-testid="overview-panel-host"]');
      const nav = doc.querySelector('[role="navigation"], .bg-sidebar');
      const mr = mainHost && mainHost.getBoundingClientRect ? mainHost.getBoundingClientRect() : null;
      const nr = nav && nav.getBoundingClientRect ? nav.getBoundingClientRect() : null;
      const left = mr && mr.width > 200 ? Math.max(0, Math.round(mr.left)) : (nr && nr.width > 40 ? Math.round(nr.right) : 0);
      const top = mr && mr.height > 200 ? Math.max(0, Math.round(mr.top)) : 36;
      view.style.left = `${left}px`;
      view.style.top = `${top}px`;
    } catch {}
  }

  function closeDrawerDevPop() {
    if (drawerDevPopCleanup) {
      try { drawerDevPopCleanup(); } catch {}
      drawerDevPopCleanup = null;
    }
  }

  function closeProjectsView(doc) {
    closeDrawerDevPop();
    activeProjectsDrawerRefresh = null;
    activeProjectsDrawerReorder = null;
    if (drawerStorageUnsub) {
      try { drawerStorageUnsub(); } catch {}
      drawerStorageUnsub = null;
    }
    const d = doc || getDoc();
    if (!d) return;
    try { d.getElementById(PROJ_DRAWER_ID)?.remove(); } catch {}
    const navBtn = d.getElementById(PROJ_NAV_ID);
    if (navBtn) navBtn.removeAttribute('data-active');
  }

  function stopProjAutoScroll() {
    projScrollSpeed = 0;
    projScrollEl = null;
    if (projScrollRaf) {
      try { (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : clearTimeout)(projScrollRaf); } catch {}
      projScrollRaf = 0;
    }
  }

  function stepProjAutoScroll() {
    projScrollRaf = 0;
    if (destroyed || !projDrag?.active || !projScrollEl || !projScrollSpeed) return;
    try { projScrollEl.scrollTop = (projScrollEl.scrollTop || 0) + projScrollSpeed; } catch {}
    const raf = (typeof window !== 'undefined' && window.requestAnimationFrame) || (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : null);
    if (raf) projScrollRaf = raf(stepProjAutoScroll);
  }

  function updateProjAutoScroll(doc, clientY, containerSel) {
    const box = doc?.querySelector?.(containerSel);
    if (!box?.getBoundingClientRect) { stopProjAutoScroll(); return; }
    const r = box.getBoundingClientRect();
    if (clientY >= r.top && clientY < r.top + PROJ_EDGE_ZONE_PX) {
      projScrollEl = box;
      projScrollSpeed = -Math.max(3, Math.round(((r.top + PROJ_EDGE_ZONE_PX - clientY) / PROJ_EDGE_ZONE_PX) * 10));
    } else if (clientY <= r.bottom && clientY > r.bottom - PROJ_EDGE_ZONE_PX) {
      projScrollEl = box;
      projScrollSpeed = Math.max(3, Math.round(((clientY - (r.bottom - PROJ_EDGE_ZONE_PX)) / PROJ_EDGE_ZONE_PX) * 10));
    } else {
      stopProjAutoScroll();
      return;
    }
    const raf = (typeof window !== 'undefined' && window.requestAnimationFrame) || (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : null);
    if (!projScrollRaf && raf) projScrollRaf = raf(stepProjAutoScroll);
  }

  function clearProjDragVisuals() {
    stopProjAutoScroll();
    if (projDrag?.srcEl) projDrag.srcEl.classList?.remove?.('ag-wb-proj-drag-src');
    if (projDropCardEl) {
      projDropCardEl.removeAttribute?.('data-drop-pos');
      projDropCardEl = null;
    }
    try { projGhostEl?.remove?.(); } catch {}
    try { projDropLineEl?.remove?.(); } catch {}
    projGhostEl = null;
    projDropLineEl = null;
  }

  let projMoveBound = false;
  function bindProjDragMoveListeners(on) {
    if (projMoveBound === Boolean(on)) return;
    const doc = getDoc();
    const evtHost = (typeof window !== 'undefined' && window && typeof window.addEventListener === 'function') ? window : doc;
    if (!evtHost) return;
    if (on) {
      evtHost.addEventListener('pointermove', onProjPointerMove, false);
      evtHost.addEventListener('pointerup', onProjPointerUp, false);
      evtHost.addEventListener('pointercancel', cancelProjDrag, false);
      projMoveBound = true;
    } else {
      evtHost.removeEventListener?.('pointermove', onProjPointerMove, false);
      evtHost.removeEventListener?.('pointerup', onProjPointerUp, false);
      evtHost.removeEventListener?.('pointercancel', cancelProjDrag, false);
      projMoveBound = false;
    }
  }

  function cancelProjDrag() {
    bindProjDragMoveListeners(false);
    clearProjDragVisuals();
    projDrag = null;
  }

  function showProjDropLine(doc, left, top, width) {
    if (!doc?.body) return;
    if (!projDropLineEl) {
      projDropLineEl = mk(doc, 'div', 'ag-wb-proj-drop-line');
      projDropLineEl.setAttribute('data-ag-prism-owned', '1');
      projDropLineEl.setAttribute('data-ag-no-i18n', '1');
      doc.body.appendChild(projDropLineEl);
    }
    Object.assign(projDropLineEl.style, {
      left: `${Math.round(left)}px`,
      top: `${Math.round(top)}px`,
      width: `${Math.max(48, Math.round(width))}px`,
    });
  }

  function hideProjDropLine() {
    try { projDropLineEl?.remove?.(); } catch {}
    projDropLineEl = null;
  }

  function setProjDropCard(cardEl, pos) {
    if (projDropCardEl && projDropCardEl !== cardEl) {
      projDropCardEl.removeAttribute?.('data-drop-pos');
    }
    projDropCardEl = cardEl || null;
    if (projDropCardEl && pos) projDropCardEl.setAttribute?.('data-drop-pos', pos);
    else if (projDropCardEl) projDropCardEl.removeAttribute?.('data-drop-pos');
  }

  function resolveProjDragCandidate(target) {
    if (!target || typeof target.closest !== 'function' || !isOn(activeCfg, 'wbProjects', true)) return null;
    if (target.closest('button[aria-haspopup="menu"], [data-testid="project-header-actions"], .ag-cs-pd-card-acts, a[href], input, textarea, [data-testid="conversation-row-sidebar"], .ag-prism-partitions-root')) {
      return null;
    }
    const pdCard = target.closest('.ag-cs-pd-card[data-project-id]');
    if (pdCard) {
      const pid = (pdCard.getAttribute('data-project-id') || '').trim();
      if (pid) {
        const label = pdCard.querySelector?.('.ag-cs-pd-name')?.textContent?.trim() || pid;
        return { kind: 'drawer-card', id: pid, label, srcEl: pdCard };
      }
    }
    const hdrArea = target.closest('[data-testid="project-header"], [data-testid="project-header-container"]');
    const dropRow = hdrArea && hdrArea.closest('[data-sidebar-section-drop-id]');
    if (dropRow && dropRow.closest('[data-testid="conversation-list-sidebar"]')) {
      const doc = target.ownerDocument || getDoc();
      if (doc && readHostGroupBy(doc) !== 'project') return null;
      const pid = (dropRow.getAttribute('data-sidebar-section-drop-id') || '').trim();
      if (pid && !SKIP_SIDEBAR_DROP_IDS.has(pid)) {
        const ph = dropRow.querySelector?.('[data-testid="project-header"]');
        const label = ph?.getAttribute?.('data-project-label') || ph?.textContent?.trim()?.slice(0, 42) || pid;
        return { kind: 'sidebar-proj', id: pid, label, srcEl: dropRow };
      }
    }
    return null;
  }

  function hitTestSidebarProjectDrop(doc, clientX, clientY, dragId, fallbackTarget) {
    const elAt = (typeof doc?.elementFromPoint === 'function' ? doc.elementFromPoint(clientX, clientY) : null) || fallbackTarget;
    if (!elAt || elAt.closest?.('.ag-prism-partitions-root')) return null;
    const listEl = doc.querySelector?.('[data-testid="conversation-list-sidebar"]');
    if (!listEl || !elAt.closest?.('[data-testid="conversation-list-sidebar"]')) return null;
    const rows = [];
    listEl.querySelectorAll?.('[data-sidebar-section-drop-id]')?.forEach?.((row) => {
      if (row.closest?.('.ag-prism-partitions-root')) return;
      const pid = (row.getAttribute?.('data-sidebar-section-drop-id') || '').trim();
      if (!pid || SKIP_SIDEBAR_DROP_IDS.has(pid)) return;
      const rc = row.getBoundingClientRect?.();
      if (!rc || rc.height <= 0 || rc.width <= 0) return;
      rows.push({ pid, row, rc });
    });
    if (!rows.length) return null;
    rows.sort((a, b) => a.rc.top - b.rc.top);
    let chosen = null;
    for (let i = 0; i < rows.length; i++) {
      const cur = rows[i];
      const next = rows[i + 1] || null;
      const blockTop = cur.rc.top;
      const blockBottom = next ? Math.max(cur.rc.bottom, next.rc.top) : Math.max(cur.rc.bottom, cur.rc.top + 28);
      if (i === 0 && clientY < blockTop) {
        chosen = { cur, before: true, lineY: blockTop };
        break;
      }
      if (clientY >= blockTop && (clientY < blockBottom || !next)) {
        const mid = cur.rc.top + Math.min(cur.rc.height, 32) / 2;
        const before = clientY < mid;
        chosen = { cur, before, lineY: before ? blockTop : (next ? next.rc.top - 1 : cur.rc.bottom) };
        break;
      }
    }
    if (!chosen || chosen.cur.pid === dragId) return null;
    return {
      targetId: chosen.cur.pid,
      before: chosen.before,
      left: chosen.cur.rc.left + 8,
      top: chosen.lineY,
      width: Math.max(80, chosen.cur.rc.width - 16),
    };
  }

  function hitTestDrawerCardDrop(doc, clientX, clientY, dragId, fallbackTarget) {
    const elAt = (typeof doc?.elementFromPoint === 'function' ? doc.elementFromPoint(clientX, clientY) : null) || fallbackTarget;
    const card = elAt?.closest?.('.ag-cs-pd-card[data-project-id]');
    if (!card) return null;
    const pid = (card.getAttribute('data-project-id') || '').trim();
    if (!pid || pid === dragId) return null;
    const rc = card.getBoundingClientRect?.() || { left: 0, top: 0, width: 240, height: 64 };
    const grid = card.parentElement;
    const gr = grid?.getBoundingClientRect?.();
    const isTwoCol = Boolean(gr && rc.width > 0 && gr.width > rc.width * 1.6);
    const before = isTwoCol ? clientX < rc.left + rc.width / 2 : clientY < rc.top + rc.height / 2;
    return { targetId: pid, before, card };
  }

  function onProjPointerDown(ev) {
    if (destroyed || !ev || (ev.button !== undefined && ev.button !== 0)) return;
    const cand = resolveProjDragCandidate(ev.target);
    if (!cand) return;
    projDrag = {
      ...cand,
      startX: Number(ev.clientX) || 0,
      startY: Number(ev.clientY) || 0,
      active: false,
      drop: null,
    };
    bindProjDragMoveListeners(true);
  }

  function onProjPointerMove(ev) {
    if (destroyed || !projDrag || !ev) return;
    const doc = getDoc();
    if (!doc) return;
    const cx = Number(ev.clientX) || 0;
    const cy = Number(ev.clientY) || 0;
    if (!projDrag.active) {
      if (Math.hypot(cx - projDrag.startX, cy - projDrag.startY) <= PROJ_DRAG_THRESHOLD_PX) return;
      projDrag.active = true;
      ensureStyle(doc);
      projDrag.srcEl?.classList?.add?.('ag-wb-proj-drag-src');
    }
    ev.preventDefault?.();
    const hasPartGhost = Boolean(doc.querySelector?.('.ag-pp-drag-ghost'));
    if (hasPartGhost) {
      if (projGhostEl) { try { projGhostEl.remove(); } catch {} projGhostEl = null; }
    } else if (doc.body) {
      if (!projGhostEl) {
        projGhostEl = mk(doc, 'div', 'ag-wb-proj-drag-ghost', projDrag.label);
        projGhostEl.setAttribute('data-ag-prism-owned', '1');
        projGhostEl.setAttribute('data-ag-no-i18n', '1');
        doc.body.appendChild(projGhostEl);
      }
      projGhostEl.style.left = `${Math.round(cx)}px`;
      projGhostEl.style.top = `${Math.round(cy)}px`;
    }

    if (projDrag.kind === 'sidebar-proj') {
      updateProjAutoScroll(doc, cy, '[data-testid="conversation-list-sidebar"]');
      const hit = hitTestSidebarProjectDrop(doc, cx, cy, projDrag.id, ev.target);
      projDrag.drop = hit;
      setProjDropCard(null, '');
      if (hit) showProjDropLine(doc, hit.left, hit.top, hit.width);
      else hideProjDropLine();
    } else {
      updateProjAutoScroll(doc, cy, `#${PROJ_DRAWER_ID}`);
      const hit = hitTestDrawerCardDrop(doc, cx, cy, projDrag.id, ev.target);
      projDrag.drop = hit;
      hideProjDropLine();
      if (hit) setProjDropCard(hit.card, hit.before ? 'before' : 'after');
      else setProjDropCard(null, '');
    }
  }

  function onProjPointerUp() {
    if (!projDrag) {
      bindProjDragMoveListeners(false);
      return;
    }
    const d = projDrag;
    const drop = d.drop;
    bindProjDragMoveListeners(false);
    clearProjDragVisuals();
    projDrag = null;
    if (!d.active) return;
    suppressClickUntil = Date.now() + 180;
    if (!drop || !drop.targetId || drop.targetId === d.id) return;
    const doc = getDoc();
    if (!doc) return;
    if (d.kind === 'sidebar-proj') {
      // Seed from current live displayed order first so dragging while in last_updated / last_prompt transitions smoothly into custom manual sort
      const curIds = readHostFolderSortMode(doc) === 'custom'
        ? readUnifiedProjectOrder(doc, [])
        : readLiveSidebarProjectIds(doc);
      if (!curIds.includes(d.id)) curIds.push(d.id);
      if (!curIds.includes(drop.targetId)) curIds.push(drop.targetId);
      const { changed, order } = computeReorderedProjectIds(curIds, d.id, drop.targetId, drop.before);
      if (changed) persistUnifiedProjectOrder(doc, order, { fromDrawer: false });
    } else if (d.kind === 'drawer-card' && typeof activeProjectsDrawerReorder === 'function') {
      activeProjectsDrawerReorder(d.id, drop.targetId, drop.before);
    }
  }

  function makeFolderSvg(doc) {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(SVG_NS, 'svg');
    for (const [k, v] of [['width', '17'], ['height', '17'], ['viewBox', '0 0 24 24'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.8'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) svg.setAttribute(k, v);
    const p = doc.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z');
    svg.appendChild(p);
    return svg;
  }

  function makeMonitorSvg(doc) {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(SVG_NS, 'svg');
    for (const [k, v] of [['width', '17'], ['height', '17'], ['viewBox', '0 0 24 24'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.8'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) svg.setAttribute(k, v);
    const r = doc.createElementNS(SVG_NS, 'rect');
    for (const [k, v] of [['x', '2.5'], ['y', '3.5'], ['width', '19'], ['height', '13'], ['rx', '2']]) r.setAttribute(k, v);
    const l1 = doc.createElementNS(SVG_NS, 'path');
    l1.setAttribute('d', 'M8 20.5h8M12 16.5v4');
    svg.appendChild(r);
    svg.appendChild(l1);
    return svg;
  }

  function makeSearchSvg(doc) {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(SVG_NS, 'svg');
    for (const [k, v] of [['width', '14'], ['height', '14'], ['viewBox', '0 0 24 24'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '2'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) svg.setAttribute(k, v);
    svg.style.opacity = '0.55';
    const c = doc.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', '11'); c.setAttribute('cy', '11'); c.setAttribute('r', '7');
    const l = doc.createElementNS(SVG_NS, 'path');
    l.setAttribute('d', 'M20 20l-3.5-3.5');
    svg.appendChild(c); svg.appendChild(l);
    return svg;
  }

  function makeDevIconSvg(doc, kind, size) {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(SVG_NS, 'svg');
    const s = String(Number(size) || 12.5);
    for (const [k, v] of [['width', s], ['height', s], ['viewBox', '0 0 16 16'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.5'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'], ['aria-hidden', 'true']]) svg.setAttribute(k, v);
    const addP = (d) => { const p = doc.createElementNS(SVG_NS, 'path'); p.setAttribute('d', d); svg.appendChild(p); };
    const addR = (x, y, w, h, rx) => {
      const r = doc.createElementNS(SVG_NS, 'rect');
      for (const [k, v] of [['x', x], ['y', y], ['width', w], ['height', h], ['rx', rx]]) r.setAttribute(k, v);
      svg.appendChild(r);
    };
    if (kind === 'laptop') {
      addR('2.75', '3.25', '10.5', '7.25', '1.2');
      addP('M1.5 12.75h13');
    } else if (kind === 'monitor') {
      addR('2', '2.75', '12', '8.5', '1.5');
      addP('M5.5 13.75h5M8 11.25v2.5');
    } else if (kind === 'devices') {
      addP('M2 4.25A1.25 1.25 0 0 1 3.25 3h7.5A1.25 1.25 0 0 1 12 4.25V6M1.5 11.25H7.75');
      addP('M3.25 3v6.25M9.75 7.5h3.5a1 1 0 0 1 1 1v3.75a1 1 0 0 1-1 1h-3.5a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1Z');
    } else if (kind === 'chevDown') {
      addP('M4 6l4 4 4-4');
    } else if (kind === 'check') {
      addP('M3.25 8.25l3 3 6.5-6.5');
    }
    return svg;
  }

  async function openProjectsDrawer(doc) {
    const existing = doc.getElementById(PROJ_DRAWER_ID);
    if (existing) { closeProjectsView(doc); return; }
    const isZh = /^zh/i.test(String(doc.documentElement?.getAttribute('data-ag-cs-lang') || navigator.language || 'zh'));

    const view = mk(doc, 'section');
    view.id = PROJ_DRAWER_ID;
    view.setAttribute('data-ag-prism-owned', '1');
    view.setAttribute('data-ag-no-i18n', '1');
    view.setAttribute('aria-label', isZh ? '\u9879\u76ee' : 'Projects');

    const wrap = mk(doc, 'div', 'ag-cs-pd-wrap');
    view.appendChild(wrap);
    doc.body.appendChild(view);
    positionProjectsView(doc, view);
    const navBtn = doc.getElementById(PROJ_NAV_ID);
    if (navBtn) navBtn.setAttribute('data-active', '1');

    const getWbChatApi = () => (typeof window !== 'undefined' && window.__agPrismWbChat) || G.__agPrismWbChat || null;
    const initChatSel = getWbChatApi()?.getSelectedDevices?.();
    let queryText = '';
    let selectedLocs = Array.isArray(initChatSel) ? [...initChatSel] : ['local'];
    let showAddBar = false;
    let cachedProjects = [];
    let cachedRpcOrder = [];
    let currentGridHost = null;
    let currentCountEl = null;
    let syncSortPills = null;
    let syncDevSelectBtn = null;

    function normalizeDrawerLocs(raw, devGroups) {
      const arr = Array.isArray(raw) ? raw : [];
      const validIds = new Set(devGroups.map(([id]) => id));
      const seen = new Set();
      const clean = [];
      for (const x of arr) {
        const id = String(x || '').trim();
        if (!id || id === 'all' || seen.has(id)) continue;
        if (validIds.size > 0 && !validIds.has(id)) continue;
        seen.add(id);
        clean.push(id);
      }
      if (devGroups.length >= 2 && clean.length >= devGroups.length && devGroups.every(([id]) => seen.has(id))) {
        return [];
      }
      return clean;
    }

    function sortProjectsForCurrentMode(list) {
      const mode = readHostFolderSortMode(doc);
      if (mode === 'last_updated' || mode === 'last_prompt') {
        const liveIds = readVirtualizerHeaderIds(doc);
        const liveRank = new Map();
        for (let i = 0; i < liveIds.length; i++) liveRank.set(liveIds[i], i);
        const tsField = mode === 'last_prompt' ? 'lastPromptAt' : 'lastUpdatedAt';
        return [...list].sort((a, b) => {
          const ra = liveRank.get(String(a?.id || ''));
          const rb = liveRank.get(String(b?.id || ''));
          if (ra !== undefined && rb !== undefined && ra !== rb) return ra - rb;
          if (ra !== undefined && rb === undefined) return -1;
          if (ra === undefined && rb !== undefined) return 1;
          const ta = Number(a?.[tsField] || 0);
          const tb = Number(b?.[tsField] || 0);
          if (tb !== ta) return tb - ta;
          return String(a?.name || '').localeCompare(String(b?.name || ''));
        });
      }
      const unifiedOrder = readUnifiedProjectOrder(doc, cachedRpcOrder);
      return sortProjectItemsByOrder(list, unifiedOrder);
    }

    async function loadProjects() {
      const nativeList = collectNativeOpenProjects(doc);
      const res = await callRpc('projects-list', {});
      const manualList = Array.isArray(res?.projects) ? res.projects : [];
      cachedRpcOrder = Array.isArray(res?.projectOrder) ? res.projectOrder : [];
      const merged = [...nativeList];
      const seenLocalDirs = new Set(
        nativeList.filter((x) => !x.isRemote).map((x) => (x.dir || x.name).toLowerCase())
      );
      for (const mp of manualList) {
        const k = String(mp.dir || mp.name || '').toLowerCase();
        if (k && !seenLocalDirs.has(k)) {
          seenLocalDirs.add(k);
          merged.push({ ...mp, locationId: 'local', isRemote: false, machineLabel: '', convCount: 0, lastUpdatedAt: 0, lastPromptAt: 0, isNative: false });
        }
      }
      cachedProjects = sortProjectsForCurrentMode(merged);
      return cachedProjects;
    }

    function applyDrawerReorder(srcId, dstId, before) {
      const visibleBaseIds = cachedProjects.map(resolveProjectOrderKey).filter(Boolean);
      const allIds = readHostFolderSortMode(doc) === 'custom'
        ? readUnifiedProjectOrder(doc, [...visibleBaseIds, ...cachedRpcOrder])
        : visibleBaseIds;
      for (const k of visibleBaseIds) {
        if (!allIds.includes(k)) allIds.push(k);
      }
      const { changed, order } = computeReorderedProjectIds(allIds, srcId, dstId, before);
      if (!changed) return;
      cachedRpcOrder = order;
      persistUnifiedProjectOrder(doc, order, { fromDrawer: true });
      cachedProjects = sortProjectItemsByOrder(cachedProjects, order);
      if (typeof syncSortPills === 'function') syncSortPills();
      if (currentGridHost && currentGridHost.isConnected) renderGrid(currentGridHost);
    }

    activeProjectsDrawerReorder = applyDrawerReorder;
    activeProjectsDrawerRefresh = (nextOrder) => {
      if (!view.isConnected) {
        activeProjectsDrawerRefresh = null;
        activeProjectsDrawerReorder = null;
        return;
      }
      if (Array.isArray(nextOrder) && nextOrder.length) cachedRpcOrder = nextOrder;
      cachedProjects = sortProjectsForCurrentMode(cachedProjects);
      if (typeof syncSortPills === 'function') syncSortPills();
      if (currentGridHost && currentGridHost.isConnected) renderGrid(currentGridHost);
    };

    try {
      const { storageService } = ensureHostRefs(doc);
      if (drawerStorageUnsub) { try { drawerStorageUnsub(); } catch {} drawerStorageUnsub = null; }
      if (storageService && typeof storageService.onDidChange === 'function') {
        const disp = storageService.onDidChange((changes) => {
          if (!view.isConnected) return;
          if (changes && ('projectsFolderSortBy' in changes || 'projectsOrder' in changes)) {
            cachedProjects = sortProjectsForCurrentMode(cachedProjects);
            if (typeof syncSortPills === 'function') syncSortPills();
            if (currentGridHost && currentGridHost.isConnected) renderGrid(currentGridHost);
          }
        });
        drawerStorageUnsub = typeof disp === 'function' ? disp : (typeof disp?.dispose === 'function' ? () => disp.dispose() : null);
      }
    } catch {}

    function collectDeviceGroups() {
      const map = new Map();
      for (const p of cachedProjects) {
        const locId = p.isRemote ? String(p.locationId || 'remote') : 'local';
        if (!map.has(locId)) {
          const fallbackLbl = p.isRemote ? (isZh ? '\u8fdc\u7a0b\u8bbe\u5907' : 'Remote') : (isZh ? '\u6b64\u7535\u8111' : 'This computer');
          const rawLbl = String(p.machineLabel || '').trim();
          const dispLbl = !p.isRemote && (!rawLbl || /^this computer$/i.test(rawLbl))
            ? (isZh ? '\u6b64\u7535\u8111' : 'This computer')
            : (rawLbl || fallbackLbl);
          map.set(locId, dispLbl);
        }
      }
      return Array.from(map.entries());
    }

    function updateCountLabel(shownLen) {
      if (!currentCountEl) return;
      const total = cachedProjects.length;
      if (shownLen !== total) {
        currentCountEl.textContent = isZh ? `${shownLen} / ${total} \u4e2a\u9879\u76ee` : `${shownLen} / ${total} projects`;
      } else {
        currentCountEl.textContent = isZh ? `\u5171 ${total} \u4e2a\u9879\u76ee` : `${total} projects`;
      }
    }

    function renderGrid(gridHost) {
      currentGridHost = gridHost;
      gridHost.replaceChildren();
      const devGroups = collectDeviceGroups();
      const hasMultiDevices = devGroups.length >= 2;
      const devLabelMap = new Map(devGroups);
      if (!hasMultiDevices) {
        selectedLocs = devGroups.length === 1 ? [devGroups[0][0]] : [];
      } else if (selectedLocs.length > 0) {
        const norm = normalizeDrawerLocs(selectedLocs, devGroups);
        if (norm.length === 0 && !devGroups.every(([id]) => selectedLocs.includes(id))) {
          selectedLocs = devLabelMap.has('local') ? ['local'] : [];
        } else {
          selectedLocs = norm;
        }
      }
      const isAllLocs = !hasMultiDevices || selectedLocs.length === 0;
      const showCardDevBadge = hasMultiDevices && selectedLocs.length !== 1;
      const q = queryText.trim().toLowerCase();
      const items = cachedProjects.filter((p) => {
        const locId = p.isRemote ? String(p.locationId || 'remote') : 'local';
        if (!isAllLocs && !selectedLocs.includes(locId)) return false;
        if (!q) return true;
        return (
          String(p.name || '').toLowerCase().includes(q) ||
          String(p.dir || '').toLowerCase().includes(q) ||
          String(devLabelMap.get(locId) || p.machineLabel || '').toLowerCase().includes(q)
        );
      });
      updateCountLabel(items.length);
      if (items.length === 0) {
        gridHost.appendChild(mk(doc, 'div', 'ag-cs-pd-sec-sub', (q || !isAllLocs)
          ? (isZh ? '\u672a\u627e\u5230\u5339\u914d\u7684\u9879\u76ee\u3002' : 'No matching projects.')
          : (isZh ? '\u6682\u65e0\u6253\u5f00\u7684\u5de5\u4f5c\u533a\u9879\u76ee\uff0c\u53ef\u70b9\u51fb\u53f3\u4e0a\u89d2\u300c+ \u6dfb\u52a0\u9879\u76ee\u300d\u3002' : 'No workspace projects found yet.')));
        return;
      }
      const grid = mk(doc, 'div', 'ag-cs-pd-grid');
      for (const proj of items) {
        const locId = proj.isRemote ? String(proj.locationId || 'remote') : 'local';
        const card = mk(doc, 'div', 'ag-cs-pd-card');
        const orderKey = resolveProjectOrderKey(proj);
        card.setAttribute('data-project-id', orderKey);
        card.setAttribute('data-location-id', locId);
        if (proj.isRemote) card.setAttribute('data-remote', '1');
        card.title = isZh ? '\u70b9\u51fb\u8fdb\u5165\u4fa7\u680f\u9879\u76ee \u00b7 \u6309\u4f4f\u62d6\u52a8\u53ef\u8c03\u6574\u6392\u5e8f' : 'Click to open project in sidebar \u00b7 Drag to reorder';
        const ico = mk(doc, 'div', 'ag-cs-pd-ico');
        if (proj.isRemote) ico.setAttribute('data-remote', '1');
        ico.appendChild(proj.isRemote ? makeMonitorSvg(doc) : makeFolderSvg(doc));
        const meta = mk(doc, 'div', 'ag-cs-pd-meta');
        const nameRow = mk(doc, 'div', 'ag-cs-pd-name-row');
        nameRow.appendChild(mk(doc, 'span', 'ag-cs-pd-name', proj.name));
        if (showCardDevBadge) {
          const devLbl = devLabelMap.get(locId) || (proj.isRemote ? (isZh ? '\u8fdc\u7a0b\u8bbe\u5907' : 'Remote') : (isZh ? '\u6b64\u7535\u8111' : 'This computer'));
          const devBadge = mk(doc, 'span', 'ag-cs-pd-dev-badge', devLbl);
          if (proj.isRemote) devBadge.setAttribute('data-remote', '1');
          nameRow.appendChild(devBadge);
        }
        nameRow.appendChild(mk(doc, 'span', 'ag-cs-pd-badge', proj.convCount ? `${proj.convCount} \u4f1a\u8bdd` : (proj.isNative ? '\u5de5\u4f5c\u533a' : '\u81ea\u5b9a\u4e49')));
        meta.appendChild(nameRow);
        meta.appendChild(mk(doc, 'span', 'ag-cs-pd-path', (proj.dir || '').replace(/\\/g, '/')));

        const cardActs = mk(doc, 'div', 'ag-cs-pd-card-acts');
        if (proj.dir && !proj.isRemote) {
          const folderBtn = mk(doc, 'button', 'ag-cs-pd-act-btn', isZh ? '\u76ee\u5f55' : 'Folder');
          folderBtn.type = 'button';
          folderBtn.setAttribute('data-pd-action', 'open-dir');
          folderBtn.title = isZh ? '\u5728\u7cfb\u7edf\u6587\u4ef6\u7ba1\u7406\u5668\u4e2d\u6253\u5f00\u76ee\u5f55' : 'Reveal project folder in OS file explorer';
          folderBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            void callRpc('overview-open-dir', { dir: proj.dir });
          });
          const agentsBtn = mk(doc, 'button', 'ag-cs-pd-act-btn', 'AGENTS.md');
          agentsBtn.type = 'button';
          agentsBtn.setAttribute('data-pd-action', 'edit-agents');
          agentsBtn.title = isZh ? '\u65b0\u5efa\u6216\u7f16\u8f91\u8be5\u9879\u76ee\u7684 AGENTS.md' : 'Create or edit AGENTS.md for this project';
          agentsBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            void renderProjectDetail(proj);
          });
          cardActs.appendChild(folderBtn);
          cardActs.appendChild(agentsBtn);
        }

        card.appendChild(ico);
        card.appendChild(meta);
        card.appendChild(cardActs);
        card.addEventListener('click', () => enterProjectInSidebar(doc, proj));
        grid.appendChild(card);
      }
      gridHost.appendChild(grid);
    }

    async function renderList() {
      closeDrawerDevPop();
      wrap.replaceChildren();
      const head = mk(doc, 'div', 'ag-cs-pd-head');
      head.appendChild(mk(doc, 'h1', 'ag-cs-pd-title', isZh ? '\u9879\u76ee' : 'Projects'));
      const acts = mk(doc, 'div', 'ag-cs-pd-actions');
      const toggleAddBtn = mk(doc, 'button', 'ag-cs-wb-btn', isZh ? '+ \u6dfb\u52a0\u9879\u76ee' : '+ Add Project');
      toggleAddBtn.type = 'button';
      toggleAddBtn.setAttribute('data-primary', '1');
      toggleAddBtn.addEventListener('click', () => {
        try {
          const wbChat = (typeof window !== 'undefined' && window.__agPrismWbChat) || G.__agPrismWbChat;
          if (wbChat && typeof wbChat.setMode === 'function' && wbChat.getStatus?.()?.mode === 'chat') {
            wbChat.setMode('code');
          }
        } catch {}
        const nativeAddBtn = doc.querySelector('[data-testid="sidebar-add-project-button"]');
        if (nativeAddBtn && typeof nativeAddBtn.click === 'function') {
          closeProjectsView(doc);
          nativeAddBtn.click();
          return;
        }
        showAddBar = !showAddBar;
        renderList();
      });
      const closeBtn = mk(doc, 'button', 'ag-cs-wb-btn', isZh ? '\u8fd4\u56de\u5bf9\u8bdd' : 'Back');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', () => closeProjectsView(doc));
      acts.appendChild(toggleAddBtn);
      acts.appendChild(closeBtn);
      head.appendChild(acts);
      wrap.appendChild(head);

      const searchBox = mk(doc, 'div', 'ag-cs-pd-search');
      searchBox.appendChild(makeSearchSvg(doc));
      const searchInp = doc.createElement('input');
      searchInp.type = 'text';
      searchInp.value = queryText;
      searchInp.placeholder = isZh ? '\u641c\u7d22\u9879\u76ee\u540d\u79f0\u6216\u672c\u5730\u8def\u5f84...' : 'Search projects or paths...';
      searchBox.appendChild(searchInp);
      wrap.appendChild(searchBox);

      if (showAddBar) {
        const addBar = mk(doc, 'div', 'ag-cs-pd-addbar');
        const dirInp = mk(doc, 'input', 'ag-cs-pd-inp');
        dirInp.placeholder = isZh ? '\u7c98\u8d34\u672c\u5730\u9879\u76ee\u76ee\u5f55\u8def\u5f84...' : 'Paste local project folder path...';
        const confirmBtn = mk(doc, 'button', 'ag-cs-wb-btn', isZh ? '\u786e\u8ba4\u6dfb\u52a0' : 'Add');
        confirmBtn.type = 'button';
        confirmBtn.setAttribute('data-primary', '1');
        confirmBtn.addEventListener('click', async () => {
          if (!dirInp.value.trim()) return;
          await callRpc('projects-add', { dir: dirInp.value.trim() });
          showAddBar = false;
          renderList();
        });
        addBar.appendChild(dirInp);
        addBar.appendChild(confirmBtn);
        wrap.appendChild(addBar);
      }

      const secHdr = mk(doc, 'div', 'ag-cs-pd-sec-hdr');
      const secLeft = mk(doc, 'div', 'ag-cs-pd-sec-left');
      secLeft.appendChild(mk(doc, 'span', 'ag-cs-pd-sec-title', isZh ? '\u5de5\u4f5c\u533a\u9879\u76ee' : 'Workspace Projects'));
      const countEl = mk(doc, 'span', 'ag-cs-pd-sec-sub', '');
      currentCountEl = countEl;
      secLeft.appendChild(countEl);
      secHdr.appendChild(secLeft);

      const secRight = mk(doc, 'div', 'ag-cs-pd-sec-right');
      const devSegHost = mk(doc, 'div');
      devSegHost.hidden = true;
      secRight.appendChild(devSegHost);

      const sortSeg = mk(doc, 'div', 'ag-cs-pd-sort-seg');
      sortSeg.setAttribute('role', 'group');
      const sortDefs = [
        ['last_updated', isZh ? '\u6700\u8fd1\u66f4\u65b0' : 'Updated'],
        ['last_prompt', isZh ? '\u6700\u8fd1\u63d0\u793a\u8bcd' : 'Last Prompt'],
        ['custom', isZh ? '\u624b\u52a8\u6392\u5e8f' : 'Manual'],
      ];
      const pillEls = [];
      syncSortPills = () => {
        const curMode = readHostFolderSortMode(doc);
        for (const [mKey, btnEl] of pillEls) {
          if (mKey === curMode) btnEl.setAttribute('data-active', '1');
          else btnEl.removeAttribute('data-active');
        }
      };
      for (const [mKey, mLbl] of sortDefs) {
        const pill = mk(doc, 'button', 'ag-cs-pd-sort-pill', mLbl);
        pill.type = 'button';
        pill.setAttribute('data-sort-mode', mKey);
        pill.addEventListener('click', () => {
          setHostFolderSortMode(doc, mKey, cachedProjects.map(resolveProjectOrderKey));
          syncSortPills();
          cachedProjects = sortProjectsForCurrentMode(cachedProjects);
          renderGrid(gridHost);
        });
        pillEls.push([mKey, pill]);
        sortSeg.appendChild(pill);
      }
      syncSortPills();
      secRight.appendChild(sortSeg);
      secHdr.appendChild(secRight);
      wrap.appendChild(secHdr);

      const gridHost = mk(doc, 'div');
      wrap.appendChild(gridHost);
      searchInp.addEventListener('input', () => { queryText = searchInp.value; renderGrid(gridHost); });

      await loadProjects();
      const devGroups = collectDeviceGroups();
      if (devGroups.length >= 2) {
        devSegHost.hidden = false;
        const allText = isZh ? '\u5168\u90e8\u8bbe\u5907' : 'All devices';
        const onlyText = isZh ? '\u4ec5\u9009' : 'Only';
        const devLabelMap = new Map(devGroups);
        selectedLocs = normalizeDrawerLocs(selectedLocs, devGroups);

        const formatDrawerDevSummary = (withCount) => {
          if (selectedLocs.length === 0) return withCount ? `${allText} (${devGroups.length})` : allText;
          return selectedLocs.map((id) => devLabelMap.get(id) || id).join(' + ');
        };

        const applyDrawerLocs = (nextRaw) => {
          selectedLocs = normalizeDrawerLocs(nextRaw, devGroups);
          try { getWbChatApi()?.setSelectedDevices?.(selectedLocs); } catch {}
          if (typeof syncDevSelectBtn === 'function') syncDevSelectBtn();
          renderGrid(gridHost);
        };

        const toggleDrawerLoc = (locId) => {
          if (!locId || locId === 'all') { applyDrawerLocs([]); return; }
          if (selectedLocs.length === 0) applyDrawerLocs([locId]);
          else if (selectedLocs.includes(locId)) applyDrawerLocs(selectedLocs.filter((x) => x !== locId));
          else applyDrawerLocs([...selectedLocs, locId]);
        };

        const trig = mk(doc, 'button', 'ag-wb-dev-select ag-cs-pd-dev-select');
        trig.type = 'button';
        trig.setAttribute('aria-haspopup', 'menu');
        trig.setAttribute('data-testid', 'prism-wb-pd-device-select');
        let popOpen = false;

        syncDevSelectBtn = () => {
          trig.replaceChildren();
          const allMode = selectedLocs.length === 0;
          const onlyLocal = !allMode && selectedLocs.length === 1 && selectedLocs[0] === 'local';
          const onlyRemote = !allMode && selectedLocs.every((id) => id !== 'local');
          trig.setAttribute('data-scope', allMode ? 'all' : onlyLocal ? 'local' : onlyRemote ? 'remote' : 'multi');
          if (onlyRemote) trig.setAttribute('data-remote', '1');
          else trig.removeAttribute('data-remote');
          if (popOpen) trig.setAttribute('data-open', '1');
          else trig.removeAttribute('data-open');
          trig.title = formatDrawerDevSummary(true);

          const left = mk(doc, 'span', 'ag-wb-dev-sel-l');
          const ico = mk(doc, 'span', 'ag-wb-dev-ico');
          ico.appendChild(makeDevIconSvg(doc, allMode || selectedLocs.length > 1 ? 'devices' : onlyLocal ? 'laptop' : 'monitor', 12));
          left.appendChild(ico);
          left.appendChild(mk(doc, 'span', 'ag-wb-dev-sel-txt', formatDrawerDevSummary(false)));
          trig.appendChild(left);

          const right = mk(doc, 'span', 'ag-wb-dev-sel-r');
          const selCnt = allMode ? devGroups.length : selectedLocs.length;
          right.appendChild(mk(doc, 'span', 'ag-wb-dev-badge', `${selCnt}/${devGroups.length}`));
          const chev = mk(doc, 'span', 'ag-wb-dev-chev');
          chev.appendChild(makeDevIconSvg(doc, 'chevDown', 11.5));
          right.appendChild(chev);
          trig.appendChild(right);
        };

        const openDrawerDevPop = () => {
          if (popOpen) { closeDrawerDevPop(); return; }
          closeDrawerDevPop();
          popOpen = true;
          trig.setAttribute('data-open', '1');
          const pop = mk(doc, 'div', 'ag-wb-dev-pop');
          pop.setAttribute('role', 'menu');
          pop.setAttribute('data-ag-prism-owned', '1');
          pop.setAttribute('data-ag-no-i18n', '1');
          pop.setAttribute('data-testid', 'prism-wb-pd-device-menu');

          const paintRows = () => {
            pop.replaceChildren();
            const mkOptRow = (id, label, iconKind, isAct, isRemote, extraEl, onPick) => {
              const btn = mk(doc, 'button', 'ag-wb-chat-dev-opt');
              btn.type = 'button';
              btn.setAttribute('role', 'menuitemcheckbox');
              btn.setAttribute('aria-checked', isAct ? 'true' : 'false');
              btn.setAttribute('data-active', isAct ? '1' : '0');
              btn.setAttribute('data-device-id', id);
              if (isRemote) btn.setAttribute('data-remote', '1');
              const l = mk(doc, 'span', 'ag-wb-chat-dev-opt-left');
              const tile = mk(doc, 'span', 'ag-wb-dev-opt-ico');
              tile.appendChild(makeDevIconSvg(doc, iconKind, 12.5));
              l.appendChild(tile);
              l.appendChild(mk(doc, 'span', '', label));
              btn.appendChild(l);
              const r = mk(doc, 'span', 'ag-wb-chat-dev-opt-r');
              if (extraEl) r.appendChild(extraEl);
              const chk = mk(doc, 'span', 'ag-wb-dev-chk');
              chk.setAttribute('data-checked', isAct ? '1' : '0');
              if (isAct) chk.appendChild(makeDevIconSvg(doc, 'check', 10.5));
              r.appendChild(chk);
              btn.appendChild(r);
              btn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                onPick();
                paintRows();
              });
              pop.appendChild(btn);
            };

            mkOptRow('all', allText, 'devices', selectedLocs.length === 0, false, mk(doc, 'span', 'ag-wb-dev-opt-cnt', String(devGroups.length)), () => applyDrawerLocs([]));
            pop.appendChild(mk(doc, 'div', 'ag-wb-dev-pop-sep'));

            for (const [dKey, dLbl] of devGroups) {
              const isRem = dKey !== 'local';
              const onlyBtn = mk(doc, 'span', 'ag-wb-dev-only', onlyText);
              onlyBtn.setAttribute('data-role', 'only-device');
              onlyBtn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                applyDrawerLocs([dKey]);
                paintRows();
              });
              mkOptRow(dKey, dLbl, isRem ? 'monitor' : 'laptop', selectedLocs.includes(dKey), isRem, onlyBtn, () => toggleDrawerLoc(dKey));
            }
          };

          paintRows();
          doc.body.appendChild(pop);
          const rect = trig.getBoundingClientRect ? trig.getBoundingClientRect() : null;
          const popW = Math.max(220, rect ? Math.round(rect.width) : 220);
          pop.style.width = `${popW}px`;
          const pr = pop.getBoundingClientRect ? pop.getBoundingClientRect() : { width: popW, height: 120 };
          const vw = (typeof window !== 'undefined' && window.innerWidth) || 1280;
          const vh = (typeof window !== 'undefined' && window.innerHeight) || 800;
          let left = rect ? rect.left : 24;
          let top = rect ? rect.bottom + 5 : 84;
          if (left + pr.width > vw - 12) left = Math.max(8, (rect ? rect.right : vw - 12) - pr.width);
          if (top + pr.height > vh - 12 && rect) top = Math.max(8, rect.top - pr.height - 5);
          pop.style.left = `${Math.round(left)}px`;
          pop.style.top = `${Math.round(top)}px`;

          const onOut = (ev) => {
            if (!ev || !ev.target) return;
            if (pop.contains(ev.target) || trig.contains(ev.target)) return;
            closeDrawerDevPop();
          };
          const onKey = (ev) => {
            if (ev && ev.key === 'Escape') closeDrawerDevPop();
          };
          doc.addEventListener?.('pointerdown', onOut, true);
          doc.addEventListener?.('keydown', onKey, true);
          drawerDevPopCleanup = () => {
            popOpen = false;
            trig.removeAttribute('data-open');
            doc.removeEventListener?.('pointerdown', onOut, true);
            doc.removeEventListener?.('keydown', onKey, true);
            try { pop.remove(); } catch {}
          };
        };

        trig.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          openDrawerDevPop();
        });
        syncDevSelectBtn();
        devSegHost.appendChild(trig);
      }
      renderGrid(gridHost);
    }

    async function renderProjectDetail(proj) {
      closeDrawerDevPop();
      wrap.replaceChildren();
      const head = mk(doc, 'div', 'ag-cs-pd-head');
      const backBtn = mk(doc, 'button', 'ag-cs-wb-btn', isZh ? '\u2190 \u8fd4\u56de\u9879\u76ee\u5217\u8868' : '\u2190 Back to Projects');
      backBtn.type = 'button';
      backBtn.addEventListener('click', renderList);
      const acts = mk(doc, 'div', 'ag-cs-pd-actions');
      if (proj.isNative && proj.id) {
        const enterBtn = mk(doc, 'button', 'ag-cs-wb-btn', isZh ? '\u8fdb\u5165\u9879\u76ee' : 'Open Project');
        enterBtn.type = 'button';
        enterBtn.addEventListener('click', () => enterProjectInSidebar(doc, proj));
        acts.appendChild(enterBtn);
      }
      if (proj.dir) {
        const openBtn = mk(doc, 'button', 'ag-cs-wb-btn', isZh ? '\u8d44\u6e90\u7ba1\u7406\u5668 \u2197' : 'Open Folder \u2197');
        openBtn.type = 'button';
        openBtn.addEventListener('click', () => { void callRpc('overview-open-dir', { dir: proj.dir }); });
        acts.appendChild(openBtn);
      }
      if (!proj.isNative) {
        const delBtn = mk(doc, 'button', 'ag-cs-wb-btn', isZh ? '\u79fb\u9664\u9879\u76ee' : 'Remove');
        delBtn.type = 'button';
        delBtn.addEventListener('click', async () => {
          await callRpc('projects-remove', { dir: proj.dir });
          renderList();
        });
        acts.appendChild(delBtn);
      }
      head.appendChild(backBtn);
      head.appendChild(acts);
      wrap.appendChild(head);

      const info = mk(doc, 'div');
      info.appendChild(mk(doc, 'h1', 'ag-cs-pd-title', proj.name));
      info.appendChild(mk(doc, 'div', 'ag-cs-pd-path', (proj.dir || '').replace(/\\/g, '/')));
      wrap.appendChild(info);

      const edCard = mk(doc, 'div', 'ag-cs-pd-editor-card');
      const loaded = await callRpc('projects-read-agents', { dir: proj.dir });
      const existsNow = Boolean(loaded?.exists);
      const edHdr = mk(doc, 'div', 'ag-cs-pd-sec-hdr');
      edHdr.style.marginTop = '0';
      edHdr.appendChild(mk(doc, 'span', 'ag-cs-pd-sec-title', 'AGENTS.md'));
      const existBadge = mk(
        doc,
        'span',
        'ag-cs-pd-sec-sub',
        existsNow
          ? (isZh ? '\u5df2\u5b58\u5728\uff0c\u53ef\u76f4\u63a5\u7f16\u8f91\u4fdd\u5b58' : 'Existing file')
          : (isZh ? '\u5c1a\u672a\u521b\u5efa\uff0c\u4fdd\u5b58\u5373\u76f4\u63a5\u5728\u9879\u76ee\u6839\u76ee\u5f55\u751f\u6210 AGENTS.md' : 'Not created yet — saving creates AGENTS.md in project root')
      );
      edHdr.appendChild(existBadge);
      edCard.appendChild(edHdr);
      const ta = mk(doc, 'textarea', 'ag-cs-pd-editor-ta');
      ta.placeholder = isZh ? '# AGENTS.md\n\n\u5728\u6b64\u7f16\u5199\u9879\u76ee\u7ea7 Agent \u89c4\u5219\u4e0e\u5de5\u4f5c\u7ea6\u5b9a...' : '# AGENTS.md\n\nWrite project-level agent instructions here...';
      ta.value = String(loaded?.content || '');
      edCard.appendChild(ta);

      const saveRow = mk(doc, 'div', 'ag-cs-inline-edit-acts');
      const statusEl = mk(doc, 'span', 'ag-cs-pd-sec-sub', '');
      statusEl.style.marginRight = 'auto';
      const saveBtn = mk(
        doc,
        'button',
        'ag-cs-wb-btn',
        existsNow ? (isZh ? '\u4fdd\u5b58 AGENTS.md' : 'Save AGENTS.md') : (isZh ? '\u521b\u5efa\u5e76\u4fdd\u5b58 AGENTS.md' : 'Create & Save AGENTS.md')
      );
      saveBtn.type = 'button';
      saveBtn.setAttribute('data-primary', '1');
      saveBtn.addEventListener('click', async () => {
        const r = await callRpc('projects-save-agents', { dir: proj.dir, content: ta.value });
        if (r?.ok) {
          statusEl.textContent = isZh ? '\u5df2\u4fdd\u5b58' : 'Saved';
          existBadge.textContent = isZh ? '\u5df2\u5b58\u5728\uff0c\u53ef\u76f4\u63a5\u7f16\u8f91\u4fdd\u5b58' : 'Existing file';
          saveBtn.textContent = isZh ? '\u4fdd\u5b58 AGENTS.md' : 'Save AGENTS.md';
        } else {
          statusEl.textContent = isZh ? '\u4fdd\u5b58\u5931\u8d25' : 'Save failed';
        }
      });
      saveRow.appendChild(statusEl);
      saveRow.appendChild(saveBtn);
      edCard.appendChild(saveRow);
      wrap.appendChild(edCard);
    }

    renderList();
  }

  function syncProjectsNav(doc) {
    if (!isOn(activeCfg, 'wbProjects', true)) {
      try { doc.getElementById(PROJ_NAV_ID)?.remove(); } catch {}
      try { doc.getElementById(PROJ_DRAWER_ID)?.remove(); } catch {}
      return;
    }
    const autoBtn = doc.querySelector('[data-testid="automations-button"]');
    if (!autoBtn || !autoBtn.parentElement) return;
    const newConvBtn = doc.querySelector('[data-testid="new-conversation-button"]');
    let navParent = autoBtn.parentElement;
    if (newConvBtn && !navParent.contains(newConvBtn)) {
      let p = navParent.parentElement;
      while (p && !p.contains(newConvBtn) && p !== doc.body) p = p.parentElement;
      if (p && p.contains(newConvBtn)) navParent = p;
    }
    const rawAnchor =
      navParent.querySelector('a[href="/customizations"], [data-testid="customizations-button"]') || autoBtn;
    let anchorRow = rawAnchor;
    while (anchorRow && anchorRow.parentElement && anchorRow.parentElement !== navParent) {
      anchorRow = anchorRow.parentElement;
    }
    if (!anchorRow || anchorRow.parentElement !== navParent) {
      anchorRow = autoBtn;
      while (anchorRow && anchorRow.parentElement && anchorRow.parentElement !== navParent) {
        anchorRow = anchorRow.parentElement;
      }
    }

    let navBtn = doc.getElementById(PROJ_NAV_ID);
    if (
      navBtn &&
      anchorRow &&
      anchorRow.parentElement === navParent &&
      navBtn.parentElement === navParent &&
      navBtn.previousElementSibling === anchorRow
    ) {
      return;
    }
    doc.querySelectorAll('button[data-ag-prism-owned="1"] .ag-cs-proj-nav-chev').forEach((ch) => {
      const btn = ch.closest('button');
      if (btn && btn.id !== PROJ_NAV_ID) try { btn.remove(); } catch {}
    });
    if (!navBtn) {
      const SVG_NS = 'http://www.w3.org/2000/svg';
      const isZh = /^zh/i.test(String(doc.documentElement?.getAttribute('data-ag-cs-lang') || navigator.language || 'zh'));
      navBtn = doc.createElement('button');
      navBtn.id = PROJ_NAV_ID;
      navBtn.type = 'button';
      navBtn.className = autoBtn.className;
      navBtn.setAttribute('data-ag-prism-owned', '1');
      navBtn.setAttribute('data-ag-no-i18n', '1');

      const iconWrap = mk(doc, 'span', 'shrink-0 flex items-center');
      const iconSvg = doc.createElementNS(SVG_NS, 'svg');
      iconSvg.setAttribute('width', '16');
      iconSvg.setAttribute('height', '16');
      iconSvg.setAttribute('viewBox', '0 0 24 24');
      iconSvg.setAttribute('fill', 'none');
      iconSvg.setAttribute('stroke', 'currentColor');
      iconSvg.setAttribute('stroke-width', '1.75');
      iconSvg.setAttribute('stroke-linecap', 'round');
      iconSvg.setAttribute('stroke-linejoin', 'round');
      for (const [x, y] of [['3', '3'], ['13.5', '3'], ['3', '13.5'], ['13.5', '13.5']]) {
        const cell = doc.createElementNS(SVG_NS, 'rect');
        cell.setAttribute('x', x); cell.setAttribute('y', y);
        cell.setAttribute('width', '7.5'); cell.setAttribute('height', '7.5'); cell.setAttribute('rx', '1.8');
        iconSvg.appendChild(cell);
      }
      iconWrap.appendChild(iconSvg);

      const lbl = mk(doc, 'span', 'truncate', isZh ? '\u9879\u76ee' : 'Projects');

      const chevSvg = doc.createElementNS(SVG_NS, 'svg');
      chevSvg.setAttribute('class', 'ag-cs-proj-nav-chev');
      chevSvg.setAttribute('viewBox', '0 0 12 12');
      chevSvg.setAttribute('fill', 'none');
      const cp = doc.createElementNS(SVG_NS, 'path');
      cp.setAttribute('d', 'M4.5 2.75 7.75 6 4.5 9.25');
      cp.setAttribute('stroke', 'currentColor');
      cp.setAttribute('stroke-width', '1.5');
      cp.setAttribute('stroke-linecap', 'round');
      cp.setAttribute('stroke-linejoin', 'round');
      chevSvg.appendChild(cp);

      navBtn.appendChild(iconWrap);
      navBtn.appendChild(lbl);
      navBtn.appendChild(chevSvg);
      navBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openProjectsDrawer(doc);
      });
    }
    if (
      anchorRow &&
      anchorRow.parentElement === navParent &&
      (navBtn.parentElement !== navParent || navBtn.previousElementSibling !== anchorRow)
    ) {
      anchorRow.insertAdjacentElement('afterend', navBtn);
    }
  }

  // 4. Customizations / Skills Page Bar
  function syncCustomizationsBar(doc) {
    if (!isOn(activeCfg, 'wbCustomizations', true)) {
      try { doc.getElementById(CUST_BAR_ID)?.remove(); } catch {}
      return;
    }
    const page = doc.querySelector('[data-testid="customizations-page"], [data-testid="skills-page"]');
    if (!page || doc.getElementById(CUST_BAR_ID)) return;
    const bar = mk(doc, 'div');
    bar.id = CUST_BAR_ID;
    bar.setAttribute('data-ag-prism-owned', '1');
    bar.setAttribute('data-ag-no-i18n', '1');
    const nameInp = mk(doc, 'input', 'ag-cs-pd-inp');
    nameInp.placeholder = 'New skill slug (e.g. my-helper)';
    const addBtn = mk(doc, 'button', 'ag-cs-wb-btn', '+ Create Skill');
    addBtn.type = 'button';
    addBtn.setAttribute('data-primary', '1');
    const msg = mk(doc, 'span', '', '');
    msg.style.fontSize = '11px';
    addBtn.addEventListener('click', async () => {
      if (!nameInp.value.trim()) return;
      const r = await callRpc('skills-create', { name: nameInp.value.trim() });
      msg.textContent = r?.ok ? `Created: ${r.slug}` : 'Invalid name';
      if (r?.ok) nameInp.value = '';
    });
    bar.appendChild(nameInp);
    bar.appendChild(addBtn);
    bar.appendChild(msg);
    page.insertBefore(bar, page.firstChild);
  }

  function onWindowResize() {
    if (resizeRaf) return;
    const run = () => {
      resizeRaf = 0;
      if (destroyed) return;
      const doc = getDoc();
      const view = doc && doc.getElementById(PROJ_DRAWER_ID);
      if (view) positionProjectsView(doc, view);
    };
    if (typeof requestAnimationFrame === 'function') resizeRaf = requestAnimationFrame(run);
    else run();
  }

  function onKeyDown(ev) {
    if (ev.key !== 'Escape') return;
    if (projDrag) {
      ev.preventDefault?.();
      cancelProjDrag();
      return;
    }
    const doc = getDoc();
    const view = doc && doc.getElementById(PROJ_DRAWER_ID);
    if (!view) return;
    const tag = String(ev.target?.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    closeProjectsView(doc);
  }

  function isChatOnlyMuts(muts) {
    if (!muts || !muts.length) return false;
    const seen = new WeakMap();
    for (let i = 0; i < muts.length; i++) {
      const t = muts[i].target;
      if (!t || t.nodeType !== 1) return false;
      let hit = seen.get(t);
      if (hit === undefined) { hit = Boolean(t.closest?.('[data-testid="conversation-view"], [data-markdown-root]')); seen.set(t, hit); }
      if (!hit) return false;
    }
    return true;
  }

  function runSync() {
    syncTimer = null;
    if (destroyed || !activeCfg || isMutating) return;
    const doc = getDoc();
    if (!doc || doc.hidden) return;
    isMutating = true;
    try {
      syncProjectsNav(doc);
      syncCustomizationsBar(doc);
      const pv = doc.getElementById(PROJ_DRAWER_ID);
      if (pv) positionProjectsView(doc, pv);
      if (isOn(activeCfg, 'wbDragMention', true)) {
        const nav = doc.querySelector('[role="navigation"], .bg-sidebar');
        if (nav) {
          nav.querySelectorAll('[data-testid="conversation-row-sidebar"]').forEach((r) => {
            if (r.getAttribute('draggable') !== 'true') r.setAttribute('draggable', 'true');
          });
        }
      }
    } finally {
      isMutating = false;
    }
  }

  function scheduleSync() {
    if (destroyed || isMutating || syncTimer) return;
    syncTimer = setTimeout(runSync, 350);
  }

  function sync(cfg) {
    destroyed = false;
    activeCfg = Object.assign({}, cfg || {});
    const anyOn =
      isOn(activeCfg, 'wbInlineUndo', true) ||
      isOn(activeCfg, 'wbDragMention', true) ||
      isOn(activeCfg, 'wbProjects', true) ||
      isOn(activeCfg, 'wbCustomizations', true);
    if (!anyOn) {
      destroy();
      return false;
    }
    const doc = getDoc();
    if (!doc) return false;
    const rawTone = String(activeCfg.wbRemoteAccent || 'cyan');
    const tone = ['cyan', 'accent', 'violet', 'amber', 'emerald', 'muted'].includes(rawTone) ? rawTone : 'cyan';
    if (doc.documentElement && doc.documentElement.getAttribute('data-ag-wb-remote-tone') !== tone) {
      doc.documentElement.setAttribute('data-ag-wb-remote-tone', tone);
    }
    ensureStyle(doc);
    if (!listenersBound) {
      doc.addEventListener('click', onDocumentClick, true);
      doc.addEventListener('keydown', onKeyDown, true);
      doc.addEventListener('pointerdown', onProjPointerDown, true);
      doc.addEventListener('dragstart', onDragStart, true);
      doc.addEventListener('dragover', onDragOver, true);
      doc.addEventListener('dragleave', onDragLeave, true);
      doc.addEventListener('drop', onDrop, true);
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('blur', cancelProjDrag, false);
        window.addEventListener('resize', onWindowResize);
      }
      listenersBound = true;
    }
    const onMut = (muts) => { if (!isMutating && !doc.hidden && !isChatOnlyMuts(muts)) scheduleSync(); };
    const bus = G.__agDomBus || G.__agPrismDomBus;
    if (!busUnsub && !mo && bus && typeof bus.subscribe === 'function') { busUnsub = bus.subscribe(onMut, { priority: 'low', throttleMs: 350, skipProse: true }); }
    else if (!busUnsub && !mo && typeof MutationObserver === 'function' && doc.body) { mo = new MutationObserver(onMut); mo.observe(doc.body, { childList: true, subtree: true }); }
    runSync();
    return true;
  }

  function destroy() {
    destroyed = true;
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    if (resizeRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(resizeRaf); resizeRaf = 0; }
    if (busUnsub) { try { busUnsub(); } catch {} busUnsub = null; }
    if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    pending.clear();
    draggingMention = null;
    cachedReduxStore = null;
    cachedStorageService = null;
    activeProjectsDrawerRefresh = null;
    activeProjectsDrawerReorder = null;
    if (drawerStorageUnsub) {
      try { drawerStorageUnsub(); } catch {}
      drawerStorageUnsub = null;
    }
    suppressClickUntil = 0;
    cancelProjDrag();
    const doc = getDoc();
    if (doc) {
      if (listenersBound) {
        doc.removeEventListener('click', onDocumentClick, true);
        doc.removeEventListener('keydown', onKeyDown, true);
        doc.removeEventListener('pointerdown', onProjPointerDown, true);
        doc.removeEventListener('dragstart', onDragStart, true);
        doc.removeEventListener('dragover', onDragOver, true);
        doc.removeEventListener('dragleave', onDragLeave, true);
        doc.removeEventListener('drop', onDrop, true);
        bindProjDragMoveListeners(false);
        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
          window.removeEventListener('blur', cancelProjDrag, false);
          window.removeEventListener('resize', onWindowResize);
        }
        listenersBound = false;
      }
      try { doc.getElementById(STYLE_ID)?.remove(); } catch {}
      try { doc.getElementById(PROJ_NAV_ID)?.remove(); } catch {}
      try { doc.getElementById(PROJ_DRAWER_ID)?.remove(); } catch {}
      try { doc.getElementById(CUST_BAR_ID)?.remove(); } catch {}
      doc.querySelectorAll('.ag-cs-inline-edit-box,.ag-wb-proj-drag-ghost,.ag-wb-proj-drop-line').forEach((n) => n.remove());
    }
  }

  return {
    sync,
    destroy,
    receiveRpcResponse,
    computeReorderedProjectIds,
    getStatus: () => ({ status: destroyed ? 'destroyed' : 'active' }),
  };
});
