#!/usr/bin/env node
/**
 * 门禁 · 提交信息与 PR 标题
 *
 * 为什么是门禁：仓库用 squash merge，PR 标题就是未来的 commit 标题。口头约定管不到
 * 每一次提交，所以本地 commit-msg 钩子先拦一次，CI 再用 --subject 查 PR 标题。
 * 历史提交不重写，理由与 54 条对照表见 docs/reviews/commit-message-audit-2026-12-02.md。
 *
 * 用法：node tools/check-commit-msg.mjs <msg-file>
 *       node tools/check-commit-msg.mjs --subject "fix(remote): 解码失败停止主备切换"
 */
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCOPES = new Set([
  "core", "shell", "ipc", "menu", "tx", "replay", "reversal", "journal",
  "remote", "pkg", "update", "gate", "docs", "deps", "ci",
]);
const HEAD = /^(feat|fix|perf|refactor|docs|test|build|ci|chore|revert)(\([a-z0-9-]+\))?: \S/;
const TICKET = /\b(P[0-3](\.[0-9])?|A-[0-9]{2}|D-[0-9]{2}|UX-[0-9]{2}|S-[0-9]{2})\b/;
// 口语/过程词：只拦"作者视角的进度描述"，不碰技术词（补充、补丁、落盘均放行）。
const CHATTY = /收口|收尾|顺手|搞定|一波|一下|差不多|大概|应该是|可能是|好像|终于|其实|继续|接下来|接进|落地|补齐|补(?!充|丁|救|齐)/;
const WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︐-︙︰-﹯＀-｠￠-￦]/;
const GH_SUFFIX = /\s+\(#\d+\)$/; // GitHub 自动追加的 PR 号，不计入标题宽度
const width = (s) => [...s].reduce((n, c) => n + (WIDE.test(c) ? 2 : 1), 0);

/** 纯函数：不打印、不退出；调用方决定 exit code。 */
export function validateMessage(text) {
  const lines = String(text).replace(/\r\n?/g, "\n").split("\n").filter((l) => !/^\s*#/.test(l));
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const subject = lines[0] ?? "";
  const errors = [];
  const warnings = [];
  if (!subject.trim() || /^(Merge |Revert |fixup!|squash!)/.test(subject)) {
    return { skipped: true, errors, warnings };
  }

  const bare = subject.replace(GH_SUFFIX, "");
  const m = HEAD.exec(bare);
  if (!m) {
    errors.push(`头部不是 "<type>(<scope>): <摘要>"：${subject}
    怎么改：写成 "fix(remote): 解码失败停止主备切换，定长字段严格解析"；没有合适 scope 就写 "fix: ..."`);
  }
  if (m && m[2]) {
    const scope = m[2].slice(1, -1);
    if (!SCOPES.has(scope)) {
      errors.push(`scope "${scope}" 不在白名单
    怎么改：用 core/shell/ipc/menu/tx/replay/reversal/journal/remote/pkg/update/gate/docs/deps/ci，或去掉括号`);
    }
  }
  const cols = width(bare);
  if (cols > 72) {
    errors.push(`标题 ${cols} 列 > 72（中文按 2 列）：${bare}
    怎么改：只留行为变化，多主题拆成两条；例 "fix(core): 菜单包验签失败回退上一版"`);
  }
  const ticket = TICKET.exec(bare);
  if (ticket) {
    errors.push(`标题含工单/阶段号 "${ticket[0]}"：${bare}
    怎么改：移到正文或 Refs:，标题只写行为；例 "feat(shell): 增加灰度急停开关"`);
  }
  const chatty = CHATTY.exec(bare);
  if (chatty) {
    const example = /^补/.test(chatty[0])
      ? "docs: 增加 CI 与测试徽章"
      : "fix(remote): 解码失败时停止主备切换";
    errors.push(`标题含口语/过程词 "${chatty[0]}"：${bare}
    怎么改：动词开头写可观察行为；例 "${example}"`);
  }
  if (/[.。]$/.test(bare.trimEnd())) {
    errors.push(`标题以句号结尾：${bare}
    怎么改：删掉末尾 "。" 或 "."，标题不是句子`);
  }

  const hasBody = lines.length > 1;
  if (hasBody && lines[1] !== "") {
    errors.push(`头部后缺空行：第 2 行紧接正文
    怎么改：标题与正文之间插入一个空行，再写 "为什么 / 影响面 / 验证"`);
  }
  const bodyStart = hasBody && lines[1] === "" ? 2 : 1;
  const body = lines.slice(bodyStart);
  for (const [i, line] of body.entries()) {
    if (width(line) > 100) {
      errors.push(`正文第 ${bodyStart + i + 1} 行 ${width(line)} 列 > 100
    怎么改：手动换行，每行 ≤100 显示列（中文按 2 列）`);
    }
  }
  const filled = body.filter((l) => l.trim());
  if ((m && (m[1] === "feat" || m[1] === "fix")) && !filled.length) {
    warnings.push(`feat/fix 建议写正文
    怎么改：补 "为什么 / 行为变化 / 风险 / 验证命令与 exit code"；例："超时后置为状态不明，不猜成败；npm run gate (exit 0)"`);
  }
  if (filled.length && !filled.some((l) => /^Refs:\s*\S/.test(l))) {
    warnings.push(`正文没有 Refs:
    怎么改：加一行 "Refs: #123"；无工单时写清依据，别留空`);
  }
  for (const line of filled) {
    const hit = /^Changes:\s*(\S+)/.exec(line);
    if (hit && !existsSync(join(ROOT, hit[1]))) {
      warnings.push(`Changes: ${hit[1]} 指向不存在的文件
    怎么改：写完整提案路径（如 changes/020-xxx.md）或删掉该行`);
    }
  }
  return { skipped: false, errors, warnings };
}

function main(argv) {
  let text;
  if (argv[0] === "--subject" && argv[1] !== undefined) {
    text = argv[1];
  } else if (argv.length === 1 && !argv[0].startsWith("--")) {
    try {
      text = readFileSync(argv[0], "utf8");
    } catch {
      console.error(`✗ 读不到消息文件：${argv[0]}`);
      process.exit(2);
    }
  } else {
    console.error('用法：node tools/check-commit-msg.mjs <msg-file> | --subject "..."');
    process.exit(2);
  }
  const result = validateMessage(text);
  if (result.skipped) {
    console.log("✓ 跳过：空消息 / 注释 / Merge / Revert / fixup! / squash!");
    return;
  }
  for (const e of result.errors) console.error(`✗ ${e}`);
  for (const w of result.warnings) console.warn(`⚠ ${w}`);
  if (result.errors.length) process.exit(1);
  console.log("✓ commit message 合规");
}

// 与 tools/check-bank-names.mjs 不同：本工具既可被钩子执行，也可被单测 import。
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
