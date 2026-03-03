#!/usr/bin/env node
// config-diff — intelligently diff config files across formats
// Zero dependencies, Node 18+

import { readFileSync } from 'fs'
import { extname, basename } from 'path'

// ─── PARSERS ────────────────────────────────────────────────────────────────

function parseEnv(text) {
  const result = {}
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eqIdx = line.indexOf('=')
    if (eqIdx === -1) continue
    const key = line.slice(0, eqIdx).trim()
    let val = line.slice(eqIdx + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    result[key] = val
  }
  return result
}

function parseJson(text) {
  return flattenObj(JSON.parse(text))
}

function flattenObj(obj, prefix) {
  if (prefix === undefined) prefix = ''
  const out = {}
  for (const k of Object.keys(obj)) {
    const v = obj[k]
    const key = prefix ? prefix + '.' + k : k
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenObj(v, key))
    } else {
      out[key] = Array.isArray(v) ? JSON.stringify(v) : String(v)
    }
  }
  return out
}

function parseYaml(text) {
  const result = {}
  const lines = text.split('\n')
  const stack = [{ indent: -1, obj: result }]

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const trimmed = raw.trimEnd()
    if (!trimmed || trimmed.trimStart().startsWith('#')) continue

    const indent = raw.length - raw.trimStart().length
    const content = trimmed.trimStart()

    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop()
    }

    const colonIdx = content.indexOf(':')
    if (colonIdx === -1) continue

    const key = content.slice(0, colonIdx).trim()
    const rest = content.slice(colonIdx + 1).trim()
    const parent = stack[stack.length - 1].obj

    if (!rest || rest === '|' || rest === '>') {
      parent[key] = {}
      stack.push({ indent, obj: parent[key] })
    } else if (rest.startsWith('[')) {
      parent[key] = rest
    } else {
      let val = rest
      if ((val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1)
      }
      parent[key] = val
    }
  }

  return flattenObj(result)
}

function parseToml(text) {
  const result = {}
  let currentSection = result

  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue

    if (line.startsWith('[') && line.endsWith(']')) {
      const sectionName = line.slice(1, -1).trim()
      const parts = sectionName.split('.')
      let cur = result
      for (const part of parts) {
        if (!cur[part]) cur[part] = {}
        cur = cur[part]
      }
      currentSection = cur
      continue
    }

    const eqIdx = line.indexOf('=')
    if (eqIdx === -1) continue
    const key = line.slice(0, eqIdx).trim()
    let val = line.slice(eqIdx + 1).trim()

    if ((val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }

    currentSection[key] = val
  }

  return flattenObj(result)
}

function parseIni(text) {
  const result = {}
  let section = null

  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith(';') || line.startsWith('#')) continue

    if (line.startsWith('[') && line.endsWith(']')) {
      section = line.slice(1, -1).trim()
      continue
    }

    const eqIdx = line.indexOf('=')
    if (eqIdx === -1) continue
    const key = line.slice(0, eqIdx).trim()
    let val = line.slice(eqIdx + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }

    const fullKey = section ? section + '.' + key : key
    result[fullKey] = val
  }

  return result
}

// ─── FORMAT DETECTION ────────────────────────────────────────────────────────

