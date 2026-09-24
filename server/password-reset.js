/**
 * NSS Password Reset Server — /server/password-reset.js
 * =======================================================
 * Generates a Firebase password reset link using the Admin REST API,
 * then sends it ONLY via Brevo. Firebase's own email is never sent.
 *
 * Flow:
 *  1. Sign in to Firebase as the server admin account (existing firebase-rest.js pattern)
 *  2. Use the Firebase Identity Toolkit Admin endpoint to generate an oobCode link
 *     (returnOobLink: true) without Firebase sending its own email
 *  3. Send ONLY the Brevo-branded NSS email with the real Firebase reset link
 *
 * Required server env vars:
 *   FIREBASE_API_KEY         (or VITE_FIREBASE_API_KEY)
 *   FIREBASE_PROJECT_ID      (or VITE_FIREBASE_PROJECT_ID)
 *   FIREBASE_SERVER_EMAIL    (server admin account email)
 *   FIREBASE_SERVER_PASSWORD (server admin account password)
 *   BREVO_API_KEY
 *   BREVO_FROM_EMAIL
 *   BREVO_FROM_NAME          (optional)
 *   BREVO_SCHOOL_NAME        (optional)
 *   PUBLIC_BASE_URL          (optional, defaults to production URL)
 */


function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  })
}

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Branded NSS password-reset email — inlined to avoid cross-module bundling issues */
function buildPasswordResetEmail({ schoolName, name, resetLink }) {
  const safeName = esc(name || 'Reader')
  const safeSchool = esc(schoolName)
  const baseUrl = (process.env.PUBLIC_BASE_URL || 'https://nyagatare-secondary-school.vercel.app').replace(/\/$/, '')
  const supportEmail = esc(process.env.NSS_SUPPORT_EMAIL || process.env.BREVO_FROM_EMAIL || 'nshekschool@yahoo.com')
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Reset your NSS Library password</title>
  <style>
    *{box-sizing:border-box}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f1f5f9;color:#0f172a;margin:0;padding:20px 0}
    .wrap{max-width:560px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden;box-shadow:0 8px 32px -8px rgba(15,23,42,.10)}
    .header{background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);padding:36px 32px 28px;text-align:center;color:#fff}
    .logo-wrap{width:68px;height:68px;margin:0 auto 14px;padding:5px;background:#fff;border-radius:18px}.logo{display:block;width:58px;height:58px;object-fit:contain;border-radius:14px}
    .badge{display:inline-block;background:#009d83;color:#fff;font-weight:800;font-size:10px;text-transform:uppercase;letter-spacing:.14em;padding:4px 14px;border-radius:9999px;margin-bottom:14px}
    .title{margin:0;font-size:22px;font-weight:900;letter-spacing:-.02em}
    .subtitle{margin:6px 0 0;font-size:13px;opacity:.75}
    .body{padding:32px 32px 28px}
    .greeting{font-size:17px;font-weight:700;color:#0f172a;margin:0 0 14px}
    .para{font-size:14px;line-height:1.75;color:#475569;margin:0 0 18px}
    .highlight-box{background:#f0fdfa;border:1px solid #99f6e4;border-left:4px solid #009d83;border-radius:14px;padding:18px 20px;margin:24px 0}
    .highlight-label{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.1em;color:#0f766e;margin:0 0 4px}
    .highlight-text{font-size:14px;line-height:1.65;color:#134e4a;margin:0}
    .btn-wrap{text-align:center;margin:28px 0 8px}
    .btn{display:inline-block;background:#009d83;color:#fff!important;font-weight:800;font-size:14px;text-decoration:none;padding:13px 30px;border-radius:9999px;box-shadow:0 4px 14px rgba(0,157,131,.35)}
    .expire-note{font-size:12px;color:#94a3b8;text-align:center;margin:0}
    .divider{border:none;border-top:1px solid #f1f5f9;margin:24px 0}
    .footer{background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 32px;font-size:12px;color:#64748b;text-align:center;line-height:1.7}
  </style></head>
  <body><div class="wrap">
    <div class="header">
      <div class="logo-wrap"><img class="logo" src="${baseUrl}/images/nss-logo.jpg" alt="${safeSchool} logo" /></div>
      <div class="badge">NSS Digital Library</div>
      <h1 class="title">Password Reset</h1>
      <p class="subtitle">${safeSchool} &bull; Secure Account Recovery</p>
    </div>
    <div class="body">
      <p class="greeting">Hello, ${safeName} 👋</p>
      <p class="para">We received a request to reset the password for your <strong>${safeSchool} Digital Library</strong> account. Click the button below to choose a new password. This link is valid for <strong>1 hour</strong>.</p>
      <div class="btn-wrap"><a href="${resetLink}" class="btn">Reset My Password &rarr;</a></div>
      <p class="expire-note">Link expires in 1 hour. Ignore this email if you did not request a password reset.</p>
      <hr class="divider"/>
      <div class="highlight-box">
        <p class="highlight-label">🔒 Security Reminder</p>
        <p class="highlight-text">We will never ask for your password by email or phone. If you did not request this reset, please ensure your email account is secure.</p>
      </div>
    </div>
    <div class="footer">
      <strong>${safeSchool} Digital Library</strong><br/>
      Nyagatare District, Eastern Province, Rwanda<br/>
      Questions? Contact <a href="mailto:${supportEmail}">${supportEmail}</a><br/>
      &copy; ${new Date().getFullYear()} ${safeSchool}. Excellence in Education and Integrity.
    </div>
  </div></body></html>`
}

function getEnv(name, fallback) {
  const v = process.env[name] || fallback
  return v || null
}

// ─────────────────────────────────────────────────────────────────────────────
// Firebase Admin SDK initialisation (lazy, singleton)
// ─────────────────────────────────────────────────────────────────────────────
let _adminApp = null

function getAdminApp() {
  if (_adminApp) return _adminApp

  const projectId = getEnv('FIREBASE_ADMIN_PROJECT_ID', null)
  const clientEmail = getEnv('FIREBASE_ADMIN_CLIENT_EMAIL', null)
  // Private key may have literal \n — convert to real newlines
  const privateKey = (getEnv('FIREBASE_ADMIN_PRIVATE_KEY', null) || '').replace(/\\n/g, '\n')

  if (!projectId || !clientEmail || !privateKey) {
    return null // Admin SDK not configured — caller must handle
  }

  // Lazy-import so the module is only loaded when needed
  const { initializeApp, getApps, cert } = require('firebase-admin/app')

  const existing = getApps().find(a => a.name === 'nss-password-reset')
  if (existing) {
    _adminApp = existing
    return _adminApp
  }

  _adminApp = initializeApp(
    { credential: cert({ projectId, clientEmail, privateKey }) },
    'nss-password-reset'
  )
  return _adminApp
}

/**
 * Use Admin SDK to generate a real Firebase password-reset link
 * WITHOUT Firebase sending any email. Returns the oobLink string.
 */
async function generateLinkWithAdminSdk(userEmail) {
  const app = getAdminApp()
  if (!app) {
    throw new Error('ADMIN_SDK_NOT_CONFIGURED')
  }

  const { getAuth } = require('firebase-admin/auth')
  const baseUrl = (process.env.PUBLIC_BASE_URL || 'https://nyagatare-secondary-school.vercel.app').replace(/\/$/, '')

  const link = await getAuth(app).generatePasswordResetLink(userEmail, {
    url: `${baseUrl}/reset-password`,
  })
  return link
}

/**
 * Fallback: trigger Firebase's own reset email via the public REST API.
 * Firebase sends ONE email with the real link. Used when Admin SDK is not configured.
 */
async function triggerFirebaseReset(userEmail) {
  const apiKey = getEnv('FIREBASE_API_KEY', process.env.VITE_FIREBASE_API_KEY)
  if (!apiKey) {
    throw new Error('FIREBASE_API_KEY is not configured on the server.')
  }

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestType: 'PASSWORD_RESET',
        email: userEmail,
      }),
    }
  )

  const data = await res.json()
  if (!res.ok) {
    const code = data?.error?.message || ''
    if (code === 'EMAIL_NOT_FOUND') {
      throw new Error('No library account exists with that email address.')
    }
    throw new Error(data?.error?.message || 'Firebase could not send the reset email.')
  }
  return data.email || userEmail
}

/**
 * Send the Brevo branded email with the real reset link.
 */
async function sendViaBrevo({ email, name, schoolName, resetLink }) {
  const brevoApiKey = process.env.BREVO_API_KEY
  if (!brevoApiKey) {
    throw new Error('BREVO_API_KEY is not configured in the server environment.')
  }
  if (brevoApiKey.startsWith('xsmtpsib-')) {
    throw new Error('BREVO_API_KEY must be a REST API key (xkeysib-), not an SMTP password (xsmtpsib-).')
  }

  const fromEmail = process.env.BREVO_FROM_EMAIL || 'nshekschool@yahoo.com'
  const fromName = process.env.BREVO_FROM_NAME || schoolName
  const htmlContent = buildPasswordResetEmail({ schoolName, name, resetLink })
  const subject = `Reset your ${schoolName} Library password`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  let res
  try {
    res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'api-key': brevoApiKey,
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: fromName, email: fromEmail },
        to: [{ email, name }],
        subject,
        htmlContent,
      }),
    })
  } finally {
    clearTimeout(timer)
  }

  if (!res.ok) {
    const errData = await res.json().catch(() => null)
    const brevoCode = errData?.code || ''
    const brevoMsg = errData?.message || ''
    console.error('[password-reset] Brevo rejected:', brevoCode, brevoMsg)

    if (brevoCode === 'unauthorized' || brevoMsg.toLowerCase().includes('not enabled')) {
      throw new Error('Brevo API key is disabled or invalid. Generate a new xkeysib- key at app.brevo.com → SMTP & API → API Keys.')
    }
    if (brevoMsg.toLowerCase().includes('sender')) {
      throw new Error(`Brevo sender (${fromEmail}) is not verified. Add it at app.brevo.com → Senders.`)
    }
    throw new Error(brevoMsg || `Brevo returned ${res.status}`)
  }

  const data = await res.json()
  return data.messageId || 'accepted'
}

// ─────────────────────────────────────────────────────────────────────────────
// Main handler
// ─────────────────────────────────────────────────────────────────────────────
export async function handlePasswordResetRequest(request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  try {
    const body = await request.json()
    const email = body?.email?.trim()?.toLowerCase()
    const name = body?.name?.trim() || 'Reader'
    const schoolName = process.env.BREVO_SCHOOL_NAME || 'Nyagatare Secondary School'

    if (!email) {
      return jsonResponse({ error: 'Email address is required.' }, 400)
    }

    // ── Path A: Admin SDK is configured ─────────────────────────────────────
    // Generate the real Firebase link WITHOUT Firebase sending any email,
    // then send ONLY the Brevo-branded email with the real working link.
    try {
      const resetLink = await generateLinkWithAdminSdk(email)
      const messageId = await sendViaBrevo({ email, name, schoolName, resetLink })
      return jsonResponse({ ok: true, provider: 'brevo', messageId })
    } catch (adminErr) {
      if (adminErr?.message !== 'ADMIN_SDK_NOT_CONFIGURED') {
        // Real error from Admin SDK or Brevo — surface it
        throw adminErr
      }
      // Admin SDK not configured — fall through to Path B
      console.warn('[password-reset] Admin SDK not configured. Falling back to Firebase public email.')
    }

    // ── Path B: Fallback — Firebase sends its own email ─────────────────────
    // Used when FIREBASE_ADMIN_* env vars are not yet filled in.
    await triggerFirebaseReset(email)
    return jsonResponse({
      ok: true,
      provider: 'firebase',
      message: 'Password reset email sent by Firebase. Add FIREBASE_ADMIN_* vars to enable branded Brevo email.',
    })
  } catch (err) {
    console.error('[password-reset] Error:', err?.message || err)
    const is404 = err?.message?.includes('EMAIL_NOT_FOUND') || err?.message?.includes('No library account')
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Internal error processing password reset.' },
      is404 ? 404 : 500
    )
  }
}
