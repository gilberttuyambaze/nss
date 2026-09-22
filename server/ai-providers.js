const GROQ_BASE_URL = 'https://api.groq.com/openai/v1'
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1'

/**
 * The order is intentional: Groq is the fast primary provider and OpenRouter
 * is the independent fallback. Keep keys server-only; no VITE_ prefix.
 */
export function getAiProviderConfigs() {
  return [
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
  ].filter(Boolean)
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
