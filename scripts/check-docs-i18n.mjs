#!/usr/bin/env node
/**
 * Localization checker for the VitePress docs.
 *
 * For every Chinese page it finds the counterpart in the target locale and checks:
 *   - structure parity: heading levels, code fences, :: containers, images, links, tables
 *   - English-side health: internal links stay inside /<locale>/, anchors resolve,
 *     every page has an H1, and no Chinese text is left outside code blocks.
 *
 * Usage:
 *   node scripts/check-docs-i18n.mjs
 *   node scripts/check-docs-i18n.mjs --only=guide/layers.md,guide/clipping.md
 *   node scripts/check-docs-i18n.mjs --no-parity        # lint the target locale only
 *   node scripts/check-docs-i18n.mjs --locale=en
 *   node scripts/check-docs-i18n.mjs --partial          # tolerate links to pages not translated yet
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, resolve, relative } from 'node:path'
import process from 'node:process'

const ROOT = resolve(import.meta.dirname, '..')
const DOCS = join(ROOT, 'docs')

const SKIP_DIRS = new Set(['node_modules', 'public', '.vitepress', 'reference', 'cache', '.cache'])

let locale = 'en'
let only = null
let parity = true
let partial = false
for (const arg of process.argv.slice(2)) {
  if (arg === '--no-parity') parity = false
  else if (arg === '--partial') partial = true
  else if (arg.startsWith('--locale=')) locale = arg.slice('--locale='.length)
  else if (arg.startsWith('--only=')) only = arg.slice('--only='.length).split(',')
  else if (arg.startsWith('-')) {
    console.error(`Unknown option: ${arg}`)
    process.exit(2)
  } else only = arg.split(',')
}

const LOCALE_DIR = join(DOCS, locale)

/* ------------------------------------------------------------------ */
/* Markdown parsing                                                     */
/* ------------------------------------------------------------------ */

const CJK_RE = /[\u2e80-\u2eff\u3000-\u303f\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/
const FENCE_OPEN_RE = /^\s*(`{3,}|~{3,})\s*([^\s`]*)/
const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*\s*$/
const CONTAINER_RE = /^:::\s*([A-Za-z][\w-]*)?\s*$/
const LINK_RE = /\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g
const IMAGE_RE = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g

/**
 * VitePress heading slug (markdown-it-anchor defaults).
 */
function slugify(title) {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u0000-\u001f]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()
}

/** Returns text with fenced code blocks blanked out (line count preserved). */
function stripFences(text) {
  const lines = text.split('\n')
  let fence = null
  const out = []
  for (const line of lines) {
    const m = FENCE_OPEN_RE.exec(line)
    if (fence) {
      if (m && m[1][0] === fence.char && m[1].length >= fence.len && m[2] === '') fence = null
      out.push('')
      continue
    }
    if (m) {
      fence = { char: m[1][0], len: m[1].length }
      out.push('')
      continue
    }
    out.push(line)
  }
  return out.join('\n')
}

function parseMarkdown(raw) {
  const lines = raw.split('\n')
  const info = {
    headings: [],
    fences: [],
    containers: [],
    images: [],
    links: [],
    tables: []
  }

  let fence = null
  let tableRows = null
  let currentTable = null
  const closeTable = () => {
    if (currentTable !== null) {
      info.tables.push(currentTable)
      currentTable = null
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const fenceMatch = FENCE_OPEN_RE.exec(line)

    if (fence) {
      if (fenceMatch && fenceMatch[1][0] === fence.char && fenceMatch[1].length >= fence.len && fenceMatch[2] === '') {
        fence = null
      }
      continue
    }

    if (fenceMatch) {
      fence = { char: fenceMatch[1][0], len: fenceMatch[1].length }
      info.fences.push(fenceMatch[2] || '')
      continue
    }

    const heading = HEADING_RE.exec(line)
    if (heading) {
      info.headings.push({
        level: heading[1].length,
        text: heading[2].replace(/<!--.*?-->/g, '').trim(),
        line: i + 1
      })
      continue
    }

    const container = CONTAINER_RE.exec(line)
    if (container) {
      if (container[1]) info.containers.push(container[1])
      continue
    }

    if (line.trimStart().startsWith('|')) {
      if (currentTable === null) currentTable = 0
      currentTable++
      continue
    }
    closeTable()

    const images = [...line.matchAll(IMAGE_RE)]
    for (const m of images) {
      info.images.push({ alt: m[1], href: m[2], line: i + 1 })
    }
    const imageIdx = new Set()
    for (const m of line.matchAll(IMAGE_RE)) imageIdx.add(m.index)
    for (const m of line.matchAll(LINK_RE)) {
      if (imageIdx.has(m.index)) continue
      if (m.index > 0 && line[m.index - 1] === '!') continue
      info.links.push({ text: m[1], href: m[2], line: i + 1 })
    }
  }
  closeTable()
  return info
}

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function walk(dir, base = dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue
    const abs = join(dir, name)
    const stat = statSync(abs)
    if (stat.isDirectory()) {
      if (SKIP_DIRS.has(name) || abs === LOCALE_DIR) continue
      walk(abs, base, out)
    } else if (name.endsWith('.md')) {
      out.push(relative(base, abs).split('\\').join('/'))
    }
  }
  return out
}

