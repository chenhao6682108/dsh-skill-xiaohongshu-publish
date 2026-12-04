# dsh-skill-xiaohongshu-publish

[English](README.md) | 中文

一个把 `xiaohongshu-publish` 技能打包成 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（`dsh`）插件的仓库。它是**技能型插件**：装上之后，`xiaohongshu-publish` 和其它技能一样出现在会话技能目录里，模型按需加载并调用，通过你**本机已登录的 Chrome**（opencli Browser Bridge）操作小红书创作平台。

不保存任何账号凭据、不上传密码、不在插件层做网络请求——浏览行为全部发生在你自己的浏览器里。

## 技能能做什么

| 能力 | 说明 |
|---|---|
| 发布图文笔记 | 生成 3:4 封面卡片 → 上传图片 → 填标题/正文/话题 → **草稿确认制** → 调用 `xhs-publish-btn` 组件发布 |
| 草稿确认流程 | 先存草稿让用户预览确认，确认后再发正式版（默认流程） |
| 审核 / 限流处理 | 查「笔记状态」、看「查看修改建议」违规详情、删除重发合规修改版、App 申诉入口 |
| 发评论 / 查评论 | 带 `xsec_token` 的笔记页打开、发评论、评论管理页查看/删除；置顶需 App 操作（网页端不支持） |
| 配图模板 | `scripts/gen_cards.cjs`：Playwright 渲染 3:4（1080×1440）提示卡，可改内容直接出图 |

## 环境要求

- **Chrome**：已登录 `creator.xiaohongshu.com`（发布）与 `www.xiaohongshu.com`（评论）
- **opencli**：daemon 运行中 + Browser Bridge 扩展 **v1.0.27+**（v1.0.23 有 fileChooser 上传 bug）
- **playwright**（仅配图脚本需要）：`~/.dsh/profiles/web/node_modules/playwright` 或全局安装
- Windows / macOS 均可

## 安装

```sh
dsh plugin --profile web add @chenhao6682108/dsh-skill-xiaohongshu-publish           # 从 npm 安装
dsh plugin --profile web add github:chenhao6682108/dsh-skill-xiaohongshu-publish     # 直接从 GitHub 安装
dsh plugin --profile web add .                                                       # 从本地 checkout 安装
```

重启 `dsh web` 后，直接对模型说「帮我发一篇小红书」「把这篇文案发到小红书」「在笔记下评论」，它会自动加载技能按 SOP 执行。

卸载：`dsh plugin --profile web remove @chenhao6682108/dsh-skill-xiaohongshu-publish`。

## 首次使用

1. 确认 opencli 扩展已连接：对话里让模型检查，或自己跑 `opencli doctor`；
2. 确认 Chrome 已登录小红书创作平台；
3. 把文案与配图交给模型即可，发布前会先存草稿请你确认。

## 安全

- 只通过本机已登录的 Chrome 操作，来源是**你自己的登录态**；
- 插件代码本身不发起网络请求、不读写账号密码文件；
- 发布内容与评论会先给你看（草稿确认制），确认后才发布。

详见 [SECURITY.md](SECURITY.md)。
