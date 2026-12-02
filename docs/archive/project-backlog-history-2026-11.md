# 项目台账历史尾巴（2026-11）

> 原文件 `docs/project-backlog.md` 的 §6「本轮执行记录」与 §8「交接状态」原文，迁移时未删改。
> 它们记录当时的 PR 栈与逐条验收数字，**不是当前状态**；当前交接知识已提炼到 `docs/handoff.md`。

## 6. 本轮执行记录

1. 具体银行名称/缩写清零：评审文件改名、正文改泛称、README 同步。
2. 新增 `tools/check-bank-names.mjs` + `tools/bank-names.json`，接入 `npm run gate` 与 `.githooks/pre-commit`；锁文件/生成物/哈希行不误伤。
3. 修复 `check-ai-rules.mjs` 扫描 `.agents/worktrees` 的误报（此前会把别的分支的调试残留算到本仓库）。
4. 建立本台账；把四份评审/待办纳入版本控制。
5. P0-4 注入完成：`lib.rs` 增加 `resolve_menu_verifying_key`，release 缺 `TK_MENU_PUBKEY_HEX` 时 `build.rs` 直接 panic；启动摘要报告实际公钥指纹。远端验收：无 key `cargo check --release` exit 101 + 预期文案；带 key 同一命令 exit 0；`cargo test --workspace --locked` 251 passed。
6. P0-2 锁文件先行：远端解析出的 21 个缺失依赖已固化，CI/verify/远端构建统一 `--locked`；本轮 `--locked` 全量测试通过。
7. P0-2 轨迹门禁转真：`check-trajectory` 不再对无法复算/指纹不符的记录放行；T-11 旧记录因预设更新已在 `.agents/dispatch-superseded.json` 显式作废（负向验证：去掉作废登记后 gate exit 1）。C-01 的宪法措辞矛盾写进 `changes/015-gate-adjudication.md`，等负责人批准。派发提示词/输入哈希统一 LF + 新增 `.gitattributes`，消除 Windows CRLF 导致的跨平台指纹漂移。
8. P0-5 启动 fail-closed：新增 `bootstrap.rs`（策略与判定纯函数），release 强制配置验签/TLS、缺端点/非法/未签名/明文一律拒绝进入业务界面；失败原因存入 `AppState.startup_fatal`，由唯一加锁入口 `lock()` 拦下全部 23 条命令与后台重放，前端错误页可读。debug 才回退演示远端且必须留 note。行为变更写进 `changes/016-fail-closed-startup.md`（提案）。远端验收：49 passed / 0 failed、clippy `-D warnings` 通过、`npm run gate` exit 0。
9. P0-6 会话真门：`ShellApp::require_unlocked` 统一判定 Rust 侧会话（未登录/锁定），命中即写审计并返回可读错误，绝不触达主机；资金/打印/冲正/重放/业务包五个入口全部接入；后台重放改走同一闸门，锁定时写 skip 审计。负向测试 5 命令全拒、未登录 3 命令全拒、解锁放行对照。远端验收：52 passed / 0 failed、`npm run gate` exit 0。前端卸载包宿主/键盘锁时屏蔽归 UX-08 批次。
10. P0-3 文档与事实一致：README 澄清 gate 是本地静态预检、合并以 CI required checks 为准；PLAN/team/security-boundary 同步裁决口径与真实路径；删掉 check-ai-rules 的标题/短语存在性检查（陈旧文档也能绿，D-02），check-boundaries 的 `boot_load` 等五处改为正则匹配任意模块路径，堵住别名 import 绕过；新增 `tools/check-version.mjs`（Cargo.toml 单源 + 三处副本校验，负向测试 exit 1）与 `CHANGELOG.md`。`npm run gate` exit 0。D-06 runbook 与 C-07 文档路径全量校验留待批次 3。
11. 并行化：P0-7 / P0-11 文件集互斥，分别在独立 worktree 并行实现；远端构建共用单一路径，必须串行验证（rsync --delete 会互相删文件，且远端仅余约 26G）。P0-7 初版靠 map 保留键传包身份，经审查指出 Rust 无法独立证明调用来源，改为明确信任边界（Tauri 主框架独占 IPC + iframe 无 same-origin + 闭包身份覆盖）并写入 changes/017；一等来源身份留契约提案。两项均远端 clippy + 全量测试通过。
12. P0-11 审计哈希链：`seq` 单调 + `prev_hash` + `hash`，链头单独存表以防尾部删行；域分隔长度前缀 SHA256；单事务推进；旧库 ALTER TABLE 迁移保留 legacy 行；`audit_verify()` 可检出字段篡改、删行、重排、链头不符。远端 27 passed / clippy 干净。417 行超阈值按「同一控制点不可拆」裁决接受。
13. P0-8 写前意图：`TxJournal` 增 `record_intent`/`settle`/`in_flight_intents`；提交前先落意图，失败即拒绝且不触主机；结论单事务写日志 + 清意图 + 入/出队；启动把遗留意图转 `MarkedForReversal` 提示查账，不自动重发。远端 176（core）+ 29（ledger）passed，clippy 干净。经验：`rsync -az` 保留 mtime，切 worktree 后须先 touch 源文件，否则 cargo 误判为最新。
14. P0-9 状态跨重启持久化：`TxJournal` 增 `load_idempotent`/`save_idempotent`，`cache_result` 统一三处写入；新建 `packages/core/src/recovery.rs`（`RecoveryJournal` 端口 + 异常种类稳定字符串 + 解析），`ReversalBook::restore` / `ReplayScheduler::restore/snapshot`；账本新增 5 张表（tx_idempotent/tx_exception/tx_reversal/replay_attempt/tx_request_elements，要素加密），`record_intent` 单事务同写原交易要素供冲正回捞；主壳启动读回异常/冲正/重放进度，冲正从账本取 `tx_code`/`amount_cents`（查不到即拒绝「请先查账」），重放后落盘 attempts。远端 clippy 干净、54+177+6+32+10 passed / 0 failed；本地 `npm run gate` exit 0。8 文件 662 行超 300 阈值，按「同一控制点不可拆（拆出中间态无法自洽）」裁决接受，PR 描述写明按三段评审。修过的坑：`tx_request` 返回 `Result<Option<TxRequest>, String>`，误写 `Ok(request) => (Some(request), None)` 造成 `Option<Option<TxRequest>>` 双重包装，clippy 报 `no field tx_code on type Option<TxRequest>`。
15. P0-11 收尾（S-09/S-15，PR #43，单文件 +168/-10）：`apps/shell/src-tauri/src/app.rs` 新增 `require_auditable()` 前置闸门——账本不可用或 `audit_write("attempt","写前留痕")` 失败即在**触达主机之前**拒绝；新增 `audit_write()`/`audit_checked()`，资金类操作结尾不再用吞错的 `audit()`，写失败返回「业务已发生，请立即查账，不要重复提交」。只 gate `submit_transaction` 与 `request_reversal`（S-09 GIVEN 原话）；`replay_pending` 由后台 worker 周期调用不能 gate，`print_voucher`/`package_module` 本期不 gate。闸门**不跑 `audit_verify()`**（全表 O(n) 扫描放热路径会退化成 O(n²)，架构评审 C 类已点名），链头一致性由 `journal.audit()` 写事务内读 `audit_chain_state` 保证。`login()` 包装 `try_login()`，未知角色/主机拒绝/菜单未就绪全部记审计，累计次数取自 `audit_tail` 而非进程内计数；`boot()` 包加载与跳过记 `package_load`；`audit=None` 不再静默。远端 clippy -D warnings + 全量测试 exit 0（57+177+6+32+10 passed），3 个新测试全绿；本地 `npm run gate` exit 0。范围外：配置变更审计（app.rs 无入口，需契约）、`audit_verify()` 接启动自检、打印/包模块/后台重放的闸门、外部锚定与服务端存证。

