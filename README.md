# dsh-skill-xiaohongshu-publish

English | [中文](README.zh.md)

Ships the `xiaohongshu-publish` skill as an installable [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (`dsh`) plugin. It is a **skill plugin**: once installed, `xiaohongshu-publish` shows up in the session skill catalog and the model loads it on demand to operate the Xiaohongshu creator platform through **your locally logged-in Chrome** (opencli Browser Bridge).

It stores no credentials, uploads no passwords, and makes no network requests itself — all browsing happens in your own browser.

## Version compatibility (important)

| Plugin | DSH | Browser tool surface |
|---|---|---|
| **0.2.x (current)** | `>=0.2.0-rc.1 <0.3.0` | Only `browser_index` / `browser_call`; the real work happens through actions such as `opencli.run`, `act.*` and `script.evaluate` |
| 0.1.x (legacy) | `>=0.1.2-rc.1 <0.2.0` | Old flat tools `browser_open` / `browser_opencli_status` / `browser xhs …` |

Since 0.2.0 the skill body targets DSH 0.2.x: everything goes through `browser_index` / `browser_call`, and publishing is a single opencli `xiaohongshu publish` run (`--card-text` text cards, `--images`, `--topics`, `--draft`). Do **not** use the 0.1.x command style on 0.2.x.

## What the skill does

| Capability | Detail |
|---|---|
| Publish image-text notes | Text-card images (`--card-text` + `--card-style`, 21 styles) or local images (`--images`, up to 9) → title/body/topics → draft confirmation → publish |
| Draft-confirm workflow | Save a draft with `--draft` for review, then publish the final version without `--draft` (default flow) |
| Review / rate-limit handling | `creator-notes` / `creator-note-detail` for status and metrics, `note` for the public page, `delete-note` (dry-run by default) for a compliant re-publish, App appeal path |
| Comments | `comments` to read (needs the full `xsec_token` URL), UI path to post, comment manager to delete; pinning requires the App |
| Card templates | Prefer `--card-text`; custom brand cards via `scripts/gen_cards.cjs` (Playwright, 1080×1440, finds playwright in the DSH profile automatically) |

## Requirements

- **DSH 0.2.x** (`engines.dsh: >=0.2.0-rc.1 <0.3.0`);
- **Chrome** logged in to `creator.xiaohongshu.com` (publishing) and `www.xiaohongshu.com` (comments);
- **opencli** daemon running + Browser Bridge extension **v1.0.27+** (v1.0.23 has the file-chooser upload bug), reached through the browser plugin's `opencli.*` actions;
- **playwright** (card script only); the script looks in `~/.dsh/profiles/web/node_modules` by itself;
- Windows / macOS.

## Install

```sh
dsh plugin --profile web add @chenhao6682108/dsh-skill-xiaohongshu-publish           # from npm
dsh plugin --profile web add github:chenhao6682108/dsh-skill-xiaohongshu-publish     # from GitHub
dsh plugin --profile web add .                                                       # local checkout
```

Restart `dsh web`, then just ask: "publish this note to Xiaohongshu" or "comment on my note". The skill loads automatically.

Uninstall: `dsh plugin --profile web remove @chenhao6682108/dsh-skill-xiaohongshu-publish`.

## First run

1. Ensure the opencli extension is connected: `browser_call {action:"opencli.status"}` shows `[OK] Extension: connected` (or run `opencli doctor`);
2. Ensure Chrome is logged into the Xiaohongshu creator platform (`opencli xiaohongshu whoami` returns your account);
3. Hand the copy and images to the model — it will save a draft for your confirmation before publishing.

## Security

- Operates only through your locally logged-in Chrome session;
- No network requests, no credential files touched by the plugin;
- Publishing goes through the draft-confirmation flow before anything is posted.

See [SECURITY.md](SECURITY.md).
