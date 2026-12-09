# dsh-skill-xiaohongshu-publish

[English](README.md) | 中文

一个把 `xiaohongshu-publish` 技能打包成 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（`dsh`）插件的仓库。它是**技能型插件**：装上之后，`xiaohongshu-publish` 和其它技能一样出现在会话技能目录里，模型按需加载并调用，通过你**本机已登录的 Chrome**（opencli Browser Bridge）操作小红书创作平台。

不保存任何账号凭据、不上传密码、不在插件层做网络请求——浏览行为全部发生在你自己的浏览器里。

## 版本兼容（重要）

| 插件版本 | DSH 版本 | 浏览器工具面 |
|---|---|---|
| **0.2.x（当前）** | `>=0.2.0-rc.1 <0.3.0` | 只有 `browser_index` / `browser_call` 两个工具，`browser_call` 里执行 `opencli.run` / `act.*` / `script.evaluate` 等动作 |
| 0.1.x（旧） | `>=0.1.2-rc.1 <0.2.0` | 旧扁平工具 `browser_open` / `browser_opencli_status` / `browser xhs …` |

0.2.0 起技能正文按 DSH 0.2.x 重写：所有操作都走 `browser_index` / `browser_call`，发布由 opencli 的 `xiaohongshu publish` 适配器一次完成（`--card-text` 文字配图、`--images` 本地图片、`--topics`、`--draft` 草稿）。**不要**在 0.2.x 上用 0.1.x 的命令写法。

## 技能能做什么

| 能力 | 说明 |
|---|---|
| 发布图文笔记 | 文字配图卡片（`--card-text` + `--card-style`，21 种样式）或本地图片（`--images`，≤9 张）→ 标题/正文/话题 → 草稿确认 → 正式发布 |
| 草稿确认流程 | 先 `--draft` 存草稿让用户预览确认，确认后去掉 `--draft` 发正式版（默认流程） |
| 审核 / 限流处理 | `creator-notes` / `creator-note-detail` 查状态与数据、`note` 查公开页、`delete-note`（默认 dry-run）删除重发、App 申诉入口 |
| 评论 | `comments` 读评论（需带 `xsec_token` 的完整 URL）、UI 路径发评论、评论管理页删除；置顶需 App（网页端不支持） |
| 配图模板 | 首选 `--card-text`；自定义品牌卡片用 `scripts/gen_cards.cjs`（Playwright 渲染 1080×1440，自动从 DSH profile 找 playwright） |

## 环境要求

- **DSH 0.2.x**（本插件 `engines.dsh: >=0.2.0-rc.1 <0.3.0`）；
- **Chrome**：已登录 `creator.xiaohongshu.com`（发布）与 `www.xiaohongshu.com`（评论）；
- **opencli**：daemon 运行中 + Browser Bridge 扩展 **v1.0.27+**（v1.0.23 有 fileChooser 上传 bug），由浏览器插件 `opencli.*` 动作调用；
- **playwright**（仅 `scripts/gen_cards.cjs` 需要），脚本会自动在 `~/.dsh/profiles/web/node_modules` 里找；
- Windows / macOS 均可。

## 安装

```sh
dsh plugin --profile web add @chenhao6682108/dsh-skill-xiaohongshu-publish           # 从 npm 安装
dsh plugin --profile web add github:chenhao6682108/dsh-skill-xiaohongshu-publish     # 直接从 GitHub 安装
dsh plugin --profile web add .                                                       # 从本地 checkout 安装
```

重启 `dsh web` 后，直接对模型说「帮我发一篇小红书」「把这篇文案发到小红书」「在笔记下评论」，它会自动加载技能按 SOP 执行。

卸载：`dsh plugin --profile web remove @chenhao6682108/dsh-skill-xiaohongshu-publish`。

## 首次使用

1. 确认 opencli 扩展已连接：`browser_call {action:"opencli.status"}` 里出现 `[OK] Extension: connected`（或自己跑 `opencli doctor`）；
2. 确认 Chrome 已登录小红书创作平台（`opencli xiaohongshu whoami` 能返回账号）；
3. 把文案与配图交给模型即可，发布前会先存草稿请你确认。

## 安全

- 只通过本机已登录的 Chrome 操作，来源是**你自己的登录态**；
- 插件代码本身不发起网络请求、不读写账号密码文件；
- 发布内容与评论会先给你看（草稿确认制），确认后才发布。

详见 [SECURITY.md](SECURITY.md)。
