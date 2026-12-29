import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Script } from 'node:vm'

const root = new URL('../', import.meta.url)
const read = (name) => fs.readFileSync(new URL('src/' + name, root), 'utf8')
const modules = [
  'workspace',
  'quality',
  'coverage',
  'experiments',
  'review',
  'ledger',
  'assets',
  'decision',
  'designer',
  'rulebook',
  'shell',
  'surface',
  'configuration',
  'course',
]
const styles = ['studio', 'v3', 'v4', 'surface', 'course']
const js = read('studio.js')
  .replace('// @demo-cases', () => read('demo.js'))
  .replace('// @workspace-store', () => read('store.js'))
  .replace('// @feature-modules', () => modules.map((m) => read(m + '.js')).join('\n'))
new Script(js, { filename: 'studio.bundle.js' })
const css = styles.map((f) => read(f + '.css')).join('\n')
const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Agent Eval Studio · Agent 评测工作台</title>
<meta name="description" content="用电商售后的模拟答卷，比较两个 Agent 版本的稳定性，沿着工具调用记录找出失败原因。">
<style>body{margin:0;background:#f7f8fa}
${css}</style>
</head>
<body>
<div id="evalstudio" aria-label="Agent 评测工作台" data-mode="desktop">
<div id="es-screen"></div>
<dialog aria-labelledby="es-title"></dialog>
<div id="es-toast" role="status"></div>
</div>
<noscript>请启用 JavaScript 后打开工作台。</noscript>
<script>${js}</script>
</body></html>
`
const out = new URL('docs/index.html', root)
fs.mkdirSync(new URL('docs/', root), { recursive: true })
fs.writeFileSync(out, html)
console.log('Built', fileURLToPath(out))
