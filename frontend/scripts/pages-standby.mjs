// GitHub Pages standby: runs only in pages-standby.yml, after `npm run build`.
// Adds CNAME and .nojekyll, and copies the Amplify CSP (customHttp.yml) into each page as a meta tag.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const out = fileURLToPath(new URL('../out', import.meta.url))
const yml = readFileSync(new URL('../../customHttp.yml', import.meta.url), 'utf8')
const cspRaw = yml.match(/key: 'Content-Security-Policy'\s+value: "((?:[^"\\]|\\.)*)"/)?.[1]
if (!cspRaw) throw new Error('CSP not found in customHttp.yml')
const csp = cspRaw.replace(/\\(.)/g, '$1')
// A meta tag ignores frame-ancestors.
const policy = csp.split(';').map((d) => d.trim()).filter((d) => d && !d.startsWith('frame-ancestors')).join('; ')
const escaped = policy.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const meta = `<meta http-equiv="Content-Security-Policy" content="${escaped}"/>`

writeFileSync(join(out, 'CNAME'), 'walletradar.org\n')
writeFileSync(join(out, '.nojekyll'), '')

let count = 0
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path)
    else if (entry.name.endsWith('.html')) {
      const html = readFileSync(path, 'utf8')
      if (html.includes('http-equiv="Content-Security-Policy"')) continue
      if (!/<head(?=[\s>])[^>]*>/.test(html)) throw new Error(`no <head> in ${path}`)
      writeFileSync(path, html.replace(/<head(?=[\s>])[^>]*>/, (m) => m + meta))
      count++
    }
  }
}
walk(out)
console.log(`CSP meta injected into ${count} pages`)
