# 提交信息审计（2026-12-02）

> 范围：`main` 上 54 条提交（HEAD `40fce02`）。只出「旧 → 新」建议，**不执行 rewrite**。

## 0. 数据源与边界

- 首轮 Claude 会话读不到 `git log`，用 `.git/logs/HEAD` 拼过一版表，52/54 与 `main` 对不上（混入了已 squash 的分支提交）。**本表由接管方用真实 `git log` 重做**，hash 与标题以 `main` 为准。
- `(#NN)` 是 GitHub squash 自动追加的，表中不展示；它不算标题内容，也不受 72 列限制。
- 统计口径：头部合规 = `^(type)(\(scope\))?: `；多主题 = 标题用 `+ / 、 ，` 串起两个以上独立行为（启发式）；阶段号 = `P\d`、`W\d`、`S-\d\d` 等；口语 = 收口/收尾/接进/落地/补齐/补/可疑/给人看/一步到位。
- 正文统计来自 `%b`：54 条中 4 条无正文，10 条只有 `Co-authored-by`。

## 1. 统计

| 项 | 数量 | 说明 |
|---|---:|---|
| 提交总数 | 54 | `main` |
| 头部符合 Conventional Commits | 23 | 剩下 31 条没有 `type(scope):` |
| 标题多主题 | 28 | 启发式，含「A + B」「A，B，C」 |
| 标题带阶段/工单号 | 16 | `P1-3`、`P2 收尾`、`W4`、`T-11` 等 |
| 标题含口语/过程词 | 17 | 「收口/接进/落地/补/可疑/给人看」 |
| 无正文 | 4 | 复杂改动也应有 why/风险 |
| 建议拆分 | 18 | 见下表「拆：」 |

**结论**：不是全盘不专业——最近 30 条已大体是 `type(scope):`；问题集中在 11 月 25–26 日的 squash 提交：**一条塞三件事、阶段号进标题、过程词代替行为**。

## 2. 问题分类（真实例子）

| 类别 | 例子 | 为什么不合格 |
|---|---|---|
| 多主题塞一条 | `e6ca4da` 命令层异步化、会话拆锁、稳态网络调用放锁 | 回滚、评审、查 blame 时无法只挑一件事 |
| 阶段号进标题 | `ccaf5b7` P2 收尾：审计 / 剪贴板 / 外设白名单 / 脚手架 / 轨迹门禁 | 阶段号是内部排期，半年后无人能还原 |
| 过程词代替行为 | `a4444d7` P3.5：把重放调度接进引擎 | 「接进」不是可观察结果；应说「引擎内启动重放调度」 |
| 只有作者懂的指代 | `f2af888` 修两处可疑：端点超时没生效 + 演示开关在正式构建可用 | 「可疑」不是信息；两件事应拆 |
| 无 type/scope | `859b944` 冲正接进主壳：超时不再报"拒绝"，改为待冲正 | 无法按类型过滤 changelog，也无法机器校验 |
| 句子像聊天 | `155e0fa` README 给人看，AI 走逐级下发的阅读链 | 主语是「给人看」，不是「改了什么」 |

## 3. 建议对照（54 条）

> 「拆：」按标题所示主题给出，落地时以 diff 为准；这是一张校准表，不是 rewrite 脚本。

