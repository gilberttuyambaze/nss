import { handlePasswordResetRequest } from '../server/password-reset.js'

export default async function handler(request) {
  return handlePasswordResetRequest(request)
}

