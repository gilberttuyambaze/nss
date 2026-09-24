import { handleDonationVerifyRequest } from '../server/donations-verify.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  const request = await nodeToWebRequest(req)
  const response = await handleDonationVerifyRequest(request)
  await webToNodeResponse(response, res)
}
