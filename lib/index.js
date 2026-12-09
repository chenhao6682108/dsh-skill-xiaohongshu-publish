/**
 * `@chenhao6682108/dsh-skill-xiaohongshu-publish` — ships the
 * `xiaohongshu-publish` skill as an installable DSH plugin.
 *
 * A Cordis function plugin with no dependencies and no build step: `apply()`
 * reads this package's bundled `skills/xiaohongshu-publish/SKILL.md`, parses
 * its frontmatter, and registers the body into the harness skill registry
 * (`ctx.skills`) with a directory resource base, so the relative `scripts/`
 * paths in the body resolve against the installed package.
 *
 * The registration surface is the DSH 0.2.x `SkillRegistration` contract
 * (`@deepseek-ai/dsh-skill`: name / description / whenToUse / content / source /
 * path / resourceBase / metadata), which keeps working after the 0.2.x
 * tool-surface migration (the browser plugin now exposes only `browser_index`
 * and `browser_call`; the skill body was rewritten for that surface).
 *
 * The plugin is a bundle: `cordis.patch.yml` inserts it into a profile's layer
 * stack when installed with `dsh plugin add`.
 *
 * @module @chenhao6682108/dsh-skill-xiaohongshu-publish
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** Plugin name shown by the loader. */
export const name = 'skill-xiaohongshu-publish'

/** The skill registry is the only host service this plugin touches. */
export const inject = ['skills']

const SKILL_DIR = new URL('../skills/xiaohongshu-publish/', import.meta.url)

/** Shown only when the bundled SKILL.md loses its frontmatter description. */
const FALLBACK_DESCRIPTION =
  'Xiaohongshu (RedNote) note publishing SOP for DSH 0.2.x: drive the creator platform through ' +
  'a local Chrome via the opencli Browser Bridge with browser_index / browser_call — preflight ' +
  'checks, text-card or image publishing, title/body/topics, draft-first confirmation, review / ' +
  'rate-limit handling, and comment reading/posting.'

/**
 * Parse leading YAML frontmatter into flat fields.
 *
 * Only the subset a SKILL.md uses is understood: `key: value` scalars and
 * `key:` followed by `- item` lists. Deeper YAML (nested maps, block scalars)
 * is not needed by any argument this plugin ships, so it is left alone rather
 * than half-parsed.
 *
 * @param {string} raw - full SKILL.md text.
 * @returns {{ fields: Record<string, string | string[]>, body: string }}
 */
function parseFrontmatter(raw) {
  const text = raw.replace(/^\uFEFF/, '')
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text)
  if (match === null) return { fields: {}, body: text }

  /** @type {Record<string, string | string[]>} */
  const fields = {}
  let key = null
  for (const line of match[1].split(/\r?\n/)) {
    if (line.trim() === '' || /^[ \t]*#/.test(line)) continue

    const item = /^[ \t]*-[ \t]+(.*)$/.exec(line)
    if (item !== null && key !== null) {
      const list = Array.isArray(fields[key]) ? fields[key] : []
      list.push(unquote(item[1].trim()))
      fields[key] = list
      continue
    }

    const pair = /^([A-Za-z][\w-]*)[ \t]*:[ \t]*(.*)$/.exec(line)
    if (pair === null) continue
    key = pair[1]
    const value = pair[2].trim()
    fields[key] = value === '' ? [] : unquote(value)
  }
  return { fields, body: text.slice(match[0].length) }
}

/**
 * Strip one layer of matching single or double quotes.
 * @param {string} value - raw scalar.
 * @returns {string} the unquoted scalar.
 */
function unquote(value) {
  const quoted = /^(['"])([\s\S]*)\1$/.exec(value)
  return quoted === null ? value : quoted[2]
}

/**
 * Register the bundled skill into the harness skill registry.
 * @param {import('@deepseek-ai/cordis').Context} ctx - plugin context.
 */
export function apply(ctx) {
  const source = readFileSync(new URL('SKILL.md', SKILL_DIR), 'utf8')
  const { fields, body } = parseFrontmatter(source)

  ctx.skills.register({
    name: typeof fields.name === 'string' ? fields.name : 'xiaohongshu-publish',
    description:
      typeof fields.description === 'string' && fields.description !== ''
        ? fields.description
        : FALLBACK_DESCRIPTION,
    ...(typeof fields.whenToUse === 'string' ? { whenToUse: fields.whenToUse } : {}),
    content: body.trim(),
    source: 'bundled',
    path: fileURLToPath(new URL('SKILL.md', SKILL_DIR)),
    resourceBase: { kind: 'directory', path: fileURLToPath(SKILL_DIR) },
    metadata: { triggers: fields.triggers ?? [] },
  })
}
