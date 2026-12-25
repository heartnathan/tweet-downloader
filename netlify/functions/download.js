// Download proxy: fallback for when the browser cannot fetch media from twimg directly.
// Only X/Twitter media hosts are allowed, so this cannot be used as an open proxy.
// Netlify buffered functions cap responses at about 6 MB (4.5 MB before base64), so
// large videos are served by a redirect to the source instead.

const JSON_CORS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
};

const ALLOWED_HOSTS = ['video.twimg.com', 'pbs.twimg.com', 'abs.twimg.com'];
const MAX_INLINE_BYTES = 4 * 1024 * 1024;

function json(statusCode, body) {
  return { statusCode, headers: JSON_CORS, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  const raw = event.queryStringParameters?.url;
  if (!raw) return json(400, { error: 'URL parameter is required' });

  let url;
  try {
    url = new URL(raw);
  } catch {
    return json(400, { error: 'Invalid URL' });
  }
  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.includes(url.hostname)) {
    return json(400, { error: 'Only X/Twitter media URLs are allowed' });
  }

  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; XGrab/1.0)' },
      redirect: 'follow',
    });

    if (!response.ok) {
      return json(response.status, { error: `Failed to fetch media: ${response.status}` });
    }

    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    const declared = Number(response.headers.get('content-length') || 0);
    if (declared > MAX_INLINE_BYTES) {
      response.body?.cancel();
      return { statusCode: 302, headers: { Location: url.toString(), 'Access-Control-Allow-Origin': '*' }, body: '' };
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > MAX_INLINE_BYTES) {
      return { statusCode: 302, headers: { Location: url.toString(), 'Access-Control-Allow-Origin': '*' }, body: '' };
    }

    const ext = (url.pathname.match(/\.([a-z0-9]{2,4})$/i) || [])[1]
      || (contentType.includes('image') ? 'jpg' : contentType.includes('video') ? 'mp4' : 'bin');

    return {
      statusCode: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(buffer.byteLength),
        'Content-Disposition': `attachment; filename="media.${ext}"`,
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=3600',
      },
      body: buffer.toString('base64'),
      isBase64Encoded: true,
    };
  } catch (error) {
    return json(502, { error: 'Download failed', details: error.message });
  }
};
