'use strict';
// L2 Platform helper: Manage ~/.gemini/AGENTS.md execution-sync rules,
// Antigravity step-stream unlock (antigravity_state.pbtxt + config.json),
// and Antigravity CLI (agy) Prism Workbench statusLine deployment with idempotent rollback.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { writeFileAtomicNoSymlinkSync } = require('../utils/fs-safe.cjs');

const RULE_BEGIN = '<!-- BEGIN prism-workbench -->';
const RULE_END = '<!-- END prism-workbench -->';
const STATUSLINE_FILENAME = 'prism-workbench-statusline.mjs';

function resolvePaths(opts = {}) {
  const home = path.resolve(opts.homeDir || os.homedir());
  const geminiDir = path.resolve(opts.geminiDir || path.join(home, '.gemini'));
  const agyDir = path.join(geminiDir, 'antigravity');
  const configDir = path.join(geminiDir, 'config');
  const cliDir = path.join(geminiDir, 'antigravity-cli');
  const rootDir = path.resolve(opts.rootDir || path.join(__dirname, '..', '..'));
  return {
    home,
    geminiDir,
    agyDir,
    configDir,
    agentsMd: path.join(geminiDir, 'AGENTS.md'),
    statePbtxt: path.join(agyDir, 'antigravity_state.pbtxt'),
    hostConfigJson: path.join(configDir, 'config.json'),
    cliDir,
    cliSettingsJson: path.join(cliDir, 'settings.json'),
    cliStatuslineFile: path.join(cliDir, STATUSLINE_FILENAME),
    stateBackupFile: path.join(configDir, 'obsidian-prism-workbench-host-state.json'),
    ruleTemplateFile: path.join(rootDir, 'vendor', 'wb-rules', 'execution-sync.md'),
    statuslineTemplateFile: path.join(rootDir, 'vendor', 'wb-rules', 'statusline.mjs'),
  };
}

function readTextSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const st = fs.lstatSync(filePath);
    if (st.isSymbolicLink() || !st.isFile()) return null;
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

function readJsonSafe(filePath, fallback = null) {
  const raw = readTextSafe(filePath);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw.replace(/^\uFEFF/, '').trim());
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function loadBackupState(paths) {
  return readJsonSafe(paths.stateBackupFile, {}) || {};
}

