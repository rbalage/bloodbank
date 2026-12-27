#!/usr/bin/env node
// bloodbank — the BloodBank companion CLI (zero dependencies, Node >= 18).
//
//   bloodbank search "path trace" [--type film] [--tag 3d] [--author rbalage] [--sort newest|az|copies|installs] [--limit N] [--json]
//   bloodbank info <type/slug> [--json]
//   bloodbank get <type/slug> [--dry-run] [--yes]     fetch the listing, run its Get-it command, report the install
//   bloodbank export <type/slug> [--out file.json]    print the listing as a catalog/<type>/<slug>.json file
//   bloodbank pr <file.json> [--dry-run]              validate a catalog file and open a PR against the library repo
//   bloodbank stats
//
// Global: --url <base> (or BLOODBANK_URL), default https://bloodbank.top

import { createHash } from 'node:crypto'
import { hostname, userInfo, platform, release } from 'node:os'
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
// The full catalog validator lives in the app repo; the standalone copy in the public
// library repo (cli/bloodbank.mjs) runs without it and falls back to a minimal check.
let validateCatalogEntry = null
try {
  ;({ validateCatalogEntry } = await import('../functions/_shared/core.js'))
} catch {
  /* standalone copy */
}

const VERSION = '0.1.0'
const DEFAULT_URL = 'https://bloodbank.top'
const UA = `bloodbank-cli/${VERSION} (+https://github.com/rbalage/bloodbank)`

const argv = process.argv.slice(2)
const flags = {}
const positional = []
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  if (a === '--help' || a === '-h') flags.help = true
  else if (a === '--version' || a === '-v') flags.version = true
  else if (a === '--json') flags.json = true
  else if (a === '--dry-run') flags.dryRun = true
  else if (a === '--yes' || a === '-y') flags.yes = true
  else if (a.startsWith('--')) {
    const key = a.slice(2)
    const next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) flags[key] = true
    else {
      flags[key] = next
      i++
    }
  } else positional.push(a)
}

const base = String(flags.url || process.env.BLOODBANK_URL || DEFAULT_URL).replace(/\/+$/, '')
const command = positional[0] || ''
const rest = positional.slice(1)

const HELP = `bloodbank ${VERSION} — the BloodBank companion CLI

Usage:
  bloodbank search <query…> [--type T] [--tag T] [--author H] [--sort newest|az|copies|installs] [--limit N] [--json]
  bloodbank info <type/slug> [--json]
  bloodbank get <type/slug> [--dry-run] [--yes]
  bloodbank export <type/slug> [--out file.json]
  bloodbank pr <file.json> [--dry-run]   validate a catalog file and open a PR against rbalage/bloodbank
  bloodbank stats

Options:
  --url <base>   BloodBank base URL (default ${DEFAULT_URL}, or BLOODBANK_URL)
  --json         machine-readable output
  --dry-run      (get) print the command instead of running it
  --yes, -y      (get) do not ask before running the command
  --help, -h     this text
  --version, -v  version

Examples:
  bloodbank search celadon
  bloodbank info guide/lighting
  bloodbank get film/celadon
  bloodbank export film/orbital-decay --out catalog/film/orbital-decay.json
  bloodbank pr catalog/film/my-film.json
`

const tty = process.stdout.isTTY
const bold = (s) => (tty ? `\x1b[1m${s}\x1b[0m` : String(s))
const dim = (s) => (tty ? `\x1b[2m${s}\x1b[0m` : String(s))
const red = (s) => (tty ? `\x1b[31m${s}\x1b[0m` : String(s))

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      'user-agent': UA,
      accept: 'application/json',
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

function machineHash() {
  let user = 'unknown'
  try {
    user = userInfo().username
  } catch {
    /* no passwd entry */
  }
  return createHash('sha256').update(`${hostname()}|${user}|${platform()}|${release()}`).digest('hex').slice(0, 16)
}

function fail(message) {
  console.error(red(`bloodbank: ${message}`))
  process.exit(1)
}

const pad = (s, n) => String(s).padEnd(n).slice(0, n)
const typeTag = (t) => dim(`[${t}]`)

async function cmdSearch() {
  const q = rest.join(' ').trim()
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  for (const key of ['type', 'tag', 'author', 'sort', 'limit']) if (flags[key]) params.set(key, String(flags[key]))
  const data = await api(`/api/items?${params.toString()}`)
  if (flags.json) return console.log(JSON.stringify(data, null, 2))
  const items = data.items || []
  if (!items.length) {
    console.log(`No listings match${q ? ` “${q}”` : ''}.`)
    return
  }
  console.log(dim(`${data.total} listing${data.total === 1 ? '' : 's'}${q ? ` matching “${q}”` : ''}`))
  for (const i of items) {
    const stats = `${i.stats?.copies || 0} copies · ${i.stats?.installs || 0} installs`
    console.log(`${bold(pad(i.id, 30))} ${pad(i.name, 44)} ${dim(stats)}`)
  }
}