function classify(href) {
  if (/^(https?:|mailto:)/i.test(href)) return 'external'
  if (href.startsWith('#')) return 'anchor'
  if (href.startsWith('/')) return 'internal'
  return 'relative'
}

/** Maps an internal URL to the markdown file that serves it. */
function urlToFile(url, forLocale) {
  let path = url.split('#')[0].split('?')[0]
  if (!path.startsWith('/')) return null
  const prefixes = forLocale ? [`/${forLocale}/`, '/'] : ['/']
  let rest = null
  for (const prefix of prefixes) {
    if (prefix === '/' && forLocale && path.startsWith(`/${forLocale}/`)) continue
    if (path.startsWith(prefix)) {
      rest = path.slice(prefix.length)
      break
    }
  }
  if (rest === null) return null
  const base = forLocale ? join(DOCS, forLocale) : DOCS
  if (rest === '' || rest.endsWith('/')) {
    const candidate = join(base, rest, 'index.md')
    if (existsSync(candidate)) return candidate
  }
  const noExt = rest.replace(/\.html$/, '')
  const candidates = [join(base, `${noExt}.md`), join(base, noExt, 'index.md')]
  for (const candidate of candidates) if (existsSync(candidate)) return candidate
  return null
}

function readOrNull(file) {
  return existsSync(file) ? readFileSync(file, 'utf8') : null
}

const isCJK = (s) => CJK_RE.test(s)

/** External URLs whose locale segment legitimately differs between locales. */
function normalizeExternal(href) {
  return href.replace(/^(https:\/\/mirrorchyan\.com)\/(zh|en)(\/)/, '$1$3')
}

function diffArrays(label, source, target, issues) {
  if (source.length !== target.length) {
    issues.push(`${label}: source has ${source.length}, target has ${target.length}`)
    return
  }
  for (let i = 0; i < source.length; i++) {
    if (source[i] !== target[i]) {
      issues.push(`${label}: #${i + 1} differs (source "${source[i]}", target "${target[i]}")`)
      return
    }
  }
}

/* ------------------------------------------------------------------ */
/* Checks                                                               */
/* ------------------------------------------------------------------ */

function checkParity(srcRel, srcInfo, tgtInfo) {
  const issues = []

  const srcLevels = srcInfo.headings.map((h) => h.level).join(',')
  const tgtLevels = tgtInfo.headings.map((h) => h.level).join(',')
  if (srcLevels !== tgtLevels) {
    issues.push(`headings: source levels [${srcLevels}], target [${tgtLevels}]`)
  }
  if (tgtInfo.headings.length && tgtInfo.headings[0].level !== 1) {
    issues.push('headings: page does not start with an H1')
  }

  diffArrays('code fences', srcInfo.fences, tgtInfo.fences, issues)
  diffArrays('containers', srcInfo.containers, tgtInfo.containers, issues)
  diffArrays(
    'images',
    srcInfo.images.map((i) => i.href),
    tgtInfo.images.map((i) => i.href),
    issues
  )
  diffArrays(
    'tables (rows per table)',
    srcInfo.tables.map(String),
    tgtInfo.tables.map(String),
    issues
  )

  const srcLinks = srcInfo.links.map((l) => classify(l.href))
  const tgtLinks = tgtInfo.links.map((l) => classify(l.href))
  diffArrays('link kinds', srcLinks, tgtLinks, issues)

  const srcExternal = srcInfo.links
    .filter((l) => classify(l.href) === 'external')
    .map((l) => normalizeExternal(l.href))
  const tgtExternal = tgtInfo.links
    .filter((l) => classify(l.href) === 'external')
    .map((l) => normalizeExternal(l.href))
  diffArrays('external links', srcExternal, tgtExternal, issues)

  const srcAnchored = srcInfo.links.filter((l) => classify(l.href) !== 'external' && l.href.includes('#')).length
  const tgtAnchored = tgtInfo.links.filter((l) => classify(l.href) !== 'external' && l.href.includes('#')).length
  if (srcAnchored !== tgtAnchored) {
    issues.push(`cross-page anchors: source has ${srcAnchored}, target has ${tgtAnchored}`)
  }

  return issues
}