function saveBackupState(paths, state) {
  fs.mkdirSync(path.dirname(paths.stateBackupFile), { recursive: true });
  writeFileAtomicNoSymlinkSync(paths.stateBackupFile, `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 });
}

function extractMarkedBlock(text) {
  if (!text) return null;
  const start = text.indexOf(RULE_BEGIN);
  if (start === -1) return null;
  const end = text.indexOf(RULE_END, start);
  if (end === -1) return null;
  return { start, end: end + RULE_END.length };
}

function inspectAgentsRule(opts = {}) {
  const paths = resolvePaths(opts);
  const content = readTextSafe(paths.agentsMd);
  const block = extractMarkedBlock(content);
  return {
    installed: Boolean(block),
    path: paths.agentsMd,
    exists: content !== null,
  };
}

function applyAgentsRule(opts = {}) {
  const paths = resolvePaths(opts);
  const tpl = readTextSafe(paths.ruleTemplateFile);
  if (!tpl || !tpl.includes(RULE_BEGIN) || !tpl.includes(RULE_END)) {
    return { ok: false, error: 'rule_template_missing', path: paths.ruleTemplateFile };
  }
  const blockText = tpl.trim();
  const prev = readTextSafe(paths.agentsMd);
  let next;
  let action = 'created';
  if (prev === null) {
    next = `${blockText}\n`;
  } else {
    const existing = extractMarkedBlock(prev);
    if (existing) {
      const currentBlock = prev.slice(existing.start, existing.end).trim();
      if (currentBlock === blockText) {
        return { ok: true, changed: false, action: 'unchanged', path: paths.agentsMd };
      }
      next = `${prev.slice(0, existing.start)}${blockText}${prev.slice(existing.end)}`;
      action = 'updated';
    } else {
      const sep = prev.trim().length > 0 ? '\n\n' : '';
      next = `${prev.trimEnd()}${sep}${blockText}\n`;
      action = 'appended';
    }
  }
  fs.mkdirSync(path.dirname(paths.agentsMd), { recursive: true });
  writeFileAtomicNoSymlinkSync(paths.agentsMd, next, { mode: 0o600 });
  return { ok: true, changed: true, action, path: paths.agentsMd };
}

function removeAgentsRule(opts = {}) {
  const paths = resolvePaths(opts);
  const prev = readTextSafe(paths.agentsMd);
  const existing = extractMarkedBlock(prev);
  if (!existing) {
    return { ok: true, changed: false, path: paths.agentsMd };
  }
  const before = prev.slice(0, existing.start).trimEnd();
  const after = prev.slice(existing.end).trimStart();
  const merged = before && after ? `${before}\n\n${after}\n` : before ? `${before}\n` : after ? `${after}\n` : '';
  writeFileAtomicNoSymlinkSync(paths.agentsMd, merged, { mode: 0o600 });
  return { ok: true, changed: true, path: paths.agentsMd };
}

function inspectStepUnlock(opts = {}) {
  const paths = resolvePaths(opts);
  const pbtxt = readTextSafe(paths.statePbtxt);
  const cfg = readJsonSafe(paths.hostConfigJson, null);
  const pbtxtUnlocked = pbtxt ? !/product_skin:\s*PRODUCT_SKIN_NON_TECHNICAL/.test(pbtxt) : null;
  const verboseUnlocked = Boolean(cfg && cfg.userSettings && cfg.userSettings.verboseConversationSteps === true);
  return {
    unlocked: verboseUnlocked && pbtxtUnlocked !== false,
    pbtxtUnlocked,
    verboseUnlocked,
  };
}

function applyStepUnlock(opts = {}) {
  const paths = resolvePaths(opts);
  const backup = loadBackupState(paths);
  const actions = [];
  let stateChanged = false;

  const pbtxt = readTextSafe(paths.statePbtxt);
  if (pbtxt && /product_skin:\s*PRODUCT_SKIN_NON_TECHNICAL/.test(pbtxt)) {
    const nextPb = pbtxt.replace(/product_skin:\s*PRODUCT_SKIN_NON_TECHNICAL/g, 'product_skin: PRODUCT_SKIN_DEVELOPER');
    writeFileAtomicNoSymlinkSync(paths.statePbtxt, nextPb, { mode: 0o600 });
    if (!backup.pbtxt) {
      backup.pbtxt = { changed: true, before: 'PRODUCT_SKIN_NON_TECHNICAL' };
      stateChanged = true;
    }
    actions.push('pbtxt_developer_skin');
  }

  const cfg = readJsonSafe(paths.hostConfigJson, null);
  if (cfg) {
    if (!cfg.userSettings || typeof cfg.userSettings !== 'object' || Array.isArray(cfg.userSettings)) {
      cfg.userSettings = {};
    }
    if (cfg.userSettings.verboseConversationSteps !== true) {
      if (!backup.verbose) {
        backup.verbose = {
          changed: true,
          hadKey: Object.prototype.hasOwnProperty.call(cfg.userSettings, 'verboseConversationSteps'),
          before: cfg.userSettings.verboseConversationSteps,
        };
        stateChanged = true;
      }
      cfg.userSettings.verboseConversationSteps = true;
      writeFileAtomicNoSymlinkSync(paths.hostConfigJson, `${JSON.stringify(cfg, null, 2)}\n`, { mode: 0o600 });
      actions.push('config_json_verbose_steps');
    }
  }

  if (stateChanged) saveBackupState(paths, backup);
  return { ok: true, changed: actions.length > 0, actions };
}

function removeStepUnlock(opts = {}) {
  const paths = resolvePaths(opts);
  const backup = loadBackupState(paths);
  const actions = [];

  if (backup.pbtxt?.changed) {
    const pbtxt = readTextSafe(paths.statePbtxt);
    if (pbtxt && /product_skin:\s*PRODUCT_SKIN_DEVELOPER/.test(pbtxt)) {
      const restored = pbtxt.replace(/product_skin:\s*PRODUCT_SKIN_DEVELOPER/g, 'product_skin: PRODUCT_SKIN_NON_TECHNICAL');
      writeFileAtomicNoSymlinkSync(paths.statePbtxt, restored, { mode: 0o600 });
      actions.push('pbtxt_restored');
    }
    delete backup.pbtxt;
  }

  if (backup.verbose?.changed) {
    const cfg = readJsonSafe(paths.hostConfigJson, null);
    if (cfg && cfg.userSettings && typeof cfg.userSettings === 'object') {
      if (backup.verbose.hadKey) cfg.userSettings.verboseConversationSteps = backup.verbose.before;
      else delete cfg.userSettings.verboseConversationSteps;
      writeFileAtomicNoSymlinkSync(paths.hostConfigJson, `${JSON.stringify(cfg, null, 2)}\n`, { mode: 0o600 });
      actions.push('verbose_restored');
    }
    delete backup.verbose;
  }

  saveBackupState(paths, backup);
  return { ok: true, changed: actions.length > 0, actions };
}

function inspectCliStatusline(opts = {}) {
  const paths = resolvePaths(opts);
  const scriptPresent = fs.existsSync(paths.cliStatuslineFile);
  const settings = readJsonSafe(paths.cliSettingsJson, null);
  const cmd = settings && settings.statusLine && typeof settings.statusLine.command === 'string'
    ? settings.statusLine.command
    : '';
  const active = Boolean(scriptPresent && cmd.includes(STATUSLINE_FILENAME));
  return {
    installed: active,
    scriptPresent,
    cliDirExists: fs.existsSync(paths.cliDir),
    command: cmd,
  };
}

function applyCliStatusline(opts = {}) {
  const paths = resolvePaths(opts);
  const tpl = readTextSafe(paths.statuslineTemplateFile);
  if (!tpl) {
    return { ok: false, error: 'statusline_template_missing' };
  }
  fs.mkdirSync(paths.cliDir, { recursive: true });
  writeFileAtomicNoSymlinkSync(paths.cliStatuslineFile, tpl, { mode: 0o755 });

  const backup = loadBackupState(paths);
  const settings = readJsonSafe(paths.cliSettingsJson, {}) || {};
  const desiredCmd = `node "${paths.cliStatuslineFile}"`;
  const prevStatus = settings.statusLine;
  const alreadyOurs = Boolean(prevStatus && typeof prevStatus.command === 'string' && (prevStatus.command.includes(STATUSLINE_FILENAME) || prevStatus.command.includes(LEGACY_STATUSLINE_FILENAME)));
  if (!alreadyOurs && !backup.cliStatusLine) {
    backup.cliStatusLine = {
      hadKey: Object.prototype.hasOwnProperty.call(settings, 'statusLine'),
      before: prevStatus === undefined ? null : prevStatus,
    };
    saveBackupState(paths, backup);
  }
  settings.statusLine = { type: 'command', command: desiredCmd };
  writeFileAtomicNoSymlinkSync(paths.cliSettingsJson, `${JSON.stringify(settings, null, 2)}\n`, { mode: 0o600 });
  return { ok: true, changed: true, script: paths.cliStatuslineFile, command: desiredCmd };
}

function removeCliStatusline(opts = {}) {
  const paths = resolvePaths(opts);
  const backup = loadBackupState(paths);
  let changed = false;

  if (fs.existsSync(paths.cliStatuslineFile)) {
    try {
      const st = fs.lstatSync(paths.cliStatuslineFile);
      if (!st.isSymbolicLink() && st.isFile()) {
        fs.unlinkSync(paths.cliStatuslineFile);
        changed = true;
      }
    } catch {}
  }

  const settings = readJsonSafe(paths.cliSettingsJson, null);
  if (settings && settings.statusLine && typeof settings.statusLine.command === 'string' && settings.statusLine.command.includes(STATUSLINE_FILENAME)) {
    if (backup.cliStatusLine && backup.cliStatusLine.hadKey) {
      settings.statusLine = backup.cliStatusLine.before;
    } else {
      delete settings.statusLine;
    }
    writeFileAtomicNoSymlinkSync(paths.cliSettingsJson, `${JSON.stringify(settings, null, 2)}\n`, { mode: 0o600 });
    changed = true;
  }

  if (backup.cliStatusLine) {
    delete backup.cliStatusLine;
    saveBackupState(paths, backup);
  }
  return { ok: true, changed };
}

function inspectWorkbenchHostIntegrations(opts = {}) {
  return {
    agentsRule: inspectAgentsRule(opts),
    stepUnlock: inspectStepUnlock(opts),
    cliStatusline: inspectCliStatusline(opts),
  };
}

module.exports = {
  RULE_BEGIN,
  RULE_END,
  STATUSLINE_FILENAME,
  resolvePaths,
  inspectAgentsRule,
  applyAgentsRule,
  removeAgentsRule,
  inspectStepUnlock,
  applyStepUnlock,
  removeStepUnlock,
  inspectCliStatusline,
  applyCliStatusline,
  removeCliStatusline,
  inspectWorkbenchHostIntegrations,
};
