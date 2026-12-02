// L3 Read-only Overview Snapshot & Safe Workspace Helper (<= 800 lines, 0 SQLite, 0 PowerShell, 0 secret leak)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { writeFileAtomicNoSymlinkSync } = require('../../src/utils/fs-safe.cjs');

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
    const raw = execFileSync('git', ['status', '--porcelain=v1', '-b'], {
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
      const diffRaw = execFileSync('git', ['diff', '--numstat', 'HEAD'], {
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