16. P0-10 第 1 步（PR #44）：23 条 IPC 命令由同步 `pub fn` 改为 `pub async fn`，托管态改 `Arc<Mutex<AppState>>`，阻塞工作统一经 `with_state()` 进 `spawn_blocking`（Tauri 同步命令跑主线程，主机 3s 超时会冻界面）。锁在闭包内获取，`MutexGuard` 跨 `await` 直接编译不过。`check-contracts` 的命令扫描放宽到 `pub (?:async )?fn`（只放宽实现形态；负向用例改名 `logout` 仍 exit 1）。线程模型变更与 `docs/rust-style.md` §4.3「无 async」条款的例外写进 `changes/018` 待批。远端 clippy 干净、282 passed。
17. P0-10 第 2a 步（PR #45）：新增 `app::SessionSlot`（guard + 柜员号 + clock + audit），会话独立托管 `Arc<Mutex<SessionSlot>>`，`session_touch/tick/blur` 只锁它、完全不碰 `AppState`；锁序固定 `AppState` → `SessionSlot`，禁止反向；会话锁中毒按「已锁定」处理。时钟注入改为 `AppState::set_clock` 两处一起换，避免 tick 用系统时钟造成假通过。回归测试 `session_tick_does_not_wait_for_app_state_lock` 用 `try_lock` 钉住两把锁分开（回归时红，不是挂死 CI）。远端 clippy 干净、58 passed。
18. P0-10 第 3 步（PR #46，**排在 2b 之前**）：`TxEngine::submit` 拆成 `begin_submit`/`finish_submit`，新增 `submitting: HashMap<幂等键, 载荷签名>` 记「正在飞」——幂等索引记的是「结论」，覆盖不到「第一笔还没回来」的窗口。同键在途再提交 → 拒绝「正在处理中」；同键换要素 → 归入「幂等键已用于另一笔交易」；写前意图落盘失败回滚在途位。顺序理由：2b 把网络调用挪出锁后并发窗口才真正打开，先有去重才不是拿「不持锁」换「重复提交」。远端 clippy 干净、core 181 passed（含 4 个新测试）。
19. P0-10 第 2b 步（PR #47）：`submit_transaction` 三段式——锁内校验 + 写前意图 + 占在途位 → **锁外** `PreparedSubmit::call_host()` → 重新加锁落结论。`PreparedSubmit` 只带值、不带 `&AppState` 引用（放锁期间状态可能被换菜单/锁屏/登出）。阶段三拿不到锁时返回「主机调用可能已经受理，请立即查账确认，不要重复提交」。两条结论路径共用 `conclude()`，避免审计口径漂移。回归测试 `host_call_between_phases_does_not_hold_the_app_state_lock`。远端 clippy 干净、shell 59 passed。

