import { getAiProviderConfigs, getProviderHeaders } from './ai-providers.js'

const REQUEST_TIMEOUT_MS = 20000

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

function buildSystemInstructions(context) {
  return [
    'You are the NSS AI Hub, an operations assistant for Nyagatare Secondary School.',
    'Be concise, practical, and school-admin oriented.',
    'Prioritize admissions, academics, discipline, finance, and school content operations.',
    'Use the provided dashboard context when it is relevant.',
    'If the user asks for something outside the provided context, answer helpfully but avoid inventing internal facts.',
    'Return clean Markdown only, never JSON or HTML.',
    'Use short ## headings, concise numbered actions, a table when comparing a few operational items, and a fenced ```formula block only for actual equations or calculations.',
    '',
    'Current dashboard context:',
    JSON.stringify(context, null, 2),
  ].join('\n')
}

function buildSystemFallback(message, context = {}) {
  const snapshot = context.adminSnapshot || {}
  const lowered = String(message || '').toLowerCase()
  if (lowered.includes('admission') || lowered.includes('enrol')) {
    return `Admissions snapshot: ${snapshot.enrollmentReviews ?? 0} enrolment reviews and ${snapshot.openActions ?? 0} open actions need attention. Open Admissions Workspace to review each record.`
  }
  if (lowered.includes('finance')) {
    return `Finance snapshot: ${snapshot.financeAttention ?? 0} items need attention. Review the Finance Desk and verify payment status before taking action.`
  }
  return `NSS AI Hub is running in local guidance mode. Current dashboard snapshot shows ${snapshot.openActions ?? 0} open actions, ${snapshot.enrollmentReviews ?? 0} enrolment reviews, and ${snapshot.pendingStudentTasks ?? 0} pending student tasks. Your request was: ${String(message).slice(0, 180)}`
}

async function callOpenAI({ message, context, previousResponseId }) {
  const providerConfigs = getAiProviderConfigs()
  if (!providerConfigs.length) {
    return jsonResponse({ id: null, output_text: buildSystemFallback(message, context), fallback: true })
  }

  for (const providerConfig of providerConfigs) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    try {
      const payload = {
        model: providerConfig.model,
      temperature: 0.2,
      max_tokens: 800,
      messages: [
        {
          role: 'system',
          content: buildSystemInstructions(context),
        },
        {
          role: 'user',
          content: message,
        },
      ],
    }

      const response = await fetch(`${providerConfig.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: getProviderHeaders(providerConfig),
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

      const data = await response.json().catch(() => null)
      const outputText = data?.choices?.[0]?.message?.content || data?.output_text || ''
      if (!response.ok || !outputText.trim()) continue
      return jsonResponse({ id: data.id || data?.choices?.[0]?.message?.id || null, output_text: outputText, provider: providerConfig.provider })
    } catch {
      // Try the next configured provider without exposing provider failures.
    } finally {
      clearTimeout(timeout)
    }
  }

  return jsonResponse({ id: null, output_text: buildSystemFallback(message, context), fallback: true })
}

export async function handleAiHubRequest(request) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const body = await request.json()
    const message = body?.message?.trim()
    const context = body?.context || {}
    const previousResponseId = body?.previousResponseId

    if (!message) {
      return jsonResponse({ error: 'Message is required.' }, 400)
    }

    return await callOpenAI({ message, context, previousResponseId })
  } catch (error) {
    return jsonResponse(
      {
        error: error instanceof Error ? error.message : 'Unknown server error',
      },
      500
    )
  }
}
