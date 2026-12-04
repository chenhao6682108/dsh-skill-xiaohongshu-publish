---
name: xiaohongshu-publish
description: 用本机 Chrome + opencli Browser Bridge 在小红书创作平台发布图文笔记的完整 SOP：前置检查、配图生成、图片上传、标题正文填写、话题添加、草稿确认流程、正式发布、审核/限流/违规处理与申诉、发评论与评论置顶注意事项。触发词：发小红书、发笔记、小红书发布、小红书草稿、小红书审核、小红书限流、发评论、评论置顶。
---

# 小红书发笔记 SOP（xiaohongshu-publish）

用本机 Chrome（已登录 creator.xiaohongshu.com）通过 opencli Browser Bridge 扩展自动化发布图文笔记。

## 一、前置检查（每次必做）

1. `browser_opencli_status` 确认：
   - `[OK] Extension: connected`，版本 **v1.0.27+**（v1.0.23 有 fileChooserOpened bug，必升级）；
   - `[OK] Daemon: running`；两个 profile 都连着时先 `profile use <id>` 选默认。
2. 确认登录态：`browser xhs open https://creator.xiaohongshu.com/publish/publish` 后页面顶部出现账号名即已登录；未登录则让用户扫码/短信登录。
3. 扩展升级：GitHub releases 下载 `opencli-extension-v1.0.27.zip` 覆盖 `~/.dsh/opencli-extension`，用户到 `chrome://extensions` 点扩展卡片上的刷新(↻)。

## 二、标准发布流程（草稿确认制）

> 原则：**先存草稿，让用户确认内容，再正式发布。** 除非用户明确要求直接发。

1. **配图**：生成 3:4（1080x1440）卡片图。纯设计卡片（米色底 #FDF7EF + 橙色 #E8590C 强调 + 大字号），**绝不使用其他平台界面截图**（网易云/微信等截图会被判「展示其他平台界面」→ 限流）。模板脚本见 `scripts/gen_cards.cjs`。
2. **打开发布页**：`browser xhs open "https://creator.xiaohongshu.com/publish/publish?from=menu_left&target=image"`
3. **激活手势**：先 `browser xhs click <上传图文tab索引>`（产生 user activation，否则上传时 file chooser 打不开）。
4. **上传图片**：`browser xhs upload <file input索引> 图1 图2 ...`（file input 索引从 state 取，通常 97；支持多图）。
5. **填标题**：`browser xhs fill <标题输入索引> "标题"`（≤20 字）。
6. **填正文**：`browser xhs fill <正文索引> "正文"`（≤1000 字；换行用单个 \n，编辑器会自动转成段间空行）。
7. **加话题**（可选）：
   - `browser xhs eval "(() => { const el = document.querySelector('[contenteditable=true]'); el.focus(); ... document.execCommand('insertText', false, ' #话题') })()"`
   - 然后 `browser xhs keys Enter` 选择联想第一个结果；
   - 验证 `[话题]` 标记数量增加；未变成话题的纯文本要删除（`execCommand('delete')` 循环）。
   - 话题联想对部分词不弹（如 #Swing #BPM），能成则加，不成删掉纯文本，不强求。
8. **存草稿**：填完后**不点发布**。离开页面（open 其他页/关闭 tab）时编辑器自动存草稿 → 用户在「草稿箱」预览确认。
9. **正式发布**（用户确认后）：`browser xhs eval "document.querySelectorAll('xhs-publish-btn')[0]._onPublish()"`
   - 普通点击「发布」无效！必须调用 `<xhs-publish-btn>` web component 的 `_onPublish()`（host 方法，closed shadow root）。
10. **验证**：URL 跳转 `/publish/success` 或 `xiaohongshu creator-notes` 出现新笔记。

## 三、发布前检查清单（防限流）

- 正文**无导流词**：「去 XX 平台搜/看」「公众号」「小程序」等一律删；
- 配图**无其他平台界面截图**（含聊天截图、订单截图、店招）；
- **无版权敏感词**：「下载 mp3」「歌曲下载」「破解」等改中性描述（同步/整理）；
- 标题 ≤20 字；正文 ≤1000 字；至少 1 张图；
- 产品介绍弱化（「插件」→「小工具」），不要像广告。

## 四、审核 / 限流处理

