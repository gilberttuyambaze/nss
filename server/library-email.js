function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  })
}

async function readJsonBody(request) {
  if (typeof request?.json === 'function') {
    return request.json()
  }

  if (request?.body && typeof request.body === 'object') {
    return request.body
  }

  if (typeof request?.body === 'string') {
    return JSON.parse(request.body)
  }

  throw new TypeError('Request body is not available')
}

function buildOtpVerificationEmail({ schoolName, name, code }) {
  const baseUrl = (process.env.PUBLIC_BASE_URL || 'https://nyagatare-secondary-school.vercel.app').replace(/\/$/, '')
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; }
        .container { max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 24px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); }
        .header { background: #0f172a; padding: 32px 28px; text-align: center; color: #ffffff; }
        .logo-wrap { width: 68px; height: 68px; margin: 0 auto 14px; padding: 5px; background: #ffffff; border-radius: 18px; }
        .logo { display: block; width: 58px; height: 58px; object-fit: contain; border-radius: 14px; }
        .badge { display: inline-block; background: #22d3ee; color: #0f172a; font-weight: 800; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; padding: 4px 12px; border-radius: 9999px; margin-bottom: 12px; }
        .title { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
        .subtitle { margin: 6px 0 0; font-size: 13px; color: #94a3b8; }
        .content { padding: 32px 28px; text-align: left; }
        .greeting { font-size: 16px; font-weight: 600; color: #1e293b; margin: 0 0 16px; }
        .message { font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 24px; }
        .otp-box { background: #f1f5f9; border: 2px dashed #0284c7; border-radius: 18px; padding: 20px; text-align: center; margin: 24px 0; }
        .otp-label { font-size: 11px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.1em; color: #0369a1; margin-bottom: 6px; }
        .otp-code { font-size: 38px; font-weight: 900; letter-spacing: 0.25em; color: #0f172a; font-family: monospace; }
        .footer { background: #f8fafc; border-top: 1px solid #f1f5f9; padding: 20px 28px; font-size: 12px; color: #64748b; text-align: center; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo-wrap"><img class="logo" src="${baseUrl}/images/nss-logo.jpg" alt="${schoolName} logo" /></div>
          <div class="badge">Digital Curriculum Library</div>
          <h1 class="title">${schoolName}</h1>
          <p class="subtitle">Nyagatare, Eastern Province, Rwanda • CBC Digital Excellence</p>
        </div>
        <div class="content">
          <p class="greeting">Hello ${name || 'Reader'},</p>
          <p class="message">
            Thank you for registering for the <strong>Nyagatare Secondary School Digital Library</strong>. Use the 6-digit verification code below to confirm your email and activate your digital textbook and CBC curriculum access.
          </p>
          <div class="otp-box">
            <div class="otp-label">Your Verification Code (Valid for 10 minutes)</div>
            <div class="otp-code">${code}</div>
          </div>
          <p class="message" style="font-size: 13px; color: #64748b;">
            If you did not request this verification code, you can safely ignore this email.
          </p>
        </div>
        <div class="footer">
          © ${new Date().getFullYear()} ${schoolName}. All rights reserved. • Excellence in Education and Integrity
        </div>
      </div>
    </body>
    </html>
  `
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  }[character]))
}

function buildWelcomeEmail({ schoolName, name, logoUrl, libraryUrl, supportEmail, developerName }) {
  const safeName = escapeHtml(name || 'Esteemed Scholar')
  const safeSchoolName = escapeHtml(schoolName)
  const safeDeveloperName = escapeHtml(developerName)
  const safeSupportEmail = escapeHtml(supportEmail)
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 24px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); }
        .header { background: linear-gradient(135deg, #0f172a 0%, #007d69 100%); padding: 30px 28px 34px; text-align: center; color: #ffffff; }
        .logo-wrap { width: 64px; height: 64px; margin: 0 auto 14px; border-radius: 18px; background: #ffffff; padding: 5px; box-sizing: border-box; box-shadow: 0 8px 20px rgba(0,0,0,0.18); }
        .logo { display: block; width: 54px; height: 54px; object-fit: contain; border-radius: 14px; }
        .badge { display: inline-block; background: #a3e635; color: #0f172a; font-weight: 800; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; padding: 4px 12px; border-radius: 9999px; margin-bottom: 12px; }
        .title { margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.02em; }
        .motto { margin: 8px 0 0; font-size: 13px; color: #cbd5e1; font-style: italic; }
        .content { padding: 32px 28px; text-align: left; }
        .greeting { font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 16px; }
        .message { font-size: 15px; line-height: 1.7; color: #475569; margin: 0 0 20px; }
        .mission-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 4px solid #16a34a; border-radius: 12px; padding: 16px 20px; margin: 24px 0; }
        .mission-title { font-size: 13px; font-weight: 700; color: #15803d; text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 4px; }
        .mission-text { font-size: 14px; line-height: 1.6; color: #166534; margin: 0; }
        .developer-box { background: #effaf7; border: 1px solid #bce9dd; border-radius: 14px; padding: 16px 18px; margin: 24px 0; }
        .developer-title { font-size: 12px; font-weight: 800; color: #007d69; text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 6px; }
        .developer-note { font-size: 14px; line-height: 1.6; color: #285a52; margin: 0; }
        .features { list-style: none; padding: 0; margin: 20px 0; }
        .feature-item { padding: 8px 0; font-size: 14px; color: #334155; display: flex; align-items: center; gap: 10px; }
        .btn-box { text-align: center; margin: 32px 0 16px; }
        .btn { display: inline-block; background: #0284c7; color: #ffffff !important; font-weight: 700; font-size: 15px; text-decoration: none; padding: 14px 28px; border-radius: 9999px; box-shadow: 0 4px 12px rgba(2,132,199,0.25); }
        .footer { background: #f8fafc; border-top: 1px solid #f1f5f9; padding: 24px 28px; font-size: 12px; color: #64748b; text-align: center; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo-wrap"><img class="logo" src="${logoUrl}" alt="${safeSchoolName} logo" /></div>
          <div class="badge">Welcome to NSS Library</div>
          <h1 class="title">Welcome, ${safeName}</h1>
          <p class="motto">Your ${safeSchoolName} Digital Library account is ready.</p>
        </div>
        <div class="content">
          <p class="greeting">Welcome aboard, ${safeName}!</p>
          <p class="message">
            Your library account has been verified and activated. You now have full access to our extensive collection of <strong>479+ verified Rwanda Basic Education Board (REB) textbooks</strong>, national curriculum syllabus guides, teacher resources, and digital reading tools.
          </p>
          
          <div class="mission-box">
            <div class="mission-title">Our School Mission & Vision</div>
            <p class="mission-text">
              Nyagatare Secondary School is dedicated to fostering academic brilliance, scientific innovation, moral discipline, and lifelong learning for Rwanda's future leaders.
            </p>
          </div>

          <div class="developer-box">
            <p class="developer-title">A welcome from the platform developer</p>
            <p class="developer-note">Hello ${safeName}, I am <strong>${safeDeveloperName}</strong>. I am pleased to welcome you to the NSS Digital Library. This platform was built to make trusted learning resources easier to discover, read, and use as you grow. I wish you focused study and every success in your learning journey.</p>
          </div>

          <p class="message" style="margin-bottom: 8px;"><strong>What you can do in the Digital Library:</strong></p>
          <ul class="features">
            <li class="feature-item">📚 <strong>Stream & Read Official Textbooks:</strong> Instant in-browser reader for Senior 1 to Senior 6 books.</li>
            <li class="feature-item">🤖 <strong>Socratic AI Study Tutor:</strong> Interactive tutoring on syllabus concepts and chapter questions.</li>
            <li class="feature-item">🔖 <strong>Personal Notes & Bookmarks:</strong> Save study notes, highlight key concepts, and resume reading anywhere.</li>
            <li class="feature-item">📅 <strong>Physical Book Reservations:</strong> Reserve hard-copy publications from the school main library desk.</li>
          </ul>

          <div class="btn-box">
            <a href="${libraryUrl}" class="btn">Open Digital Library ↗</a>
          </div>
        </div>
        <div class="footer">
          <strong>${safeSchoolName} Digital Library</strong><br />
          Nyagatare District, Eastern Province, Rwanda<br />
          Need help? Email <a href="mailto:${safeSupportEmail}" style="color:#007d69; font-weight:700; text-decoration:none;">${safeSupportEmail}</a><br />
          © ${new Date().getFullYear()} ${safeSchoolName}. Excellence in Education and Integrity.
        </div>
      </div>
    </body>
    </html>
  `
}

export async function handleLibraryEmailRequest(request) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const body = await readJsonBody(request)
    const type = body?.type || 'otp'
    const email = body?.email?.trim()?.toLowerCase()
    const name = body?.name?.trim() || 'Reader'
    const code = body?.code?.trim()
    const schoolName = process.env.BREVO_SCHOOL_NAME || 'Nyagatare Secondary School'
    const baseUrl = (process.env.PUBLIC_BASE_URL || 'https://nyagatare-secondary-school.vercel.app').replace(/\/$/, '')
    const logoUrl = `${baseUrl}/images/nss-logo.jpg`
    const supportEmail = process.env.NSS_SUPPORT_EMAIL || process.env.BREVO_FROM_EMAIL || 'nshekschool@yahoo.com'
    const developerName = process.env.NSS_DEVELOPER_NAME || 'Gilbert Tuyambaze'

    if (!email) {
      return jsonResponse({ error: 'Recipient email is required.' }, 400)
    }

    if (type === 'otp' && !code) {
      return jsonResponse({ error: 'Verification code is required for OTP emails.' }, 400)
    }

    const subject =
      type === 'welcome'
        ? `Welcome to ${schoolName} Digital Library 🎓`
        : `Your Verification Code: ${code} - ${schoolName} Library`

    const htmlContent =
      type === 'welcome'
        ? buildWelcomeEmail({ schoolName, name, logoUrl, libraryUrl: `${baseUrl}/library`, supportEmail, developerName })
        : buildOtpVerificationEmail({ schoolName, name, code })

    // Brevo credentials must stay server-side. Do not claim success when the
    // provider is missing or rejects a message: the reader needs a real code.
    const brevoApiKey = process.env.BREVO_API_KEY
    if (!brevoApiKey) {
      return jsonResponse({ error: 'Email delivery is not configured. Add BREVO_API_KEY to the server environment.' }, 503)
    }

    // Detect SMTP password being used instead of REST API key
    if (brevoApiKey.startsWith('xsmtpsib-')) {
      return jsonResponse({
        error: 'Invalid Brevo key type. BREVO_API_KEY must be a REST API key (starts with xkeysib-), not an SMTP password (xsmtpsib-). Generate a REST API key at app.brevo.com → SMTP & API → API Keys.',
      }, 503)
    }

    const fromEmail = process.env.BREVO_FROM_EMAIL || 'library@nyagataress.edu.rw'
    const fromName = process.env.BREVO_FROM_NAME || `${schoolName} Library`

    // 8-second timeout — prevents Vercel 504 when Brevo hangs
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)

    let brevoResponse
    try {
      brevoResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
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
      clearTimeout(timeout)
    }

    if (brevoResponse.ok) {
      const data = await brevoResponse.json()
      return jsonResponse({
        ok: true,
        provider: 'brevo',
        messageId: data.messageId || 'accepted',
      })
    }

    const errData = await brevoResponse.json().catch(() => null)
    const brevoCode = errData?.code || ''
    const brevoMsg = errData?.message || ''
    console.warn('Brevo API rejected library email:', brevoCode, brevoMsg)

    if (brevoCode === 'unauthorized' || brevoMsg.toLowerCase().includes('not enabled')) {
      return jsonResponse({ error: 'Brevo API key is disabled or invalid. Generate a new xkeysib- key at app.brevo.com → SMTP & API → API Keys.' }, 502)
    }
    if (brevoMsg.toLowerCase().includes('sender')) {
      return jsonResponse({ error: `Sender address (${fromEmail}) is not verified in Brevo. Add it at app.brevo.com → Senders.` }, 502)
    }
    return jsonResponse({ error: brevoMsg || 'Brevo rejected the email. Check your API key and verified sender.' }, 502)
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error('Library email: Brevo API timed out after 8 seconds')
      return jsonResponse({ error: 'Email service timed out. This usually means the Brevo API key is invalid. Check BREVO_API_KEY in your environment.' }, 504)
    }
    console.error('Library email handler error:', error)
    return jsonResponse(
      { error: error instanceof Error ? error.message : 'Internal email processing error' },
      500
    )
  }
}
