const GROQ_BASE_URL = 'https://api.groq.com/openai/v1'
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1'
const OPENAI_BASE_URL = 'https://api.openai.com/v1'

export function normaliseAiProviderSelection(settings = {}) {
  const preferredModel = settings.active_model === 'openrouter' ? 'openrouter' : 'groq'
  const groqAvailable = settings.groq_enabled !== false
  const openrouterAvailable = settings.openrouter_enabled === true

  let activeModel = preferredModel

  if (preferredModel === 'groq' && !groqAvailable) {
    activeModel = openrouterAvailable ? 'openrouter' : 'groq'
  }

  if (preferredModel === 'openrouter' && !openrouterAvailable) {
    activeModel = groqAvailable ? 'groq' : 'openrouter'
  }

  if (activeModel === 'groq') {
    return {
      active_model: 'groq',
      groq_enabled: true,
      openrouter_enabled: false,
    }
  }

  return {
    active_model: 'openrouter',
    groq_enabled: false,
    openrouter_enabled: true,
  }
}

export function getAiProviderConfigs() {
  const effectiveMode = normaliseAiProviderSelection({
    active_model: process.env.AI_ACTIVE_MODEL,
    groq_enabled: process.env.GROQ_API_KEY ? true : false,
    openrouter_enabled: process.env.OPENROUTER_API_KEY ? true : false,
  })

  const configured = [
    process.env.GROQ_API_KEY
      ? {
          apiKey: process.env.GROQ_API_KEY,
          baseUrl: process.env.GROQ_BASE_URL || GROQ_BASE_URL,
          provider: 'groq',
          model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
        }
      : null,
    process.env.OPENROUTER_API_KEY
      ? {
          apiKey: process.env.OPENROUTER_API_KEY,
          baseUrl: process.env.OPENROUTER_BASE_URL || OPENROUTER_BASE_URL,
          provider: 'openrouter',
          model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
        }
      : null,
    process.env.OPENAI_API_KEY
      ? {
          apiKey: process.env.OPENAI_API_KEY,
          baseUrl: process.env.OPENAI_BASE_URL || OPENAI_BASE_URL,
          provider: 'openai',
          model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        }
      : null,
  ].filter(Boolean)

  const selected = configured.find((item) => item.provider === effectiveMode.active_model)
  // Try the admin-selected provider first, but retain every other configured
  // provider as a failover. Previously this returned only the selected entry,
  // so an outage or expired key always forced the canned response even when a
  // secondary provider was configured.
  return selected ? [selected, ...configured.filter((item) => item !== selected)] : configured
}

export function getProviderHeaders(providerConfig) {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${providerConfig.apiKey}`,
  }

  if (providerConfig.provider === 'openrouter') {
    headers['HTTP-Referer'] = process.env.PUBLIC_BASE_URL || 'http://localhost:5173'
    headers['X-OpenRouter-Title'] = 'NSS Digital Library & Operations'
  }

  return headers
}
