import { handleDocumentVaultRequest, handleDocumentVaultStream } from '../server/document-vault.js';

export const config = {
  api: {
    bodyParser: false,
    responseLimit: false,
  },
};

export default async function handler(req, res) {
  if (res && typeof res.setHeader === 'function') {
    return handleDocumentVaultStream(req, res);
  }
  return handleDocumentVaultRequest(req);
}

