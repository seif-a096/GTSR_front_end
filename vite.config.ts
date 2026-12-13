import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function readStream(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer | string) => {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function buildMockInferenceResponse(rawPayload: string) {
  const lowered = rawPayload.toLowerCase();

  if (lowered.includes('standard-stop') || lowered.includes('stop')) {
    return {
      topPrediction: { classId: 14, label: 'Stop', confidence: 0.986 },
      top3: [
        { classId: 14, label: 'Stop', confidence: 0.986 },
        { classId: 17, label: 'No entry', confidence: 0.009 },
        { classId: 13, label: 'Yield', confidence: 0.003 },
      ],
      latencyMs: 34,
      modelVersion: 'gtsrb-cnn-v2.4 (mock)',
      source: 'mock',
    };
  }

  if (lowered.includes('low-light') || lowered.includes('speed50')) {
    return {
      topPrediction: {
        classId: 2,
        label: 'Speed limit (50km/h)',
        confidence: 0.874,
      },
      top3: [
        { classId: 2, label: 'Speed limit (50km/h)', confidence: 0.874 },
        { classId: 1, label: 'Speed limit (30km/h)', confidence: 0.089 },
        { classId: 5, label: 'Speed limit (80km/h)', confidence: 0.024 },
      ],
      latencyMs: 41,
      modelVersion: 'gtsrb-cnn-v2.4 (mock)',
      source: 'mock',
    };
  }

  if (lowered.includes('motion-blur') || lowered.includes('yield')) {
    return {
      topPrediction: { classId: 13, label: 'Yield', confidence: 0.812 },
      top3: [
        { classId: 13, label: 'Yield', confidence: 0.812 },
        { classId: 12, label: 'Priority road', confidence: 0.118 },
        { classId: 15, label: 'No vehicles', confidence: 0.041 },
      ],
      latencyMs: 46,
      modelVersion: 'gtsrb-cnn-v2.4 (mock)',
      source: 'mock',
    };
  }

  if (lowered.includes('occluded') || lowered.includes('no-entry')) {
    return {
      topPrediction: { classId: 17, label: 'No entry', confidence: 0.768 },
      top3: [
        { classId: 17, label: 'No entry', confidence: 0.768 },
        { classId: 14, label: 'Stop', confidence: 0.142 },
        { classId: 15, label: 'No vehicles', confidence: 0.056 },
      ],
      latencyMs: 49,
      modelVersion: 'gtsrb-cnn-v2.4 (mock)',
      source: 'mock',
    };
  }

  return {
    topPrediction: {
      classId: 12,
      label: 'Priority road',
      confidence: 0.918,
    },
    top3: [
      { classId: 12, label: 'Priority road', confidence: 0.918 },
      { classId: 13, label: 'Yield', confidence: 0.054 },
      { classId: 38, label: 'Keep right', confidence: 0.019 },
    ],
    latencyMs: 38,
    modelVersion: 'gtsrb-cnn-v2.4 (mock)',
    source: 'mock',
  };
}

function localInferenceProxyPlugin(
  inferenceUrl?: string,
  inferenceKey?: string,
): Plugin {
  return {
    name: 'local-inference-proxy',
    configureServer(server) {
      server.middlewares.use(
        '/api/predict',
        async (
          req: IncomingMessage,
          res: ServerResponse,
        ) => {
          if (req.method !== 'POST') {
            res.statusCode = 405;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
            return;
          }

          try {
            const rawBody = await readStream(req);

            if (inferenceUrl && inferenceKey) {
              const contentType =
                req.headers['content-type'] ?? 'multipart/form-data';
              const upstream = await fetch(inferenceUrl, {
                method: 'POST',
                headers: {
                  'content-type': contentType,
                  'X-API-Key': inferenceKey,
                },
                body: new Uint8Array(rawBody),
              });
              const text = await upstream.text();
              res.statusCode = upstream.status;
              res.setHeader(
                'Content-Type',
                upstream.headers.get('content-type') ?? 'application/json',
              );
              res.end(text);
              return;
            }

            // Local mock fallback when INFERENCE_API_URL is unset
            await new Promise((r) => setTimeout(r, 260));
            const headerSample = rawBody.subarray(0, 1024).toString('utf8');
            const mockResult = buildMockInferenceResponse(headerSample);

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(mockResult));
          } catch (error) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error:
                  error instanceof Error
                    ? error.message
                    : 'Local inference middleware failed.',
              }),
            );
          }
        },
      );
    },
  };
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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const inferenceUrl = resolveInferenceUrl(env.INFERENCE_API_URL);
  const inferenceKey = (
    env.INFERENCE_API_KEY || env.API_KEY
  )?.trim();

  return {
    plugins: [
      react(),
      tailwindcss(),
      localInferenceProxyPlugin(inferenceUrl, inferenceKey),
    ],
  };
});