async function cmdInfo() {
  const id = rest[0]
  if (!id) fail('usage: bloodbank info <type/slug>')
  const { item } = await api(`/api/items/${encodeURIComponent(id)}`)
  if (flags.json) return console.log(JSON.stringify(item, null, 2))
  console.log(bold(item.name))
  console.log(`${typeTag(item.type)} ${item.id} · v${item.version} · ${item.license} · @${item.author?.handle}${item.origin === 'community' ? ' · community' : ''}`)
  console.log('')
  console.log(item.summary)
  if (item.description) console.log(`\n${item.description}`)
  const shown = item.install.startsWith('/item/') ? `${base}${item.install}` : item.install
  console.log(`\n${bold('Get it')}\n  ${shown}`)
  if (item.requires?.length) console.log(`\n${bold('Requires')}\n  ${item.requires.join(', ')}`)
  if (item.tags?.length) console.log(`\n${bold('Tags')}\n  ${item.tags.join(', ')}`)
  console.log(`\n${dim(`Page: ${base}/item/${item.id}`)}`)
}

async function cmdGet() {
  const id = rest[0]
  if (!id) fail('usage: bloodbank get <type/slug> [--dry-run] [--yes]')
  const { item } = await api(`/api/items/${encodeURIComponent(id)}`)
  const cmd = item.install
  console.log(`${bold(item.name)} ${dim(`(${item.id})`)}`)
  if (cmd.startsWith('/item/')) {
    // Reading items open on the BloodBank page itself — nothing to run.
    console.log(`${dim('Read it on BloodBank:')} ${base}${cmd}`)
    return
  }
  console.log(`${dim('Get it:')} ${cmd}`)
  if (flags.dryRun) return
  if (!flags.yes) {
    if (!process.stdin.isTTY) fail('not a terminal — pass --yes to run the command')
    process.stdout.write('Run this command? [y/N] ')
    const answer = await new Promise((resolve) => {
      process.stdin.once('data', (d) => resolve(String(d).trim().toLowerCase()))
      process.stdin.resume()
    })
    if (answer !== 'y' && answer !== 'yes') {
      console.log('Cancelled.')
      return
    }
  }
  const started = Date.now()
  const res = spawnSync(cmd, { shell: true, stdio: 'inherit' })
  if (res.status !== 0) fail(`the command exited with code ${res.status ?? 'unknown'} — install not reported`)
  const secs = ((Date.now() - started) / 1000).toFixed(1)
  try {
    const counted = await api(`/api/items/${encodeURIComponent(id)}/install`, { method: 'POST', body: { client: machineHash() } })
    console.log(`\n${bold('Installed')} in ${secs}s — counted (${counted.installs} install${counted.installs === 1 ? '' : 's'} reported).`)
  } catch (err) {
    console.log(`\n${bold('Installed')} in ${secs}s — the counter could not be reported (${err.message}).`)
  }
}

async function cmdExport() {
  const id = rest[0]
  if (!id) fail('usage: bloodbank export <type/slug> [--out file.json]')
  const { item } = await api(`/api/items/${encodeURIComponent(id)}`)
  const entry = {
    id: item.id,
    type: item.type,
    name: item.name,
    summary: item.summary,
    description: item.description,
    author: item.author,
    origin: item.origin,
    version: item.version,
    license: item.license,
    tags: item.tags,
    source: item.source,
    install: item.install,
    look: item.look,
  }
  if (item.image) entry.image = item.image
  if (item.requires?.length) entry.requires = item.requires
  entry.status = item.status
  entry.created_at = item.created_at
  entry.updated_at = item.updated_at
  const json = JSON.stringify(entry, null, 2) + '\n'
  if (flags.out) {
    writeFileSync(String(flags.out), json)
    console.log(`wrote ${flags.out}`)
  } else process.stdout.write(json)
}

function basicCatalogCheck(entry) {
  const errors = []
  const id = String(entry.id || '')
  const [type, slug] = id.split('/')
  if (!['film', 'package', 'skill', 'preset', 'guide'].includes(type) || !slug) errors.push('id must be "<type>/<slug>"')
  if (String(entry.name || '').length < 2 || String(entry.name || '').length > 72) errors.push('name needs 2–72 chars')
  if (String(entry.summary || '').length < 12 || String(entry.summary || '').length > 200) errors.push('summary needs 12–200 chars')
  if (String(entry.install || '').length < 2 || String(entry.install || '').length > 360) errors.push('install needs 2–360 chars')
  if (!entry.author || !entry.author.handle) errors.push('author.handle is required')
  return errors
}

