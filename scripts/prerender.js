import { footerPages, aboutText, contactLinks, link, list, join } from './footerPages.js'
import { createServer } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { translations } from '../src/locales/translations.js'
import { socialProfiles } from '../src/component/socialProfiles.js'
import { portfolioTool, readPortfolio } from '../src/portfolioTool.js'

const template = await readFile('dist/index.html', 'utf8')
const base = template.match(/rel="canonical" href="([^"]+)"/)[1]
const pt = translations['pt-BR']
const { home, contact, journey, projects } = pt
const name = 'Lucas Figueiredo'
const email = contact.email
const profiles = socialProfiles.map(p => p.href)

async function save(path, data) {
  await mkdir(dirname('dist/' + path), { recursive: true })
  await writeFile('dist/' + path, typeof data === 'string' ? data : JSON.stringify(data, null, 2))
}

// Load JSX with Vite's own transforms without starting an HTTP listener.
const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, appType: 'custom' })
let html, groups
try {
  const { render } = await vite.ssrLoadModule('/scripts/render.jsx')
  groups = (await vite.ssrLoadModule('/src/component/TechStack.jsx')).groups
  html = render()
  for (const page of footerPages) page.body = render(page.path)
} finally {
  await vite.close()
}

const person = { '@id': base + '#lucas' }
const brand = { '@id': base + '#lulucasdev' }
const site = { '@id': base + '#website' }
const graph = [
  { ...person, '@type': 'Person', name, jobTitle: 'Desenvolvedor de Software',
    url: base, image: base + 'foto-ia.jpg', email, sameAs: profiles },
  { ...brand, '@type': 'Organization', name: pt.siteTitle, url: base, email,
    description: home.description, logo: base + 'favicon.svg', founder: person,
    image: base + 'foto-ia.jpg', sameAs: profiles,
    knowsAbout: pt.about.areas.map(area => area.title),
    contactPoint: { '@type': 'ContactPoint', contactType: 'Contato profissional', email,
      url: base + 'contato/', availableLanguage: ['pt-BR', 'en-US'] } },
  { ...site, '@type': 'WebSite', url: base, name: pt.documentTitle, author: person, publisher: brand },
  ...projects.items.map(p => ({
    '@type': 'SoftwareSourceCode', name: p.title, description: p.description,
    url: p.demoUrl || p.codeUrl, codeRepository: p.codeUrl, author: person,
  })),
]

const pages = [
  { path: '', lastmod: '2026-12-28', title: pt.documentTitle, type: 'ProfilePage', description: home.description,
    body: html, markdown: join([
      '# ' + pt.documentTitle, home.description, link(home.resumeLabel, base + encodeURIComponent(home.resumeFile)),
      '## Sobre', list(aboutText.slice(1)),
      '## Jornada profissional', ...journey.entries.map(e => join([
        '### ' + e.role + ' — ' + e.company, e.period, e.summary,
        list(e.highlights.map(h => h.title + ' — ' + h.description)),
      ])),
      '## Tecnologias', ...groups.map(g => pt.tech.groups[g.id] + ' — ' + g.technologies.map(t => t[1]).join(', ')),
      '## Projetos', ...projects.items.map(p => join([
        '### ' + p.title, p.description, p.technologies.join(', '),
        [p.codeUrl && link(projects.codeLabel, p.codeUrl), p.demoUrl && link(projects.demoLabel, p.demoUrl)].filter(Boolean).join(' · '),
      ])),
      '## Contato', contact.intro, list(contactLinks), link('Termos de uso', base + 'termos/'),
    ]) },
  ...footerPages,
]

for (const { path, lastmod, title, description, type, body, markdown } of pages) {
  const url = base + path
  const page = { '@type': type, dateModified: lastmod, name: title, description, url, isPartOf: site, mainEntity: person }
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': [...graph, page] }).replaceAll('<', '\\u003c')
  const output = template
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace(/(rel="canonical" href=")[^"]+/, `$1${url}`)
    .replace(/property="og:url" content="[^"]+"/, `property="og:url" content="${url}"`)
    .replace(/property="og:title" content="[^"]+"/, `property="og:title" content="${title}"`)
    .replace(/((?:name="description"|property="og:description") content=")[^"]+"/g, `$1${description}"`)
    .replace('</head>', () => `<link rel="alternate" type="text/markdown" href="${url}index.md">
    <script type="application/ld+json">${data}</script></head>`)
    .replace('<div id="root"></div>', () => body)
  await save(path + 'index.html', output)
  await save(path + 'index.md', path ? join(['# ' + title, markdown, link('Portfólio', base)]) : markdown)
}

await save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${base}${p.path}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')}
</urlset>\n`)
await save('llms.txt', join([
  '# ' + name, '> ' + home.description, '## Portfólio',
  list(pages.map(p => link(p.title, base + p.path + 'index.md'))),
  '## Perfis', list(socialProfiles.map(p => link(p.name, p.href))),
]))

const serverInfo = { name: pt.siteTitle, version: '1.0.0' }
const endpoint = base + 'mcp.php'
const card = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json',
  version: '1.0', protocolVersion: '2025-06-18', serverInfo, name: serverInfo.name,
  endpoint, description: portfolioTool.description, transport: { type: 'streamable-http', endpoint },
  capabilities: { tools: { listChanged: false } }, authentication: { required: false },
}
await save('.well-known/mcp/server-card.json', card)
await save('mcp-server-card.json', card)
await save('portfolio-tool.json', { tool: portfolioTool, result: readPortfolio(pt) })
