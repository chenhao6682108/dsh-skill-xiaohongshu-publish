# Security

## What this plugin does on your machine

It registers a skill (`xiaohongshu-publish`) into the harness skill registry. The
skill body, when loaded by the model, drives **your local Chrome** through the
browser plugin's `browser_index` / `browser_call` tools and the opencli Browser
Bridge extension, to operate `creator.xiaohongshu.com` (and the main site for
comments):

- publish text-card notes through opencli's `xiaohongshu publish`
  (`--card-text`, rendered by Xiaohongshu itself — no local files needed), or
  upload local images you point it at;
- optionally render custom 3:4 card images locally (`scripts/gen_cards.cjs`,
  Playwright screenshot, written to an output directory you choose);
- fill title / body / topics and publish, or save a draft first for your
  confirmation;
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
documented `browser_call` actions / opencli commands against your
already-logged-in Chrome. Review the skill body
(`skills/xiaohongshu-publish/SKILL.md`) before first use — it lists every action
and command the flow relies on.

## Requirements & notes

- DSH 0.2.x with the indexed browser tools (`browser_index` / `browser_call`);
- `opencli` daemon + Browser Bridge extension v1.0.27+ (v1.0.23 has a
  file-chooser upload bug);
- Chrome logged in to the Xiaohongshu creator platform (and main site for
  comments);
- Playwright is needed only by `scripts/gen_cards.cjs` to render custom card
  images.
