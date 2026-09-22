import { handleLibraryEmailRequest } from '../server/library-email.js'

export default async function handler(request) {
  return handleLibraryEmailRequest(request)
}

