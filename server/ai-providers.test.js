import test from 'node:test'
import assert from 'node:assert/strict'

import { normaliseAiProviderSelection } from './ai-providers.js'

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
