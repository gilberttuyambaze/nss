import { handleAiHubRequest } from '../server/ai-hub.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  const request = await nodeToWebRequest(req)
  const response = await handleAiHubRequest(request)
  await webToNodeResponse(response, res)
}