function detectFormat(filepath, text) {
  const ext = extname(filepath).toLowerCase()
  if (ext === '.json') return 'json'
  if (ext === '.yaml' || ext === '.yml') return 'yaml'
  if (ext === '.toml') return 'toml'
  if (ext === '.ini' || ext === '.cfg') return 'ini'
  if (ext === '.env' || basename(filepath).startsWith('.env')) return 'env'

  try { JSON.parse(text); return 'json' } catch {}
  if (/^[A-Z_]+=/.test(text.trim())) return 'env'
  if (/^\[.*\]$/m.test(text) && /^\w+\s*=/.test(text)) return 'ini'
  if (/\w+\s*=\s*"/.test(text)) return 'toml'
  return 'yaml'
}

function parse(filepath, text) {
  const fmt = detectFormat(filepath, text)
  switch (fmt) {
    case 'json': return { data: parseJson(text), fmt }
    case 'yaml': return { data: parseYaml(text), fmt }
    case 'toml': return { data: parseToml(text), fmt }
    case 'ini':  return { data: parseIni(text), fmt }
    default:     return { data: parseEnv(text), fmt: 'env' }
  }
}

// ─── DIFF ENGINE ─────────────────────────────────────────────────────────────

function diff(a, b, ignoreKeys) {
  if (!ignoreKeys) ignoreKeys = []
  const ignore = new Set(ignoreKeys)
  const allKeys = new Set([...Object.keys(a), ...Object.keys(b)])
  const added = [], removed = [], changed = [], equal = []

  for (const key of [...allKeys].sort()) {
    if (ignore.has(key)) continue
    const inA = Object.prototype.hasOwnProperty.call(a, key)
    const inB = Object.prototype.hasOwnProperty.call(b, key)
    if (inA && inB) {
      if (a[key] === b[key]) equal.push({ key, val: a[key] })
      else changed.push({ key, from: a[key], to: b[key] })
    } else if (inB) {
      added.push({ key, val: b[key] })
    } else {
      removed.push({ key, val: a[key] })
    }
  }

  return { added, removed, changed, equal }
}

// ─── OUTPUT FORMATTERS ───────────────────────────────────────────────────────

const RESET  = '\x1b[0m'
const GREEN  = '\x1b[32m'
const RED    = '\x1b[31m'
const YELLOW = '\x1b[33m'
const DIM    = '\x1b[2m'
const BOLD   = '\x1b[1m'
const CYAN   = '\x1b[36m'

function maskVal(v, mask) {
  return mask ? '***' : v
}

function formatDefault(result, f1, f2, opts) {
  const { added, removed, changed, equal } = result
  const { mask, showEqual } = opts
  const sep = '\u2501'.repeat(43)
  const allEntries = [...added, ...removed, ...changed, ...(showEqual ? equal : [])]
  const maxKey = allEntries.length ? Math.max(...allEntries.map(e => e.key.length)) : 10
  const pad = (s) => s.padEnd(maxKey + 2)
  const lines = []

  lines.push('')
  lines.push(BOLD + 'config-diff \u00b7 ' + basename(f1) + ' vs ' + basename(f2) + RESET)
  lines.push(sep)
  lines.push('')

  for (const { key, val } of added) {
    lines.push(GREEN + '+ ' + pad(key) + RESET + ' ' + DIM + '(new in ' + basename(f2) + ')' + RESET + '  ' + maskVal(val, mask))
  }
  for (const { key, from, to } of changed) {
    lines.push(YELLOW + '~ ' + pad(key) + RESET + ' ' + maskVal(from, mask) + ' ' + DIM + '\u2192' + RESET + ' ' + maskVal(to, mask))
  }
  for (const { key, val } of removed) {
    lines.push(RED + '- ' + pad(key) + RESET + ' ' + DIM + '(only in ' + basename(f1) + ')' + RESET + '  ' + maskVal(val, mask))
  }
  if (showEqual) {
    for (const { key, val } of equal) {
      lines.push(DIM + '  ' + pad(key) + ' ' + maskVal(val, mask) + RESET)
    }
  }

  lines.push('')
  lines.push(sep)

  const parts = []
  if (added.length)   parts.push(GREEN + added.length + ' added' + RESET)
  if (removed.length) parts.push(RED + removed.length + ' removed' + RESET)
  if (changed.length) parts.push(YELLOW + changed.length + ' changed' + RESET)
  if (showEqual && equal.length) parts.push(DIM + equal.length + ' equal' + RESET)
  if (parts.length === 0) parts.push(DIM + 'No differences' + RESET)

  lines.push(parts.join(' ' + DIM + '\u00b7' + RESET + ' '))
  lines.push('')
  return lines.join('\n')
}

function formatJson(result, f1, f2, opts) {
  const { added, removed, changed, equal } = result
  const { mask } = opts
  const out = {
    files: { a: f1, b: f2 },
    summary: { added: added.length, removed: removed.length, changed: changed.length, equal: equal.length },
    changes: [
      ...added.map(e => ({ type: 'added', key: e.key, value: mask ? '***' : e.val })),
      ...changed.map(e => ({ type: 'changed', key: e.key, from: mask ? '***' : e.from, to: mask ? '***' : e.to })),
      ...removed.map(e => ({ type: 'removed', key: e.key, value: mask ? '***' : e.val })),
    ],
  }
  if (opts.showEqual) {
    out.equal = equal.map(e => ({ key: e.key, value: mask ? '***' : e.val }))
  }
  return JSON.stringify(out, null, 2)
}

function formatTable(result, f1, f2, opts) {
  const { added, removed, changed, equal } = result
  const { mask, showEqual } = opts
  const rows = [
    ...added.map(e => ['ADDED', e.key, '', mask ? '***' : e.val]),
    ...changed.map(e => ['CHANGED', e.key, mask ? '***' : e.from, mask ? '***' : e.to]),
    ...removed.map(e => ['REMOVED', e.key, mask ? '***' : e.val, '']),
    ...(showEqual ? equal.map(e => ['EQUAL', e.key, mask ? '***' : e.val, mask ? '***' : e.val]) : []),
  ]

  const headers = ['TYPE', 'KEY', 'VALUE (' + basename(f1) + ')', 'VALUE (' + basename(f2) + ')']
  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map(r => (r[i] || '').length)))
  const rowStr = (row) => row.map((cell, i) => (cell || '').padEnd(widths[i])).join('  |  ')
  const sep = widths.map(w => '-'.repeat(w)).join('--+--')

  const lines = [rowStr(headers), sep, ...rows.map(rowStr), '', added.length + ' added \u00b7 ' + removed.length + ' removed \u00b7 ' + changed.length + ' changed']
  return lines.join('\n')
}

