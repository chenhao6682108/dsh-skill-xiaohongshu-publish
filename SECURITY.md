# Security

## What this plugin does on your machine

It registers a skill (`xiaohongshu-publish`) into the harness skill registry. The
skill body, when loaded by the model, drives **your local Chrome** through the
opencli Browser Bridge extension to operate `creator.xiaohongshu.com` (and the
main site for comments):

- generate 3:4 card images locally (Playwright screenshot, files written to an
  output directory you choose);
- upload those images to the Xiaohongshu creator platform in your browser;
- fill title / body / topics and publish via the page's `xhs-publish-btn`
  component (or save a draft first, for your confirmation);
- read note status / violation details and post comments.

## What it never does

- No network requests from the plugin code itself — all browsing happens in
  your browser session;
- No credentials, cookies, or tokens are read, stored, or transmitted by the
  plugin;
- No audio files, local playlists, or unrelated local data are touched.

## Trust boundary

The plugin only **registers instructions**; it executes nothing on install. The
actual browser automation happens when the model loads the skill and runs the
documented opencli commands against your already-logged-in Chrome. Review the
skill body (`skills/xiaohongshu-publish/SKILL.md`) before first use — it lists
every command and selector the flow relies on.

## Requirements & notes

- `opencli` daemon + Browser Bridge extension v1.0.27+ (v1.0.23 has a
  file-chooser upload bug);
- Chrome logged in to the Xiaohongshu creator platform (and main site for
  comments);
- Playwright is needed only by `scripts/gen_cards.cjs` to render card images.
