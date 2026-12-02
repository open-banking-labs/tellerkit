# 提交信息与 PR 标题规范

> 目标：标题说清「改了什么行为」，正文说清「为什么 / 代价 / 验证」。
> 机器可判部分由 `tools/check-commit-msg.mjs` 强制；只约束未来提交与 PR 标题，历史不动。

## 格式

```text
<type>(<scope>): <summary>

<why / 行为变化 / 风险>

Refs: #123
```

## type 与 scope

- type（白名单）：feat fix perf refactor docs test build ci chore revert。
- scope（白名单）：core shell ipc menu tx replay reversal journal remote pkg update gate docs deps ci。
- 没有贴切的 scope 就写 `type: ...`；禁止自造 scope（如 tools、obs、ledger、backlog、shell-ui）。

## 标题规则（每条都能回答「为什么不合格」）

- ≤72 显示列，中文/全角按 2 列；GitHub 追加的 ` (#123)` 不计入。
- 动词开头，描述行为变化；句末不加 `。` / `.`。
- 不进工单号/阶段号：`P1-3` `P0-5` `S-02` `A-06` 等放正文或 `Refs:`。
- 一条提交只做一件事；多主题拆成多条提交 / 多个 PR。
- 禁止过程词：收口、收尾、补齐、接进、落地、顺手、一下，以及「大概 / 应该是 / 终于」等揣测词；单独的「补」也不要（`补充` / `补丁` 除外）。
- 不写「补充」「修两处可疑」这类只有作者知道改了什么的表述；用可观察结果命名。

## 正文与 footer

- 头部后空一行再写正文；行宽 ≤100 显示列。
- 正文写 why、影响面、回滚/风险、验证命令与 exit code；不逐文件复述 diff。
- `feat` / `fix` 建议带正文；其余类型在行为有变化时也要写。
- footer：`Refs: #123`；涉及契约提案加 `Changes: changes/020-xxx.md`；协作者用 `Co-authored-by:`。

## squash / PR 规则

- 本项目 squash merge：**PR 标题 = 未来的 commit 标题**，写 PR 标题时按上面全部规则走。
- GitHub 自动追加的 ` (#80)` 允许；不要自己在标题里编 PR 号或阶段号。
- PR 正文会成为 commit 正文：`改了什么` / `关联` / `自查` / `风险` 按本规范写，不贴 diff。
- 本地提交走 `commit-msg` 钩子；PR 标题可用 `--subject` 单独检查。CI 在 PR 上校验标题（gate.yml）。

## 五个真实反例（历史标题 → 建议）

1. `修两处可疑：端点超时没生效 + 演示开关在正式构建可用`（f2af888）— 多主题 + 模糊指代；拆：`fix(remote): 端点超时按契约生效` / `fix(shell): release 构建禁用演示开关`。
2. `P2 收尾：审计 / 剪贴板 / 外设白名单 / 脚手架 / 轨迹门禁`（ccaf5b7）— 过程词 + 五主题；拆：`feat(journal): 审计日志追加写入` / `feat(gate): 剪贴板与外设白名单校验` / `chore(gate): 轨迹门禁改为真裁决`。
3. `feat(shell): 结构化日志/请求追踪/灰度急停（P1-3 收口）`（40fce02）— 阶段号 + 过程词 + 三主题；拆：`feat(shell): 结构化日志按大小轮转并脱敏` / `feat(ipc): 命令层贯穿 request_id` / `feat(update): 灰度急停优先于通道与版本策略`。
4. `冲正接进主壳：超时不再报"拒绝"，改为待冲正`（859b944）— 过程词 + 行为藏在冒号后；改：`fix(reversal): 超时结果标为待冲正，不再误报拒绝`。
5. `docs: 补 CI 与测试徽章`（1a10b5b）— 口语动词，不说明行为；改：`docs: 增加 CI 与测试徽章`。

## 历史不动

- 不 rewrite main：45 个 PR 引用与所有 clone 都依赖现有 hash，`main` 受保护且禁止 force push。
- 54 条的「旧 → 新」建议只在 [审计报告](reviews/commit-message-audit-2026-12-02.md) 展示，供未来 PR 标题参考。
