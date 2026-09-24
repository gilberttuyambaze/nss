import { handleCommunityEmailRequest } from '../server/community-email.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  const request = await nodeToWebRequest(req)
  const response = await handleCommunityEmailRequest(request)
  await webToNodeResponse(response, res)
}
