export const config = {
  runtime: 'edge',
}

export default async function handler(request) {
  const url = new URL(request.url)
  const directUrl = url.searchParams.get('url') || url.searchParams.get('src') || url.searchParams.get('stream')
  const fileName = url.searchParams.get('filename') || 'document.pdf'
  const isDownload = url.searchParams.get('download') === '1'

  if (!directUrl) {
    return new Response(JSON.stringify({ error: 'Missing PDF URL' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  let targetUrl = directUrl

  try {
    const decoded = Buffer.from(directUrl, 'base64').toString('utf-8')
    if (decoded.startsWith('http')) {
      targetUrl = decoded
    }
  } catch {
    // Ignore decode errors and fall back to the original URL.
  }

  if (!/^https?:\/\//i.test(targetUrl)) {
    return new Response(JSON.stringify({ error: 'Invalid PDF URL' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const upstream = await fetch(targetUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; NSS/1.0; +https://nyagatare-secondary-school.vercel.app)',
      Accept: 'application/pdf,*/*',
    },
  })

  if (!upstream.ok) {
    return new Response(JSON.stringify({ error: 'Unable to fetch PDF' }), {
      status: upstream.status || 502,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const contentType = upstream.headers.get('content-type') || 'application/pdf'
  const headers = new Headers({
    'Content-Type': contentType,
    'Cache-Control': 'public, max-age=86400',
    'Access-Control-Allow-Origin': '*',
  })

  headers.set(
    'Content-Disposition',
    `${isDownload ? 'attachment' : 'inline'}; filename="${fileName}"`
  )

  return new Response(upstream.body, {
    status: 200,
    headers,
  })
}

