import test from 'node:test'
import assert from 'node:assert/strict'

import { getAiProviderConfigs, normaliseAiProviderSelection } from './ai-providers.js'

test('defaults to Groq when it is enabled and keeps only one active mode', () => {
  const settings = normaliseAiProviderSelection({
    active_model: 'groq',
    groq_enabled: true,
    openrouter_enabled: false,
  })

  assert.equal(settings.active_model, 'groq')
  assert.equal(settings.groq_enabled, true)
  assert.equal(settings.openrouter_enabled, false)
})

test('enforces one selected provider when admin switches to OpenRouter', () => {
  const settings = normaliseAiProviderSelection({
    active_model: 'openrouter',
    groq_enabled: false,
    openrouter_enabled: true,
  })

  assert.equal(settings.active_model, 'openrouter')
  assert.equal(settings.groq_enabled, false)
  assert.equal(settings.openrouter_enabled, true)
})

test('falls back to Groq if the current active provider is disabled', () => {
  const settings = normaliseAiProviderSelection({
    active_model: 'openrouter',
    groq_enabled: true,
    openrouter_enabled: false,
  })

  assert.equal(settings.active_model, 'groq')
  assert.equal(settings.groq_enabled, true)
  assert.equal(settings.openrouter_enabled, false)
})

test('orders the selected provider first and retains configured failover providers', () => {
  const originalEnv = {
    AI_ACTIVE_MODEL: process.env.AI_ACTIVE_MODEL,
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  }

  process.env.AI_ACTIVE_MODEL = 'openrouter'
  process.env.GROQ_API_KEY = 'test-groq-key'
  process.env.OPENROUTER_API_KEY = 'test-openrouter-key'
  process.env.OPENAI_API_KEY = 'test-openai-key'

  try {
    assert.deepEqual(
      getAiProviderConfigs().map(({ provider }) => provider),
      ['openrouter', 'groq', 'openai']
    )
  } finally {
    for (const [name, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
  }
})
