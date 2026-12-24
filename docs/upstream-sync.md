# 上游同步与定制记录

本文件记录 `PI-Terminal-CK` 的动态维护状态，配合根目录 `AGENTS.md` 使用。规则以 `AGENTS.md` 为准，此处只记基线、定制、历史与取舍。

## 上游基线

| 项目 | 值 |
|---|---|
| 上游仓库 | `https://github.com/yanecc/PI-Terminal`（Git：`https://github.com/yanecc/PI-Terminal.git`） |
| 跟踪分支 | 上游 `main` → 本地 `main`（推送远端 `origin` = `https://github.com/someone97421/PI-Terminal-CK.git`） |
| 初始分叉基点 | `06002546fcc693d35fa5ab212fec74d962aa90a1` |
| 最后正式合入提交 | `06002546fcc693d35fa5ab212fec74d962aa90a1` |
| 最后核对提交 | `06002546fcc693d35fa5ab212fec74d962aa90a1` |
| 最后核对日期 | 2026-12-23 |
| 最近同步日期 | 2026-12-23（基线初始化，未执行合并） |

核实依据（2026-12-23）：GitHub API 确认 `someone97421/PI-Terminal-CK` 的 `fork: true` 且 `parent.full_name` 为 `yanecc/PI-Terminal`；上游与本地 `origin/main` 当时均指向 `06002546`，本地历史无上游之后的个人提交。`a4f2301ed2acc7ea3070758de0e818decfa27a56` 是上游根提交（`0600254` 的父提交），不是分叉基点。本地不配置常驻上游远端，临时同步命令见 `AGENTS.md` 第 4 节。

## 个人定制清单

桌面端只分发本仓库 `npm run builtin` 生成的 `dist/stage` 快照。版本取自 `package.json`，更新快照需同步提升版本，避免同版用户副本优先加载。

| 定制能力 | 保留原因 | 关键位置 | 必须保留的行为 | 同步注意事项 |
|---|---|---|---|---|
| CK 外观 | 与工作面板统一 | `src/view/{theme,main,terminal}.ts`、`styles.css` | 同模式改色、字体字重和首屏缓存；保留用户指定字体、字号、ANSI 色 | 无宿主变量时沿用深浅色 |
| 项目会话隔离 | 切项目保留后台进程，不混用终端 | `src/host/{workspace,sessions,index}.ts`、`relay/server.ts`、`src/view/main.ts` | 面板、工具、流和活动标签按项目隔离，SSH 档案全局共用 | 复核并发、关全部、卸载和无目录项目 |
| 跨平台运行 | 保留 Windows Shell 与只读安装包体验 | `src/host/{env,fonts}.ts`、`transport/local.ts`、`scripts/package.mjs` | PATHEXT、PowerShell、Git Bash 非 WSL、六平台 PTY 与字体助手 | 桌面端直接加载 main.js，不依赖本机 node_modules |
| 仓库元数据与安装/克隆入口指向个人仓库，移除上游反馈入口 | 避免误向上游提 Issue 或从上游拉包，保持自用边界 | `package.json`（`repository`、`homepage`，无 `bugs`）、`README.md`（Releases 与 clone 链接） | 链接指向 `someone97421/PI-Terminal-CK`；个人仓库 Issues 未启用，不恢复上游 `bugs` 或上游反馈链接 | 上游修改 `package.json` 或 README 安装段时保留个人 URL 与移除 `bugs` 的差异；依赖版本等其他改动正常吸收 |
| 本地长期跟随上游的开发约定与同步台账 | 保证后续会话与同步按统一规则增量执行 | `AGENTS.md`、`docs/upstream-sync.md` | 不保留常驻上游远端；非快进真实双亲合并；定制取舍由用户决策 | 合并上游时不受上游规则文件影响；若上游新增同名 `AGENTS.md`，保留本地维护规则并吸收其中有价值的纯工程知识 |

以下为**与上游一致但影响兼容性的保留项**，同步时若上游改动需重点评估：

- 插件 ID `cc.fee.pi-terminal`、清单 `author: "Sunrise"`：改动会切换插件数据目录、已保存连接与密钥归属、命令及工具前缀。默认保持与上游一致。
- 审计日志 `audit.jsonl`：纯本地安全审计（不记终端内容与凭据），不是遥测，不按数据上报清理。

## 同步历史

| 同步日期 | 上游提交范围 | 本地合并节点 | 主要吸收内容 | 验证情况 |
|---|---|---|---|---|

尚无正式同步合并记录；后续每次正式同步在此追加一行。

## 功能取舍与决策

| 涉及功能 | 双方差异 | 用户选择 | 决策原因 | 后续关注事项 |
|---|---|---|---|---|
| 内置终端 | 原 `pi.terminal` 仅面向用户 | 使用 `cc.fee.pi-terminal`，不改 ID | 保留已有 SSH 数据、工具前缀与独立上游 | 主题、项目隔离和跨平台接入优先复用上游后续等价实现 |

## 暂缓与未采用事项

| 相关功能 | 来源提交 | 处理方式 | 暂缓原因 | 复查条件 | 当前状态 |
|---|---|---|---|---|---|

暂无暂缓、排除或部分采用的上游内容。