function formatPatch(result, f1, f2, opts) {
  const { added, removed, changed } = result
  const { mask } = opts
  const lines = ['--- ' + f1, '+++ ' + f2, '']
  for (const { key, val } of removed) {
    lines.push('-' + key + '=' + (mask ? '***' : val))
  }
  for (const { key, from, to } of changed) {
    lines.push('-' + key + '=' + (mask ? '***' : from))
    lines.push('+' + key + '=' + (mask ? '***' : to))
  }
  for (const { key, val } of added) {
    lines.push('+' + key + '=' + (mask ? '***' : val))
  }
  return lines.join('\n')
}

// ─── CLI ─────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2)

if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  console.log('\n' + BOLD + 'config-diff' + RESET + ' \u2014 intelligently diff config files\n')
  console.log(BOLD + 'Usage:' + RESET)
  console.log('  config-diff <file1> <file2> [options]\n')
  console.log(BOLD + 'Options:' + RESET)
  console.log('  --show-equal          Also show identical keys')
  console.log('  --mask-values         Show *** instead of actual values')
  console.log('  --ignore <key>        Ignore a specific key (repeat for multiple)')
  console.log('  --format <fmt>        Output format: default | json | table | patch')
  console.log('  --exit-code           Exit with code 1 if any differences found')
  console.log('  --help                Show this help\n')
  console.log(BOLD + 'Supported formats:' + RESET + '  .env  JSON  YAML  TOML  INI\n')
  console.log(BOLD + 'Examples:' + RESET)
  console.log('  npx config-diff .env.dev .env.prod')
  console.log('  npx config-diff config-v1.json config-v2.json --format json')
  console.log('  npx config-diff app.toml app.prod.toml --mask-values --exit-code\n')
  process.exit(0)
}

const positional = []
const ignoreKeys = []
let fmt = 'default'
let showEqual = false
let mask = false
let exitCode = false

for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (arg === '--show-equal') showEqual = true
  else if (arg === '--mask-values') mask = true
  else if (arg === '--exit-code') exitCode = true
  else if (arg === '--format') { fmt = args[++i] || 'default' }
  else if (arg === '--ignore') { if (args[i + 1]) ignoreKeys.push(args[++i]) }
  else if (!arg.startsWith('--')) positional.push(arg)
}

if (positional.length < 2) {
  console.error(RED + 'Error: two file paths required.' + RESET)
  console.error('Usage: config-diff <file1> <file2> [options]')
  process.exit(1)
}

const [f1, f2] = positional

let text1, text2
try { text1 = readFileSync(f1, 'utf8') } catch (e) { console.error(RED + 'Cannot read: ' + f1 + RESET); process.exit(1) }
try { text2 = readFileSync(f2, 'utf8') } catch (e) { console.error(RED + 'Cannot read: ' + f2 + RESET); process.exit(1) }

const { data: a } = parse(f1, text1)
const { data: b } = parse(f2, text2)

const result = diff(a, b, ignoreKeys)
const opts = { mask, showEqual }
const { added, removed, changed } = result
const hasDiff = added.length > 0 || removed.length > 0 || changed.length > 0

let output
switch (fmt) {
  case 'json':  output = formatJson(result, f1, f2, opts); break
  case 'table': output = formatTable(result, f1, f2, opts); break
  case 'patch': output = formatPatch(result, f1, f2, opts); break
  default:      output = formatDefault(result, f1, f2, opts)
}

console.log(output)

if (exitCode && hasDiff) process.exit(1)
