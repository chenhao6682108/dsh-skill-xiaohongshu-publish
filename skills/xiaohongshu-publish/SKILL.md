---
name: xiaohongshu-publish
description: 在本机 Chrome 上发布、管理小红书图文笔记的完整 SOP，面向 DSH 0.2.x 的 browser_index / browser_call 工具面：前置检查（opencli daemon + Browser Bridge 扩展）、文字配图卡片或本地图片、标题/正文/话题、草稿确认制发布、审核与限流处理、发评论与评论置顶。触发词：发小红书、发笔记、小红书发布、小红书草稿、小红书审核、小红书限流、发评论、评论置顶。
whenToUse: 用户要求在小红书发图文笔记、存草稿待确认、查笔记审核/限流状态、在笔记下发评论或管理评论时加载。
triggers:
  - 发小红书
  - 发笔记
  - 小红书发布
  - 小红书草稿
  - 小红书审核
  - 小红书限流
  - 发评论
  - 评论置顶
---

# 小红书发笔记 SOP（xiaohongshu-publish · DSH 0.2.x）

用本机 Chrome（已登录 `creator.xiaohongshu.com` / `www.xiaohongshu.com`）通过 opencli Browser Bridge 操作小红书创作平台。全部浏览行为发生在用户自己的浏览器里，不保存任何账号凭据。

## 〇、先认工具面（0.1.x → 0.2.x 的最大变化）

DSH 0.2.x 的浏览器插件**只注册两个工具**：`browser_index`（查动作）和 `browser_call`（执行动作）。旧写法 `browser_open`、`browser_opencli_status`、`browser xhs open ...`、`browser_evaluate` 通通不存在了，遇到一律换成下表：

| 想做的事 | 现在这样调 |
|---|---|
| 查动作/参数 | `browser_index {action:"act.click"}`；`browser_index {query:"upload"}` |
| 前置诊断 | `browser_call {action:"opencli.status"}` |
| 打开页面 | `browser_call {action:"target.open", args:{url}}` |
| 读页面/控件 | `browser_call {action:"observe.read", args:{sections:["controls"], includeValues:true}}` |
| 点击 / 填字 / 按键 | `browser_call {action:"act.click", args:{selector}}`、`act.fill`、`act.press` |
| 上传本地文件 | `browser_call {action:"act.upload", args:{selector, files:["C:\\…\\1.png"]}}` |
| 执行页面 JS | `browser_call {action:"script.evaluate", args:{expression:"(() => …)()"}}` |
| 跑 opencli 命令 | `browser_call {action:"opencli.run", args:{args:["xiaohongshu","publish", …], timeoutMs:120000}}` |
| 查 opencli 适配器 | `browser_call {action:"opencli.catalog", args:{site:"xiaohongshu"}}` |

审批：`automationMode: unrestricted` 时上面这些动作都免审批；`standard` 模式下 `act.*` / `act.upload` / `script.evaluate` / `opencli.run` 需要用户点批准。**如果会话本身禁用了审批，这些动作会被直接拒绝**——此时只能用 `target.open`、`observe.read`、`opencli.status` 等只读动作，并明确告知用户：要发笔记必须放开审批或把 `automationMode` 调成 `unrestricted`，不要反复重试。

## 一、前置检查（每次必做）

1. `browser_call {action:"opencli.status"}`，必须同时看到：
   - `[OK] Daemon: running on port …`
   - `[OK] Extension: connected`
2. 扩展连不上时按顺序排查：
   - Chrome 没开 → 先让用户打开 Chrome；
   - `chrome://extensions` 里没有 OpenCLI → 「加载已解压的扩展程序」选 `~/.dsh/opencli-extension`（本机版本 1.0.27，低于 1.0.27 有上传 file chooser bug）；
   - 已有卡片但离线 → 点该卡片的刷新（↻）；
   - 仍不行 → `browser_call {action:"opencli.run", args:{args:["daemon","restart"]}}` 后再查一次。
3. 登录态：`browser_call {action:"opencli.run", args:{args:["xiaohongshu","whoami","-f","json"]}}` 返回账号即已登录；未登录跑 `… ["xiaohongshu","login"]`（打开登录页等用户扫码，默认 300 秒）。
4. 多 Chrome profile：`opencli.run ["profile","list"]` 看别名；需要时给命令加 `--profile <alias>`（或 `opencli.run` 的 `args.profile` 参数）。

## 二、发布流程（默认草稿确认制）

> 原则：**先存草稿，让用户在草稿箱确认内容，再发正式版。** 除非用户明确要求直接发。

