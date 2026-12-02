# 交接操作手册（现行）

> 只收「换机器/换会话仍然有效」的操作知识。历史 PR 栈、完成度快照、逐条执行记录不在这里；
> 证据留在 [project-backlog.md](project-backlog.md)（2026-11 历史快照）与 [archive/README.md](archive/README.md)。

## 唯一真相源与分支

1. Git 远端是跨机器的唯一真相源：会话上下文、压缩摘要、worktree、`/tmp`、本机 `git config` 都不随仓库走。
2. `main` 受保护：改动走 `feat/` `fix/` `chore/` `docs/` 分支 + PR；不直推、不 force push。
3. 合并裁决 = CI required checks（test / clippy / bindings / build / gate 全绿）；本地 gate 只是静态预检。
4. 契约是只读区：缺字段/命令先写 `changes/` 提案，等人批准；不改契约迎合实现。

## 本机与构建机

5. **不在本机跑 cargo**：编译/测试一律 `bash scripts/remote-build.sh '<cmd>'`；远端需先 `source $HOME/.cargo/env`，本机没有 `timeout`。
6. 本地只跑 node 门禁：`node tools/check-{boundaries,contracts,tasks,ai-rules,trajectory,bank-names,version,module-depth}.mjs`；模块深度加 `--strict`。
7. 安装 hooks：`git config core.hooksPath .githooks`；pre-commit 只跑银行名检查，可手跑 `node tools/check-bank-names.mjs` 兜底。
8. 远端 `rsync -az` **保留 mtime**：切分支/换机器验证前先 `touch` 改过的源文件，否则 cargo 误判为最新、报假的旧错误。
9. 构建机是单一路径 `tailscale-seoul:~/build/tk-work`：并行 agent **不能同时跑 remote-build**（`--delete` 会互相删文件）；本地 gate 可各 worktree 独立跑。

## 开工前检查

10. `git fetch --all` → 确认目标分支/pr；不要只看 `main`。
11. 待办从 [docs/backlog.md](backlog.md) 进，一次只做一个 ID。
12. 读最近的 `AGENTS.md` → 相关 `contracts/` 条目 → 任务 spec/tasks；一次一个文件/trait/页面，新增 >300 行退回重拆。
13. 改 Rust 后跑 `npm run bindings`；跨语言类型只来自 `generated/`，禁止手写 `contracts.ts`。
14. 门禁失败不自动重试：一次失败 → 一次分析 → 一次人工决策；不声称「测试已通过」，只报命令 + exit code。