20. P0-10 第 2b-2a 步（PR #49）：冲正改三段式——锁内回捞原交易要素 + 本地授权留痕 → **锁外** `remote.reverse()` → 重新锁内 `confirm` 回执。冲正不需要额外在途表：阶段一写入的「已授权未确认」记录本身就让并发第二次冲正在阶段一被 `AwaitingConfirmation` 拒掉。行为等价（主机失败仍保留已授权未确认、未新增失败审计）。回归测试 `reversal_host_call_between_phases_does_not_hold_the_app_state_lock`。远端 clippy 干净、shell 60 passed。
21. P0-10 第 2b-2b 步 core 接缝（PR #50）：`TxEngine::take_for_replay`/`finish_replay` 拆开「取出队列」与「回执落账」，取出即占位（两轮重放不重复打主机，崩了也不丢单）；`replay::plan_once`/`apply_once` 拆开计划与回执推进；`run_once` 保持原签名内部组合，旧调用点与现有测试不变。新增 3 个接缝测试。为何先 core：这一步跨 crate 且原改动 310 行超 300 阈值，按 crate 边界拆成两条 PR 更易评审。core 184 passed。
22. P0-10 第 2b-2b 步 shell 接线（PR #51）：`prepare_replay`（锁内算计划并取出队列）→ `call_hosts`（锁外逐笔打主机）→ `complete_replay`（锁内推进调度表、落盘重放进度、写审计）。手动重放与后台 worker 都走同一三段，且因「取出即占位」不会对同一笔重复打主机；后台 worker 的启动拒绝/会话拒绝语义不变。回归测试 `replay_host_calls_between_phases_do_not_hold_the_app_state_lock`。远端 clippy 干净、shell 61 / core 184 passed。踩坑：用 `str.index` 取代码块结束锚点时撞上文件里更早出现的同名注释，整段被复制出重复定义；说明改完必须真编译，不能靠肉眼。

