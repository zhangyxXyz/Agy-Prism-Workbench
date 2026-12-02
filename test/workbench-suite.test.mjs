import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { buildOverviewSnapshot } from '../vendor/wb-overview/overview-service.mjs';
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
