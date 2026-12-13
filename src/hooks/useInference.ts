import { useCallback, useEffect, useRef, useState } from 'react';
import {
  predictTrafficSign,
  resizeImageForInference,
  sampleUrlToPngFile,
  validateImageFile,
} from '../services/inferenceApi';
import type {
  ImageMetadata,
  InferenceResult,
  InferenceStatus,
  SampleCase,
} from '../types/inference';

export interface UseInferenceState {
  status: InferenceStatus;
  previewUrl: string | null;
  imageMeta: ImageMetadata | null;
  result: InferenceResult | null;
  error: string | null;
  selectedSampleId: string | null;
  classifyFile: (file: File, sampleId?: string | null) => Promise<void>;
  classifySample: (sample: SampleCase) => Promise<void>;
  reset: () => void;
}

export function useInference(): UseInferenceState {
  const [status, setStatus] = useState<InferenceStatus>('idle');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageMeta, setImageMeta] = useState<ImageMetadata | null>(null);
  const [result, setResult] = useState<InferenceResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const clearPreviewUrl = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewUrl(null);
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    clearPreviewUrl();
    setStatus('idle');
    setImageMeta(null);
    setResult(null);
    setError(null);
    setSelectedSampleId(null);
  }, [clearPreviewUrl]);

  const classifyFile = useCallback(
    async (file: File, sampleId: string | null = null) => {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setError(validation.error ?? 'Invalid image file.');
        setStatus('error');
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      clearPreviewUrl();
      const nextPreviewUrl = URL.createObjectURL(file);
      previewUrlRef.current = nextPreviewUrl;
      setPreviewUrl(nextPreviewUrl);

      setSelectedSampleId(sampleId);
      setError(null);
      setResult(null);
      setStatus('uploading');

      try {
        const resized = await resizeImageForInference(file);
        if (controller.signal.aborted) {
          return;
        }

        setImageMeta({
          name: file.name,
          sizeBytes: file.size,
          originalWidth: resized.originalWidth,
          originalHeight: resized.originalHeight,
          processedWidth: resized.processedWidth,
          processedHeight: resized.processedHeight,
          mimeType: file.type,
        });

        setStatus('predicting');
        const prediction = await predictTrafficSign(
          resized.blob,
          file.name,
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setResult(prediction);
        setStatus('success');
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Unexpected error during classification.',
        );
        setStatus('error');
      }
    },
    [clearPreviewUrl],
  );

  const classifySample = useCallback(
    async (sample: SampleCase) => {
      try {
        setSelectedSampleId(sample.id);
        setError(null);
        setStatus('uploading');
        const file = await sampleUrlToPngFile(sample.imageUrl, sample.filename);
        await classifyFile(file, sample.id);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load sample image.',
        );
        setStatus('error');
      }
    },
    [classifyFile],
  );

  return {
    status,
    previewUrl,
    imageMeta,
    result,
    error,
    selectedSampleId,
    classifyFile,
    classifySample,
    reset,
  };
}
