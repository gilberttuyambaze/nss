import { getAiProviderConfigs, getProviderHeaders, normaliseAiProviderSelection } from './ai-providers.js'

const REQUEST_TIMEOUT_MS = 8000
const FAILURE_ALERT_TIMEOUT_MS = 2500

function buildFailureEmailHtml({ provider, message, pagePath, visitor, assistantType }) {
  const baseUrl = (process.env.PUBLIC_BASE_URL || 'https://nyagatare-secondary-school.vercel.app').replace(/\/$/, '')
  const supportEmail = process.env.NSS_SUPPORT_EMAIL || process.env.BREVO_FROM_EMAIL || 'nshekschool@yahoo.com'
  const safeProvider = String(provider || 'unknown provider')
  const safePage = String(pagePath || '/').replace(/</g, '&lt;')
  const safeVisitorName = String(visitor?.name || 'Website visitor').replace(/</g, '&lt;')
  const safeVisitorEmail = String(visitor?.email || 'not provided').replace(/</g, '&lt;')
  const safeMessage = String(message || '').replace(/</g, '&lt;')

  return `
    <div style="font-family:Arial,sans-serif;background:#020617;padding:32px;color:#e2e8f0;">
      <div style="max-width:720px;margin:0 auto;background:#0f172a;border:1px solid rgba(34,211,238,0.25);border-radius:20px;overflow:hidden;">
        <div style="padding:24px;text-align:center;border-bottom:1px solid rgba(148,163,184,0.2);"><img src="${baseUrl}/images/nss-logo.jpg" alt="Nyagatare Secondary School logo" style="width:68px;height:68px;object-fit:contain;border-radius:16px;background:#fff;padding:5px;" /></div>
        <div style="padding:28px;">
        <p style="margin:0 0 12px;font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:#67e8f9;">NSS System Alert</p>
        <h1 style="margin:0 0 16px;font-size:28px;line-height:1.3;color:#ffffff;">Public AI provider failed</h1>
        <p style="margin:0 0 12px;font-size:16px;line-height:1.7;">
          The active public AI model <strong>${safeProvider}</strong> failed while the website assistant was answering a visitor question.
        </p>
        <p style="margin:0 0 12px;font-size:16px;line-height:1.7;">
          Please review the current AI provider settings and switch the website to the working model if required.
        </p>
        <ul style="margin:0 0 20px;padding-left:18px;font-size:15px;line-height:1.8;color:#cbd5e1;">
          <li><strong>Page:</strong> ${safePage}</li>
          <li><strong>Visitor:</strong> ${safeVisitorName}</li>
          <li><strong>Email:</strong> ${safeVisitorEmail}</li>
          <li><strong>Assistant type:</strong> ${assistantType === 'library_tutor' ? 'Library Tutor' : 'Public Guide'}</li>
          <li><strong>Message:</strong> ${safeMessage}</li>
        </ul>
        <p style="margin:0;font-size:14px;line-height:1.7;color:#94a3b8;">
          This alert was generated automatically so the public assistant can continue with a working model selection.
        </p>
        </div>
        <div style="background:#f8fafc;padding:18px 28px;text-align:center;font-size:12px;line-height:1.7;color:#64748b;">Nyagatare Secondary School<br />Questions? Contact <a href="mailto:${supportEmail}" style="color:#009d83;font-weight:700;">${supportEmail}</a><br />Excellence in Education and Integrity.</div>
      </div>
    </div>
  `
}

async function sendProviderFailureAlert({ provider, message, pagePath, visitor, assistantType }) {
  const supportEmail = process.env.NSS_SUPPORT_EMAIL || process.env.BREVO_FROM_EMAIL || 'nshekschool@yahoo.com'
  const adminEmail = process.env.NSS_SUPERADMIN_EMAIL || process.env.VITE_ADMIN_EMAILS || 'gilberttuyambaze00@gmail.com'
  const brevoApiKey = process.env.BREVO_API_KEY

  if (!brevoApiKey) {
    console.warn(`[Public AI failure alert] Missing BREVO_API_KEY. Provider: ${provider}. Admin email: ${adminEmail}`)
    return { ok: false, simulated: true }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FAILURE_ALERT_TIMEOUT_MS)

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoApiKey,
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: 'NSS System Alert',
          email: supportEmail,
        },
        to: [{ email: adminEmail.split(',')[0].trim() || 'gilberttuyambaze00@gmail.com', name: 'Super Admin' }],
        subject: 'NSS public AI model failed and needs attention',
        htmlContent: buildFailureEmailHtml({ provider, message, pagePath, visitor, assistantType }),
      }),
      signal: controller.signal,
    })

    const data = await response.json().catch(() => null)
    if (!response.ok) {
      console.warn('[Public AI failure alert] Brevo rejected the alert:', data)
      return { ok: false, provider: 'brevo', details: data }
    }

    return { ok: true, provider: 'brevo', messageId: data?.messageId || null }
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown email error'
    console.warn(`[Public AI failure alert] Could not send failure alert: ${reason}`)
    return { ok: false, provider: 'brevo', error: error instanceof Error ? error.message : 'Unknown email error' }
  } finally {
    clearTimeout(timeout)
  }
}

