import assert from 'node:assert/strict'

const base = new URL(process.argv[2] || 'http://localhost:4173/')
async function get(path, type, accept = '*/*') {
  const response = await fetch(new URL(path, base), { headers: { accept } })
  assert.equal(response.status, 200, path)
  assert.ok(response.headers.get('content-type')?.includes(type), path + ' ' + response.headers.get('content-type'))
  return response
}

const sitemap = await (await get('sitemap.xml', 'xml')).text()
const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]))
assert.equal(pages.length, 4)
for (const { pathname, href } of pages) {
  const response = await get(pathname, 'text/html', 'text/html')
  assert.match(response.headers.get('link'), /llms\.txt/)
  assert.match(response.headers.get('vary'), /Accept/i)
  const html = await response.text()
  assert.equal(html.match(/<h1\b/g)?.length, 1)
  assert.ok(html.includes(`rel="canonical" href="${href}"`))
  assert.match(html, /<title>[^<]+<\/title>/)
  assert.match(html, /name="description" content="[^"]+"/)
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph']
  assert.ok(graph.some(node => node['@type'] === 'Person' && node.sameAs.length && node.email))
  assert.ok(graph.some(node => node['@type'] === 'Organization'))
  const markdown = await (await get(pathname, 'text/markdown', 'text/markdown')).text()
  assert.match(markdown, /^# /)
  assert.equal(markdown, await (await get(pathname + 'index.md', 'text/markdown')).text())
  if (pathname === '/') {
    assert.match(html, /mailto:contato@lulucasdev.com/)
    assert.match(html, /API Financeira/)
    assert.match(html, /Estagiário de Desenvolvimento/)
    assert.match(markdown, /API Financeira/)
  }
}
assert.match(await (await get('robots.txt', 'text/plain')).text(), /Content-Signal:.*\n+Sitemap:/)
assert.match(await (await get('llms.txt', 'text/plain')).text(), /^# .+\n+> .+\n+## .+\n+- \[.+\]\(https:/)
assert.equal((await fetch(new URL('inexistente-404', base), {headers:{accept:'text/html'}})).status, 404)
console.log('HTML, Markdown, metadados, descoberta e 404 verificados.')

const card = await (await get('.well-known/mcp/server-card.json', 'application/json')).json()
if (process.argv.includes('--mcp')) {
  const endpoint = new URL(new URL(card.transport.endpoint).pathname, base)
  async function rpc(method, params = {}) {
    const response = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    })
    assert.equal(response.status, 200)
    return response.json()
  }
  const init = await rpc('initialize', { protocolVersion: card.protocolVersion, capabilities: {}, clientInfo: { name: 'test', version: '1' } })
  assert.deepEqual(init.result.serverInfo, card.serverInfo)
  const [tool] = (await rpc('tools/list')).result.tools
  const result = await rpc('tools/call', { name: tool.name })
  assert.ok(JSON.parse(result.result.content[0].text).projects.length)
  assert.equal((await rpc('tools/call', { name: 'unknown' })).error.code, -32602)
  console.log('MCP verificado.')
}
