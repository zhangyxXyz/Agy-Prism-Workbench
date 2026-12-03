# ADR-008: 解除上游二次演进中的单文件大小与函数长度硬上限

- **状态 / Status**: Accepted (Maintainer Approved)
- **守护铁律**: [`AGENTS.md`](../../AGENTS.md) 四/五 · **门禁**: [`architecture-fitness.test.mjs`](../../test/gates/architecture-fitness.test.mjs)

## 背景 / Context
本仓是在上游 Obsidian Prism 基础上持续叠加工作台功能的二次开发分支。原先 Law 2 对新建模块卡死 `800` 行 / `40 KB`、对既有上游文件卡死 `LEGACY_SIZE_RATCHET + 60 行 / 4 KB`，在正常叠加功能或修补上游文件时，会迫使开发者为了过机械尺寸锁而强行拆分零碎文件或压行丑化，反而制造无意义 diff、抬高与上游同步的合并冲突成本。

## 决策 / Decision
1. **解除死板的单文件行数、字节数与单函数长度硬卡**：在 [`architecture-fitness.test.mjs`](../../test/gates/architecture-fitness.test.mjs) 的 Law 2 仅保留 `2 MB` 防误提交二进制/超大文本资源的兜底护栏，不再因正常业务增长触发行数/字节报错；
2. **以架构清晰度取代机械行数阈值**：除非确实出现架构冗余、职责明显混杂或性能/安全问题，否则不为凑行数强行拆文件或拆函数，优先保持最小、清晰、上游友好的 diff；
3. **其余核心红线 100% 保持锁定**：零运行期外依赖、DAG 无环、0 `innerHTML`、0 `:has(`、AV 零红线、CDP 白名单、300Hz 体验红线、9 语种与 Ch1 首屏预算门禁一律不放松。

## 为什么绝不能改回去 / Why Never Revert
避免机械行数锁诱发过度碎片化拆分与压行丑化，让重构只服务于真实的架构去冗余与可维护性。
