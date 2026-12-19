'use strict';
// L1 On-demand channel builders for Prism Workbench Suite (Ch100-Ch105)
// Guarantees 0 compile / 0 inject / 0 memory when disabled, memoizes file reads (0 steady-state existsSync),
// and emits structured try/catch error boundaries with single-quoted channel IDs.

const fs = require('node:fs');
const path = require('node:path');
const { computeHash, getFileSig, sha256Text, serializeJsonForEval } = require('../utils/fs-safe.cjs');
const { minifySingleSource } = require('../compiler/js-string-pool.cjs');
const { CHANNEL_MAIN_FRAME_HOST_GUARD } = require('./host-guard.cjs');
const { tagChannelExpressionHash } = require('./channel-spec.cjs');

const isOn = (v) => v === 'on' || v === true;
const isTestEnv = () =>
  process.env.NODE_ENV === 'test' ||
  Boolean(process.env.NODE_TEST_CONTEXT) ||
  (Array.isArray(process.execArgv) && process.execArgv.some((a) => a === '--test' || a.startsWith('--test-')));

function createWorkbenchChannelBuilders({ rootDir, readSuiteConfig = null, bundleCache = null }) {
  const compiledCache = new Map();

  function resolveSuiteCfg(config) {
    const base = !isTestEnv() && typeof readSuiteConfig === 'function' ? readSuiteConfig() : {};
    const live = config && typeof config === 'object' ? config : {};
    return Object.assign({}, base, live);
  }

  function readMinifiedSources(channelId, relFiles, opts) {
    const bypass = Boolean(opts && opts.noDiskCache);
    const cacheKey = `${channelId}:${relFiles.join('|')}`;
    if (!bypass && !opts?.cachePath && compiledCache.has(cacheKey)) {
      return compiledCache.get(cacheKey);
    }
    const fileEntries = [];
    const sigParts = [];
    for (const rel of relFiles) {
      const fullPath = path.join(rootDir, rel);
      const sig = getFileSig(fullPath);
      if (sig === 'missing') return null;
      fileEntries.push({ rel, fullPath });
      sigParts.push(sig);
    }
    const compileFn = () => {
      const chunks = [];
      for (const f of fileEntries) {
        chunks.push(minifySingleSource(fs.readFileSync(f.fullPath, 'utf8')));
      }
      const joined = chunks.join('\n;\n');
      return { joined, codeHash: computeHash(joined) };
    };
    if (!bypass && bundleCache && typeof bundleCache.resolveChannelAssetsWithDiskCache === 'function') {
      const assets = bundleCache.resolveChannelAssetsWithDiskCache({
        channelName: channelId,
        sig: sigParts.join('|'),
        fileEntries,
        opts,
        compileFn,
        toCacheEntry: (a, sourceHash) => ({
          sourceHash,
          codeHash: a.codeHash,
          minCode: a.joined,
          payloadSha256: sha256Text(`${a.codeHash}\0${a.joined}`),
          updatedAt: Date.now(),
        }),
        fromCacheEntry: (e) => ({
          joined: e.minCode,
          codeHash: e.codeHash,
        }),
      });
      if (assets && assets.joined) {
        compiledCache.set(cacheKey, assets);
        return assets;
      }
    }
    const out = compileFn();
    if (!bypass) compiledCache.set(cacheKey, out);
    return out;
  }

  function wrapSimpleChannel({ channelId, relFiles, globalName, cfgSlice, invokeSync = true, opts = null }) {
    const compiled = readMinifiedSources(channelId, relFiles, opts);
    if (!compiled) return '';
    const cfgJson = serializeJsonForEval(cfgSlice || {});
    const syncStmt = invokeSync ? `if (api && typeof api.sync === 'function') api.sync(${cfgJson});` : '';
    return tagChannelExpressionHash(`(() => {
  try {
    ${CHANNEL_MAIN_FRAME_HOST_GUARD}
    const targetHash = ${JSON.stringify(compiled.codeHash)};
    void document.documentElement?.getAttribute?.('data-ag-cs-style');
    const prev = window.${globalName} || globalThis.${globalName};
    if (prev && prev.__prismCodeHash === targetHash && prev.getStatus?.()?.status !== 'destroyed') {
      const api = prev;
      ${syncStmt}
      return { ok: true, status: 'reused', channel: '${channelId}', codeHash: targetHash };
    }
    if (prev) {
      if (typeof prev.destroy === 'function') { try { prev.destroy(); } catch {} }
      if (typeof prev.dispose === 'function') { try { prev.dispose(); } catch {} }
    }
    ${compiled.joined}
    const api = window.${globalName} || globalThis.${globalName};
    if (api) api.__prismCodeHash = targetHash;
    ${syncStmt}
    return { ok: true, status: 'mounted', channel: '${channelId}', codeHash: targetHash };
  } catch (err) {
    return { ok: false, status: 'error', channel: '${channelId}', error: String(err && err.message || err).slice(0, 300), stack: String(err && err.stack || '').slice(0, 600) };
  }
})()`, compiled.codeHash);
  }

  function shouldEnableWbStream(config = null) {
    const cfg = resolveSuiteCfg(config);
    return isOn(cfg.wbStream);
  }

  function buildWbStreamExpression(config = null, opts = null) {
    const cfg = resolveSuiteCfg(config);
    if (!shouldEnableWbStream(cfg)) return '';
    return wrapSimpleChannel({
      channelId: 'wbStream',
      relFiles: ['vendor/wb-stream/craft-theme-css.js', 'vendor/wb-stream/stream-css.js', 'vendor/wb-stream/stream-client.js'],
      globalName: '__agPrismWbStream',
      cfgSlice: {
        workbenchStyleMode: cfg.workbenchStyleMode,
        wbStream: cfg.wbStream,
        wbStreamBottomLock: cfg.wbStreamBottomLock,
        wbStepUnfold: cfg.wbStepUnfold,
        wbTurnEndFold: cfg.wbTurnEndFold,
        wbGridBg: cfg.wbGridBg,
        wbChatFreeResize: cfg.wbChatFreeResize,
        wbChatWidth: cfg.wbChatWidth,
        uiFontCustom: cfg.uiFontCustom,
        overviewFontCustom: cfg.overviewFontCustom,
        cjkFontScale: cfg.cjkFontScale,
        baseFontWeight: cfg.baseFontWeight,
      },
      opts,
    });
  }

  function shouldEnableWbSidebarFooter(config = null) {
    const cfg = resolveSuiteCfg(config);
    return isOn(cfg.wbSidebarFooter) || isOn(cfg.wbFolderStatus);
  }

  function buildWbSidebarFooterExpression(config = null, opts = null) {
    const cfg = resolveSuiteCfg(config);
    if (!shouldEnableWbSidebarFooter(cfg)) return '';
    return wrapSimpleChannel({
      channelId: 'wbSidebarFooter',
      relFiles: ['vendor/wb-sidebar-footer/footer-client.js'],
      globalName: '__agPrismWbSidebarFooter',
      cfgSlice: {
        wbSidebarFooter: cfg.wbSidebarFooter,
        wbFolderStatus: cfg.wbFolderStatus,
      },
      opts,
    });
  }

  function shouldEnableWbOverview(config = null) {
    const cfg = resolveSuiteCfg(config);
    return isOn(cfg.wbOverviewPanel);
  }

  function buildWbOverviewExpression(config = null, opts = null) {
    const cfg = resolveSuiteCfg(config);
    if (!shouldEnableWbOverview(cfg)) return '';
    return wrapSimpleChannel({
      channelId: 'wbOverview',
      relFiles: ['vendor/wb-overview/overview-css.js', 'vendor/wb-overview/overview-client.js'],
      globalName: '__agPrismWbOverview',
      cfgSlice: { wbOverviewPanel: cfg.wbOverviewPanel },
      opts,
    });
  }

  function shouldEnableWbWorkspace(config = null) {
    const cfg = resolveSuiteCfg(config);
    return (
      isOn(cfg.wbInlineUndo) ||
      isOn(cfg.wbDragMention) ||
      isOn(cfg.wbProjects) ||
      isOn(cfg.wbCustomizations)
    );
  }

  function buildWbWorkspaceExpression(config = null, opts = null) {
    const cfg = resolveSuiteCfg(config);
    if (!shouldEnableWbWorkspace(cfg)) return '';
    return wrapSimpleChannel({
      channelId: 'wbWorkspace',
      relFiles: ['vendor/wb-workspace/workbench-client.js'],
      globalName: '__agPrismWbWorkspace',
      cfgSlice: {
        wbInlineUndo: cfg.wbInlineUndo,
        wbDragMention: cfg.wbDragMention,
        wbProjects: cfg.wbProjects,
        wbCustomizations: cfg.wbCustomizations,
        wbRemoteAccent: cfg.wbRemoteAccent,
      },
      opts,
    });
  }

  function shouldEnableWbSettingsUi(config = null) {
    const cfg = resolveSuiteCfg(config);
    return isOn(cfg.wbSettingsUi) || Boolean(cfg.enabled === true);
  }

  function buildWbSettingsUiExpression(config = null, opts = null) {
    const cfg = resolveSuiteCfg(config);
    if (!shouldEnableWbSettingsUi(cfg)) return '';
    return wrapSimpleChannel({
      channelId: 'wbSettingsUi',
      relFiles: ['vendor/wb-settings-ui/settings-ui.js'],
      globalName: '__agPrismWbSettingsUi',
      cfgSlice: {},
      invokeSync: false,
      opts,
    });
  }

  function shouldEnableWbChat(config = null) {
    const cfg = resolveSuiteCfg(config);
    return isOn(cfg.wbChatMode);
  }

  function buildWbChatExpression(config = null, opts = null) {
    const cfg = resolveSuiteCfg(config);
    if (!shouldEnableWbChat(cfg)) return '';
    return wrapSimpleChannel({
      channelId: 'wbChat',
      relFiles: ['vendor/wb-chat/chat-client.js'],
      globalName: '__agPrismWbChat',
      cfgSlice: { wbChatMode: cfg.wbChatMode },
      opts,
    });
  }

  return {
    shouldEnableWbStream,
    buildWbStreamExpression,
    buildWbStreamChannelExpression: buildWbStreamExpression,
    shouldEnableWbSidebarFooter,
    buildWbSidebarFooterExpression,
    buildWbSidebarFooterChannelExpression: buildWbSidebarFooterExpression,
    shouldEnableWbOverview,
    buildWbOverviewExpression,
    buildWbOverviewChannelExpression: buildWbOverviewExpression,
    shouldEnableWbWorkspace,
    buildWbWorkspaceExpression,
    buildWbWorkspaceChannelExpression: buildWbWorkspaceExpression,
    shouldEnableWbSettingsUi,
    buildWbSettingsUiExpression,
    buildWbSettingsUiChannelExpression: buildWbSettingsUiExpression,
    shouldEnableWbChat,
    buildWbChatExpression,
    buildWbChatChannelExpression: buildWbChatExpression,
  };
}

module.exports = { createWorkbenchChannelBuilders };
