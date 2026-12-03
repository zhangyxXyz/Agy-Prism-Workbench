import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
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

test('Stages 3-6: Ch30-Ch34 channels register in CHANNEL_REGISTRY and guarantee 0 B when off', () => {
  const ids = ['wbStream', 'wbSidebarFooter', 'wbOverview', 'wbWorkspace', 'wbSettingsUi'];
  for (const id of ids) {
    const ch = cdp.findChannel(id);
    assert.ok(ch, `Channel ${id} must be registered`);
    assert.ok(ch.channelNumber >= 30, `Channel ${id} must use slot >= 30`);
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
  };
  for (const id of ['wbStream', 'wbSidebarFooter', 'wbOverview', 'wbWorkspace']) {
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
  assert.doesNotMatch(overviewSrc, /\.ag-ov-card\{[^}]*backdrop-filter:/, 'overview cards avoid repeating GPU backdrop-filter layers');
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
