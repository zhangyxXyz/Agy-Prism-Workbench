// L3 Unified Fail-Closed RPC Dispatcher for Prism Workbench Suite (__agPrismWbCall)
import { createRequire } from 'node:module';
import { serializeJsonForEval } from './fs-atomic.mjs';
import { buildOverviewSnapshotAsync, openLocalWorkspaceDir, revealLocalPath, openLocalPath, readAgentsFile, saveAgentsFile } from '../../vendor/wb-overview/overview-service.mjs';
import {
  listProjects,
  saveProjectOrder,
  addProject,
  removeProject,
  readProjectAgentsMd,
  saveProjectAgentsMd,
  createLocalSkill,
} from '../../vendor/wb-workspace/workbench-service.mjs';

const require = createRequire(import.meta.url);
const agentRules = require('../platform/workbench-agent-rules.cjs');
const suiteStore = require('../platform/workbench-suite-store.cjs');

const WB_MAX_PAYLOAD_BYTES = 192 * 1024;

export async function handleWorkbenchSuiteBinding(
  rpc,
  entry,
  payload,
  executionContextId,
  { isTrustedHostContext, sendFireAndForgetEval } = {}
) {
  if (typeof isTrustedHostContext !== 'function' || typeof sendFireAndForgetEval !== 'function') {
    return;
  }
  const expectedDocGen = typeof entry?.sidebarDocument === 'number' ? entry.sidebarDocument : null;
  const expectedContext =
    typeof executionContextId === 'number' ? entry?.contextFrames?.get?.(executionContextId) : undefined;
  const checkCtx = () =>
    isTrustedHostContext(entry, executionContextId, expectedDocGen, {
      expectedContext,
      stopped: Boolean(rpc.channelOrchestrator && !rpc.channelOrchestrator.isRunning?.()),
    });
  if (!checkCtx()) return;

  if (
    typeof payload !== 'string' ||
    payload.length > WB_MAX_PAYLOAD_BYTES ||
    Buffer.byteLength(payload, 'utf8') > WB_MAX_PAYLOAD_BYTES
  ) {
    return;
  }

  let parsed;
  try {
    parsed = JSON.parse(payload);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;

  const id = typeof parsed.id === 'string' ? parsed.id.slice(0, 64) : '';
  const action = typeof parsed.action === 'string' ? parsed.action.trim() : '';
  const params = parsed.params && typeof parsed.params === 'object' && !Array.isArray(parsed.params)
    ? parsed.params
    : {};

  let result = { ok: false, error: `unknown_action:${action}` };
  try {
    if (action === 'suite-get-config') {
      result = { ok: true, config: suiteStore.readWorkbenchSuiteConfig(), host: agentRules.inspectWorkbenchHostIntegrations() };
    } else if (action === 'suite-patch-config') {
      const nextCfg = suiteStore.patchWorkbenchSuiteConfig(params.patch || params);
      result = { ok: true, config: nextCfg };
      try { await rpc.invokeBroadcastConfigRefresh?.(); } catch {}
    } else if (action === 'rules-status') {
      result = { ok: true, ...agentRules.inspectWorkbenchHostIntegrations() };
    } else if (action === 'rules-toggle') {
      result = params.enabled ? agentRules.applyAgentsRule() : agentRules.removeAgentsRule();
    } else if (action === 'step-unlock-toggle') {
      result = params.enabled ? agentRules.applyStepUnlock() : agentRules.removeStepUnlock();
    } else if (action === 'cli-statusline-toggle') {
      result = params.enabled ? agentRules.applyCliStatusline() : agentRules.removeCliStatusline();
    } else if (action === 'overview-snapshot') {
      result = await buildOverviewSnapshotAsync(params);
    } else if (action === 'overview-open-dir') {
      result = openLocalWorkspaceDir(params);
    } else if (action === 'overview-reveal-path') {
      result = revealLocalPath(params);
    } else if (action === 'overview-open-path') {
      result = openLocalPath(params);
    } else if (action === 'overview-agents-read') {
      result = readAgentsFile(params);
    } else if (action === 'overview-agents-save') {
      result = saveAgentsFile(params);
    } else if (action === 'projects-list') {
      result = listProjects();
    } else if (action === 'projects-reorder') {
      result = saveProjectOrder(params);
    } else if (action === 'projects-add') {
      result = addProject(params);
    } else if (action === 'projects-remove') {
      result = removeProject(params);
    } else if (action === 'projects-read-agents') {
      result = readProjectAgentsMd(params);
    } else if (action === 'projects-save-agents') {
      result = saveProjectAgentsMd(params);
    } else if (action === 'skills-create') {
      result = createLocalSkill(params);
    } else if (action === 'sidebar-roots-get' || action === 'sidebar-roots-set' || action === 'sidebar-roots-pick') {
      const svc = await rpc.channelOrchestrator?.ensureSidebarService?.();
      if (!svc) {
        result = { ok: false, error: 'sidebar_service_unavailable' };
      } else if (action === 'sidebar-roots-pick') {
        result = await svc.pickFolder(params);
      } else {
        const rpcAct = action === 'sidebar-roots-get' ? 'get-storage-roots' : 'set-storage-roots';
        const r = await svc.handleRpcAction(rpcAct, params);
        result = {
          ok: Boolean(r && r.ok),
          ...(r && r.result ? r.result : {}),
          ...(r && r.error ? { error: r.error.message || String(r.error) } : {}),
        };
      }
    }
  } catch (err) {
    result = { ok: false, error: String(err && err.message || err).slice(0, 200) };
  }

  const envelope = Object.assign({ id }, result);
  if (!checkCtx()) return envelope;

  const replyExpr = `(() => {
    const r = ${serializeJsonForEval(envelope)};
    for (const k of ['__agPrismWbSettingsUi', '__agPrismWbOverview', '__agPrismWbWorkspace']) {
      try { (window[k] || globalThis[k])?.receiveRpcResponse?.(r); } catch {}
    }
  })()`;
  await sendFireAndForgetEval(entry.session, replyExpr, executionContextId, 2000);
  return envelope;
}
