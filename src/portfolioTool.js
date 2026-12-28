export const portfolioTool = {
  name: 'consultar_portfolio',
  description: 'Consulta o perfil público, projetos e contato de Lucas Figueiredo.',
  inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: true },
}

export function readPortfolio({ home, projects, contact }) {
  const data = { name: 'Lucas Figueiredo', description: home.description, projects: projects.items, email: contact.email }
  return { content: [{ type: 'text', text: JSON.stringify(data) }] }
}
