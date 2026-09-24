import { handleInviteEmailRequest } from '../server/invite-email.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  const request = await nodeToWebRequest(req)
  const response = await handleInviteEmailRequest(request)
  await webToNodeResponse(response, res)
}
