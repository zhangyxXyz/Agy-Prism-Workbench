'use strict';
// L1 Teardown expressions for Prism Workbench Suite channels (Ch100-Ch105)

const WB_STREAM_REMOVE_EXPRESSION = `(() => {
  try { (window.__agPrismWbStream || globalThis.__agPrismWbStream)?.destroy?.(); } catch {}
  for (const k of ['__agPrismWbStream', '__agPrismWbStreamCss']) {
    try { delete window[k]; } catch {}
    try { delete globalThis[k]; } catch {}
  }
  return { ok: true, status: 'off' };
})()`;

const WB_SIDEBAR_FOOTER_REMOVE_EXPRESSION = `(() => {
  try { (window.__agPrismWbSidebarFooter || globalThis.__agPrismWbSidebarFooter)?.destroy?.(); } catch {}
  try { delete window.__agPrismWbSidebarFooter; } catch {}
  try { delete globalThis.__agPrismWbSidebarFooter; } catch {}
  return { ok: true, status: 'off' };
})()`;

const WB_OVERVIEW_REMOVE_EXPRESSION = `(() => {
  try { (window.__agPrismWbOverview || globalThis.__agPrismWbOverview)?.destroy?.(); } catch {}
  try { delete window.__agPrismWbOverview; } catch {}
  try { delete globalThis.__agPrismWbOverview; } catch {}
  return { ok: true, status: 'off' };
})()`;

const WB_WORKSPACE_REMOVE_EXPRESSION = `(() => {
  try { (window.__agPrismWbWorkspace || globalThis.__agPrismWbWorkspace)?.destroy?.(); } catch {}
  try { delete window.__agPrismWbWorkspace; } catch {}
  try { delete globalThis.__agPrismWbWorkspace; } catch {}
  return { ok: true, status: 'off' };
})()`;

const WB_SETTINGS_UI_REMOVE_EXPRESSION = `(() => {
  try { (window.__agPrismWbSettingsUi || globalThis.__agPrismWbSettingsUi)?.dispose?.(); } catch {}
  try { delete window.__agPrismWbSettingsUi; } catch {}
  try { delete globalThis.__agPrismWbSettingsUi; } catch {}
  return { ok: true, status: 'off' };
})()`;

const WB_CHAT_REMOVE_EXPRESSION = `(() => {
  try { (window.__agPrismWbChat || globalThis.__agPrismWbChat)?.destroy?.(); } catch {}
  try { delete window.__agPrismWbChat; } catch {}
  try { delete globalThis.__agPrismWbChat; } catch {}
  return { ok: true, status: 'off' };
})()`;

const WB_CHANNEL_TEARDOWN_MAP = Object.freeze({
  wbStream: WB_STREAM_REMOVE_EXPRESSION,
  wbSidebarFooter: WB_SIDEBAR_FOOTER_REMOVE_EXPRESSION,
  wbOverview: WB_OVERVIEW_REMOVE_EXPRESSION,
  wbWorkspace: WB_WORKSPACE_REMOVE_EXPRESSION,
  wbSettingsUi: WB_SETTINGS_UI_REMOVE_EXPRESSION,
  wbChat: WB_CHAT_REMOVE_EXPRESSION,
});

module.exports = {
  WB_STREAM_REMOVE_EXPRESSION,
  WB_SIDEBAR_FOOTER_REMOVE_EXPRESSION,
  WB_OVERVIEW_REMOVE_EXPRESSION,
  WB_WORKSPACE_REMOVE_EXPRESSION,
  WB_SETTINGS_UI_REMOVE_EXPRESSION,
  WB_CHAT_REMOVE_EXPRESSION,
  WB_CHANNEL_TEARDOWN_MAP,
};
