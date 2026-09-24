/**
 * NSS Community Email Server — /server/community-email.js
 * =========================================================
 * Handles community email types via Brevo:
 *   - 'password_reset'   : Library password-reset link (Brevo, not Firebase)
 *   - 'feedback_thanks'  : Thank-you to someone who submitted feedback
 *   - 'testimonial_thanks': Thank-you to someone who shared a testimonial
 *   - 'newsletter_welcome': NSS orientation email for a new subscriber
 *   - 'comment_thanks'    : Thank-you to someone who posted a comment
 *
 * All emails use the school's NSS brand colours and professional templates.
 * BREVO_API_KEY stays server-side — never exposed to the client.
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

// ─────────────────────────────────────────────────────────────────────────────
// Shared CSS tokens for all templates
// ─────────────────────────────────────────────────────────────────────────────
const BASE_CSS = `
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
         background: #f1f5f9; color: #0f172a; margin: 0; padding: 20px 0; }
  .wrap { max-width: 560px; margin: 0 auto; background: #ffffff;
          border: 1px solid #e2e8f0; border-radius: 20px; overflow: hidden;
          box-shadow: 0 8px 32px -8px rgba(15,23,42,0.10); }
  .header { padding: 36px 32px 28px; text-align: center; color: #ffffff; }
  .logo-wrap { width: 68px; height: 68px; margin: 0 auto 14px; padding: 5px; background: #ffffff; border-radius: 18px; }
  .logo { display: block; width: 58px; height: 58px; object-fit: contain; border-radius: 14px; }
  .badge { display: inline-block; font-weight: 800; font-size: 10px;
           text-transform: uppercase; letter-spacing: 0.14em; padding: 4px 14px;
           border-radius: 9999px; margin-bottom: 14px; }
  .title { margin: 0; font-size: 22px; font-weight: 900; letter-spacing: -0.02em; }
  .subtitle { margin: 6px 0 0; font-size: 13px; opacity: 0.75; }
  .body { padding: 32px 32px 28px; }
  .greeting { font-size: 17px; font-weight: 700; color: #0f172a; margin: 0 0 14px; }
  .para { font-size: 14px; line-height: 1.75; color: #475569; margin: 0 0 18px; }
  .highlight-box { border-radius: 14px; padding: 18px 20px; margin: 24px 0; }
  .highlight-label { font-size: 10px; font-weight: 800; text-transform: uppercase;
                     letter-spacing: 0.1em; margin: 0 0 4px; }
  .highlight-text { font-size: 14px; line-height: 1.65; margin: 0; }
  .btn-wrap { text-align: center; margin: 28px 0 8px; }
  .btn { display: inline-block; font-weight: 800; font-size: 14px;
         text-decoration: none; padding: 13px 30px;
         border-radius: 9999px; letter-spacing: -0.01em; }
  .divider { border: none; border-top: 1px solid #f1f5f9; margin: 24px 0; }
  .footer { background: #f8fafc; border-top: 1px solid #e2e8f0;
            padding: 20px 32px; font-size: 12px; color: #64748b; text-align: center;
            line-height: 1.7; }
  .footer a { color: #009d83; text-decoration: none; font-weight: 700; }
`

function logoMarkup(schoolName) {
  const baseUrl = (process.env.PUBLIC_BASE_URL || 'https://nyagatare-secondary-school.vercel.app').replace(/\/$/, '')
  return `<div class="logo-wrap"><img class="logo" src="${esc(baseUrl)}/images/nss-logo.jpg" alt="${esc(schoolName)} logo" /></div>`
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Password Reset — clean teal + dark template
// ─────────────────────────────────────────────────────────────────────────────
function buildPasswordResetEmail({ schoolName, name, resetLink }) {
  const safeName = esc(name || 'Reader')
  const safeSchool = esc(schoolName)
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Reset your NSS Library password</title>
  <style>
    ${BASE_CSS}
    .header { background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); }
    .badge { background: #009d83; color: #ffffff; }
    .highlight-box { background: #f0fdfa; border: 1px solid #99f6e4; border-left: 4px solid #009d83; }
    .highlight-label { color: #0f766e; }
    .highlight-text { color: #134e4a; }
    .btn { background: #009d83; color: #ffffff !important;
           box-shadow: 0 4px 14px rgba(0,157,131,0.35); }
    .expire-note { font-size: 12px; color: #94a3b8; text-align: center; margin: 0; }
  </style></head>
  <body><div class="wrap">
    <div class="header">
      ${logoMarkup(schoolName)}
      <div class="badge">NSS Digital Library</div>
      <h1 class="title">Password Reset</h1>
      <p class="subtitle">${safeSchool} • Secure Account Recovery</p>
    </div>
    <div class="body">
      <p class="greeting">Hello, ${safeName} 👋</p>
      <p class="para">
        We received a request to reset the password for your <strong>${safeSchool} Digital Library</strong> account.
        Click the button below to choose a new password. This link is valid for <strong>1 hour</strong>.
      </p>
      <div class="btn-wrap">
        <a href="${resetLink}" class="btn">Reset My Password →</a>
      </div>
      <p class="expire-note">Link expires in 1 hour. Ignore this email if you did not request a password reset.</p>
      <hr class="divider" />
      <div class="highlight-box">
        <p class="highlight-label">🔒 Security Reminder</p>
        <p class="highlight-text">
          We will never ask for your password by email or phone. If you did not request this reset, please
          ensure your email account is secure and contact the library administrator.
        </p>
      </div>
    </div>
    <div class="footer">
      <strong>${safeSchool} Digital Library</strong><br />
      Nyagatare District, Eastern Province, Rwanda<br />
      © ${new Date().getFullYear()} ${safeSchool}. All rights reserved.
    </div>
  </div></body></html>`
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Feedback Thank-You — warm amber + slate template
// ─────────────────────────────────────────────────────────────────────────────
function buildFeedbackThanksEmail({ schoolName, name, category }) {
  const safeName = esc(name || 'Friend')
  const safeSchool = esc(schoolName)
  const safeCategory = esc(category || 'General')
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Thank you for your feedback — ${safeSchool}</title>
  <style>
    ${BASE_CSS}
    .header { background: linear-gradient(135deg, #18114a 0%, #2d1b69 100%); }
    .badge { background: #FBB000; color: #1a1a1a; }
    .star-row { font-size: 22px; text-align: center; margin: 0 0 18px; letter-spacing: 2px; }
    .highlight-box { background: #fffbeb; border: 1px solid #fde68a; border-left: 4px solid #FBB000; }
    .highlight-label { color: #92400e; }
    .highlight-text { color: #78350f; }
    .btn { background: #18114a; color: #ffffff !important;
           box-shadow: 0 4px 14px rgba(24,17,74,0.30); }
    .quote-mark { font-size: 48px; line-height: 1; color: #FBB000; font-family: Georgia, serif;
                  display: block; margin: 0 0 -10px; }
  </style></head>
  <body><div class="wrap">
    <div class="header">
      ${logoMarkup(schoolName)}
      <div class="badge">Community Voices</div>
      <h1 class="title">Thank You, ${safeName}!</h1>
      <p class="subtitle">${safeSchool} • Feedback Received</p>
    </div>
    <div class="body">
      <div class="star-row">⭐ ⭐ ⭐ ⭐ ⭐</div>
      <p class="greeting">Your voice matters to us.</p>
      <p class="para">
        We received your feedback under <strong>"${safeCategory}"</strong> — and we genuinely mean it when we say:
        <em>thank you.</em> At <strong>${safeSchool}</strong>, every comment, suggestion, and observation you share
        helps us grow into a better school for every student, parent, and teacher we serve.
      </p>
      <div class="highlight-box">
        <p class="highlight-label">💛 What happens next?</p>
        <p class="highlight-text">
          Your feedback has been received by our team and will be reviewed carefully.
          If your feedback requires a public response, we may feature a reply on our website's Feedback page
          — your identity will remain private unless you chose to share it.
          We appreciate your trust in Nyagatare Secondary School.
        </p>
      </div>
      <p class="para">
        You are part of a community that cares, and that is what makes NSS special.
        We look forward to continuing to earn your trust, session by session, year by year.
      </p>
      <p class="para" style="font-style: italic; color: #334155;">
        <span class="quote-mark">"</span>
        Excellence is not an act but a habit. Your feedback is one step towards collective excellence.
      </p>
      <div class="btn-wrap">
        <a href="${process.env.PUBLIC_BASE_URL || 'https://nyagatare-secondary-school.vercel.app'}/feedback" class="btn">
          View Public Feedback →
        </a>
      </div>
    </div>
    <div class="footer">
      <strong>${safeSchool}</strong><br />
      Nyagatare District, Eastern Province, Rwanda<br />
      This email was sent because you submitted feedback on the NSS website.<br />
      © ${new Date().getFullYear()} ${safeSchool}. Excellence in Education and Integrity.
    </div>
  </div></body></html>`
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Testimonial Thank-You — emerald + white premium template
// ─────────────────────────────────────────────────────────────────────────────
function buildTestimonialThanksEmail({ schoolName, name, role }) {
  const safeName = esc(name || 'Friend')
  const safeSchool = esc(schoolName)
  const roleDisplay = {
    student: 'Current Student',
    alumni: 'NSS Alumnus / Alumna',
    parent: 'Parent of an NSS Student',
    teacher: 'NSS Teacher',
    visitor: 'Visitor',
    other: 'NSS Community Member',
  }[role] || esc(role) || 'NSS Community Member'

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Your story has been received — ${safeSchool}</title>
  <style>
    ${BASE_CSS}
    .header { background: linear-gradient(135deg, #059669 0%, #047857 100%); }
    .badge { background: rgba(255,255,255,0.2); color: #ffffff; border: 1px solid rgba(255,255,255,0.35); }
    .role-pill { display: inline-block; background: rgba(255,255,255,0.15); color: #ffffff;
                 font-size: 11px; font-weight: 700; padding: 3px 12px; border-radius: 9999px;
                 margin-top: 8px; letter-spacing: 0.04em; }
    .icon-row { font-size: 28px; text-align: center; margin: 0 0 16px; }
    .highlight-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 4px solid #059669; }
    .highlight-label { color: #15803d; }
    .highlight-text { color: #166534; }
    .btn { background: linear-gradient(135deg, #059669, #047857); color: #ffffff !important;
           box-shadow: 0 4px 16px rgba(5,150,105,0.35); }
    .signature { font-size: 13px; color: #64748b; margin-top: 24px; padding-top: 16px;
                 border-top: 1px dashed #e2e8f0; }
    .signature strong { color: #0f172a; }
  </style></head>
  <body><div class="wrap">
    <div class="header">
      ${logoMarkup(schoolName)}
      <div class="badge">NSS Testimonial Received</div>
      <h1 class="title">Thank You, ${safeName}!</h1>
      <div class="role-pill">${roleDisplay}</div>
      <p class="subtitle" style="margin-top: 10px;">${safeSchool} • Shaping Future Leaders</p>
    </div>
    <div class="body">
      <div class="icon-row">🎓 ✨ 🌍</div>
      <p class="greeting">Your story is invaluable to us.</p>
      <p class="para">
        Thank you for taking the time to share your experience with <strong>${safeSchool}</strong>.
        Every testimonial we receive is a reminder of why we pour so much passion and dedication
        into education, and yours has genuinely moved us.
      </p>
      <p class="para">
        At NSS, we believe that every student's journey — each challenge overcome, each discovery made,
        each connection forged — is a thread in the fabric of our school's story. You have added
        a beautiful thread to that story today.
      </p>
      <div class="highlight-box">
        <p class="highlight-label">📋 What happens next?</p>
        <p class="highlight-text">
          Your testimonial will be reviewed by our content team before being published on the NSS website.
          We may make minor formatting adjustments, but your words will remain authentically yours.
          Once approved, your story will inspire future students and families considering NSS.
        </p>
      </div>
      <p class="para">
        If you shared your email address, it will <strong>never be displayed publicly</strong> — it is used
        only for communication purposes. We respect your privacy completely.
      </p>
      <div class="btn-wrap">
        <a href="${process.env.PUBLIC_BASE_URL || 'https://nyagatare-secondary-school.vercel.app'}/testimonials" class="btn">
          See Published Testimonials →
        </a>
      </div>
      <div class="signature">
        With warmth and gratitude,<br />
        <strong>The Nyagatare Secondary School Team</strong><br />
        <em>Nyagatare District, Eastern Province, Rwanda</em>
      </div>
    </div>
    <div class="footer">
      <strong>${safeSchool}</strong><br />
      Nyagatare District, Eastern Province, Rwanda<br />
      This email was sent because you submitted a testimonial on the NSS website.<br />
      © ${new Date().getFullYear()} ${safeSchool}. Excellence in Education and Integrity.
    </div>
  </div></body></html>`
}

function buildNewsletterWelcomeEmail({ schoolName, name, baseUrl }) {
  const safeName = esc(name || 'NSS Community Member')
  const safeSchool = esc(schoolName)
  const safeBaseUrl = esc(baseUrl)
  const supportEmail = esc(process.env.NSS_SUPPORT_EMAIL || 'nshekschool@yahoo.com')
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Welcome to the NSS community - ${safeSchool}</title>
  <style>
    ${BASE_CSS}
    .header { background: linear-gradient(135deg, #0f172a 0%, #007d69 100%); }
    .badge { background: #a3e635; color: #0f172a; }
    .logo-wrap { width: 72px; height: 72px; margin: 0 auto 16px; padding: 6px; background: #ffffff; border-radius: 20px; }
    .logo { display: block; width: 60px; height: 60px; object-fit: contain; border-radius: 14px; }
    .highlight-box { background: #effaf7; border: 1px solid #bce9dd; border-left: 4px solid #009d83; }
    .highlight-label { color: #007d69; }
    .highlight-text { color: #285a52; }
    .btn { background: #009d83; color: #ffffff !important; box-shadow: 0 4px 14px rgba(0,157,131,0.3); }
    .guide { margin: 20px 0; padding: 0; list-style: none; }
    .guide li { padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #334155; font-size: 14px; line-height: 1.55; }
    .guide li:last-child { border-bottom: 0; }
    .signature { font-size: 13px; color: #64748b; margin-top: 24px; padding-top: 16px; border-top: 1px dashed #e2e8f0; }
  </style></head><body><div class="wrap">
    <div class="header">
      <div class="logo-wrap"><img class="logo" src="${safeBaseUrl}/images/nss-logo.jpg" alt="${safeSchool} logo" /></div>
      <div class="badge">NSS Official Updates</div>
      <h1 class="title">Welcome to our community</h1>
      <p class="subtitle">${safeSchool} - Learn, connect, and grow</p>
    </div>
    <div class="body">
      <p class="greeting">Hello, ${safeName}!</p>
      <p class="para">Thank you for subscribing to the official updates from <strong>${safeSchool}</strong>. We are delighted to welcome you into the NSS ecosystem, where families, learners, educators, and friends of the school stay connected to the work we do together.</p>
      <div class="highlight-box"><p class="highlight-label">You are now connected</p><p class="highlight-text">You will receive selected updates about admissions deadlines, term examination dates, science fairs, school events, and opportunities for our learning community.</p></div>
      <p class="para"><strong>Your quick guide to NSS online:</strong></p>
      <ul class="guide">
        <li><strong>School home:</strong> Explore announcements, campus life, events, testimonials, and school news.</li>
        <li><strong>Digital Library:</strong> Read verified REB textbooks and curriculum resources at <a href="${safeBaseUrl}/library">the NSS Digital Library</a>.</li>
        <li><strong>Admissions:</strong> Start or track an application through the online admissions area.</li>
        <li><strong>Events:</strong> Follow academic milestones, science fairs, term dates, and community gatherings.</li>
        <li><strong>Feedback:</strong> Share ideas and experiences that help Nyagatare Secondary School improve.</li>
      </ul>
      <div class="btn-wrap"><a href="${safeBaseUrl}" class="btn">Visit the NSS Website -&gt;</a></div>
      <div class="signature">With warm regards,<br /><strong>The Nyagatare Secondary School Team</strong><br /><em>Nyagatare District, Eastern Province, Rwanda</em></div>
    </div>
    <div class="footer"><strong>${safeSchool}</strong><br />Nyagatare District, Eastern Province, Rwanda<br />Questions? Contact <a href="mailto:${supportEmail}">${supportEmail}</a><br />You received this email because you subscribed to NSS Official Updates.<br />&copy; ${new Date().getFullYear()} ${safeSchool}. Excellence in Education and Integrity.</div>
  </div></body></html>`
}

function buildCommentThanksEmail({ schoolName, name, contentType, baseUrl }) {
  const safeName = esc(name || 'Friend')
  const safeSchool = esc(schoolName)
  const safeBaseUrl = esc(baseUrl)
  const subject = contentType === 'testimonial' ? 'testimonial' : 'feedback'
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Thank you for your comment - ${safeSchool}</title><style>${BASE_CSS}.header{background:linear-gradient(135deg,#0f172a,#007d69)}.badge{background:#a3e635;color:#0f172a}.highlight-box{background:#effaf7;border:1px solid #bce9dd;border-left:4px solid #009d83}.highlight-label{color:#007d69}.highlight-text{color:#285a52}.btn{background:#009d83;color:#fff!important}</style></head><body><div class="wrap"><div class="header">${logoMarkup(schoolName)}<div class="badge">NSS Community</div><h1 class="title">Thank you for joining the conversation</h1><p class="subtitle">${safeSchool} • Community voices matter</p></div><div class="body"><p class="greeting">Hello, ${safeName}!</p><p class="para">Thank you for sharing your comment on a published ${subject} from <strong>${safeSchool}</strong>. Your perspective helps our students, families, educators, and wider community stay connected.</p><div class="highlight-box"><p class="highlight-label">Your comment is live</p><p class="highlight-text">Your comment was published immediately and is now part of the respectful conversation on the NSS website.</p></div><div class="btn-wrap"><a href="${safeBaseUrl}" class="btn">Visit the NSS Website →</a></div><p class="para">We appreciate your time, your kindness, and your contribution to the NSS community.</p></div><div class="footer"><strong>${safeSchool}</strong><br />Nyagatare District, Eastern Province, Rwanda<br />This email was sent because you posted a comment on the NSS website.<br />© ${new Date().getFullYear()} ${safeSchool}. Excellence in Education and Integrity.</div></div></body></html>`
}

// ─────────────────────────────────────────────────────────────────────────────
// Main handler
// ─────────────────────────────────────────────────────────────────────────────
export async function handleCommunityEmailRequest(request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' },
    })
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const body = await request.json()
    const type = body?.type // 'password_reset' | 'feedback_thanks' | 'testimonial_thanks' | 'newsletter_welcome' | 'comment_thanks'
    const email = body?.email?.trim()?.toLowerCase()
    const name = body?.name?.trim() || 'Friend'
    const schoolName = process.env.BREVO_SCHOOL_NAME || 'Nyagatare Secondary School'
    const baseUrl = (process.env.PUBLIC_BASE_URL || 'https://nyagatare-secondary-school.vercel.app').replace(/\/$/, '')

    if (!email) return jsonResponse({ error: 'Recipient email is required.' }, 400)

    const VALID_TYPES = ['password_reset', 'feedback_thanks', 'testimonial_thanks', 'newsletter_welcome', 'comment_thanks']
    if (!VALID_TYPES.includes(type)) {
      return jsonResponse({ error: `Invalid email type. Must be one of: ${VALID_TYPES.join(', ')}.` }, 400)
    }

    let subject = ''
    let htmlContent = ''

    if (type === 'password_reset') {
      const resetLink = body?.resetLink?.trim()
      if (!resetLink) return jsonResponse({ error: 'resetLink is required for password_reset emails.' }, 400)
      subject = `Reset your ${schoolName} Library password`
      htmlContent = buildPasswordResetEmail({ schoolName, name, resetLink })
    }

    if (type === 'feedback_thanks') {
      const category = body?.category?.trim() || 'General'
      subject = `Thank you for your feedback — ${schoolName} 💛`
      htmlContent = buildFeedbackThanksEmail({ schoolName, name, category })
    }

    if (type === 'testimonial_thanks') {
      const role = body?.role?.trim() || 'other'
      subject = `Thank you for sharing your story — ${schoolName} 🎓`
      htmlContent = buildTestimonialThanksEmail({ schoolName, name, role })
    }

    if (type === 'newsletter_welcome') {
      subject = `Welcome to the ${schoolName} community`
      htmlContent = buildNewsletterWelcomeEmail({ schoolName, name, baseUrl })
    }

    if (type === 'comment_thanks') {
      const contentType = body?.contentType === 'testimonial' ? 'testimonial' : 'feedback'
      subject = `Thank you for your comment - ${schoolName}`
      htmlContent = buildCommentThanksEmail({ schoolName, name, contentType, baseUrl })
    }

    const brevoApiKey = process.env.BREVO_API_KEY
    if (!brevoApiKey) {
      return jsonResponse({ error: 'Email delivery is not configured. BREVO_API_KEY is missing from the server environment.' }, 503)
    }

    if (brevoApiKey.startsWith('xsmtpsib-')) {
      return jsonResponse({ error: 'Invalid Brevo key type. BREVO_API_KEY must start with xkeysib- (REST API key), not xsmtpsib- (SMTP password). Generate a REST API key at app.brevo.com → SMTP & API → API Keys.' }, 503)
    }

    // Warn if the key looks like the VITE_ (browser-side) key — it has the same value
    // but should only be server-side. This is pre-existing in the project.

    const fromEmail = process.env.BREVO_FROM_EMAIL || 'nshekschool@yahoo.com'
    const fromName = process.env.BREVO_FROM_NAME || `${schoolName}`

    // 8-second timeout — prevents Vercel 504 when Brevo hangs on bad keys
    const controller = new AbortController()
    const abortTimer = setTimeout(() => controller.abort(), 8000)

    let brevoRes
    try {
      brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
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
      clearTimeout(abortTimer)
    }

    if (brevoRes.ok) {
      const data = await brevoRes.json()
      return jsonResponse({ ok: true, provider: 'brevo', messageId: data.messageId || 'accepted' })
    }

    const errData = await brevoRes.json().catch(() => null)
    const brevoCode = errData?.code || ''
    const brevoMsg = errData?.message || ''
    console.warn('[community-email] Brevo rejected:', type, brevoCode, brevoMsg)

    // Provide clear, actionable error messages for the most common Brevo failures
    if (brevoCode === 'unauthorized' || brevoMsg.toLowerCase().includes('not enabled')) {
      return jsonResponse({
        error: 'Brevo API key is disabled or invalid. Generate a new key at app.brevo.com → SMTP & API → API Keys, then update BREVO_API_KEY in your Vercel environment variables.',
      }, 502)
    }
    if (brevoCode === 'unauthorized' || brevoMsg.toLowerCase().includes('sender')) {
      return jsonResponse({
        error: `Brevo sender address (${fromEmail}) is not verified. Go to app.brevo.com → Senders, Domains & Dedicated IPs → Senders and verify this address.`,
      }, 502)
    }
    if (brevoMsg.toLowerCase().includes('quota') || brevoMsg.toLowerCase().includes('limit')) {
      return jsonResponse({
        error: 'Brevo daily email quota exceeded. Check your plan limits at app.brevo.com.',
      }, 429)
    }

    return jsonResponse({ error: brevoMsg || 'Brevo rejected the email. Check your Brevo dashboard for details.' }, 502)
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      console.error('[community-email] Brevo API timed out after 8 seconds')
      return jsonResponse({ error: 'Email service timed out. Check BREVO_API_KEY — the key may be invalid or the wrong type.' }, 504)
    }
    console.error('[community-email] Handler error:', err)
    return jsonResponse({ error: err instanceof Error ? err.message : 'Internal error' }, 500)
  }
}
