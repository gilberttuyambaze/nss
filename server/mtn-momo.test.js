import test from 'node:test'
import assert from 'node:assert/strict'
import { handleMtnInitiateRequest } from './mtn-momo.js'

test('MTN initiation rejects invalid Rwanda phone numbers before provider access', async () => {
  const response = await handleMtnInitiateRequest(new Request('https://example.com/api/mtn-momo', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ donationId: 'donation-test', payerPhone: '12345' }),
  }))
  assert.equal(response.status, 400)
  assert.match((await response.json()).error, /valid Rwanda MTN phone/i)
})

test('MTN initiation rejects non-POST requests', async () => {
  const response = await handleMtnInitiateRequest(new Request('https://example.com/api/mtn-momo'))
  assert.equal(response.status, 405)
})