### 1. 准备内容

- 标题 ≤ 20 字；正文 ≤ 1000 字；先过一遍第三节清单；
- 配图二选一：
  - **文字配图（推荐，零素材）**：`--card-text "卡1文案|||卡2文案"`，多卡用 `|||` 分隔，卡内换行用 `\n`；`--card-style` 可选 21 种样式（`基础/边框/备忘/清新/涂写/便签/光影/涂鸦/简约/手写/插图/美漫/弥散/柔和/印刷/科技/贺卡/札记/书摘/手帐/几何`），跑 `opencli xiaohongshu publish --help` 看全量；
  - **本地图片**：`--images "C:\dir\1.png,C:\dir\2.png"`，绝对路径、≤9 张、jpg/png/gif/webp。

### 2. 存草稿

```jsonc
// browser_call
{ "action": "opencli.run",
  "args": { "args": ["xiaohongshu","publish","正文内容",
                     "--title","标题",
                     "--card-text","封面卡|||要点卡",
                     "--card-style","简约",
                     "--topics","歌单,音乐",
                     "--draft","true",
                     "-f","json"],
            "timeoutMs": 120000 } }
```

返回 `status: "✅ 暂存成功"` 即存好。列草稿：`["xiaohongshu","drafts","-f","json"]`；读回详情：`["xiaohongshu","draft-open","<id>"]`。让用户在「草稿箱」预览确认。

### 3. 正式发布（用户确认后）

把上一条命令里的 `--draft true` 去掉，**内容重新传一遍**（opencli 走完整 UI 流程，不复用草稿）。返回 `status: "✅ 发布成功"` 即成功。

### 4. 验证

- `["xiaohongshu","creator-notes","--limit","3","-f","json"]` 里出现新笔记标题；
- 或 `["xiaohongshu","search","标题关键词","-f","json"]` 能搜到。

### 5. 兜底：适配器失败时才走 UI 逐项操作

1. `target.open` 打开发布页 `https://creator.xiaohongshu.com/publish/publish?from=menu_left&target=image`；
2. `observe.read {sections:["controls"], includeValues:true}` 拿控件；
3. `act.click` 切「上传图文」tab（先产生 user activation，否则工具上传会被拒）；`act.upload` 选 `input[type=file]` 并传绝对路径；`act.fill` 填标题、正文；
4. 发布必须调 web component 的 host 方法（`<xhs-publish-btn>` 是 closed shadow root，点普通按钮无效）：
   ```jsonc
   { "action": "script.evaluate",
     "args": { "expression": "(() => { const h = document.querySelectorAll('xhs-publish-btn')[0]; if (!h) return 'no-host'; if (typeof h._onPublish !== 'function') return 'no-method'; h._onPublish(); return 'ok'; })()" } }
   ```
5. 验证 URL 跳到 `/publish/success` 或 `creator-notes` 出现新笔记。

## 三、发布前检查清单（防限流）

- 正文**无导流词**：「去 XX 平台搜/看」「公众号」「小程序」「下载」等一律删；
- 配图**无其他平台界面截图**（含聊天截图、订单截图、店招）；
- **无版权敏感词**：「下载 mp3」「歌曲下载」「破解」等改中性描述（同步 / 整理）；
- 标题 ≤ 20 字；正文 ≤ 1000 字；至少 1 张图（文字配图算图）；
- 产品介绍弱化（「插件」→「小工具」），不要像广告。

## 四、审核 / 限流处理

1. 查状态：`["xiaohongshu","creator-notes","--limit","10","-f","json"]`（已发布 / 审核中 / 未通过）；
2. 看单篇数据与提示：`["xiaohongshu","creator-note-detail","<noteId>","-f","json"]`；
3. 看公开页：`["xiaohongshu","note","<带 xsec_token 的完整 URL>","-f","json"]`；
4. 违规原因弹窗这类纯 UI 细节：`target.open` 到 statistics / 笔记管理页，`act.click` 打开「查看修改建议」，`observe.read` 读「违规内容」（常见为「推广其他平台」）；
5. 删除重发：`["xiaohongshu","delete-note","<noteId>","-f","json"]` 默认是 **dry-run**（只核对目标），**必须先让用户确认**，再加 `--execute` 真删；
6. 网页端限制：「修改笔记」按钮常点击失效；「未通过」笔记没有网页删除入口 → 让用户在**小红书 App 内**编辑 / 删除 / 申诉，不要反复试。

## 五、常见坑

