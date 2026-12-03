# ADR-007: dev 分支上游友好型尺寸缓冲 (Dev Fork Ratchet Slack)

- **状态 / Status**: Accepted (Maintainer Approved)
- **守护铁律**: [`.github/ARCHITECTURE.md`](../../.github/ARCHITECTURE.md) 铁律 ② ④ · **门禁**: [`architecture-fitness.test.mjs`](../../test/gates/architecture-fitness.test.mjs) / [`bundle-budget.test.mjs`](../../test/gates/bundle-budget.test.mjs)

## 背景 / Context
本仓 `dev` 分支基于上游 `main` 二次演进。上游 `LEGACY_SIZE_RATCHET` 与部分通道预算（如 `homeStudio` 仅剩 9 B 余量）紧贴上游原文件字节数锁定；在 `dev` 上合入少量正常 bugfix 或性能优化时，若为硬挤进字节锁而压扁排版、改短变量名，会制造数百行无意义 diff，导致后续合并 `upstream/main` 时大面积冲突。

## 决策 / Decision
1. **保持安全、架构、300Hz 体验与 Ch1 `< 390,000 B` 红线 100% 不松**（Law 1 / 3 / 4 / 6 / 7 / 9–13 / Perf Fitness 1–8 原封不动）；
2. 在 [`architecture-fitness.test.mjs`](../../test/gates/architecture-fitness.test.mjs) 独立声明 `DEV_FORK_LEGACY_SLACK_LINES = 60` / `DEV_FORK_LEGACY_SLACK_BYTES = 4096`（不改上游 `LEGACY_SIZE_RATCHET` 原表，保持上游合并零冲突），并将新模块上限设为 `900` 行 / `48 KB`；
3. 在 [`src/channels/registry.cjs`](../../src/channels/registry.cjs) 将 `homeStudio` 预算由 `56 KB` 微调至 `58 KB`，并将 [`conv-entry-scroll-pin.test.mjs`](../../test/conv-entry-scroll-pin.test.mjs) 的 Ch1 断言与 W6 棘轮（`389,200 B`）对齐。

## 为什么绝不能改回去 / Why Never Revert
杜绝“为了过字节棘轮而丑化压行”，确保所有上游共有文件维持外科手术级最小可读 diff，同时仍以受控上界防止真实模块腐化与膨胀。
