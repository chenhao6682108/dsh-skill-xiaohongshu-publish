# dsh-skill-xiaohongshu-publish

English | [中文](README.zh.md)

Ships the `xiaohongshu-publish` skill as an installable [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (`dsh`) plugin. It is a **skill plugin**: once installed, `xiaohongshu-publish` shows up in the session skill catalog and the model loads it on demand to operate the Xiaohongshu creator platform through **your locally logged-in Chrome** (opencli Browser Bridge).

It stores no credentials, uploads no passwords, and makes no network requests itself — all browsing happens in your own browser.

## What the skill does

| Capability | Detail |
|---|---|
| Publish image-text notes | Generate 3:4 cover cards → upload images → fill title/body/topics → **draft confirmation** → publish via the `xhs-publish-btn` component |
| Draft-confirm workflow | Save a draft for user review first, publish the final version after confirmation (default flow) |
| Review / rate-limit handling | Check note status, read the "view revision advice" violation details, delete & re-publish a compliant version, App appeal path |
| Comments | Open notes with `xsec_token`, post comments, check comments via comment manager; pinning requires the App (web UI has no entry) |
| Card templates | `scripts/gen_cards.cjs`: render 3:4 (1080×1440) tip cards with Playwright, edit content and re-run |

## Requirements

- **Chrome** logged in to `creator.xiaohongshu.com` (publishing) and `www.xiaohongshu.com` (comments)
- **opencli** daemon running + Browser Bridge extension **v1.0.27+** (v1.0.23 has the file-chooser upload bug)
- **playwright** (card script only), e.g. `~/.dsh/profiles/web/node_modules/playwright`
- Windows / macOS

## Install

```sh
dsh plugin --profile web add @chenhao6682108/dsh-skill-xiaohongshu-publish           # from npm
dsh plugin --profile web add github:chenhao6682108/dsh-skill-xiaohongshu-publish     # from GitHub
dsh plugin --profile web add .                                                       # local checkout
```

Restart `dsh web`, then just ask: "publish this note to Xiaohongshu" or "comment on my note". The skill loads automatically.

Uninstall: `dsh plugin --profile web remove @chenhao6682108/dsh-skill-xiaohongshu-publish`.

## First run

1. Ensure the opencli extension is connected (`opencli doctor`);
2. Ensure Chrome is logged into the Xiaohongshu creator platform;
3. Hand the copy and images to the model — it will save a draft for your confirmation before publishing.

## Security

- Operates only through your locally logged-in Chrome session;
- No network requests, no credential files touched by the plugin;
- Publishing goes through the draft-confirmation flow before anything is posted.

See [SECURITY.md](SECURITY.md).
