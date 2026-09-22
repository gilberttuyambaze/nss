function response(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'private, max-age=3600',
    },
  })
}

/**
 * Returns only an ISO country code supplied by the hosting provider.
 * It never returns, stores, or logs an IP address or precise location.
 */
export async function handleAnalyticsGeoRequest(request) {
  if (request.method !== 'GET') return response({ error: 'Method not allowed' }, 405)
  const raw = request.headers.get('cf-ipcountry') || request.headers.get('x-vercel-ip-country') || ''
  const country = /^[A-Za-z]{2}$/.test(raw) ? raw.toUpperCase() : undefined
  return response({ country })
}
