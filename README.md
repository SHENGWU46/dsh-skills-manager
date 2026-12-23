# DSH Skills Manager

在 DeepSeek Harness 的 WebUI 设置中打开 **技能管理**。当前预览版支持中英文导航、技能市场和已安装两个标签页。支持搜索 Skills.sh 和查看本机列表。支持经确认安装与卸载，支持检查更新，暂不执行更新。

## 安装预览版

在已安装 DSH 与 pnpm 的终端执行以下命令。命令使用当前预览分支（分支合并后可移除 # 及后面的分支名），仓库随附构建产物，无需安装开发依赖。

```sh
dsh plugin --profile web add github:SHENGWU46/dsh-skills-manager#feat/5-check-updates
```

启动或重启 `dsh web`，进入 **设置 → 技能管理**（Settings → Skill Manager）。点击标签或使用左右方向键、Home 和 End 切换。界面跟随 DSH 语言。

已验证 Windows、Node.js 24.24.0、pnpm 11.25.0、DSH 0.3.0-rc.5 与 Microsoft Edge。卸载插件可运行 `dsh plugin --profile web remove dsh-skills-manager`。

## 技能市场

搜索和详情请求由 DSH 宿主发往 www.skills.sh。搜索结果附带来源、安装量和原页链接，简介取自对应详情页。若某一条简介不可用，仍可查看原页。没有匹配结果时可更换关键词，网络失败时可重试。

### 安装与覆盖

点击“安装”后核对来源、技能名与用户级目标。仅从 Skills.sh 下载文本快照，安装前请确认信任该来源。覆盖会替换整个目标技能目录。检测到本地改动或缺少本地基准时，需再次确认。两分钟内未确认或文件发生变化，请重新发起操作。

插件在 DSH 用户技能目录内暂存文件，用默认 Agent 预设核对 DSH 实际发现的名称与路径。失败时尝试恢复旧版本。每次最多处理 512 个文件、8 MiB 的文本内容，安装记录保存来源与本地、远端内容基准。若第三方使用自定义技能根目录或同名项阻止默认预设识别该路径，安装无法通过验证。

## 已安装

打开标签页或点击刷新，重新读取 DSH 用户技能目录和启动目录所属项目的 DSH 技能目录。项目位置取宿主启动目录向上最近的 Git 仓库，找不到时取启动目录。列表不随会话工作区切换。当前不扫描其他工具、外部链接、系统保留项或额外自定义目录。

同时识别目录形式和单文件 Markdown 技能，显示级别与相对位置。来源只使用同目录下插件记录的精确路径匹配，缺少有效记录时显示来源未知，不按同名推断。

### 检查更新

在“已安装”点击“检查更新”。上次成功安装保存的远端哈希用于判断远端是否变化，本地内容指纹独立判断修改。检查只读，不会把远端新版本记为已安装。网络失败时可重试，来源失效时请核对详情页。

对来源未知的技能，粘贴 Skills.sh 详情页链接，核对来源与技能位置后再确认绑定。仅接受同名技能，取消不会写入。绑定只记录来源，不推断版本。缺少基准或远端哈希时显示“无法判断”。

### 卸载

点击“卸载”后核对名称、来源、级别和位置。目录包将移除其整个目录（含本地修改），单文件只移除该文件。来源未知也可以卸载。确认后目标先移出发现位置，默认预设核对原路径不再可见后才清理备份及对应记录。确认过期、目标变化或路径不安全时请刷新并重新核对。

## 开发与测试

在仓库根目录执行：

```sh
npm ci
npm run build
npm run typecheck
npm test
```

构建生成 DSH 加载的 WebUI 模块。修改客户端后需重新构建并一并提交产物。类型检查验证 TypeScript 源码，自动化测试核对发布包的宿主入口与浏览器模块注册。

### 在真实 DSH 设置页验证

下面的 PowerShell 示例在当前终端使用全新的临时 DSH 配置，安装本地工作副本。另开终端执行浏览器测试。不要将带认证信息的本机启动链接写入提交或日志。

```powershell
$env:DSH_HOME = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
dsh plugin --profile web add "$PWD"
# 仅在该临时配置中关闭首次账号引导
Set-Content -LiteralPath "$env:DSH_HOME\profiles\web\cordis.patch.yml" -Value "- id: ui-settings-models
  config:
    credentialOnboarding: false"
dsh web --host 127.0.0.1 --port 0 --no-open
```

第二个终端也在仓库根目录中执行：

```powershell
$env:DSH_TEST_URL = Read-Host '粘贴第一个终端打印的完整本机链接'
node test/webui.mjs
```

测试通过 Playwright 启动无头 Edge，在 en-US 和 zh-CN 两个浏览器环境中打开设置，检查独立入口、默认标签、点击与键盘切换。测试会联网搜索 find-skills，并在浏览器中模拟延迟、空结果和网络失败。测试后在第一个终端按 Ctrl+C 停止服务。

[需求文档](docs/PRD.md) · [任务书](docs/TASKS.md) · [开发进度](https://github.com/SHENGWU46/dsh-skills-manager/issues)