function checkTarget(srcRel, tgtRaw, tgtInfo) {
  const issues = []
  const stripped = stripFences(tgtRaw)
  const lines = stripped.split('\n')

  for (const link of tgtInfo.links) {
    const kind = classify(link.href)
    if (kind === 'internal') {
      if (!link.href.startsWith(`/${locale}/`)) {
        issues.push(`line ${link.line}: internal link "${link.href}" must start with /${locale}/`)
      }
      const file = urlToFile(link.href, locale)
      if (!file) {
        const pathOnly = link.href.split('#')[0]
        const looksTranslatable =
          pathOnly.startsWith(`/${locale}/`) && !/\.[a-z0-9]+$/i.test(pathOnly)
        if (!(partial && looksTranslatable)) {
          issues.push(`line ${link.line}: internal link "${link.href}" has no matching page`)
        }
        continue
      }
      checkAnchor(link, file)
    } else if (kind === 'anchor') {
      checkAnchor(link, join(LOCALE_DIR, srcRel))
    } else if (kind === 'relative') {
      issues.push(`line ${link.line}: relative link "${link.href}" — use an absolute /${locale}/… link`)
    }
  }

  function checkAnchor(link, file) {
    const hashIndex = link.href.indexOf('#')
    if (hashIndex === -1) return
    const anchor = decodeURIComponent(link.href.slice(hashIndex + 1))
    if (!anchor) return
    const targetRaw = readOrNull(file)
    if (!targetRaw) return
    const slugs = parseMarkdown(targetRaw).headings.map((h) => slugify(h.text))
    if (!slugs.includes(anchor)) {
      issues.push(`line ${link.line}: anchor "#${anchor}" not found in ${relative(ROOT, file)}`)
    }
  }

  lines.forEach((line, index) => {
    const prose = line.replace(/`[^`]*`/g, '').replace(/<!--.*?-->/g, '')
    if (isCJK(prose)) {
      issues.push(`line ${index + 1}: Chinese text outside code: ${line.trim().slice(0, 90)}`)
    }
  })

  return issues
}

/* ------------------------------------------------------------------ */
/* Main                                                                 */
/* ------------------------------------------------------------------ */

const allSources = walk(DOCS).sort()
const sources = only
  ? allSources.filter((rel) => {
      const wanted = only.map((o) => o.replace(/^\/+/, '').replace(/^en\//, ''))
      return wanted.some((w) => rel === w || rel.endsWith(`/${w}`) || w.endsWith(rel))
    })
  : allSources

if (only && sources.length === 0) {
  console.error(`No pages matched --only=${only.join(',')}`)
  process.exit(2)
}

const problems = new Map()
const addProblem = (rel, message) => {
  if (!problems.has(rel)) problems.set(rel, [])
  problems.get(rel).push(message)
}

for (const rel of sources) {
  const srcRaw = readFileSync(join(DOCS, rel), 'utf8')
  const srcInfo = parseMarkdown(srcRaw)
  const tgtRaw = readOrNull(join(LOCALE_DIR, rel))

  if (tgtRaw === null) {
    addProblem(rel, `missing ${locale}/${rel}`)
    continue
  }

  const tgtInfo = parseMarkdown(tgtRaw)
  if (parity) {
    for (const issue of checkParity(rel, srcInfo, tgtInfo)) addProblem(rel, `parity — ${issue}`)
  }
  for (const issue of checkTarget(rel, tgtRaw, tgtInfo)) addProblem(rel, issue)
}

/* Extra pages in the target locale that have no Chinese source. */
const targetFiles = walk(LOCALE_DIR)
for (const rel of targetFiles) {
  const src = join(DOCS, rel)
  if (!existsSync(src)) addProblem(`${locale}/${rel}`, 'no matching Chinese source page')
}

const errorCount = [...problems.values()].reduce((n, list) => n + list.length, 0)

if (errorCount === 0) {
  console.log(`✔ ${sources.length} pages checked — structure parity and ${locale} lint clean`)
  process.exit(0)
}

for (const [rel, list] of problems) {
  console.log(`\n✖ ${rel}`)
  for (const message of list) console.log(`  - ${message}`)
}
console.log(`\n${errorCount} problem(s) in ${problems.size} file(s).`)
process.exit(1)
