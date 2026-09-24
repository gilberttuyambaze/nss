function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  })
}

function buildInviteEmail({ schoolName, inviterName, role, signupUrl, expiresAt }) {
  const baseUrl = (process.env.PUBLIC_BASE_URL || 'https://nyagatare-secondary-school.vercel.app').replace(/\/$/, '')
  const supportEmail = process.env.NSS_SUPPORT_EMAIL || process.env.BREVO_FROM_EMAIL || 'nshekschool@yahoo.com'
  return `
    <div style="font-family:Arial,sans-serif;background:#020617;padding:32px;color:#e2e8f0;">
      <div style="max-width:640px;margin:0 auto;background:#0f172a;border:1px solid rgba(34,211,238,0.25);border-radius:20px;overflow:hidden;">
        <div style="padding:28px 32px 18px;text-align:center;border-bottom:1px solid rgba(148,163,184,0.2);">
          <img src="${baseUrl}/images/nss-logo.jpg" alt="${schoolName} logo" style="width:68px;height:68px;object-fit:contain;border-radius:16px;background:#fff;padding:5px;" />
        </div>
        <div style="padding:32px;">
        <p style="margin:0 0 12px;font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:#67e8f9;">${schoolName}</p>
        <h1 style="margin:0 0 16px;font-size:30px;line-height:1.2;color:#ffffff;">You have been invited to join the NSS system</h1>
        <p style="margin:0 0 12px;font-size:16px;line-height:1.7;">
          ${inviterName} invited you to create an account as <strong>${role}</strong>.
        </p>
        <p style="margin:0 0 24px;font-size:16px;line-height:1.7;">
          Use the secure button below to create your account and enter the platform directly.
        </p>
        <p style="margin:0 0 24px;">
          <a href="${signupUrl}" style="display:inline-block;background:#22d3ee;color:#020617;text-decoration:none;font-weight:700;padding:14px 24px;border-radius:999px;">Create Your Account</a>
        </p>
        <p style="margin:0 0 12px;font-size:14px;line-height:1.7;color:#cbd5e1;">
          If the button does not open, copy and paste this link into your browser:
        </p>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.7;word-break:break-all;color:#67e8f9;">${signupUrl}</p>
        <p style="margin:0;font-size:13px;line-height:1.6;color:#94a3b8;">
          This invitation expires on ${new Date(expiresAt).toLocaleString('en-US', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}.
        </p>
        </div>
        <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 32px;text-align:center;font-size:12px;line-height:1.7;color:#64748b;">
          <strong style="color:#0f172a;">${schoolName}</strong><br />Nyagatare District, Eastern Province, Rwanda<br />Questions? Contact <a href="mailto:${supportEmail}" style="color:#009d83;font-weight:700;">${supportEmail}</a><br />${new Date().getFullYear()} ${schoolName}. Excellence in Education and Integrity.
        </div>
      </div>
    </div>
  `
}

export async function handleInviteEmailRequest(request) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const brevoApiKey = process.env.BREVO_API_KEY || process.env.VITE_BREVO_API_KEY
    const schoolName = process.env.BREVO_SCHOOL_NAME || 'Nyagatare Secondary School'
    const fromEmail = process.env.BREVO_FROM_EMAIL || 'nshekschool@yahoo.com'
    const fromName = process.env.BREVO_FROM_NAME || `${schoolName} Portal`

    const body = await request.json()
    const email = body?.email?.trim()
    const role = body?.role?.trim()
    const inviterName = body?.inviterName?.trim()
    const signupUrl = body?.signupUrl?.trim()
    const expiresAt = body?.expiresAt?.trim()

    if (!email || !role || !inviterName || !signupUrl || !expiresAt) {
      return jsonResponse({ error: 'Email payload is incomplete.' }, 400)
    }

    const html = buildInviteEmail({
      schoolName,
      inviterName,
      role,
      signupUrl,
      expiresAt,
    })

    if (brevoApiKey) {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoApiKey,
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          sender: {
            name: fromName,
            email: fromEmail,
          },
          to: [{ email, name: role }],
          subject: `${schoolName}: your ${role} invitation`,
          htmlContent: html,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        return jsonResponse(
          {
            error: data?.message || data?.error || 'Brevo email request failed.',
            provider: 'brevo',
            details: data,
          },
          response.status
        )
      }

      return jsonResponse({
        ok: true,
        provider: 'brevo',
        id: data?.messageId || null,
      })
    }

    // Dev simulation
    console.log(`[Brevo Invite Email Simulated] To: ${email}, Role: ${role}, Link: ${signupUrl}`)
    return jsonResponse({
      ok: true,
      provider: 'brevo-simulated',
      simulated: true,
    })
  } catch (error) {
    return jsonResponse(
      {
        error: error instanceof Error ? error.message : 'Unknown email server error',
      },
      500
    )
  }
}