23. P0-10 第 2b-2c 步（PR #53）：`check_update` 三段式——锁内占「正在检查」标记并交出句柄 → **锁外**探测/下载/装包 → 锁内换内存菜单树并释放标记。新增 `AppState.updating` 挡并发检查（装包是「写临时文件 → rename」，两次并发会写同一个临时文件）。`boot` 的本地无包兜底**有意不拆**：只在首屏发生、界面正等 boot 返回，没有可保护的并发，拆它反而给启动路径（P0-5 fail-closed 所在）加中间态。shell 63 / core 184。
24. P1-2（PR #54）：单实例 + 账本排他。`instance::InstanceLock` 用标准库 `File::try_lock` 给 `<appdata>/.instance.lock` 加建议性文件锁（锁随进程退出由 OS 释放，不用 PID 存活判断、不留假死锁；锁文件不删除，避免「刚拿到锁就被删」的双持窗口）。启动顺序：先取实例锁 → 没拿到就不碰账本、`startup_fatal` 显示「已有另一个柜面终端实例在运行」；账本用 `open_exclusive`（`locking_mode=EXCLUSIVE` + 空写事务），第二个连接 200ms 内 `SQLITE_BUSY` → 同样拒绝启动。新增 `OpenError{Busy,Other}` 区分「被占用」与「磁盘坏了」（前者拒绝启动，后者保持降级+告警）。行为变更写 changes/019。shell 65 / journal 33。
25. P1-3 第 1 步（PR #56）：`logging` 模块——JSON 行（ts/level/target/request_id/msg）、写 `<appdata>/logs/client.log`、超 2MiB 轮转保留 5 份、`TK_LOG` 控级别、连续 ≥12 位数字脱敏（卡号/账号）、panic hook 落片、启动摘要一条 Info。不新增依赖（用已有的 serde_json），不新增契约。替换 shell 里 7 处 `eprintln!`（保留日志不可用时的 stderr 兜底）。新增约 460 行超 300 阈值，按「同一控制点不可拆」裁决接受。shell 71。
26. P1-3 第 2 步（PR #57）：23 条命令接 `request_id`——`with_state`/`with_session` 生成 id 并放进阻塞池线程的 `RequestScope`，ShellApp 深层告警自动带同一 id；收尾分级：失败 Warn、慢于 1s Info、正常 Debug（刻意不每次写，避免 session_tick 每秒两行把现场信息淹没）。四条手写三段式的资金路径命令同接。shell 71。
27. P1-3 第 3 步（PR #58）：灰度急停。`update::decide` 已有稳定分桶与比例，新增 `UpdateCandidate.kill_switch`，**排在通道/版本/灰度之前**判定——否则急停只对"恰好有新版本"的网点生效。2 个测试（压过升级候选、压过通道不符）。core 先行 186。
28. P1-3 剩余写提案（PR #59，changes/020）：诊断包导出命令（目录形式不引压缩依赖；白名单只含 meta/日志/审计尾部计数；严禁 tx.db、ledger.key、卡号、金额明文；脱敏双保险）+ 更新策略下发字段（kill_switch/channel/rollout_percent 进契约，更新器执行 Skip/DownloadOnly/DownloadAndNotify，未登录不评估）。批准后才动 contracts/。

29. 规模评审 P1-11（PR #61，**非项目级项**，只记执行记录）：菜单校验与过滤去掉 O(n²)。`MenuTree::validate` 的「Action 不能当父节点」原先每个 Action 扫全表；`filter_visible` 的访问集是 `Vec<String>` + 线性查重 + 每节点 clone。改成父 code `HashSet` 与访问集 `HashSet<&str>`。新增 `packages/core/tests/menu_scale.rs`（60,020 节点，20 分组 × 1000 页面 × 每页 1 按钮码，比验收口径的 2 万更重）：改前 debug validate 15,025ms / filter 2,538ms，改后 debug 116ms / 48ms、release 16.8ms / 12.9ms。测试只钉复杂度级别（500ms 上限）——精确毫秒在 Windows CI 会抖。刻意取舍：debug 下 validate 变慢（31→116ms），因为旧实现只有"没有 Action 节点"时才碰巧快，真实菜单每页都挂按钮码正好在退化区。

## 8. 交接状态（跨机器续做，历史快照）

