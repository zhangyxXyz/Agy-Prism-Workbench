// L3 Local Projects & Skills Workbench Service (<= 800 lines, 0 SQLite, 0 PowerShell, symlink-safe)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { writeFileAtomicNoSymlinkSync } = require('../../src/utils/fs-safe.cjs');

function resolveRegistryPaths(opts = {}) {
  const home = path.resolve(opts.homeDir || os.homedir());
  const geminiDir = path.join(home, '.gemini');
  const dataDir = path.join(geminiDir, 'antigravity', 'sidecar_data', 'obsidian-prism');
  const registryFile = path.join(dataDir, 'prism-workbench-projects.json');
  const skillsDir = path.join(geminiDir, 'config', 'skills');
  return { home, geminiDir, dataDir, registryFile, skillsDir };
}

function isSafeDirectory(rawDir) {
  if (typeof rawDir !== 'string' || !rawDir.trim()) return false;
  if (/^\\\\|^\/\//.test(rawDir.trim())) return false;
  try {
    const resolved = path.resolve(rawDir.trim());
    const st = fs.lstatSync(resolved);
    return !st.isSymbolicLink() && st.isDirectory();
  } catch {
    return false;
  }
}

const FORBIDDEN_ORDER_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeProjectOrder(rawOrder) {
  if (!Array.isArray(rawOrder)) return [];
  const out = [];
  const seen = new Set();
  for (const item of rawOrder) {
    if (out.length >= 500) break;
    const id = typeof item === 'string' ? item.trim().slice(0, 128) : '';
    if (!id || FORBIDDEN_ORDER_KEYS.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

function readRegistry(paths) {
  try {
    if (!fs.existsSync(paths.registryFile)) return { projects: [], projectOrder: [] };
    const st = fs.lstatSync(paths.registryFile);
    if (st.isSymbolicLink() || !st.isFile()) return { projects: [], projectOrder: [] };
    const parsed = JSON.parse(fs.readFileSync(paths.registryFile, 'utf8'));
    const list = Array.isArray(parsed?.projects) ? parsed.projects : [];
    const projectOrder = sanitizeProjectOrder(parsed?.projectOrder);
    return {
      projects: list.filter((p) => p && typeof p.dir === 'string' && p.dir.trim()),
      projectOrder,
    };
  } catch {
    return { projects: [], projectOrder: [] };
  }
}

function writeRegistry(paths, data) {
  fs.mkdirSync(paths.dataDir, { recursive: true });
  writeFileAtomicNoSymlinkSync(paths.registryFile, `${JSON.stringify(data, null, 2)}\n`, { mode: 0o600 });
}

export function listProjects(opts = {}) {
  const paths = resolveRegistryPaths(opts);
  const reg = readRegistry(paths);
  const projects = reg.projects.map((p) => {
    const exists = isSafeDirectory(p.dir);
    const agentsPath = exists ? path.join(path.resolve(p.dir), 'AGENTS.md') : '';
    const hasAgents = Boolean(agentsPath && fs.existsSync(agentsPath));
    return {
      id: p.id || path.basename(p.dir),
      name: p.name || path.basename(p.dir),
      dir: p.dir,
      exists,
      hasAgents,
    };
  });
  return { ok: true, projects, projectOrder: reg.projectOrder };
}

export function saveProjectOrder(params = {}, opts = {}) {
  const paths = resolveRegistryPaths(opts);
  const reg = readRegistry(paths);
  reg.projectOrder = sanitizeProjectOrder(params.order);
  writeRegistry(paths, reg);
  return { ok: true, projectOrder: reg.projectOrder };
}

export function addProject(params = {}, opts = {}) {
  const dir = typeof params.dir === 'string' ? params.dir.trim() : '';
  if (!isSafeDirectory(dir)) return { ok: false, error: 'invalid_project_dir' };
  const resolved = path.resolve(dir);
  const name = typeof params.name === 'string' && params.name.trim()
    ? params.name.trim().slice(0, 64)
    : path.basename(resolved);
  const paths = resolveRegistryPaths(opts);
  const reg = readRegistry(paths);
  if (!reg.projects.some((p) => path.resolve(p.dir).toLowerCase() === resolved.toLowerCase())) {
    reg.projects.push({ id: `proj_${Date.now()}`, name, dir: resolved });
    writeRegistry(paths, reg);
  }
  return listProjects(opts);
}

export function removeProject(params = {}, opts = {}) {
  const dir = typeof params.dir === 'string' ? params.dir.trim() : '';
  if (!dir) return { ok: false, error: 'missing_dir' };
  const resolved = path.resolve(dir).toLowerCase();
  const paths = resolveRegistryPaths(opts);
  const reg = readRegistry(paths);
  reg.projects = reg.projects.filter((p) => path.resolve(p.dir).toLowerCase() !== resolved);
  writeRegistry(paths, reg);
  return listProjects(opts);
}

export function readProjectAgentsMd(params = {}) {
  const dir = typeof params.dir === 'string' ? params.dir.trim() : '';
  if (!isSafeDirectory(dir)) return { ok: false, error: 'invalid_project_dir' };
  const fp = path.join(path.resolve(dir), 'AGENTS.md');
  try {
    if (!fs.existsSync(fp)) return { ok: true, exists: false, content: '' };
    const st = fs.lstatSync(fp);
    if (st.isSymbolicLink() || !st.isFile() || st.size > 256 * 1024) {
      return { ok: false, error: 'unsafe_agents_file' };
    }
    return { ok: true, exists: true, content: fs.readFileSync(fp, 'utf8') };
  } catch {
    return { ok: false, error: 'read_failed' };
  }
}

export function saveProjectAgentsMd(params = {}) {
  const dir = typeof params.dir === 'string' ? params.dir.trim() : '';
  if (!isSafeDirectory(dir)) return { ok: false, error: 'invalid_project_dir' };
  const content = typeof params.content === 'string' ? params.content.slice(0, 128 * 1024) : '';
  const fp = path.join(path.resolve(dir), 'AGENTS.md');
  try {
    writeFileAtomicNoSymlinkSync(fp, content, { mode: 0o600 });
    return { ok: true, saved: true };
  } catch {
    return { ok: false, error: 'write_failed' };
  }
}

export function createLocalSkill(params = {}, opts = {}) {
  const rawName = typeof params.name === 'string' ? params.name.trim() : '';
  const slug = rawName.toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
  if (!slug) return { ok: false, error: 'invalid_skill_name' };
  const desc = typeof params.description === 'string' && params.description.trim()
    ? params.description.trim().slice(0, 240)
    : `Custom skill: ${slug}`;
  const paths = resolveRegistryPaths(opts);
  const skillDir = path.join(paths.skillsDir, slug);
  const skillFile = path.join(skillDir, 'SKILL.md');
  fs.mkdirSync(skillDir, { recursive: true });
  const body = `---\nname: ${slug}\ndescription: ${desc}\n---\n\n# ${slug}\n\n${desc}\n`;
  writeFileAtomicNoSymlinkSync(skillFile, body, { mode: 0o600 });
  return { ok: true, slug, path: skillFile };
}