1. 查状态：笔记管理页 `https://creator.xiaohongshu.com/new/note-manager`（已发布/审核中/未通过），或 statistics 页看「笔记状态正常 / 审核未通过」。
2. 看违规原因：statistics 页「查看修改建议」用 eval 点击 `<a>` 打开弹窗，读取「违规内容」（常为「推广其他平台」）。
3. 网页端限制：「修改笔记」按钮常点击失效；「未通过」笔记无网页删除入口 → 让用户**在小红书 App 内**编辑/删除/申诉。
4. 处理：删除重发**合规修改版**（去导流、换纯卡片图、改敏感词）。

## 五、常见坑

| 现象 | 原因 / 处理 |
|---|---|
| `Page.fileChooserOpened not received` | 扩展 v1.0.23 的 bug → 升级 v1.0.27 |
| `ref=97 not found` | 编辑器未渲染完 → 先等 2.5–3s 再 state |
| 上传后索引全变 | 每次上传/切页后重新 `state` 取新索引 |
| 话题联想不弹 | 换安全词（#歌单 #音乐 #舞会）或放弃；勿留纯文本 |
| `_onPublish` 报错 | 确认 host 存在且有 `_onPublish` 方法；先 `state` |
| 发布后页面重置+草稿(1) | 误点了侧边栏「发布笔记」入口 → 该按钮是入口不是提交 |
| tab 状态混乱 | `tab list` / `tab select`，或重新 `open` |
| 多 profile 报错 | `profile list` → `profile use <id>` |

## 六、配图模板

`scripts/gen_cards.cjs`：Playwright 打开本地 HTML（1080x1440）截图。
- 封面卡：badge + 大标题 + 分隔线 + 副标题 + 底部 @账号；
- 规则/清单卡：编号条目；
- 流程图卡：文字箭头（网易云 ⇄ 电脑曲库 ⇄ MusicBee）。
- 运行：`node gen_cards.cjs`（依赖 ~/.dsh/profiles/web/node_modules/playwright）。

## 七、发评论 / 评论区操作

### 打开笔记页（关键：需要 xsec_token）
- `/explore/{noteId}` 直接访问会 404（「当前笔记暂时无法浏览」），必须带签名参数。
- 方法：主站搜索 `https://www.xiaohongshu.com/search_result?keyword=标题关键词` → 等结果出现自己笔记（含账号名+标题）→ 用 eval 取卡片 `<a>` 的 `href`（形如 `/search_result/{noteId}?xsec_token=...`）→ 拼完整 URL `https://www.xiaohongshu.com` + href 直接 open。
- 打开后自动重定向为 `/explore/{noteId}?xsec_token=...&xsec_source=pc_feed`。

### 发评论步骤
1. 评论输入框选择器：`p.content-input`（contenteditable，可见）。
2. 输入：eval 聚焦 + 光标移到末尾 + `document.execCommand('insertText', false, '评论内容')`。
3. 发送：`button.btn.submit`（先确认 `disabled === false`，class 不含 `gray`）。
   - CDP click 可能 `hit: "ancestor"` 不生效 → 用 eval `document.querySelector('button.btn.submit').click()`。
4. 验证：评论区出现「共 N 条评论」且能看到作者评论（如「芝士蜗牛 … 刚刚」）。

### 评论内容红线（同正文审核）
- 不出现外部平台名（WorkBuddy 等）、链接、引导词（「去 XX 搜/看」）。
- 即使不带平台名，评论若被系统判「推广其他平台」也可能折叠/删除——发完盯一两天，别反复补发。

### 评论管理（查看/删除）
- `https://creator.xiaohongshu.com/new/comment-manager?noteId={noteId}`（**必须带 noteId**，否则报「缺少笔记 ID」）。
- 评论列表行仅有「删除评论」按钮，无置顶。

### 评论置顶（网页版做不到）
- 网页版评论菜单（`.comment-menu`）无置顶项；评论管理只支持删除。
- 置顶只能在小红书 App：笔记详情 → 长按作者评论 →「置顶」。
- 结论：网页端到此为止，告知用户去 App 操作即可，不要反复尝试。

### 常见坑（评论）
- `p.content-input` 找不到：笔记页未渲染完，等 3–4s 再 eval。
- 点发送后评论区仍「这是一片荒地」、输入框内容还在：提交未生效 → eval `btn.click()` 重试一次。
- 笔记 404：链接缺 xsec_token，或笔记审核中未公开；从搜索结果/主页上下文重新取签名链接。
