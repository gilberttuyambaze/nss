import { handlePublicAiRequest } from '../server/public-ai.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  const request = await nodeToWebRequest(req)
  const response = await handlePublicAiRequest(request)
  await webToNodeResponse(response, res)
}
