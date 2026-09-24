import { handleLibraryEmailRequest } from '../server/library-email.js'
import { nodeToWebRequest, webToNodeResponse } from './_bridge.js'

export default async function handler(req, res) {
  try {
    const request = await nodeToWebRequest(req)
    const response = await handleLibraryEmailRequest(request)
    await webToNodeResponse(response, res)
  } catch (error) {
    console.error('Library email API error:', error)
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' })
    }
  }
}
