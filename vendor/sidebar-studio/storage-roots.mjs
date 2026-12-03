// Sidebar Studio 存储根目录校验与读写辅助（独立轻量模块，保持 sidebar-service.mjs 不膨胀）
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const WIN_PERSONAL_REG_KEY = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders';
const WIN_PERSONAL_REG_VAL = 'Personal';
const USER_DOCS_CACHE_SYM = Symbol.for('obsidianPrism.userDocumentsDirCache');

function expandWinEnv(rawPath, env, homeDir) {
  const s = String(rawPath || '').trim();
  if (!s.includes('%')) return s;
  const map = new Map();
  if (env && typeof env === 'object') {
    for (const [k, v] of Object.entries(env)) {
      if (typeof v === 'string' && v.length > 0) map.set(k.toLowerCase(), v);
    }
  }
  if (!map.has('userprofile') && homeDir) map.set('userprofile', homeDir);
  return s.replace(/%([A-Za-z0-9_()-]+)%/g, (m, name) => map.get(String(name).toLowerCase()) || m);
}

function parseRegPersonal(text) {
  const re = /^\s*Personal\s+REG_(?:EXPAND_)?SZ\s+(.+?)\s*$/i;
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = re.exec(line);
    if (m && m[1]) return m[1].trim();
  }
  return '';
}

