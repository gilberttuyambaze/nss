import { handlePdfStreamRequest } from '../server/pdf-stream.js'

export const config = {
  runtime: 'edge',
}

export default async function handler(request) {
  return handlePdfStreamRequest(request)
}

