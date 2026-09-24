import { randomUUID } from 'node:crypto'
import { createFirestoreDocument, getFirestoreDocument, patchFirestoreDocument } from './firebase-rest.js'

const DEFAULT_BASE_URL = 'https://sandbox.momodeveloper.mtn.com'
const FINAL_STATUSES = new Set(['completed', 'failed', 'expired', 'cancelled'])

function response(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function env(name) {
  return process.env[name]?.trim() || ''
}

function normaliseRwandaPhone(value) {
  const digits = String(value || '').replace(/\D/g, '')
  return digits.startsWith('250') ? digits : `250${digits.slice(1)}`
}

function config() {
  const subscriptionKey = env('MTN_PRIMARY_KEY')
  const apiUser = env('MTN_API_USER')
  const apiKey = env('MTN_API_KEY') || env('MTN_SECONDARY_KEY')
  const baseUrl = (env('MTN_BASE_URL') || DEFAULT_BASE_URL).replace(/\/$/, '')
  const targetEnvironment = env('MTN_ENVIRONMENT') || 'sandbox'
  if (!subscriptionKey || !apiUser || !apiKey) {
    throw new Error('MTN Collections API is not configured. Set MTN_PRIMARY_KEY, MTN_API_USER, and MTN_API_KEY.')
  }
  return { subscriptionKey, apiUser, apiKey, baseUrl, targetEnvironment }
}

async function getAccessToken(settings) {
  const credentials = Buffer.from(`${settings.apiUser}:${settings.apiKey}`).toString('base64')
  const result = await fetch(`${settings.baseUrl}/collection/token/`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Ocp-Apim-Subscription-Key': settings.subscriptionKey,
      'X-Target-Environment': settings.targetEnvironment,
    },
    signal: AbortSignal.timeout(10000),
  })
  const data = await result.json().catch(() => ({}))
  if (!result.ok || !data.access_token) throw new Error(data?.message || 'MTN token request failed')
  return data.access_token
}

