import { handleAnalyticsGeoRequest } from '../server/analytics-geo.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  const request = await nodeToWebRequest(req)
  const response = await handleAnalyticsGeoRequest(request)
  await webToNodeResponse(response, res)
}
