# 提交前验收记录

[任务 #8](https://github.com/SHENGWU46/dsh-skills-manager/issues/8) · [原题](https://github.com/Noumena-Marketing-AI/interview-exams/blob/main/exams/intern-dsh-skill-plugin.md)

## 复验范围

在 Windows、Node.js 24、pnpm 11.25.0、DSH 0.3.0-rc.5 和 Edge 上，使用新的 `DSH_HOME` 隔离配置和用户技能目录。执行 README 首页安装命令，核对 pnpm 锁文件解析到 [main 的 f6dff5f](https://github.com/SHENGWU46/dsh-skills-manager/commit/f6dff5f15f390c04b665b8c6c7c7a67e3e1041f3)。只在该配置关闭首次账号引导。未修改 DSH 源码。

| 验收项 | 验证方式与结果 |
| --- | --- |
| 入口和市场 | 中英文设置页独立入口、双标签切换。联网查询 find-skills，核对简介、来源、安装量和原页链接。 |
| 安装与重复安装 | 确认安装到用户目录，由默认预设核对名称和路径。重复安装可取消，中文流程确认覆盖。 |
| 读取与更新 | 读取同名不同路径的示例技能。真实检查返回最新。仅在隔离目录写入模拟旧哈希并追加本地修改，分别取消两步确认并核对文件与记录未变。最后应用真实快照，DSH 回读验证并复查最新。 |
| 卸载 | 先取消，再确认移除目录包和独立 Markdown。磁盘复查相邻技能和来源记录仍在。 |
| 交互异常 | 浏览器拦截请求模拟加载、空结果、网络失败与重试。非法来源链接在真实设置页被拒绝。 |
| 来源失效与更新失败 | [更新测试](../test/updates.test.mjs) 注入来源缺失、来源不匹配、断网、暂存及回读失败，核对旧版本保留。 |
| 路径安全 | [操作测试](../test/actions.test.mjs) 与更新测试覆盖越界、链接及相邻目录保护。 |

## 构建和测试

在 #8 分支运行 `npm ci`、`npm run build`、`npm run typecheck`、`npm test`。构建产物无内容差异，类型检查通过，29 项测试全通过（含 README 安装命令回归测试）。`npm audit` 报告一项低危开发依赖告警，涉及 esbuild 的 Windows 开发服务器。本项目仅调用 build，未启用该服务器。

[浏览器测试](../test/webui.mjs) 默认不修改技能。完整操作验收额外启用了测试夹具和写入开关。请勿在日常配置中启用这些开关。

## 协作记录

[初始化 PR #9](https://github.com/SHENGWU46/dsh-skills-manager/pull/9) 记录 Matt Pocock Skills 的 setup-matt-pocock-skills、GitHub Issues 配置、ask-matt 和任务拆分流程。[需求 PR #11](https://github.com/SHENGWU46/dsh-skills-manager/pull/11) 关联需求总览 #10。流程依据仓库记录和本地技能目录核对，无法仅从 Git 历史证明每次工具调用的时间。

| 任务与决策 | 功能分支及合并记录 |
| --- | --- |
| [#1 设置入口与双语](https://github.com/SHENGWU46/dsh-skills-manager/issues/1) | [#12](https://github.com/SHENGWU46/dsh-skills-manager/pull/12) |
| [#2 市场搜索与异常处理](https://github.com/SHENGWU46/dsh-skills-manager/issues/2) | [#13](https://github.com/SHENGWU46/dsh-skills-manager/pull/13) |
| [#3 本地清单与同名路径](https://github.com/SHENGWU46/dsh-skills-manager/issues/3) | [#14](https://github.com/SHENGWU46/dsh-skills-manager/pull/14) |
| [#4 安装及覆盖保护](https://github.com/SHENGWU46/dsh-skills-manager/issues/4) | [#15](https://github.com/SHENGWU46/dsh-skills-manager/pull/15) |
| [#5 检查更新与来源绑定](https://github.com/SHENGWU46/dsh-skills-manager/issues/5) | [#17](https://github.com/SHENGWU46/dsh-skills-manager/pull/17) |
| [#6 更新确认与回滚](https://github.com/SHENGWU46/dsh-skills-manager/issues/6) | [#18](https://github.com/SHENGWU46/dsh-skills-manager/pull/18) |
| [#7 精确卸载](https://github.com/SHENGWU46/dsh-skills-manager/issues/7) | [#16](https://github.com/SHENGWU46/dsh-skills-manager/pull/16) |

逐一核对以上 Issue 的决策评论及 PR 中的关联、验证结果、AI 工具与模型（OpenAI Codex / GPT-6）和人工选择。仓库公开，[提交历史](https://github.com/SHENGWU46/dsh-skills-manager/commits/main/) 保留功能提交及合并记录。

## 交付边界

演示采用实际设置页分步截图和安装、测试输出摘录。旧版本标记为测试数据，更新下载及文件替换实际执行。对接 HR 的提交需另行确认，24 小时从实际收题时间起算。
