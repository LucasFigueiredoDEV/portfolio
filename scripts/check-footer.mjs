import assert from 'node:assert/strict'
import { createServer, preview } from 'vite'
import { readFile } from 'node:fs/promises'

const home = await readFile('dist/index.html', 'utf8')
const footer = home.match(/<footer\b.*?<\/footer>/s)[0]
const paths = [...footer.matchAll(/href="(\/[^"]+)"/g)].map(match => match[1])
assert.deepEqual(paths, ['/sobre/', '/contato/', '/termos/'])

const options = { host: '127.0.0.1', port: 0 }
for (const mode of ['dev', 'preview']) {
  const server = mode === 'dev'
    ? await createServer({ server: { ...options, ws: false } })
    : await preview({ preview: options })
  try {
    if (mode === 'dev') await server.listen()
    const base = 'http://127.0.0.1:' + server.httpServer.address().port
    for (const path of paths) {
      const response = await fetch(base + path, { headers: { Accept: 'text/html' } })
      assert.equal(response.status, 200, path)
      const html = await response.text()
      assert.match(html, /class="portfolio-back [^"]+" href="\/"/)
      assert.ok(html.includes(`href="${path}" class="section-link text-decoration-none" aria-current="page"`))
      assert.match(html, /id="portfolio-navigation"/)
      assert.equal(html.match(/<h1\b/g)?.length, 1)
      const main = html.match(/<main\b.*?<\/main>/s)[0]
      const built = await readFile('dist' + path + 'index.html', 'utf8')
      assert.ok(built.includes(main))
      for (const [, css] of html.matchAll(/rel="stylesheet"[^>]*href="([^"]+)"/g)) {
        const style = await fetch(new URL(css, base), { headers: { Accept: 'text/css,*/*;q=0.1' } })
        assert.equal(style.status, 200, css)
        assert.match(style.headers.get('content-type'), /text\/css/)
        await style.text()
      }
      console.log(mode, path, response.status, main.match(/<h1[^>]*>(.*?)<\/h1>/)[1])
    }
    assert.equal((await fetch(base + '/inexistente/', { headers: { Accept: 'text/html' } })).status, 404)
  } finally {
    await server.close()
  }
}
