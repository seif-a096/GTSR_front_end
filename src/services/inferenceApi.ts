import type { InferenceResult, PredictionItem } from '../types/inference';

export const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MIN_IMAGE_DIMENSION = 16; // px
export const MAX_ASPECT_RATIO = 3.5;
export const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const CLASS_ID_BY_NAME: Record<string, number> = {
  'Speed Limit 20': 0,
  'Speed Limit 30': 1,
  'No Heavy Trucks': 2,
  'Priority at Intersection': 3,
  'Go Straight': 4,
  Stop: 5,
  'Uneven Road': 6,
};

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageFile(file: File): ValidationResult {
  if (file.size === 0) {
    return {
      valid: false,
      error: 'Uploaded file is empty.',
    };
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type "${file.type || 'unknown'}". Use JPG, PNG, or WEBP.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `File size (${sizeMb} MB) exceeds the 2.00 MB limit.`,
    };
  }

  return { valid: true };
}

export interface ResizedImagePayload {
  blob: Blob;
  originalWidth: number;
  originalHeight: number;
  processedWidth: number;
  processedHeight: number;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('Failed to decode image for preprocessing.'));
    img.src = src;
  });
}

export async function resizeImageForInference(
  file: File,
  maxDimension = 512,
  quality = 0.9,
): Promise<ResizedImagePayload> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(objectUrl);
    const originalWidth = img.naturalWidth || img.width;
    const originalHeight = img.naturalHeight || img.height;

    if (
      originalWidth < MIN_IMAGE_DIMENSION ||
      originalHeight < MIN_IMAGE_DIMENSION
    ) {
      throw new Error(
        `Image resolution (${originalWidth}×${originalHeight}) is too small. Minimum is ${MIN_IMAGE_DIMENSION}×${MIN_IMAGE_DIMENSION} px.`,
      );
    }

    const aspectRatio =
      Math.max(originalWidth, originalHeight) /
      Math.min(originalWidth, originalHeight);
    if (aspectRatio > MAX_ASPECT_RATIO) {
      throw new Error(
        `Image aspect ratio (${aspectRatio.toFixed(1)}:1) looks uncropped. Please crop tightly around a single traffic sign.`,
      );
    }

    const scale = Math.min(
      1,
      maxDimension / Math.max(originalWidth, originalHeight),
    );
    const processedWidth = Math.max(1, Math.round(originalWidth * scale));
    const processedHeight = Math.max(1, Math.round(originalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = processedWidth;
    canvas.height = processedHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable.');
    }

    ctx.drawImage(img, 0, 0, processedWidth, processedHeight);

    const outputMime =
      file.type === 'image/png' ? 'image/png' : 'image/jpeg';

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error('Failed to encode preprocessed image.'));
          }
        },
        outputMime,
        quality,
      );
    });

    return {
      blob,
      originalWidth,
      originalHeight,
      processedWidth,
      processedHeight,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function sampleUrlToPngFile(
  imageUrl: string,
  filename: string,
): Promise<File> {
  const img = await loadImageElement(imageUrl);
  const width = img.naturalWidth || img.width || 128;
  const height = img.naturalHeight || img.height || 128;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) {
        resolve(result);
      } else {
        reject(new Error('Failed to rasterize sample image.'));
      }
    }, 'image/png');
  });

  return new File([blob], filename, { type: 'image/png' });
}

interface RawBackendResponse {
  // Real FastAPI backend fields
  class_id?: number;
  class_name?: string;
  inference_ms?: number;
  stages_triggered?: Record<string, boolean>;
  probabilities?: Record<string, number>;
  file_name?: string;
  // Error fields (FastAPI uses `detail`, proxy uses `error`)
  detail?: string;
  error?: string;
  // Fallback/mock fields
  topPrediction?: Partial<PredictionItem>;
  top3?: Array<Partial<PredictionItem>>;
  latencyMs?: number;
  modelVersion?: string;
  source?: 'live' | 'mock';
}

function normalizePrediction(item: Partial<PredictionItem>): PredictionItem {
  return {
    classId: typeof item.classId === 'number' ? item.classId : 0,
    label: typeof item.label === 'string' ? item.label : 'Unknown class',
    confidence: typeof item.confidence === 'number' ? item.confidence : 0,
  };
}

export async function predictTrafficSign(
  blob: Blob,
  filename: string,
  signal?: AbortSignal,
): Promise<InferenceResult> {
  const formData = new FormData();
  formData.append('file', blob, filename);

  const startedAt = performance.now();
  const response = await fetch('/api/predict', {
    method: 'POST',
    body: formData,
    signal,
  });

  const payload = (await response
    .json()
    .catch(() => ({}))) as RawBackendResponse;

  if (!response.ok) {
    throw new Error(
      payload.detail ||
        payload.error ||
        `Inference request failed with status ${response.status}.`,
    );
  }

  const elapsedMs = Math.round(performance.now() - startedAt);

  // Parse real FastAPI backend response
  if (typeof payload.class_id === 'number') {
    const classId = payload.class_id;
    const label = payload.class_name ?? `Class ${classId}`;

    const allProbabilities: PredictionItem[] = payload.probabilities
      ? Object.entries(payload.probabilities)
          .map(([name, prob]) => ({
            classId: CLASS_ID_BY_NAME[name] ?? -1,
            label: name,
            confidence: typeof prob === 'number' ? prob : 0,
          }))
          .sort((a, b) => b.confidence - a.confidence)
      : [];

    const matchedConfidence =
      payload.probabilities?.[label] ??
      allProbabilities.find((p) => p.classId === classId)?.confidence ??
      1;

    const topPrediction: PredictionItem = {
      classId,
      label,
      confidence: matchedConfidence,
    };

    const top3 =
      allProbabilities.length > 0
        ? allProbabilities.slice(0, 3)
        : [topPrediction];

    return {
      topPrediction,
      top3,
      allProbabilities,
      stagesTriggered: payload.stages_triggered,
      latencyMs:
        typeof payload.inference_ms === 'number'
          ? Math.round(payload.inference_ms)
          : elapsedMs,
      fileName: payload.file_name,
      modelVersion: 'Classical CV · 8-Stage + HGB/LR',
      source: payload.source ?? 'live',
    };
  }

  // Fallback for local mock if API_KEY is unset
  const normalizedList = (payload.top3 ?? [])
    .slice(0, 3)
    .map(normalizePrediction);

  const topPrediction = payload.topPrediction
    ? normalizePrediction(payload.topPrediction)
    : normalizedList[0] ?? {
        classId: 0,
        label: 'Unknown class',
        confidence: 0,
      };

  return {
    topPrediction,
    top3: normalizedList.length > 0 ? normalizedList : [topPrediction],
    latencyMs: payload.latencyMs ?? elapsedMs,
    modelVersion: payload.modelVersion,
    source: payload.source ?? 'mock',
  };
}
