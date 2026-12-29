import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { zipSync } from 'fflate'

const files = {}
async function collect(directory = '') {
  for (const entry of await readdir(join('dist', directory), { withFileTypes: true })) {
    const path = directory + entry.name
    if (entry.isDirectory()) await collect(path + '/')
    else if (entry.isFile()) files[path] = await readFile(join('dist', path))
  }
}

await collect()
for (const path of ['.htaccess', '.well-known/mcp/server-card.json', 'mcp.php', 'index.html', 'index.md']) {
  if (!files[path]?.length) throw new Error('Arquivo ausente no pacote da Hostinger: ' + path)
}
await writeFile('portfolio-hostinger.zip', zipSync(files, { level: 6 }))
console.log('Pacote pronto para extrair em public_html: portfolio-hostinger.zip')