| hash | 旧标题 | 建议标题 | 问题 |
|---|---|---|---|
| 40fce02 | feat(shell): 结构化日志/请求追踪/灰度急停（P1-3 收口） | 拆：feat(shell): 结构化日志按大小轮转并脱敏 / feat(ipc): 命令层贯穿 request_id / feat(update): 灰度急停优先于通道与版本 | 阶段号+过程词+三主题 |
| 5ab4557 | perf(core): 菜单校验与过滤去掉 O(n²) | perf(core): 菜单校验与过滤改为线性复杂度 | 合格（可作范例） |
| e6ca4da | refactor(ipc): 命令层异步化、会话拆锁、稳态网络调用放锁 | 拆：refactor(ipc): 命令层异步执行 / refactor(ipc): 会话改为独立锁 / refactor(ipc): 主机调用移出全局锁 | 三主题 |
| 254da57 | fix(remote): 解码失败停止主备切换，定长字段严格解析 | 拆：fix(remote): 解码失败时停止主备切换 / fix(remote): 定长字段按长度严格解析 | 两主题 |
| e330bf5 | fix(ledger): 账本排他锁 + 第二实例拒绝启动 | 拆：fix(journal): 账本加排他锁 / fix(shell): 第二实例拒绝启动 | scope 越界+两主题 |
| 6aec474 | fix(core): 幂等签名规范化，冲正待确认可重试，拒绝空流水号 | 拆：fix(tx): 幂等签名按 JSON 规范化 / fix(reversal): 待确认冲正允许重试 / fix(tx): 拒绝空流水号 | 三主题 |
| 95bad30 | fix(audit): 审计哈希链 + 写失败 fail-closed，失败/拒绝必留痕 | 拆：feat(journal): 审计增加哈希链 / fix(journal): 审计写失败阻断资金操作 / fix(journal): 失败与拒绝操作必留痕 | scope 越界+三主题 |
| 99d58f6 | fix(state): 幂等/重放/冲正跨重启持久化，结论与入队单事务 | fix(journal): 幂等、重放与冲正状态跨重启恢复 | scope 越界+两主题 |
| 61d7ca3 | fix(menu): 探测响应对齐契约，静默更新校验下载版本 | 拆：fix(menu): 版本探测响应按契约解析 / fix(menu): 静默更新校验下载版本 | 两主题 |
| 3ef38fa | chore(gate): 门禁转真（module-depth strict / 契约类型 / contracts 变更保护） | 拆：chore(gate): 模块深度启用 strict 基线 / chore(gate): 契约类型与变更提案纳入检查 | 多主题+括号堆叠 |
| 96fb8ec | fix(pkg): 业务包能力按清单执行，交易码/模板越权即拒 | fix(pkg): 业务包能力按清单执行并拒绝越权 | 合格（一句话覆盖一个约束） |
| ed5f77c | fix(shell): TLS 强制覆盖 tcp，配置公钥构建期注入，补齐设备接口 | 拆：fix(shell): 强制 TLS 覆盖 tcp / feat(shell): 配置公钥改为构建期注入 / feat(core): 增加四类设备接口 | 三主题+补齐 |
| 353584e | fix(shell-ui): 命令失败与业务拒绝分离，金额按字符串换分，沙箱校验来源 | 拆：fix(shell): 区分命令失败与业务拒绝 / fix(shell): 金额按字符串换算为分 / fix(pkg): 沙箱校验调用来源 | scope 越界+三主题 |
| 2350f4e | fix(core): 5xx/504 按契约分类，超时不再当业务拒绝 | fix(remote): 5xx/504 与超时按契约分类 | scope 偏移+两主题 |
| 2a744a2 | refactor: 深模块/窄接口全量落地（宪法第11条 + deslop-please 清零） | refactor(core): 按深模块收窄各 crate 公开接口 | 过程词+无 scope |
| 155e0fa | README 给人看，AI 走逐级下发的阅读链 | docs: 拆分人类 README 与 Agent 阅读链 | 无 type+口语 |
| fbd966a | 交付质量：口径统一 + 上生产阻断清单 | docs: 统一裁决口径并列出上生产阻断 | 无 type+两主题 |
| 1fcf61d | 日终对账视图：按状态聚合 + 最近明细 | feat(shell): 日终对账按状态聚合并展示最近明细 | 无 type |
| 859b944 | 冲正接进主壳：超时不再报"拒绝"，改为待冲正 | fix(reversal): 超时结果标为待冲正，不再误报拒绝 | 无 type+接进 |
| 42ed71c | 业务包沙箱：sandbox iframe + 能力白名单 | feat(pkg): 业务包在 iframe 沙箱中按白名单调用 | 无 type |
| 4b543c9 | 桌面端边界 + 冲正两阶段 + 账本加密 | 拆：docs: 写明桌面端职责边界 / feat(reversal): 冲正改为两阶段确认 / feat(journal): 交易要素加密落盘 | 无 type+三主题 |
| f2af888 | 修两处可疑：端点超时没生效 + 演示开关在正式构建可用 | 拆：fix(remote): 端点超时按契约生效 / fix(shell): release 构建禁用演示开关 | 模糊指代+两主题 |
| e7892b7 | 幂等契约落地：主机不声明幂等就禁止离线挂起（changes/001） | feat(tx): 主机未声明幂等时禁止离线挂起 | 无 type+落地 |
| 5486e15 | TLS：rustls + 内置根证书，https 端点可用 | feat(remote): 使用 rustls 与内置根证书支持 https | 无 type |
| 3b25382 | 端点配置完整性签名 + TLS 失败关闭 | 拆：feat(shell): 端点配置加完整性签名 / fix(shell): TLS 失败时拒绝启动 | 无 type+两主题 |
| fb58afa | 端点配置：把远端抽象接到真实端点（changes/008） | feat(remote): 远端抽象接入真实端点 | 无 type |
| b6cb184 | RoutedBanking：把远端抽象接进应用层，并用真 socket 跑通端到端 | feat(remote): 应用层经 RoutedBanking 调用远端 | 无 type+接进 |
| 042bcab | 远端通信三层抽象：Router / Codec / Transport（支持 TCP 与自定义报文） | refactor(remote): 拆分路由、编解码与传输三层 | 无 type |
| be3c53a | L3 用例层：app.rs 接管编排，命令层只剩映射 | refactor(shell): 用例编排移入 ShellApp，命令层只做映射 | 无 type |
| 0a5e5df | 架构分层：三条边界 + 端口 + 接口清单 | docs: 定义三条边界、端口与接口清单 | 无 type |
| a37d96e | 采用 Google Rust Style Guide 作为项目规范，并完成首轮代码评审 | 拆：docs: 采纳 Google Rust Style Guide / docs: 记录首轮代码评审结论 | 无 type+两主题 |
| a4444d7 | P3.5：把重放调度接进引擎 | feat(replay): 引擎内启动重放调度 | 阶段号+接进 |
| baee9d4 | P3.3/P3.4 离岗锁屏 + 水印 + 自动重放调度 | 拆：feat(shell): 离岗自动锁屏 / feat(shell): 屏幕动态水印 / feat(replay): 后台自动重放 | 阶段号+三主题 |
| 94aca33 | P3.1/P3.2 冲正授权 + 更新策略（并行协议首次落地） | 拆：feat(reversal): 冲正需主管授权 / feat(update): 增加更新策略 | 阶段号+两主题 |
| ccaf5b7 | P2 收尾：审计 / 剪贴板 / 外设白名单 / 脚手架 / 轨迹门禁 | 拆：feat(journal): 审计日志追加写入 / feat(gate): 剪贴板与外设白名单校验 / chore(gate): 轨迹门禁改为真裁决 | 收尾+五主题 |
| c294658 | feat(shell): 业务包在启动时装载并能打开（P2.2） | feat(shell): 启动时装载业务包并可打开 | 阶段号 |
| 3490439 | feat(core): 业务包签名容器与加载计划（P2.1） | feat(pkg): 业务包签名容器与加载计划 | 阶段号+scope |
| 27704d9 | feat(core): 交易落盘与重放（P1.4） | feat(journal): 交易落盘与重放恢复 | 阶段号+scope |
| d85ec55 | P1.3 交易面板：TxEngine + 设备层接到界面 | feat(shell): 交易面板接入 TxEngine 与设备层 | 阶段号 |
| 68b913b | P1.2 设备抽象：四 trait + 就绪校验 + 敏感数据脱敏 | 拆：feat(core): 定义四类设备 trait / feat(core): 设备就绪校验与敏感字段脱敏 | 阶段号+三主题 |
| 6c47af6 | P1.1 交易引擎：状态机 + 幂等 + 离线边界 | feat(tx): 交易引擎状态机、幂等与离线边界 | 阶段号+scope |
| fdf6b42 | W5 可观测：派发指标 + 追溯失效检测 | feat(gate): 输出派发指标并检测追溯失效 | 阶段号+两主题 |
| 3b9b4bc | W4 派发器：任务单编译 + 留痕 + 裁决回写 | 拆：feat(gate): 任务单编译为派发提示词 / feat(gate): 派发记录留痕 / feat(gate): 裁决结果回写 | 阶段号+三主题 |
| 04902d6 | W3 规格即任务：执行器 + 覆盖率门禁 | 拆：feat(gate): 任务执行器按任务单裁决 / feat(gate): 覆盖率纳入门禁 | 阶段号+两主题 |
| 16dd591 | docs: 确立 main 分支保护纪律与 PR 模板 | docs: 写明 main 分支保护与 PR 模板 | 合格（可作范例） |
| 9566104 | chore: 采用 Apache-2.0 许可证 | chore: 采用 Apache-2.0 许可证 | 合格（可作范例） |
| 1a10b5b | docs: 补 CI 与测试徽章 | docs: 增加 CI 与测试徽章 | 口语动词 |
| b6bfac1 | ci: 补 Linux 系统依赖（Tauri 编译需要 WebKitGTK） | ci: 安装 Linux WebKitGTK 构建依赖 | 口语动词 |
| 47e33c9 | W2 契约即代码：前端类型与命令名由 Rust 生成 | feat(gate): 前端类型与命令名由 Rust 生成 | 阶段号+无 type |
| 56f6cc3 | 一步到位迁移到生产级团队形态 | docs: 定义团队角色与派发流程 | 无 type+一步到位 |
| ba969f7 | 把对话尾部的 AI 约束落成可执行规则与门禁 | feat(gate): 把 AI 约束落成可执行门禁 | 无 type+口语 |
| f8ef5b4 | docs: 补充界面截图 | docs: 增加界面截图 | 口语动词（轻） |
| 1a444bd | 补 custom-protocol feature 与运行方式说明；精简图标至桌面平台 | 拆：build(shell): 启用 custom-protocol feature / docs: 补充本地运行方式 / chore: 精简图标到桌面平台 | 补+三主题 |
| 6d224a5 | P0: Tauri 2 骨架 + 菜单权限闭环 | feat(shell): 搭建 Tauri 2 骨架与菜单权限闭环 | 阶段号+两主题 |

