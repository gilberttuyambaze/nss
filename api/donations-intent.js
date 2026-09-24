import { handleDonationIntentRequest } from '../server/donations-intent.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  const request = await nodeToWebRequest(req)
  const response = await handleDonationIntentRequest(request)
  await webToNodeResponse(response, res)
}