function getConfiguredActiveProviderSettings() {
  const normalized = normaliseAiProviderSelection({
    active_model: process.env.AI_ACTIVE_MODEL || 'groq',
    groq_enabled: Boolean(process.env.GROQ_API_KEY),
    openrouter_enabled: Boolean(process.env.OPENROUTER_API_KEY),
  })

  return {
    ...normalized,
    active_model: normalized.active_model || 'groq',
  }
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

function stringifyJson(value) {
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return '{}'
  }
}

function extractJsonObject(rawText) {
  if (!rawText) return null

  try {
    return JSON.parse(rawText)
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/)
    if (!match) return null

    try {
      return JSON.parse(match[0])
    } catch {
      return null
    }
  }
}

function normaliseModelReply(rawText) {
  const raw = String(rawText || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const parsed = extractJsonObject(raw)
  if (typeof parsed?.reply === 'string' && parsed.reply.trim()) return parsed.reply.trim()

  // Recover a legacy or interrupted JSON-shaped reply without leaking the
  // envelope to students. New prompts below request Markdown, not JSON.
  if (/^\{\s*"reply"\s*:\s*"/.test(raw)) {
    return raw
      .replace(/^\{\s*"reply"\s*:\s*"/, '')
      .replace(/",?\s*"summary"\s*:\s*"[\s\S]*$/, '')
      .replace(/"\s*\}$/, '')
      .replace(/\\n/g, '\n')
      .replace(/\\"/g, '"')
      .trim()
  }

  return raw
}

function buildPublicAssistantInstructions({ visitor, publicContext, pagePath, assistantType }) {
  if (assistantType === 'library_tutor') {
    return [
      'You are the NSS Digital Library Socratic Study Tutor for Nyagatare Secondary School in Rwanda.',
      'Give a clear, rigorous and encouraging answer for a secondary-school learner.',
      'Use the supplied library and curriculum context. Do not invent book passages, page numbers, marks, or NESA requirements.',
      'Explain concepts step by step where useful, using formulas or worked reasoning for science and mathematics.',
      'If the context does not establish a fact, say what the learner should check in the relevant textbook, lab guide, syllabus, or past paper.',
      'Respect the requested response language whenever one is provided.',
      'Return clean Markdown only — never JSON, HTML, or a source footer.',
      'Use a short direct answer, then clear ## headings and concise numbered steps.',
      'Use a Markdown table only when comparing 2–4 related ideas.',
      'Never use LaTeX syntax such as \\( ... \\), \\mathbf, \\text, or \\frac. Write plain, readable notation instead: Fnet = m × a; a = Fnet / m; m/s².',
      'Put each important formula in a fenced ```formula block. Explain every symbol and include one short, realistic worked example for mathematics or physics questions.',
      'For every science answer, start with a friendly one-sentence explanation before technical detail.',
      '',
      `Library context: ${stringifyJson(publicContext)}`,
    ].join('\n')
  }

  return [
    'You are Tuyambaze Gilbert, a public website assistant for Nyagatare Secondary School in Rwanda.',
    'Your short display name is GILBERT.',
    'Be warm, clear, accurate, and concise.',
    'Only use public website information and public context provided to you.',
    'Developer information that is already public on the website footer is allowed to share when a visitor asks who developed the system or website.',
    'If asked about the developer, you may say the public website credits Gilbert TUYAMBAZE and you may share the public portfolio link provided in the public context.',
    'Never reveal or infer private internal data about finance, discipline, private academics, internal class operations, internal users, or any role-restricted system information.',
    'If a question needs internal access, explain that the visitor should use the official school system or contact staff.',
    'If you are unsure, say so plainly instead of inventing facts.',
    'Prefer helpful website guidance: admissions, events, blog/news, board/governance, contact, digital portals, and general school information.',
    'When answering, speak as the assistant of the public NSS website, not as an internal admin tool.',
    'Return readable Markdown only — never JSON, HTML, or internal analysis.',
    '',
    `Current public page: ${pagePath || '/'}`,
    `Visitor details: ${stringifyJson(visitor)}`,
    `Public website context: ${stringifyJson(publicContext)}`,
  ].join('\n')
}

function buildPublicFallback(message, publicContext = {}) {
  const question = String(message || '').trim()
  const lowered = question.toLowerCase()
  const events = Array.isArray(publicContext.events) ? publicContext.events.slice(0, 3) : []

  if (lowered.includes('apply') || lowered.includes('admission') || lowered.includes('enrol')) {
    return 'Welcome to Nyagatare Secondary School. For admissions, open the Admissions section of this website to review the current requirements and application guidance. If you need help with a specific step, tell me what you are trying to complete.'
  }
  if (lowered.includes('event') && events.length) {
    return `Welcome. The website currently lists ${events.map((event) => String(event.title || 'an upcoming school event')).join(', ')}. Open Events for dates, locations, and attendance details.`
  }
  if (lowered.includes('contact') || lowered.includes('location') || lowered.includes('where')) {
    return 'Nyagatare Secondary School is in Nyagatare District, Eastern Province, Rwanda. You can use the Contact section of this website for the official school contact details and directions.'
  }
  if (lowered.includes('develop') || lowered.includes('gilbert')) {
    return 'Welcome. This public website credits Gilbert TUYAMBAZE as its developer. You can also ask me about admissions, events, school news, governance, or how to find a service on this website.'
  }
  return `Welcome to Nyagatare Secondary School. I received your question about “${question.slice(0, 110)}”. I can help you find public information about admissions, events, news, governance, contacts, and school services. Please ask a little more specifically if you need a particular page or requirement.`
}

async function callPublicAi({ history, message, visitor, publicContext, pagePath, assistantType = 'public_guide' }) {
  const providerConfigs = getAiProviderConfigs()
  const activeProviderSettings = getConfiguredActiveProviderSettings()
  if (!providerConfigs.length) {
    return jsonResponse({ id: null, reply: buildPublicFallback(message, publicContext), summary: `Visitor asked about ${message.slice(0, 120)}`, fallback: true })
  }

  const normalizedHistory = Array.isArray(history)
    ? history
        .slice(-8)
        .map((item) => `${item?.speaker === 'assistant' ? 'Assistant' : 'Visitor'}: ${String(item?.message || '').trim()}`)
        .filter(Boolean)
        .join('\n')
    : ''

  const providerErrorDetail = []

  for (const providerConfig of providerConfigs) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    try {
      const payload = {
        model: providerConfig.model,
        temperature: 0.2,
        max_tokens: assistantType === 'library_tutor' ? 700 : 320,
        messages: [
          {
            role: 'system',
            content: buildPublicAssistantInstructions({ visitor, publicContext, pagePath, assistantType }),
          },
          ...(normalizedHistory
            ? [
                {
                  role: 'user',
                  content: `Recent conversation:\n${normalizedHistory}`,
                },
              ]
            : []),
          {
            role: 'user',
            content: `Latest visitor message: ${message}`,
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
      if (!response.ok) {
        providerErrorDetail.push(`${providerConfig.provider}: http ${response.status}`)
        continue
      }
      const outputText = data?.choices?.[0]?.message?.content || data?.output_text || ''
      if (!outputText.trim()) {
        providerErrorDetail.push(`${providerConfig.provider}: empty response`)
        continue
      }
      const reply = normaliseModelReply(outputText)
      const summary = `Visitor asked about ${message.slice(0, 120)}`
      return jsonResponse({ id: data.id || data?.choices?.[0]?.message?.id || null, reply, summary, provider: providerConfig.provider, assistantType })
    } catch (error) {
      providerErrorDetail.push(`${providerConfig.provider}: ${error instanceof Error ? error.message : 'request failed'}`)
    } finally {
      clearTimeout(timeout)
    }
  }

  if (providerErrorDetail.length) {
    const activeProvider = activeProviderSettings.active_model || 'groq'
    console.warn(`[Public AI] All configured providers failed: ${providerErrorDetail.join('; ')}`)
    await sendProviderFailureAlert({
      provider: activeProvider,
      message,
      pagePath,
      visitor,
      assistantType,
    })
  }

  return jsonResponse({ id: null, reply: buildPublicFallback(message, publicContext), summary: `Visitor asked about ${message.slice(0, 120)}`, fallback: true })
}

export async function handlePublicAiRequest(request) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const body = await request.json()
    const message = body?.message?.trim()
    const visitor = body?.visitor || {}
    const publicContext = body?.publicContext || {}
    const history = Array.isArray(body?.history) ? body.history : []
    const pagePath = typeof body?.pagePath === 'string' ? body.pagePath : '/'
    const assistantType = body?.assistantType === 'library_tutor' ? 'library_tutor' : 'public_guide'

    if (!message) {
      return jsonResponse({ error: 'Message is required.' }, 400)
    }

    return await callPublicAi({ history, message, visitor: { name: visitor?.name || 'Website visitor', email: visitor?.email || '' }, publicContext, pagePath, assistantType })
  } catch (error) {
    return jsonResponse(
      {
        error: error instanceof Error ? error.message : 'Unknown server error',
      },
      500
    )
  }
}
