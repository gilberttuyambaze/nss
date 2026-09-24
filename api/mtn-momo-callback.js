import { handleMtnCallbackRequest } from '../server/mtn-momo.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  const request = await nodeToWebRequest(req)
  const response = await handleMtnCallbackRequest(request)
  await webToNodeResponse(response, res)
}
