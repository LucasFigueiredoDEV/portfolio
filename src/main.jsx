import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles.css'
import App from './App.jsx'
import { translations } from './locales/translations.js'
import { portfolioTool, readPortfolio } from './portfolioTool.js'

const root = document.getElementById('root')
const app = <React.StrictMode><App page={root.dataset.page} /></React.StrictMode>
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)

if (navigator.modelContext?.registerTool) {
  navigator.modelContext.registerTool({
    ...portfolioTool,
    execute: async () => readPortfolio(translations[document.documentElement.lang]),
  })
}
