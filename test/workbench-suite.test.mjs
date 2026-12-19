import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { createSettingsMiniDom } from './helpers/mini-dom.mjs';
import { buildOverviewSnapshot, buildOverviewSnapshotAsync, clearOverviewSnapshotCache } from '../vendor/wb-overview/overview-service.mjs';
import {
  listProjects,
  addProject,
  removeProject,
  readProjectAgentsMd,
  saveProjectAgentsMd,
  createLocalSkill,
} from '../vendor/wb-workspace/workbench-service.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const cdp = require(path.join(ROOT, 'cdp.js'));
const agentRules = require(path.join(ROOT, 'src/platform/workbench-agent-rules.cjs'));
const suiteStore = require(path.join(ROOT, 'src/platform/workbench-suite-store.cjs'));
const streamCss = require(path.join(ROOT, 'vendor/wb-stream/stream-css.js'));

test('Stage 1: AGENTS.md rule, step-stream unlock, and CLI statusLine roundtrip cleanly', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-wb-rules-'));
  try {
    const geminiDir = path.join(tmp, '.gemini');
    const agyDir = path.join(geminiDir, 'antigravity');
    const cfgDir = path.join(geminiDir, 'config');
    fs.mkdirSync(agyDir, { recursive: true });
    fs.mkdirSync(cfgDir, { recursive: true });
    fs.writeFileSync(path.join(geminiDir, 'AGENTS.md'), '# Existing User Rules\n', 'utf8');
    fs.writeFileSync(path.join(agyDir, 'antigravity_state.pbtxt'), 'product_skin: PRODUCT_SKIN_NON_TECHNICAL\n', 'utf8');
    fs.writeFileSync(path.join(cfgDir, 'config.json'), JSON.stringify({ userSettings: {} }, null, 2), 'utf8');

    const opts = { homeDir: tmp, geminiDir, rootDir: ROOT };
    const r1 = agentRules.applyAgentsRule(opts);
    assert.equal(r1.ok, true);
    assert.equal(r1.changed, true);
    assert.equal(agentRules.inspectAgentsRule(opts).installed, true);
    assert.equal(agentRules.applyAgentsRule(opts).changed, false);

    const s1 = agentRules.applyStepUnlock(opts);
    assert.equal(s1.ok, true);
    assert.equal(agentRules.inspectStepUnlock(opts).unlocked, true);

    const c1 = agentRules.applyCliStatusline(opts);
    assert.equal(c1.ok, true);
    assert.equal(agentRules.inspectCliStatusline(opts).installed, true);

    agentRules.removeAgentsRule(opts);
    assert.equal(agentRules.inspectAgentsRule(opts).installed, false);
    assert.ok(fs.readFileSync(path.join(geminiDir, 'AGENTS.md'), 'utf8').includes('# Existing User Rules'));

    agentRules.removeStepUnlock(opts);
    assert.ok(fs.readFileSync(path.join(agyDir, 'antigravity_state.pbtxt'), 'utf8').includes('PRODUCT_SKIN_NON_TECHNICAL'));

    agentRules.removeCliStatusline(opts);
    assert.equal(agentRules.inspectCliStatusline(opts).installed, false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Stage 2: 4-slot font CSS, VS Code paste strip, CJK optical height scale & 0o600 suite config store', () => {
  const stack = streamCss.sanitizeFontStack('"editor.fontFamily": "\'JetBrains Mono\', monospace",');
  assert.ok(stack.includes('"JetBrains Mono"'));

  const css = streamCss.buildWorkbenchFontsCss({
    uiFontCustom: 'Inter',
    overviewFontCustom: 'Segoe UI',
    cjkFontScale: '94.5',
  });
  assert.ok(css.includes('size-adjust:94.5%'));
  assert.ok(css.includes('"Inter"'));
  assert.ok(css.includes('[data-testid="overview-panel"]'));

  assert.equal(streamCss.buildWorkbenchFontsCss({ cjkFontScale: '100' }), '');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-wb-store-'));
  try {
    const saved = suiteStore.patchWorkbenchSuiteConfig({ cjkFontScale: '94.5', wbGridBg: 'on' }, { homeDir: tmp });
    assert.equal(saved.cjkFontScale, '94.5');
    assert.equal(saved.wbGridBg, 'on');
    const loaded = suiteStore.readWorkbenchSuiteConfig({ homeDir: tmp, noCache: true });
    assert.equal(loaded.cjkFontScale, '94.5');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Stages 3-6: Ch100-Ch105 channels register in CHANNEL_REGISTRY and guarantee 0 B when off', () => {
  const ids = ['wbStream', 'wbSidebarFooter', 'wbOverview', 'wbWorkspace', 'wbSettingsUi', 'wbChat'];
  for (const id of ids) {
    const ch = cdp.findChannel(id);
    assert.ok(ch, `Channel ${id} must be registered`);
    assert.ok(ch.channelNumber >= 100, `Channel ${id} must use high slot >= 100`);
    assert.ok(ch.teardown.length > 0, `Channel ${id} must have teardown`);
  }

  const offCfg = {
    ...cdp.DEFAULT_CONFIG,
    wbStream: 'off',
    wbSidebarFooter: 'off',
    wbFolderStatus: 'off',
    wbOverviewPanel: 'off',
    wbInlineUndo: 'off',
    wbDragMention: 'off',
    wbProjects: 'off',
    wbCustomizations: 'off',
    wbChatMode: 'off',
  };
  for (const id of ['wbStream', 'wbSidebarFooter', 'wbOverview', 'wbWorkspace', 'wbChat']) {
    const ch = cdp.findChannel(id);
    assert.equal(ch.shouldEnable(offCfg), false, `${id} should be disabled`);
    assert.equal(ch.build(offCfg, { noDiskCache: true }), '', `${id} must compile to 0 B when off`);
  }
});

test('Stages 5-6 Services: Overview snapshot & Workbench projects/skills operate safely', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-wb-ws-'));
  const projDir = path.join(tmp, 'demo-project');
  fs.mkdirSync(projDir, { recursive: true });
  try {
    const addRes = addProject({ dir: projDir, name: 'Demo' }, { homeDir: tmp });
    assert.equal(addRes.ok, true);
    assert.equal(addRes.projects.length, 1);

    const saveRes = saveProjectAgentsMd({ dir: projDir, content: '# Demo Rules\n' });
    assert.equal(saveRes.ok, true);
    const readRes = readProjectAgentsMd({ dir: projDir });
    assert.equal(readRes.ok, true);
    assert.equal(readRes.content, '# Demo Rules\n');

    const skillRes = createLocalSkill({ name: 'My Custom Skill', description: 'Helper' }, { homeDir: tmp });
    assert.equal(skillRes.ok, true);
    assert.equal(skillRes.slug, 'my-custom-skill');

    const ov = buildOverviewSnapshot({ homeDir: tmp, workspaceDir: projDir });
    assert.equal(ov.ok, true);
    assert.ok(ov.inventory.skills.includes('my-custom-skill'));

    const uncRes = addProject({ dir: '\\\\evil\\share' }, { homeDir: tmp });
    assert.equal(uncRes.ok, false);

    const remRes = removeProject({ dir: projDir }, { homeDir: tmp });
    assert.equal(remRes.projects.length, 0);
    assert.equal(listProjects({ homeDir: tmp }).projects.length, 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Perf Hardening: async overview snapshot TTL/single-flight, zero heavy CSS wildcards, observer & reflow guards', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-wb-perf-'));
  const projDir = path.join(tmp, 'perf-proj');
  fs.mkdirSync(projDir, { recursive: true });
  try {
    clearOverviewSnapshotCache();
    // 1) Concurrent calls deduplicate via single-flight and reuse TTL cache
    const [a, b] = await Promise.all([
      buildOverviewSnapshotAsync({ homeDir: tmp, workspaceDir: projDir, ttlMs: 5000 }),
      buildOverviewSnapshotAsync({ homeDir: tmp, workspaceDir: projDir, ttlMs: 5000 }),
    ]);
    assert.equal(a.ok, true);
    assert.strictEqual(a, b, 'concurrent overview snapshots must share single-flight promise');
    const c = await buildOverviewSnapshotAsync({ homeDir: tmp, workspaceDir: projDir, ttlMs: 5000 });
    assert.strictEqual(c, a, 'within TTL window snapshot must hit memory cache');
  } finally {
    clearOverviewSnapshotCache();
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // 2) stream-css eliminates high-cost global descendant selectors & streaming text-wrap:pretty
  const fontCss = streamCss.buildWorkbenchFontsCss({ uiFontCustom: 'Inter' });
  assert.doesNotMatch(streamCss.STREAM_CSS, /text-wrap\s*:\s*pretty/i, 'no text-wrap:pretty on streaming markdown paragraphs');
  assert.doesNotMatch(streamCss.STREAM_CSS, /:is\(code,pre,\.code-block,\.code-line\)\s*:is\(span,div\)/i, 'no 3-layer :is(span,div) on code tokens');
  assert.doesNotMatch(fontCss, /:is\(div,span,p,button,a,label\)/i, 'no global wildcard tags inside popover uiFontCustom rule');

  // 3) Client source contracts: ResizeObserver + dirty gate, signature diff, compact avatar hash, BFS cap, chat-stream observer skip
  const streamSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-stream/stream-client.js'), 'utf8');
  const overviewSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-overview/overview-client.js'), 'utf8');
  const footerSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-sidebar-footer/footer-client.js'), 'utf8');
  const wsSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-workspace/workbench-client.js'), 'utf8');
  const rpcSrc = fs.readFileSync(path.join(ROOT, 'src/daemon/workbench-suite-rpc.mjs'), 'utf8');

  assert.match(streamSrc, /new ResizeObserver/, 'stream-client uses ResizeObserver for overview avoidance');
  assert.match(streamSrc, /if\s*\(!force\s*&&\s*!ovLayoutDirty\)\s*return/, 'stream-client skips steady-state reflow measurements');
  assert.match(streamSrc, /if\s*\(cachedScroller\s*&&\s*cachedScroller\.isConnected\)\s*return cachedScroller/, 'stream-client caches chat scroller');
  assert.match(overviewSrc, /if\s*\(lastOverviewSig\s*===\s*sig/, 'overview-client skips replaceChildren when signature unchanged');
  const overviewCss = fs.readFileSync(path.join(ROOT, 'vendor/wb-overview/overview-css.js'), 'utf8');
  assert.doesNotMatch(overviewSrc, /\.ag-ov-card\{[^}]*backdrop-filter:/, 'overview cards avoid repeating GPU backdrop-filter layers');
  assert.doesNotMatch(overviewCss, /\.ag-ov-card\{[^}]*backdrop-filter:/, 'overview-css cards avoid repeating GPU backdrop-filter layers');
  assert.match(footerSrc, /profile\.avatarUrl\.slice\(0,\s*32\)/, 'footer-client hashes avatarUrl instead of serializing full base64');
  assert.match(footerSrc, /rootBfsAttempts\s*<\s*2/, 'footer-client caps #root Fiber BFS retries');
  assert.match(wsSrc, /isChatOnlyMuts/, 'workbench-client fast-skips chat streaming mutations');
  assert.match(rpcSrc, /await buildOverviewSnapshotAsync/, 'RPC dispatcher awaits async non-blocking overview snapshot');
});

test('wb-sidebar-footer inactive mode tab badges follow sidebar-studio ownership and meta.projectId fallback', () => {
  const footerSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-sidebar-footer/footer-client.js'), 'utf8');
  const sidebarSrc = fs.readFileSync(path.join(ROOT, 'vendor/sidebar-studio/sidebar-client.js'), 'utf8');
  assert.match(sidebarSrc, /getSessionOwnerMode:\s*\(cid\)\s*=>/, 'sidebar-client exposes getSessionOwnerMode');

  function makeEl(tag, cls = '') {
    const attrs = new Map();
    const children = [];
    const el = {
      tagName: tag.toUpperCase(),
      nodeType: 1,
      id: '',
      className: cls,
      textContent: '',
      style: {},
      children,
      parentElement: null,
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      hasAttribute(k) { return attrs.has(k); },
      removeAttribute(k) { attrs.delete(k); },
      appendChild(child) {
        child.parentElement = el;
        children.push(child);
        return child;
      },
      replaceChildren() { children.length = 0; },
      remove() {
        if (!el.parentElement) return;
        const idx = el.parentElement.children.indexOf(el);
        if (idx >= 0) el.parentElement.children.splice(idx, 1);
        el.parentElement = null;
      },
      querySelectorAll(sel) {
        const classes = sel.split(',').map((s) => s.trim()).filter(Boolean);
        const hits = [];
        const walk = (n) => {
          for (const c of n.children || []) {
            if (classes.some((s) => s.startsWith('.') && String(c.className || '').split(/\s+/).includes(s.slice(1)))) {
              hits.push(c);
            }
            walk(c);
          }
        };
        walk(el);
        return hits;
      },
      querySelector(sel) {
        if (sel === 'button[data-mode-btn="code"]') return children.find((c) => c.getAttribute('data-mode-btn') === 'code') || null;
        if (sel === 'button[data-mode-btn="chat"]') return children.find((c) => c.getAttribute('data-mode-btn') === 'chat') || null;
        return null;
      },
      addEventListener() {},
      removeEventListener() {},
      getBoundingClientRect() { return { right: 260, bottom: 800 }; },
    };
    return el;
  }

  function runCase({ summaries, sidebarOwnerMap, activeMode = 'code' }) {
    const nav = makeEl('nav');
    const codeBtn = makeEl('button', 'ag-prism-sb-mode-btn');
    codeBtn.setAttribute('data-mode-btn', 'code');
    codeBtn.setAttribute('data-active', activeMode === 'code' ? '1' : '0');
    const chatBtn = makeEl('button', 'ag-prism-sb-mode-btn');
    chatBtn.setAttribute('data-mode-btn', 'chat');
    chatBtn.setAttribute('data-active', activeMode === 'chat' ? '1' : '0');
    nav.appendChild(codeBtn);
    nav.appendChild(chatBtn);

    const store = {
      dispatch() {},
      getState: () => ({
        conversation: { activeConversationId: '', localLastViewedTimes: {} },
        trajectorySummaries: {
          summaries,
          indexes: { sidebar: Object.keys(summaries), pinned: [], archived: [] },
        },
      }),
    };
    nav.__reactFiber$test = { memoizedProps: { store }, return: null };

    const head = makeEl('head');
    const body = makeEl('body');
    const html = makeEl('html');
    const doc = {
      hidden: false,
      head,
      body,
      documentElement: html,
      hasFocus: () => true,
      createElement: (t) => makeEl(t),
      createElementNS: (_ns, t) => makeEl(t),
      createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
      getElementById: () => null,
      querySelector: (sel) => (sel.includes('[role="navigation"]') || sel.includes('.bg-sidebar') ? nav : null),
      querySelectorAll: () => [],
      addEventListener() {},
      removeEventListener() {},
    };
    const sandbox = {
      window: null,
      document: doc,
      location: { pathname: '/' },
      Node: function Node() {},
      Window: function Window() {},
      setTimeout: () => 1,
      clearTimeout() {},
      setInterval: () => 1,
      clearInterval() {},
      Date,
      Math,
      Number,
      String,
      Boolean,
      Array,
      Object,
      Set,
      Map,
      RegExp,
      console,
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    if (sidebarOwnerMap) {
      sandbox.__agPrismSidebar = {
        getSessionOwnerMode: (cid) => (sidebarOwnerMap[cid] === 'chat' ? 'chat' : 'code'),
      };
    }

    vm.runInNewContext(footerSrc, sandbox);
    sandbox.__agPrismWbSidebarFooter.sync({ wbSidebarFooter: 'on', wbFolderStatus: 'on' });
    const result = {
      codeDot4: codeBtn.querySelectorAll('.ag-wb-tab-dot4').length,
      codeUnread: codeBtn.querySelectorAll('.ag-wb-tab-dot-unread').length,
      chatDot4: chatBtn.querySelectorAll('.ag-wb-tab-dot4').length,
      chatUnread: chatBtn.querySelectorAll('.ag-wb-tab-dot-unread').length,
    };
    sandbox.__agPrismWbSidebarFooter.destroy();
    return result;
  }

  // Case 1: CLI Project Code sessions (empty workspaces, meta.projectId = default-cli-project) + SIDE_QUESTION must NOT leak into Chat tab
  const c1 = runCase({
    activeMode: 'code',
    sidebarOwnerMap: {},
    summaries: {
      'cli-run': {
        status: 2,
        notFullyIdle: true,
        workspaces: [],
        lastModifiedTime: { seconds: 200 },
        annotations: {},
        trajectoryMetadata: { workspaces: [], projectId: 'default-cli-project' },
      },
      'cli-unread': {
        status: 1,
        notFullyIdle: false,
        workspaces: [],
        lastModifiedTime: { seconds: 200 },
        annotations: { lastUserViewTime: { seconds: 100 } },
        trajectoryMetadata: { workspaces: [], projectId: 'default-cli-project' },
      },
      'side-q': {
        status: 2,
        notFullyIdle: true,
        trajectoryType: 2,
        workspaces: [],
        annotations: {},
        trajectoryMetadata: { workspaces: [] },
      },
    },
  });
  assert.deepEqual(c1, { codeDot4: 0, codeUnread: 0, chatDot4: 0, chatUnread: 0 });

  // Case 2: True Chat-assigned sessions DO light up inactive Chat tab; Code CLI sessions light up inactive Code tab
  const c2 = runCase({
    activeMode: 'code',
    sidebarOwnerMap: { 'chat-run': 'chat', 'chat-unread': 'chat' },
    summaries: {
      'chat-run': {
        status: 2,
        notFullyIdle: true,
        workspaces: [],
        lastModifiedTime: { seconds: 200 },
        annotations: {},
        trajectoryMetadata: { workspaces: [], projectId: 'default-cli-project' },
      },
      'chat-unread': {
        status: 1,
        notFullyIdle: false,
        workspaces: [],
        lastModifiedTime: { seconds: 200 },
        annotations: { lastUserViewTime: { seconds: 100 } },
        trajectoryMetadata: { workspaces: [] },
      },
    },
  });
  assert.deepEqual(c2, { codeDot4: 0, codeUnread: 0, chatDot4: 1, chatUnread: 1 });

  // Case 3: Fallback without __agPrismSidebar still routes CLI Project (meta.projectId) to Code, not Chat
  const c3 = runCase({
    activeMode: 'chat',
    sidebarOwnerMap: null,
    summaries: {
      'cli-run': {
        status: 2,
        notFullyIdle: true,
        workspaces: [],
        lastModifiedTime: { seconds: 200 },
        annotations: {},
        trajectoryMetadata: { workspaces: [], projectId: 'default-cli-project' },
      },
    },
  });
  assert.deepEqual(c3, { codeDot4: 1, codeUnread: 0, chatDot4: 0, chatUnread: 0 });
});

test('Craft theme covers warm-stone light palette, rose-pink inline code, and Pulse Shadow DOM sync/teardown', () => {
  assert.match(streamCss.STREAM_CSS, /data-ag-wb-style="craft"\]\[data-ag-cs-theme="light"\]:not\(#_\).*--background:#ECEAE4!important.*--_ss:#D6D2C7!important.*--card:#F5F3EE!important/, 'Craft light mode sets warm-stone canvas, sidebar selection & card tokens');
  assert.match(streamCss.STREAM_CSS, /\[data-testid="changed-files-card-file"\]:hover:not\(#_\)\{background-color:rgba\(36,32,26,\.07\)!important;\}/, 'changed-files-card file rows preserve light hover feedback');
  assert.match(streamCss.STREAM_CSS, /\[data-testid="changed-files-card-file"\]:hover:not\(#_\)\{background-color:rgba\(255,255,255,\.075\)!important;\}/, 'changed-files-card file rows preserve dark hover feedback');
  assert.match(streamCss.STREAM_CSS, /:not\(pre\) > code:not\(#_\)\{background-color:rgba\(210,152,172,\.085\)!important;border:1px solid rgba\(210,152,172,\.15\)!important;color:#D6A6B7!important;\}/, 'Craft dark inline code uses muted rose highlight');
  assert.match(streamCss.STREAM_CSS, /:not\(pre\) > code:not\(#_\)\{background-color:rgba\(166,76,110,\.065\)!important;border:1px solid rgba\(166,76,110,\.14\)!important;color:#9B4968!important;\}/, 'Craft light inline code uses muted rose highlight');
  assert.match(streamCss.PULSE_CRAFT_SHADOW_CSS, /--cd:#2A2A28!important/, 'Pulse Craft dark surface matches Craft graphite');
  assert.match(streamCss.PULSE_CRAFT_SHADOW_CSS, /--cd:#F5F3EE!important/, 'Pulse Craft light surface matches Craft warm alabaster');

  const shadowChildren = [];
  const shadowRoot = {
    get lastElementChild() { return shadowChildren[shadowChildren.length - 1] || null; },
    getElementById(id) { return shadowChildren.find((n) => n.id === id) || null; },
    appendChild(node) {
      const idx = shadowChildren.indexOf(node);
      if (idx >= 0) shadowChildren.splice(idx, 1);
      shadowChildren.push(node);
      node.remove = () => {
        const i = shadowChildren.indexOf(node);
        if (i >= 0) shadowChildren.splice(i, 1);
      };
      return node;
    },
  };
  const fakeDoc = {
    querySelectorAll: () => [{ shadowRoot }],
    createElement: (tag) => ({ tagName: tag.toUpperCase(), id: '', textContent: '', setAttribute() {} }),
  };

  streamCss.syncPulseCraftStyle(fakeDoc, true);
  assert.equal(shadowChildren.length, 1);
  assert.equal(shadowChildren[0].id, streamCss.PULSE_CRAFT_STYLE_ID);
  assert.equal(shadowChildren[0].textContent, streamCss.PULSE_CRAFT_SHADOW_CSS);

  streamCss.syncPulseCraftStyle(fakeDoc, false);
  assert.equal(shadowChildren.length, 0);
});

test('Chat storage roots RPC validates paths, persists atomically, resets to default, and preserves snapshot zero-path-leak', async (t) => {
  const { SidebarStudioService } = await import('../vendor/sidebar-studio/sidebar-service.mjs');
  const { handleWorkbenchSuiteBinding } = await import('../src/daemon/workbench-suite-rpc.mjs');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-wb-roots-'));
  t.after(() => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} });

  const statePath = path.join(tmp, 'sidebar.json');
  const defSpark = path.join(tmp, 'def-spark');
  const defKnow = path.join(tmp, 'def-know');
  const customSpark = path.join(tmp, 'custom-spark');
  const customKnow = path.join(tmp, 'custom-know');
  fs.mkdirSync(customSpark, { recursive: true });

  const svc = new SidebarStudioService({
    sandboxMode: false,
    statePath,
    sparkRoot: defSpark,
    knowledgeRoot: defKnow,
  });
  t.after(() => svc.dispose());

  const init = await svc.handleRpcAction('get-storage-roots', {});
  assert.equal(init.ok, true);
  assert.equal(init.result.sparkRoot, defSpark);
  assert.equal(init.result.knowledgeRoot, defKnow);
  assert.equal(init.result.sparkCustomized, false);
  assert.equal(Object.hasOwn(init.snapshot.prefs, 'sparkRoot'), false, 'public snapshot must not leak host paths');

  // Reject unsafe paths: relative, drive root, UNC, sensitive dirs
  const relRes = await svc.handleRpcAction('set-storage-roots', { sparkRoot: 'relative/path' });
  assert.equal(relRes.ok, false);
  const rootRes = await svc.handleRpcAction('set-storage-roots', { sparkRoot: path.parse(tmp).root });
  assert.equal(rootRes.ok, false);
  const uncRes = await svc.handleRpcAction('set-storage-roots', { sparkRoot: '\\\\evil-host\\share\\dir' });
  assert.equal(uncRes.ok, false);
  const sshRes = await svc.handleRpcAction('set-storage-roots', { knowledgeRoot: path.join(os.homedir(), '.ssh') });
  assert.equal(sshRes.ok, false);

  // Valid custom roots via workbench-suite-rpc dispatcher
  const replies = [];
  const fakeRpc = { channelOrchestrator: { ensureSidebarService: async () => svc, isRunning: () => true } };
  const fakeEntry = { session: { closed: false }, sidebarDocument: 1 };
  const envSet = await handleWorkbenchSuiteBinding(
    fakeRpc,
    fakeEntry,
    JSON.stringify({ id: 'r1', action: 'sidebar-roots-set', params: { sparkRoot: customSpark, knowledgeRoot: customKnow } }),
    1,
    { isTrustedHostContext: () => true, sendFireAndForgetEval: async (_s, expr) => { replies.push(expr); } }
  );
  assert.equal(envSet.ok, true);
  assert.equal(envSet.sparkCustomized, true);
  assert.equal(envSet.knowledgeCustomized, true);
  assert.equal(envSet.sparkRoot, fs.realpathSync(customSpark));
  assert.equal(envSet.knowledgeRoot, customKnow);
  assert.equal(replies.length, 1);

  // Persists across reload and reset via empty string restores default
  const resetRes = await svc.handleRpcAction('set-storage-roots', { sparkRoot: '', knowledgeRoot: '' });
  assert.equal(resetRes.ok, true);
  assert.equal(resetRes.result.sparkRoot, defSpark);
  assert.equal(resetRes.result.knowledgeRoot, defKnow);
  assert.equal(resetRes.result.sparkCustomized, false);
  assert.equal(resetRes.result.knowledgeCustomized, false);

  // Sandbox mode rejects storage-root mutation
  const sbSvc = new SidebarStudioService({ sandboxMode: true, sandboxRoot: path.join(tmp, 'sb') });
  t.after(() => sbSvc.dispose());
  const sbSet = await sbSvc.handleRpcAction('set-storage-roots', { sparkRoot: customSpark });
  assert.equal(sbSet.ok, false);

  // Default paths live under <UserDocuments>/Antigravity/{spark,prism-knowledge-space}
  const { migrateLegacyUncreatedRoots, resolveUserDocumentsDir } = await import('../vendor/sidebar-studio/storage-roots.mjs');
  const defSvc = new SidebarStudioService({ sandboxMode: false, statePath: path.join(tmp, 'def-sidebar.json') });
  t.after(() => defSvc.dispose());
  const defRoots = await defSvc.handleRpcAction('get-storage-roots', {});
  const expectedDocs = resolveUserDocumentsDir();
  assert.equal(defRoots.result.defaultSparkRoot, path.join(expectedDocs, 'Antigravity', 'spark'));
  assert.equal(defRoots.result.defaultKnowledgeRoot, path.join(expectedDocs, 'Antigravity', 'prism-knowledge-space'));

  // Cross-platform User Documents resolution (Windows registry, Linux XDG, macOS ~/Documents)
  assert.equal(
    resolveUserDocumentsDir({
      platform: 'win32',
      homeDir: 'C:\\Users\\alice',
      env: { USERPROFILE: 'C:\\Users\\alice' },
      execFileSync: () => Buffer.from('\r\nHKEY_CURRENT_USER\\...\\User Shell Folders\r\n    Personal    REG_EXPAND_SZ    F:\\Documents\r\n', 'utf8'),
    }),
    'F:\\Documents'
  );
  assert.equal(
    resolveUserDocumentsDir({
      platform: 'win32',
      homeDir: 'C:\\Users\\alice',
      env: { USERPROFILE: 'C:\\Users\\alice' },
      execFileSync: () => Buffer.from('    Personal    REG_EXPAND_SZ    %USERPROFILE%\\MyDocs\r\n', 'utf8'),
    }),
    'C:\\Users\\alice\\MyDocs'
  );
  assert.equal(
    resolveUserDocumentsDir({
      platform: 'win32',
      homeDir: 'C:\\Users\\alice',
      env: {},
      execFileSync: () => { throw new Error('reg missing'); },
    }),
    'C:\\Users\\alice\\Documents'
  );
  assert.equal(
    resolveUserDocumentsDir({
      platform: 'linux',
      homeDir: '/home/alice',
      env: { XDG_DOCUMENTS_DIR: '/mnt/data/Docs' },
    }),
    '/mnt/data/Docs'
  );
  assert.equal(
    resolveUserDocumentsDir({
      platform: 'linux',
      homeDir: '/home/alice',
      env: {},
      lstatSync: () => ({ isSymbolicLink: () => false, isFile: () => true, size: 128 }),
      readFileSync: () => '# xdg\nXDG_DOCUMENTS_DIR="$HOME/\u6587\u6863"\n',
    }),
    '/home/alice/\u6587\u6863'
  );
  assert.equal(
    resolveUserDocumentsDir({
      platform: 'darwin',
      homeDir: '/Users/alice',
      env: {},
    }),
    '/Users/alice/Documents'
  );

  // Legacy uncreated defaults auto-migrate; existing legacy dir is preserved
  const fakeHome = path.join(tmp, 'fake-home');
  fs.mkdirSync(path.join(fakeHome, 'Documents', 'Antigravity-Spark'), { recursive: true });
  const mockSt = {
    prefs: {
      sparkRoot: path.join(fakeHome, 'Documents', 'Antigravity-Spark'),
      knowledgeRoot: path.join(fakeHome, '.gemini', 'antigravity', 'prism-knowledge-space'),
    },
  };
  let saved = 0;
  const migrated = migrateLegacyUncreatedRoots(
    {
      sandboxMode: false,
      defaultSparkRoot: path.join(fakeHome, 'RelocatedDocs', 'Antigravity', 'spark'),
      knowledgeSpaceDir: path.join(fakeHome, 'RelocatedDocs', 'Antigravity', 'prism-knowledge-space'),
      _saveStateAtomic: () => { saved += 1; },
    },
    mockSt,
    { homeDir: fakeHome }
  );
  assert.equal(migrated, true);
  assert.equal(saved, 1);
  assert.equal(mockSt.prefs.sparkRoot, path.join(fakeHome, 'Documents', 'Antigravity-Spark'), 'existing legacy spark dir must be preserved');
  assert.equal(mockSt.prefs.knowledgeRoot, path.join(fakeHome, 'RelocatedDocs', 'Antigravity', 'prism-knowledge-space'), 'uncreated legacy knowledge dir auto-migrates');
});

test('Overview review shortcut hides empty diff detail badge so tile icon stays vertically centered', () => {
  const ovCss = require('../vendor/wb-overview/overview-css.js');
  const ovClientSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'wb-overview', 'overview-client.js'), 'utf8');
  assert.match(
    ovCss.CSS_TEXT,
    /:not\(\[data-ag-has-diff="1"\]\) \[data-testid="overview-panel-row-review-detail"\],.*\[data-testid="overview-panel-row-review-detail"\]:empty\{display:none!important;\}/
  );
  assert.match(
    ovCss.CSS_TEXT,
    /\[data-testid="overview-panel-row-review"\]\[data-ag-has-diff="1"\] \[data-testid="overview-panel-row-review-detail"\]\{[^}]*width:100%!important;[^}]*overflow:visible!important;text-overflow:clip!important;\}/,
    'Review detail badge must use width:100% + overflow:visible so custom monospace glyph overhang (e.g. +14759) is never clipped'
  );
  assert.match(
    ovCss.CSS_TEXT,
    /\[data-ag-diff-compact="2"\] \[data-testid="overview-panel-row-review-diff-stats"\]\{flex-direction:column!important;align-items:center!important;/,
    'Stacked mega-diff stats must center-align both rows with generous line-height'
  );
  assert.match(
    ovClientSrc,
    /detTxt\.length >= 12 \? '2' : detTxt\.length >= 8 \? '1' : ''/,
    '11-char diffs like +14759-5293 must stay single-line compact=1 while >=12-char diffs stack cleanly as compact=2'
  );
  assert.equal(ovCss.formatServiceName('company-mcp_devops-prod-pipeline'), 'Devops prod pipeline');
  assert.equal(ovCss.formatServiceName('tapd-mcp-http'), 'Tapd mcp http');
  assert.equal(ovCss.formatServiceName('iwiki'), 'Iwiki');
});

test('wb-stream ignores modal-root aria-hidden when computing overview panel inset', () => {
  const src = fs.readFileSync(path.join(ROOT, 'vendor', 'wb-stream', 'stream-client.js'), 'utf8');
  assert.match(src, /const hiddenOwn = Boolean\(hiddenAnc && \(!mainBody \|\| !hiddenAnc\.contains\(mainBody\)\)\);/);
});

test('Craft 2x2 spinner dots outrank style.css single-dot rule and preserve motion-off/pause overrides', () => {
  const css = streamCss.STREAM_CSS;
  assert.match(
    css,
    /html\[data-ag-cs-style\]\[data-ag-wb-style="craft"\] \[data-testid="status-loading-spinner"\] \[data-agent-state-dot\]:not\(#_\)\{display:block!important;[^}]*animation:agWbDot4 1\.15s ease-in-out infinite!important;\}/,
    'Craft spinner dot rule must use :not(#_) so it beats adoptedStyleSheets style.css :nth-child(n+2) display:none'
  );
  assert.match(
    css,
    /\[data-agent-state-dot\]:nth-child\(n\+5\):not\(#_\)\{display:none!important;\}/,
    'Craft spinner must hide 5th+ dots when host uses 3x3 matrix'
  );
  assert.match(
    css,
    /\[data-ag-cs-motion="off"\] \[data-testid="status-loading-spinner"\] \[data-agent-state-dot\]:not\(#_\)/,
    'motion=off rule must match :not(#_) specificity to stop Craft spinner dots'
  );
  assert.match(
    css,
    /\[data-ag-cs-blur-p="1"\] \[data-testid="status-loading-spinner"\] \[data-agent-state-dot\]:not\(#_\)/,
    'blur-p rule must match :not(#_) specificity to pause Craft spinner dots'
  );
});

test('Overview inventory discovers plugin MCPs/skills, skills.json entries, and workspace configs while skipping disabled plugins', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-wb-inv-'));
  const wsDir = path.join(tmp, 'ue-workspace');
  const extSkillsDir = path.join(tmp, 'external-skills');
  try {
    const cfgDir = path.join(tmp, '.gemini', 'config');
    const pluginsDir = path.join(cfgDir, 'plugins');
    fs.mkdirSync(path.join(pluginsDir, 'company-mcp'), { recursive: true });
    fs.mkdirSync(path.join(pluginsDir, 'cospan', 'skills', 'cospan-codex'), { recursive: true });
    fs.mkdirSync(path.join(pluginsDir, 'disabled-plug', 'skills', 'hidden-skill'), { recursive: true });
    fs.mkdirSync(path.join(extSkillsDir, 'ext-computer-use'), { recursive: true });
    fs.mkdirSync(path.join(wsDir, '.gemini', 'plugins', 'soul-mcp'), { recursive: true });
    fs.mkdirSync(path.join(wsDir, '.agents', 'skills', 'ws-skill'), { recursive: true });
    fs.mkdirSync(path.join(wsDir, '.agentSync', 'skills', 'sync-ue-skill'), { recursive: true });
    fs.mkdirSync(path.join(wsDir, '.agentSync', 'agents', 'ue-reviewer'), { recursive: true });
    fs.mkdirSync(path.join(wsDir, '.agentSync', 'rules', 'cpp-style.md'), { recursive: true });

    fs.writeFileSync(path.join(cfgDir, 'mcp_config.json'), '{}', 'utf8');
    fs.writeFileSync(path.join(cfgDir, 'skills.json'), JSON.stringify({ entries: [{ path: extSkillsDir }] }), 'utf8');
    fs.writeFileSync(path.join(wsDir, '.agents', 'skills.json'), JSON.stringify({ entries: [{ path: '.agentSync/skills' }, { path: '../../escape-attempt' }] }), 'utf8');
    fs.writeFileSync(path.join(wsDir, 'CLAUDE.md'), '# project claude\n', 'utf8');
    fs.writeFileSync(path.join(pluginsDir, 'company-mcp', 'plugin.json'), JSON.stringify({ name: 'company-mcp' }), 'utf8');
    fs.writeFileSync(path.join(pluginsDir, 'company-mcp', 'mcp_config.json'), JSON.stringify({ mcpServers: { 'devops-prod-pipeline': {} } }), 'utf8');
    fs.writeFileSync(path.join(pluginsDir, 'disabled-plug', 'plugin.json'), JSON.stringify({ name: 'disabled-plug', disabled: true }), 'utf8');
    fs.writeFileSync(path.join(pluginsDir, 'disabled-plug', 'mcp_config.json'), JSON.stringify({ mcpServers: { 'should-skip': {} } }), 'utf8');
    fs.writeFileSync(path.join(wsDir, '.mcp.json'), JSON.stringify({ mcpServers: { 'local-ws-mcp': {} } }), 'utf8');
    fs.writeFileSync(path.join(wsDir, '.gemini', 'plugins', 'soul-mcp', 'plugin.json'), JSON.stringify({ name: 'soul-mcp' }), 'utf8');
    fs.writeFileSync(path.join(wsDir, '.gemini', 'plugins', 'soul-mcp', 'mcp_config.json'), JSON.stringify({ mcpServers: { 'ue-editor-python': {} } }), 'utf8');

    clearOverviewSnapshotCache();
    const syncSnap = buildOverviewSnapshot({ homeDir: tmp, workspaceDir: wsDir });
    const asyncSnap = await buildOverviewSnapshotAsync({ homeDir: tmp, workspaceDir: wsDir, force: true });

    for (const snap of [syncSnap, asyncSnap]) {
      assert.deepEqual(snap.inventory.mcpServers, [
        'company-mcp_devops-prod-pipeline',
        'local-ws-mcp',
        'soul-mcp_ue-editor-python',
      ]);
      assert.deepEqual(snap.inventory.skills, [
        'cospan-codex',
        'ext-computer-use',
        'sync-ue-skill',
        'ws-skill',
      ]);
      assert.deepEqual(snap.inventory.agents, ['ue-reviewer']);
      assert.ok(snap.inventory.rules.includes('CLAUDE.md (\u9879\u76ee)'));
      assert.ok(snap.inventory.rules.includes('cpp-style.md'));
      assert.ok(snap.inventory.project.skills.includes('sync-ue-skill'));
      assert.ok(snap.inventory.project.agents.includes('ue-reviewer'));
    }
  } finally {
    clearOverviewSnapshotCache();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Overview mergeCapabilities scopes project MCPs to active workspace, hides disabled servers, and deduplicates prefixed/unprefixed names across OS paths', () => {
  const ovCss = require(path.join(ROOT, 'vendor/wb-overview/overview-css.js'));
  const liveCaps = {
    loaded: true,
    mcps: [
      { name: 'company-mcp_iwiki', origName: 'iwiki', isGlobal: true, disabled: false, scopePath: 'C:\\Users\\a\\.gemini\\config\\plugins\\company-mcp\\mcp_config.json', status: 2, toolCount: 20 },
      { name: 'company-mcp_tapd_mcp_http', origName: 'tapd_mcp_http', isGlobal: true, disabled: false, scopePath: 'C:\\Users\\a\\.gemini\\config\\plugins\\company-mcp\\mcp_config.json', status: 2, toolCount: 4 },
      { name: 'company-mcp_gongfeng', origName: 'gongfeng', isGlobal: true, disabled: true, scopePath: 'C:\\Users\\a\\.gemini\\config\\plugins\\company-mcp\\mcp_config.json', status: 2, toolCount: 0 },
      { name: 'soul-mcp_ue-editor-python', origName: 'ue-editor-python', isGlobal: false, disabled: false, scopePath: 'e:\\Company\\Soul\\RemoteApp\\.agents\\plugins\\soul-mcp\\mcp_config.json', status: 2, toolCount: 7 },
      { name: 'soul-mcp_jetbrains', origName: 'jetbrains', isGlobal: false, disabled: true, scopePath: 'e:\\Company\\Soul\\RemoteApp\\.agents\\plugins\\soul-mcp\\mcp_config.json', status: 3, toolCount: 0 },
      { name: 'mac-proj_tool', origName: 'tool', isGlobal: false, disabled: false, scopePath: '/Users/alice/work/app/.agents/plugins/mac-proj/mcp_config.json', status: 2, toolCount: 3 },
    ],
    pluginCaps: [
      { isGlobal: true, scopePath: 'C:/Users/a/.gemini/config/plugins/cospan', skills: ['cospan-codex'], agents: [], rules: [] },
      { isGlobal: false, scopePath: 'e:/Company/Soul/RemoteApp/.agents/plugins/soul-mcp', skills: ['soul-only-skill'], agents: ['soul-only-agent'], rules: ['soul-rule'] },
    ],
    skills: ['cospan-codex'],
    agents: [],
  };

  // In Agy-Prism-Workbench: RemoteApp & mac project MCPs/skills/agents must NOT leak; underscored origName dedupes cleanly; disabled gongfeng must NOT reappear
  const wbRes = ovCss.mergeCapabilities(
    liveCaps,
    { mcpServers: ['company-mcp_iwiki', 'IWiki', 'company-mcp_tapd_mcp_http', 'tapd_mcp_http', 'company-mcp_gongfeng'], skills: [], agents: [], rules: ['AGENTS.md'] },
    'e:/AIInfra/Agy-Prism-Workbench',
    true
  );
  assert.deepEqual(wbRes.mcps.map((m) => m.name), ['company-mcp_iwiki', 'company-mcp_tapd_mcp_http']);
  assert.deepEqual(wbRes.skills, ['cospan-codex']);
  assert.deepEqual(wbRes.agents, []);
  assert.deepEqual(wbRes.rules, ['AGENTS.md (\u9879\u76ee)', 'AGENTS.md']);
  assert.equal(wbRes.onlineCount, 2);

  // In RemoteApp: project plugin skills/agents/rules appear and sort ahead of global items; ue-editor-python appears ONCE
  const soulRes = ovCss.mergeCapabilities(
    liveCaps,
    { mcpServers: ['IWiki', 'ue-editor-python', 'jetbrains'], skills: [], agents: [], rules: ['AGENTS.md'] },
    'E:\\Company\\Soul\\RemoteApp',
    false
  );
  assert.deepEqual(soulRes.mcps.map((m) => m.name), ['company-mcp_iwiki', 'company-mcp_tapd_mcp_http', 'soul-mcp_ue-editor-python']);
  assert.deepEqual(soulRes.skills, ['soul-only-skill', 'cospan-codex']);
  assert.deepEqual(soulRes.agents, ['soul-only-agent']);
  assert.deepEqual(soulRes.rules, ['soul-rule', 'AGENTS.md']);
  assert.equal(soulRes.onlineCount, 3);

  // On macOS / Linux POSIX paths: project-scoped MCP matches strictly inside workspace
  const macRes = ovCss.mergeCapabilities(liveCaps, { mcpServers: [], skills: [], agents: [] }, '/Users/alice/work/app');
  assert.deepEqual(macRes.mcps.map((m) => m.name), ['company-mcp_iwiki', 'company-mcp_tapd_mcp_http', 'mac-proj_tool']);

  // Antigravity v2.40 Protobuf v3 McpServerSpec defaults (isGlobal: false, scopePath: '') must preserve live status=2 green dots & infer global/project scope from inventory paths
  const protoV3Res = ovCss.mergeCapabilities(
    {
      loaded: true,
      mcps: [
        { name: 'CocoIndex', origName: '', isGlobal: false, disabled: false, scopePath: '', status: 2, toolCount: 1 },
        { name: 'CodeGraph', origName: '', isGlobal: false, disabled: false, scopePath: '', status: 2, toolCount: 1 },
        { name: 'REA', origName: '', isGlobal: false, disabled: false, scopePath: '', status: 2, toolCount: 285 },
        { name: 'ProjLocalMcp', origName: '', isGlobal: false, disabled: false, scopePath: '', status: 2, toolCount: 4 },
      ],
    },
    {
      mcpServers: ['CocoIndex', 'CodeGraph', 'REA', 'ProjLocalMcp'],
      skills: [],
      agents: [],
      rules: [],
      paths: {
        mcpServers: {
          CocoIndex: 'C:/Users/seiun/.gemini/config/mcp_config.json',
          CodeGraph: 'C:/Users/seiun/.gemini/config/mcp_config.json',
          REA: 'C:/Users/seiun/.gemini/config/mcp_config.json',
          ProjLocalMcp: 'E:/Craft/AIInfra/Agy-Prism-Workbench/.mcp.json',
        },
      },
    },
    'E:/Craft/AIInfra/Agy-Prism-Workbench'
  );
  assert.equal(protoV3Res.hasLive, true);
  assert.equal(protoV3Res.onlineCount, 4);
  assert.deepEqual(
    protoV3Res.mcps.map((m) => [m.name, m.status, m.isGlobal, m.toolCount]),
    [
      ['CocoIndex', 2, true, 1],
      ['CodeGraph', 2, true, 1],
      ['ProjLocalMcp', 2, false, 4],
      ['REA', 2, true, 285],
    ]
  );
});

test('Overview inventory paths, safe reveal/open validation, unified hover tip card, and integrated context menu contracts', async () => {
  const { revealLocalPath, openLocalPath } = await import('../vendor/wb-overview/overview-service.mjs');
  const ovCss = require(path.join(ROOT, 'vendor/wb-overview/overview-css.js'));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-wb-paths-'));
  try {
    const wsDir = path.join(tmp, 'proj');
    fs.mkdirSync(path.join(tmp, '.gemini', 'config', 'plugins', 'cospan', 'skills', 'cospan-codex'), { recursive: true });
    fs.mkdirSync(path.join(wsDir, '.agentSync', 'rules'), { recursive: true });
    fs.writeFileSync(path.join(tmp, '.gemini', 'AGENTS.md'), '# global\n', 'utf8');
    fs.writeFileSync(path.join(wsDir, 'AGENTS.md'), '# proj\n', 'utf8');
    fs.writeFileSync(path.join(wsDir, '.agentSync', 'rules', 'guide.md'), '# guide\n', 'utf8');
    fs.writeFileSync(path.join(wsDir, 'bad.ps1'), 'echo 1\n', 'utf8');
    fs.writeFileSync(path.join(wsDir, 'bad.exe'), 'MZ', 'utf8');

    clearOverviewSnapshotCache();
    const syncSnap = buildOverviewSnapshot({ homeDir: tmp, workspaceDir: wsDir });
    const asyncSnap = await buildOverviewSnapshotAsync({ homeDir: tmp, workspaceDir: wsDir, force: true });
    for (const snap of [syncSnap, asyncSnap]) {
      assert.ok(snap.inventory.paths.skills['cospan-codex'].endsWith('/plugins/cospan/skills/cospan-codex'));
      assert.ok(snap.inventory.paths.rules['AGENTS.md'].endsWith('/.gemini/AGENTS.md'));
      assert.ok(snap.inventory.paths.rules['AGENTS.md (\u9879\u76ee)'].endsWith('/proj/AGENTS.md'));
      assert.ok(snap.inventory.paths.rules['guide.md'].endsWith('/.agentSync/rules/guide.md'));
    }

    // Security rejections on revealLocalPath / openLocalPath (without launching any external app)
    assert.deepEqual(revealLocalPath({ path: '\\\\evil\\share\\a' }), { ok: false, error: 'invalid_path' });
    assert.deepEqual(revealLocalPath({ path: path.join(tmp, 'does-not-exist') }), { ok: false, error: 'invalid_path' });
    assert.deepEqual(openLocalPath({ path: path.join(wsDir, 'bad.ps1') }), { ok: false, error: 'blocked_executable_ext' });
    assert.deepEqual(openLocalPath({ path: path.join(wsDir, 'bad.exe') }), { ok: false, error: 'blocked_executable_ext' });

    // mergeCapabilities propagates paths from inventory + liveCaps and buildCapabilitiesCard emits zero native titles
    const merged = ovCss.mergeCapabilities(
      {
        loaded: true,
        mcps: [{ name: 'company-mcp_iwiki', origName: 'iwiki', isGlobal: true, disabled: false, scopePath: 'C:\\Users\\a\\.gemini\\config\\plugins\\company-mcp\\mcp_config.json', status: 2, toolCount: 9 }],
        pluginCaps: [{ isGlobal: true, scopePath: 'C:/Users/a/.gemini/config/plugins/cospan', skills: ['cospan-codex'], agents: [], rules: [] }],
      },
      syncSnap.inventory,
      wsDir,
      true
    );
    assert.ok(merged.paths.skills['cospan-codex'].endsWith('/skills/cospan-codex'));
    assert.equal(merged.mcps[0].path, 'C:/Users/a/.gemini/config/plugins/company-mcp/mcp_config.json');

    const mkNode = (tag) => {
      const attrs = {};
      const children = [];
      return {
        tagName: String(tag).toUpperCase(),
        className: '',
        textContent: '',
        title: '',
        attrs,
        children,
        setAttribute(k, v) { attrs[k] = String(v); },
        getAttribute(k) { return attrs[k] ?? null; },
        appendChild(c) { children.push(c); return c; },
        addEventListener() {},
      };
    };
    const fakeDoc = { createElement: mkNode, createTextNode: (t) => ({ textContent: String(t) }) };
    const card = ovCss.buildCapabilitiesCard(fakeDoc, {
      cap: merged,
      rulesList: merged.rules,
      collapsed: { cap: false },
      capSubOpen: { rules: true, skills: true, agents: true },
      mk: (d, tag, cls, txt) => {
        const el = d.createElement(tag);
        if (cls) el.className = cls;
        if (txt !== undefined && txt !== null) el.textContent = String(txt);
        return el;
      },
      makeTitleWithChevron: (d, lbl) => {
        const sp = d.createElement('span');
        sp.textContent = lbl;
        return sp;
      },
      onToggleCard: () => {},
      onToggleSub: () => {},
    });

    const walkNodes = (n, out = []) => {
      if (!n || typeof n !== 'object') return out;
      out.push(n);
      if (Array.isArray(n.children)) for (const c of n.children) walkNodes(c, out);
      return out;
    };
    const allNodes = walkNodes(card);
    assert.equal(allNodes.some((n) => Boolean(n.title)), false, 'overview capability items must not use native OS title tooltips');
    const skillChip = allNodes.find((n) => n.className === 'ag-ov-chip' && n.textContent === 'cospan-codex');
    assert.ok(skillChip, 'renders cospan-codex chip');
    assert.equal(skillChip.attrs['data-ag-ov-ctx'], '1');
    assert.equal(skillChip.attrs['data-ag-ov-kind'], 'skill');
    assert.ok(skillChip.attrs['data-ag-ov-path'].endsWith('/plugins/cospan/skills/cospan-codex'));
    const projAgentsChip = allNodes.find((n) => n.className === 'ag-ov-chip' && n.textContent === 'AGENTS.md (\u9879\u76ee)');
    assert.equal(projAgentsChip.attrs['data-ag-ov-agents-scope'], 'workspace');
    const mcpRow = allNodes.find((n) => n.className === 'ag-ov-svc-row');
    assert.equal(mcpRow.attrs['data-ag-ov-ctx'], '1');
    assert.equal(mcpRow.attrs['data-ag-ov-path'], 'C:/Users/a/.gemini/config/plugins/company-mcp/mcp_config.json');

    // CSS & context-menu-btw.js exclusion contracts
    assert.match(ovCss.CSS_TEXT, /#ag-prism-wb-ov-tip\{/);
    assert.match(ovCss.CSS_TEXT, /\.ag-ov-ctx-menu\{/);
    assert.match(ovCss.CSS_TEXT, /\[data-ag-cs-perf-mode="performance"\] \.ag-ov-ctx-menu.*backdrop-filter:none!important/);
    const zonesSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'context-menu', 'context-menu-zones.js'), 'utf8');
    assert.match(zonesSrc, /\.ag-ov-ctx-menu,\s*#ag-prism-wb-ov-tip,\s*\[data-ag-ov-ctx="1"\]/);

    // Windows native shell helper (SHOpenFolderAndSelectItems / ShellExecuteW via watcher exe + graceful fallback)
    const { revealPathOnWindows, openPathOnWindows, decodeBase64Utf8Path } = await import('../src/security/win-picker.mjs');
    const fakeExe = path.join(tmp, 'obsidian-prism-watcher.exe');
    fs.writeFileSync(fakeExe, 'MZ', 'utf8');
    const spawned = [];
    const mockSpawn = (cmd, args) => { spawned.push({ cmd, args }); return { on() {}, unref() {} }; };

    const r1 = revealPathOnWindows('F:/文档/Agy-Prism/AGENTS.md', { isDir: false, watcherExePath: fakeExe, spawn: mockSpawn });
    assert.equal(r1.method, 'native-shell');
    assert.equal(spawned[0].cmd, fakeExe);
    assert.equal(spawned[0].args[0], '--reveal-path-b64');
    assert.equal(decodeBase64Utf8Path(spawned[0].args[1]), 'F:\\文档\\Agy-Prism\\AGENTS.md');

    const r2 = openPathOnWindows('F:/文档/Agy-Prism/AGENTS.md', { watcherExePath: fakeExe, spawn: mockSpawn });
    assert.equal(r2.method, 'native-shell');
    assert.equal(spawned[1].args[0], '--open-path-b64');

    const r3 = revealPathOnWindows('F:/文档/Agy-Prism', { isDir: true, watcherExePath: null, spawn: mockSpawn });
    assert.equal(r3.method, 'shellexecute-fallback');
    assert.equal(spawned[2].cmd, 'rundll32.exe');
    assert.deepEqual(spawned[2].args, ['url.dll,FileProtocolHandler', 'F:\\文档\\Agy-Prism']);

    const r4 = revealPathOnWindows('F:/文档/Agy-Prism/AGENTS.md', { isDir: false, watcherExePath: null, spawn: mockSpawn });
    assert.equal(r4.method, 'explorer-fallback');
    assert.equal(spawned[3].cmd, 'explorer.exe');
    assert.deepEqual(spawned[3].args, ['/select,F:\\文档\\Agy-Prism\\AGENTS.md']);

    const fpCs = fs.readFileSync(path.join(ROOT, 'installer', 'watcher', 'FilePicker.cs'), 'utf8');
    assert.match(fpCs, /SHOpenFolderAndSelectItems/);
    assert.match(fpCs, /ShellExecuteW/);

    // P1 performance hardening regression locks (0 universal :is() in overview, dom-bus skipProse, rAF coalescing, rect hover cache, CDP wire dedup)
    const { classifySelectorSubject } = require('../src/compiler/css-flatten.cjs');
    assert.equal(/:is\(/.test(ovCss.CSS_TEXT), false, 'overview-css.js must keep 0 subject-position :is() rules');
    const ovClientSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-overview/overview-client.js'), 'utf8');
    assert.match(ovClientSrc, /skipProse:\s*true/);
    const setUiSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-settings-ui/settings-ui.js'), 'utf8');
    assert.match(setUiSrc, /settingsBusUnsub\s*=\s*bus\.subscribe/);
    assert.match(setUiSrc, /skipProse:\s*true/);
    const stClientSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-stream/stream-client.js'), 'utf8');
    assert.match(stClientSrc, /if \(state\.bar\.textContent !== nextLabel\)/);
    assert.match(stClientSrc, /if \(hasAnyTurnFolds\) clearTurnFolds\(doc\)/);
    assert.match(stClientSrc, /wheelCheckRaf/);
    assert.match(stClientSrc, /dragRaf/);
    const omniSrc = fs.readFileSync(path.join(ROOT, 'vendor/omni-viewer/omni-client.js'), 'utf8');
    assert.match(omniSrc, /buildHoverRectsForElement/);
    const adapterSrc = fs.readFileSync(path.join(ROOT, 'vendor/sidebar-studio/live-host-adapter.mjs'), 'utf8');
    assert.match(adapterSrc, /pathMetaCache/);
    const rpcSrc = fs.readFileSync(path.join(ROOT, 'src/daemon/rpc-dispatcher.mjs'), 'utf8');
    assert.match(rpcSrc, /__sameSnap/);
    assert.equal(typeof classifySelectorSubject, 'function');
  } finally {
    clearOverviewSnapshotCache();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Ch35 wbChat: standalone Chat mode removes Beta pill, opens outside-of-project on New Chat, filters Code list, and lives under Workbench settings tab', () => {
  const chatSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-chat/chat-client.js'), 'utf8');
  const setUiSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-settings-ui/settings-ui.js'), 'utf8');

  assert.equal(/\binnerHTML\b/.test(chatSrc), false, 'wb-chat must not use innerHTML');
  assert.equal(/:has\(/.test(chatSrc), false, 'wb-chat must not use :has()');
  assert.match(setUiSrc, /\['wbChatMode'/, 'Workbench settings tab must expose wbChatMode toggle');
  assert.equal(/sparkRoot/.test(setUiSrc), false, 'Workbench settings tab must remove legacy sparkRoot directory config');
  assert.equal(/knowledgeRoot/.test(setUiSrc), false, 'Workbench settings tab must remove legacy knowledgeRoot directory config');

  const { doc } = createSettingsMiniDom();
  doc.createElementNS = (_ns, tag) => doc.createElement(tag);
  doc.createTextNode = (s) => { const n = doc.createElement('span'); n.textContent = String(s ?? ''); return n; };
  doc.addEventListener = () => {};
  doc.removeEventListener = () => {};
  const origCreate = doc.createElement.bind(doc);
  doc.createElement = (tag) => {
    const el = origCreate(tag);
    el.insertBefore = (node, ref) => {
      if (node.parentElement) {
        const prevIdx = node.parentElement.children.indexOf(node);
        if (prevIdx >= 0) node.parentElement.children.splice(prevIdx, 1);
      }
      node.parentElement = el;
      node.parentNode = el;
      const idx = ref ? el.children.indexOf(ref) : -1;
      if (idx >= 0) el.children.splice(idx, 0, node);
      else el.children.push(node);
      return node;
    };
    Object.defineProperty(el, 'nextSibling', {
      get() {
        if (!el.parentElement) return null;
        const i = el.parentElement.children.indexOf(el);
        return i >= 0 ? el.parentElement.children[i + 1] || null : null;
      },
    });
    const origQsa = el.querySelectorAll.bind(el);
    el.querySelectorAll = (sel) => {
      const m = typeof sel === 'string' ? sel.match(/^a\[href\*="([^"]+)"\]$/) : null;
      if (m) {
        return origQsa('a').filter((a) => String(a.getAttribute('href') || '').includes(m[1]));
      }
      return origQsa(sel);
    };
    el.replaceChildren = (...nodes) => {
      el.children.length = 0;
      for (const n of nodes) el.appendChild(n);
    };
    el.contains = (target) => {
      let cur = target;
      while (cur) {
        if (cur === el) return true;
        cur = cur.parentElement;
      }
      return false;
    };
    return el;
  };
  doc.documentElement.setAttribute('data-ag-cs-lang', 'zh-CN');
  const rootEl = doc.createElement('div');
  rootEl.id = 'root';
  doc.body.appendChild(rootEl);

  const nav = doc.createElement('div');
  nav.setAttribute('role', 'navigation');
  nav.setAttribute('aria-label', 'Sidebar');
  const topHeader = doc.createElement('div');
  const nativeList = doc.createElement('div');
  nativeList.setAttribute('data-testid', 'conversation-list-sidebar');
  const codeRow = doc.createElement('div');
  codeRow.setAttribute('data-testid', 'conversation-row-sidebar');
  codeRow.setAttribute('data-cascade-id', 'code-1');
  const chatRow = doc.createElement('div');
  chatRow.setAttribute('data-testid', 'conversation-row-sidebar');
  chatRow.setAttribute('data-cascade-id', 'chat-1');
  const oopGroup = doc.createElement('div');
  const oopHeader = doc.createElement('div');
  oopHeader.setAttribute('data-testid', 'project-header-container');
  const oopLink = doc.createElement('a');
  oopLink.setAttribute('href', '/?project=outside-of-project');
  oopHeader.appendChild(oopLink);
  oopGroup.appendChild(oopHeader);
  nativeList.appendChild(codeRow);
  nativeList.appendChild(chatRow);
  nativeList.appendChild(oopGroup);

  const sep = doc.createElement('div');
  const footer = doc.createElement('div');
  footer.id = 'ag-prism-wb-sidebar-footer';
  nav.appendChild(topHeader);
  nav.appendChild(nativeList);
  nav.appendChild(sep);
  nav.appendChild(footer);
  doc.body.appendChild(nav);

  const navCalls = [];
  const fakeStore = {
    getState: () => ({
      trajectorySummaries: {
        summaries: {
          'code-1': {
            summary: 'Repo Bug Fix',
            trajectoryMetadata: { projectId: 'proj-abc', workspaces: [{ workspaceFolderAbsoluteUri: 'file:///e:/repo' }] },
            lastModifiedTime: { seconds: 1796280000 },
          },
          'chat-1': {
            summary: 'Standalone Question',
            trajectoryMetadata: { projectId: 'outside-of-project', workspaces: [] },
            lastModifiedTime: { seconds: 1796284000 },
          },
          'chat-arch': {
            summary: 'Archived Standalone',
            archived: true,
            trajectoryMetadata: { projectId: 'outside-of-project', workspaces: [] },
            lastModifiedTime: { seconds: 1796270000 },
          },
          'chat-sub': {
            summary: 'Subagent',
            trajectoryMetadata: { projectId: 'outside-of-project', parentConversationId: 'chat-1' },
          },
        },
      },
      conversation: { localLastViewedTimes: {} },
    }),
    subscribe: () => () => {},
  };
  const fakeRouter = {
    state: { location: { pathname: '/c/code-1', search: { project: 'proj-abc' } } },
    navigate: (opts) => { navCalls.push(opts); },
    subscribe: () => () => {},
  };
  rootEl.__reactFiber$test = {
    tag: 10,
    memoizedProps: { value: { store: fakeStore } },
    sibling: { tag: 10, memoizedProps: { value: fakeRouter } },
  };

  const sandbox = {
    document: doc,
    window: null,
    globalThis: null,
    location: { pathname: '/c/code-1', search: '?project=proj-abc' },
    navigator: { language: 'zh-CN' },
    localStorage: { getItem: () => null, setItem: () => {} },
    setTimeout,
    clearTimeout,
    URLSearchParams,
    console,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(chatSrc, sandbox);

  const api = sandbox.__agPrismWbChat;
  assert.ok(api, 'wbChat client must mount on __agPrismWbChat');
  assert.equal(api.getSessionOwnerMode('chat-1'), 'chat');
  assert.equal(api.getSessionOwnerMode('code-1'), 'code');

  // Top mode dock: Work | Chat with NO Beta pill
  const dock = nav.querySelector('[data-testid="prism-wb-chat-mode-dock"]');
  assert.ok(dock, 'Work/Chat mode dock must mount');
  const singleDevBar = dock.querySelector('[data-testid="prism-wb-device-bar"]');
  assert.equal(singleDevBar?.hidden, true, 'Single-device workspace must hide top device bar');
  assert.equal(dock.querySelector('[data-testid="prism-wb-device-select"]'), null, 'Single-device workspace must not render top device switcher');
  sandbox.__agPrismWbChat.setSelectedDevices(['rc~stale-offline-ghost']);
  assert.equal(singleDevBar?.hidden, true, 'Stale offline remote ID must not synthesize a fake 2nd machine or reveal top device bar on single-device PC');
  assert.deepEqual(JSON.parse(JSON.stringify(sandbox.__agPrismWbChat.getSelectedDevices())), ['local']);
  const workTabBtn = dock.querySelector('button[data-mode-btn="code"]');
  const chatTabBtn = dock.querySelector('button[data-mode-btn="chat"]');
  assert.ok(workTabBtn && chatTabBtn, 'Work & Chat tab buttons must exist');
  assert.equal((workTabBtn.textContent || '').trim(), 'Work', 'Left tab label must be Work');
  assert.equal(/beta/i.test(chatTabBtn.textContent || ''), false, 'Chat tab button must not show Beta badge');
  assert.match(chatSrc, /mkBtn\('code',\s*'briefcase',\s*'Work'\)/, 'Work tab button must use briefcase icon');
  assert.match(chatSrc, /\.ag-wb-chat-row-wrap\[data-active="1"\]\{border-radius:8px;background-color:var\(--ag-wc-active\)/, 'Active Chat row must use unified calm borderless pill');
  assert.match(chatSrc, /\.ag-wb-chat-sec-head\{/, 'Chat list must render unified muted section headers');
  assert.match(chatSrc, /\.ag-wb-chat-row-right/, 'Running/unread status must align on the right side matching Work sidebar');
  assert.match(chatSrc, /\.ag-wb-chat-dot4/, 'Running indicator must use 2x2 dot4 wave matching Work sidebar');

  // Code mode hides standalone rows & outside-of-project group, keeps Code row visible
  assert.equal(chatRow.classList.contains('ag-wb-chat-row-hidden'), true, 'Code mode must hide standalone chat row');
  assert.equal(codeRow.classList.contains('ag-wb-chat-row-hidden'), false, 'Code mode must keep Code row visible');
  assert.equal(oopGroup.classList.contains('ag-wb-chat-group-hidden'), true, 'Code mode must hide outside-of-project group');

  // Switch to Chat mode -> shows New Chat + standalone chats only (no Pure/Spark)
  chatTabBtn.click();
  const pane = nav.querySelector('[data-testid="prism-wb-chat-pane"]');
  assert.equal(pane.getAttribute('data-active'), '1');
  assert.equal(nativeList.classList.contains('ag-wb-chat-native-hidden'), true);
  assert.equal(/pure|spark/i.test(pane.textContent || ''), false, 'Chat pane must not contain Pure/Spark');
  const chatRows = pane.querySelectorAll('.ag-wb-chat-row-wrap');
  assert.equal(chatRows.length, 2, 'Chat list should include active standalone chat + archived standalone chat (no subagent or code row)');

  // Filter & Sort popover on Chat header (matching Work sidebar sliders menu)
  const filterBtn = pane.querySelector('[data-testid="prism-wb-chat-filter-btn"]');
  assert.ok(filterBtn, 'Chat section header must expose filter/sort sliders button');
  filterBtn.click();
  const filterMenu = doc.body.querySelector('[data-testid="prism-wb-chat-filter-menu"]');
  assert.ok(filterMenu, 'Clicking filter button must open Chat filter popover');
  const onlyArchBtn = filterMenu.querySelector('[data-testid="prism-wb-chat-only-archived"]');
  assert.ok(onlyArchBtn, 'Filter popover must include Archived-only switch');
  onlyArchBtn.click();
  const archOnlyRows = pane.querySelectorAll('.ag-wb-chat-row-wrap');
  assert.equal(archOnlyRows.length, 1, 'Archived-only filter must show only archived standalone chats');
  assert.equal(archOnlyRows[0].getAttribute('data-cascade-id'), 'chat-arch');
  const resetFilterBtn = filterMenu.querySelector('[data-testid="prism-wb-chat-reset-filter"]');
  assert.ok(resetFilterBtn, 'Active filter must expose Reset button');
  resetFilterBtn.click();
  assert.equal(pane.querySelectorAll('.ag-wb-chat-row-wrap').length, 2, 'Resetting filters must restore default Chat list');

  // Click "+ 新建对话" -> navigates to native outside-of-project standalone composer
  const newBtn = pane.querySelector('[data-testid="prism-wb-chat-new-btn"]');
  assert.ok(newBtn, 'New Chat button must exist');
  newBtn.click();
  assert.equal(navCalls.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(navCalls[0])), { to: '/', search: { project: 'outside-of-project' } });

  // Clean teardown restores native visibility completely
  api.destroy();
  assert.equal(chatRow.classList.contains('ag-wb-chat-row-hidden'), false);
  assert.equal(oopGroup.classList.contains('ag-wb-chat-group-hidden'), false);
  assert.equal(nativeList.classList.contains('ag-wb-chat-native-hidden'), false);
  assert.equal(nav.querySelector('[data-testid="prism-wb-chat-mode-dock"]'), null);
});

test('Ch33 wbProjects: filters virtual/sidecar projects, enters sidebar project folder on card click, exposes Folder & AGENTS.md actions, and delegates Add Project to native button', () => {
  const wsSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-workspace/workbench-client.js'), 'utf8');
  assert.match(wsSrc, /VIRTUAL_PROJECT_IDS/, 'must filter virtual project IDs');
  assert.match(wsSrc, /Array\.isArray\(rp\.folderUris\)/, 'must read native folderUris');
  assert.match(wsSrc, /isRealWorkspaceProject/, 'must drop projects without real local folder');
  assert.match(wsSrc, /enterProjectInSidebar/, 'card click must enter sidebar project folder');
  assert.match(wsSrc, /data-pd-action', 'open-dir'/, 'card must expose direct Folder button');
  assert.match(wsSrc, /data-pd-action', 'edit-agents'/, 'card must expose direct AGENTS.md create/edit button');
  assert.match(wsSrc, /\[data-testid="sidebar-add-project-button"\]/, '+ Add Project must delegate to native sidebar Add Project button');
  assert.match(wsSrc, /anchorRow\.parentElement !== navParent/, 'Projects nav button must climb out of nested row wrappers around Plugins/Customizations');
});

test('Ch30 wbStream: aligns all stream cards flush on a single column rail and isolates Slash/Fastpick popups to UI sans across Craft/Cyber themes', () => {
  const css = streamCss.STREAM_CSS;
  assert.match(css, /\[data-testid="changed-files-card"\]:not\(#_\)\{width:100%!important;min-width:0!important;max-width:100%!important;margin-inline:0!important;/, 'changed-files-card must share full-column 0-margin rail with step-plan and TG');
  assert.match(css, /\[data-testid="autoscroll-viewport"\] \[data-testid="tool-group-collapsible"\]\[aria-expanded="true"\] \+ div:not\(#_\),html\[data-ag-cs-style\] \[data-testid="tool-group-collapsible"\]\[aria-expanded="true"\] \+ div:not\(#_\)\{width:100%!important;max-width:100%!important;box-sizing:border-box!important;padding:8px 14px!important;margin:4px 0 8px 0!important;\}/, 'expanded tool-group card must stay 100% width with 0 horizontal margin and symmetrical 14px padding');
  assert.match(css, /\.bleed-contain > \.overflow-y-auto:not\(#_\)\{margin-inline:0!important;padding-inline:0!important;\}/, 'bleed-contain must zero out stray 2px left padding');
  assert.match(css, /\[data-testid="autoscroll-viewport"\] \[data-testid="thinking-collapsible-trigger"\]\[aria-expanded="true"\] \+ div:not\(#_\).*margin-left:8px!important;margin-right:0!important;padding-left:10px!important;/, 'expanded thinking rail must outrank bleed-contain zeroing so 1px rail centers at L+8.5px directly under 13px spark (pl 2px)');
  assert.match(css, /--ag-ui-sans:/, 'must define dedicated --ag-ui-sans token immune to conversation-view custom mono overrides');
  assert.match(css, /\[data-mention-menu\] \[role="option"\] > div > span:not\(#_\)\{font-family:var\(--ag-ui-sans\)!important;/, 'Slash menu spans must enforce UI sans-serif');
  assert.match(css, /\[data-mention-menu\] \[data-testid="menu-section-header"\]:not\(#_\)\{[^}]*background:transparent!important;[^}]*pointer-events:none!important;/, 'Mention menu section headers (Recently opened / Files) must never get option pill background or hover');
  assert.match(css, /\[data-mention-menu\] \[role="option"\]\[aria-selected="true"\] > div:not\(\[data-testid="menu-section-header"\]\)/, 'Active/hover mention option pill must exclude [data-testid="menu-section-header"]');
  assert.match(css, /data-ag-wb-style="cyber"\]:not\(\[data-ag-cs-theme="light"\]\) \[data-mention-menu\]:not\(#_\)/, 'Slash/Fastpick must adapt to Cyber Dark palette');
  assert.match(css, /data-ag-wb-style="cyber"\]\[data-ag-cs-theme="light"\] \[data-mention-menu\]:not\(#_\)/, 'Slash/Fastpick must adapt to Cyber Light palette');
  assert.match(css, /--ag-sb-label-x:calc\(var\(--ag-sb-pad-x\) \+ var\(--ag-sb-ico-w\) \+ var\(--ag-sb-ico-gap\)\)/, 'Sidebar text alignment must be computed from CSS custom properties');
  assert.match(css, /max\(var\(--ag-sb-pad-x\),calc\(var\(--ag-sb-label-x\) - var\(--ag-sb-row-indent\)\)\)/, 'Sidebar conversation row padding-left must subtract nested wrapper indent via calc()');
});

test('Ch32 wbOverview: Context card renders modern 2-column telemetry tiles, Usage-synced amber /compact pill & warn palette, and upgrades native [title] tooltips', () => {
  const ovClientSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-overview/overview-client.js'), 'utf8');
  const ovCssMod = require('../vendor/wb-overview/overview-css.js');
  assert.match(ovClientSrc, /ag-ov-stat-grid/, 'Context card must render 2-column recessed telemetry tile grid');
  assert.match(ovClientSrc, /ag-ov-cmd-pill/, 'Context card must render icon-free /compact command pill');
  assert.match(ovClientSrc, /ag-ov-cmd-slash',\s*'\/compact'/, 'Command pill must display /compact command token');
  assert.equal(/makeRowIconSvg\(doc,\s*'compact'/.test(ovClientSrc), false, 'Clunky compact SVG icon must be removed');
  assert.match(ovCssMod.CSS_TEXT, /\.ag-ov-cmd-pill\{[^}]*rgba\(245,158,11,\.12\)/, 'Command pill must match Usage popup amber capsule');
  assert.match(ovCssMod.CSS_TEXT, /\.ag-ov-ctx-card\[data-ctx-lvl="warn"\] \.ag-ov-seg-cache\{background:linear-gradient\(90deg,#C75714,#F59E0B\)!important;\}/, 'High-usage Context card must sync amber-gold bar with Usage popup');
  assert.match(ovClientSrc, /upgradeNativePanelTooltips/, 'Overview panel must upgrade native [title] attributes (e.g. artifact-row) to themed #ag-prism-wb-ov-tip');
  assert.match(ovClientSrc, /syncNativeSubagentSection/, 'Overview panel must hide duplicate native Subagents section while keeping upper Subagents card synced to Customize Sections toggle');
  assert.match(ovCssMod.CSS_TEXT, /\[data-ag-ov-native-subagents-hidden="1"\]:not\(#_\)\{display:none!important;\}/, 'CSS must hide duplicate native Subagents section when enhanced Overview is active');
  assert.match(ovClientSrc, /prism-ov-subagents-card/, 'Upper Subagents card must carry stable data-testid and delegate clicks to native subagent-node');
  assert.match(ovClientSrc, /prism-ov-agents-list/, 'Workspace card must render dual-row AGENTS.md list with independent Project and Global edit actions');
  assert.match(ovClientSrc, /prism-ov-agents-edit-\$\{entry\.scopeKind\}/, 'Each AGENTS.md row must expose independent edit/create button for project and global scopes');
  assert.match(ovClientSrc, /function normalizeMcpStatus\(/, 'Overview must normalize numeric/enum MCP states and infer connected when toolCount > 0');
  assert.match(ovClientSrc, /schedulePendingMcpRetry/, 'Overview must perform bounded short retry when newly added MCPs are still cfg/wait');
  assert.match(ovCssMod.CSS_TEXT, /\.ag-ov-sublist\{/, 'overview-css must style recessed dual-row AGENTS.md file list');
  assert.equal(ovCssMod.CSS_TEXT.includes(':is('), false, 'overview-css must remain free of unexpanded :is()');
});

test('Ch30 + Ch35: restores native menuitemcheckbox switches, unifies Work/Chat filter menus, keeps mascots alive in Chat via data-ag-wb-mode, flattens nested file hover & shows file path tooltip', () => {
  const css = streamCss.STREAM_CSS;
  const chatSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-chat/chat-client.js'), 'utf8');
  const streamClientSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-stream/stream-client.js'), 'utf8');
  assert.match(css, /\.agy-overlay-item\[role="menuitemcheckbox"\] > span\.rounded-full:not\(#_\)\{box-sizing:border-box!important;width:30px!important;/, 'stream-css must restore 30x18 native switch track');
  assert.match(css, /\.agy-overlay-item\[role="menuitemcheckbox"\] > span\.rounded-full > span\.rounded-full:not\(#_\)\{box-sizing:border-box!important;width:12px!important;/, 'stream-css must restore 12x12 white switch thumb');
  assert.match(chatSrc, /function hasActiveFilter\(\)\s*\{\s*return sortBy !== 'updated' \|\| onlyArchived \|\| onlyPinned;\s*\}/, 'Chat filter badge must not light up merely because showArchivedSection is false');
  assert.match(chatSrc, /prism-wb-work-show-archived/, 'Work customize-sidebar-menu must inject Show Archived switch');
  assert.match(chatSrc, /readWorkArchivedByProject/, 'Work mode must group archived conversations by project');
  assert.match(chatSrc, /ag-prism-wb-work-archived/, 'Work mode must append collapsible project-grouped archived section');
  assert.match(chatSrc, /ensureNativeListObserver/, 'Work mode must observe conversation-list-sidebar in microtask to prevent Projects/rows flash');
  assert.match(chatSrc, /setAttrIfDiff\(doc\.documentElement,\s*'data-ag-wb-mode',\s*activeMode\)/, 'wbChat must diff-stamp data-ag-wb-mode instead of legacy data-ag-prism-mode so mascots never enter chatSleep or trigger idle root recalc');
  assert.match(chatSrc, /\.ag-wb-chat-filter-row\[role="menuitemcheckbox"\]\{color:var\(--muted-foreground,#8E8D88\)\}/, 'Chat filter switches must match Work menu muted-foreground color when unchecked');
  assert.ok(chatSrc.indexOf('prism-wb-chat-show-archived') < chatSrc.indexOf('prism-wb-chat-only-pinned'), 'Chat filter menu must place Show Archived immediately after Only Archived matching Work menu');
  assert.match(css, /\[data-testid="model-selector-panel"\] \.ces-ag-effort-row:not\(#_\).*box-shadow:none!important;border:0!important;/, 'Effort slider row inside model-selector-panel must strip duplicate nested border/box-shadow');
  assert.match(css, /\.ag-cs-model-glyph ~ \[data-testid="model-selector-icon"\]:not\(#_\),.*span\[data-icon=""\]\[aria-hidden="true"\]:not\(#_\)\{display:none!important;\}/, 'Antigravity >=2.38 duplicate model-selector-icon and Orchestrator spacer must hide when .ag-cs-model-glyph is mounted');
  assert.match(css, /\.ag-pp-mk-z:not\(#_\),.*font-size:9\.5px!important;font-weight:700!important;line-height:1!important;/, 'mini-keycap atomic number and symbol must share identical 700 9.5px geometric cap-height');
  assert.match(css, /\.inline-pill:hover:not\(#_\)[^{]*\{background:transparent!important;/, 'Nested .inline-pill inside interactive tool row must flatten duplicate inner hover');
  assert.match(streamClientSrc, /decodeFileUriToPath/, 'wbStream must decode file:/// data-uri and show themed #ag-prism-wb-file-tip on hover');
  const studioBuilderSrc = fs.readFileSync(path.join(ROOT, 'src/channels/builders-studio.cjs'), 'utf8');
  assert.equal(studioBuilderSrc.includes('font-size:7.5px'), false, 'periodic stub must not shrink .ag-pp-mk-z to 7.5px');
});

test('P0/P1 Performance Guards: zero idle 19Hz chat mutation loop, zero universal-bucket workbench CSS, read-before-write reflow guards, and skipProse across all sidebar/workspace bus subscribers', () => {
  const chatSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-chat/chat-client.js'), 'utf8');
  const streamClientSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-stream/stream-client.js'), 'utf8');
  const ovClientSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-overview/overview-client.js'), 'utf8');
  const footerSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-sidebar-footer/footer-client.js'), 'utf8');
  const wsSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-workspace/workbench-client.js'), 'utf8');
  const ovCssMod = require('../vendor/wb-overview/overview-css.js');
  const uiSrc = fs.readFileSync(path.join(ROOT, 'ui-runtime.js'), 'utf8');

  assert.match(chatSrc, /function setAttrIfDiff/, 'chat-client must guard attribute writes to prevent idle MutationObserver self-feeding loop');
  assert.match(chatSrc, /const nextHiddenGroups = new Set\(\)/, 'applyCodeModeFilter must diff hidden groups instead of strip-then-readd thrash');
  assert.match(chatSrc, /priority:\s*'low',\s*throttleMs:\s*160,\s*skipProse:\s*true/, 'chat-client dom-bus subscription must use low priority + skipProse');
  assert.equal(ovCssMod.CSS_TEXT.includes('.ag-ov-card > *'), false, 'overview-css must not put .ag-ov-card > * in Blink universal bucket');
  assert.equal(streamCss.STREAM_CSS.includes(' > :first-child:not(#_)'), false, 'stream-css must use concrete span:first-child subject');
  assert.equal(streamCss.STREAM_CSS.includes(' > :nth-child(2):not(#_)'), false, 'stream-css must use concrete div:nth-child(2) subject');
  assert.match(uiSrc, /menu-option-description/, 'ui-runtime RTL detection must ignore left-ellipsis path truncation spans');
  assert.ok(
    streamClientSrc.indexOf('syncStreamingBottomLock(doc);') < streamClientSrc.indexOf('polishInlinePills(doc);'),
    'stream-client runPass must read scroll metrics before DOM writes'
  );
  assert.match(ovClientSrc, /const nextRect = el \? el\.getBoundingClientRect\(\) : null;/, 'overview-client bindPanelLens must read rect before removing data-ag-ov-lens');
  assert.match(ovClientSrc, /nativeCollapseMapCache/, 'overview-client must memoize native collapse localStorage map');
  assert.match(footerSrc, /getAttribute\('data-ag-sb-footer'\) !== 'on'/, 'footer-client must guard root data-ag-sb-footer attribute write');
  assert.match(footerSrc, /bus\.subscribe\(onMut,\s*\{\s*priority:\s*'low',\s*throttleMs:\s*350,\s*skipProse:\s*true\s*\}\)/, 'footer-client must set skipProse: true');
  assert.match(wsSrc, /bus\.subscribe\(onMut,\s*\{\s*priority:\s*'low',\s*throttleMs:\s*350,\s*skipProse:\s*true\s*\}\)/, 'workbench-client must set skipProse: true');
  assert.match(wsSrc, /ag-cs-inline-edit-ta no-focus-ring/, 'inline edit textarea must carry no-focus-ring to suppress host focus-visible blue border');
  assert.match(wsSrc, /textarea\.ag-cs-inline-edit-ta:focus-visible:not\(#_\).*outline:none !important;.*--tw-ring-shadow:0 0 #0000 !important;/, 'inline edit textarea must outrank host focus-visible ring rule');
});

test('Prism Dock integration: Craft/Cyber Shadow DOM skin and Workbench settings slots mount cleanly and dispose with 0 leaks', async () => {
  const craftTheme = require('../vendor/wb-stream/craft-theme-css.js');
  const wbSettingsUi = require('../vendor/wb-settings-ui/settings-ui.js');
  const dockUiKit = require('../vendor/prism-dock/dock-ui-kit.js');
  const { createSettingsMiniDom } = await import('./helpers/mini-dom.mjs');

  // 1) Craft & Cyber Shadow DOM skin injection + cleanup on [data-testid="ag-prism-dock-host"]
  const { doc } = createSettingsMiniDom();
  const host = doc.createElement('div');
  host.setAttribute('data-testid', 'ag-prism-dock-host');
  const sr = doc.createElement('div');
  host.shadowRoot = sr;
  doc.body.appendChild(host);

  craftTheme.syncDockStyle(doc, 'craft');
  assert.equal(host.getAttribute('data-wb-style'), 'craft');
  let styleEl = sr.querySelector(`#${craftTheme.DOCK_STYLE_ID}`);
  assert.ok(styleEl, 'Craft style tag must inject into Prism Dock shadowRoot');
  assert.ok(styleEl.textContent.includes('--dock-solid:#212120!important'), 'Craft dark warm-graphite token must apply');
  assert.ok(styleEl.textContent.includes('--dock-solid:#ECEAE4!important'), 'Craft light warm-stone token must apply');
  assert.equal(/[^\x00-\x7f]/.test(styleEl.textContent), false, 'Dock Craft CSS must remain pure ASCII');

  craftTheme.syncDockStyle(doc, 'cyber');
  assert.equal(host.getAttribute('data-wb-style'), 'cyber');
  styleEl = sr.querySelector(`#${craftTheme.DOCK_STYLE_ID}`);
  assert.ok(styleEl.textContent.includes('--prism-blade:linear-gradient(180deg,#93C5FD'), 'Cyber spectral blade token must apply');
  assert.equal(/[^\x00-\x7f]/.test(styleEl.textContent), false, 'Dock Cyber CSS must remain pure ASCII');
  assert.ok(craftTheme.CRAFT_LIGHT_CSS.includes('#ag-prism-periodic-picker-root:not(#_){--p2-float-bg:rgba(38,38,36,.985)!important;--p2-glass-bg:rgba(38,38,36,.96)!important;'), '2D periodic picker must adapt to Craft dark warm-graphite glass');
  assert.ok(craftTheme.CRAFT_LIGHT_CSS.includes('#ag-prism-periodic-picker-root:not(#_){--p2-float-bg:rgba(245,243,238,.985)!important;--p2-glass-bg:rgba(245,243,238,.965)!important;'), '2D periodic picker must adapt to Craft light warm-stone glass');

  streamCss.removeStyle(doc);
  assert.equal(host.getAttribute('data-wb-style'), null, 'removeStyle must clear data-wb-style');
  assert.equal(sr.querySelector(`#${craftTheme.DOCK_STYLE_ID}`), null, 'removeStyle must remove Dock style tag');

  // 2) Workbench settings slots register into __agPrismDockSlots and render native Dock UI Kit controls
  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  const prevBinding = globalThis.__agPrismWbCall;
  const patches = [];
  try {
    globalThis.document = doc;
    globalThis.window = globalThis;
    globalThis.__agPrismWbCall = (raw) => {
      const req = JSON.parse(raw);
      if (req.action === 'suite-get-config') {
        wbSettingsUi.receiveRpcResponse({ id: req.id, ok: true, config: { workbenchStyleMode: 'craft', wbChatMode: 'on', wbGridBg: 'on', cjkFontScale: '95', baseFontWeight: '450', wbChatWidth: 880 } });
      } else if (req.action === 'suite-patch-config') {
        patches.push(req.params.patch);
        wbSettingsUi.receiveRpcResponse({ id: req.id, ok: true, config: { workbenchStyleMode: 'craft', ...req.params.patch } });
      }
    };

    wbSettingsUi.registerDockSlots();
    const slots = globalThis.__agPrismDockSlots || [];
    const styleSlot = slots.find((s) => s?.id === 'wb-style-mode');
    const typoSlot = slots.find((s) => s?.id === 'wb-typo-ext');
    const wsSlot = slots.find((s) => s?.id === 'wb-workbench-suite');
    assert.ok(styleSlot && styleSlot.tab === 'appearance' && styleSlot.section === 'appearance-theme');
    assert.ok(typoSlot && typoSlot.tab === 'appearance' && typoSlot.section === 'appearance-typo');
    assert.ok(wsSlot && wsSlot.tab === 'workspace' && !wsSlot.section);

    const ctx = { doc, win: globalThis, lang: 'zh-CN', uiKit: dockUiKit, state: { lang: 'zh-CN', config: {} } };
    const cStyle = doc.createElement('div');
    styleSlot.render(cStyle, ctx);
    assert.ok(cStyle.querySelector('[data-prism-control="workbenchStyleMode"]'), 'Appearance theme slot must render Craft/Cyber switcher even before mount');
    const cyberBtn = cStyle.querySelector('[data-testid="prism-dock-workbenchStyleMode-cyber"]');
    assert.ok(cyberBtn, 'Cyber button must render');
    cyberBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    assert.ok(patches.some((p) => p.workbenchStyleMode === 'cyber'), 'Clicking Cyber in Prism Dock must persist workbenchStyleMode=cyber');

    const cTypo = doc.createElement('div');
    typoSlot.render(cTypo, ctx);
    assert.ok(cTypo.querySelector('[data-prism-control="cjkFontScale"]'), 'Appearance typo slot must render cjkFontScale');
    assert.ok(cTypo.querySelector('[data-prism-control="baseFontWeight"]'), 'Appearance typo slot must render baseFontWeight');
    assert.ok(cTypo.querySelector('[data-testid="prism-dock-overviewFontCustom-input"]'), 'Appearance typo slot must render overviewFontCustom');

    const cWs = doc.createElement('div');
    wsSlot.render(cWs, ctx);
    assert.ok(cWs.querySelector('[data-dock-section="wb-workbench-suite-card"]'), 'Workspace slot must render Workbench suite section card');
    assert.ok(cWs.querySelector('[data-testid="prism-dock-wbChatMode-switch"]'), 'Workspace slot must include wbChatMode toggle');
    assert.ok(cWs.querySelector('[data-testid="prism-dock-wbGridBg-switch"]'), 'Workspace slot must include wbGridBg toggle');
    assert.ok(cWs.querySelector('[data-testid="prism-dock-wbChatWidth-input"]'), 'Workspace slot must include wbChatWidth numeric input');

    wbSettingsUi.dispose(doc);
    const remaining = (globalThis.__agPrismDockSlots || []).filter((s) => wbSettingsUi.DOCK_SLOT_IDS.includes(s?.id));
    assert.equal(remaining.length, 0, 'dispose() must unregister all wb-* Prism Dock slots');
  } finally {
    globalThis.document = prevDoc;
    globalThis.window = prevWin;
    globalThis.__agPrismWbCall = prevBinding;
  }

  // 3) Wave 0b Ch9 settings-panel acts strictly as lightweight Prism Dock bridge (<8KB)
  const spSrc = fs.readFileSync(path.join(ROOT, 'settings-panel.js'), 'utf8');
  assert.ok(spSrc.includes('data-ag-prism-settings-bridge'), 'Ch9 settings-panel must render lightweight Prism Dock bridge card');
  assert.ok(Buffer.byteLength(spSrc, 'utf8') < 8192, 'Ch9 settings-panel bridge must stay under 8KB budget');
});

test('Markdown tables preserve horizontal scroll inside .md-table-scroll without clipping .md-table-frame', () => {
  assert.equal(
    /\.agy-md-table\.md-table-frame[^{]*\{[^}]*max-width:100%!important/.test(streamCss.STREAM_CSS),
    false,
    '.agy-md-table.md-table-frame must NOT be clamped to max-width:100% (that clips wide tables inside overflow-hidden)'
  );
  assert.ok(
    streamCss.STREAM_CSS.includes('.md-table-host > .md-table-scroll:not(#_){overflow-x:auto!important;overflow-y:hidden!important;}'),
    '.md-table-scroll must explicitly enable horizontal scrolling'
  );
  assert.ok(
    streamCss.STREAM_CSS.includes('.md-table-scroll > .agy-md-table.md-table-frame:not(#_){width:fit-content!important;min-width:100%!important;max-width:none!important;'),
    '.md-table-frame inside .md-table-scroll must grow via fit-content so parent scroll container exposes horizontal scrollbar'
  );
  assert.ok(
    streamCss.STREAM_CSS.includes('table.md-table-el:not(#_){margin:0!important;font-size:13px!important;}'),
    'table.md-table-el must not receive vertical margin gaps inside framed wrapper'
  );
});

test('Overview avoidance settles cleanly across maximize/restore transitions, gutter animation, and mainBody remount', () => {
  const clientSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'wb-stream', 'stream-client.js'), 'utf8');
  const makeStyle = () => {
    const map = new Map();
    return {
      setProperty(k, v) { map.set(k, String(v)); },
      getPropertyValue(k) { return map.get(k) || ''; },
      removeProperty(k) { map.delete(k); },
    };
  };
  const makeNode = (tag, attrs = {}) => {
    const a = new Map(Object.entries(attrs));
    const el = {
      nodeType: 1,
      tagName: tag.toUpperCase(),
      isConnected: true,
      style: makeStyle(),
      children: [],
      parentElement: null,
      clientWidth: 0,
      offsetWidth: 0,
      _rect: { left: 0, right: 0, width: 0, top: 0, bottom: 0, height: 0 },
      getBoundingClientRect() { return this._rect; },
      getAttribute(k) { return a.has(k) ? a.get(k) : null; },
      setAttribute(k, v) { a.set(k, String(v)); },
      hasAttribute(k) { return a.has(k); },
      removeAttribute(k) { a.delete(k); },
      appendChild(c) { c.parentElement = this; this.children.push(c); return c; },
      remove() { this.isConnected = false; },
      addEventListener() {},
      removeEventListener() {},
      closest(sel) {
        if (sel.includes('overview-panel-host-gutter')) return this._gutter || null;
        return null;
      },
      querySelector(sel) {
        if (sel.includes('--max-conversation-width')) return this._msgCol || null;
        return null;
      },
      querySelectorAll() { return []; },
    };
    return el;
  };

  let curMainBody = makeNode('div', { 'data-main-content-body': '1' });
  curMainBody.clientWidth = 1597; curMainBody.offsetWidth = 1597;
  curMainBody._rect = { left: 323, right: 1920, width: 1597 };
  const msgParent = makeNode('div');
  const msgCol = makeNode('div', { style: '--max-conversation-width: 768px' });
  msgParent.appendChild(msgCol);
  curMainBody._msgCol = msgCol;

  const ovGutter = makeNode('div', { 'data-testid': 'overview-panel-host-gutter' });
  ovGutter._rect = { left: 1920, right: 1920, width: 0 };
  const ovPanel = makeNode('div', { 'data-testid': 'overview-panel' });
  ovPanel.offsetWidth = 376;
  ovPanel._rect = { left: 1532, right: 1908, width: 376 };
  ovPanel._gutter = ovGutter;
  const togBtn = makeNode('button', { 'data-testid': 'toggle-overview-panel', 'aria-pressed': 'true' });

  const html = makeNode('html');
  const body = makeNode('body');
  const winListeners = new Map();
  const timers = new Map();
  const rafs = new Map();
  let tSeq = 1, rSeq = 1;
  let roCb = null;
  const roObserved = new Set();

  const doc = {
    hidden: false,
    documentElement: html,
    body,
    createElement: (t) => makeNode(t),
    addEventListener() {},
    removeEventListener() {},
    querySelector(sel) {
      if (sel.includes('data-main-content-body')) return curMainBody;
      if (sel.includes('overview-panel-host-gutter')) return ovGutter;
      if (sel.includes('overview-panel')) return ovPanel;
      if (sel.includes('toggle-overview-panel')) return togBtn;
      if (sel.includes('--max-conversation-width')) return msgCol;
      return null;
    },
    querySelectorAll() { return []; },
  };

  const sandbox = {
    window: null,
    document: doc,
    location: { pathname: '/c/test' },
    getComputedStyle: (el) => (el === msgParent ? { paddingRight: '16px' } : { display: 'flex', visibility: 'visible', opacity: '1', paddingRight: '0px' }),
    addEventListener: (t, fn) => { if (!winListeners.has(t)) winListeners.set(t, new Set()); winListeners.get(t).add(fn); },
    removeEventListener: (t, fn) => winListeners.get(t)?.delete(fn),
    requestAnimationFrame: (fn) => { const id = rSeq++; rafs.set(id, fn); return id; },
    cancelAnimationFrame: (id) => rafs.delete(id),
    setTimeout: (fn, ms) => { const id = tSeq++; timers.set(id, { fn, ms }); return id; },
    clearTimeout: (id) => timers.delete(id),
    ResizeObserver: class {
      constructor(cb) { roCb = cb; }
      observe(el) { roObserved.add(el); }
      unobserve(el) { roObserved.delete(el); }
      disconnect() { roObserved.clear(); }
    },
    Date, Math, Number, String, Boolean, Array, Object, Set, Map, WeakSet, WeakMap, RegExp, JSON, parseFloat, console,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(clientSrc, sandbox);

  // Initial sync while gutter is collapsed (0px width): inset must be 0px
  sandbox.__agPrismWbStream.sync({ wbStream: 'on', wbChatFreeResize: 'on' });
  assert.equal(curMainBody.style.getPropertyValue('--ag-ov-inset'), '0px');
  assert.equal(roObserved.has(ovGutter), true, 'ResizeObserver must observe overview-panel-host-gutter');
  assert.equal(roObserved.has(msgParent), true, 'ResizeObserver must observe message column parent');

  // Simulate maximize/restore where resize fires first while gutter is still animating, then settles at 376px
  for (const fn of winListeners.get('resize') || []) fn();
  for (const [id, fn] of [...rafs]) { rafs.delete(id); fn(); }
  assert.equal(curMainBody.style.getPropertyValue('--ag-ov-inset'), '0px');

  // Gutter finishes transition to 376px before trailing 320ms settle fires
  ovGutter._rect = { left: 1532, right: 1908, width: 376 };
  for (const [id, t] of [...timers]) {
    if (t.ms === 320) { timers.delete(id); t.fn(); }
  }
  assert.equal(curMainBody.style.getPropertyValue('--ag-ov-inset'), '390px', 'Trailing settle must catch final post-animation geometry');
  assert.equal(curMainBody.style.getPropertyValue('--ag-ov-extra-inset'), '374px');

  // Simulate React remounting [data-main-content-body] with identical geometry (same 390px inset)
  curMainBody.isConnected = false;
  const nextMainBody = makeNode('div', { 'data-main-content-body': '1' });
  nextMainBody.clientWidth = 1597; nextMainBody.offsetWidth = 1597;
  nextMainBody._rect = { left: 323, right: 1920, width: 1597 };
  nextMainBody._msgCol = msgCol;
  curMainBody = nextMainBody;
  if (roCb) roCb([]);
  for (const [id, fn] of [...rafs]) { rafs.delete(id); fn(); }
  assert.equal(nextMainBody.style.getPropertyValue('--ag-ov-inset'), '390px', 'Remounted mainBody must receive --ag-ov-inset even when inset value did not change');
  assert.equal(nextMainBody.style.getPropertyValue('--ag-ov-extra-inset'), '374px');

  // Simulate React style reconciliation wiping inline CSS vars on same mainBody node
  nextMainBody.style.setProperty('--ag-ov-inset', '0px');
  nextMainBody.style.setProperty('--ag-ov-extra-inset', '0px');
  for (const fn of winListeners.get('resize') || []) fn();
  for (const [id, fn] of [...rafs]) { rafs.delete(id); fn(); }
  assert.equal(nextMainBody.style.getPropertyValue('--ag-ov-inset'), '390px', 'Resize settle must heal wiped inline --ag-ov-inset even when cached inset matches');
  assert.equal(nextMainBody.style.getPropertyValue('--ag-ov-extra-inset'), '374px');

  sandbox.__agPrismWbStream.destroy();
  assert.equal(roObserved.size, 0, 'destroy() must disconnect all ResizeObservers');
});

test('Antigravity v2.39 quota RPC discovers split cloudCodeService(boolean), fallback groups Orchestrator Neon into Gemini, and footer picks primary Gemini + Claude/GPT', async () => {
  const { buildRendererRpcExpression } = await import('../vendor/pulse-dashboard/sidecars/panel/renderer-rpc-adapter.mjs');
  const { fallbackQuotaFromUserStatus } = await import('../vendor/pulse-dashboard/sidecars/panel/store.mjs');

  // 1) v2.39 split cloudCodeService: passive GetUserStatus invokes cloudCodeService.retrieveUserQuotaSummary(false) while direct RetrieveUserQuotaSummary stays blocked (Risk #0)
  assert.throws(() => buildRendererRpcExpression('RetrieveUserQuotaSummary', { forceRefresh: false }), /Unsupported renderer RPC method: RetrieveUserQuotaSummary/);
  const quotaCalls = [];
  const cloudCodeService = {
    async retrieveUserQuotaSummary(arg) {
      quotaCalls.push(arg);
      if (typeof arg !== 'boolean') throw new Error('cannot encode field force_refresh to JSON: expected boolean, got object');
      return {
        response: {
          groups: [
            {
              displayName: 'Gemini Models',
              buckets: [
                { bucketId: 'gemini-weekly', window: 'weekly', remaining: { case: 'remainingFraction', value: 0.85 }, disabled: false },
                { bucketId: 'gemini-5h', window: '5h', remaining: { case: 'remainingFraction', value: 0.90 }, disabled: false },
              ],
            },
            {
              displayName: 'Claude and GPT models',
              buckets: [
                { bucketId: '3p-weekly', window: 'weekly', remaining: { case: 'remainingFraction', value: 0 }, disabled: false },
                { bucketId: '3p-5h', window: '5h', remaining: { case: 'remainingFraction', value: 0.82 }, disabled: true },
              ],
            },
          ],
        },
      };
    },
  };
  const lsV239 = {
    getUserStatus: async () => ({ userStatus: { email: 'dev@example.com' } }),
    getCascadeTrajectory: async () => ({}),
  };
  const reduxStoreV239 = {
    getState: () => ({ modelQuotaApi: { queries: {} }, trajectorySummaries: { summaries: {} } }),
  };
  const anchorEl = {};
  const fiberAnchor = {
    memoizedProps: { store: reduxStoreV239, core: { cloudCodeService } },
    dependencies: null,
    child: null,
    sibling: null,
    return: null,
  };
  anchorEl.__reactFiber$v239 = fiberAnchor;
  const fiberLs = { memoizedProps: { value: lsV239 }, child: fiberAnchor, sibling: null, return: null };
  fiberAnchor.return = fiberLs;
  const fiberRoot = { memoizedProps: {}, child: fiberLs, sibling: null, return: null };
  fiberLs.return = fiberRoot;
  const rootEl = { __reactContainer$v239: fiberRoot };
  const sandbox = {
    window: null,
    document: {
      getElementById: (id) => (id === 'root' ? rootEl : null),
      querySelectorAll: () => [anchorEl],
      body: rootEl,
    },
    location: { href: 'https://127.0.0.1:13510/' },
    Date, Math, Number, String, Boolean, Array, Object, Set, Map, RegExp, JSON, WeakRef, Error, Promise, console,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const expr = buildRendererRpcExpression('GetUserStatus', {});
  const rpcRes = await vm.runInNewContext(expr, sandbox);
  assert.equal(rpcRes.ok, true, 'v2.39 passive GetUserStatus must attach quotaSummary via split cloudCodeService');
  assert.deepEqual(quotaCalls, [false], 'Split cloudCodeService must be invoked passively with boolean false');
  assert.equal(rpcRes.data.quotaSummary.groups.length, 2);
  assert.equal(rpcRes.data.quotaSummary.groups[0].buckets.length, 2);
  assert.equal(rpcRes.data.quotaSummary.groups[1].buckets[0].remaining.value, 0);

  // 2) Fallback userStatus groups Orchestrator (Neon) into Gemini instead of creating an orphan group
  const fbGroups = fallbackQuotaFromUserStatus({
    userStatus: {
      cascadeModelConfigData: {
        clientModelConfigs: [
          { label: 'Gemini 4 Neon', modelId: 'gemini-4-neon', quotaInfo: { remainingFraction: 0.91 } },
          { label: 'Orchestrator (Neon)', modelId: 'orchestrator-neon', quotaInfo: { remainingFraction: 0.90 } },
          { label: 'Claude Opus 5.5', modelId: 'claude-opus-5-5', quotaInfo: { remainingFraction: 1 } },
        ],
      },
    },
  });
  assert.equal(fbGroups.some((g) => g.id === 'orchestrator-neon'), false, 'Orchestrator (Neon) must merge into gemini family');
  assert.equal(fbGroups.find((g) => g.id === 'gemini')?.windows?.['5h']?.remaining, 0.9);
  assert.equal(fbGroups.find((g) => g.id === 'claude')?.windows?.['5h']?.remaining, 1);

  // 3) footer-client never mislabels Orchestrator/Argon as Claude/GPT and always surfaces primary Gemini + Claude/GPT
  const footerSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'wb-sidebar-footer', 'footer-client.js'), 'utf8');
  assert.ok(footerSrc.includes("id === 'claude' || /claude|anthropic|gpt|openai/.test(rawName)"), 'Claude/GPT label must match explicit Claude/GPT patterns only');
  assert.ok(footerSrc.includes("const primaryGemini = groups.find((g) => g.kind === 'gemini');"), 'Compact rows must prioritize primary Gemini pool');
  assert.ok(footerSrc.includes("const primaryClaude = groups.find((g) => g.kind === 'claude');"), 'Compact rows must prioritize primary Claude/GPT pool');
});

test('Pulse quota chip follows live composer model-selector-trigger immediately on model switch before sending', () => {
  const usageCore = require(path.join(ROOT, 'usage-core.js'));
  const groups = [
    { id: 'gemini', name: 'Gemini Models', windows: { '5h': { available: true, remaining: 0.9 }, weekly: { available: true, remaining: 0.82 } } },
    { id: '3p', name: 'Claude and GPT models', windows: { '5h': { available: true, remaining: 0.82, disabled: true }, weekly: { available: true, remaining: 0 } } },
  ];
  let triggerText = '10Ne Gemini 4 Neon High';
  const anchorEl = {
    querySelector: (sel) => (sel === '[data-testid="model-selector-trigger"]' ? { textContent: triggerText } : null),
  };

  // Before switching: snapshot model is Gemini, trigger is Gemini -> Gemini pool
  assert.equal(usageCore.chooseQuotaGroup(groups, 'Gemini 4 Neon', 0, anchorEl)?.id, 'gemini');
  // User switches composer model dropdown to Claude Opus 5.5 BEFORE sending a message -> immediately switches to Claude/GPT pool
  triggerText = 'OP Claude Opus 5.5 High';
  assert.equal(usageCore.chooseQuotaGroup(groups, 'Gemini 4 Neon', 0, anchorEl)?.id, '3p');
  // Switching back to Gemini immediately restores Gemini pool even if last snapshot was Claude
  triggerText = '10Ne Gemini 4 Neon High';
  assert.equal(usageCore.chooseQuotaGroup(groups, 'Claude Opus 5.5', 0, anchorEl)?.id, 'gemini');
  // Unrecognized placeholder text falls back cleanly to snapshot model
  triggerText = 'Select model';
  assert.equal(usageCore.chooseQuotaGroup(groups, 'Claude Opus 5.5', 0, anchorEl)?.id, '3p');
  // Omitting anchorEl preserves pure behavior for Home Studio / non-composer callers
  assert.equal(usageCore.chooseQuotaGroup(groups, 'Gemini 4 Neon')?.id, 'gemini');
});

test('Ch103 wbProjects drag-and-drop sorting: direct sidebar project reorder, Projects drawer card reorder, storageService sync & disk persistence', async () => {
  const { saveProjectOrder, listProjects, addProject } = await import('../vendor/wb-workspace/workbench-service.mjs');
  const { createSettingsMiniDom } = await import('./helpers/mini-dom.mjs');
  const wsSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'wb-workspace', 'workbench-client.js'), 'utf8');

  // 1) Disk service persistence + prototype-pollution filtering
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-wb-proj-order-'));
  const projDirA = path.join(tmpHome, 'repo-alpha');
  const projDirB = path.join(tmpHome, 'repo-beta');
  fs.mkdirSync(projDirA, { recursive: true });
  fs.mkdirSync(projDirB, { recursive: true });
  try {
    addProject({ dir: projDirA, name: 'Alpha' }, { homeDir: tmpHome });
    addProject({ dir: projDirB, name: 'Beta' }, { homeDir: tmpHome });
    const saved = saveProjectOrder({ order: ['proj-2', 'proj-1', 'proj-2', '__proto__', 'constructor'] }, { homeDir: tmpHome });
    assert.equal(saved.ok, true);
    assert.deepEqual(saved.projectOrder, ['proj-2', 'proj-1']);
    const listed = listProjects({ homeDir: tmpHome });
    assert.equal(listed.projects.length, 2);
    assert.deepEqual(listed.projectOrder, ['proj-2', 'proj-1']);
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }

  // 2) Live sidebar direct pointer DnD + Projects drawer card pointer DnD + storageService('projectsOrder') bidirectional sync
  const { doc } = createSettingsMiniDom();
  let hitEl = null;
  doc.elementFromPoint = () => hitEl;
  doc.createElementNS = (_ns, tag) => doc.createElement(tag);
  doc.createTextNode = (s) => { const n = doc.createElement('span'); n.textContent = String(s ?? ''); return n; };
  const origCreate = doc.createElement.bind(doc);
  doc.createElement = (tag) => {
    const el = origCreate(tag);
    el.ownerDocument = doc;
    Object.defineProperty(el, 'isConnected', {
      configurable: true,
      get() {
        let cur = el;
        while (cur) { if (cur === doc.documentElement || cur === doc.body) return true; cur = cur.parentElement; }
        return false;
      },
    });
    Object.defineProperty(el, 'previousElementSibling', {
      configurable: true,
      get() {
        if (!el.parentElement) return null;
        const i = el.parentElement.children.indexOf(el);
        return i > 0 ? el.parentElement.children[i - 1] || null : null;
      },
    });
    el.replaceChildren = (...nodes) => {
      el.children.length = 0;
      for (const n of nodes) el.appendChild(n);
    };
    el.insertAdjacentElement = (pos, node) => {
      if (!el.parentElement) return null;
      if (node.parentElement) {
        const pi = node.parentElement.children.indexOf(node);
        if (pi >= 0) node.parentElement.children.splice(pi, 1);
      }
      node.parentElement = el.parentElement;
      node.parentNode = el.parentElement;
      const idx = el.parentElement.children.indexOf(el);
      if (pos === 'afterend' && idx >= 0) el.parentElement.children.splice(idx + 1, 0, node);
      else el.parentElement.children.push(node);
      return node;
    };
    return el;
  };
  const docListeners = new Map();
  doc.addEventListener = (type, fn) => {
    if (!docListeners.has(type)) docListeners.set(type, new Set());
    docListeners.get(type).add(fn);
  };
  doc.removeEventListener = (type, fn) => docListeners.get(type)?.delete(fn);
  doc.dispatchEvent = (ev) => {
    for (const fn of [...(docListeners.get(ev.type) || [])]) fn(ev);
    return true;
  };

  const rootEl = doc.createElement('div');
  rootEl.id = 'root';
  doc.body.appendChild(rootEl);

  const nav = doc.createElement('nav');
  nav.setAttribute('role', 'navigation');
  nav.getBoundingClientRect = () => ({ left: 0, top: 0, right: 260, bottom: 720, width: 260, height: 720 });
  const autoBtn = doc.createElement('button');
  autoBtn.setAttribute('data-testid', 'automations-button');
  nav.appendChild(autoBtn);

  const listEl = doc.createElement('div');
  listEl.setAttribute('data-testid', 'conversation-list-sidebar');
  listEl.getBoundingClientRect = () => ({ left: 0, top: 0, width: 260, height: 500, right: 260, bottom: 500 });
  nav.appendChild(listEl);
  doc.body.appendChild(nav);

  const mkSidebarProjRow = (id, label, top) => {
    const row = doc.createElement('div');
    row.setAttribute('data-sidebar-section-drop-id', id);
    row.getBoundingClientRect = () => ({ left: 8, top, width: 244, height: 28, right: 252, bottom: top + 28 });
    const container = doc.createElement('div');
    container.setAttribute('data-testid', 'project-header-container');
    const hdrBtn = doc.createElement('button');
    hdrBtn.setAttribute('data-testid', 'project-header');
    hdrBtn.setAttribute('data-project-label', label);
    hdrBtn.textContent = label;
    container.appendChild(hdrBtn);
    row.appendChild(container);
    listEl.appendChild(row);
    return { row, hdrBtn };
  };

  const p1 = mkSidebarProjRow('pid-1', 'Alpha', 60);
  const p2 = mkSidebarProjRow('pid-2', 'Beta', 120);
  const p3 = mkSidebarProjRow('pid-3', 'Gamma', 180);

  const storageCache = new Map([['projectsOrder', JSON.stringify(['pid-1', 'pid-2', 'pid-3'])]]);
  const storageWrites = [];
  const fakeStorageService = {
    get: (k) => storageCache.get(k) ?? null,
    store: (k, v) => { storageCache.set(k, v); storageWrites.push([k, v]); },
  };
  const fakeStore = {
    getState: () => ({
      trajectorySummaries: {
        summaries: {
          c1: { projectId: 'pid-1', lastModifiedTime: 1000, lastUserInputTime: 3000, workspaces: ['file:///e:/repos/alpha'] },
          c2: { projectId: 'pid-2', lastModifiedTime: 3000, lastUserInputTime: 1000, workspaces: ['file:///e:/repos/beta'] },
          c3: { projectId: 'pid-3', lastModifiedTime: 2000, lastUserInputTime: 2000, workspaces: ['file:///e:/repos/gamma'] },
        },
      },
      sidebarProjects: {
        projects: [
          { id: 'pid-1', name: 'Alpha', folderUris: ['file:///e:/repos/alpha'] },
          { id: 'pid-2', name: 'Beta', folderUris: ['file:///e:/repos/beta'] },
          { id: 'pid-3', name: 'Gamma', folderUris: ['file:///e:/repos/gamma'] },
        ],
      },
    }),
  };
  rootEl.__reactContainer$test = {
    memoizedProps: { value: { store: fakeStore, core: { storageService: fakeStorageService } } },
  };

  const rpcCalls = [];
  let persistedRpcOrder = [];
  const lsData = new Map();
  const winListeners = new Map();
  const sandbox = {
    document: doc,
    window: null,
    globalThis: null,
    navigator: { language: 'zh-CN' },
    localStorage: {
      getItem: (k) => (lsData.has(k) ? lsData.get(k) : null),
      setItem: (k, v) => lsData.set(k, String(v)),
    },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, new Set());
      winListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) { winListeners.get(type)?.delete(fn); },
    dispatchWin(ev) { for (const fn of [...(winListeners.get(ev.type) || [])]) fn(ev); },
    setTimeout,
    clearTimeout,
    Date, Math, Number, String, Boolean, Array, Object, Set, Map, WeakMap, RegExp, JSON, Promise, Event: class { constructor(t) { this.type = t; } }, console,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.__agPrismWbCall = (raw) => {
    const req = JSON.parse(raw);
    rpcCalls.push(req);
    if (req.action === 'projects-list') {
      wsApi.receiveRpcResponse({ id: req.id, ok: true, projects: [], projectOrder: persistedRpcOrder });
    } else if (req.action === 'projects-reorder') {
      persistedRpcOrder = req.params.order;
      wsApi.receiveRpcResponse({ id: req.id, ok: true, projectOrder: persistedRpcOrder });
    }
  };

  vm.runInNewContext(wsSrc, sandbox);
  const wsApi = sandbox.__agPrismWbWorkspace;
  wsApi.sync({ wbProjects: 'on', wbInlineUndo: 'on', wbDragMention: 'on', wbCustomizations: 'on' });

  // Pure reorder helper sanity
  assert.deepEqual(JSON.parse(JSON.stringify(wsApi.computeReorderedProjectIds(['a', 'b', 'c'], 'c', 'a', true))), { changed: true, order: ['c', 'a', 'b'] });
  assert.deepEqual(JSON.parse(JSON.stringify(wsApi.computeReorderedProjectIds(['a', 'b', 'c'], 'a', 'c', false))), { changed: true, order: ['b', 'c', 'a'] });

  // A) Direct sidebar drag: drag pid-3 onto upper half of pid-1 -> reorders to ['pid-3', 'pid-1', 'pid-2'] in host storageService + RPC
  doc.dispatchEvent({ type: 'pointerdown', button: 0, target: p3.hdrBtn, clientX: 40, clientY: 190 });
  hitEl = p1.row;
  sandbox.dispatchWin({ type: 'pointermove', target: p1.row, clientX: 40, clientY: 64, preventDefault() {} });
  assert.ok(doc.body.querySelector('.ag-wb-proj-drag-ghost'), 'Sidebar project drag must render floating ghost pill');
  assert.ok(doc.body.querySelector('.ag-wb-proj-drop-line'), 'Sidebar project drag must render 2px drop indicator line');
  sandbox.dispatchWin({ type: 'pointerup' });
  assert.equal(doc.body.querySelector('.ag-wb-proj-drag-ghost'), null);
  assert.equal(doc.body.querySelector('.ag-wb-proj-drop-line'), null);
  assert.deepEqual(JSON.parse(storageCache.get('projectsOrder')), ['pid-3', 'pid-1', 'pid-2']);
  assert.deepEqual(persistedRpcOrder, ['pid-3', 'pid-1', 'pid-2']);

  // Trailing click immediately after drag release must be suppressed
  let trailingPrevented = false;
  doc.dispatchEvent({ type: 'click', target: p3.hdrBtn, preventDefault() { trailingPrevented = true; }, stopPropagation() {} });
  assert.equal(trailingPrevented, true, 'Trailing click after sidebar project drag must be suppressed');

  // B) Open Workbench Projects drawer -> cards open in synced order ['pid-3', 'pid-1', 'pid-2'] & card drag syncs back to storageService
  const projNavBtn = doc.getElementById('ag-prism-wb-proj-nav');
  assert.ok(projNavBtn, 'Projects nav button must mount in sidebar');
  projNavBtn.click();
  await new Promise((r) => setTimeout(r, 20));

  const drawer = doc.getElementById('ag-prism-wb-proj-drawer');
  assert.ok(drawer, 'Projects drawer must open');
  let cards = drawer.querySelectorAll('.ag-cs-pd-card');
  assert.deepEqual(cards.map((c) => c.getAttribute('data-project-id')), ['pid-3', 'pid-1', 'pid-2']);
  assert.equal(drawer.querySelector('[data-testid="prism-wb-pd-device-select"]'), null, 'Single-device Projects drawer must not render device switcher');

  // Geometrically mock 2-column grid & drag card pid-2 before card pid-3
  const grid = drawer.querySelector('.ag-cs-pd-grid');
  grid.getBoundingClientRect = () => ({ left: 280, top: 180, width: 620, height: 180 });
  cards[0].getBoundingClientRect = () => ({ left: 280, top: 180, width: 300, height: 72 });
  cards[1].getBoundingClientRect = () => ({ left: 592, top: 180, width: 300, height: 72 });
  cards[2].getBoundingClientRect = () => ({ left: 280, top: 264, width: 300, height: 72 });

  doc.dispatchEvent({ type: 'pointerdown', button: 0, target: cards[2], clientX: 340, clientY: 290 });
  hitEl = cards[0];
  sandbox.dispatchWin({ type: 'pointermove', target: cards[0], clientX: 310, clientY: 205, preventDefault() {} });
  assert.equal(cards[0].getAttribute('data-drop-pos'), 'before');
  sandbox.dispatchWin({ type: 'pointerup' });

  cards = drawer.querySelectorAll('.ag-cs-pd-card');
  assert.deepEqual(cards.map((c) => c.getAttribute('data-project-id')), ['pid-2', 'pid-3', 'pid-1']);
  assert.deepEqual(JSON.parse(storageCache.get('projectsOrder')), ['pid-2', 'pid-3', 'pid-1']);
  assert.deepEqual(persistedRpcOrder, ['pid-2', 'pid-3', 'pid-1']);

  // C) 3-mode sort compatibility (last_updated / last_prompt / custom) + auto-switch back to custom on drag
  const pillUpdated = drawer.querySelector('[data-sort-mode="last_updated"]');
  const pillPrompt = drawer.querySelector('[data-sort-mode="last_prompt"]');
  const pillCustom = drawer.querySelector('[data-sort-mode="custom"]');
  assert.ok(pillUpdated && pillPrompt && pillCustom, 'Projects drawer must render all 3 native sort mode pills');
  assert.equal(pillCustom.getAttribute('data-active'), '1');

  pillUpdated.click();
  assert.equal(storageCache.get('projectsFolderSortBy'), 'last_updated');
  assert.equal(pillUpdated.getAttribute('data-active'), '1');
  assert.deepEqual(drawer.querySelectorAll('.ag-cs-pd-card').map((c) => c.getAttribute('data-project-id')), ['pid-2', 'pid-3', 'pid-1']);

  pillPrompt.click();
  assert.equal(storageCache.get('projectsFolderSortBy'), 'last_prompt');
  assert.equal(pillPrompt.getAttribute('data-active'), '1');
  cards = drawer.querySelectorAll('.ag-cs-pd-card');
  assert.deepEqual(cards.map((c) => c.getAttribute('data-project-id')), ['pid-1', 'pid-3', 'pid-2']);

  // Dragging a card while in last_prompt mode seeds from visible order and switches projectsFolderSortBy -> custom!
  cards[0].getBoundingClientRect = () => ({ left: 280, top: 180, width: 300, height: 72 });
  cards[1].getBoundingClientRect = () => ({ left: 592, top: 180, width: 300, height: 72 });
  cards[2].getBoundingClientRect = () => ({ left: 280, top: 264, width: 300, height: 72 });
  doc.dispatchEvent({ type: 'pointerdown', button: 0, target: cards[2], clientX: 340, clientY: 290 });
  hitEl = cards[0];
  sandbox.dispatchWin({ type: 'pointermove', target: cards[0], clientX: 310, clientY: 205, preventDefault() {} });
  sandbox.dispatchWin({ type: 'pointerup' });
  assert.equal(storageCache.get('projectsFolderSortBy'), 'custom', 'Dragging while in last_prompt must auto-switch host sort mode to custom');
  assert.equal(pillCustom.getAttribute('data-active'), '1');
  assert.deepEqual(drawer.querySelectorAll('.ag-cs-pd-card').map((c) => c.getAttribute('data-project-id')), ['pid-2', 'pid-1', 'pid-3']);

  // D) Model selector trigger label keeps overflow-y:visible with overflow-x:clip so "High" / "g" descenders never clip under text-box trim
  assert.match(
    streamCss.STREAM_CSS,
    /\[data-testid="model-selector-trigger"\] > span:not\(\[data-testid="model-selector-icon"\]\):not\(\.ag-pp-mini-keycap\):not\(#_\).*overflow-x:clip!important;overflow-y:visible!important;/,
    'model-selector-trigger label span must keep overflow-y:visible so High descender g is never clipped'
  );

  wsApi.destroy();
  assert.equal(winListeners.get('pointermove')?.size || 0, 0, 'destroy() must clean up window pointer listeners');
});

test('Zero-regression 6-point performance optimizations: 4-quadrant stream-css slicing, on-demand pointermove, Redux structural sig, shared host refs, overview CSS hibernation & Craft prism-rim suspension', () => {
  // 1) 4-quadrant active stream-css slicing cuts >35% inactive rules and hot-swaps on mode/theme changes
  const fullLen = streamCss.STREAM_CSS.length;
  const craftDark = streamCss.getActiveStreamCss('craft', 'dark');
  const craftLight = streamCss.getActiveStreamCss('craft', 'light');
  const cyberDark = streamCss.getActiveStreamCss('cyber', 'dark');
  const cyberLight = streamCss.getActiveStreamCss('cyber', 'light');

  assert.ok(craftDark.length < fullLen * 0.7, `craft:dark slice (${craftDark.length} B) must drop >30% vs full STREAM_CSS (${fullLen} B)`);
  assert.ok(craftDark.includes('data-ag-wb-style="craft"'), 'craft:dark slice must include Craft rules');
  assert.ok(!craftDark.includes('--p2-spot-rgb:40,100,180'), 'craft:dark slice must omit Craft Light palette block');
  assert.ok(craftLight.includes('--p2-spot-rgb:40,100,180'), 'craft:light slice must include Craft Light palette block');
  assert.ok(cyberDark.includes('animation-name:ag-cs-orbit-spin'), 'cyber:dark slice must include Cyber orbit spinner');
  assert.ok(!craftDark.includes('animation-name:ag-cs-orbit-spin'), 'craft:dark slice must omit Cyber orbit spinner');
  assert.ok(cyberLight.length < fullLen * 0.65, 'cyber:light slice must also drop >35% dead rules');

  const { doc } = createSettingsMiniDom();
  doc.documentElement.setAttribute('data-ag-wb-style', 'craft');
  doc.documentElement.setAttribute('data-ag-cs-theme', 'dark');
  const stEl = streamCss.ensureStyle(doc, { workbenchStyleMode: 'craft' });
  assert.equal(stEl.getAttribute('data-ag-slice'), 'craft:dark');
  assert.equal(stEl.textContent, craftDark);

  doc.documentElement.setAttribute('data-ag-cs-theme', 'light');
  streamCss.ensureStyle(doc, { workbenchStyleMode: 'craft' });
  assert.equal(stEl.getAttribute('data-ag-slice'), 'craft:light');
  assert.equal(stEl.textContent, craftLight);

  // 2) Source & runtime guards across wb-workspace, wb-chat, wb-overview, wb-sidebar-footer, wb-stream, prism-rim-canvas
  const wsSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-workspace/workbench-client.js'), 'utf8');
  const chatSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-chat/chat-client.js'), 'utf8');
  const ovSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-overview/overview-client.js'), 'utf8');
  const footerSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-sidebar-footer/footer-client.js'), 'utf8');
  const streamClientSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-stream/stream-client.js'), 'utf8');
  const rimSrc = fs.readFileSync(path.join(ROOT, 'prism-rim-canvas.js'), 'utf8');

  assert.match(wsSrc, /function bindProjDragMoveListeners\(on\)/, 'wb-workspace must attach window pointermove only while dragging');
  assert.match(chatSrc, /function computeStoreStructuralSig\(st, nextCid\)/, 'wb-chat must filter streaming Redux ticks via structural signature');
  assert.match(chatSrc, /__agPrismWbHostRefs/, 'wb-chat must share discovered host refs');
  assert.match(wsSrc, /__agPrismWbHostRefs/, 'wb-workspace must reuse shared host refs');
  assert.match(ovSrc, /__agPrismWbHostRefs/, 'wb-overview must reuse shared host refs');
  assert.match(footerSrc, /__agPrismWbHostRefs/, 'wb-sidebar-footer must reuse shared host refs');
  assert.match(ovSrc, /function syncStyleHibernation\(doc/, 'wb-overview must hibernate stylesheet when closed');
  assert.match(streamClientSrc, /convPassDirty/, 'wb-stream must skip conversation DOM scans when non-conversation nodes mutate');
  assert.match(rimSrc, /gh\('data-ag-wb-style'\) === 'craft'/, 'prism-rim-canvas must suspend hidden rim canvases in Craft mode');
  assert.match(
    craftDark,
    /\[data-ag-cs-prism-mirror="1"\]:not\(\.agy-overlay\):not\(\[data-testid="permissions-menu"\]\)/,
    'Craft prism-mirror::before reset must exclude .agy-overlay so menu frosted background ::before is never hidden'
  );
});

test('Official v2.39 context-usage-indicator takeover & storageService contextUsageIndicatorEnabled live toggle linkage', () => {
  const capsuleSkin = require(path.join(ROOT, 'vendor/pulse-dashboard/capsule-skin.js'));
  const speedCard = require(path.join(ROOT, 'vendor/pulse-dashboard/telemetry-speed-card.js'));
  const inlineFallback = require(path.join(ROOT, 'vendor/pulse-dashboard/inline-fallback.js'));
  const zhDict = JSON.parse(fs.readFileSync(path.join(ROOT, 'vendor/host-i18n/zh-CN.json'), 'utf8'));

  assert.equal(zhDict.exact['Context and quota indicator'], '上下文与配额指示器');
  assert.equal(zhDict.exact['Instructions and tools'], '指令与工具');

  const { doc } = createSettingsMiniDom();
  const convView = doc.createElement('div');
  convView.setAttribute('data-testid', 'conversation-view');
  convView.setAttribute('data-cascade-id', '11111111-2222-3333-4444-555555555555');
  const inputBox = doc.createElement('div');
  inputBox.setAttribute('data-testid', 'agent-input-box');
  const footer = doc.createElement('div');
  footer.className = 'agy-composer-footer flex items-center';
  footer.setAttribute('data-testid', 'composer-footer');
  footer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 640, height: 32, right: 640, bottom: 32 });
  footer.closest = (sel) => {
    const s = String(sel || '');
    if (s.includes('agy-home')) return null;
    if (s.includes('agent-input-box')) return inputBox;
    if (s.includes('conversation-view') || s.includes('data-cascade-id')) return convView;
    return null;
  };
  const origQsa = doc.querySelectorAll.bind(doc);
  doc.querySelectorAll = (sel) => {
    const s = String(sel || '');
    if (s.includes('home-greeting') || s.includes('agy-context-ring-trigger') || s.includes('ag-usage-monitor-capsule') || s.includes('ag-pulse-status-bar')) return [];
    if (s.includes('composer-footer')) return [footer];
    if (s.includes('conversation-view')) return [convView];
    return origQsa(sel);
  };
  doc.querySelector = (sel) => doc.querySelectorAll(sel)[0] || null;
  const modelBtn = doc.createElement('button');
  modelBtn.setAttribute('data-testid', 'model-selector-trigger');
  const hostIndBtn = doc.createElement('button');
  hostIndBtn.setAttribute('data-testid', 'context-usage-indicator');
  const sendBtn = doc.createElement('button');
  sendBtn.setAttribute('data-testid', 'send-button');
  footer.appendChild(modelBtn);
  footer.appendChild(hostIndBtn);
  footer.appendChild(sendBtn);
  inputBox.appendChild(footer);
  convView.appendChild(inputBox);
  doc.body.appendChild(convView);

  let hostSwitchVal = 'true';
  const changeListeners = new Set();
  const storageService = {
    get(k) { return k === 'contextUsageIndicatorEnabled' ? hostSwitchVal : undefined; },
    onDidChange(fn) {
      changeListeners.add(fn);
      return () => changeListeners.delete(fn);
    },
  };

  const fakeSkin = {
    TIER_CSS: '/*tier*/',
    createFallbackDom(d) {
      const host = d.createElement('div');
      const sr = d.createElement('div');
      sr.appendChild(d.createElement('span'));
      return { host, sr, fC: null, wC: null, sC: null, tC: null, cC: null, xC: null, xD: null, sD: null };
    },
    paintFallbackDom() { return { s5: false, sW: false }; },
    syncHostSkin() {},
    fitCardPopup() {},
    clearCardFit() {},
    hookHistory() { return null; },
  };

  const fakeWin = {
    document: doc,
    location: { pathname: '/c/11111111-2222-3333-4444-555555555555' },
    __agPrismCapsuleSkin: fakeSkin,
    __agCsTelemetrySpeedCard: speedCard,
    __agPrismWbHostRefs: { storageService },
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame(cb) { cb(16); return 1; },
    cancelAnimationFrame() {},
  };

  const ctl = inlineFallback.createTelemetryController({ window: fakeWin, document: doc });

  // 1) auto mode + official switch ON -> hides native context-usage-indicator and mounts Prism Pulse after boot delay
  ctl.sync({ telemetryModule: 'auto', __fallbackDelayMs: 0 });
  const guardEl = doc.getElementById('ag-prism-telemetry-ext-guard');
  assert.ok(guardEl, 'Guard style must hide duplicate official context-usage-indicator when Pulse is active');
  assert.match(guardEl.textContent, /\[data-testid="context-usage-indicator"\]\{display:none!important\}/);

  // 2) Flipping official switch OFF in auto mode -> immediately unmounts Prism Pulse & removes guard style
  hostSwitchVal = 'false';
  for (const fn of changeListeners) fn({ key: 'contextUsageIndicatorEnabled' });
  assert.equal(ctl.getState().hostIndicatorEnabled, false);
  assert.equal(ctl.getState().mountedCount, 0);
  assert.equal(doc.getElementById('ag-prism-telemetry-ext-guard'), null);

  // 3) Flipping official switch back ON in auto mode -> immediately mounts Prism Pulse (0ms) & restores guard style
  hostSwitchVal = 'true';
  for (const fn of changeListeners) fn({ key: 'contextUsageIndicatorEnabled' });
  assert.equal(ctl.getState().hostIndicatorEnabled, true);
  assert.equal(ctl.getState().mountedCount, 1);
  assert.ok(doc.getElementById('ag-prism-telemetry-ext-guard'));

  // 4) telemetryModule: "on" overrides official switch OFF; telemetryModule: "off" yields cleanly back to official indicator
  hostSwitchVal = 'false';
  ctl.sync({ telemetryModule: 'on' });
  assert.equal(ctl.getState().mountedCount, 1, 'telemetryModule="on" must stay mounted even if official switch is off');
  assert.ok(doc.getElementById('ag-prism-telemetry-ext-guard'));

  ctl.sync({ telemetryModule: 'off' });
  assert.equal(ctl.getState().mountedCount, 0);
  assert.equal(doc.getElementById('ag-prism-telemetry-ext-guard'), null, 'telemetryModule="off" must restore native indicator visibility');

  ctl.destroy();
  assert.equal(changeListeners.size, 0, 'destroy() must unsubscribe storageService.onDidChange');
});

test('Ch32 wbOverview: right-click Reveal in Folder delegates file items to electronNative.revealInFilePicker (respecting user default file manager like conversation menu) while keeping left-click modal edit unchanged', async () => {
  const ovCssMod = require('../vendor/wb-overview/overview-css.js');
  const { doc } = createSettingsMiniDom();
  doc.createElementNS = (_ns, tag) => doc.createElement(tag);
  doc.createTextNode = (s) => { const n = doc.createElement('span'); n.textContent = String(s ?? ''); return n; };
  doc.createTextNode = (txt) => {
    const sp = doc.createElement('span');
    sp.textContent = String(txt ?? '');
    return sp;
  };
  doc.addEventListener = () => {};
  doc.removeEventListener = () => {};
  const origCreate = doc.createElement.bind(doc);
  doc.createElement = (tag) => {
    const el = origCreate(tag);
    el.insertBefore = (node, ref) => {
      if (node.parentElement) {
        const prevIdx = node.parentElement.children.indexOf(node);
        if (prevIdx >= 0) node.parentElement.children.splice(prevIdx, 1);
      }
      node.parentElement = el;
      node.parentNode = el;
      const idx = ref ? el.children.indexOf(ref) : -1;
      if (idx >= 0) el.children.splice(idx, 0, node);
      else el.children.push(node);
      return node;
    };
    el.insertAdjacentElement = (pos, node) => {
      if (!el.parentElement) return node;
      const sibs = el.parentElement.children;
      const i = sibs.indexOf(el);
      const ref = pos === 'afterend' ? (sibs[i + 1] || null) : el;
      return el.parentElement.insertBefore(node, ref);
    };
    el.replaceChildren = (...nodes) => {
      for (const c of [...el.children]) { c.parentElement = null; c.parentNode = null; }
      el.children = [];
      for (const n of nodes) if (n) el.appendChild(n);
    };
    if (el.style && typeof el.style.removeProperty !== 'function') {
      el.style.removeProperty = (k) => { delete el.style[k]; };
    }
    const localListeners = new Map();
    el.addEventListener = (type, fn) => {
      if (!localListeners.has(type)) localListeners.set(type, new Set());
      localListeners.get(type).add(fn);
    };
    el.removeEventListener = (type, fn) => { localListeners.get(type)?.delete(fn); };
    el._fireLocal = (ev) => {
      const set = localListeners.get(ev.type);
      if (set) for (const fn of [...set]) fn(ev);
    };
    el.dispatchEvent = (ev) => {
      ev.target = ev.target || el;
      let cur = el;
      let stopped = false;
      ev.stopPropagation = () => { stopped = true; };
      ev.preventDefault = () => { ev.defaultPrevented = true; };
      while (cur && !stopped) {
        ev.currentTarget = cur;
        cur._fireLocal?.(ev);
        cur = ev.bubbles ? cur.parentElement : null;
      }
      return !ev.defaultPrevented;
    };
    return el;
  };

  const panel = doc.createElement('div');
  panel.setAttribute('data-testid', 'overview-panel');
  const shortcuts = doc.createElement('div');
  for (const tid of ['review', 'files', 'terminal', 'extensions']) {
    const b = doc.createElement('button');
    b.setAttribute('data-testid', `overview-panel-row-${tid}`);
    shortcuts.appendChild(b);
  }
  panel.appendChild(shortcuts);
  doc.body.appendChild(panel);

  const nativeRevealed = [];
  const rpcLog = [];
  const snapshot = {
    ok: true,
    sig: 'sig-rv',
    platform: 'win32',
    git: { available: true, dir: 'E:/Craft/Demo', name: 'Demo', branch: 'dev', dirtyCount: 0, added: 0, deleted: 0 },
    agentsMd: { hasGlobal: true, hasProject: true, count: 2 },
    inventory: {
      mcpServers: ['CocoIndex'],
      skills: ['fnos-cli'],
      agents: [],
      rules: ['AGENTS.md', 'AGENTS.md (\u9879\u76ee)'],
      project: { mcpServers: [], skills: [], agents: [], rules: ['AGENTS.md (\u9879\u76ee)'] },
      paths: {
        rules: {
          'AGENTS.md': 'C:/Users/demo/.gemini/AGENTS.md',
          'AGENTS.md (\u9879\u76ee)': 'E:/Craft/Demo/AGENTS.md',
        },
        skills: { 'fnos-cli': 'C:/Users/demo/.agents/skills/fnos-cli' },
        agents: {},
        mcpServers: { CocoIndex: 'C:/Users/demo/.gemini/config/mcp_config.json' },
      },
    },
  };

  const sandbox = {
    console, setTimeout, clearTimeout, Promise, JSON, Math, Number, String, Boolean,
    Array, Object, Set, Map, WeakMap, Date, RegExp, encodeURI, encodeURIComponent, decodeURIComponent,
    document: doc,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.location = { pathname: '/c/11111111-2222-3333-4444-555555555555', search: '' };
  sandbox.localStorage = { getItem: (k) => (k === 'ag_prism_wb_ov_collapse_v1' ? '{"cap":false}' : null), setItem() {} };
  sandbox.navigator = { language: 'zh-CN', platform: 'Win32' };
  sandbox.getSelection = () => ({ toString: () => '' });
  sandbox.addEventListener = () => {};
  sandbox.removeEventListener = () => {};
  sandbox.electronNative = {
    revealInFilePicker: async (uri) => { nativeRevealed.push(uri); },
  };
  sandbox.__agPrismWbOverviewCss = ovCssMod;
  sandbox.__agPrismWbCall = (payloadStr) => {
    const req = JSON.parse(payloadStr);
    rpcLog.push({ action: req.action, params: req.params });
    let reply = { ok: true };
    if (req.action === 'overview-snapshot') reply = snapshot;
    else if (req.action === 'overview-agents-read') reply = { ok: true, exists: true, content: '# Rules\n', path: 'C:/Users/demo/.gemini/AGENTS.md' };
    queueMicrotask(() => {
      sandbox.__agPrismWbOverview?.receiveRpcResponse?.({ id: req.id, ...reply });
    });
  };

  const ovClientSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-overview/overview-client.js'), 'utf8');
  vm.runInNewContext(ovClientSrc, sandbox);
  try {
    sandbox.__agPrismWbOverview.sync();
    await new Promise((r) => setTimeout(r, 25));

    // 1) Left-clicking Edit button still opens modal editor as before (no unwanted left-click open-path hijack)
    const globalRow = panel.querySelector('[data-testid="prism-ov-agents-row-global"]');
    const globalEditBtn = panel.querySelector('[data-testid="prism-ov-agents-edit-global"]');
    globalRow.dispatchEvent({ type: 'click', button: 0, bubbles: true });
    assert.equal(rpcLog.some((c) => c.action === 'overview-open-path'), false, 'Left-clicking AGENTS.md row must NOT open external app');
    globalEditBtn.dispatchEvent({ type: 'click', button: 0, bubbles: true });
    assert.ok(doc.getElementById('ag-prism-wb-agents-modal'), 'Left-clicking Edit button must open built-in modal editor');
    doc.getElementById('ag-prism-wb-agents-modal').remove();

    // 2) Right-click -> Reveal in Folder on global AGENTS.md row, AGENTS.md (project) rule chip, and MCP row uses electronNative.revealInFilePicker
    const triggerContextReveal = async (targetEl) => {
      targetEl.dispatchEvent({ type: 'contextmenu', bubbles: true, clientX: 120, clientY: 160 });
      const menu = doc.getElementById('ag-prism-wb-ov-ctx-menu');
      assert.ok(menu, 'Context menu must open on right-click');
      const revealBtn = menu.children.find((n) => (n.textContent || '').includes('\u5728\u6587\u4ef6\u5939\u4e2d\u663e\u793a'));
      assert.ok(revealBtn, 'Reveal in Folder item must exist');
      revealBtn.dispatchEvent({ type: 'click', button: 0, bubbles: true });
      await new Promise((r) => setTimeout(r, 5));
    };

    await triggerContextReveal(globalRow);
    const ruleHeader = panel.querySelector('[data-ag-cap-cat="rules"]');
    if (!panel.querySelector('.ag-ov-chips')) {
      ruleHeader.dispatchEvent({ type: 'click', button: 0, bubbles: true });
    }
    const projRuleChip = panel.querySelector('.ag-ov-chips')?.querySelector('[data-ag-ov-agents-scope="workspace"]');
    assert.ok(projRuleChip, 'AGENTS.md (project) rule chip must render');
    await triggerContextReveal(projRuleChip);

    const mcpRow = panel.querySelector('[data-ag-ov-kind="mcp"]');
    await triggerContextReveal(mcpRow);

    assert.deepEqual(nativeRevealed, [
      'file:///C:/Users/demo/.gemini/AGENTS.md',
      'file:///E:/Craft/Demo/AGENTS.md',
      'file:///C:/Users/demo/.gemini/config/mcp_config.json',
    ]);

    // 3) Directory-backed skill chip and workspace row keep overview-reveal-path (Folder shell verb)
    const skillHeader = panel.querySelector('[data-ag-cap-cat="skills"]');
    skillHeader.dispatchEvent({ type: 'click', button: 0, bubbles: true });
    const skillChip = panel.querySelector('[data-ag-ov-kind="skill"]');
    await triggerContextReveal(skillChip);
    assert.deepEqual(rpcLog.at(-1), {
      action: 'overview-reveal-path',
      params: { path: 'C:/Users/demo/.agents/skills/fnos-cli' },
    });
  } finally {
    sandbox.__agPrismWbOverview?.destroy?.();
  }
});

test('installPlugin auto-populates standalone watcher static support files when watcher binary exists without touching existing configs or binaries', async (t) => {
  const installer = require(path.join(ROOT, 'tools', 'install-plugin.cjs'));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-wb-watcher-sync-'));
  t.after(() => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} });

  const pluginDir = path.join(tmp, 'plugins', 'obsidian-prism');
  const watcherDir = path.join(tmp, 'local', 'obsidian-prism');
  fs.mkdirSync(pluginDir, { recursive: true });
  fs.mkdirSync(watcherDir, { recursive: true });

  // 1) Without watcher binary -> strict no-op (writes 0 files)
  const noBin = installer.syncStandaloneWatcherSupportFiles({
    sourceDir: ROOT,
    watcherDir,
    platformOverride: 'win32',
    pluginConfigPath: path.join(pluginDir, 'config.json'),
  });
  assert.equal(noBin.synced, false);
  assert.equal(noBin.writtenFiles, 0);
  assert.equal(fs.existsSync(path.join(watcherDir, 'manifest.json')), false);

  // 2) With watcher binary present but missing manifest.json -> installPlugin auto-populates manifest, style.css, parts & copies plugin config.json once
  const fakeExe = path.join(watcherDir, 'obsidian-prism-watcher.exe');
  const fakeExeContent = Buffer.from('FAKE-WATCHER-BINARY');
  fs.writeFileSync(fakeExe, fakeExeContent);
  const pluginCfg = path.join(pluginDir, 'config.json');
  fs.writeFileSync(pluginCfg, JSON.stringify({ palette: 'obsidian', workbenchStyleMode: 'craft' }, null, 2));

  const res1 = await installer.installPlugin({
    sourceDir: ROOT,
    targetDir: pluginDir,
    watcherDir,
    platformOverride: 'win32',
    startDaemon: false,
    syncRegistry: false,
    syncShortcuts: false,
    createLauncher: false,
    deferRelaunchPrompt: false,
  });
  assert.equal(res1.ok, true);
  assert.equal(res1.watcherSupport.synced, true);
  assert.ok(res1.watcherSupport.writtenFiles >= 20, 'Must populate manifest.json, style.css, runtime parts & channel files');
  assert.equal(res1.watcherSupport.preservedConfig, false);
  assert.equal(fs.existsSync(path.join(watcherDir, 'manifest.json')), true);
  assert.equal(fs.existsSync(path.join(watcherDir, 'style.css')), true);
  assert.equal(fs.existsSync(path.join(watcherDir, 'ui-runtime.js')), true);
  assert.equal(fs.existsSync(path.join(watcherDir, 'config.json')), true);
  const manifest = JSON.parse(fs.readFileSync(path.join(watcherDir, 'manifest.json'), 'utf8'));
  assert.ok(Array.isArray(manifest.parts) && manifest.parts.length > 0 && manifest.version);
  assert.deepEqual(fs.readFileSync(fakeExe), fakeExeContent, 'Must never overwrite existing watcher binary');

  // 3) Re-running preserves existing watcher config.json verbatim
  const customWatcherCfg = '{"palette":"warm","customFlag":true}\n';
  fs.writeFileSync(path.join(watcherDir, 'config.json'), customWatcherCfg);
  const res2 = installer.syncStandaloneWatcherSupportFiles({
    sourceDir: ROOT,
    watcherDir,
    platformOverride: 'win32',
    pluginConfigPath: pluginCfg,
  });
  assert.equal(res2.synced, true);
  assert.equal(res2.preservedConfig, true);
  assert.equal(fs.readFileSync(path.join(watcherDir, 'config.json'), 'utf8'), customWatcherCfg);
});

test('Ch101 wbSidebarFooter subscribes to host Redux modelQuotaApi for instant quota sync & 2D periodic picker prevents grid bleed-through', async () => {
  const { createSettingsMiniDom } = await import('./helpers/mini-dom.mjs');
  const footerSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'wb-sidebar-footer', 'footer-client.js'), 'utf8');
  const p2dStyle = require(path.join(ROOT, 'vendor', 'periodic-picker', 'periodic-2d-style.js'));

  // 1) 2D periodic picker prevents background grid bleed-through: higher opacity frosted glass & neutralizes prism-reflect ::before mask/clip/opacity hijack
  const css2d = p2dStyle.buildPicker2dCss();
  assert.ok(css2d.includes('rgba(17,19,27,0.93)'), 'Obsidian 2D periodic picker glass must be >= 0.93 opacity');
  assert.ok(css2d.includes('rgba(250,252,255,0.94)'), 'Crystal light 2D periodic picker glass must be >= 0.94 opacity');
  assert.ok(css2d.includes('.ag-pp2d-shell::before{content:"";position:absolute;inset:0;z-index:-1;padding:0;opacity:1;clip-path:none;mask:none;-webkit-mask:none;'), '2D shell::before must neutralize prism-reflect mask/clip-path/opacity hijack');
  assert.equal(/[^\x09\x0a\x0d\x20-\x7e]/.test(css2d), false, '2D periodic style CSS must remain 100% ASCII');
  const sync2dSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'periodic-picker', 'periodic-2d-sync.js'), 'utf8');
  assert.ok(sync2dSrc.includes('.ag-pp2d-aux-btn[data-aux-vendor="claude"]{--p2-v-clr:#D97757;'), '2D aux rail must style Claude vendor brand accent');
  assert.ok(sync2dSrc.includes('CLAUDE_OFFICIAL_PATH') && sync2dSrc.includes('mkGeminiColorSvg'), '2D aux rail must embed official Claude path and 4-color Gemini star');
  assert.ok(sync2dSrc.includes('function mkVendorSvg(') && sync2dSrc.includes("btn.setAttribute('data-aux-vendor', vendor)"), '2D aux buttons must render vector vendor icons and data-aux-vendor attribute');
  const view2dSrc = fs.readFileSync(path.join(ROOT, 'vendor', 'periodic-picker', 'periodic-2d-view.js'), 'utf8');
  assert.ok(view2dSrc.includes("orchShort:'Orchestrator'"), '2D aux rail must label Orchestrator without #0 prefix');
  assert.equal(view2dSrc.includes("auxCode(slot, fn) + ' · '"), false, '2D aux hero title & button must not prepend OP/SN abbreviations');

  // 2) wbSidebarFooter direct Redux modelQuotaApi subscription & freshest-wins merge with telemetry snapshot
  const { doc } = createSettingsMiniDom();
  doc.createElementNS = (_ns, tag) => doc.createElement(tag);
  doc.createTextNode = (s) => { const n = doc.createElement('span'); n.textContent = String(s ?? ''); return n; };
  const origCreate = doc.createElement.bind(doc);
  doc.createElement = (tag) => {
    const el = origCreate(tag);
    el.replaceChildren = (...nodes) => {
      el.children.length = 0;
      for (const n of nodes) el.appendChild(n);
    };
    return el;
  };
  doc.addEventListener = () => {};
  doc.removeEventListener = () => {};

  const nav = doc.createElement('nav');
  nav.setAttribute('role', 'navigation');
  nav.getBoundingClientRect = () => ({ left: 0, top: 0, right: 260, bottom: 720, width: 260, height: 720 });
  const hostBox = doc.createElement('div');
  nav.appendChild(hostBox);
  nav.lastElementChild = hostBox;
  doc.body.appendChild(nav);

  let telemetrySnap = {
    quotaUpdatedAt: new Date(1_000_000).toISOString(),
    groups: [
      { id: 'gemini', name: 'Gemini Models', windows: { '5h': { available: true, remaining: 0.90 } } },
      { id: '3p', name: 'Claude and GPT models', windows: { '5h': { available: true, remaining: 0.70 } } },
    ],
  };

  let reduxState = {
    modelQuotaApi: {
      queries: {
        all: {
          endpointName: 'getModelQuota',
          status: 'fulfilled',
          fulfilledTimeStamp: 900_000, // older than telemetrySnap -> telemetrySnap wins
          data: {
            groups: [
              { displayName: 'Gemini Models', buckets: [{ bucketId: 'gemini-5h', window: '5h', remaining: { case: 'remainingFraction', value: 0.95 } }] },
              { displayName: 'Claude and GPT models', buckets: [{ bucketId: '3p-5h', window: '5h', remaining: { case: 'remainingFraction', value: 0.80 } }] },
            ],
          },
        },
      },
    },
  };

  const subscribers = new Set();
  const fakeStore = {
    getState: () => reduxState,
    dispatch: () => {},
    subscribe: (fn) => {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
  };

  const cloudCalls = [];
  const fakeCloudSvc = {
    async retrieveUserQuotaSummary(forceRefresh) {
      cloudCalls.push(forceRefresh);
      return {
        response: {
          groups: [
            { displayName: 'Gemini Models', buckets: [{ bucketId: 'gemini-5h', window: '5h', remaining: { case: 'remainingFraction', value: 0.81 } }] },
            { displayName: 'Claude and GPT models', buckets: [{ bucketId: '3p-5h', window: '5h', remaining: { case: 'remainingFraction', value: 0.40 } }] },
          ],
        },
      };
    },
  };

  const sandbox = {
    document: doc,
    window: null,
    globalThis: null,
    navigator: { language: 'zh-CN' },
    location: { pathname: '/' },
    Node: function Node() {},
    Window: function Window() {},
    __agPrismWbHostRefs: { store: fakeStore, cloudCodeService: fakeCloudSvc },
    __agPrismTelemetry: { getLatestSnapshot: () => telemetrySnap },
    setTimeout,
    clearTimeout,
    setInterval: () => 1,
    clearInterval: () => {},
    Date, Math, Number, String, Boolean, Array, Object, Set, Map, WeakMap, RegExp, JSON, Promise, console,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(footerSrc, sandbox);

  const collectText = (node) => {
    if (!node) return '';
    if (typeof node === 'string') return node;
    return String(node.textContent || '') + (Array.isArray(node.children) ? node.children.map(collectText).join(' ') : '');
  };

  try {
    sandbox.__agPrismWbSidebarFooter.sync({ wbSidebarFooter: 'on', wbFolderStatus: 'off' });
    assert.equal(subscribers.size, 1, 'Footer must subscribe once to host Redux store');
    assert.equal(cloudCalls.length, 0, 'Idle mount must make 0 cloudCodeService calls');
    let ftText = collectText(doc.getElementById('ag-prism-wb-sidebar-footer'));
    assert.ok(ftText.includes('10%') && ftText.includes('30%'), `Expected fresher telemetrySnap (10% / 30%), got: ${ftText}`);

    // Host Redux receives a newer modelQuotaApi response -> immediately overrides stale telemetrySnap without waiting 60s TTL
    reduxState = {
      modelQuotaApi: {
        queries: {
          all: {
            endpointName: 'getModelQuota',
            status: 'fulfilled',
            fulfilledTimeStamp: 1_500_000,
            data: {
              groups: [
                { displayName: 'Gemini Models', buckets: [{ bucketId: 'gemini-5h', window: '5h', remaining: { case: 'remainingFraction', value: 0.88 } }] },
                { displayName: 'Claude and GPT models', buckets: [{ bucketId: '3p-5h', window: '5h', remaining: { case: 'remainingFraction', value: 0.58 } }] },
              ],
            },
          },
        },
      },
    };
    for (const fn of subscribers) fn();
    await new Promise((r) => setTimeout(r, 110));
    ftText = collectText(doc.getElementById('ag-prism-wb-sidebar-footer'));
    assert.ok(ftText.includes('12%') && ftText.includes('42%'), `Expected instant Redux quota update (12% / 42%), got: ${ftText}`);

    // Clicking sidebar quota bars opens popover and triggers passive cloudCodeService.retrieveUserQuotaSummary(false)
    const barsWrap = doc.getElementById('ag-prism-wb-sidebar-footer')?.querySelector('.ag-sb-bars-wrap');
    assert.ok(barsWrap, 'Sidebar quota bars wrap must exist');
    barsWrap.dispatchEvent({ type: 'click', stopPropagation() {} });
    await new Promise((r) => setTimeout(r, 90));
    assert.deepEqual(cloudCalls, [false], 'Popover open must call retrieveUserQuotaSummary(false) strictly non-force');
    ftText = collectText(doc.getElementById('ag-prism-wb-sidebar-footer'));
    assert.ok(ftText.includes('19%') && ftText.includes('60%'), `Expected passive cloud refresh update (19% / 60%), got: ${ftText}`);
  } finally {
    sandbox.__agPrismWbSidebarFooter.destroy();
    assert.equal(subscribers.size, 0, 'destroy() must unsubscribe cleanly from host Redux store');
  }
});

test('MetricsStore merges 3p summaryQuota with claude GetUserStatus by canonical family without duplicating Claude or overwriting real consumption with 1.0 placeholder', async (t) => {
  const { MetricsStore } = await import('../vendor/pulse-dashboard/sidecars/panel/store.mjs');
  const nowTs = Date.parse('2026-12-14T03:12:00.000Z');
  const future5hGem = '2026-12-14T07:12:03.000Z';
  const future5h3p = '2026-12-14T07:29:15.000Z';
  const future5hDummy = '2026-12-14T08:09:20.000Z';
  const futureWeek = '2026-12-21T02:29:15.000Z';

  const makePayload = (gemLiveFrac) => ({
    userStatus: {
      email: 'dev@example.test',
      cascadeModelConfigData: {
        clientModelConfigs: [
          { label: 'Gemini 4 Neon (High)', modelId: 'gemini-4-neon-high', quotaInfo: { remainingFraction: gemLiveFrac, resetTime: future5hGem } },
          { label: 'Claude Opus 5.5 (High)', modelId: 'claude-opus-5-5-high', quotaInfo: { remainingFraction: 1, resetTime: future5hDummy } },
          { label: 'Claude Sonnet 5.5 (High)', modelId: 'claude-sonnet-5-5-high', quotaInfo: { remainingFraction: 1, resetTime: future5hDummy } },
        ],
      },
    },
    quotaSummaryAt: nowTs - 90_000,
    quotaSummary: {
      groups: [
        {
          displayName: 'Gemini Models',
          buckets: [
            { bucketId: 'gemini-5h', window: '5h', remainingFraction: 0.978, resetTime: future5hGem, disabled: false },
            { bucketId: 'gemini-weekly', window: 'weekly', remainingFraction: 0.944, resetTime: futureWeek, disabled: false },
          ],
        },
        {
          displayName: 'Claude and GPT models',
          buckets: [
            { bucketId: '3p-5h', window: '5h', remainingFraction: 0.248, resetTime: future5h3p, disabled: false },
            { bucketId: '3p-weekly', window: 'weekly', remainingFraction: 0.624, resetTime: futureWeek, disabled: false },
          ],
        },
      ],
    },
  });

  let currentPayload = makePayload(0.983); // staler Gemini + fake 1.0 Claude
  const store = new MetricsStore({
    async discover() { return { pid: 1, mode: 'renderer-proxy' }; },
    async call(method) { return method === 'GetUserStatus' ? currentPayload : {}; },
  }, { background: null, transcripts: null });
  t.after(() => store.dispose());

  const origNow = Date.now;
  Date.now = () => nowTs;
  try {
    await store.refreshQuota(true);
    assert.equal(store.quota.length, 2, 'Must merge 3p and claude into single Claude/GPT pool (0 duplicate groups)');
    const gem = store.quota.find((g) => g.id === 'gemini');
    const cl = store.quota.find((g) => g.id === '3p' || g.id === 'claude');
    assert.equal(gem?.windows?.['5h']?.remaining, 0.978, 'Must not regress Gemini 5h to staler higher GetUserStatus remaining');
    assert.equal(cl?.windows?.['5h']?.remaining, 0.248, 'Must not overwrite real 3p 5h consumption with GetUserStatus 1.0 placeholder');
    assert.equal(cl?.windows?.weekly?.remaining, 0.624);

    // Real fresh consumption in GetUserStatus (0.65 < 0.978) still updates Gemini 5h immediately
    currentPayload = makePayload(0.65);
    await store.refreshQuota(true);
    assert.equal(store.quota.length, 2);
    assert.equal(store.quota.find((g) => g.id === 'gemini')?.windows?.['5h']?.remaining, 0.65);
    assert.equal(store.quota.find((g) => g.id === '3p' || g.id === 'claude')?.windows?.['5h']?.remaining, 0.248);
  } finally {
    Date.now = origNow;
  }
});

test('Antigravity v2.42 multi-device projects: wbProjects separates same-path remote machines, renders remote device badges & device filter pills, and focuses matching sidebar drop row', async () => {
  const collectText = (n) => {
    if (!n) return '';
    if (n.nodeType === 3) return String(n.textContent ?? n.data ?? '');
    const kids = Array.isArray(n.childNodes) && n.childNodes.length ? n.childNodes : (Array.isArray(n.children) ? n.children : []);
    return kids.length ? kids.map(collectText).join('') : String(n.textContent || '');
  };
  const makeTestDoc = () => {
    const { doc: d } = createSettingsMiniDom();
    d.addEventListener = () => {};
    d.removeEventListener = () => {};
    d.createElementNS = (_ns, tag) => d.createElement(tag);
    const origCreate = d.createElement.bind(d);
    d.createElement = (tag) => {
      const el = origCreate(tag);
      el.ownerDocument = d;
      Object.defineProperty(el, 'isConnected', {
        configurable: true,
        get() {
          let cur = el;
          while (cur) { if (cur === d.documentElement || cur === d.body) return true; cur = cur.parentElement; }
          return false;
        },
      });
      el.replaceChildren = (...nodes) => {
        el.children.length = 0;
        if (el.childNodes) el.childNodes.length = 0;
        for (const n of nodes) el.appendChild(n);
      };
      el.insertAdjacentElement = (pos, node) => {
        if (!el.parentElement) return null;
        if (node.parentElement) {
          const pi = node.parentElement.children.indexOf(node);
          if (pi >= 0) node.parentElement.children.splice(pi, 1);
        }
        node.parentElement = el.parentElement;
        node.parentNode = el.parentElement;
        const idx = el.parentElement.children.indexOf(el);
        if (pos === 'afterend' && idx >= 0) el.parentElement.children.splice(idx + 1, 0, node);
        else el.parentElement.children.push(node);
        return node;
      };
      return el;
    };
    return d;
  };

  const doc = makeTestDoc();
  doc.documentElement.setAttribute('data-ag-cs-lang', 'zh-CN');
  const rootEl = doc.createElement('div');
  rootEl.id = 'root';
  doc.body.appendChild(rootEl);

  const nav = doc.createElement('nav');
  nav.setAttribute('role', 'navigation');
  const autoBtn = doc.createElement('button');
  autoBtn.setAttribute('data-testid', 'automations-button');
  nav.appendChild(autoBtn);
  const listEl = doc.createElement('div');
  listEl.setAttribute('data-testid', 'conversation-list-sidebar');
  nav.appendChild(listEl);
  doc.body.appendChild(nav);

  const expandedIds = [];
  const mk242Row = (dropId, label, locId, machineTxt, isRemote) => {
    const row = doc.createElement('div');
    row.setAttribute('data-sidebar-section-drop-id', dropId);
    const cont = doc.createElement('div');
    cont.setAttribute('data-testid', 'project-header-container');
    const btn = doc.createElement('button');
    btn.setAttribute('data-testid', 'project-header');
    btn.setAttribute('data-project-label', label);
    btn.setAttribute('data-location-id', locId);
    btn.setAttribute('data-project-icon', isRemote ? 'remote_control' : 'folder');
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      expandedIds.push(dropId);
      btn.setAttribute('aria-expanded', 'true');
    });
    const mSpan = doc.createElement('span');
    mSpan.setAttribute('data-testid', 'project-header-machine');
    mSpan.textContent = ` \u00b7 ${machineTxt}`;
    btn.appendChild(mSpan);
    cont.appendChild(btn);
    row.appendChild(cont);
    listEl.appendChild(row);
    return btn;
  };

  const localId = '39471477-local-wb';
  const remoteLocId = 'rc~b48054e6-pc13-v2';
  const remoteId = `${remoteLocId}~f0de0ee3-remote-wb`;
  const remoteSoulId = `${remoteLocId}~9fa73d71-soul`;
  mk242Row(remoteId, 'Agy-Prism-Workbench', remoteLocId, 'devbox-remote', true);
  mk242Row(remoteSoulId, 'RemoteApp', remoteLocId, 'devbox-remote', true);
  mk242Row(localId, 'Agy-Prism-Workbench', 'local', '\u6b64\u7535\u8111', false);

  const fakeStore = {
    getState: () => ({
      trajectorySummaries: {
        summaries: {
          cLocal: { projectId: localId, lastModifiedTime: 2000, workspaces: ['file:///e%3A/Craft/AIInfra/Agy-Prism-Workbench'] },
          cRemote1: { projectId: remoteId, lastModifiedTime: 3000, workspaces: ['file:///e%3A/Craft/AIInfra/Agy-Prism-Workbench'] },
          cRemote2: { projectId: remoteSoulId, lastModifiedTime: 2500, workspaces: ['file:///e%3A/Company/Soul/RemoteApp'] },
        },
      },
      sidebarProjects: {
        projects: [
          { id: remoteId, name: 'Agy-Prism-Workbench', folderUris: ['file:///e%3A/Craft/AIInfra/Agy-Prism-Workbench'] },
          { id: remoteSoulId, name: 'RemoteApp', folderUris: ['file:///e%3A/Company/Soul/RemoteApp'] },
          { id: `${remoteLocId}~default-cli-project`, name: 'CLI Project', folderUris: [] },
          { id: localId, name: 'Agy-Prism-Workbench', folderUris: ['file:///e%3A/Craft/AIInfra/Agy-Prism-Workbench'] },
        ],
      },
    }),
  };
  rootEl.__reactContainer$test = {
    memoizedProps: { value: { store: fakeStore, core: { storageService: { get: () => null, store() {} } } } },
  };

  const sandbox = {
    document: doc,
    window: null,
    globalThis: null,
    navigator: { language: 'zh-CN' },
    localStorage: { getItem: () => null, setItem() {} },
    addEventListener() {},
    removeEventListener() {},
    setTimeout,
    clearTimeout,
    Date, Math, Number, String, Boolean, Array, Object, Set, Map, WeakMap, RegExp, JSON, Promise, console,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.__agPrismWbCall = (raw) => {
    const req = JSON.parse(raw);
    setTimeout(() => {
      sandbox.__agPrismWbWorkspace.receiveRpcResponse({ id: req.id, ok: true, projects: [], projectOrder: [] });
    }, 0);
  };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'vendor/wb-workspace/workbench-client.js'), 'utf8'), sandbox);
  sandbox.__agPrismWbWorkspace.sync({ wbProjects: 'on' });

  try {
    // Remote tint CSS rule present without fragile obfuscated classes
    const cssText = doc.getElementById('ag-prism-wb-css')?.textContent || '';
    assert.match(cssText, /\[data-project-icon="remote_control"\] \[data-testid="project-header-machine"\]/);

    const projNavBtn = doc.getElementById('ag-prism-wb-proj-nav');
    projNavBtn.click();
    await new Promise((r) => setTimeout(r, 25));

    const drawer = doc.getElementById('ag-prism-wb-proj-drawer');
    assert.ok(drawer, 'Projects drawer must open');
    const pdSelectBtn = drawer.querySelector('[data-testid="prism-wb-pd-device-select"]');
    assert.ok(pdSelectBtn, 'Projects drawer must mount matching multi-select device dropdown');
    assert.ok(collectText(pdSelectBtn).includes('此电脑'), 'Projects drawer device dropdown must default to 此电脑');

    // Default ['local'] shows local project only and hides redundant single-device badge
    let cards = drawer.querySelectorAll('.ag-cs-pd-card');
    assert.deepEqual(cards.map((c) => c.getAttribute('data-project-id')), [localId]);
    assert.equal(drawer.querySelectorAll('.ag-cs-pd-dev-badge').length, 0, 'Single-device selection hides redundant device badge on cards');

    // Open Projects drawer multi-select menu -> switch to 全部设备 (all 3 projects + device badges reappear!)
    pdSelectBtn.click();
    const pdMenu = doc.body.querySelector('[data-testid="prism-wb-pd-device-menu"]');
    assert.ok(pdMenu, 'Clicking Projects drawer device select must open multi-select popover');
    pdMenu.querySelector('[data-device-id="all"]').click();

    cards = drawer.querySelectorAll('.ag-cs-pd-card');
    assert.equal(cards.length, 3, 'Same-path local & remote Agy-Prism-Workbench must both survive deduplication while virtual remote CLI Project is excluded');

    const remoteWbCard = cards.find((c) => c.getAttribute('data-project-id') === remoteId);
    const localWbCard = cards.find((c) => c.getAttribute('data-project-id') === localId);
    assert.ok(remoteWbCard && localWbCard, 'Both remote and local Agy-Prism-Workbench cards must render');
    assert.equal(remoteWbCard.getAttribute('data-remote'), '1');
    assert.ok(collectText(remoteWbCard).includes('devbox-remote'), 'Remote card must display machine badge devbox-remote when viewing All Devices');
    assert.equal(remoteWbCard.querySelectorAll('[data-pd-action="open-dir"]').length, 0, 'Remote card must not expose local-disk Folder button');
    assert.equal(localWbCard.querySelectorAll('[data-pd-action="open-dir"]').length, 1, 'Local card keeps Folder action button');

    // Select single remote machine via multi-select menu -> 2 remote cards, redundant card badges hidden
    pdMenu.querySelector(`[data-device-id="${remoteLocId}"]`).click();
    cards = drawer.querySelectorAll('.ag-cs-pd-card');
    assert.deepEqual(cards.map((c) => c.getAttribute('data-project-id')), [remoteId, remoteSoulId]);
    assert.equal(drawer.querySelectorAll('.ag-cs-pd-dev-badge').length, 0, 'Selecting 1 remote machine hides redundant device badges on cards');

    // Clicking remote Agy-Prism-Workbench focuses the remote dropId row in sidebar (not local!)
    cards[0].click();
    assert.deepEqual(expandedIds, [remoteId]);
  } finally {
    sandbox.__agPrismWbWorkspace.destroy();
  }
});

test('Antigravity v2.42 Work & Chat multi-device filter: unified top device bar, two-way native toggleFilter sync, Work customize menu device submenu, and Chat standalone session filtering', async () => {
  const chatSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-chat/chat-client.js'), 'utf8');
  const { doc } = createSettingsMiniDom();
  const baseCreate = doc.createElement.bind(doc);
  doc.createElement = (tag) => {
    const el = baseCreate(tag);
    el.insertBefore = (node, ref) => {
      if (node.parentElement) node.parentElement.removeChild(node);
      node.parentElement = el;
      node.parentNode = el;
      const idx = ref ? el.children.indexOf(ref) : -1;
      if (idx >= 0) el.children.splice(idx, 0, node);
      else el.children.push(node);
      return node;
    };
    el.insertAdjacentElement = (pos, node) => {
      if (node.parentElement) node.parentElement.removeChild(node);
      const p = el.parentElement;
      if (!p) return node;
      node.parentElement = p;
      node.parentNode = p;
      const i = p.children.indexOf(el);
      if (pos === 'afterend' && i >= 0) p.children.splice(i + 1, 0, node);
      else if (pos === 'beforebegin' && i >= 0) p.children.splice(i, 0, node);
      else p.children.push(node);
      return node;
    };
    Object.defineProperty(el, 'nextSibling', {
      get() {
        if (!el.parentElement) return null;
        const i = el.parentElement.children.indexOf(el);
        return i >= 0 ? el.parentElement.children[i + 1] || null : null;
      },
    });
    Object.defineProperty(el, 'firstElementChild', {
      get() { return el.children[0] || null; },
    });
    Object.defineProperty(el, 'lastElementChild', {
      get() { return el.children[el.children.length - 1] || null; },
    });
    const origQsa = el.querySelectorAll.bind(el);
    el.querySelectorAll = (sel) => {
      const m = typeof sel === 'string' ? sel.match(/^a\[href\*="([^"]+)"\]$/) : null;
      if (m) return origQsa('a').filter((a) => String(a.getAttribute('href') || '').includes(m[1]));
      return origQsa(sel);
    };
    el.replaceChildren = (...nodes) => {
      el.children.length = 0;
      for (const n of nodes) el.appendChild(n);
    };
    el.contains = (target) => {
      let cur = target;
      while (cur) {
        if (cur === el) return true;
        cur = cur.parentElement;
      }
      return false;
    };
    return el;
  };
  doc.createElementNS = (_ns, tag) => doc.createElement(tag);
  doc.addEventListener = () => {};
  doc.removeEventListener = () => {};
  doc.documentElement.setAttribute('data-ag-cs-lang', 'zh-CN');

  const remoteLocId = 'rc~b48054e6-6046-4cfd-8e1c-988b46126f63-v2';
  const remoteMacId = 'rc~99112233-aaaa-bbbb-cccc-445566778899-v2';
  const rootEl = doc.createElement('div');
  rootEl.id = 'root';
  doc.body.appendChild(rootEl);

  const nav = doc.createElement('div');
  nav.setAttribute('role', 'navigation');
  nav.setAttribute('aria-label', 'Sidebar');
  const topHeader = doc.createElement('div');
  const nativeList = doc.createElement('div');
  nativeList.setAttribute('data-testid', 'conversation-list-sidebar');

  // Virtualized wrapper matching TanStack Virtualizer in Antigravity 2.42.0
  const virtWrap = doc.createElement('div');
  let pinShiftProp = '';
  virtWrap.style.setProperty = (k, v) => { if (k === '--ag-wb-pin-shift') pinShiftProp = v; };
  virtWrap.style.removeProperty = (k) => { if (k === '--ag-wb-pin-shift') pinShiftProp = ''; };

  const pinHdrWrap = doc.createElement('div');
  pinHdrWrap.setAttribute('data-sidebar-section-drop-id', 'pinned');
  const pinHdr = doc.createElement('div');
  pinHdr.setAttribute('data-testid', 'pinned-section-header');
  pinHdrWrap.appendChild(pinHdr);

  const mkVirtPinned = (cid, subtext, y) => {
    const w = doc.createElement('div');
    w.style.transform = `translateY(${y}px)`;
    const r = doc.createElement('div');
    r.setAttribute('data-testid', 'conversation-row-sidebar');
    r.setAttribute('data-cascade-id', cid);
    r.setAttribute('data-pinned', 'true');
    r.setAttribute('data-subtext', subtext);
    w.appendChild(r);
    return { wrapEl: w, rowEl: r };
  };
  const pinPc13 = mkVirtPinned(`${remoteLocId}~pinned-1`, 'devbox-remote', 24);
  const pinMac = mkVirtPinned(`${remoteMacId}~pinned-2`, 'macbook-pro', 70);
  const pinSpacer = doc.createElement('div');
  pinSpacer.style.transform = 'translateY(116px)';
  const mainHdrWrap = doc.createElement('div');
  mainHdrWrap.setAttribute('data-sidebar-section-drop-id', 'main-section-header');
  mainHdrWrap.style.transform = 'translateY(130px)';

  virtWrap.appendChild(pinHdrWrap);
  virtWrap.appendChild(pinPc13.wrapEl);
  virtWrap.appendChild(pinMac.wrapEl);
  virtWrap.appendChild(pinSpacer);
  virtWrap.appendChild(mainHdrWrap);
  nativeList.appendChild(virtWrap);

  // Mock native CustomizeSidebarMenu fiber (npe) with React-like batched async filterBy commit
  let stagedFilterBy = ['scheduled', 'plugins'];
  const npeProps = {
    showEnvironmentOptions: true,
    filterBy: stagedFilterBy,
    toggleFilter(id) {
      stagedFilterBy = stagedFilterBy.includes(id)
        ? stagedFilterBy.filter((x) => x !== id)
        : [...stagedFilterBy, id];
      queueMicrotask(() => { npeProps.filterBy = stagedFilterBy; });
    },
  };
  const npeFiber = {
    memoizedProps: npeProps,
    memoizedState: {
      memoizedState: [
        { id: 'local', kind: 'machine', label: 'This computer' },
        { id: remoteLocId, kind: 'machine', label: 'devbox-remote' },
        { id: remoteMacId, kind: 'machine', label: 'macbook-pro' },
        { id: 'cloud', kind: 'cloud', label: 'Remote' },
      ],
      next: null,
    },
    child: null,
    sibling: null,
  };
  const navFiber = { stateNode: nav, child: null, sibling: null, return: null };
  const listFiber = { stateNode: nativeList, return: navFiber, child: null, sibling: npeFiber };
  navFiber.child = listFiber;
  nativeList.__reactFiber$test = listFiber;

  // Mock open [data-testid="customize-sidebar-menu"] in Work mode
  const workMenu = doc.createElement('div');
  workMenu.setAttribute('data-testid', 'customize-sidebar-menu');
  const sortItem = doc.createElement('div');
  sortItem.setAttribute('data-testid', 'filter-sort-by');
  const archOnlyItem = doc.createElement('div');
  archOnlyItem.setAttribute('data-testid', 'customize-archived-only');
  archOnlyItem.setAttribute('aria-checked', 'false');
  workMenu.appendChild(sortItem);
  workMenu.appendChild(archOnlyItem);
  doc.body.appendChild(workMenu);

  const sep = doc.createElement('div');
  const footer = doc.createElement('div');
  footer.id = 'ag-prism-wb-sidebar-footer';
  nav.appendChild(topHeader);
  nav.appendChild(nativeList);
  nav.appendChild(sep);
  nav.appendChild(footer);
  doc.body.appendChild(nav);

  const fakeStore = {
    getState: () => ({
      sidebarProjects: {
        projects: [
          { id: 'local-p1', name: 'Agy-Prism-Workbench', folderUris: ['file:///e:/repo'] },
          { id: `${remoteLocId}~remote-p1`, name: 'RemoteApp', folderUris: ['file:///e:/soul'] },
        ],
      },
      trajectorySummaries: {
        summaries: {
          'chat-local-1': {
            summary: 'Local Standalone Chat',
            trajectoryMetadata: { projectId: 'outside-of-project', workspaces: [] },
            lastModifiedTime: { seconds: 1796285000 },
          },
          [`${remoteLocId}~chat-remote-1`]: {
            summary: 'Transformer And LLM Principles',
            trajectoryMetadata: { projectId: 'outside-of-project', workspaces: [] },
            lastModifiedTime: { seconds: 1796286000 },
          },
          [`${remoteMacId}~chat-mac-1`]: {
            summary: 'Swift Metal Shader',
            trajectoryMetadata: { projectId: 'outside-of-project', workspaces: [] },
            lastModifiedTime: { seconds: 1796287000 },
          },
        },
      },
      conversation: { localLastViewedTimes: {} },
    }),
    subscribe: () => () => {},
  };
  const fakeRouter = {
    state: { location: { pathname: '/c/code-1', search: {} } },
    navigate() {},
    subscribe: () => () => {},
  };
  rootEl.__reactFiber$test = {
    tag: 10,
    memoizedProps: { value: { store: fakeStore } },
    sibling: { tag: 10, memoizedProps: { value: fakeRouter } },
  };

  const sandbox = {
    document: doc,
    window: null,
    globalThis: null,
    location: { pathname: '/c/code-1', search: '' },
    navigator: { language: 'zh-CN' },
    localStorage: { getItem: () => null, setItem: () => {} },
    setTimeout,
    clearTimeout,
    URLSearchParams,
    console,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(chatSrc, sandbox);
  const api = sandbox.__agPrismWbChat;

  try {
    // 0) Workbench suite store & CSS support configurable wbRemoteAccent + pinned subtitle tinting
    const wbStore = require(path.join(ROOT, 'src/platform/workbench-suite-store.cjs'));
    assert.equal(wbStore.DEFAULT_WORKBENCH_SUITE_CONFIG.wbRemoteAccent, 'cyan');
    assert.equal(wbStore.normalizeSuiteConfig({ wbRemoteAccent: 'accent' }).wbRemoteAccent, 'accent');
    assert.equal(wbStore.normalizeSuiteConfig({ wbRemoteAccent: 'violet' }).wbRemoteAccent, 'violet');
    assert.equal(wbStore.normalizeSuiteConfig({ wbRemoteAccent: 'invalid' }).wbRemoteAccent, 'cyan');
    const wsSrc = fs.readFileSync(path.join(ROOT, 'vendor/wb-workspace/workbench-client.js'), 'utf8');
    assert.match(wsSrc, /\[data-cascade-id\^="rc~"\]\[data-subtext\] > div:nth-child\(2\) > div > span\{color:var\(--ag-wb-remote-sub/);
    assert.match(wsSrc, /html\[data-ag-wb-single-device="1"\].*\[data-testid="project-header-machine"\]\{display:none !important;\}/);
    assert.match(wsSrc, /prism-wb-pd-device-select/, 'Projects drawer must mount the matching multi-select device dropdown');
    assert.match(wsSrc, /prism-wb-pd-device-menu/, 'Projects drawer device dropdown must open the matching multi-select popover');

    // 1) Top Multi-Select Device Dropdown mounts under Work | Chat defaulting to "此电脑" (['local'], 1/3)
    const devBar = nav.querySelector('[data-testid="prism-wb-device-bar"]');
    assert.ok(devBar && devBar.hidden === false, 'Device dropdown wrapper must auto-show when >= 2 machines exist');
    let devSelectBtn = devBar.querySelector('[data-testid="prism-wb-device-select"]');
    assert.ok(devSelectBtn, 'Top device multi-select dropdown button must mount');
    assert.deepEqual(JSON.parse(JSON.stringify(api.getSelectedDevices())), ['local'], 'Default device filter must be local (此电脑)');
    assert.equal(devSelectBtn.textContent.includes('此电脑'), true);
    assert.equal(devSelectBtn.textContent.includes('1/3'), true);
    assert.equal(doc.documentElement.getAttribute('data-ag-wb-single-device'), '1', 'Default local single-device must hide redundant device names');
    assert.equal(pinPc13.rowEl.getAttribute('data-ag-wb-mach-sub'), '1', 'Pinned row with machine subtext must be tagged for single-device auto-hide');
    assert.equal(pinPc13.wrapEl.getAttribute('data-ag-wb-pin-hide'), '1', 'Non-matching remote pinned row must be truly hidden on default local boot');
    assert.equal(pinMac.wrapEl.getAttribute('data-ag-wb-pin-hide'), '1');
    assert.equal(pinHdrWrap.getAttribute('data-ag-wb-pin-empty'), '1', 'Empty pinned header must collapse while keeping customize button floating');
    assert.equal(pinShiftProp, '-130px', 'Virtualized Projects header must shift up seamlessly to Y=0');
    await Promise.resolve();
    assert.deepEqual(JSON.parse(JSON.stringify(npeProps.filterBy)), ['scheduled', 'plugins', 'env:local']);

    // 2) Open multi-select dropdown -> switch to "全部设备" ([], 3/3) -> all pinned rows & device names reappear, then re-select "此电脑"
    devSelectBtn.click();
    const devMenu = doc.body.querySelector('[data-testid="prism-wb-device-menu"]');
    assert.ok(devMenu, 'Clicking top device dropdown must open multi-select menu');
    devMenu.querySelector('[data-device-id="all"]').click();
    assert.deepEqual(JSON.parse(JSON.stringify(api.getSelectedDevices())), []);
    devSelectBtn = devBar.querySelector('[data-testid="prism-wb-device-select"]');
    assert.equal(devSelectBtn.textContent.includes('全部设备'), true);
    assert.equal(devSelectBtn.textContent.includes('3/3'), true);
    assert.equal(doc.documentElement.getAttribute('data-ag-wb-single-device'), null);
    assert.equal(pinPc13.wrapEl.getAttribute('data-ag-wb-pin-hide'), null);
    await Promise.resolve();
    assert.deepEqual(JSON.parse(JSON.stringify(npeProps.filterBy)), ['scheduled', 'plugins']);

    devMenu.querySelector('[data-device-id="local"]').click();
    assert.deepEqual(JSON.parse(JSON.stringify(api.getSelectedDevices())), ['local']);
    assert.equal(doc.documentElement.getAttribute('data-ag-wb-single-device'), '1');
    await Promise.resolve();
    assert.deepEqual(JSON.parse(JSON.stringify(npeProps.filterBy)), ['scheduled', 'plugins', 'env:local']);

    // 3) Multi-select second machine (macbook-pro) in open dropdown -> 2 of 3 selected!
    // Device names reappear (single-device removed), pinMac un-hides & shifts up by -46px (since pinPc13 above it is hidden)!
    devMenu.querySelector(`[data-device-id="${remoteMacId}"]`).click();
    assert.deepEqual(JSON.parse(JSON.stringify(api.getSelectedDevices())), ['local', remoteMacId]);
    assert.equal(doc.documentElement.getAttribute('data-ag-wb-single-device'), null, 'Multi-selecting 2 devices must show device names again');
    assert.equal(pinHdrWrap.getAttribute('data-ag-wb-pin-empty'), null);
    assert.equal(pinPc13.wrapEl.getAttribute('data-ag-wb-pin-hide'), '1');
    assert.equal(pinMac.wrapEl.getAttribute('data-ag-wb-pin-hide'), null);
    assert.equal(pinMac.wrapEl.style.marginTop, '-46px', 'Second pinned row shifts up by hidden first row height');
    assert.equal(pinShiftProp, '-46px');
    await Promise.resolve();
    assert.deepEqual(JSON.parse(JSON.stringify(npeProps.filterBy)), ['scheduled', 'plugins', 'env:local', `env:${remoteMacId}`]);

    // 4) Top device dropdown exclusively owns device scope (no duplicate device items in Work customize menu or Chat filter menu, and no false blue dot on Chat filter button!)
    assert.equal(workMenu.querySelector('[data-testid="prism-wb-work-env-filter"]'), null, 'Work customize menu must not inject duplicate device row');
    const chatTabBtn = nav.querySelector('button[data-mode-btn="chat"]');
    chatTabBtn.click();
    const pane = nav.querySelector('[data-testid="prism-wb-chat-pane"]');
    const chatFilterBtn = pane.querySelector('[data-testid="prism-wb-chat-filter-btn"]');
    assert.ok(chatFilterBtn, 'Chat filter button must render');
    assert.equal(chatFilterBtn.getAttribute('data-filtered'), null, 'Chat filter button must not light up blue dot merely because device scope is filtered');
    chatFilterBtn.click();
    const chatFilterMenu = doc.body.querySelector('[data-testid="prism-wb-chat-filter-menu"]');
    assert.ok(chatFilterMenu, 'Chat filter popover must open');
    assert.equal(chatFilterMenu.querySelector('[data-testid="prism-wb-chat-device-opt"]'), null, 'Chat filter popover must not duplicate top device options');
    chatFilterBtn.click();
    let chatRows = pane.querySelectorAll('.ag-wb-chat-row-wrap');
    assert.deepEqual(
      chatRows.map((r) => r.getAttribute('data-cascade-id')).sort(),
      ['chat-local-1', `${remoteMacId}~chat-mac-1`].sort(),
      'Chat mode must filter standalone conversations to the 2 selected machines'
    );

    // 5) Checking the 3rd machine (devbox-remote) selects all 3 -> auto-normalizes back to 全部设备 ([])!
    api.toggleDeviceFilter(remoteLocId);
    assert.deepEqual(JSON.parse(JSON.stringify(api.getSelectedDevices())), []);
    assert.equal(api.getDeviceFilter(), 'all');
    await Promise.resolve();
    assert.deepEqual(JSON.parse(JSON.stringify(npeProps.filterBy)), ['scheduled', 'plugins']);
    assert.equal(pane.querySelectorAll('.ag-wb-chat-row-wrap').length, 3);
  } finally {
    api.destroy();
  }
});
