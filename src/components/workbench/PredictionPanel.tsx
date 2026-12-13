import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import type {
  ImageMetadata,
  InferenceResult,
  InferenceStatus,
} from '../../types/inference';

interface PredictionPanelProps {
  status: InferenceStatus;
  result: InferenceResult | null;
  imageMeta: ImageMetadata | null;
  error: string | null;
}

export function PredictionPanel({
  status,
  result,
  imageMeta,
  error,
}: PredictionPanelProps) {
  const shouldReduceMotion = useReducedMotion();
  const duration = shouldReduceMotion ? 0 : 0.18;

  return (
    <section
      aria-label="Classification telemetry"
      className="border border-border-hairline bg-surface/88 p-5 backdrop-blur-[3px] rounded-[3px]"
    >
      <div className="mb-4 flex items-center justify-between border-b border-border-hairline pb-3">
        <h2 className="text-xs font-medium text-ink-secondary">
          Inference telemetry
        </h2>
        <span className="font-mono text-[11px] tabular-nums text-ink-muted">
          {status === 'success' && result?.modelVersion
            ? result.modelVersion
            : `state: ${status}`}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {status === 'idle' ? (
          <m.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.12 }}
            className="py-6 text-sm text-ink-muted"
          >
            Select an edge-case sample or upload a traffic sign image to run
            classification.
          </m.div>
        ) : null}

        {status === 'uploading' || status === 'predicting' ? (
          <m.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.12 }}
            className="flex flex-col gap-3 py-4"
          >
            <div className="h-7 w-48 bg-surface-subtle rounded-[2px]" />
            <div className="grid grid-cols-3 gap-px border border-border-hairline bg-border-hairline rounded-[2px]">
              <div className="h-14 bg-surface-elevated" />
              <div className="h-14 bg-surface-elevated" />
              <div className="h-14 bg-surface-elevated" />
            </div>
          </m.div>
        ) : null}

        {status === 'error' ? (
          <m.div
            key="error"
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration }}
            className="flex items-start gap-2.5 border border-border-strong bg-surface-elevated p-3.5 text-sm text-ink-primary rounded-[2px]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ink-primary" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <span className="font-medium">Classification failed</span>
              <span className="text-xs text-ink-secondary">
                {error ?? 'Unable to complete inference request.'}
              </span>
            </div>
          </m.div>
        ) : null}

        {status === 'success' && result ? (
          <m.div
            key={`result-${result.topPrediction.classId}-${result.latencyMs}`}
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration, ease: [0.2, 0, 0, 1] }}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-2xl font-medium tracking-tight text-ink-primary">
                {result.topPrediction.label}
              </div>
              <span className="border border-border-hairline bg-surface-elevated px-2 py-0.5 font-mono text-xs tabular-nums text-ink-primary rounded-[2px]">
                {result.latencyMs} ms
              </span>
            </div>

            <div className="grid grid-cols-3 border border-border-hairline bg-surface-elevated rounded-[2px]">
              <div className="border-r border-border-hairline px-3.5 py-2.5">
                <div className="text-[11px] text-ink-muted">Class ID</div>
                <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-ink-primary">
                  {String(result.topPrediction.classId).padStart(2, '0')}
                </div>
              </div>

              <div className="border-r border-border-hairline px-3.5 py-2.5">
                <div className="text-[11px] text-ink-muted">Confidence</div>
                <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-ink-primary">
                  {(result.topPrediction.confidence * 100).toFixed(1)}%
                </div>
              </div>

              <div className="px-3.5 py-2.5">
                <div className="text-[11px] text-ink-muted">Input tensor</div>
                <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-ink-primary">
                  {imageMeta
                    ? `${imageMeta.processedWidth}×${imageMeta.processedHeight}`
                    : '—'}
                </div>
              </div>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
