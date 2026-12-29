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
const dates = [...sitemap.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map(match => match[1])
assert.equal(dates.length, pages.length)
for (const date of dates) {
  assert.match(date, /^\d{4}-\d{2}-\d{2}$/)
  assert.equal(new Date(date).toISOString().slice(0, 10), date)
  assert.ok(Date.parse(date) <= Date.now())
}
for (const { pathname, href } of pages) {
  const response = await get(pathname, 'text/html', 'text/html')
  assert.match(response.headers.get('link'), /llms\.txt/)
  assert.match(response.headers.get('vary'), /(?:^|,)\s*Accept\s*(?:,|$)/i)
  const html = await response.text()
  assert.equal(html.match(/<h1\b/g)?.length, 1)
  assert.ok(html.includes(`rel="canonical" href="${href}"`))
  assert.match(html, /<title>[^<]+<\/title>/)
  assert.match(html, /name="description" content="[^"]+"/)
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph']
  assert.ok(graph.some(node => node['@type'] === 'Person' && node.sameAs.length && node.email))
  const org = graph.find(node => node['@type'] === 'Organization')
  assert.ok(org.name && org.url && org.logo && org.description && org.sameAs.length)
  assert.equal(org.contactPoint.email, org.email)
  assert.equal(graph.find(node => node.url === href && node.dateModified)?.dateModified,
    dates[pages.findIndex(page => page.href === href)])
  await get(pathname, 'text/html', 'text/markdown;q=0, text/html')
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
assert.ok(card.name && card.version && card.capabilities.tools)
assert.equal(card.endpoint, card.transport.endpoint)
assert.equal(card.endpoint, new URL('mcp.php', pages[0]).href)
assert.deepEqual(card, await (await get('mcp-server-card.json', 'application/json')).json())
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
