// Ch32 Overview Panel Stylesheet Constants (100% ASCII CSS, <= 800 lines)
(function (root, factory) {
  const api = factory();
  if (root) root.__agPrismWbOverviewCss = api;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismWbOverviewCss = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const HOST_ID = 'ag-prism-wb-overview-cards';
  const MODAL_ID = 'ag-prism-wb-agents-modal';
  const TIP_ID = 'ag-prism-wb-ov-tip';
  const MENU_ID = 'ag-prism-wb-ov-ctx-menu';
  const SC = '[data-testid="overview-panel"][data-ag-ov-enhanced="1"] [data-ag-ov-shortcuts="1"]';
  const LT = 'html[data-ag-cs-theme="light"]';
  const FG = 'var(--foreground,#F2F2F5)';
  const MF = 'var(--muted-foreground,#94A3B8)';
  const MONO = 'var(--font-mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace)';
  const BR = 'button[data-testid^="overview-panel-row-"]';

  const CSS_TEXT = [
    'html[data-ag-cs-style] [data-testid="overview-panel"]:not([data-ag-ov-enhanced="1"]):not(#_){opacity:0!important;}',
    'html[data-ag-cs-style] [data-testid="overview-panel-host-gutter"]:not(#_){width:376px!important;max-width:calc(100% - 16px)!important;background:transparent!important;background-color:transparent!important;background-image:none!important;border:0!important;border-left:0!important;border-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}',
    'html[data-ag-cs-style] [data-testid="overview-panel-host-gutter"] > div:not(#_),html[data-ag-cs-style] [data-testid="overview-panel-host-gutter"] > div > div:not(#_),html[data-ag-cs-style] [data-ag-cs-overview-shell="1"]:not(#_),html[data-ag-cs-style] .animate-overview-panel:not(#_),html[data-ag-cs-style] [data-testid="overview-panel"][data-ag-ov-enhanced="1"]:not(#_){background:transparent!important;background-color:transparent!important;background-image:none!important;border:0!important;border-left:0!important;border-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}',
    'html[data-ag-cs-style] [data-ag-cs-overview-shell="1"]:not(#_)::before,html[data-ag-cs-style] .animate-overview-panel:not(#_)::before,html[data-ag-cs-style] [data-testid="overview-panel-host-gutter"]:not(#_)::before,html[data-ag-cs-style] [data-ag-cs-overview-shell="1"]:not(#_)::after,html[data-ag-cs-style] .animate-overview-panel:not(#_)::after,html[data-ag-cs-style] [data-testid="overview-panel-host-gutter"]:not(#_)::after{content:none!important;display:none!important;opacity:0!important;}',
    'html[data-ag-cs-style] [data-testid="overview-panel"][data-ag-ov-enhanced="1"] .divide-y > div::before{display:none!important;content:none!important;}',
    'html[data-ag-cs-style] [data-testid="overview-panel"][data-ag-ov-enhanced="1"] .divide-y > div{border-top:0!important;}',
    'html[data-ag-cs-style] [data-testid="overview-panel"][data-ag-ov-enhanced="1"] [data-ag-ov-native-subagents-hidden="1"]:not(#_){display:none!important;}',
    `${SC}{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;padding:4px 8px 6px!important;}`,
    `${SC} > ${BR}{position:relative!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;height:46px!important;min-height:46px!important;width:100%!important;padding:5px 4px!important;padding-inline:4px!important;margin:0!important;border-radius:10px!important;border:1px solid color-mix(in srgb,var(--foreground,#EEF2FF) 8%,transparent)!important;background:color-mix(in srgb,var(--card,#2A2A28) 62%,transparent)!important;font-size:11px!important;overflow:hidden!important;text-align:center!important;transition:border-color .14s ease,background .14s ease!important;}`,
    `${LT} ${SC} > ${BR}{background:color-mix(in srgb,var(--card,#FFFFFF) 76%,transparent)!important;border-color:color-mix(in srgb,var(--foreground,#0F172A) 9%,transparent)!important;}`,
    `${SC} > ${BR}:hover{background:color-mix(in srgb,var(--card,#2A2A28) 84%,transparent)!important;border-color:color-mix(in srgb,var(--foreground,#EEF2FF) 16%,transparent)!important;}`,
    `${LT} ${SC} > ${BR}:hover{background:color-mix(in srgb,var(--card,#FFFFFF) 92%,transparent)!important;border-color:color-mix(in srgb,var(--foreground,#0F172A) 16%,transparent)!important;}`,
    `${SC} > ${BR} > svg{width:14.5px!important;height:14.5px!important;opacity:.80!important;margin:0!important;flex-shrink:0!important;}`,
    `${SC} > ${BR} > span.agy-hover-label,${SC} > ${BR} > span.ag-ov-tile-lbl{flex:0 0 auto!important;font-size:11px!important;line-height:1.15!important;font-weight:450!important;opacity:.88!important;max-width:100%!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}`,
    `${SC} [data-testid="overview-panel-row-plugins"] > div.ml-auto,${SC} [data-testid="overview-panel-row-plugins"] > svg:last-of-type:not(:first-of-type){display:none!important;}`,
    `${SC} > button[data-testid="overview-panel-row-review"][data-ag-has-diff="1"] > svg,${SC} > button[data-testid="overview-panel-row-review"][data-ag-has-diff="1"] > span[aria-hidden="true"]{display:none!important;}`,
    `${SC} > button[data-testid="overview-panel-row-review"]:not([data-ag-has-diff="1"]) [data-testid="overview-panel-row-review-detail"],${SC} [data-testid="overview-panel-row-review-detail"]:empty{display:none!important;}`,
    `${SC} > button[data-testid="overview-panel-row-review"][data-ag-has-diff="1"] [data-testid="overview-panel-row-review-detail"]{position:static!important;order:-1!important;flex:0 0 auto!important;height:auto!important;min-height:14px!important;width:100%!important;max-width:100%!important;min-width:0!important;padding:0 2px!important;margin:0!important;gap:2px!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:10.5px!important;font-weight:600!important;line-height:1.15!important;font-variant-numeric:tabular-nums!important;overflow:visible!important;text-overflow:clip!important;}`,
    `${SC} [data-testid="overview-panel-row-review-diff-stats"]{padding:0!important;margin:0!important;gap:4px!important;max-width:100%!important;font-family:${MONO}!important;font-size:10.5px!important;line-height:1.15!important;font-variant-numeric:tabular-nums!important;font-feature-settings:"case" on,"tnum" on!important;align-items:baseline!important;overflow:visible!important;}`,
    `${SC} > button[data-testid="overview-panel-row-review"][data-ag-diff-compact="1"] [data-testid="overview-panel-row-review-diff-stats"]{font-size:9.5px!important;gap:3px!important;letter-spacing:-0.02em!important;}`,
    `${SC} > button[data-testid="overview-panel-row-review"][data-ag-diff-compact="2"]{gap:1.5px!important;padding:3px 4px!important;}`,
    `${SC} > button[data-testid="overview-panel-row-review"][data-ag-diff-compact="2"] [data-testid="overview-panel-row-review-diff-stats"]{flex-direction:column!important;align-items:center!important;gap:0!important;font-size:8.8px!important;line-height:1.12!important;}`,
    `#${HOST_ID}{display:flex;flex-direction:column;gap:8px;padding:4px 8px 8px;font-size:12px;flex-shrink:0;}`,
    '.ag-ov-card{position:relative;isolation:isolate;border-radius:12px;border:1px solid color-mix(in srgb,var(--foreground,#EEF2FF) 8%,transparent);background:color-mix(in srgb,var(--card,#2A2A28) 64%,transparent);padding:10px 12px;display:flex;flex-direction:column;gap:7px;transition:border-color .16s ease,background-color .16s ease;}',
    `${LT} .ag-ov-card{background:color-mix(in srgb,var(--card,#FFFFFF) 78%,transparent);border-color:color-mix(in srgb,var(--foreground,#0F172A) 9%,transparent);}`,
    `.ag-ov-card::before,${SC} > ${BR}::before{content:"";position:absolute;inset:-1px;border-radius:inherit;padding:1px;pointer-events:none;z-index:4;opacity:0;transition:opacity .20s ease;background:radial-gradient(200px circle at var(--ag-ov-lx,-999px) var(--ag-ov-ly,-999px),rgba(255,255,255,.22),rgba(191,219,254,.08) 36%,transparent 68%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);}`,
    `${LT} .ag-ov-card::before,${LT} ${SC} > ${BR}::before{background:radial-gradient(200px circle at var(--ag-ov-lx,-999px) var(--ag-ov-ly,-999px),rgba(37,99,235,.18),rgba(96,165,250,.06) 38%,transparent 70%);}`,
    `.ag-ov-card::after,${SC} > ${BR}::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;opacity:0;transition:opacity .22s ease;background:radial-gradient(230px circle at var(--ag-ov-lx,-999px) var(--ag-ov-ly,-999px),rgba(255,255,255,.032),rgba(147,197,253,.012) 42%,transparent 72%);}`,
    `${LT} .ag-ov-card::after,${LT} ${SC} > ${BR}::after{background:radial-gradient(230px circle at var(--ag-ov-lx,-999px) var(--ag-ov-ly,-999px),rgba(255,255,255,.30),rgba(147,197,253,.05) 44%,transparent 72%);}`,
    `.ag-ov-card > div{position:relative;z-index:1;}`,
    `.ag-ov-card[data-ag-ov-lens="1"]::before,.ag-ov-card[data-ag-ov-lens="1"]::after,${SC} > ${BR}[data-ag-ov-lens="1"]::before,${SC} > ${BR}[data-ag-ov-lens="1"]::after{opacity:1;}`,
    `html[data-ag-cs-style][data-ag-cs-motion="off"] .ag-ov-card::before,html[data-ag-cs-style][data-ag-cs-motion="off"] .ag-ov-card::after,html[data-ag-cs-style][data-ag-cs-perf-mode="performance"] .ag-ov-card::before,html[data-ag-cs-style][data-ag-cs-perf-mode="performance"] .ag-ov-card::after,html[data-ag-cs-style][data-ag-cs-motion="off"] ${SC} > ${BR}::before,html[data-ag-cs-style][data-ag-cs-motion="off"] ${SC} > ${BR}::after,html[data-ag-cs-style][data-ag-cs-perf-mode="performance"] ${SC} > ${BR}::before,html[data-ag-cs-style][data-ag-cs-perf-mode="performance"] ${SC} > ${BR}::after{display:none!important;}`,
    '.ag-ov-head{display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;user-select:none;min-height:20px;}',
    `.ag-ov-title{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:500;line-height:1.2;color:color-mix(in srgb,${FG} 78%,transparent);transition:color .14s ease;}`,
    `.ag-ov-head:hover .ag-ov-title{color:${FG};}`,
    `.ag-ov-chev{width:11.5px;height:11.5px;flex-shrink:0;color:color-mix(in srgb,${FG} 48%,transparent);transition:transform .16s ease;display:block;}.ag-ov-chev[data-open="1"]{transform:rotate(90deg);}`,
    `.ag-ov-sub{font-size:11.5px;line-height:1.25;color:color-mix(in srgb,${FG} 52%,transparent);font-variant-numeric:tabular-nums;}`,
    `.ag-ov-link{display:inline-flex;align-items:center;gap:3px;border:0;background:transparent;color:color-mix(in srgb,${FG} 50%,transparent);font-size:11.5px;line-height:1;cursor:pointer;padding:2px 4px;border-radius:5px;transition:color .14s ease,background-color .14s ease;}.ag-ov-link:hover{color:${FG};background:rgba(255,255,255,.06);}`,
    `${LT} .ag-ov-link:hover{color:#0F172A;background:rgba(15,23,42,.06);}`,
    `.ag-ov-row{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:22px;font-size:12px;line-height:1.3;color:color-mix(in srgb,${FG} 88%,transparent);}`,
    '.ag-ov-row-lead{display:inline-flex;align-items:center;gap:7px;min-width:0;line-height:1.3;}',
    '.ag-ov-row-txt{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    `.ag-ov-item-ico{width:14px;height:14px;flex-shrink:0;color:color-mix(in srgb,${FG} 56%,transparent);display:block;}`,
    '.ag-ov-item-ico[data-ico="monitor"]{color:#60A5FA;}',
    `${LT} .ag-ov-item-ico[data-ico="monitor"]{color:#2563EB;}`,
    '.ag-ov-item-ico[data-ico="folder"]{color:#F59E0B;}',
    `${LT} .ag-ov-item-ico[data-ico="folder"]{color:#D97706;}`,
    '.ag-ov-item-ico[data-ico="file"]{color:#A78BFA;}',
    `${LT} .ag-ov-item-ico[data-ico="file"]{color:#6366F1;}`,
    'html[data-ag-cs-style] [data-testid="overview-panel"][data-ag-ov-enhanced="1"] [data-testid="background-task-row"] > svg:not(#_){color:#38BDF8!important;opacity:.78!important;}',
    `${LT}[data-ag-cs-style] [data-testid="overview-panel"][data-ag-ov-enhanced="1"] [data-testid="background-task-row"] > svg:not(#_){color:#0284C7!important;opacity:.82!important;}`,
    'html[data-ag-cs-style] [data-testid="overview-panel"][data-ag-ov-enhanced="1"] [data-testid="background-task-row"]:hover > svg:not(#_){opacity:1!important;}',
    'html[data-ag-cs-style] [data-testid="overview-panel"][data-ag-ov-enhanced="1"] [data-testid="artifact-row"] > svg:not(#_){color:#34D399!important;opacity:.80!important;}',
    `${LT}[data-ag-cs-style] [data-testid="overview-panel"][data-ag-ov-enhanced="1"] [data-testid="artifact-row"] > svg:not(#_){color:#059669!important;opacity:.84!important;}`,
    'html[data-ag-cs-style] [data-testid="overview-panel"][data-ag-ov-enhanced="1"] [data-testid="artifact-row"]:hover > svg:not(#_){opacity:1!important;}',
    '.ag-ov-item-arrow{width:12px;height:12px;flex-shrink:0;display:block;opacity:.75;}',
    `.ag-ov-muted{color:color-mix(in srgb,${FG} 52%,transparent);font-size:11.5px;line-height:1.3;}`,
    `.ag-ov-path{font-size:11px;line-height:1.35;color:color-mix(in srgb,${FG} 46%,transparent);word-break:break-all;margin-top:-3px;padding-left:21px;}`,
    `.ag-ov-pill{display:inline-flex;align-items:baseline;gap:4px;padding:2px 8px;border-radius:6px;border:0;background:rgba(255,255,255,.06);font-family:${MONO};font-size:11px;line-height:1.25;font-variant-numeric:tabular-nums;font-feature-settings:"case" on,"tnum" on;}`,
    `${LT} .ag-ov-pill{background:rgba(15,23,42,.06);}`,
    '.ag-ov-add{color:#34D399;font-weight:600;}.ag-ov-del{color:#F87171;font-weight:600;}',
    `${LT} .ag-ov-add{color:#16A34A;}${LT} .ag-ov-del{color:#DC2626;}`,
    '.ag-ov-subbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:8px;border:0;background:rgba(255,255,255,.045);transition:background-color .14s ease;}',
    '.ag-ov-subbar:hover{background:rgba(255,255,255,.07);}',
    `${LT} .ag-ov-subbar{background:rgba(15,23,42,.045);}${LT} .ag-ov-subbar:hover{background:rgba(15,23,42,.07);}`,
    '.ag-ov-sublist{display:flex;flex-direction:column;border-radius:8px;background:rgba(255,255,255,.045);overflow:hidden;}',
    `${LT} .ag-ov-sublist{background:rgba(15,23,42,.045);}`,
    '.ag-ov-sublist-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5.5px 8px;transition:background-color .14s ease;}',
    '.ag-ov-sublist-row:hover{background:rgba(255,255,255,.055);}',
    `${LT} .ag-ov-sublist-row:hover{background:rgba(15,23,42,.05);}`,
    `.ag-ov-sublist-row + .ag-ov-sublist-row{border-top:1px solid color-mix(in srgb,${FG} 6%,transparent);}`,
    `${LT} .ag-ov-sublist-row + .ag-ov-sublist-row{border-top-color:rgba(15,23,42,.07);}`,
    '.ag-ov-sublist-row[data-ag-ov-scope="global"] .ag-ov-item-ico[data-ico="file"]{color:#60A5FA;}',
    `${LT} .ag-ov-sublist-row[data-ag-ov-scope="global"] .ag-ov-item-ico[data-ico="file"]{color:#2563EB;}`,
    '.ag-ov-scope-tag{display:inline-flex;align-items:center;height:16px;padding:0 5px;border-radius:4px;font-size:10px;font-weight:500;line-height:1;letter-spacing:.01em;flex-shrink:0;}',
    '.ag-ov-scope-tag[data-scope="project"]{background:rgba(167,139,250,.14);color:#C4B5FD;}',
    `${LT} .ag-ov-scope-tag[data-scope="project"]{background:rgba(99,102,241,.11);color:#4F46E5;}`,
    '.ag-ov-scope-tag[data-scope="global"]{background:rgba(96,165,250,.13);color:#93C5FD;}',
    `${LT} .ag-ov-scope-tag[data-scope="global"]{background:rgba(37,99,235,.10);color:#2563EB;}`,
    `.ag-ov-btn{height:24px;padding:0 9px;border-radius:6px;border:0;background:rgba(255,255,255,.08);color:${FG};font-size:11.5px;font-weight:500;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;flex-shrink:0;transition:background-color .14s ease,color .14s ease;}`,
    '.ag-ov-btn:hover{background:rgba(255,255,255,.14);}',
    '.ag-ov-btn > svg{width:12.5px;height:12.5px;display:block;flex-shrink:0;opacity:.82;}',
    '.ag-ov-btn > span{display:block;line-height:1;}',
    `${LT} .ag-ov-btn{background:rgba(15,23,42,.08);color:#0F172A;}${LT} .ag-ov-btn:hover{background:rgba(15,23,42,.14);}`,
    '.ag-ov-ctx-card{gap:8px;}',
    '.ag-ov-ctx-head-meta{display:inline-flex;align-items:baseline;gap:6px;font-variant-numeric:tabular-nums;}',
    '.ag-ov-ctx-pct{font-size:11.5px;font-weight:600;line-height:1.2;color:#60A5FA;}',
    `${LT} .ag-ov-ctx-pct{color:#2563EB;}`,
    'html[data-ag-wb-style="cyber"]:not([data-ag-cs-theme="light"]) .ag-ov-ctx-pct{color:#38BDF8;}',
    '.ag-ov-ctx-pct[data-lvl="warn"]{color:#F59E0B!important;}',
    `${LT} .ag-ov-ctx-pct[data-lvl="warn"]{color:#D97706!important;}`,
    '.ag-ov-ctx-pct[data-lvl="crit"]{color:#F87171!important;}',
    `${LT} .ag-ov-ctx-pct[data-lvl="crit"]{color:#DC2626!important;}`,
    '.ag-ov-bar3{display:flex;height:6px;border-radius:999px;overflow:hidden;background:rgba(148,163,184,.15);box-shadow:inset 0 1px 1px rgba(0,0,0,.18);}',
    `${LT} .ag-ov-bar3{background:rgba(15,23,42,.08);box-shadow:inset 0 1px 1px rgba(15,23,42,.06);}`,
    '.ag-ov-bar3[data-dual="1"]{gap:1.5px;}',
    '.ag-ov-ctx-card[data-ctx-lvl="warn"] .ag-ov-bar3{box-shadow:inset 0 0 0 .85px rgba(245,158,11,.50);}',
    `${LT} .ag-ov-ctx-card[data-ctx-lvl="warn"] .ag-ov-bar3{box-shadow:inset 0 0 0 .85px rgba(217,119,6,.42);}`,
    '.ag-ov-seg-cache{background:linear-gradient(90deg,#3B82F6,#60A5FA);border-radius:999px;transition:width .25s ease;}',
    'html[data-ag-wb-style="cyber"]:not([data-ag-cs-theme="light"]) .ag-ov-seg-cache{background:linear-gradient(90deg,#2563EB,#38BDF8);}',
    `${LT} .ag-ov-seg-cache{background:linear-gradient(90deg,#2563EB,#3B82F6);}`,
    '.ag-ov-ctx-card[data-ctx-lvl="warn"] .ag-ov-seg-cache{background:linear-gradient(90deg,#C75714,#F59E0B)!important;}',
    `${LT} .ag-ov-ctx-card[data-ctx-lvl="warn"] .ag-ov-seg-cache{background:linear-gradient(90deg,#B45309,#D97706)!important;}`,
    '.ag-ov-seg-new{background:#F59E0B;border-radius:999px;transition:width .25s ease;}',
    'html[data-ag-wb-style="cyber"]:not([data-ag-cs-theme="light"]) .ag-ov-seg-new{background:#FBBF24;}',
    '.ag-ov-ctx-card[data-ctx-lvl="warn"] .ag-ov-seg-new{background:#FFDB47!important;}',
    `${LT} .ag-ov-ctx-card[data-ctx-lvl="warn"] .ag-ov-seg-new{background:#F59E0B!important;}`,
    '.ag-ov-leg-list{display:flex;flex-direction:column;gap:4px;}',
    `.ag-ov-leg-row{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:20px;font-size:12px;line-height:1.25;color:color-mix(in srgb,${FG} 84%,transparent);}`,
    '.ag-ov-dot{display:inline-block;width:7px;height:7px;border-radius:2.5px;flex-shrink:0;background:rgba(148,163,184,.42);}',
    '.ag-ov-dot[data-seg="cache"]{background:#4F8EF7;}',
    'html[data-ag-wb-style="cyber"]:not([data-ag-cs-theme="light"]) .ag-ov-dot[data-seg="cache"]{background:#38BDF8;}',
    `${LT} .ag-ov-dot[data-seg="cache"]{background:#2563EB;}`,
    '.ag-ov-ctx-card[data-ctx-lvl="warn"] .ag-ov-dot[data-seg="cache"]{background:#F59E0B!important;}',
    `${LT} .ag-ov-ctx-card[data-ctx-lvl="warn"] .ag-ov-dot[data-seg="cache"]{background:#D97706!important;}`,
    '.ag-ov-dot[data-seg="new"]{background:#F59E0B;}',
    'html[data-ag-wb-style="cyber"]:not([data-ag-cs-theme="light"]) .ag-ov-dot[data-seg="new"]{background:#FBBF24;}',
    '.ag-ov-ctx-card[data-ctx-lvl="warn"] .ag-ov-dot[data-seg="new"]{background:#FFDB47!important;}',
    `${LT} .ag-ov-ctx-card[data-ctx-lvl="warn"] .ag-ov-dot[data-seg="new"]{background:#F59E0B!important;}`,
    `${LT} .ag-ov-dot[data-seg="rem"]{background:rgba(100,116,139,.35);}`,
    '.ag-ov-leg-val{display:inline-flex;align-items:baseline;gap:8px;font-variant-numeric:tabular-nums;}',
    `.ag-ov-leg-num{font-size:11.5px;font-weight:500;color:color-mix(in srgb,${FG} 86%,transparent);}`,
    `.ag-ov-leg-pct{min-width:38px;text-align:right;font-size:11px;color:color-mix(in srgb,${FG} 46%,transparent);}`,
    '.ag-ov-stat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:2px;}',
    '.ag-ov-stat-tile{display:flex;flex-direction:column;gap:3px;padding:7px 9px;border-radius:8px;background:rgba(255,255,255,.034);border:1px solid rgba(255,255,255,.05);min-width:0;}',
    'html[data-ag-wb-style="cyber"]:not([data-ag-cs-theme="light"]) .ag-ov-stat-tile{background:rgba(15,23,42,.42);border-color:rgba(147,197,253,.10);}',
    `${LT} .ag-ov-stat-tile{background:rgba(15,23,42,.032);border-color:rgba(15,23,42,.06);}`,
    'html[data-ag-wb-style="craft"][data-ag-cs-theme="light"] .ag-ov-stat-tile{background:rgba(36,32,26,.036);border-color:rgba(36,32,26,.07);}',
    `.ag-ov-stat-lbl{font-size:11px;line-height:1.2;color:color-mix(in srgb,${FG} 48%,transparent);}`,
    `.ag-ov-stat-val{display:inline-flex;align-items:baseline;gap:5px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11.5px;line-height:1.3;color:color-mix(in srgb,${FG} 78%,transparent);font-variant-numeric:tabular-nums;}`,
    `.ag-ov-stat-sub{font-size:11px;color:color-mix(in srgb,${FG} 46%,transparent);}`,
    `.ag-ov-stat-pair strong{font-weight:550;color:color-mix(in srgb,${FG} 90%,transparent);}`,
    `.ag-ov-stat-sep{color:color-mix(in srgb,${FG} 34%,transparent);}`,
    '.ag-ov-blue{color:#60A5FA;font-size:12.5px;font-weight:600;}',
    'html[data-ag-wb-style="cyber"]:not([data-ag-cs-theme="light"]) .ag-ov-blue{color:#38BDF8;}',
    `${LT} .ag-ov-blue{color:#2563EB;}`,
    '.ag-ov-ctx-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:1px;min-height:24px;}',
    `.ag-ov-ctx-turns{font-size:11.5px;line-height:1.2;color:color-mix(in srgb,${FG} 48%,transparent);font-variant-numeric:tabular-nums;}`,
    `.ag-ov-cmd-pill{height:22px;padding:0 8.5px;border-radius:999px;border:1px solid rgba(245,158,11,.42);background:rgba(245,158,11,.12);color:#F59E0B;cursor:pointer;display:inline-flex;align-items:center;gap:4.5px;flex-shrink:0;transition:background-color .14s ease,border-color .14s ease,color .14s ease,box-shadow .14s ease;}`,
    `.ag-ov-cmd-pill:hover{background:rgba(245,158,11,.22);border-color:rgba(245,158,11,.58);color:#FBBF24;box-shadow:0 2px 8px rgba(0,0,0,.16);}`,
    `${LT} .ag-ov-cmd-pill{background:rgba(234,88,12,.10);border-color:rgba(217,119,6,.38);color:#B45309;}`,
    `${LT} .ag-ov-cmd-pill:hover{background:rgba(234,88,12,.18);border-color:rgba(217,119,6,.52);color:#92400E;box-shadow:none;}`,
    `.ag-ov-cmd-slash{font-family:${MONO};font-size:10px;font-weight:600;line-height:1;color:currentColor;letter-spacing:-0.01em;}`,
    '.ag-ov-cmd-lbl{font-size:11px;font-weight:500;line-height:1;color:currentColor;}',
    '.ag-ov-sub-row{cursor:pointer;padding:2px 6px;margin:0 -6px;border-radius:7px;transition:background-color .14s ease,color .14s ease;}.ag-ov-sub-row:hover{background:rgba(255,255,255,.055);}',
    `${LT} .ag-ov-sub-row:hover{background:rgba(15,23,42,.05);}`,
    '.ag-ov-sub-name{display:inline-flex;align-items:center;gap:7px;min-width:0;}',
    '.ag-ov-sub-txt{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    `.ag-ov-sub-ok{width:13.5px;height:13.5px;flex-shrink:0;color:#34D399;display:block;}${LT} .ag-ov-sub-ok{color:#16A34A;}`,
    `.ag-ov-sub-err{width:13.5px;height:13.5px;flex-shrink:0;color:#F87171;display:block;}${LT} .ag-ov-sub-err{color:#DC2626;}`,
    `.ag-ov-sub-cancel{width:13.5px;height:13.5px;flex-shrink:0;color:#9CA3AF;display:block;opacity:.85;}${LT} .ag-ov-sub-cancel{color:#6B7280;}`,
    '@keyframes agOvDot4{0%,100%{opacity:.26}25%{opacity:1}55%{opacity:.52}}',
    `.ag-ov-sub-spin{display:inline-grid;grid-template-columns:repeat(2,3px);grid-template-rows:repeat(2,3px);gap:1.8px;flex-shrink:0;color:#60A5FA;width:13.5px;justify-content:center;align-content:center;}${LT} .ag-ov-sub-spin{color:#2F75C3;}`,
    '.ag-ov-sub-spin i{display:block;width:3px;height:3px;border-radius:999px;background:currentColor;animation:agOvDot4 1.15s ease-in-out infinite;}',
    '.ag-ov-sub-spin i:nth-child(1){animation-delay:0s;}.ag-ov-sub-spin i:nth-child(2){animation-delay:.28s;}.ag-ov-sub-spin i:nth-child(4){animation-delay:.56s;}.ag-ov-sub-spin i:nth-child(3){animation-delay:.84s;}',
    'html[data-ag-cs-style][data-ag-cs-motion="off"] .ag-ov-sub-spin i{animation:none!important;}',
    'html[data-ag-cs-style][data-ag-cs-blur-p="1"] .ag-ov-sub-spin i,html[data-ag-cs-style] [data-ag-offscreen="1"] .ag-ov-sub-spin i{animation-play-state:paused!important;}',
    '@media (prefers-reduced-motion:reduce){html[data-ag-cs-style]:not([data-ag-cs-ignore-rm="1"]) .ag-ov-sub-spin i{animation:none!important;}}',
    `.ag-ov-count{font-size:11.5px;color:color-mix(in srgb,${FG} 48%,transparent);font-variant-numeric:tabular-nums;}`,
    `.ag-ov-chips{display:flex;flex-wrap:wrap;gap:5px;}.ag-ov-chip{display:inline-flex;align-items:center;gap:4px;max-width:100%;font-size:11.5px;line-height:1.25;padding:3px 8px;border-radius:6px;border:1px solid transparent;background:rgba(255,255,255,.06);color:color-mix(in srgb,${FG} 80%,transparent);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}${LT} .ag-ov-chip{background:rgba(15,23,42,.055);color:#334155;}.ag-ov-chip[data-scope="project"]{color:${FG};background:rgba(96,165,250,.14);}${LT} .ag-ov-chip[data-scope="project"]{color:#1E40AF;background:rgba(47,117,195,.11);}.ag-ov-chip[data-st="on"]{color:${FG};background:rgba(52,211,153,.11);}.ag-ov-chip[data-st="err"]{opacity:.62;}.ag-ov-mcp-dot{width:5.5px;height:5.5px;border-radius:999px;flex-shrink:0;background:rgba(148,163,184,.6);}.ag-ov-mcp-dot[data-st="on"]{background:#34D399;}${LT} .ag-ov-mcp-dot[data-st="on"]{background:#16A34A;}.ag-ov-mcp-dot[data-st="wait"]{background:#60A5FA;}.ag-ov-mcp-dot[data-st="err"]{background:#F87171;}`,
    '.ag-ov-cap-list{display:flex;flex-direction:column;gap:2px;}',
    `.ag-ov-cap-row{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:28px;padding:0 6px;margin:0 -6px;border-radius:7px;cursor:pointer;user-select:none;color:color-mix(in srgb,${FG} 88%,transparent);font-size:12.5px;transition:background-color .14s ease,color .14s ease;}.ag-ov-cap-row:hover{background:rgba(255,255,255,.055);color:${FG};}${LT} .ag-ov-cap-row:hover{background:rgba(15,23,42,.05);color:#0F172A;}.ag-ov-cap-row[data-empty="1"]{opacity:.48;}`,
    '.ag-ov-cap-lbl{display:inline-flex;align-items:center;gap:6px;min-width:0;font-weight:450;line-height:1.25;color:inherit;}',
    `.ag-ov-cap-cnt{font-size:11.5px;color:color-mix(in srgb,${FG} 46%,transparent);font-variant-numeric:tabular-nums;flex-shrink:0;}`,
    '.ag-ov-cap-sub{padding:3px 0 5px 18px;}',
    `.ag-ov-svc-hdr{font-size:11px;font-weight:450;color:color-mix(in srgb,${FG} 44%,transparent);margin-top:4px;}`,
    '.ag-ov-svc-list{display:flex;flex-direction:column;gap:2px;}',
    `.ag-ov-svc-row{display:flex;align-items:center;gap:9px;min-width:0;min-height:28px;padding:0 6px;margin:0 -6px;border-radius:7px;color:color-mix(in srgb,${FG} 88%,transparent);transition:background-color .14s ease,color .14s ease;}`,
    `.ag-ov-svc-ico{width:20px;height:20px;border-radius:6px;border:0;background:rgba(255,255,255,.07);color:color-mix(in srgb,${FG} 82%,transparent);font-size:10.5px;font-weight:600;line-height:1;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;text-transform:uppercase;}${LT} .ag-ov-svc-ico{border:0;background:rgba(15,23,42,.065);color:#334155;}`,
    '.ag-ov-svc-name{flex:1 1 auto;min-width:0;font-size:12.5px;font-weight:450;line-height:1.25;color:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    `.ag-ov-svc-dot{width:6.5px;height:6.5px;border-radius:999px;flex-shrink:0;background:rgba(148,163,184,.5);}.ag-ov-svc-dot[data-st="on"]{background:#22C55E;}${LT} .ag-ov-svc-dot[data-st="on"]{background:#16A34A;}.ag-ov-svc-dot[data-st="wait"]{background:#60A5FA;}.ag-ov-svc-dot[data-st="err"]{background:#F87171;}`,
    `#${MODAL_ID}{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9998;display:flex;align-items:center;justify-content:center;}`,
    `.ag-ov-modal-box{width:540px;max-width:90vw;padding:14px;border-radius:12px;border:1px solid rgba(148,163,184,.28);background:var(--card,#14161D);color:${FG};display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 50px rgba(0,0,0,.5);}${LT} .ag-ov-modal-box{background:#FFFFFF;color:#0F172A;}`,
    `.ag-ov-modal-ta{width:100%;min-height:260px;padding:8px;border-radius:8px;border:1px solid rgba(148,163,184,.28);background:rgba(0,0,0,.22);color:${FG};font-family:var(--font-mono,monospace);font-size:12px;resize:vertical;outline:0;}${LT} .ag-ov-modal-ta{background:#F8FAFC;color:#0F172A;}`,
    '.ag-ov-chip[data-ag-ov-ctx="1"],.ag-ov-svc-row[data-ag-ov-ctx="1"],.ag-ov-subbar[data-ag-ov-ctx="1"],.ag-ov-path[data-ag-ov-ctx="1"]{cursor:context-menu;transition:background-color .14s ease,color .14s ease;}',
    '.ag-ov-chip[data-ag-ov-ctx="1"]:hover{background:rgba(255,255,255,.11);}',
    `${LT} .ag-ov-chip[data-ag-ov-ctx="1"]:hover{background:rgba(15,23,42,.10);}`,
    '.ag-ov-svc-row[data-ag-ov-ctx="1"]:hover{background:rgba(255,255,255,.06);}',
    `${LT} .ag-ov-svc-row[data-ag-ov-ctx="1"]:hover{background:rgba(15,23,42,.055);}`,
    `#${TIP_ID}{position:fixed;z-index:2147483635;pointer-events:none;min-width:196px;max-width:320px;padding:10px 12px;border-radius:12px;background:var(--ag-cs-popover-bg,var(--card,rgba(32,33,36,.96)));color:${FG};border:1px solid var(--ag-cs-border-2,rgba(255,255,255,.12));box-shadow:var(--ag-cs-surface-sh,0 12px 32px rgba(0,0,0,.44));backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%);display:flex;flex-direction:column;gap:5px;font-family:var(--font-sans,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif);opacity:0;transform:translateY(3px) scale(.985);transition:opacity .12s ease,transform .12s ease;}`,
    `#${TIP_ID}[data-open="1"]{opacity:1;transform:translateY(0) scale(1);}`,
    `${LT} #${TIP_ID}{background:var(--ag-cs-menu-bg-l,rgba(252,253,255,.97));color:#0F172A;border-color:rgba(15,23,42,.12);box-shadow:0 12px 28px rgba(15,23,42,.16);}`,
    `html[data-ag-cs-style][data-ag-cs-perf-mode="performance"] #${TIP_ID},html[data-ag-cs-style][data-ag-cs-motion="off"] #${TIP_ID}{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}`,
    `html[data-ag-cs-motion="off"] #${TIP_ID}{transition:none!important;}`,
    `.ag-ov-tip-title{font-size:13px;font-weight:600;line-height:1.3;color:${FG};word-break:break-word;}${LT} .ag-ov-tip-title{color:#0F172A;}`,
    `.ag-ov-tip-row{display:flex;align-items:flex-start;gap:6px;font-size:11.5px;line-height:1.38;color:${MF};}`,
    '.ag-ov-tip-ico{width:13px;height:13px;flex-shrink:0;margin-top:1.5px;opacity:.85;display:block;}',
    `.ag-ov-tip-path{font-family:${MONO};font-size:10.8px;line-height:1.36;word-break:break-all;opacity:.88;}`,
    `.ag-ov-tip-dot{width:7px;height:7px;border-radius:999px;flex-shrink:0;margin-top:4.5px;background:rgba(148,163,184,.55);}.ag-ov-tip-dot[data-st="on"]{background:#22C55E;}${LT} .ag-ov-tip-dot[data-st="on"]{background:#16A34A;}.ag-ov-tip-dot[data-st="wait"]{background:#60A5FA;}.ag-ov-tip-dot[data-st="err"]{background:#F87171;}`,
    `.ag-ov-ctx-menu{position:fixed;z-index:2147483641;min-width:208px;max-width:296px;padding:5px;border-radius:var(--ag-cs-r-lg,10px);background:var(--ag-cs-popover-bg,var(--card,rgba(23,24,30,.96)));color:${FG};border:1px solid var(--ag-cs-border-2,rgba(255,255,255,.12));box-shadow:var(--ag-cs-surface-sh,0 14px 36px rgba(0,0,0,.42));backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%);font-family:var(--font-sans,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif);font-size:12.5px;line-height:1.35;user-select:none;outline:none;}`,
    `${LT} .ag-ov-ctx-menu{background:var(--ag-cs-menu-bg-l,rgba(252,253,255,.97));color:#0F172A;border-color:rgba(15,23,42,.12);box-shadow:0 14px 32px rgba(15,23,42,.16);}`,
    'html[data-ag-cs-style][data-ag-cs-perf-mode="performance"] .ag-ov-ctx-menu,html[data-ag-cs-style][data-ag-cs-motion="off"] .ag-ov-ctx-menu{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}',
    `.ag-ov-ctx-hdr{padding:4px 8px 6px;font-size:11px;color:${MF};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-bottom:1px solid var(--ag-cs-border-1,rgba(148,163,184,.15));margin-bottom:4px;font-family:${MONO};}`,
    '.ag-ov-ctx-sep{height:1px;margin:4px;background:var(--ag-cs-border-1,rgba(148,163,184,.15));}',
    '.ag-ov-ctx-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:6px 9px;border:0;border-radius:var(--ag-cs-r-sm,6px);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background-color .1s ease;}',
    `.ag-ov-ctx-item:hover,.ag-ov-ctx-item:focus-visible{background:color-mix(in srgb,var(--primary,#4285F4) 16%,transparent);color:${FG};outline:none;}`,
    `${LT} .ag-ov-ctx-item:hover,${LT} .ag-ov-ctx-item:focus-visible{background:color-mix(in srgb,var(--primary,#4285F4) 13%,transparent);color:#0F172A;}`,
    `.ag-ov-ctx-kbd{font-size:10.5px;color:${MF};opacity:.78;font-family:${MONO};flex-shrink:0;}`,
  ].join('\n');

  function formatServiceName(raw) {
    const cleaned = String(raw || '').replace(/^[a-z0-9-]+_/i, '').replace(/[_-]+/g, ' ').trim();
    const base = cleaned || String(raw || '');
    return base ? base[0].toUpperCase() + base.slice(1) : '';
  }

  function cleanDisplayPath(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    if (s.startsWith('file:///')) {
      try { s = decodeURIComponent(s.slice(7)); } catch { s = s.slice(7); }
      if (/^\/[A-Za-z]:\//.test(s)) s = s.slice(1);
    }
    return s.replace(/\\/g, '/').replace(/\/+$/, '');
  }

  function normFsPath(raw) {
    const s = cleanDisplayPath(raw);
    return /^[a-z]:\//i.test(s) ? s.toLowerCase() : s;
  }

  function isPathInWorkspace(target, wsDir) {
    const t = normFsPath(target);
    const w = normFsPath(wsDir);
    return Boolean(t && w && (t === w || t.startsWith(`${w}/`)));
  }

  function normMcpToken(s) {
    return String(s || '').replace(/[\s_-]+/g, '').toLowerCase();
  }

  function canonMcpKey(name, orig = '') {
    const base = orig ? String(orig) : String(name || '').replace(/^[a-z0-9-]+_/i, '');
    return normMcpToken(base);
  }

  function mergeCapabilities(liveCaps, inv, wsDir = '', hasProjectAgents = false) {
    const rank = (st) => (st === 2 ? 0 : st === 1 ? 1 : st === 0 ? 2 : 3);
    const invPaths = inv?.paths || {};
    const paths = {
      rules: Object.assign({}, invPaths.rules || {}),
      skills: Object.assign({}, invPaths.skills || {}),
      agents: Object.assign({}, invPaths.agents || {}),
      mcpServers: Object.assign({}, invPaths.mcpServers || {}),
    };
    const mcpPathByCanon = new Map();
    for (const [k, p] of Object.entries(paths.mcpServers)) {
      const cp = cleanDisplayPath(p);
      if (!cp) continue;
      paths.mcpServers[k] = cp;
      const ck = canonMcpKey(k) || normMcpToken(k);
      if (ck && !mcpPathByCanon.has(ck)) mcpPathByCanon.set(ck, cp);
    }

    const mMap = new Map();
    const knownKeys = new Set();
    const disabledKeys = new Set();
    let scopedLiveCount = 0;
    const liveMcps = Array.isArray(liveCaps?.mcps) ? liveCaps.mcps : [];
    for (const m of liveMcps) {
      if (!m || !m.name) continue;
      const ck = canonMcpKey(m.name, m.origName) || normMcpToken(m.name);
      const fk = normMcpToken(m.name);
      const cleanScope = cleanDisplayPath(m.scopePath);
      const resolvedPath = cleanScope || paths.mcpServers[m.name] || (ck && mcpPathByCanon.get(ck)) || '';
      const effIsGlobal =
        m.isGlobal === true ||
        (!cleanScope
          ? (!resolvedPath || !isPathInWorkspace(resolvedPath, wsDir))
          : Boolean(/\/\.gemini\/(?:config|antigravity)(?:\/|$)/i.test(cleanScope)));
      const checkPath = cleanScope || resolvedPath;
      if (!effIsGlobal && checkPath && !isPathInWorkspace(checkPath, wsDir)) continue;
      if (m.disabled) {
        if (ck) disabledKeys.add(ck);
        if (fk) disabledKeys.add(fk);
        continue;
      }
      scopedLiveCount += 1;
      if (ck) knownKeys.add(ck);
      if (fk) knownKeys.add(fk);
      if (resolvedPath) {
        paths.mcpServers[m.name] = resolvedPath;
        if (ck) mcpPathByCanon.set(ck, resolvedPath);
      }
      const nextM = Object.assign({}, m, { isGlobal: effIsGlobal }, resolvedPath ? { path: resolvedPath } : null);
      const prev = mMap.get(ck);
      if (!prev || rank(nextM.status) < rank(prev.status)) mMap.set(ck, nextM);
    }
    for (const n of Array.isArray(inv?.mcpServers) ? inv.mcpServers : []) {
      const k = String(n || '').trim();
      if (!k) continue;
      const fk = normMcpToken(k);
      const ck = canonMcpKey(k) || fk;
      if (knownKeys.has(fk) || knownKeys.has(ck) || disabledKeys.has(fk) || disabledKeys.has(ck)) continue;
      knownKeys.add(fk);
      knownKeys.add(ck);
      const p = paths.mcpServers[k] || (ck && mcpPathByCanon.get(ck)) || '';
      mMap.set(ck, { name: k, status: 0, toolCount: 0, isGlobal: !isPathInWorkspace(p, wsDir), path: p });
    }
    const mcps = Array.from(mMap.values()).sort((a, b) => rank(a.status) - rank(b.status) || a.name.localeCompare(b.name));

    const projSkillSet = new Set(Array.isArray(inv?.project?.skills) ? inv.project.skills : []);
    const projAgentSet = new Set(Array.isArray(inv?.project?.agents) ? inv.project.agents : []);
    const projRuleSet = new Set(Array.isArray(inv?.project?.rules) ? inv.project.rules : []);
    if (hasProjectAgents) {
      projRuleSet.add('AGENTS.md (\u9879\u76ee)');
      if (!paths.rules['AGENTS.md (\u9879\u76ee)'] && wsDir) {
        paths.rules['AGENTS.md (\u9879\u76ee)'] = `${cleanDisplayPath(wsDir)}/AGENTS.md`;
      }
    }

    const liveSkills = [];
    const liveAgents = [];
    const liveRules = [];
    const pluginCaps = Array.isArray(liveCaps?.pluginCaps) ? liveCaps.pluginCaps : null;
    if (pluginCaps) {
      for (const p of pluginCaps) {
        if (!p) continue;
        const inWs = !p.isGlobal && isPathInWorkspace(p.scopePath, wsDir);
        if (!p.isGlobal && !inWs) continue;
        const pBase = cleanDisplayPath(p.scopePath);
        for (const s of Array.isArray(p.skills) ? p.skills : []) {
          liveSkills.push(s);
          if (inWs) projSkillSet.add(s);
          if (pBase && !paths.skills[s]) paths.skills[s] = `${pBase}/skills/${s}`;
        }
        for (const a of Array.isArray(p.agents) ? p.agents : []) {
          liveAgents.push(a);
          if (inWs) projAgentSet.add(a);
          if (pBase && !paths.agents[a]) paths.agents[a] = `${pBase}/agents/${a}`;
        }
        for (const r of Array.isArray(p.rules) ? p.rules : []) {
          liveRules.push(r);
          if (inWs) projRuleSet.add(r);
          if (pBase && !paths.rules[r]) paths.rules[r] = `${pBase}/rules/${r}`;
        }
      }
    } else {
      for (const s of Array.isArray(liveCaps?.skills) ? liveCaps.skills : []) liveSkills.push(s);
      for (const a of Array.isArray(liveCaps?.agents) ? liveCaps.agents : []) liveAgents.push(a);
    }

    const sortByScope = (list, pSet) =>
      Array.from(new Set(list.filter(Boolean))).sort((a, b) => {
        const pa = pSet.has(a) ? 0 : 1;
        const pb = pSet.has(b) ? 0 : 1;
        return pa - pb || a.localeCompare(b);
      });

    const skills = sortByScope([...liveSkills, ...(Array.isArray(inv?.skills) ? inv.skills : [])], projSkillSet);
    const agents = sortByScope([...liveAgents, ...(Array.isArray(inv?.agents) ? inv.agents : [])], projAgentSet);
    const rules = sortByScope(
      [
        ...(hasProjectAgents ? ['AGENTS.md (\u9879\u76ee)'] : []),
        ...liveRules,
        ...(Array.isArray(inv?.rules) ? inv.rules : []),
      ],
      projRuleSet
    );
    const onlineCount = mcps.filter((m) => m.status === 2).length;
    const pathCount = Object.keys(paths.rules).length + Object.keys(paths.skills).length + Object.keys(paths.agents).length + Object.keys(paths.mcpServers).length;
    return {
      mcps,
      skills,
      agents,
      rules,
      paths,
      pathCount,
      projectSets: { skills: projSkillSet, agents: projAgentSet, rules: projRuleSet },
      onlineCount,
      hasLive: Boolean(liveCaps?.loaded && scopedLiveCount > 0),
    };
  }

  function buildCapabilitiesCard(doc, opts) {
    const { cap, rulesList, collapsed, capSubOpen, mk, makeTitleWithChevron, onToggleCard, onToggleSub } = opts;
    const capCard = mk(doc, 'div', 'ag-ov-card');
    const capHead = mk(doc, 'div', 'ag-ov-head');
    capHead.appendChild(makeTitleWithChevron(doc, '\u8fde\u63a5\u5668\u4e0e\u80fd\u529b', !collapsed.cap));
    const mcpLabel = cap.hasLive && cap.onlineCount !== cap.mcps.length ? `${cap.onlineCount}/${cap.mcps.length} MCP` : `${cap.mcps.length} MCP`;
    capHead.appendChild(mk(doc, 'span', 'ag-ov-muted', `${mcpLabel} \u00b7 ${cap.skills.length} \u6280\u80fd`));
    capHead.addEventListener('click', onToggleCard);
    capCard.appendChild(capHead);
    if (!collapsed.cap) {
      const catList = mk(doc, 'div', 'ag-ov-cap-list');
      const effRules = Array.isArray(cap.rules) ? cap.rules : (rulesList || []);
      const pSets = cap.projectSets || { rules: new Set(), skills: new Set(), agents: new Set() };
      const capPaths = cap.paths || { rules: {}, skills: {}, agents: {}, mcpServers: {} };
      const cats = [
        ['rules', 'rule', '\u8bb0\u5fc6\u4e0e\u89c4\u5219', '\u89c4\u5219', effRules, pSets.rules, capPaths.rules || {}],
        ['skills', 'skill', '\u6280\u80fd\u6e05\u5355', '\u6280\u80fd', cap.skills, pSets.skills, capPaths.skills || {}],
        ['agents', 'agent', '\u81ea\u5b9a\u4e49\u5b50 Agent', '\u5b50 Agent', cap.agents, pSets.agents, capPaths.agents || {}],
      ];
      for (const [k, kind, label, kindLbl, items, pSet, pathMap] of cats) {
        const isOpen = Boolean(capSubOpen[k]);
        const row = mk(doc, 'div', 'ag-ov-cap-row');
        row.setAttribute('data-ag-cap-cat', k);
        if (items.length === 0) row.setAttribute('data-empty', '1');
        const lead = makeTitleWithChevron(doc, label, isOpen);
        lead.className = 'ag-ov-cap-lbl';
        row.appendChild(lead);
        row.appendChild(mk(doc, 'span', 'ag-ov-cap-cnt', String(items.length)));
        row.addEventListener('click', (e) => { e.stopPropagation(); onToggleSub(k); });
        catList.appendChild(row);
        if (isOpen) {
          const subWrap = mk(doc, 'div', 'ag-ov-cap-sub');
          const chips = mk(doc, 'div', 'ag-ov-chips');
          if (items.length === 0) {
            chips.appendChild(mk(doc, 'span', 'ag-ov-muted', '\u6682\u65e0'));
          } else {
            const limit = 60;
            for (const item of items.slice(0, limit)) {
              const chip = mk(doc, 'span', 'ag-ov-chip', item);
              const isProj = Boolean(pSet && pSet.has(item));
              const scopeStr = isProj ? 'project' : 'global';
              const localPath = String(pathMap[item] || '');
              chip.setAttribute('data-scope', scopeStr);
              chip.setAttribute('data-ag-ov-ctx', '1');
              chip.setAttribute('data-ag-ov-kind', kind);
              chip.setAttribute('data-ag-ov-name', item);
              chip.setAttribute('data-ag-ov-label', item);
              chip.setAttribute('data-ag-ov-scope', scopeStr);
              chip.setAttribute('data-ag-ov-meta', `${isProj ? '\u9879\u76ee' : '\u5168\u5c40'} \u00b7 ${kindLbl}`);
              if (localPath) chip.setAttribute('data-ag-ov-path', localPath);
              if (item === 'AGENTS.md (\u9879\u76ee)') chip.setAttribute('data-ag-ov-agents-scope', 'workspace');
              else if (item === 'AGENTS.md') chip.setAttribute('data-ag-ov-agents-scope', 'global');
              chips.appendChild(chip);
            }
            if (items.length > limit) {
              chips.appendChild(mk(doc, 'span', 'ag-ov-muted', `+${items.length - limit} \u66f4\u591a`));
            }
          }
          subWrap.appendChild(chips);
          catList.appendChild(subWrap);
        }
      }
      capCard.appendChild(catList);
      capCard.appendChild(mk(doc, 'div', 'ag-ov-svc-hdr', '\u5df2\u8fde\u63a5\u670d\u52a1'));
      const svcList = mk(doc, 'div', 'ag-ov-svc-list');
      if (cap.mcps.length === 0) {
        svcList.appendChild(mk(doc, 'span', 'ag-ov-muted', '\u6682\u65e0\u5df2\u8fde\u63a5\u670d\u52a1'));
      } else {
        for (const m of cap.mcps.slice(0, 24)) {
          const stCode = m.status === 2 ? 'on' : m.status === 1 ? 'wait' : m.status === 3 ? 'err' : 'cfg';
          const dispName = formatServiceName(m.name);
          const initial = (dispName.match(/[A-Za-z0-9\u4e00-\u9fff]/)?.[0] || 'M').toUpperCase();
          const row = mk(doc, 'div', 'ag-ov-svc-row');
          const scopeStr = m.isGlobal === false ? 'project' : 'global';
          const stText = stCode === 'on'
            ? `\u5df2\u8fde\u63a5 \u00b7 ${m.toolCount || 0} \u4e2a\u5de5\u5177`
            : stCode === 'wait'
              ? '\u8fde\u63a5\u4e2d'
              : stCode === 'err'
                ? '\u672a\u8fde\u63a5'
                : '\u5df2\u914d\u7f6e';
          const localPath = String(m.path || (capPaths.mcpServers && capPaths.mcpServers[m.name]) || '');
          row.setAttribute('data-ag-ov-ctx', '1');
          row.setAttribute('data-ag-ov-kind', 'mcp');
          row.setAttribute('data-ag-ov-name', m.name);
          row.setAttribute('data-ag-ov-label', dispName);
          row.setAttribute('data-ag-ov-scope', scopeStr);
          row.setAttribute('data-ag-ov-st', stCode);
          row.setAttribute('data-ag-ov-meta', `${stText} \u00b7 ${scopeStr === 'project' ? '\u9879\u76ee' : '\u5168\u5c40'}`);
          if (localPath) row.setAttribute('data-ag-ov-path', localPath);
          row.appendChild(mk(doc, 'span', 'ag-ov-svc-ico', initial));
          row.appendChild(mk(doc, 'span', 'ag-ov-svc-name', dispName));
          const dot = mk(doc, 'span', 'ag-ov-svc-dot');
          dot.setAttribute('data-st', stCode);
          row.appendChild(dot);
          svcList.appendChild(row);
        }
      }
      capCard.appendChild(svcList);
    }
    return capCard;
  }

  return { CSS_TEXT, TIP_ID, MENU_ID, formatServiceName, cleanDisplayPath, isPathInWorkspace, canonMcpKey, mergeCapabilities, buildCapabilitiesCard };
});
