// L3 Read-only Overview Snapshot & Safe Workspace Helper (<= 800 lines, 0 SQLite, 0 PowerShell, 0 secret leak)
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { revealPathOnWindows, openPathOnWindows } from '../../src/security/win-picker.mjs';

const require = createRequire(import.meta.url);
const { writeFileAtomicNoSymlinkSync } = require('../../src/utils/fs-safe.cjs');

const SNAPSHOT_TTL_MS = 15000;
const INVENTORY_TTL_MS = 60000;
const GIT_STAT_RECHECK_MS = 30000;
const GIT_SAFE_ARGS = ['--no-optional-locks', '-c', 'core.fsmonitor=false', '-c', 'protocol.ext.allow=never'];
const snapshotCache = new Map();
const inventoryCache = new Map();
const gitWorkspaceCache = new Map();
const inFlightSnapshots = new Map();

function execFileAsync(cmd, args, opts) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, opts, (err, stdout) => {
      if (err) reject(err);
      else resolve(stdout);
    });
  });
}

async function isSafeDirAsync(dirPath) {
  if (typeof dirPath !== 'string' || !dirPath.trim()) return false;
  if (/^\\\\|^\/\//.test(dirPath.trim())) return false;
  try {
    const resolved = path.resolve(dirPath.trim());
    const st = await fsp.lstat(resolved);
    return !st.isSymbolicLink() && st.isDirectory();
  } catch {
    return false;
  }
}

const BLOCKED_OPEN_EXT_RE = /\.(?:exe|bat|cmd|com|msi|msp|ps1|psm1|vbs|vbe|js|jse|wsf|wsh|scr|hta|cpl|pif|reg|dll|sh|command|app)$/i;

function listEntriesWithPaths(dirPath, maxItems = 128) {
  const names = [];
  const paths = {};
  if (!isSafeDir(dirPath)) return { names, paths };
  try {
    const resolved = path.resolve(dirPath);
    const ents = fs.readdirSync(resolved, { withFileTypes: true });
    for (const ent of ents) {
      if (ent.name.startsWith('.')) continue;
      names.push(ent.name);
      paths[ent.name] = path.join(resolved, ent.name).replace(/\\/g, '/');
      if (names.length >= maxItems) break;
    }
    names.sort((a, b) => a.localeCompare(b));
  } catch {}
  return { names, paths };
}

async function listEntriesWithPathsAsync(dirPath, maxItems = 128) {
  const names = [];
  const paths = {};
  if (!(await isSafeDirAsync(dirPath))) return { names, paths };
  try {
    const resolved = path.resolve(dirPath);
    const ents = await fsp.readdir(resolved, { withFileTypes: true });
    for (const ent of ents) {
      if (ent.name.startsWith('.')) continue;
      names.push(ent.name);
      paths[ent.name] = path.join(resolved, ent.name).replace(/\\/g, '/');
      if (names.length >= maxItems) break;
    }
    names.sort((a, b) => a.localeCompare(b));
  } catch {}
  return { names, paths };
}

function mergeNamedSources(sources) {
  const names = new Set();
  const paths = {};
  for (const src of sources) {
    if (!src) continue;
    for (const n of src.names || []) {
      names.add(n);
      if (src.paths && src.paths[n]) paths[n] = src.paths[n];
    }
  }
  return { names: Array.from(names).sort((a, b) => a.localeCompare(b)), paths };
}

async function readMcpEntriesAsync(configDir, relFiles = ['mcp_config.json', 'mcp.json'], prefix = '') {
  const names = new Set();
  const paths = {};
  for (const rel of relFiles) {
    const fp = path.join(configDir, rel);
    const parsed = await readJsonFileSafeAsync(fp);
    if (!parsed) continue;
    const before = new Set(names);
    addMcpKeys(parsed, names, prefix);
    const normFp = path.resolve(fp).replace(/\\/g, '/');
    for (const n of names) {
      if (!before.has(n) || !paths[n]) paths[n] = normFp;
    }
  }
  return { names: Array.from(names).sort((a, b) => a.localeCompare(b)), paths };
}

function readMcpEntries(configDir, relFiles = ['mcp_config.json', 'mcp.json'], prefix = '') {
  const names = new Set();
  const paths = {};
  for (const rel of relFiles) {
    const fp = path.join(configDir, rel);
    const parsed = readJsonFileSafe(fp);
    if (!parsed) continue;
    const before = new Set(names);
    addMcpKeys(parsed, names, prefix);
    const normFp = path.resolve(fp).replace(/\\/g, '/');
    for (const n of names) {
      if (!before.has(n) || !paths[n]) paths[n] = normFp;
    }
  }
  return { names: Array.from(names).sort((a, b) => a.localeCompare(b)), paths };
}

async function listEntryNamesAsync(dirPath, maxItems = 128) {
  return (await listEntriesWithPathsAsync(dirPath, maxItems)).names;
}

async function readJsonFileSafeAsync(fp, maxBytes = 512 * 1024) {
  try {
    const st = await fsp.lstat(fp);
    if (st.isSymbolicLink() || !st.isFile() || st.size > maxBytes) return null;
    return JSON.parse(await fsp.readFile(fp, 'utf8'));
  } catch {
    return null;
  }
}

function addMcpKeys(parsed, names, prefix = '') {
  const servers = parsed?.mcpServers || parsed?.servers;
  if (!servers || typeof servers !== 'object' || Array.isArray(servers)) return;
  for (const [k, cfg] of Object.entries(servers)) {
    const raw = String(k || '').trim();
    if (!raw) continue;
    if (cfg && typeof cfg === 'object' && (cfg.disabled === true || cfg.enabled === false)) continue;
    const full = prefix && !raw.startsWith(`${prefix}_`) ? `${prefix}_${raw}` : raw;
    names.add(full);
  }
}

async function readMcpServerNamesAsync(configDir, relFiles = ['mcp_config.json', 'mcp.json'], prefix = '') {
  const names = new Set();
  for (const rel of relFiles) {
    const parsed = await readJsonFileSafeAsync(path.join(configDir, rel));
    if (parsed) addMcpKeys(parsed, names, prefix);
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
}

function resolveSafeSkillsJsonDir(rawDir, baseDir, requireInsideBase = false) {
  if (typeof rawDir !== 'string' || !rawDir.trim()) return '';
  const trimmed = rawDir.trim();
  if (/^\\\\|^\/\//.test(trimmed)) return '';
  if (path.isAbsolute(trimmed)) return path.resolve(trimmed);
  if (!baseDir) return '';
  const baseResolved = path.resolve(baseDir);
  const resolved = path.resolve(baseResolved, trimmed);
  if (requireInsideBase) {
    const cmp = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
    const b = cmp(baseResolved);
    const r = cmp(resolved);
    if (r !== b && !r.startsWith(b + path.sep)) return '';
  }
  return resolved;
}

async function scanPluginsInventoryAsync(pluginsDir) {
  const mcpServers = new Set();
  const skills = new Set();
  const agents = new Set();
  const rules = new Set();
  const paths = { mcpServers: {}, skills: {}, agents: {}, rules: {} };
  if (!(await isSafeDirAsync(pluginsDir))) return { mcpServers: [], skills: [], agents: [], rules: [], paths };
  try {
    const ents = await fsp.readdir(pluginsDir, { withFileTypes: true });
    for (const ent of ents) {
      if (!ent.isDirectory() || ent.name.startsWith('.')) continue;
      const pDir = path.join(pluginsDir, ent.name);
      if (!(await isSafeDirAsync(pDir))) continue;
      const meta = await readJsonFileSafeAsync(path.join(pDir, 'plugin.json'), 128 * 1024);
      if (meta && (meta.disabled === true || meta.forceDisabled === true)) continue;
      const pName = (typeof meta?.name === 'string' && meta.name.trim()) || ent.name;
      const [pMcps, pSkills, pAgents, pRules] = await Promise.all([
        readMcpEntriesAsync(pDir, ['mcp_config.json', 'mcp.json', '.mcp.json'], pName),
        listEntriesWithPathsAsync(path.join(pDir, 'skills')),
        listEntriesWithPathsAsync(path.join(pDir, 'agents')),
        listEntriesWithPathsAsync(path.join(pDir, 'rules')),
      ]);
      for (const m of pMcps.names) { mcpServers.add(m); paths.mcpServers[m] = pMcps.paths[m]; }
      for (const s of pSkills.names) { skills.add(s); paths.skills[s] = pSkills.paths[s]; }
      for (const a of pAgents.names) { agents.add(a); paths.agents[a] = pAgents.paths[a]; }
      for (const r of pRules.names) { rules.add(r); paths.rules[r] = pRules.paths[r]; }
    }
  } catch {}
  return {
    mcpServers: Array.from(mcpServers).sort((a, b) => a.localeCompare(b)),
    skills: Array.from(skills).sort((a, b) => a.localeCompare(b)),
    agents: Array.from(agents).sort((a, b) => a.localeCompare(b)),
    rules: Array.from(rules).sort((a, b) => a.localeCompare(b)),
    paths,
  };
}

async function readSkillsJsonEntriesAsync(jsonDir, baseDir = '', requireInsideBase = false) {
  const parsed = await readJsonFileSafeAsync(path.join(jsonDir, 'skills.json'), 128 * 1024);
  const entries = Array.isArray(parsed?.entries) ? parsed.entries : [];
  const out = new Set();
  const paths = {};
  for (const item of entries.slice(0, 16)) {
    const raw = typeof item === 'string' ? item : item?.path;
    const dir = resolveSafeSkillsJsonDir(raw, baseDir || jsonDir, requireInsideBase);
    if (!dir) continue;
    const res = await listEntriesWithPathsAsync(dir);
    for (const s of res.names) { out.add(s); paths[s] = res.paths[s]; }
  }
  return { names: Array.from(out).sort((a, b) => a.localeCompare(b)), paths };
}

async function pathExistsAsync(fp) {
  try {
    await fsp.access(fp);
    return true;
  } catch {
    return false;
  }
}

async function readGitMetaSigAsync(resolvedDir) {
  const parts = [];
  for (const rel of ['HEAD', 'index']) {
    try {
      const st = await fsp.stat(path.join(resolvedDir, '.git', rel));
      parts.push(`${rel}:${st.mtimeMs}:${st.size}`);
    } catch {
      parts.push(`${rel}:-`);
    }
  }
  return parts.join('|');
}

async function inspectGitWorkspaceAsync(workspaceDir, force = false) {
  if (!(await isSafeDirAsync(workspaceDir))) {
    return { available: false, dir: '', name: '', branch: '', dirtyCount: 0, added: 0, deleted: 0 };
  }
  const resolved = path.resolve(workspaceDir);
  const metaSig = await readGitMetaSigAsync(resolved);
  const now = Date.now();
  if (!force) {
    const cached = gitWorkspaceCache.get(resolved);
    if (cached && cached.metaSig === metaSig && now - cached.ts < GIT_STAT_RECHECK_MS) {
      return cached.value;
    }
  }
  const name = path.basename(resolved);
  const displayDir = resolved.replace(/\\/g, '/');
  const gitOpts = { cwd: resolved, encoding: 'utf8', timeout: 2500, windowsHide: true, maxBuffer: 2 * 1024 * 1024 };
  try {
    const [statusRes, diffRes] = await Promise.allSettled([
      execFileAsync('git', [...GIT_SAFE_ARGS, 'status', '--porcelain=v1', '-b'], gitOpts),
      execFileAsync('git', [...GIT_SAFE_ARGS, 'diff', '--numstat', 'HEAD'], gitOpts),
    ]);
    if (statusRes.status !== 'fulfilled') {
      const miss = { available: false, dir: displayDir, name, branch: '', dirtyCount: 0, added: 0, deleted: 0 };
      if (gitWorkspaceCache.size > 16) gitWorkspaceCache.clear();
      gitWorkspaceCache.set(resolved, { ts: now, metaSig, value: miss });
      return miss;
    }
    const lines = String(statusRes.value || '').split(/\r?\n/).filter(Boolean);
    let branch = '';
    let dirtyCount = 0;
    for (let i = 0; i < lines.length; i++) {
      if (i === 0 && lines[i].startsWith('## ')) branch = lines[i].slice(3).split('...')[0].trim();
      else dirtyCount += 1;
    }
    let added = 0;
    let deleted = 0;
    if (diffRes.status === 'fulfilled') {
      for (const ln of String(diffRes.value || '').split(/\r?\n/)) {
        const m = /^(\d+)\t(\d+)\t/.exec(ln);
        if (m) {
          added += Number(m[1]) || 0;
          deleted += Number(m[2]) || 0;
        }
      }
    }
    const val = { available: true, dir: displayDir, name, branch, dirtyCount, added, deleted };
    if (gitWorkspaceCache.size > 16) gitWorkspaceCache.clear();
    gitWorkspaceCache.set(resolved, { ts: Date.now(), metaSig, value: val });
    return val;
  } catch {
    return { available: false, dir: displayDir, name, branch: '', dirtyCount: 0, added: 0, deleted: 0 };
  }
}

function isSafeDir(dirPath) {
  if (typeof dirPath !== 'string' || !dirPath.trim()) return false;
  if (/^\\\\|^\/\//.test(dirPath.trim())) return false;
  try {
    const resolved = path.resolve(dirPath.trim());
    const st = fs.lstatSync(resolved);
    return !st.isSymbolicLink() && st.isDirectory();
  } catch {
    return false;
  }
}

function listEntryNames(dirPath, maxItems = 128) {
  if (!isSafeDir(dirPath)) return [];
  try {
    const ents = fs.readdirSync(dirPath, { withFileTypes: true });
    const out = [];
    for (const ent of ents) {
      if (ent.name.startsWith('.')) continue;
      out.push(ent.name);
      if (out.length >= maxItems) break;
    }
    return out.sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

function readJsonFileSafe(fp, maxBytes = 512 * 1024) {
  try {
    const st = fs.lstatSync(fp);
    if (st.isSymbolicLink() || !st.isFile() || st.size > maxBytes) return null;
    return JSON.parse(fs.readFileSync(fp, 'utf8'));
  } catch {
    return null;
  }
}

function readMcpServerNames(configDir, relFiles = ['mcp_config.json', 'mcp.json'], prefix = '') {
  const names = new Set();
  for (const rel of relFiles) {
    const parsed = readJsonFileSafe(path.join(configDir, rel));
    if (parsed) addMcpKeys(parsed, names, prefix);
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
}

function scanPluginsInventory(pluginsDir) {
  const mcpServers = new Set();
  const skills = new Set();
  const agents = new Set();
  const rules = new Set();
  const paths = { mcpServers: {}, skills: {}, agents: {}, rules: {} };
  if (!isSafeDir(pluginsDir)) return { mcpServers: [], skills: [], agents: [], rules: [], paths };
  try {
    const ents = fs.readdirSync(pluginsDir, { withFileTypes: true });
    for (const ent of ents) {
      if (!ent.isDirectory() || ent.name.startsWith('.')) continue;
      const pDir = path.join(pluginsDir, ent.name);
      if (!isSafeDir(pDir)) continue;
      const meta = readJsonFileSafe(path.join(pDir, 'plugin.json'), 128 * 1024);
      if (meta && (meta.disabled === true || meta.forceDisabled === true)) continue;
      const pName = (typeof meta?.name === 'string' && meta.name.trim()) || ent.name;
      const pMcps = readMcpEntries(pDir, ['mcp_config.json', 'mcp.json', '.mcp.json'], pName);
      const pSkills = listEntriesWithPaths(path.join(pDir, 'skills'));
      const pAgents = listEntriesWithPaths(path.join(pDir, 'agents'));
      const pRules = listEntriesWithPaths(path.join(pDir, 'rules'));
      for (const m of pMcps.names) { mcpServers.add(m); paths.mcpServers[m] = pMcps.paths[m]; }
      for (const s of pSkills.names) { skills.add(s); paths.skills[s] = pSkills.paths[s]; }
      for (const a of pAgents.names) { agents.add(a); paths.agents[a] = pAgents.paths[a]; }
      for (const r of pRules.names) { rules.add(r); paths.rules[r] = pRules.paths[r]; }
    }
  } catch {}
  return {
    mcpServers: Array.from(mcpServers).sort((a, b) => a.localeCompare(b)),
    skills: Array.from(skills).sort((a, b) => a.localeCompare(b)),
    agents: Array.from(agents).sort((a, b) => a.localeCompare(b)),
    rules: Array.from(rules).sort((a, b) => a.localeCompare(b)),
    paths,
  };
}

function readSkillsJsonEntries(jsonDir, baseDir = '', requireInsideBase = false) {
  const parsed = readJsonFileSafe(path.join(jsonDir, 'skills.json'), 128 * 1024);
  const entries = Array.isArray(parsed?.entries) ? parsed.entries : [];
  const out = new Set();
  const paths = {};
  for (const item of entries.slice(0, 16)) {
    const raw = typeof item === 'string' ? item : item?.path;
    const dir = resolveSafeSkillsJsonDir(raw, baseDir || jsonDir, requireInsideBase);
    if (!dir) continue;
    const res = listEntriesWithPaths(dir);
    for (const s of res.names) { out.add(s); paths[s] = res.paths[s]; }
  }
  return { names: Array.from(out).sort((a, b) => a.localeCompare(b)), paths };
}

function inspectGitWorkspace(workspaceDir) {
  if (!isSafeDir(workspaceDir)) {
    return { available: false, dir: '', name: '', branch: '', dirtyCount: 0, added: 0, deleted: 0 };
  }
  const resolved = path.resolve(workspaceDir);
  const name = path.basename(resolved);
  const displayDir = resolved.replace(/\\/g, '/');
  try {
    const raw = execFileSync('git', [...GIT_SAFE_ARGS, 'status', '--porcelain=v1', '-b'], {
      cwd: resolved,
      encoding: 'utf8',
      timeout: 2500,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const lines = raw.split(/\r?\n/).filter(Boolean);
    let branch = '';
    let dirtyCount = 0;
    for (let i = 0; i < lines.length; i++) {
      if (i === 0 && lines[i].startsWith('## ')) {
        branch = lines[i].slice(3).split('...')[0].trim();
      } else {
        dirtyCount += 1;
      }
    }
    let added = 0;
    let deleted = 0;
    try {
      const diffRaw = execFileSync('git', [...GIT_SAFE_ARGS, 'diff', '--numstat', 'HEAD'], {
        cwd: resolved,
        encoding: 'utf8',
        timeout: 2500,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      for (const ln of diffRaw.split(/\r?\n/)) {
        const m = /^(\d+)\t(\d+)\t/.exec(ln);
        if (m) {
          added += Number(m[1]) || 0;
          deleted += Number(m[2]) || 0;
        }
      }
    } catch {}
    return { available: true, dir: displayDir, name, branch, dirtyCount, added, deleted };
  } catch {
    return { available: false, dir: displayDir, name, branch: '', dirtyCount: 0, added: 0, deleted: 0 };
  }
}

function resolveSafeLocalTarget(rawPath) {
  const raw = typeof rawPath === 'string' ? rawPath.trim() : '';
  if (!raw || /[\x00-\x1f\x7f]/.test(raw) || /^\\\\|^\/\//.test(raw)) return null;
  try {
    const resolved = path.resolve(raw);
    const real = fs.realpathSync(resolved);
    if (/^\\\\|^\/\//.test(real)) return null;
    const st = fs.statSync(real);
    if (!st.isDirectory() && !st.isFile()) return null;
    return { real, isDir: st.isDirectory() };
  } catch {
    return null;
  }
}

export function revealLocalPath(params = {}) {
  const info = resolveSafeLocalTarget(params.path || params.dir);
  if (!info) return { ok: false, error: 'invalid_path' };
  try {
    let method = 'os-default';
    if (process.platform === 'win32') {
      const r = revealPathOnWindows(info.real, { isDir: info.isDir });
      method = r.method;
    } else if (process.platform === 'darwin') {
      const args = info.isDir ? [info.real] : ['-R', info.real];
      const child = spawn('open', args, { detached: true, stdio: 'ignore' });
      child.on('error', () => {});
      child.unref();
    } else {
      const targetDir = info.isDir ? info.real : path.dirname(info.real);
      const child = spawn('xdg-open', [targetDir], { detached: true, stdio: 'ignore' });
      child.on('error', () => {});
      child.unref();
    }
    return { ok: true, path: info.real.replace(/\\/g, '/'), isDir: info.isDir, method };
  } catch {
    return { ok: false, error: 'reveal_failed' };
  }
}

export function openLocalPath(params = {}) {
  const info = resolveSafeLocalTarget(params.path || params.dir);
  if (!info) return { ok: false, error: 'invalid_path' };
  let target = info;
  if (info.isDir) {
    const skillEntry = resolveSafeLocalTarget(path.join(info.real, 'SKILL.md'));
    if (skillEntry && !skillEntry.isDir) target = skillEntry;
  }
  if (!target.isDir && BLOCKED_OPEN_EXT_RE.test(target.real)) {
    return { ok: false, error: 'blocked_executable_ext' };
  }
  try {
    let method = 'os-default';
    if (process.platform === 'win32') {
      const r = openPathOnWindows(target.real);
      method = r.method;
    } else if (process.platform === 'darwin') {
      const child = spawn('open', [target.real], { detached: true, stdio: 'ignore' });
      child.on('error', () => {});
      child.unref();
    } else {
      const child = spawn('xdg-open', [target.real], { detached: true, stdio: 'ignore' });
      child.on('error', () => {});
      child.unref();
    }
    return { ok: true, path: target.real.replace(/\\/g, '/'), isDir: target.isDir, method };
  } catch {
    return { ok: false, error: 'open_failed' };
  }
}

export function openLocalWorkspaceDir(params = {}) {
  return revealLocalPath({ path: params.dir });
}

export function readAgentsFile(params = {}) {
  const home = path.resolve(params.homeDir || os.homedir());
  const wsDir = typeof params.workspaceDir === 'string' ? params.workspaceDir.trim() : '';
  const wsAgents = isSafeDir(wsDir) ? path.join(path.resolve(wsDir), 'AGENTS.md') : '';
  const globalAgents = path.join(home, '.gemini', 'AGENTS.md');
  const target = params.scope === 'workspace' && wsAgents ? wsAgents : globalAgents;
  try {
    if (!fs.existsSync(target)) return { ok: true, path: target.replace(/\\/g, '/'), content: '' };
    const st = fs.lstatSync(target);
    if (st.isSymbolicLink() || !st.isFile() || st.size > 256 * 1024) return { ok: false, error: 'unsafe_file' };
    return { ok: true, path: target.replace(/\\/g, '/'), content: fs.readFileSync(target, 'utf8') };
  } catch {
    return { ok: false, error: 'read_failed' };
  }
}

export function saveAgentsFile(params = {}) {
  const home = path.resolve(params.homeDir || os.homedir());
  const wsDir = typeof params.workspaceDir === 'string' ? params.workspaceDir.trim() : '';
  const wsAgents = isSafeDir(wsDir) ? path.join(path.resolve(wsDir), 'AGENTS.md') : '';
  const globalAgents = path.join(home, '.gemini', 'AGENTS.md');
  const target = params.scope === 'workspace' && wsAgents ? wsAgents : globalAgents;
  const content = typeof params.content === 'string' ? params.content.slice(0, 128 * 1024) : '';
  try {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    writeFileAtomicNoSymlinkSync(target, content, { mode: 0o600 });
    return { ok: true, path: target.replace(/\\/g, '/') };
  } catch {
    return { ok: false, error: 'write_failed' };
  }
}

export function buildOverviewSnapshot(params = {}) {
  const home = path.resolve(params.homeDir || os.homedir());
  const geminiDir = path.join(home, '.gemini');
  const configDir = path.join(geminiDir, 'config');
  const agentsSkillsDir = path.join(home, '.agents', 'skills');
  const agentsAgentsDir = path.join(home, '.agents', 'agents');
  const wsDir = typeof params.workspaceDir === 'string' ? params.workspaceDir.trim() : '';
  const wsResolved = isSafeDir(wsDir) ? path.resolve(wsDir) : '';
  const emptySrc = { names: [], paths: {} };
  const emptyPlug = { mcpServers: [], skills: [], agents: [], rules: [], paths: { mcpServers: {}, skills: {}, agents: {}, rules: {} } };
  const globalPlugins = scanPluginsInventory(path.join(configDir, 'plugins'));
  const wsGeminiPlugins = wsResolved ? scanPluginsInventory(path.join(wsResolved, '.gemini', 'plugins')) : emptyPlug;
  const wsAgentPlugins = wsResolved ? scanPluginsInventory(path.join(wsResolved, '.agents', 'plugins')) : emptyPlug;
  const plugSrc = (p, k) => ({ names: p[k], paths: p.paths[k] });

  const projSkillsM = wsResolved ? mergeNamedSources([
    listEntriesWithPaths(path.join(wsResolved, '.gemini', 'skills')),
    listEntriesWithPaths(path.join(wsResolved, '.agents', 'skills')),
    listEntriesWithPaths(path.join(wsResolved, '.claude', 'skills')),
    listEntriesWithPaths(path.join(wsResolved, '.agentSync', 'skills')),
    readSkillsJsonEntries(path.join(wsResolved, '.agents'), wsResolved, true),
    readSkillsJsonEntries(path.join(wsResolved, '.gemini'), wsResolved, true),
    plugSrc(wsGeminiPlugins, 'skills'),
    plugSrc(wsAgentPlugins, 'skills'),
  ]) : emptySrc;

  const skillsM = mergeNamedSources([
    listEntriesWithPaths(path.join(configDir, 'skills')),
    listEntriesWithPaths(agentsSkillsDir),
    readSkillsJsonEntries(configDir),
    plugSrc(globalPlugins, 'skills'),
    projSkillsM,
  ]);

  const projAgentsM = wsResolved ? mergeNamedSources([
    listEntriesWithPaths(path.join(wsResolved, '.gemini', 'agents')),
    listEntriesWithPaths(path.join(wsResolved, '.agents', 'agents')),
    listEntriesWithPaths(path.join(wsResolved, '.claude', 'agents')),
    listEntriesWithPaths(path.join(wsResolved, '.agentSync', 'agents')),
    plugSrc(wsGeminiPlugins, 'agents'),
    plugSrc(wsAgentPlugins, 'agents'),
  ]) : emptySrc;

  const agentsM = mergeNamedSources([
    listEntriesWithPaths(path.join(configDir, 'agents')),
    listEntriesWithPaths(agentsAgentsDir),
    plugSrc(globalPlugins, 'agents'),
    projAgentsM,
  ]);

  const globalAgentsPath = path.join(geminiDir, 'AGENTS.md');
  const wsAgentsPath = wsResolved ? path.join(wsResolved, 'AGENTS.md') : '';
  const hasGlobalAgents = fs.existsSync(globalAgentsPath);
  const hasProjectAgents = Boolean(wsAgentsPath && fs.existsSync(wsAgentsPath));
  const wsDocRulePaths = {};
  const wsDocRuleNames = [];
  if (wsResolved) {
    for (const fn of ['CLAUDE.md', 'GEMINI.md']) {
      const fp = path.join(wsResolved, fn);
      if (fs.existsSync(fp)) {
        const lbl = `${fn} (\u9879\u76ee)`;
        wsDocRuleNames.push(lbl);
        wsDocRulePaths[lbl] = fp.replace(/\\/g, '/');
      }
    }
  }

  const projRulesM = wsResolved ? mergeNamedSources([
    { names: wsDocRuleNames, paths: wsDocRulePaths },
    listEntriesWithPaths(path.join(wsResolved, '.gemini', 'rules')),
    listEntriesWithPaths(path.join(wsResolved, '.agents', 'rules')),
    listEntriesWithPaths(path.join(wsResolved, '.claude', 'rules')),
    listEntriesWithPaths(path.join(wsResolved, '.agentSync', 'rules')),
    listEntriesWithPaths(path.join(wsResolved, '.agentSync', 'exec-rules')),
    plugSrc(wsGeminiPlugins, 'rules'),
    plugSrc(wsAgentPlugins, 'rules'),
  ]) : emptySrc;

  const globalRulesM = mergeNamedSources([
    hasGlobalAgents ? { names: ['AGENTS.md'], paths: { 'AGENTS.md': globalAgentsPath.replace(/\\/g, '/') } } : emptySrc,
    listEntriesWithPaths(path.join(configDir, 'rules')),
    plugSrc(globalPlugins, 'rules'),
  ]);

  const rulesPaths = {
    ...globalRulesM.paths,
    ...projRulesM.paths,
    ...(hasProjectAgents ? { 'AGENTS.md (\u9879\u76ee)': wsAgentsPath.replace(/\\/g, '/') } : {}),
  };
  const rules = Array.from(new Set([...(hasGlobalAgents ? ['AGENTS.md'] : []), ...globalRulesM.names, ...projRulesM.names]));

  const projMcpsM = wsResolved ? mergeNamedSources([
    readMcpEntries(wsResolved, ['.mcp.json', 'mcp.json']),
    readMcpEntries(path.join(wsResolved, '.gemini'), ['mcp_config.json', 'mcp.json']),
    plugSrc(wsGeminiPlugins, 'mcpServers'),
    plugSrc(wsAgentPlugins, 'mcpServers'),
  ]) : emptySrc;

  const mcpsM = mergeNamedSources([
    readMcpEntries(configDir),
    plugSrc(globalPlugins, 'mcpServers'),
    projMcpsM,
  ]);
  const git = inspectGitWorkspace(wsDir);

  return {
    ok: true,
    ts: Date.now(),
    platform: process.platform,
    git,
    agentsMd: {
      hasGlobal: hasGlobalAgents,
      hasProject: hasProjectAgents,
      count: (hasGlobalAgents ? 1 : 0) + (hasProjectAgents ? 1 : 0),
    },
    inventory: {
      mcpServers: mcpsM.names,
      skills: skillsM.names,
      agents: agentsM.names,
      rules,
      paths: {
        mcpServers: mcpsM.paths,
        skills: skillsM.paths,
        agents: agentsM.paths,
        rules: rulesPaths,
      },
      project: {
        mcpServers: projMcpsM.names,
        skills: projSkillsM.names,
        agents: projAgentsM.names,
        rules: hasProjectAgents ? ['AGENTS.md (\u9879\u76ee)', ...projRulesM.names] : projRulesM.names,
      },
    },
  };
}

async function readInventoryAsync(home, wsDir = '', force = false) {
  const wsSafe = await isSafeDirAsync(wsDir);
  const wsResolved = wsSafe ? path.resolve(wsDir) : '';
  const invKey = `${home}|${wsResolved}`;
  const now = Date.now();
  if (!force) {
    const cached = inventoryCache.get(invKey);
    if (cached && now - cached.ts < INVENTORY_TTL_MS) return cached.value;
  }
  const geminiDir = path.join(home, '.gemini');
  const configDir = path.join(geminiDir, 'config');
  const agentsSkillsDir = path.join(home, '.agents', 'skills');
  const agentsAgentsDir = path.join(home, '.agents', 'agents');
  const emptySrc = { names: [], paths: {} };
  const emptyPlug = { mcpServers: [], skills: [], agents: [], rules: [], paths: { mcpServers: {}, skills: {}, agents: {}, rules: {} } };
  const plugSrc = (p, k) => ({ names: p[k], paths: p.paths[k] });
  const [
    cfgSkills,
    agSkills,
    extraSkills,
    globalPlugins,
    cfgAgents,
    agAgents,
    rulesList,
    hasGlobalAgents,
    cfgMcps,
    wsRootMcps,
    wsGeminiMcps,
    wsGeminiSkills,
    wsAgentSkills,
    wsClaudeSkills,
    wsSyncSkills,
    wsAgentsSkillsJson,
    wsGeminiSkillsJson,
    wsGeminiAgents,
    wsAgentAgents,
    wsClaudeAgents,
    wsSyncAgents,
    wsGeminiRules,
    wsAgentRules,
    wsClaudeRules,
    wsSyncRules,
    wsSyncExecRules,
    hasWsClaudeMd,
    hasWsGeminiMd,
    wsGeminiPlugins,
    wsAgentPlugins,
  ] = await Promise.all([
    listEntriesWithPathsAsync(path.join(configDir, 'skills')),
    listEntriesWithPathsAsync(agentsSkillsDir),
    readSkillsJsonEntriesAsync(configDir),
    scanPluginsInventoryAsync(path.join(configDir, 'plugins')),
    listEntriesWithPathsAsync(path.join(configDir, 'agents')),
    listEntriesWithPathsAsync(agentsAgentsDir),
    listEntriesWithPathsAsync(path.join(configDir, 'rules')),
    pathExistsAsync(path.join(geminiDir, 'AGENTS.md')),
    readMcpEntriesAsync(configDir),
    wsResolved ? readMcpEntriesAsync(wsResolved, ['.mcp.json', 'mcp.json']) : emptySrc,
    wsResolved ? readMcpEntriesAsync(path.join(wsResolved, '.gemini'), ['mcp_config.json', 'mcp.json']) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.gemini', 'skills')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.agents', 'skills')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.claude', 'skills')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.agentSync', 'skills')) : emptySrc,
    wsResolved ? readSkillsJsonEntriesAsync(path.join(wsResolved, '.agents'), wsResolved, true) : emptySrc,
    wsResolved ? readSkillsJsonEntriesAsync(path.join(wsResolved, '.gemini'), wsResolved, true) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.gemini', 'agents')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.agents', 'agents')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.claude', 'agents')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.agentSync', 'agents')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.gemini', 'rules')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.agents', 'rules')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.claude', 'rules')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.agentSync', 'rules')) : emptySrc,
    wsResolved ? listEntriesWithPathsAsync(path.join(wsResolved, '.agentSync', 'exec-rules')) : emptySrc,
    wsResolved ? pathExistsAsync(path.join(wsResolved, 'CLAUDE.md')) : false,
    wsResolved ? pathExistsAsync(path.join(wsResolved, 'GEMINI.md')) : false,
    wsResolved ? scanPluginsInventoryAsync(path.join(wsResolved, '.gemini', 'plugins')) : emptyPlug,
    wsResolved ? scanPluginsInventoryAsync(path.join(wsResolved, '.agents', 'plugins')) : emptyPlug,
  ]);
  const projSkillsM = mergeNamedSources([
    wsGeminiSkills,
    wsAgentSkills,
    wsClaudeSkills,
    wsSyncSkills,
    wsAgentsSkillsJson,
    wsGeminiSkillsJson,
    plugSrc(wsGeminiPlugins, 'skills'),
    plugSrc(wsAgentPlugins, 'skills'),
  ]);
  const skillsM = mergeNamedSources([cfgSkills, agSkills, extraSkills, plugSrc(globalPlugins, 'skills'), projSkillsM]);
  const projAgentsM = mergeNamedSources([
    wsGeminiAgents,
    wsAgentAgents,
    wsClaudeAgents,
    wsSyncAgents,
    plugSrc(wsGeminiPlugins, 'agents'),
    plugSrc(wsAgentPlugins, 'agents'),
  ]);
  const agentsM = mergeNamedSources([cfgAgents, agAgents, plugSrc(globalPlugins, 'agents'), projAgentsM]);
  const projMcpsM = mergeNamedSources([
    wsRootMcps,
    wsGeminiMcps,
    plugSrc(wsGeminiPlugins, 'mcpServers'),
    plugSrc(wsAgentPlugins, 'mcpServers'),
  ]);
  const mcpsM = mergeNamedSources([cfgMcps, plugSrc(globalPlugins, 'mcpServers'), projMcpsM]);
  const wsDocRuleNames = [];
  const wsDocRulePaths = {};
  if (wsResolved && hasWsClaudeMd) {
    wsDocRuleNames.push('CLAUDE.md (\u9879\u76ee)');
    wsDocRulePaths['CLAUDE.md (\u9879\u76ee)'] = path.join(wsResolved, 'CLAUDE.md').replace(/\\/g, '/');
  }
  if (wsResolved && hasWsGeminiMd) {
    wsDocRuleNames.push('GEMINI.md (\u9879\u76ee)');
    wsDocRulePaths['GEMINI.md (\u9879\u76ee)'] = path.join(wsResolved, 'GEMINI.md').replace(/\\/g, '/');
  }
  const projRulesM = mergeNamedSources([
    { names: wsDocRuleNames, paths: wsDocRulePaths },
    wsGeminiRules,
    wsAgentRules,
    wsClaudeRules,
    wsSyncRules,
    wsSyncExecRules,
    plugSrc(wsGeminiPlugins, 'rules'),
    plugSrc(wsAgentPlugins, 'rules'),
  ]);
  const globalAgentsPath = path.join(geminiDir, 'AGENTS.md').replace(/\\/g, '/');
  const globalRulesM = mergeNamedSources([
    hasGlobalAgents ? { names: ['AGENTS.md'], paths: { 'AGENTS.md': globalAgentsPath } } : emptySrc,
    rulesList,
    plugSrc(globalPlugins, 'rules'),
  ]);
  const rules = Array.from(new Set([...(hasGlobalAgents ? ['AGENTS.md'] : []), ...globalRulesM.names, ...projRulesM.names]));
  const val = {
    hasGlobalAgents,
    inventory: {
      mcpServers: mcpsM.names,
      skills: skillsM.names,
      agents: agentsM.names,
      rules,
      paths: {
        mcpServers: mcpsM.paths,
        skills: skillsM.paths,
        agents: agentsM.paths,
        rules: { ...globalRulesM.paths, ...projRulesM.paths },
      },
      project: {
        mcpServers: projMcpsM.names,
        skills: projSkillsM.names,
        agents: projAgentsM.names,
        rules: projRulesM.names,
      },
    },
  };
  if (inventoryCache.size > 16) inventoryCache.clear();
  inventoryCache.set(invKey, { ts: Date.now(), value: val });
  return val;
}

export async function buildOverviewSnapshotAsync(params = {}) {
  const home = path.resolve(params.homeDir || os.homedir());
  const wsDir = typeof params.workspaceDir === 'string' ? params.workspaceDir.trim() : '';
  const ttlMs = Number.isFinite(Number(params.ttlMs)) ? Math.max(0, Number(params.ttlMs)) : SNAPSHOT_TTL_MS;
  const lastSig = typeof params.lastSig === 'string' ? params.lastSig : '';
  const cacheKey = `${home}|${wsDir}`;
  const now = Date.now();
  const maybeDelta = (val) => (lastSig && val.sig && lastSig === val.sig ? { ok: true, unchanged: true, sig: val.sig, ts: val.ts } : val);
  if (!params.force && ttlMs > 0) {
    const cached = snapshotCache.get(cacheKey);
    if (cached && now - cached.ts < ttlMs) return maybeDelta(cached.value);
  }
  const existing = inFlightSnapshots.get(cacheKey);
  if (existing) {
    return lastSig ? existing.then(maybeDelta) : existing;
  }

  const task = (async () => {
    const [invRes, git, wsSafe] = await Promise.all([
      readInventoryAsync(home, wsDir, Boolean(params.force)),
      inspectGitWorkspaceAsync(wsDir, Boolean(params.force)),
      isSafeDirAsync(wsDir),
    ]);
    const wsAgentsPath = wsSafe ? path.join(path.resolve(wsDir), 'AGENTS.md') : '';
    const hasProjectAgents = wsSafe ? await pathExistsAsync(wsAgentsPath) : false;
    const agentsMd = {
      hasGlobal: invRes.hasGlobalAgents,
      hasProject: hasProjectAgents,
      count: (invRes.hasGlobalAgents ? 1 : 0) + (hasProjectAgents ? 1 : 0),
    };
    const invProject = invRes.inventory.project || { mcpServers: [], skills: [], agents: [], rules: [] };
    const invPaths = invRes.inventory.paths || { mcpServers: {}, skills: {}, agents: {}, rules: {} };
    const inventory = {
      ...invRes.inventory,
      paths: {
        ...invPaths,
        rules: hasProjectAgents
          ? { ...invPaths.rules, 'AGENTS.md (\u9879\u76ee)': wsAgentsPath.replace(/\\/g, '/') }
          : invPaths.rules,
      },
      project: {
        ...invProject,
        rules: hasProjectAgents && !invProject.rules.includes('AGENTS.md (\u9879\u76ee)')
          ? ['AGENTS.md (\u9879\u76ee)', ...invProject.rules]
          : invProject.rules,
      },
    };
    const sig = JSON.stringify({ git, agentsMd, inventory });
    const value = {
      ok: true,
      ts: Date.now(),
      sig,
      platform: process.platform,
      git,
      agentsMd,
      inventory,
    };
    if (snapshotCache.size > 16) snapshotCache.clear();
    snapshotCache.set(cacheKey, { ts: value.ts, value });
    return value;
  })().finally(() => {
    inFlightSnapshots.delete(cacheKey);
  });

  inFlightSnapshots.set(cacheKey, task);
  return lastSig ? task.then(maybeDelta) : task;
}

export function clearOverviewSnapshotCache() {
  snapshotCache.clear();
  inventoryCache.clear();
  gitWorkspaceCache.clear();
}