async function cmdPr() {
  const file = rest[0]
  if (!file) fail('usage: bloodbank pr <file.json> [--dry-run]')
  if (!existsSync(file)) fail(`no such file: ${file}`)
  let entry
  try {
    entry = JSON.parse(readFileSync(file, 'utf8'))
  } catch (err) {
    fail(`not valid JSON: ${err.message}`)
  }
  const errors = validateCatalogEntry ? validateCatalogEntry(entry) : basicCatalogCheck(entry)
  if (errors.length) {
    console.error(red('The catalog file is not valid:'))
    for (const e of errors) console.error(`  - ${e}`)
    process.exit(1)
  }
  const [type, slug] = String(entry.id).split('/')
  const target = `catalog/${type}/${slug}.json`
  const sidecar = file.replace(/\.json$/, '.md')
  const hasMd = existsSync(sidecar)
  const preview = entry.image && String(entry.image).startsWith('/previews/') ? String(entry.image).slice('/previews/'.length) : ''
  const previewSrc = preview ? path.join(path.dirname(file), preview) : ''
  const hasPreview = preview && existsSync(previewSrc)

  console.log(`${bold(entry.id)} — ${entry.name}`)
  console.log(`  valid catalog entry ✓  → ${target}${hasMd ? ` + catalog/${type}/${slug}.md` : ''}${hasPreview ? ` + previews/${preview}` : ''}`)
  if (flags.dryRun) {
    console.log(dim('dry-run: no branch, commit or PR created'))
    return
  }
  const gh = spawnSync('gh', ['--version'], { encoding: 'utf8' })
  if (gh.status !== 0) fail('the GitHub CLI (gh) is needed for `bloodbank pr` — https://cli.github.com')
  const work = mkdtempSync(path.join(tmpdir(), 'bloodbank-pr-'))
  const run = (cmd, args, cwd) => {
    const res = spawnSync(cmd, args, { cwd, encoding: 'utf8' })
    if (res.status !== 0) {
      console.error(res.stdout || '')
      console.error(res.stderr || '')
      fail(`${cmd} ${args.join(' ')} failed`)
    }
    return res.stdout
  }
  try {
    run('git', ['clone', '--depth', '1', 'https://github.com/rbalage/bloodbank.git', work], tmpdir())
    const branch = `add/${type}-${slug}`
    run('git', ['checkout', '-b', branch], work)
    mkdirSync(path.join(work, 'catalog', type), { recursive: true })
    copyFileSync(file, path.join(work, target))
    if (hasMd) copyFileSync(sidecar, path.join(work, 'catalog', type, `${slug}.md`))
    if (hasPreview) {
      mkdirSync(path.join(work, 'previews'), { recursive: true })
      copyFileSync(previewSrc, path.join(work, 'previews', preview))
    }
    run('git', ['add', '-A'], work)
    run('git', ['-c', 'user.name=bloodbank-cli', '-c', 'user.email=bloodbank-cli@users.noreply.github.com', 'commit', '-m', `Add ${entry.id}: ${entry.name}`], work)
    run('git', ['push', '-u', 'origin', branch], work)
    const body = `Adds the catalog entry \`${entry.id}\` (${entry.type}) — ${entry.name}.\n\n${entry.summary}\n\nSubmitted with \`bloodbank pr\`.`
    const pr = run('gh', ['pr', 'create', '--repo', 'rbalage/bloodbank', '--base', 'main', '--head', branch, '--title', `Add ${entry.id}: ${entry.name}`, '--body', body], work)
    console.log(pr.trim())
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

async function cmdStats() {
  const data = await api('/api/items')
  const items = data.items || []
  if (flags.json) return console.log(JSON.stringify({ total: items.length, items: items.map((i) => ({ id: i.id, copies: i.stats?.copies || 0, installs: i.stats?.installs || 0 })) }, null, 2))
  const byType = {}
  for (const i of items) byType[i.type] = (byType[i.type] || 0) + 1
  const copies = items.reduce((n, i) => n + (i.stats?.copies || 0), 0)
  const installs = items.reduce((n, i) => n + (i.stats?.installs || 0), 0)
  console.log(`${bold(items.length)} listings — ${Object.entries(byType).map(([t, n]) => `${n} ${t}`).join(', ')}`)
  console.log(`${bold(copies)} copies · ${bold(installs)} reported installs`)
  const top = [...items].sort((a, b) => (b.stats?.installs || 0) - (a.stats?.installs || 0)).filter((i) => (i.stats?.installs || 0) > 0).slice(0, 5)
  if (top.length) {
    console.log(`\n${bold('Most installed')}`)
    for (const i of top) console.log(`  ${pad(i.id, 30)} ${i.stats.installs}`)
  }
}

async function main() {
  if (flags.version) return console.log(VERSION)
  if (flags.help || !command) return console.log(HELP)
  try {
    if (command === 'search') return await cmdSearch()
    if (command === 'info') return await cmdInfo()
    if (command === 'get') return await cmdGet()
    if (command === 'export') return await cmdExport()
    if (command === 'pr') return await cmdPr()
    if (command === 'stats') return await cmdStats()
    fail(`unknown command “${command}” — try: bloodbank --help`)
  } catch (err) {
    if (err.status === 404) fail('no such listing (404)')
    fail(err.message || String(err))
  }
}

main()
