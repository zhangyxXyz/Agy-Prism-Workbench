'use strict';
// L2 Dedicated 0o600 atomic config store for Prism Workbench Suite
// Keeps upstream src/config/schema.cjs & CdpClient.cs/swift 100% untouched for frictionless merges.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { writeFileAtomicNoSymlinkSync } = require('../utils/fs-safe.cjs');

const SUITE_CONFIG_FILENAME = 'obsidian-prism-workbench.json';

const DEFAULT_WORKBENCH_SUITE_CONFIG = Object.freeze({
  enabled: true,
  workbenchStyleMode: 'craft',
  uiFontCustom: '',
  overviewFontCustom: '',
  cjkFontScale: '100',
  baseFontWeight: 'default',
  wbAgentsRule: 'off',
  wbStepUnlock: 'off',
  wbCliStatusline: 'off',
  wbStream: 'on',
  wbStreamBottomLock: 'on',
  wbStepUnfold: 'on',
  wbTurnEndFold: 'off',
  wbGridBg: 'off',
  wbChatFreeResize: 'on',
  wbChatWidth: 0,
  wbSidebarFooter: 'on',
  wbFolderStatus: 'on',
  wbOverviewPanel: 'on',
  wbInlineUndo: 'on',
  wbDragMention: 'on',
  wbProjects: 'on',
  wbCustomizations: 'on',
  wbChatMode: 'on',
  wbRemoteAccent: 'cyan',
});

const REMOTE_ACCENT_VALUES = new Set(['cyan', 'accent', 'violet', 'amber', 'emerald', 'muted']);

const ON_OFF_KEYS = new Set([
  'wbAgentsRule',
  'wbStepUnlock',
  'wbCliStatusline',
  'wbStream',
  'wbStreamBottomLock',
  'wbStepUnfold',
  'wbTurnEndFold',
  'wbGridBg',
  'wbChatFreeResize',
  'wbSidebarFooter',
  'wbFolderStatus',
  'wbOverviewPanel',
  'wbInlineUndo',
  'wbDragMention',
  'wbProjects',
  'wbCustomizations',
  'wbChatMode',
]);

let cachedKey = '';
let cachedCfg = null;

function resolveSuiteConfigPath(opts = {}) {
  const home = path.resolve(opts.homeDir || os.homedir());
  const configDir = path.resolve(opts.configDir || path.join(home, '.gemini', 'config'));
  return path.join(configDir, SUITE_CONFIG_FILENAME);
}

function normalizeSuiteConfig(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const out = { ...DEFAULT_WORKBENCH_SUITE_CONFIG };
  if (typeof src.enabled === 'boolean') out.enabled = src.enabled;
  if (src.workbenchStyleMode === 'craft' || src.workbenchStyleMode === 'cyber') {
    out.workbenchStyleMode = src.workbenchStyleMode;
  }
  for (const k of ['uiFontCustom', 'overviewFontCustom']) {
    if (typeof src[k] === 'string') {
      out[k] = src[k].replace(/[\0\r\n]/g, '').slice(0, 160);
    }
  }
  if (src.cjkFontScale === '94.5' || src.cjkFontScale === '95' || src.cjkFontScale === '100') {
    out.cjkFontScale = src.cjkFontScale;
  }
  if (src.baseFontWeight === 'default' || src.baseFontWeight === '450' || src.baseFontWeight === '500') {
    out.baseFontWeight = src.baseFontWeight;
  }
  if (typeof src.wbChatWidth === 'number' && Number.isInteger(src.wbChatWidth)) {
    out.wbChatWidth = Math.max(0, Math.min(1440, src.wbChatWidth));
  }
  if (typeof src.wbRemoteAccent === 'string' && REMOTE_ACCENT_VALUES.has(src.wbRemoteAccent)) {
    out.wbRemoteAccent = src.wbRemoteAccent;
  }
  for (const k of ON_OFF_KEYS) {
    if (src[k] === 'on' || src[k] === true) out[k] = 'on';
    else if (src[k] === 'off' || src[k] === false) out[k] = 'off';
  }
  return out;
}

let cachedMissingKey = '';
let cachedMissingAt = 0;

function readWorkbenchSuiteConfig(opts = {}) {
  const fp = resolveSuiteConfigPath(opts);
  if (!opts.noCache) {
    if (cachedCfg && cachedKey === fp) return { ...cachedCfg };
    if (cachedMissingKey === fp && Date.now() - cachedMissingAt < 5000) return { ...DEFAULT_WORKBENCH_SUITE_CONFIG };
  }
  try {
    const st = fs.lstatSync(fp);
    if (!st.isSymbolicLink() && st.isFile() && st.size <= 64 * 1024) {
      const parsed = JSON.parse(fs.readFileSync(fp, 'utf8'));
      const norm = normalizeSuiteConfig(parsed);
      cachedKey = fp;
      cachedCfg = norm;
      cachedMissingKey = '';
      cachedMissingAt = 0;
      return { ...norm };
    }
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      cachedMissingKey = fp;
      cachedMissingAt = Date.now();
    }
  }
  return { ...DEFAULT_WORKBENCH_SUITE_CONFIG };
}

function writeWorkbenchSuiteConfig(nextRaw, opts = {}) {
  const fp = resolveSuiteConfigPath(opts);
  const norm = normalizeSuiteConfig(nextRaw);
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  writeFileAtomicNoSymlinkSync(fp, `${JSON.stringify(norm, null, 2)}\n`, { mode: 0o600 });
  cachedKey = fp;
  cachedCfg = norm;
  cachedMissingKey = '';
  cachedMissingAt = 0;
  return { ...norm };
}

function patchWorkbenchSuiteConfig(patch, opts = {}) {
  const cur = readWorkbenchSuiteConfig({ ...opts, noCache: true });
  const merged = Object.assign({}, cur, patch && typeof patch === 'object' ? patch : {});
  return writeWorkbenchSuiteConfig(merged, opts);
}

function invalidateWorkbenchSuiteCache() {
  cachedKey = '';
  cachedCfg = null;
}

module.exports = {
  SUITE_CONFIG_FILENAME,
  DEFAULT_WORKBENCH_SUITE_CONFIG,
  resolveSuiteConfigPath,
  normalizeSuiteConfig,
  readWorkbenchSuiteConfig,
  writeWorkbenchSuiteConfig,
  patchWorkbenchSuiteConfig,
  invalidateWorkbenchSuiteCache,
};
