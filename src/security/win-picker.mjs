// Windows 原生纯编译文件/目录选择器与 Shell 定位/打开定位辅助（零 PowerShell / 零 EncodedCommand / 零 Add-Type）
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const WATCHER_EXE_NAME = 'obsidian-prism-watcher.exe';

function isSafeRegularExeFile(candidatePath, lstatFn = fs.lstatSync) {
  if (typeof candidatePath !== 'string' || !candidatePath.trim()) return false;
  const resolved = path.resolve(candidatePath.trim());
  try {
    const st = lstatFn(resolved);
    if (!st || st.isSymbolicLink() || !st.isFile()) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * 查找已安装的纯编译 C# obsidian-prism-watcher.exe 路径。
 * 优先级：显式参数 > 环境变量 AG_PRISM_WATCHER_EXE > %LOCALAPPDATA%\obsidian-prism\obsidian-prism-watcher.exe > rootDir 下同名文件。
 * 严格拒绝符号链接，未安装时返回 null 由调用方优雅回退为手动输入提示。
 */
export function resolveWindowsWatcherExePath(opts = {}) {
  const env = opts.env || process.env;
  const lstatFn = typeof opts.lstatSync === 'function' ? opts.lstatSync : fs.lstatSync;

  if (Object.prototype.hasOwnProperty.call(opts, 'watcherExePath')) {
    if (!opts.watcherExePath) return null;
    const explicit = path.resolve(String(opts.watcherExePath));
    return isSafeRegularExeFile(explicit, lstatFn) ? explicit : null;
  }

  const candidates = [];
  if (typeof env.AG_PRISM_WATCHER_EXE === 'string' && env.AG_PRISM_WATCHER_EXE.trim()) {
    candidates.push(env.AG_PRISM_WATCHER_EXE.trim());
  }
  const localAppData =
    typeof env.LOCALAPPDATA === 'string' && env.LOCALAPPDATA.trim()
      ? env.LOCALAPPDATA.trim()
      : path.join(os.homedir(), 'AppData', 'Local');
  candidates.push(path.join(localAppData, 'obsidian-prism', WATCHER_EXE_NAME));
  if (typeof opts.rootDir === 'string' && opts.rootDir.trim()) {
    candidates.push(path.join(opts.rootDir.trim(), WATCHER_EXE_NAME));
  }

  for (const cand of candidates) {
    if (isSafeRegularExeFile(cand, lstatFn)) {
      return path.resolve(cand);
    }
  }
  return null;
}

export function decodeBase64Utf8Path(rawStdout) {
  const b64 = String(rawStdout || '').trim();
  if (!b64) return '';
  if (!/^[A-Za-z0-9+/=\r\n]+$/.test(b64)) {
    return b64;
  }
  try {
    const decoded = Buffer.from(b64, 'base64').toString('utf8').trim();
    return decoded || '';
  } catch {
    return '';
  }
}

export function encodeUtf8Base64Path(rawPath) {
  return Buffer.from(String(rawPath || ''), 'utf8').toString('base64');
}

function spawnDetachedQuiet(cmd, args, spawnOpts, spawnFn = spawn) {
  const child = spawnFn(cmd, args, {
    detached: true,
    stdio: 'ignore',
    ...spawnOpts,
  });
  if (child && typeof child.on === 'function') child.on('error', () => {});
  if (child && typeof child.unref === 'function') child.unref();
  return child;
}

/**
 * 在 Windows 上使用原生 Win32 Shell API（SHOpenFolderAndSelectItems / ShellExecuteW）定位文件或打开目录：
 * - 优先调用已编译的 obsidian-prism-watcher.exe（文件高亮选中走 SHOpenFolderAndSelectItems，目录走 ShellExecuteW 尊重第三方默认文件管理器）；
 * - 若 watcher 二进制未安装：目录回退至 rundll32.exe url.dll,FileProtocolHandler（仍尊重默认文件管理器），文件回退至 explorer.exe /select。
 */
export function revealPathOnWindows(targetPath, opts = {}) {
  const winPath = String(targetPath || '').replace(/\//g, '\\');
  const isDir = Boolean(opts.isDir);
  const spawnFn = typeof opts.spawn === 'function' ? opts.spawn : spawn;
  const watcherExe = resolveWindowsWatcherExePath(opts);
  if (watcherExe) {
    spawnDetachedQuiet(
      watcherExe,
      ['--reveal-path-b64', encodeUtf8Base64Path(winPath)],
      { windowsHide: true },
      spawnFn
    );
    return { ok: true, method: 'native-shell', watcherExe };
  }
  if (isDir) {
    spawnDetachedQuiet('rundll32.exe', ['url.dll,FileProtocolHandler', winPath], { windowsHide: true }, spawnFn);
    return { ok: true, method: 'shellexecute-fallback' };
  }
  spawnDetachedQuiet('explorer.exe', [`/select,${winPath}`], { windowsHide: false }, spawnFn);
  return { ok: true, method: 'explorer-fallback' };
}

/**
 * 在 Windows 上使用系统默认关联程序打开本地文件或目录（优先走 watcher 原生 ShellExecuteW，回退至 rundll32 FileProtocolHandler）。
 */
export function openPathOnWindows(targetPath, opts = {}) {
  const winPath = String(targetPath || '').replace(/\//g, '\\');
  const spawnFn = typeof opts.spawn === 'function' ? opts.spawn : spawn;
  const watcherExe = resolveWindowsWatcherExePath(opts);
  if (watcherExe) {
    spawnDetachedQuiet(
      watcherExe,
      ['--open-path-b64', encodeUtf8Base64Path(winPath)],
      { windowsHide: true },
      spawnFn
    );
    return { ok: true, method: 'native-shell', watcherExe };
  }
  spawnDetachedQuiet('rundll32.exe', ['url.dll,FileProtocolHandler', winPath], { windowsHide: true }, spawnFn);
  return { ok: true, method: 'shellexecute-fallback' };
}
