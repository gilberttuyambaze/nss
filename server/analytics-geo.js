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
 * Works with both the Web Request API (Vercel edge) and Node IncomingMessage (Vite dev).
 */
export async function handleAnalyticsGeoRequest(request) {
  if (request.method !== 'GET') return response({ error: 'Method not allowed' }, 405)
  // Support both Web Request API (.get()) and plain Node headers object
  const getHeader = (name) =>
    typeof request.headers?.get === 'function'
      ? request.headers.get(name)
      : request.headers?.[name] ?? request.headers?.[name.toLowerCase()] ?? ''
  const raw = getHeader('cf-ipcountry') || getHeader('x-vercel-ip-country') || ''
  const country = /^[A-Za-z]{2}$/.test(raw) ? raw.toUpperCase() : undefined
  return response({ country })
}
