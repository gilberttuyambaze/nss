import { handleAnalyticsGeoRequest } from '../server/analytics-geo.js'

export default async function handler(request) {
  return handleAnalyticsGeoRequest(request)
}