function finalizeWinDocsPath(raw, env, homeDir) {
  const exp = expandWinEnv(raw, env, homeDir).replace(/^"(.*)"$/, '$1').trim();
  if (!exp || exp.includes('%') || /[\u0000-\u001f\u007f]/.test(exp)) return '';
  if (/^\\\\|^\/\//.test(exp) || !/^[A-Za-z]:[\\/]/.test(exp)) return '';
  return path.win32.normalize(exp).replace(/[\\/]+$/, (m, off) => (off <= 2 ? m[0] : ''));
}

function resolveWindowsDocumentsDir(homeDir, env, execSyncFn, existsSyncFn) {
  try {
    const out = execSyncFn('reg.exe', ['query', WIN_PERSONAL_REG_KEY, '/v', WIN_PERSONAL_REG_VAL], {
      encoding: 'buffer',
      windowsHide: true,
      timeout: 1500,
      maxBuffer: 64 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const buf = Buffer.isBuffer(out) ? out : Buffer.from(String(out || ''), 'utf8');
    let utf8Valid = true;
    let utf8Path = '';
    try {
      const txt = new TextDecoder('utf-8', { fatal: true }).decode(buf);
      utf8Path = finalizeWinDocsPath(parseRegPersonal(txt), env, homeDir);
    } catch {
      utf8Valid = false;
      utf8Path = finalizeWinDocsPath(parseRegPersonal(buf.toString('utf8')), env, homeDir);
    }
    let gbPath = '';
    try {
      gbPath = finalizeWinDocsPath(parseRegPersonal(new TextDecoder('gb18030').decode(buf)), env, homeDir);
    } catch {}
    if (utf8Path && (!gbPath || utf8Path === gbPath)) return utf8Path;
    if (!utf8Path && gbPath) return gbPath;
    if (utf8Path && gbPath) {
      const uOk = Boolean(existsSyncFn && existsSyncFn(utf8Path));
      const gOk = Boolean(existsSyncFn && existsSyncFn(gbPath));
      if (gOk && !uOk) return gbPath;
      if (uOk && !gOk) return utf8Path;
      return utf8Valid && !utf8Path.includes('\uFFFD') ? utf8Path : gbPath;
    }
  } catch {}
  return path.win32.join(homeDir, 'Documents');
}

function expandPosixHome(raw, homeDir) {
  const s = String(raw || '').trim().replace(/\\(["\\])/g, '$1');
  if (!s || /[\u0000-\u001f\u007f]/.test(s)) return '';
  const expanded = s.replace(/^\$(?:\{HOME\}|HOME)(?=\/|$)/, homeDir.replace(/\/+$/, ''));
  if (!expanded.startsWith('/')) return '';
  const norm = path.posix.normalize(expanded).replace(/\/+$/, '') || '/';
  const normHome = path.posix.normalize(homeDir).replace(/\/+$/, '') || '/';
  return norm === '/' || norm === normHome ? '' : norm;
}

function resolveLinuxDocumentsDir(homeDir, env, readFileSyncFn, lstatSyncFn) {
  const fromEnv = expandPosixHome(env?.XDG_DOCUMENTS_DIR, homeDir);
  if (fromEnv) return fromEnv;
  const cfgBase = (typeof env?.XDG_CONFIG_HOME === 'string' && env.XDG_CONFIG_HOME.startsWith('/'))
    ? env.XDG_CONFIG_HOME
    : path.posix.join(homeDir, '.config');
  const dirsFile = path.posix.join(cfgBase, 'user-dirs.dirs');
  try {
    const st = lstatSyncFn(dirsFile);
    if (!st.isSymbolicLink() && st.isFile() && st.size <= 64 * 1024) {
      const text = String(readFileSyncFn(dirsFile, 'utf8') || '');
      for (const line of text.split(/\r?\n/)) {
        if (/^\s*#/.test(line)) continue;
        const m = /^\s*XDG_DOCUMENTS_DIR\s*=\s*(?:"([^"\r\n]+)"|'([^'\r\n]+)'|([^\s#\r\n]+))/.exec(line);
        if (m) {
          const cand = expandPosixHome(m[1] || m[2] || m[3] || '', homeDir);
          if (cand) return cand;
        }
      }
    }
  } catch {}
  return path.posix.join(homeDir, 'Documents');
}

export function resolveUserDocumentsDir(opts = {}) {
  const platform = typeof opts.platform === 'string' ? opts.platform : process.platform;
  const homeDir = typeof opts.homeDir === 'string' && opts.homeDir.trim() ? opts.homeDir.trim() : os.homedir();
  const env = opts.env && typeof opts.env === 'object' ? opts.env : process.env;
  const hasCustom = Boolean(
    opts.platform || opts.homeDir || opts.env || opts.execFileSync || opts.existsSync || opts.readFileSync || opts.lstatSync
  );
  const useCache = typeof opts.useCache === 'boolean' ? opts.useCache : !hasCustom;
  if (useCache && typeof globalThis[USER_DOCS_CACHE_SYM] === 'string' && globalThis[USER_DOCS_CACHE_SYM]) {
    return globalThis[USER_DOCS_CACHE_SYM];
  }
  let resolved;
  if (platform === 'win32') {
    resolved = resolveWindowsDocumentsDir(
      homeDir,
      env,
      opts.execFileSync || execFileSync,
      opts.existsSync || fs.existsSync
    );
  } else if (platform === 'linux') {
    resolved = resolveLinuxDocumentsDir(
      homeDir,
      env,
      opts.readFileSync || fs.readFileSync,
      opts.lstatSync || fs.lstatSync
    );
  } else {
    resolved = path.posix.join(homeDir, 'Documents');
  }
  if (useCache) globalThis[USER_DOCS_CACHE_SYM] = resolved;
  return resolved;
}

export function buildStorageRootsResult(svc, stateObj = null) {
  const st = stateObj || svc._state;
  const sparkRoot = svc.sandboxMode ? svc.defaultSparkRoot : (st?.prefs?.sparkRoot || svc.defaultSparkRoot);
  const knowledgeRoot = svc.sandboxMode ? svc.knowledgeSpaceDir : (st?.prefs?.knowledgeRoot || svc.knowledgeSpaceDir);
  const norm = (p) => {
    const r = path.resolve(p);
    return process.platform === 'win32' ? r.toLowerCase() : r;
  };
  return {
    sparkRoot,
    knowledgeRoot,
    defaultSparkRoot: svc.defaultSparkRoot,
    defaultKnowledgeRoot: svc.knowledgeSpaceDir,
    sparkCustomized: norm(sparkRoot) !== norm(svc.defaultSparkRoot),
    knowledgeCustomized: norm(knowledgeRoot) !== norm(svc.knowledgeSpaceDir),
  };
}

export function migrateLegacyUncreatedRoots(svc, stateObj, opts = {}) {
  if (!svc || svc.sandboxMode || !stateObj || !stateObj.prefs || typeof stateObj.prefs !== 'object') return false;
  const homeDir = path.resolve(opts.homeDir || os.homedir());
  const legacySparkList = [
    path.join(homeDir, 'Documents', 'Antigravity-Spark'),
    path.join(homeDir, 'Documents', 'Antigravity', 'spark'),
  ];
  const legacyKnowList = [
    path.join(homeDir, '.gemini', 'antigravity', 'prism-knowledge-space'),
    path.join(homeDir, 'Documents', 'Antigravity', 'prism-knowledge-space'),
  ];
  const norm = (p) => {
    const r = path.resolve(String(p || ''));
    return process.platform === 'win32' ? r.toLowerCase() : r;
  };
  let changed = false;
  const curSpark = typeof stateObj.prefs.sparkRoot === 'string' ? stateObj.prefs.sparkRoot.trim() : '';
  if (
    curSpark &&
    legacySparkList.some((c) => norm(curSpark) === norm(c)) &&
    norm(curSpark) !== norm(svc.defaultSparkRoot) &&
    !fs.existsSync(curSpark)
  ) {
    stateObj.prefs.sparkRoot = svc.defaultSparkRoot;
    changed = true;
  }
  const curKnow = typeof stateObj.prefs.knowledgeRoot === 'string' ? stateObj.prefs.knowledgeRoot.trim() : '';
  if (
    curKnow &&
    legacyKnowList.some((c) => norm(curKnow) === norm(c)) &&
    norm(curKnow) !== norm(svc.knowledgeSpaceDir) &&
    !fs.existsSync(curKnow)
  ) {
    stateObj.prefs.knowledgeRoot = svc.knowledgeSpaceDir;
    changed = true;
  }
  if (changed && typeof svc._saveStateAtomic === 'function') {
    try { svc._saveStateAtomic(stateObj); } catch {}
  }
  return changed;
}

export function validateStorageRootInput(rawValue, fallbackDefault, opts = {}) {
  const { maxPathLen = 1024, platform = process.platform, isBlockedUncPath, isPathInsideDir, hasControlChars, configDir } = opts;
  if (rawValue === '' || rawValue === null) {
    return { ok: true, value: fallbackDefault, isReset: true };
  }
  if (typeof rawValue !== 'string') {
    return { ok: false, error: 'Storage root path must be a string' };
  }
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { ok: true, value: fallbackDefault, isReset: true };
  }
  if (trimmed.length > maxPathLen || hasControlChars(trimmed) || trimmed.includes('\0')) {
    return { ok: false, error: 'Storage root path is too long or contains invalid control characters' };
  }
  if (isBlockedUncPath(trimmed)) {
    return { ok: false, error: 'Remote UNC or NT device paths are not allowed' };
  }
  if (!path.isAbsolute(trimmed)) {
    return { ok: false, error: 'Storage root path must be an absolute directory path' };
  }
  const resolved = path.resolve(trimmed);
  if (isBlockedUncPath(resolved)) {
    return { ok: false, error: 'Remote UNC or NT device paths are not allowed' };
  }
  if (path.dirname(resolved) === resolved) {
    return { ok: false, error: 'Filesystem or drive root directory cannot be used as storage root' };
  }

  const homeDir = os.homedir();
  const blockedRoots = [
    configDir,
    path.join(homeDir, '.ssh'),
    path.join(homeDir, '.aws'),
    path.join(homeDir, '.gnupg'),
    path.join(homeDir, '.kube'),
  ].filter(Boolean);
  if (platform === 'win32') {
    const sysDrive = process.env.SystemDrive || 'C:';
    blockedRoots.push(
      path.join(sysDrive + '\\', 'Windows'),
      path.join(sysDrive + '\\', 'Program Files'),
      path.join(sysDrive + '\\', 'Program Files (x86)'),
      path.join(sysDrive + '\\', 'ProgramData')
    );
  } else {
    blockedRoots.push('/etc', '/usr', '/bin', '/sbin', '/System', '/Library');
  }
  const isBlockedSensitive = (cand) => blockedRoots.some((b) => isPathInsideDir(b, cand, true));
  if (isBlockedSensitive(resolved)) {
    return { ok: false, error: 'System or sensitive configuration directories are not allowed' };
  }

  let checkTarget = resolved;
  let foundExisting = false;
  for (let depth = 0; depth < 32; depth++) {
    if (fs.existsSync(checkTarget)) {
      foundExisting = true;
      break;
    }
    const parent = path.dirname(checkTarget);
    if (!parent || parent === checkTarget) break;
    checkTarget = parent;
  }
  if (!foundExisting) {
    return { ok: false, error: 'Parent drive or directory does not exist' };
  }
  try {
    const st = fs.lstatSync(checkTarget);
    if (st.isSymbolicLink()) {
      return { ok: false, error: 'Symbolic link directories are not allowed as storage root' };
    }
    if (!st.isDirectory()) {
      return { ok: false, error: 'Target path is not a directory' };
    }
    const realCheck = fs.realpathSync(checkTarget);
    if (isBlockedUncPath(realCheck) || isBlockedSensitive(realCheck)) {
      return { ok: false, error: 'Resolved directory points to a blocked location' };
    }
    const normEq = (a, b) => (process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b);
    if (normEq(path.resolve(checkTarget), resolved)) {
      return { ok: true, value: realCheck, isReset: false };
    }
  } catch {
    return { ok: false, error: 'Target directory is inaccessible' };
  }
  return { ok: true, value: resolved, isReset: false };
}

export function applyStorageRootsUpdate(svc, payload, ctx) {
  const { requestId, fingerprint, errorCodes, makeRpcError, knowledgeScopeRef, cloneJson, normalizePathForCompare, isPlainObject, valOpts } = ctx;
  if (svc.sandboxMode) {
    return { ok: false, rev: svc._state.rev, error: makeRpcError(errorCodes.CAPABILITY_UNAVAILABLE, 'Changing storage roots is disabled in sandboxMode'), snapshot: svc._buildSnapshot() };
  }
  const patch = isPlainObject(payload?.patch) ? payload.patch : (isPlainObject(payload) ? payload : {});
  const hasSpark = Object.prototype.hasOwnProperty.call(patch, 'sparkRoot');
  const hasKnow = Object.prototype.hasOwnProperty.call(patch, 'knowledgeRoot');
  if (!hasSpark && !hasKnow) {
    return { ok: true, rev: svc._state.rev, result: buildStorageRootsResult(svc), snapshot: svc._buildSnapshot() };
  }
  let nextSpark = svc._state.prefs.sparkRoot || svc.defaultSparkRoot;
  let nextKnow = svc._state.prefs.knowledgeRoot || svc.knowledgeSpaceDir;
  if (hasSpark) {
    const chk = validateStorageRootInput(patch.sparkRoot, svc.defaultSparkRoot, valOpts);
    if (!chk.ok) return { ok: false, rev: svc._state.rev, error: makeRpcError(errorCodes.INVALID_ARGUMENT, chk.error), snapshot: svc._buildSnapshot() };
    nextSpark = chk.value;
  }
  if (hasKnow) {
    const chk = validateStorageRootInput(patch.knowledgeRoot, svc.knowledgeSpaceDir, valOpts);
    if (!chk.ok) return { ok: false, rev: svc._state.rev, error: makeRpcError(errorCodes.INVALID_ARGUMENT, chk.error), snapshot: svc._buildSnapshot() };
    nextKnow = chk.value;
  }
  const next = cloneJson(svc._state);
  const prevKnow = next.prefs.knowledgeRoot || svc.knowledgeSpaceDir;
  next.prefs.sparkRoot = nextSpark;
  next.prefs.knowledgeRoot = nextKnow;
  if (hasKnow && normalizePathForCompare(prevKnow) !== normalizePathForCompare(nextKnow) && isPlainObject(next.projectScopes?.[knowledgeScopeRef])) {
    const scope = next.projectScopes[knowledgeScopeRef];
    if (scope.permissionStatus === 'pending' && !scope.applied && !scope.baseline) delete next.projectScopes[knowledgeScopeRef];
    else scope.permissionStatus = 'needs-reconciliation';
  }
  next.rev = svc._state.rev + 1;
  const result = buildStorageRootsResult(svc, next);
  const response = { ok: true, rev: next.rev, result };
  if (requestId) svc._recordReceiptOnState(next, requestId, fingerprint, response);
  svc._saveStateAtomic(next);
  svc._state = next;
  return { ...response, snapshot: svc._buildSnapshot() };
}
