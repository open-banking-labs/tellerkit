# 021 只读文档的事实口径：沙箱现状与旧路径

## 主题

只读区里同一类问题：**文档停留在迁移前的事实**，导致按文档工作的 AI 得出错误结论。
本提案只覆盖文档措辞，不改代码、不改契约、不删历史证据。拆分与否由负责人决定。

状态：已按负责人 2026-12-02 授权应用（会话记录）。

## 应用记录（2026-12-02）

- 已应用：`docs/constitution.md` 第 2 条路径 `crates/tellerkit-core` → `packages/core`，其余文字不动。
- 已应用：`docs/constitution.md` 第 7 条沙箱行改为「已落地的受限 iframe 沙箱 + 非安全边界 + 服务端每次请求独立判定」，链接 `docs/security-boundary.md` §4.5；减法优先原意不变，不为假想需求做进程级隔离。
- 已应用：`docs/adr/0005-snapshot-lifecycle.md` 末尾追加 ADR-0006 迁移路径追记，原文不改写。
- 已应用：`docs/adr/0001-tauri-as-shell.md` 末尾追加 `npm run bindings` 生成类型、手写 `src/contracts.ts` 已由 ADR-0007 废止的追记，原文不改写。
- 本状态行与清单随提案一并更新；以下分析与风险保留原样，供追溯。

## 冲突一：iframe 沙箱

- `docs/constitution.md:84`：「ES module 加载（不做 iframe 沙箱，直到出现不可信第三方包）」。
- `README.md:35`：「业务包：独立签名容器 + iframe 沙箱｜完成」；
  `docs/security-boundary.md:81-93`：`sandbox="allow-scripts"` 已落地，列出实测边界与三项白名单；
  `docs/security-boundary.md:95-99` 明确「仍然同进程，侧信道未防」；
  `packages/core/src/...` 之外，`apps/shell/src/platform/sandbox.ts:1-24` 是现行实现注释。
- `docs/ai-leverage-backlog.md` 已记录该冲突，仍未裁决。

建议把宪法第 7 条该行改为：

> - ES module 加载 + 受限 iframe 沙箱（已落地）；沙箱只挡 DOM/网络/能力面，**不是安全边界**，
>   权限仍由服务端每次请求独立判定（见 `docs/security-boundary.md` §1、§4.5）。

保留第 7 条「减法优先」的意图：不为假想需求加进程隔离；需要进程级隔离时另写 ADR。

## 冲突二：旧目录路径

- `docs/constitution.md:26`：`crates/tellerkit-core` 不得依赖 tauri。实际布局是 `packages/core`
  （`docs/adr/0006-monorepo-layout.md:21-31`、`docs/archive/PLAN-2026-11.md:510-512`、`README.md:82`）。
- `docs/adr/0005-snapshot-lifecycle.md:35`：「实现位置」仍指 `crates/tellerkit-core` 与 `src-tauri/src/lib.rs`。
- `docs/adr/0001-tauri-as-shell.md:28`、`apps/shell/src-tauri/AGENTS.md:22` 仍要求手写 `src/contracts.ts`；
  `docs/adr/0007-contracts-as-code.md:9,22` 已明令删除/禁止回流，`apps/shell/src/AGENTS.md:21-22` 也写「类型来自 `generated/`」。
- `docs/adr/0006-monorepo-layout.md:25` 的「原 crates/tellerkit-core」是迁移记录，**不是错误**，保留原文。
- `changes/README.md:25` 同样出现旧路径；提案目录只读，只登记，不改。

建议：`docs/constitution.md:26` 改为 `packages/core`；ADR-0005 的「实现位置」追加一行
「路径已按 ADR-0006 迁移为 `packages/core` / `apps/shell/src-tauri`」，不重写历史正文；
宪法第 2 条同步去掉对 `src/` 的旧写法（若需要，另附准确路径）。

## 影响面

- 只读区：`docs/constitution.md`、`docs/adr/0001`、`docs/adr/0005`、`changes/README.md`（后两者需负责人决定是否追记）。
- 非只读区已同步：`README.md`、`docs/ai-leverage-backlog.md`、`apps/shell/src-tauri/AGENTS.md`（已同步，非只读区）。
- 不改门禁口径、不改权限边界、不改 fail-closed 语义；只让文档与现行代码一致。

## 风险

1. 若只改宪法而保留「沙箱不是安全边界」的限定语缺失，可能被误读为「包已被完全隔离」——必须同时链接安全边界文档。
2. ADR 是决策留痕：只追加迁移说明，不改写历史结论；否则将来无法追溯「当时为什么那样定」。
3. 未获批准前，AI 仍按旧宪法执行；`docs/ai-leverage-backlog.md` 的冲突条目继续有效。
