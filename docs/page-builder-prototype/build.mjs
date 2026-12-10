// Compiles app.jsx with the repo's TypeScript and inlines it into template.html.
// Run from anywhere: node docs/page-builder-prototype/build.mjs
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(new URL('../../package.json', import.meta.url))
const ts = require('typescript')
const here = dirname(fileURLToPath(import.meta.url))

const src = readFileSync(join(here, 'app.jsx'), 'utf8')
const out = ts.transpileModule(src, {
  fileName: 'app.jsx',
  reportDiagnostics: true,
  compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None }
})
if (out.diagnostics?.length) {
  for (const d of out.diagnostics) {
    const { line, character } = d.file.getLineAndCharacterOfPosition(d.start)
    console.error(`app.jsx:${line + 1}:${character + 1} ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`)
  }
  process.exit(1)
}
const poster = 'data:image/jpeg;base64,' + readFileSync(join(here, 'media/bubbles-poster.jpg')).toString('base64')
const html = readFileSync(join(here, 'template.html'), 'utf8').replace('/*__APP__*/', () => out.outputText.replace('__BUBBLES_POSTER__', poster))
writeFileSync(join(here, 'block-editor.html'), html)
console.log(`built block-editor.html (${Math.round(html.length / 1024)} KB)`)
