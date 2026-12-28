import { readFile } from 'node:fs/promises'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), {
    name: 'portfolio-preview',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url.split('?')[0]
        if (!/^\/(sobre|contato|termos)(?:\/(?:index\.html)?)?$/.test(path)) return next()
        try {
          const { footerPages } = await server.ssrLoadModule('/scripts/footerPages.js')
          const page = footerPages.find(item => item.path === path.split('/')[1] + '/')
          if (!page) return next()
          const { render } = await server.ssrLoadModule('/scripts/render.jsx')
          const template = await readFile('index.html', 'utf8')
          const html = template.replace('<div id="root"></div>', () => render(page.path))
            .replace(/<title>.*?<\/title>/, `<title>${page.title}</title>`)
            .replace('rel="canonical" href="https://lulucasdev.com/"', `rel="canonical" href="https://lulucasdev.com/${page.path}"`)
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(await server.transformIndexHtml(path, html))
        } catch (error) {
          next(error)
        }
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const { pathname, search } = new URL(req.url, 'http://localhost')
        if (pathname === '/mcp.php') {
          res.statusCode = 501
          return res.end('Use Apache com PHP para testar o MCP.')
        }
        const page = pathname.match(/^\/(sobre\/|contato\/|termos\/)?(?:index\.html)?$/)
        if (page) {
          res.setHeader('Vary', 'Accept')
          res.setHeader('Link', '</llms.txt>; rel="describedby"; type="text/plain", <index.md>; rel="alternate"; type="text/markdown"')
          if (req.headers.accept?.split(',').some(value => /^text\/markdown(?:;|$)/i.test(value.trim()) && !/;\s*q=0(?:\.0*)?\s*(;|$)/i.test(value))) {
            req.url = '/' + (page[1] || '') + 'index.md' + search
          }
        }
        if (req.url.split('?')[0].endsWith('.md')) res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
        next()
      })
    },
  }],
})
