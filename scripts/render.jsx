import { renderToString } from 'react-dom/server'
import App from '../src/App.jsx'

export function render(path = '') {
  const page = path.split('/')[0]
  return `<div id="root" data-page="${page}">${renderToString(<App page={page} />)}</div>`
}
