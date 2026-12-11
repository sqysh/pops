// Builds the Studio Core Lab: the real lib/studio code compiled to browser
// modules, plus the installed zod, next to page.html. With --serve it also
// serves the result locally (modules can't load from file://).
//
//   npm run studio:lab
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, normalize, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repo = join(here, '../..')
const out = join(here, 'out')
const ts = createRequire(join(repo, 'package.json'))('typescript')

rmSync(out, { recursive: true, force: true })

// 1. zod, exactly as installed, minus the non-English message files the lab never loads.
const zodRoot = join(repo, 'node_modules/zod')
const seen = new Set()
const walk = (file) => {
  if (seen.has(file)) return
  seen.add(file)
  if (file.endsWith('locales/index.js')) return
  for (const m of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*["'](\.[^"']+)["']/g)) walk(join(dirname(file), m[1]))
}
walk(join(zodRoot, 'index.js'))
for (const file of seen) {
  const dest = join(out, 'vendor/zod', relative(zodRoot, file))
  mkdirSync(dirname(dest), { recursive: true })
  if (file.endsWith('locales/index.js')) writeFileSync(dest, '// Lab copy: English only.\nexport { default as en } from "./en.js";\n')
  else copyFileSync(file, dest)
}

// 2. The Studio core, compiled as it is in the repo; only import paths change.
const studio = join(repo, 'lib/studio')
// every .ts file under lib/studio, subfolders included (blocks/ holds the block definitions)
const tsFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tsFiles(join(dir, e.name)) : e.name.endsWith('.ts') ? [join(dir, e.name)] : []))
const urlFile = join(repo, 'lib/page-content/url.ts')
const sources = [...tsFiles(studio), urlFile]
for (const file of sources) {
  // url.ts sits beside the core files in the lab; everything else keeps its place under lib/studio
  const where = file === urlFile ? 'url.ts' : relative(studio, file)
  const up = '../'.repeat(where.split('/').length - 1)
  const js = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
  }).outputText
  const browser = js
    .replace(/from ['"]zod['"]/g, `from '../${up}vendor/zod/index.js'`)
    .replace(/from ['"]\.\.\/page-content\/url\.ts['"]/g, "from './url.js'")
    .replace(/from ['"](\.\.?\/[^'"]+)\.ts['"]/g, "from '$1.js'")
  const dest = join(out, 'core', where.replace(/\.ts$/, '.js'))
  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, browser)
}

copyFileSync(join(here, 'page.html'), join(out, 'index.html'))
console.log(`Built the Studio Core Lab from ${sources.length} core files into docs/studio-lab/out`)

// 3. Optional local server.
if (process.argv.includes('--serve')) {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' }
  const port = Number(process.env.PORT) || 4321
  createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '')
    const file = join(out, path === '/' ? 'index.html' : path)
    if (!file.startsWith(out) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404).end('Not found')
      return
    }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' })
    res.end(readFileSync(file))
  }).listen(port, '127.0.0.1', () => console.log(`Open http://127.0.0.1:${port}  (Ctrl+C to stop)`))
}
