/**
 * nodeToWebRequest(req, res)
 * ─────────────────────────────────────────────────────────────────────────────
 * Bridges Vercel's Node.js IncomingMessage/ServerResponse to the Web Fetch API
 * (Request / Response), which our server handlers expect.
 *
 * Usage in /api/*.js wrappers:
 *
 *   import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'
 *   import { handleFooRequest } from '../server/foo.js'
 *
 *   export default async function handler(req, res) {
 *     const request  = await nodeToWebRequest(req)
 *     const response = await handleFooRequest(request)
 *     await webToNodeResponse(response, res)
 *   }
 */

/**
 * Convert a Node.js IncomingMessage into a Web Fetch Request.
 * Reads the raw body from the stream and attaches it only for non-GET/HEAD.
 */
export async function nodeToWebRequest(req) {
  const protocol = req.headers['x-forwarded-proto'] || 'https'
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost'
  const url = new URL(req.url || '/', `${protocol}://${host}`)

  // Collect body chunks
  const chunks = []
  for await (const chunk of req) {
    chunks.push(Buffer.from(chunk))
  }
  const rawBody = Buffer.concat(chunks)

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD' && rawBody.length > 0

  return new Request(url.toString(), {
    method: req.method || 'GET',
    headers: new Headers(
      Object.fromEntries(
        Object.entries(req.headers).filter(([, v]) => v !== undefined && v !== null)
      )
    ),
    body: hasBody ? rawBody : undefined,
    // duplex is required in Node 18+ when body is a stream/buffer
    ...(hasBody ? { duplex: 'half' } : {}),
  })
}

/**
 * Write a Web Fetch Response into a Node.js ServerResponse.
 */
export async function webToNodeResponse(response, res) {
  res.statusCode = response.status
  response.headers.forEach((value, key) => {
    res.setHeader(key, value)
  })
  const buffer = Buffer.from(await response.arrayBuffer())
  res.end(buffer)
}