| 现象 | 原因 / 处理 |
|---|---|
| `[MISSING] Extension: not connected` | Chrome 没开或扩展没加载 → `chrome://extensions` 加载 `~/.dsh/opencli-extension` / 点刷新，再 `daemon restart` |
| `Redirected away from creator center — session may have expired` | 登录态失效 → `xiaohongshu login` |
| `Title is N chars — must be ≤ 20` | 标题超长，截断后重跑 |
| `Provide --card-text … or --images …` | 配图二选一必填，写笔记时别都省略 |
| `opencli.run` 超时（上限 120s） | 先 `drafts` / `creator-notes` 确认是否已成功，别盲目重发 |
| `文字配图模式追加的图片不支持 .gif` | 文字配图模式追加图不接受 gif |
| 话题没变成蓝色话题块 | `--topics` 依赖输入联想命中，个别词不弹；换通用词（#歌单 #音乐）或放弃，别留纯文本 `#xx` |
| 发布后仍停在 `/publish/publish` | 命令已报错未提交 → 读 output 里的 reason，按提示修，不要连发 |
| 旧写法 `browser_opencli_status` / `browser xhs …` 报「未知工具」 | 0.2.x 只有 `browser_index` / `browser_call` |
| 多 profile 报错 | `profile list` → `--profile <alias>` |
| `ref=97 not found` 之类的旧索引错误 | 0.2.x 已不用数字索引，改用 `observe.read` 的 controls 结果定位选择器 |

## 六、发评论 / 评论区操作

### 打开笔记页（关键：需要 xsec_token）

`/explore/{noteId}` 直接访问会 404。正确做法：
1. `["xiaohongshu","search","标题关键词","-f","json"]` 找到自己的笔记，拿结果里的完整 URL（形如 `https://www.xiaohongshu.com/search_result/{noteId}?xsec_token=…`）；
2. `target.open` 这个 URL，会重定向到 `/explore/{noteId}?xsec_token=…`。

### 读评论

```jsonc
{ "action": "opencli.run",
  "args": { "args": ["xiaohongshu","comments","<带 xsec_token 的完整 URL>",
                     "--limit","20","--with-replies","-f","json"] } }
```

### 发评论（opencli 无发评论命令，走 UI）

1. `target.open` 带 token 的笔记页，等 3–4 秒；
2. `observe.read {sections:["controls"], includeValues:true}` 找 `p.content-input`（contenteditable）；
3. `act.click` 聚焦，再 `script.evaluate` 用 `document.execCommand('insertText', false, '评论内容')` 写入（`act.type` 也可，但中文长文本用 insertText 更稳）；
4. 发送：`script.evaluate` 里 `document.querySelector('button.btn.submit')?.click()`（先确认 `disabled === false`、class 不含 `gray`）；CDP 点击可能命中祖先不生效，所以用 JS click；
5. 验证：再次 `comments` 能看到自己这条，或页面显示「共 N 条评论」。

### 评论管理 / 置顶

- 管理页：`https://creator.xiaohongshu.com/new/comment-manager?noteId={noteId}`（**必须带 noteId**，否则报「缺少笔记 ID」）；网页端只有「删除评论」；
- 置顶：网页端没有入口，只能在小红书 App 里长按作者评论 →「置顶」。到此为止，告知用户即可，不要反复尝试。

### 评论红线（同正文审核）

- 不出现外部平台名、链接、引导词（「去 XX 搜/看」）；
- 即使不带平台名，评论也可能被判「推广其他平台」折叠/删除——发完盯一两天，别反复补发。

## 七、配图

- **首选** `--card-text` + `--card-style`：小红书自己渲染文字卡片，不用本地素材，不会被判「其他平台截图」；
- **自定义品牌卡片**（米色底 `#FDF7EF` + 橙色 `#E8590C` 强调 + 大字号，1080×1440）用 `scripts/gen_cards.cjs`：
  - 用法 `node gen_cards.cjs <输出目录>`，默认输出到 `./out`；
  - 依赖 playwright，脚本会依次在本地 `node_modules`、`NODE_PATH`、DSH profile 的 `node_modules` 里找，找不到会给出提示；
  - 脚本里的文案是示例，改写 `cards` 里的 title/items/flow 即可。

## 八、版本兼容

- 本技能面向 **DSH 0.2.x**（插件 `engines.dsh: >=0.2.0-rc.1 <0.3.0`），要求浏览器插件为 0.2.x（只暴露 `browser_index` / `browser_call`）；
- 在 0.1.x 上装不了也不需要 —— 0.1.x 的工具面是旧的扁平 `browser_*` 工具，本文档不适用。
