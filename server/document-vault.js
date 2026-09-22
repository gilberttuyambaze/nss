import https from 'https';
import http from 'http';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath, URL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rebBooksData = JSON.parse(
  readFileSync(path.resolve(__dirname, '../src/data/rebBooks.json'), 'utf8')
);

function fetchWithInsecureParser(targetUrl, maxRedirects = 5) {
  return new Promise((resolve, reject) => {
    if (maxRedirects < 0) {
      return reject(new Error('Too many redirects'));
    }

    const parsed = new URL(targetUrl);
    const client = parsed.protocol === 'https:' ? https : http;

    const requestOptions = {
      protocol: parsed.protocol,
      hostname: parsed.hostname,
      port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path: parsed.pathname + parsed.search,
      method: 'GET',
      insecureHTTPParser: true,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        Accept: 'application/pdf,*/*',
        'Accept-Encoding': 'identity',
      },
    };

    const req = client.request(requestOptions, (response) => {
      // Handle redirects (301, 302, 303, 307, 308)
      if ([301, 302, 303, 307, 308].includes(response.statusCode) && response.headers.location) {
        const nextUrl = new URL(response.headers.location, targetUrl).toString();
        response.resume();
        return resolve(fetchWithInsecureParser(nextUrl, maxRedirects - 1));
      }

      if (response.statusCode >= 400) {
        response.resume();
        return reject(new Error(`Upstream returned HTTP ${response.statusCode}`));
      }

      resolve(response);
    });

    req.on('error', reject);
    req.end();
  });
}

export async function handleDocumentVaultStream(req, res) {
  try {
    const fullUrl = new URL(req.url || '/', 'http://localhost');
    const docId = fullUrl.searchParams.get('docId') || fullUrl.searchParams.get('id');
    const directUrl = fullUrl.searchParams.get('stream');
    const isDownload = fullUrl.searchParams.get('download') === '1';

    let targetFileUrl = '';
    let documentTitle = 'NSS-Curriculum-Document';

    // 1. Decode direct stream parameter if passed (from real Firebase document)
    if (directUrl) {
      try {
        const decoded = Buffer.from(directUrl, 'base64').toString('utf-8');
        if (decoded.startsWith('http')) {
          targetFileUrl = decoded;
        }
      } catch {
        if (directUrl.startsWith('http')) {
          targetFileUrl = directUrl;
        }
      }
    }

    // 2. Locate resource by ID in catalog if direct stream URL not passed
    if (!targetFileUrl && docId) {
      const book = (rebBooksData || []).find(
        (b) => String(b.id) === String(docId) || String(b.reb_id) === String(docId)
      );
      if (book) {
        targetFileUrl = book.file_url || book.downloadUrl || '';
        documentTitle = (book.title || 'Curriculum-Resource').replace(/[^a-zA-Z0-9_-]/g, '_');
      }
    }

    if (!targetFileUrl || !targetFileUrl.startsWith('http')) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        error: 'Document not available',
        message: 'This NSS curriculum document could not be resolved from the archive.',
        docId: docId || null,
      }));
      return;
    }

    let upstreamStream;
    try {
      upstreamStream = await fetchWithInsecureParser(targetFileUrl);
    } catch (error) {
      console.error('Document vault upstream fetch failed:', error);
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        error: 'Upstream PDF unavailable',
        message: 'The source PDF is currently unavailable or blocked by the remote host. Please try again later.',
        docId: docId || null,
        url: targetFileUrl,
      }));
      return;
    }

    const dispositionType = isDownload ? 'attachment' : 'inline';
    const cleanFilename = `${documentTitle}.pdf`;

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${dispositionType}; filename="${cleanFilename}"`);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');

    if (upstreamStream.headers['content-length']) {
      res.setHeader('Content-Length', upstreamStream.headers['content-length']);
    }

    upstreamStream.pipe(res);
  } catch (error) {
    console.error('Document vault streaming error:', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Failed to stream document from NSS curriculum archive' }));
    }
  }
}

export async function handleDocumentVaultRequest(request) {
  try {
    const url = new URL(request.url, 'http://localhost');
    const docId = url.searchParams.get('docId') || url.searchParams.get('id');
    const directUrl = url.searchParams.get('stream');
    const isDownload = url.searchParams.get('download') === '1';

    let targetFileUrl = '';
    let documentTitle = 'NSS-Curriculum-Document';

    if (directUrl) {
      try {
        const decoded = Buffer.from(directUrl, 'base64').toString('utf-8');
        if (decoded.startsWith('http')) targetFileUrl = decoded;
      } catch {
        if (directUrl.startsWith('http')) targetFileUrl = directUrl;
      }
    }

    if (!targetFileUrl && docId) {
      const book = (rebBooksData || []).find(
        (b) => String(b.id) === String(docId) || String(b.reb_id) === String(docId)
      );
      if (book) {
        targetFileUrl = book.file_url || book.downloadUrl || '';
        documentTitle = (book.title || 'Curriculum-Resource').replace(/[^a-zA-Z0-9_-]/g, '_');
      }
    }

    if (!targetFileUrl || !targetFileUrl.startsWith('http')) {
      return new Response(JSON.stringify({
        error: 'Document not available',
        message: 'This NSS curriculum document could not be resolved from the archive.',
        docId: docId || null,
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let upstreamStream;
    try {
      upstreamStream = await fetchWithInsecureParser(targetFileUrl);
    } catch (error) {
      console.error('Document vault upstream fetch failed:', error);
      return new Response(JSON.stringify({
        error: 'Upstream PDF unavailable',
        message: 'The source PDF is currently unavailable or blocked by the remote host. Please try again later.',
        docId: docId || null,
        url: targetFileUrl,
      }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const chunks = [];
    for await (const chunk of upstreamStream) {
      chunks.push(chunk);
    }
    const pdfBuffer = Buffer.concat(chunks);

    const dispositionType = isDownload ? 'attachment' : 'inline';
    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${dispositionType}; filename="${documentTitle}.pdf"`,
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('Document vault request error:', error);
    return new Response(JSON.stringify({
      error: 'Document streaming failed',
      message: 'The PDF could not be streamed from the NSS curriculum archive. Please try again later.',
      detail: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
