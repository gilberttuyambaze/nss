import { handleCommunityEmailRequest } from '../server/community-email.js'

export default async function handler(request) {
  return handleCommunityEmailRequest(request)
}
