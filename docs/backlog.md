# 待办台账索引（入口，不是副本）

> 只做导航：状态与验收标准留在各台账；本文件不复制细项，也不是新需求的登记处。

| 台账 | 条目 | 当前状态 | 什么时候读 |
|---|---|---|---|
| [ui-ux-backlog.md](ui-ux-backlog.md) | UX-01…19（19 条）+ B1…B7（7 条 blocked） | 全部 `pending`；P0 从 UX-01 起 | 改界面/交互前，按 ID 取证据、改哪里、停手条件 |
| [ai-leverage-backlog.md](ai-leverage-backlog.md) | AI-01…AI-11 | 全部 `pending`；P0 从 AI-01 起 | 改派发/门禁/证据链前，按 ID 取验收口径 |
| [project-backlog.md](project-backlog.md) | 2026-11 历史基线（P0-1…P2-2、批次与去重） | 快照；§5 的阻塞与待批准仍有效 | 判断项目级优先级、找契约/人工决策阻塞时 |
| [reviews/architecture-review-backlog.md](reviews/architecture-review-backlog.md) | 历史评审细项（A/B/C/D、M1–M4，在 `docs/reviews/`） | 快照；不要直接照它开工 | 追细项证据与 ID 映射；先看 [production-readiness.md](production-readiness.md) |

## 怎么用

1. 一次只取一个 ID；细节点 ID 回原文件看「证据 / 改哪里 / 怎么判绿 / 停手条件」。
2. 索引不复制验收标准；状态与数字以原台账为准，冲突时重新测现状。
3. 新需求先写 TODO / `changes/` 提案，不往索引里塞条目。

## 建议顺序

- 项目级 P0 优先：先读 project-backlog §5 清阻塞，再进专项台账。
- UI：UX-01 → 04 → 02 → 03 → 05 → 06 → …；B 组先写提案，不挡主线。
- AI：AI-01 / AI-02 可并行，不依赖界面线。