**唯一跨机器真相源是 Git 远端**：本文件、全部代码分支、13 个 PR 与 `changes/` 提案都在 GitHub；会话上下文、压缩摘要、worktree、`/tmp` 文件、`git config core.hooksPath` 本机设置都不跨机器。换机器只要拉仓库就能接着干，但**改动尚未合并进 `main`**，必须切到对应分支或看 PR，不能只看 `main`。

### 8.1 PR 栈（全部 OPEN、gate pass、MERGEABLE，均未合并）

链：`#31→main`，`#32→#31`，`#33→#32`，`#34→#33`，`#35→#34`，`#36→#35`，`#37→#36`，`#38→#36`，`#39→#36`，`#40→#39`，`#41→#37`，`#42→#40`，`#43→#42`。
head 分支依次为 `chore/naming-and-backlog`、`chore/lockfile-reproducible`、`feat/menu-key-injection`、`fix/trajectory-gate-truthful`、`fix/fail-closed-startup`、`fix/session-lock-gate`、`fix/doc-truthfulness`、`agent/p11-audit-chain`、`agent/p07-package-capability`、`agent/p08-write-ahead`、`docs/backlog-progress`、`agent/p09-persistent-state`、`fix/audit-fails-closed`。
P0-10 追加线性链（接在 #43 之后）：`#44→#43`、`#45→#44`、`#46→#45`、`#47→#46`，head 依次为 `feat/ipc-async`、`feat/session-lock-split`、`feat/tx-singleflight`、`feat/ipc-network-out-of-lock`、`feat/reversal-out-of-lock`、`feat/replay-two-phase-core`、`feat/replay-out-of-lock`、`feat/update-out-of-lock`、`feat/single-instance`、`feat/observability-logging`、`feat/obs-command-trace`、`feat/update-kill-switch`、`docs/p1-3-proposal`、`fix/menu-scale`（即 #44→#45→#46→#47→#49→#50→#51→#53→#54→#56→#57→#58→#59→#61，必须按编号顺序合）；台账更新单独五条 `docs/p0-10-progress`（#48）、`docs/p0-10-progress-2`（#52）、`docs/p0-10-closeout`（#55）、`docs/p1-3-progress`（#60）、`docs/p1-11-progress`（#62），只改本文件，可与代码链并行合并，但必须排在 #41 之后。
合并顺序：线性链先合 #31 再逐层向下；#38/#39 与 #37 是兄弟，合并顺序无关（文件集互斥）；#44–#47 必须按编号顺序合（每层都改上一层文件）。沿用 ready-for-review 惯例，等负责人合并。

### 8.2 完成度快照

- **批次 2 全部 ✅**（P0-7…P0-11）；P0-10 收口在 #53，口径见 8.3 第 8 条。
- **批次 3 进行中**：P1-2 ✅（#54）；P1-3 端侧部分 ✅（日志/追踪/急停），剩诊断包导出与策略下发等 changes/020 批准、差分升级归 P1-1；顺带完成规模评审 P1-11（菜单 O(n²)，非项目级项，见记录 29）；P1-1 交付链未开始（等证书与发布决策）。
- 批次 4–5 未开始。

### 8.3 P0-10 进度与剩余（必须分 PR）

改造前基线证据：`apps/shell/src-tauri/src/commands.rs` 23 条命令全为同步 `pub fn`，统一走 `lock()` 返回 `MutexGuard<AppState>` 并**跨网络调用持锁**；`apps/shell/src-tauri/src/lib.rs:274` 是 `app.manage(Mutex::new(state))`，`lib.rs:185` 的 `spawn_replay_worker` 周期调 `replay_pending`。这跨 3 个文件且必然超 300 行退回线，故按序拆：

