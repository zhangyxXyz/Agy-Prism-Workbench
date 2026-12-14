// Ch30 Craft Light Warm-Stone Palette & Pulse/Vial Shadow DOM Craft Skin (<= 800 lines, 0 innerHTML)
(function (root, factory) {
  const api = factory();
  if (root) root.__agPrismWbCraftThemeCss = api;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismWbCraftThemeCss = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const PULSE_CRAFT_STYLE_ID = 'ag-prism-wb-pulse-craft-css';
  const DOCK_STYLE_ID = 'ag-prism-wb-dock-style-css';
  const CRAFT_DARK = 'html[data-ag-cs-style][data-ag-wb-style="craft"]:not([data-ag-cs-theme="light"]):not([data-ag-wp-tint="1"])';
  const CRAFT_LIGHT = 'html[data-ag-cs-style][data-ag-wb-style="craft"][data-ag-cs-theme="light"]';

  const CRAFT_LIGHT_CSS = [
    `${CRAFT_LIGHT}:not(#_),${CRAFT_LIGHT}:not(#_) > body{--background:#ECEAE4!important;--color-background:#ECEAE4!important;--content:#ECEAE4!important;--body-background:#ECEAE4!important;--_cv:#ECEAE4!important;--shell:#E4E1D9!important;--sidebar:#E4E1D9!important;--color-sidebar:#E4E1D9!important;--ag-cs-sidebar:#E4E1D9!important;--vscode-sideBar-background:#E4E1D9!important;--sidebar-muted:#DCD9D0!important;--sidebar-secondary:#D5D1C7!important;--sidebar-border:rgba(36,32,26,.10)!important;--_ss:#D6D2C7!important;--onyx-selected:#D6D2C7!important;--_sy:inset 0 0 0 1px rgba(36,32,26,.10),0 1px 2px rgba(28,25,21,.05)!important;--_sr:rgba(36,32,26,.055)!important;--_sv:rgba(36,32,26,.07)!important;--_bs:0 1px 2px rgba(28,25,21,.05),inset 0 1px 0 rgba(255,255,255,.35)!important;--card:#F5F3EE!important;--color-card:#F5F3EE!important;--glass:#F5F3EE!important;--_cg:#F5F3EE!important;--_cw:#EDEAE3!important;--_k0:#F5F3EE!important;--_k1:#E5E2DA!important;--_k2:#E0DDD4!important;--_kh:#DCD9D0!important;--_kb:rgba(36,32,26,.12)!important;--_kd:rgba(36,32,26,.11)!important;--ag-cs-panel-bg:#F5F3EE!important;--ag-cs-popover-bg:#F5F3EE!important;--ag-cs-pill-bg:#E2DFD7!important;--ag-cs-hover-wash:rgba(28,25,21,.065)!important;--_aw:rgba(28,25,21,.09)!important;--ag-cs-tonal-0:#E4E1D9!important;--ag-cs-tonal-1:#ECEAE4!important;--ag-cs-tonal-2:#F5F3EE!important;--ag-cs-tonal-3:#E2DFD7!important;--ag-cs-tonal-4:#D9D5CC!important;--_sh:linear-gradient(180deg,rgba(255,255,255,.32),rgba(36,32,26,.02))!important;--_cx:0 6px 20px rgba(28,25,21,.07),0 1px 2px rgba(28,25,21,.05)!important;--ag-prism-b38:rgba(36,32,26,.22)!important;--ag-cs-menu-bg:rgba(245,243,238,.97)!important;--ag-cs-menu-bg-l:rgba(245,243,238,.97)!important;--ag-cs-menu-bd:rgba(36,32,26,.12)!important;--ag-cs-dlg-bg:#ECEAE4!important;--ag-cs-dlg-nav-bg:#E4E1D9!important;--ag-cs-dlg-nav-hov:#DCD9D0!important;--ag-cs-dlg-nav-act:#D5D1C7!important;--ag-sb-bg:#E4E1D9!important;--ag-sb-canvas:#ECEAE4!important;--ag-sb-container:#F5F3EE!important;--ag-sb-tray:#E6E3DB!important;--ag-sb-high:#DDDAD1!important;--ag-sb-popover:rgba(245,243,238,.97)!important;--ag-sb-pill-track:rgba(36,32,26,.085)!important;--ag-sb-pill-thumb:#EFECE5!important;--ag-sb-specular:rgba(255,255,255,.45)!important;--secondary:#E2DFD7!important;--muted:#E6E3DB!important;--color-muted:#E6E3DB!important;--foreground:#1E1D1A!important;--secondary-foreground:#4A4741!important;--muted-foreground:#6E6A62!important;--placeholder:#8A857B!important;--border:rgba(36,32,26,.11)!important;--card-border:rgba(36,32,26,.13)!important;--ag-cs-border-1:rgba(36,32,26,.11)!important;--ag-cs-border-2:rgba(36,32,26,.16)!important;--link:#2864B4!important;}`,
    `${CRAFT_LIGHT} :is([data-testid="conversation-row-sidebar"],.agy-sidebar-row)[data-selected="true"]:not(#_){background-color:#D6D2C7!important;box-shadow:inset 0 0 0 1px rgba(36,32,26,.10),0 1px 2px rgba(28,25,21,.05)!important;}`,
    `${CRAFT_LIGHT}[data-ag-cs-composer="on"] .surface-composer-card:not(#_){background-color:#F5F3EE!important;background-image:linear-gradient(180deg,rgba(255,255,255,.35),transparent 45%)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;z-index:auto!important;border:1px solid rgba(36,32,26,.14)!important;box-shadow:0 6px 20px rgba(28,25,21,.07),inset 0 1px 0 rgba(255,255,255,.6)!important;}`,
    `${CRAFT_LIGHT}[data-ag-cs-composer="on"] .surface-composer-card:focus-within:not(#_){border-color:rgba(36,32,26,.24)!important;box-shadow:0 8px 24px rgba(28,25,21,.10),inset 0 1px 0 rgba(255,255,255,.7)!important;}`,
    `${CRAFT_LIGHT}:not([data-ag-cs-composer="on"]) #antigravity\\.agentSidePanelInputBox:not(#_),${CRAFT_LIGHT}:not([data-ag-cs-composer="on"]) [data-testid="agent-input-box"]:not(#_){background-color:#F5F3EE!important;border-color:rgba(36,32,26,.14)!important;box-shadow:0 6px 20px rgba(28,25,21,.07),inset 0 1px 0 rgba(255,255,255,.6)!important;}`,
    `${CRAFT_DARK} #ag-prism-periodic-picker-root:not(#_){--p2-float-bg:rgba(38,38,36,.985)!important;--p2-glass-bg:rgba(38,38,36,.96)!important;--p2-glass-sheen:linear-gradient(180deg,rgba(255,255,255,.045) 0%,rgba(255,255,255,.01) 30%,rgba(0,0,0,0) 60%)!important;--p2-glass-bd:rgba(255,255,255,.11)!important;--p2-glass-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 18px 42px -14px rgba(0,0,0,.58),0 4px 12px -4px rgba(0,0,0,.38)!important;--p2-float-shadow:0 18px 42px -14px rgba(0,0,0,.62),0 4px 12px -4px rgba(0,0,0,.42)!important;--p2-spot-rgb:236,236,234!important;--p2-hairline:rgba(255,255,255,.10)!important;--p2-rail-line:rgba(255,255,255,.11)!important;--p2-fg:#ECECEA!important;--p2-sub:#B8B7B2!important;--p2-aux-idle:#A8A7A2!important;--p2-dim:#8E8D88!important;--p2-blind-fg:#75746E!important;--p2-blind-num:#595853!important;--p2-blind-hover-bg:rgba(255,255,255,.065)!important;--p2-blind-hover-ring:rgba(255,255,255,.14)!important;--p2-blind-hover-fg:#DCDCD6!important;--p2-near1-bg:rgba(255,255,255,.025)!important;--p2-near1-fg:#9E9D97!important;--p2-near1-num:#787771!important;--p2-near2-fg:#7F7E78!important;--p2-near2-num:#62615C!important;--p2-hover-wash:rgba(255,255,255,.07)!important;--p2-idle-bg:rgba(255,255,255,.04)!important;--p2-idle-hover:rgba(255,255,255,.085)!important;--p2-idle-bevel:rgba(255,255,255,.07)!important;}`,
    `${CRAFT_LIGHT}:not([data-ag-wp-tint="1"]) #ag-prism-periodic-picker-root:not(#_){--p2-float-bg:rgba(245,243,238,.985)!important;--p2-glass-bg:rgba(245,243,238,.965)!important;--p2-glass-sheen:linear-gradient(180deg,rgba(255,255,255,.55) 0%,rgba(245,243,238,.22) 34%,rgba(255,255,255,0) 64%)!important;--p2-glass-bd:rgba(36,32,26,.14)!important;--p2-glass-shadow:inset 0 1px 0 rgba(255,255,255,.72),0 16px 36px -12px rgba(28,25,21,.14),0 2px 8px -2px rgba(28,25,21,.06)!important;--p2-float-shadow:0 16px 38px -12px rgba(28,25,21,.16),0 2px 8px -2px rgba(28,25,21,.07)!important;--p2-spot-rgb:40,100,180!important;--p2-hairline:rgba(36,32,26,.11)!important;--p2-rail-line:rgba(36,32,26,.12)!important;--p2-fg:#1E1D1A!important;--p2-sub:#4A4741!important;--p2-aux-idle:#545049!important;--p2-dim:#6E6A62!important;--p2-blind-fg:#858077!important;--p2-blind-num:#A39E94!important;--p2-blind-hover-bg:rgba(36,32,26,.055)!important;--p2-blind-hover-ring:rgba(36,32,26,.13)!important;--p2-blind-hover-fg:#2D2B27!important;--p2-near1-bg:rgba(36,32,26,.025)!important;--p2-near1-fg:#5B5750!important;--p2-near1-num:#827D74!important;--p2-near2-fg:#7D786F!important;--p2-near2-num:#9B968C!important;--p2-hover-wash:rgba(36,32,26,.055)!important;--p2-idle-bg:rgba(255,254,251,.72)!important;--p2-idle-hover:rgba(255,255,255,.94)!important;--p2-idle-bevel:rgba(255,255,255,.85)!important;}`,
    'html[data-ag-cs-style][data-ag-wb-style="craft"] #ag-prism-periodic-picker-root .ag-pp2d-shell:not(#_)::before{inset:0!important;z-index:-1!important;padding:0!important;opacity:1!important;clip-path:none!important;mask:none!important;-webkit-mask:none!important;background-color:var(--p2-glass-bg)!important;background-image:var(--p2-glass-sheen)!important;}',
    `${CRAFT_LIGHT} #ag-cs-settings-sec .ag-cs-settings-card:not(#_){background-color:#F5F3EE!important;background-image:none!important;border-color:rgba(36,32,26,.11)!important;box-shadow:0 2px 8px rgba(28,25,21,.05)!important;}`,
    `${CRAFT_LIGHT} #ag-cs-settings-sec .ag-cs-subtabs:not(#_),${CRAFT_LIGHT} #ag-cs-settings-sec .ag-cs-seg-group:not([data-ui-kind="switch"]):not(#_){background-color:#E4E1D9!important;border-color:rgba(36,32,26,.11)!important;}`,
    `${CRAFT_LIGHT} #ag-cs-settings-sec .ag-cs-subtab-btn[aria-selected="true"]:not(#_),${CRAFT_LIGHT} #ag-cs-settings-sec .ag-cs-seg-btn[aria-pressed="true"]:not(#_){background-color:#F5F3EE!important;color:#1E1D1A!important;}`,
    'html[data-ag-cs-style] [data-testid="tool-group-collapsible"][aria-expanded="true"] + div :is(button,a,[role="button"]):not([data-ag-diff-chip-file="1"]):not(#_){border-radius:7px!important;transition:background-color .13s ease!important;}',
    'html[data-ag-cs-style]:not([data-ag-cs-theme="light"]) [data-testid="tool-group-collapsible"][aria-expanded="true"] + div :is(button,a,[role="button"]):not([data-ag-diff-chip-file="1"]):hover:not(#_){background-color:rgba(255,255,255,.065)!important;}',
    'html[data-ag-cs-style][data-ag-cs-theme="light"] [data-testid="tool-group-collapsible"][aria-expanded="true"] + div :is(button,a,[role="button"]):not([data-ag-diff-chip-file="1"]):hover:not(#_){background-color:rgba(36,32,26,.06)!important;}',
    'html[data-ag-cs-style] [data-ag-diff-chip="1"]:not(#_){border-radius:6px!important;padding:1.5px 6px!important;}',
    'html[data-ag-cs-style]:not([data-ag-cs-theme="light"]) [data-ag-diff-chip="1"]:hover:not(#_){background-color:rgba(255,255,255,.07)!important;}',
    'html[data-ag-cs-style][data-ag-cs-theme="light"] [data-ag-diff-chip="1"]:hover:not(#_){background-color:rgba(36,32,26,.065)!important;}',
    'html[data-ag-cs-style] [data-ag-diff-chip="1"] :is([data-ag-diff-chip-file="1"],.inline-pill,[data-testid="entity-pill"],[data-testid="diff-line-count"]):not(#_),html[data-ag-cs-style] [data-ag-diff-chip="1"] :is([data-ag-diff-chip-file="1"],.inline-pill,[data-testid="entity-pill"],[data-testid="diff-line-count"]):hover:not(#_),html[data-ag-cs-style] [data-testid="tool-group-collapsible"][aria-expanded="true"] + div :is(button,a,[role="button"],[class*="hover:bg-"]) :is(.inline-pill,[data-testid="entity-pill"]):not(#_),html[data-ag-cs-style] [data-testid="tool-group-collapsible"][aria-expanded="true"] + div :is(button,a,[role="button"],[class*="hover:bg-"]) :is(.inline-pill,[data-testid="entity-pill"]):hover:not(#_){background:transparent!important;background-color:transparent!important;border-color:transparent!important;box-shadow:none!important;}',
    'html[data-ag-cs-style] [data-testid="changed-files-card"] [data-testid="changed-files-card-header"]:not(#_){border-radius:11px 11px 0 0!important;transition:background-color .14s ease!important;}',
    'html[data-ag-cs-style]:not([data-ag-cs-theme="light"]) [data-testid="changed-files-card"] [data-testid="changed-files-card-header"]:hover:not(#_){background-color:rgba(255,255,255,.045)!important;}',
    'html[data-ag-cs-style][data-ag-cs-theme="light"] [data-testid="changed-files-card"] [data-testid="changed-files-card-header"]:hover:not(#_){background-color:rgba(36,32,26,.045)!important;}',
    'html[data-ag-cs-style] [data-testid="changed-files-card"] [data-testid="changed-files-card-file"]:not(#_){border:0!important;border-radius:7px!important;background-color:transparent!important;box-shadow:none!important;transition:background-color .13s ease!important;}',
    'html[data-ag-cs-style]:not([data-ag-cs-theme="light"]) [data-testid="changed-files-card"] [data-testid="changed-files-card-file"]:hover:not(#_){background-color:rgba(255,255,255,.075)!important;}',
    'html[data-ag-cs-style][data-ag-cs-theme="light"] [data-testid="changed-files-card"] [data-testid="changed-files-card-file"]:hover:not(#_){background-color:rgba(36,32,26,.07)!important;}',
    'html[data-ag-cs-style]:not([data-ag-cs-theme="light"]) [data-testid="changed-files-card"] [data-testid="changed-files-card-file"]:active:not(#_){background-color:rgba(255,255,255,.11)!important;}',
    'html[data-ag-cs-style][data-ag-cs-theme="light"] [data-testid="changed-files-card"] [data-testid="changed-files-card-file"]:active:not(#_){background-color:rgba(36,32,26,.10)!important;}',
  ].join('\n');

  const PULSE_CRAFT_SHADOW_CSS = [
    ':host(:not([data-pv-light="1"])),:host(:not([data-pv-light="1"])[data-pv-pal]){--pg:#191918!important;--bg:#212120!important;--cd:#2A2A28!important;--ce:#2E2E2B!important;--c:linear-gradient(180deg,rgba(44,44,41,.97),rgba(34,34,32,.98))!important;--b:rgba(255,255,255,.10)!important;--sp:rgba(255,255,255,.06)!important;--s:0 16px 40px rgba(0,0,0,.44)!important;--sh:rgba(0,0,0,.44)!important;--f:#ECECEA!important;--ch:#D4D3CE!important;--mu:#94938E!important;--lb:#B8B7B2!important;--t:rgba(255,255,255,.08)!important;--d:rgba(255,255,255,.08)!important;--hv:rgba(255,255,255,.08)!important;--ct:rgba(255,255,255,.06)!important;--mn:rgba(38,38,36,.97)!important;--rt:rgba(255,255,255,.16)!important;}',
    ':host(:not([data-pv-light="1"])) #context-card[data-has-quota="1"] .pv-well{background:rgba(255,255,255,.035)!important;border-color:rgba(255,255,255,.08)!important;}',
    ':host([data-pv-light="1"]),:host([data-pv-light="1"][data-pv-preset]){--pg:#E4E1D9!important;--bg:#ECEAE4!important;--cd:#F5F3EE!important;--ce:#EBE8E0!important;--c:#F5F3EE!important;--b:rgba(36,32,26,.13)!important;--sp:rgba(255,255,255,.65)!important;--s:0 2px 6px rgba(28,25,21,.07),0 14px 32px -6px rgba(28,25,21,.13),0 0 0 1px rgba(28,25,21,.06)!important;--sh:rgba(28,25,21,.13)!important;--f:#1E1D1A!important;--ch:#2D2B27!important;--mu:#6E6A62!important;--lb:#4A4741!important;--t:rgba(36,32,26,.085)!important;--d:rgba(36,32,26,.09)!important;--hv:rgba(36,32,26,.06)!important;--ct:#E8E5DC!important;--mn:#F5F3EE!important;--rt:rgba(36,32,26,.20)!important;}',
    ':host([data-pv-light="1"]) .pv-well,:host([data-pv-light="1"][data-pv-preset]) .pv-well{background:#E8E5DC!important;border-color:rgba(36,32,26,.12)!important;}',
    ':host([data-pv-light="1"]) .context-ring::after{background:#F5F3EE!important;}',
  ].join('\n');

  function syncPulseCraftStyle(doc, enabled) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return;
    try {
      const hosts = doc.querySelectorAll('#ag-prism-pulse-bar, #ag-pulse-status-bar, [data-ag-prism-pulse-bar="true"], [data-ag-pulse-bar="true"]');
      for (let i = 0; i < hosts.length; i++) {
        const sr = hosts[i]?.shadowRoot;
        if (!sr) continue;
        let st = sr.getElementById ? sr.getElementById(PULSE_CRAFT_STYLE_ID) : sr.querySelector(`#${PULSE_CRAFT_STYLE_ID}`);
        if (!enabled) {
          if (st) try { st.remove(); } catch {}
          continue;
        }
        if (!st) {
          st = doc.createElement('style');
          st.id = PULSE_CRAFT_STYLE_ID;
          st.setAttribute('data-ag-prism-owned', '1');
          st.textContent = PULSE_CRAFT_SHADOW_CSS;
          sr.appendChild(st);
        } else {
          if (st.textContent !== PULSE_CRAFT_SHADOW_CSS) st.textContent = PULSE_CRAFT_SHADOW_CSS;
          if (sr.lastElementChild && sr.lastElementChild !== st) sr.appendChild(st);
        }
      }
    } catch {}
  }

  const DOCK_CRAFT_SHADOW_CSS = [
    ':host(:not([data-theme="light"])){--rail-bg:#191918!important;--dock-bg:rgba(33,33,32,.95)!important;--dock-solid:#212120!important;--group-bg:#2A2A28!important;--group-hover:#2F2F2C!important;--recessed:#232321!important;--recessed-focus:#1F1F1D!important;--ink-primary:#ECECEA!important;--ink-secondary:#B8B7B2!important;--ink-muted:#8E8D88!important;--seg-active-bg:#363633!important;--seg-active-ink:#ECECEA!important;--seg-active-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 1px 2px rgba(0,0,0,.30)!important;--hairline:rgba(255,255,255,.09)!important;--hairline-strong:rgba(255,255,255,.16)!important;--dock-shadow:0 20px 56px rgba(0,0,0,.48),-1px 0 0 rgba(255,255,255,.08)!important;--prism-top-sheen:linear-gradient(90deg,transparent 8%,rgba(255,255,255,.18) 50%,transparent 92%)!important;--sheen-opacity:.22!important;}',
    ':host(:not([data-theme="light"])[data-accent="follow"]){--accent:#6CA6F0!important;--accent-soft:rgba(108,166,240,.15)!important;--accent-edge:rgba(108,166,240,.55)!important;--ink-on-accent:#141413!important;--prism-blade:#6CA6F0!important;--prism-blade-glow:rgba(108,166,240,.30)!important;}',
    ':host(:not([data-theme="light"])) .prism-dock[data-active-tab="wallpaper"]{--dock-bg:rgba(28,28,26,.96)!important;--dock-solid:#1C1C1A!important;--group-bg:#252523!important;--recessed:#1E1E1C!important;}',
    ':host([data-theme="light"]){--rail-bg:#E4E1D9!important;--dock-bg:rgba(236,234,228,.96)!important;--dock-solid:#ECEAE4!important;--group-bg:#F5F3EE!important;--group-hover:#EDEAE3!important;--recessed:#E5E2DA!important;--recessed-focus:#E0DDD4!important;--ink-primary:#1E1D1A!important;--ink-secondary:#4A4741!important;--ink-muted:#6E6A62!important;--seg-active-bg:#F5F3EE!important;--seg-active-ink:#1E1D1A!important;--seg-active-shadow:0 1px 2px rgba(28,25,21,.08),0 0 0 1px rgba(36,32,26,.09),inset 0 1px 0 rgba(255,255,255,.75)!important;--hairline:rgba(36,32,26,.11)!important;--hairline-strong:rgba(36,32,26,.17)!important;--dock-shadow:0 18px 48px rgba(28,25,21,.14),-1px 0 0 rgba(36,32,26,.10)!important;--prism-top-sheen:linear-gradient(90deg,transparent 8%,rgba(40,100,180,.30) 50%,transparent 92%)!important;--sheen-opacity:.32!important;}',
    ':host([data-theme="light"][data-accent="follow"]){--accent:#2864B4!important;--accent-soft:rgba(40,100,180,.12)!important;--accent-edge:rgba(40,100,180,.60)!important;--ink-on-accent:#FAF9F5!important;--prism-blade:#2864B4!important;--prism-blade-glow:rgba(40,100,180,.26)!important;}',
    ':host([data-theme="light"]) .prism-dock[data-active-tab="wallpaper"]{--dock-bg:rgba(230,227,219,.96)!important;--dock-solid:#E6E3DB!important;--group-bg:#F2EFE8!important;--recessed:#DDDAD1!important;}',
  ].join('\n');

  const DOCK_CYBER_SHADOW_CSS = [
    ':host(:not([data-theme="light"])){--rail-bg:#0D111A!important;--dock-bg:rgba(16,21,33,.93)!important;--dock-solid:#101521!important;--group-bg:rgba(25,33,50,.90)!important;--group-hover:rgba(33,43,66,.94)!important;--recessed:#121826!important;--recessed-focus:#0C101B!important;--hairline:rgba(148,184,255,.11)!important;--hairline-strong:rgba(148,184,255,.20)!important;--dock-shadow:0 24px 64px rgba(2,6,18,.68),-1px 0 0 rgba(102,157,246,.18)!important;--prism-top-sheen:linear-gradient(90deg,transparent 4%,rgba(102,157,246,.82) 32%,rgba(167,139,250,.88) 64%,transparent 96%)!important;--sheen-opacity:.52!important;}',
    ':host(:not([data-theme="light"])[data-accent="follow"]){--accent:#669DF6!important;--accent-soft:rgba(102,157,246,.18)!important;--accent-edge:rgba(139,92,246,.72)!important;--ink-on-accent:#0B101B!important;--prism-blade:linear-gradient(180deg,#93C5FD 0%,#669DF6 48%,#A78BFA 100%)!important;--prism-blade-glow:rgba(102,157,246,.62)!important;}',
    ':host([data-theme="light"]){--rail-bg:#EAF0FA!important;--dock-bg:rgba(242,246,253,.94)!important;--dock-solid:#F2F6FD!important;--group-bg:rgba(255,255,255,.95)!important;--group-hover:#F4F8FF!important;--recessed:#E7EEF9!important;--recessed-focus:#DDE7F7!important;--hairline:rgba(37,99,235,.12)!important;--hairline-strong:rgba(37,99,235,.22)!important;--dock-shadow:0 20px 54px rgba(15,23,42,.15),-1px 0 0 rgba(37,99,235,.14)!important;}',
    ':host([data-theme="light"][data-accent="follow"]){--accent:#2563EB!important;--accent-soft:rgba(37,99,235,.13)!important;--accent-edge:rgba(124,58,237,.74)!important;--ink-on-accent:#FFFFFF!important;--prism-blade:linear-gradient(180deg,#60A5FA 0%,#2563EB 48%,#7C3AED 100%)!important;--prism-blade-glow:rgba(37,99,235,.48)!important;}',
  ].join('\n');

  function syncDockStyle(doc, styleMode) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return;
    try {
      const mode = styleMode === 'craft' || styleMode === 'cyber' ? styleMode : '';
      const css = mode === 'craft' ? DOCK_CRAFT_SHADOW_CSS : mode === 'cyber' ? DOCK_CYBER_SHADOW_CSS : '';
      const hosts = doc.querySelectorAll('[data-testid="ag-prism-dock-host"]');
      for (let i = 0; i < hosts.length; i++) {
        const host = hosts[i];
        const sr = host?.shadowRoot;
        if (mode) host?.setAttribute?.('data-wb-style', mode);
        else host?.removeAttribute?.('data-wb-style');
        if (!sr) continue;
        let st = sr.getElementById ? sr.getElementById(DOCK_STYLE_ID) : sr.querySelector(`#${DOCK_STYLE_ID}`);
        if (!css) {
          if (st) try { st.remove(); } catch {}
          continue;
        }
        if (!st) {
          st = doc.createElement('style');
          st.id = DOCK_STYLE_ID;
          st.setAttribute('data-ag-prism-owned', '1');
          st.textContent = css;
          sr.appendChild(st);
        } else {
          if (st.textContent !== css) st.textContent = css;
          if (sr.lastElementChild && sr.lastElementChild !== st) sr.appendChild(st);
        }
      }
    } catch {}
  }

  return { PULSE_CRAFT_STYLE_ID, DOCK_STYLE_ID, CRAFT_LIGHT_CSS, PULSE_CRAFT_SHADOW_CSS, DOCK_CRAFT_SHADOW_CSS, DOCK_CYBER_SHADOW_CSS, syncPulseCraftStyle, syncDockStyle };
});
