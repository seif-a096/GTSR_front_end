import type { VercelRequest, VercelResponse } from '@vercel/node';

export const config = {
  api: {
    bodyParser: false,
  },
};

function readRawBody(req: VercelRequest): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer | string) => {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const DEFAULT_INFERENCE_URL =
  'https://classicalcvsigndetection-production.up.railway.app/predict?include_trace=true&include_probabilities=true';

function resolveInferenceUrl(raw?: string): string {
  const base = raw?.trim();
  if (!base) {
    return DEFAULT_INFERENCE_URL;
  }
  const url = new URL(base);
  if (!url.pathname || url.pathname === '/') {
    url.pathname = '/predict';
  }
  if (!url.searchParams.has('include_trace')) {
    url.searchParams.set('include_trace', 'true');
  }
  if (!url.searchParams.has('include_probabilities')) {
    url.searchParams.set('include_probabilities', 'true');
  }
  return url.toString();
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  const inferenceUrl = resolveInferenceUrl(process.env.INFERENCE_API_URL);
  const inferenceKey = (
    process.env.INFERENCE_API_KEY || process.env.API_KEY
  )?.trim();

  if (!inferenceKey) {
    res.status(500).json({
      error:
        'Server configuration missing API_KEY (or INFERENCE_API_KEY).',
    });
    return;
  }

  const contentType = req.headers['content-type'];
  if (!contentType || !contentType.includes('multipart/form-data')) {
    res.status(400).json({
      error: 'Expected multipart/form-data payload.',
    });
    return;
  }

  try {
    const rawBody = await readRawBody(req);

    const upstream = await fetch(inferenceUrl, {
      method: 'POST',
      headers: {
        'content-type': contentType,
        'X-API-Key': inferenceKey,
      },
      body: new Uint8Array(rawBody),
    });

    const responseText = await upstream.text();
    const upstreamContentType =
      upstream.headers.get('content-type') ?? 'application/json';

    res.setHeader('Content-Type', upstreamContentType);
    res.status(upstream.status).send(responseText);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Upstream proxy failure.';
    res.status(502).json({ error: message });
  }
}
