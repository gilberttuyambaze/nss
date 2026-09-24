import { handleDonationWebhookRequest } from '../server/donations-webhook.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  const request = await nodeToWebRequest(req)
  const response = await handleDonationWebhookRequest(request)
  await webToNodeResponse(response, res)
}
