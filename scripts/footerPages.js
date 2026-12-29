import { translations } from '../src/locales/translations.js'
import { socialProfiles } from '../src/component/socialProfiles.js'

const { home, about, contact, footer } = translations['pt-BR']
const email = contact.email
export const link = (title, url) => `[${title}](${url})`
export const list = items => items.map(item => '- ' + item).join('\n')
export const join = items => items.join('\n\n') + '\n'

const terms = footer.terms.map(([, description]) => description)
export const aboutText = [home.description, ...about.areas.map(a => a.title + ' — ' + a.description)]
export const contactLinks = [link(email, 'mailto:' + email), ...socialProfiles.map(p => link(p.name, p.href))]
export const footerPages = [
  { path: 'sobre/', lastmod: '2026-12-28', title: footer.sobre, type: 'AboutPage', description: home.description, markdown: join(aboutText) },
  { path: 'contato/', lastmod: '2026-12-28', title: footer.contato, type: 'ContactPage', description: contact.intro,
    markdown: join([contact.intro, list(contactLinks)]) },
  { path: 'termos/', lastmod: '2026-12-28', title: footer.termos, type: 'WebPage', description: terms[0],
    markdown: join([...terms, contactLinks[0]]) },
]