async function mtnRequest(settings, token, path, options = {}) {
  const result = await fetch(`${settings.baseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Ocp-Apim-Subscription-Key': settings.subscriptionKey,
      'X-Target-Environment': settings.targetEnvironment,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(15000),
  })
  const data = await result.json().catch(() => ({}))
  return { result, data }
}

function validateDonation(donation, donationId, payerPhone) {
  if (!donation) throw new Error('Donation record was not found')
  if (donation.currency !== 'RWF') throw new Error('MTN MoMo donations must use RWF')
  if (!Number.isInteger(donation.amount) || donation.amount < 1000) throw new Error('Donation amount is invalid')
  if (donation.payment_status !== 'pending') throw new Error('Donation is not available for payment')
  if (donation.payment_provider !== 'mtn_momo') throw new Error('Donation provider mismatch')
  if (payerPhone && normaliseRwandaPhone(donation.donor_phone) !== normaliseRwandaPhone(payerPhone)) throw new Error('MTN phone does not match the donation record')
  return { donationId, amount: donation.amount }
}

export async function initiateMtnDonation({ donationId, payerPhone }) {
  const donation = await getFirestoreDocument('donations', donationId)
  const validated = validateDonation(donation, donationId, payerPhone)
  const settings = config()
  const token = await getAccessToken(settings)
  const reference = `nss-${validated.donationId}-${randomUUID()}`
  const callbackUrl = env('MTN_CALLBACK_URL')

  const payload = {
    amount: String(validated.amount),
    currency: 'RWF',
    externalId: reference,
    payer: { partyIdType: 'MSISDN', partyId: payerPhone },
    payerMessage: 'NSS donation',
    payeeNote: 'Nyagatare Secondary School donation',
  }
  const { result, data } = await mtnRequest(settings, token, '/collection/v1_0/requesttopay', {
    method: 'POST',
    headers: callbackUrl ? { 'X-Callback-Url': callbackUrl } : {},
    body: JSON.stringify(payload),
  })
  if (!result.ok && result.status !== 202) throw new Error(data?.message || 'MTN payment request failed')

  await patchFirestoreDocument('donations', donationId, {
    payment_provider: 'mtn_momo',
    payment_reference: reference,
    provider_reference: reference,
    payment_status: 'pending',
    updated_at: new Date().toISOString(),
  })
  return { donationId, paymentReference: reference, status: 'pending' }
}

export async function checkMtnDonationStatus({ donationId, paymentReference }) {
  const donation = await getFirestoreDocument('donations', donationId)
  const validated = validateDonation(donation, donationId)
  if (donation.payment_reference !== paymentReference) throw new Error('Payment reference mismatch')
  const settings = config()
  const token = await getAccessToken(settings)
  const { result, data } = await mtnRequest(settings, token, `/collection/v1_0/requesttopay/${encodeURIComponent(paymentReference)}`)
  if (!result.ok) throw new Error(data?.message || 'MTN status request failed')
  if (data.amount !== undefined && Number(data.amount) !== validated.amount) throw new Error('MTN payment amount does not match the donation')
  if (data.currency !== undefined && data.currency !== 'RWF') throw new Error('MTN payment currency does not match RWF')
  const status = String(data.status || '').toUpperCase()
  const mapped = status === 'SUCCESSFUL' ? 'completed' : status === 'FAILED' ? 'failed' : status === 'EXPIRED' ? 'expired' : status === 'CANCELLED' ? 'cancelled' : 'pending'
  if (mapped !== donation.payment_status && (mapped === 'pending' || !FINAL_STATUSES.has(donation.payment_status))) {
    const updates = { payment_status: mapped, updated_at: new Date().toISOString(), ...(mapped === 'completed' ? { paid_at: new Date().toISOString(), provider_transaction_id: paymentReference } : {}) }
    await patchFirestoreDocument('donations', donationId, updates)
    await createFirestoreDocument('donation_audit', {
      donation_id: donationId,
      payment_id: paymentReference,
      old_status: donation.payment_status,
      new_status: mapped,
      provider: 'mtn_momo',
      payment_reference: paymentReference,
      reason: data.reason || '',
      created_at: updates.updated_at,
    })
  }
  return { donationId, amount: validated.amount, status: mapped, paymentReference }
}

export async function handleMtnInitiateRequest(request) {
  if (request.method !== 'POST') return response({ error: 'Method not allowed' }, 405)
  try {
    const body = await request.json()
    const donationId = String(body?.donationId || '')
    const payerPhone = String(body?.payerPhone || '').replace(/\D/g, '')
    if (!donationId || !/^250\d{9}$/.test(payerPhone)) return response({ error: 'A valid Rwanda MTN phone number is required.' }, 400)
    return response(await initiateMtnDonation({ donationId, payerPhone }), 202)
  } catch (error) {
    console.error('MTN initiation failed:', error instanceof Error ? error.message : 'unknown error')
    return response({ error: error instanceof Error ? error.message : 'MTN payment could not be started' }, 400)
  }
}

export async function handleMtnStatusRequest(request) {
  if (request.method !== 'POST') return response({ error: 'Method not allowed' }, 405)
  try {
    const body = await request.json()
    if (!body?.donationId || !body?.paymentReference) return response({ error: 'Donation and payment references are required.' }, 400)
    return response(await checkMtnDonationStatus({ donationId: String(body.donationId), paymentReference: String(body.paymentReference) }))
  } catch (error) {
    console.error('MTN status check failed:', error instanceof Error ? error.message : 'unknown error')
    return response({ error: 'MTN payment status could not be checked.' }, 400)
  }
}

export async function handleMtnCallbackRequest(request) {
  if (request.method !== 'POST') return response({ error: 'Method not allowed' }, 405)
  try {
    const body = await request.json()
    const reference = String(body?.externalId || body?.financialTransactionId || '')
    const donationId = String(body?.donationId || reference.match(/^nss-([^-]+)-/)?.[1] || '')
    if (!reference || !donationId) return response({ error: 'Callback reference is incomplete.' }, 400)
    const result = await checkMtnDonationStatus({ donationId, paymentReference: reference })
    return response({ received: true, status: result.status })
  } catch (error) {
    console.error('MTN callback failed:', error instanceof Error ? error.message : 'unknown error')
    return response({ error: 'Callback could not be processed.' }, 400)
  }
}