1. ✅ **async 化**（#44）：23 条命令改 `pub async fn` + `with_state()` → `spawn_blocking`，托管态 `Arc<Mutex<AppState>>`。
2. ✅ **拆锁-会话**（#45，原第 2 步的前半）：会话独立成 `Arc<Mutex<SessionSlot>>`，tick/touch/blur 只锁它。锁序 `AppState` → `SessionSlot`，禁止反向。
3. ✅ **单飞**（#46，原第 3 步）：`TxEngine` 两阶段 + `submitting` 表，同键在途再提交直接拒绝。
4. ✅ **拆锁-网络-提交路径**（#47）：`submit_transaction` 三段式，主机调用放锁。
5. ✅ **冲正放锁**（#49）：`request_reversal` 三段式；「已授权未确认」记录本身充当在途占位。
6. ✅ **重放放锁**（#50 core 接缝 + #51 shell 接线）：`plan_once`/`apply_once` 两阶段，后台 worker 与手动重放共用；取出即占位，不重复打主机也不丢单。
7. ✅ **版本检查放锁**（#53）：三段式 + `updating` 在途标记挡并发装包。`boot` 本地无包兜底有意不拆（理由见第 8 条）。
8. **收口口径**：P0-10 的验收「网络调用不持全局锁」按**稳态路径**判定——`submit_transaction`/`request_reversal`/`replay_pending`（含后台 worker）/`check_update` 全部放锁；`login` 与 `boot` 的兜底仍持锁，但它们是**一次性启动路径**：登录页/首屏时前端不会并发发别的命令，而唯一会并发的 `session_*` 已在 #45 挪到独立会话锁。拆这两条要给最敏感的安全路径（P0-5 fail-closed 所在）加中间态，收益是零、风险不为零，故不做。若将来出现「启动期并发命令」，再按同一三段式补。
6. 顺序偏离说明：先做第 3 步单飞再做第 2 步的网络放锁。理由是**放锁之前必须先有在途去重**，否则等于拿「不持锁」换「重复提交」，与 P0-10 自己的验收项冲突。
7. 第 2 步按风险拆成 2a（会话锁）与 2b（网络放锁）两条 PR，因为二者验证方式不同：2a 用 `try_lock` 证明两把锁分开，2b 要证明阶段之间确实放锁；合并成一条会让「部分完成」被误读成「全部完成」。

### 8.4 已登记但未做（不要重复发现）

- 审计：配置变更审计（app.rs 无入口，需契约）、`audit_verify()` 接启动自检与日终对账、`print_voucher`/`package_module`/后台重放的审计闸门、外部锚定与服务端存证。
- 业务包：一等调用来源身份（`changes/017`，契约提案）、锁定时卸载包宿主与键盘屏蔽（UX-08）。
- 交付/文档：D-06 runbook、C-07 文档路径全量校验（批次 3）；`changes/015`、`changes/016` 待负责人批准。
- 前端：冲正原交易展示。
- 并发：`login` 与 `boot` 兜底仍持锁（见 8.3 第 8 条），按口径接受，不要当漏做；稳态路径已全部放锁。
- 实例互斥：第二实例被拒时不会唤起已有窗口（需平台窗口管理，属 P1-5）。
- 可观测性：诊断包导出（`export_diagnostics`）与更新策略下发等 changes/020 批准；差分升级归 P1-1；崩溃/心跳/错误码上报归 P1-16/P1-10。
- 已知抖动（不是代码缺陷）：`packages/fake-bank/tests/end_to_end.rs` 的 TCP loopback 用例在 **Windows runner** 上偶发 `os error 10053`（连接被宿主中止），`gh run rerun --failed` 即过。若反复出现，值得单独修一次 accept/connect 竞态重试（PR #61 首跑即撞到，重跑通过）。
- 第 5 节 B1–B7、T-01 阻塞项仍待人/契约，别当成漏做。

### 8.5 换机器后开工检查

1. `git fetch --all`，按 8.1 切到目标分支；PR 详情在 GitHub 上（含范围外说明与超 300 行的裁决理由）。
2. `git config core.hooksPath .githooks` —— 本机设置不随仓库走，不设则 pre-commit 银行名门禁不生效；提交前可手跑 `node tools/check-bank-names.mjs`。
3. **不在本机跑 cargo**：编译/测试一律 `bash scripts/remote-build.sh '<cmd>'`；远端需 `source $HOME/.cargo/env`，本机无 `timeout` 命令。
4. 远端 `rsync -az` 保留 mtime，切分支/换机器验证前先 `touch` 改过的源文件，否则 cargo 误判为最新、报假的旧错误。
5. 本地只跑 `npm run gate`（node 部分 + `cargo fmt --check`）；合并裁决以 CI required checks 为准，见 `changes/015`。
6. 远端构建机是单一路径 `tailscale-seoul:~/build/tk-work`，**并行 agent 不能同时跑 remote-build**（`--delete` 会互相删文件）；本地 gate 可各 worktree 独立跑。
