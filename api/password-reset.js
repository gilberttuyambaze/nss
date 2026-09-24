import { handlePasswordResetRequest } from '../server/password-reset.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  const request = await nodeToWebRequest(req)
  const response = await handlePasswordResetRequest(request)
  await webToNodeResponse(response, res)
}