## 4. 怎么用这张表

1. **不回改历史**。表的价值是校准未来 PR 标题：squash merge 下 PR 标题就是 commit 标题。
2. 写标题时先问「读者不看 diff 能否知道改了什么」；答不出就重写。
3. 一条 PR 只做一件事；确实跨三个模块的，拆 PR 或至少拆 commit。
4. 阶段号/工单号放正文 `Refs:`；正文写 why、影响面、风险、验证命令与 exit code。

## 5. 不 rewrite main

45 个已合并 PR 引用与所有 clone 都指向现有 hash；`main` 受保护，规则集禁止直推与 force push。重写会同时打断 PR 链接、评审证据和外部 clone，收益（标题好看）远小于代价。若负责人将来批准重写，本表可直接作为 `filter-branch --msg-filter` 的输入；本轮未生成任何 rewrite 脚本。

## 6. 工具与验收

- `docs/commit-style.md`：规范与 5 个真实反例。
- `tools/check-commit-msg.mjs`：零依赖，导出 `validateMessage`；首版在正文超宽时引用未定义变量 `bodyAt`，已修复并回归下表。
- `.githooks/commit-msg`：`git config core.hooksPath .githooks` 后生效。
- `package.json`：`npm run check:commit-msg -- --subject "..."`。

接管方已执行（exit code）：

| 输入 | 期望 | 实际 |
|---|---|---|
| `fix(remote): 解码失败停止主备切换` | 0 | 0 |
| `fix(remote): 解码失败停止主备切换 (#80)` | 0 | 0 |
| `docs: 补 CI 徽章` | 1 | 1 |
| `feat(shell): 结构化日志/请求追踪/灰度急停（P1-3 收口）` | 1 | 1 |
| `docs(backlog): 更新台账` | 1（scope 越界） | 1 |
| 正文 280 列 | 1（行宽） | 1 |
| 标题后无空行 | 1 | 1 |

未接入 CI：PR 标题检查需要 workflow 传 `--subject "$PR_TITLE"`，属于下一步；当前只在本地提交时拦截。
