// L3 Read-only Overview Snapshot & Safe Workspace Helper (<= 800 lines, 0 SQLite, 0 PowerShell, 0 secret leak)
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';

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

async function listEntryNamesAsync(dirPath, maxItems = 64) {
  if (!(await isSafeDirAsync(dirPath))) return [];
  try {
    const ents = await fsp.readdir(dirPath, { withFileTypes: true });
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

async function readMcpServerNamesAsync(configDir) {
  const names = new Set();
  for (const rel of ['mcp_config.json', 'mcp.json']) {
    const fp = path.join(configDir, rel);
    try {
      const st = await fsp.lstat(fp);
      if (st.isSymbolicLink() || !st.isFile() || st.size > 512 * 1024) continue;
      const parsed = JSON.parse(await fsp.readFile(fp, 'utf8'));
      const servers = parsed?.mcpServers || parsed?.servers;
      if (servers && typeof servers === 'object' && !Array.isArray(servers)) {
        for (const k of Object.keys(servers)) {
          if (k) names.add(k);
        }
      }
    } catch {}
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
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

function listEntryNames(dirPath, maxItems = 64) {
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

function readMcpServerNames(configDir) {
  const names = new Set();
  for (const rel of ['mcp_config.json', 'mcp.json']) {
    const fp = path.join(configDir, rel);
    try {
      const st = fs.lstatSync(fp);
      if (st.isSymbolicLink() || !st.isFile() || st.size > 512 * 1024) continue;
      const parsed = JSON.parse(fs.readFileSync(fp, 'utf8'));
      const servers = parsed?.mcpServers || parsed?.servers;
      if (servers && typeof servers === 'object' && !Array.isArray(servers)) {
        for (const k of Object.keys(servers)) {
          if (k) names.add(k);
        }
      }
    } catch {}
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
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

export function openLocalWorkspaceDir(params = {}) {
  const dir = typeof params.dir === 'string' ? params.dir.trim() : '';
  if (!isSafeDir(dir)) return { ok: false, error: 'invalid_dir' };
  const resolved = path.resolve(dir);
  try {
    if (process.platform === 'win32') {
      const child = spawn('explorer.exe', [resolved], { detached: true, stdio: 'ignore', windowsHide: false });
      child.unref();
    } else if (process.platform === 'darwin') {
      const child = spawn('open', [resolved], { detached: true, stdio: 'ignore' });
      child.unref();
    } else {
      const child = spawn('xdg-open', [resolved], { detached: true, stdio: 'ignore' });
      child.unref();
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'open_failed' };
  }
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

  const skills = Array.from(new Set([
    ...listEntryNames(path.join(configDir, 'skills')),
    ...listEntryNames(agentsSkillsDir),
  ])).sort((a, b) => a.localeCompare(b));

  const agents = listEntryNames(path.join(configDir, 'agents'));
  const rules = listEntryNames(path.join(configDir, 'rules'));
  const hasGlobalAgents = fs.existsSync(path.join(geminiDir, 'AGENTS.md'));
  if (hasGlobalAgents && !rules.includes('AGENTS.md')) rules.unshift('AGENTS.md');
  const mcpServers = readMcpServerNames(configDir);
  const wsDir = typeof params.workspaceDir === 'string' ? params.workspaceDir.trim() : '';
  const git = inspectGitWorkspace(wsDir);
  const hasProjectAgents = Boolean(isSafeDir(wsDir) && fs.existsSync(path.join(path.resolve(wsDir), 'AGENTS.md')));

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
      mcpServers,
      skills,
      agents,
      rules,
    },
  };
}

async function readInventoryAsync(home, force = false) {
  const now = Date.now();
  if (!force) {
    const cached = inventoryCache.get(home);
    if (cached && now - cached.ts < INVENTORY_TTL_MS) return cached.value;
  }
  const geminiDir = path.join(home, '.gemini');
  const configDir = path.join(geminiDir, 'config');
  const agentsSkillsDir = path.join(home, '.agents', 'skills');
  const [cfgSkills, agSkills, agents, rulesList, hasGlobalAgents, mcpServers] = await Promise.all([
    listEntryNamesAsync(path.join(configDir, 'skills')),
    listEntryNamesAsync(agentsSkillsDir),
    listEntryNamesAsync(path.join(configDir, 'agents')),
    listEntryNamesAsync(path.join(configDir, 'rules')),
    pathExistsAsync(path.join(geminiDir, 'AGENTS.md')),
    readMcpServerNamesAsync(configDir),
  ]);
  const skills = Array.from(new Set([...cfgSkills, ...agSkills])).sort((a, b) => a.localeCompare(b));
  const rules = hasGlobalAgents && !rulesList.includes('AGENTS.md') ? ['AGENTS.md', ...rulesList] : rulesList;
  const val = { hasGlobalAgents, inventory: { mcpServers, skills, agents, rules } };
  if (inventoryCache.size > 8) inventoryCache.clear();
  inventoryCache.set(home, { ts: Date.now(), value: val });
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
      readInventoryAsync(home, Boolean(params.force)),
      inspectGitWorkspaceAsync(wsDir, Boolean(params.force)),
      isSafeDirAsync(wsDir),
    ]);
    const hasProjectAgents = wsSafe ? await pathExistsAsync(path.join(path.resolve(wsDir), 'AGENTS.md')) : false;
    const agentsMd = {
      hasGlobal: invRes.hasGlobalAgents,
      hasProject: hasProjectAgents,
      count: (invRes.hasGlobalAgents ? 1 : 0) + (hasProjectAgents ? 1 : 0),
    };
    const sig = JSON.stringify({ git, agentsMd, inventory: invRes.inventory });
    const value = {
      ok: true,
      ts: Date.now(),
      sig,
      platform: process.platform,
      git,
      agentsMd,
      inventory: invRes.inventory,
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
