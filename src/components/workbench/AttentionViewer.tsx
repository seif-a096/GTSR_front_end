import { useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { Check, Minus } from 'lucide-react';
import { cn } from '../../lib/cn';
import type { InspectionMode } from '../../types/inference';

interface AttentionViewerProps {
  previewUrl: string | null;
  stagesTriggered?: Record<string, boolean>;
}

const TABS: Array<{ id: InspectionMode; label: string }> = [
  { id: 'original', label: 'Original' },
  { id: 'pipeline', label: '8-Stage Trace' },
];

const STAGE_DESCRIPTIONS: Array<{ key: string; label: string; detail: string }> = [
  { key: 'glare', label: '1. Specular Glare', detail: 'Bright haze & flare suppression' },
  { key: 'occlusion', label: '2. Dark Occluder', detail: 'Shadow & polygon recovery' },
  { key: 'rain', label: '3. Rain Streaks', detail: 'Directional streak inpainting' },
  { key: 'white_balance', label: '4. White Balance', detail: 'Illuminant colour cast correction' },
  { key: 'gamma', label: '5. Gamma / Exposure', detail: 'Low-light luminance lift' },
  { key: 'contrast', label: '6. CLAHE Contrast', detail: 'Local histogram equalization' },
  { key: 'sharpen', label: '7. Edge Sharpen', detail: 'Blur & digit contour recovery' },
  { key: 'resize', label: '8. Letterbox 64×64', detail: 'Aspect-preserving normalization' },
];

export function AttentionViewer({
  previewUrl,
  stagesTriggered,
}: AttentionViewerProps) {
  const [mode, setMode] = useState<InspectionMode>('original');
  const shouldReduceMotion = useReducedMotion();

  const triggeredCount = stagesTriggered
    ? Object.values(stagesTriggered).filter(Boolean).length
    : 0;

  return (
    <section
      aria-label="Visual and pipeline inspection"
      className="border border-border-hairline bg-surface/88 p-5 backdrop-blur-[3px] rounded-[3px]"
    >
      <div className="mb-4 flex items-center justify-between border-b border-border-hairline pb-3">
        <h2 className="text-xs font-medium text-ink-secondary">
          Restoration &amp; inspection
        </h2>

        <div
          role="tablist"
          aria-label="Inspection mode"
          className="relative inline-flex border border-border-hairline bg-surface-elevated p-0.5 rounded-[2px]"
        >
          {TABS.map((tab) => {
            const isActive = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setMode(tab.id)}
                className={cn(
                  'relative z-10 px-3 py-1 text-xs font-medium rounded-[2px]',
                  'transition-colors duration-150 focus-visible:outline-1 focus-visible:outline-ink-primary',
                  isActive
                    ? 'text-canvas'
                    : 'text-ink-secondary hover:text-ink-primary',
                )}
              >
                {isActive ? (
                  <m.span
                    layoutId="inspection-tab-indicator"
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.16,
                      ease: [0.2, 0, 0, 1],
                    }}
                    className="absolute inset-0 -z-10 bg-ink-primary rounded-[2px]"
                  />
                ) : null}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {!previewUrl ? (
        <div className="flex aspect-[16/10] w-full items-center justify-center border border-border-hairline bg-surface-elevated text-xs text-ink-muted rounded-[2px]">
          No frame loaded
        </div>
      ) : mode === 'original' ? (
        <div className="flex flex-col gap-3">
          <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden border border-border-hairline bg-canvas rounded-[2px]">
            <img
              src={previewUrl}
              alt="Input traffic sign"
              className="h-full w-full object-contain p-4"
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-ink-muted">
            <span>view: preprocessed cropped input</span>
            {stagesTriggered ? (
              <span>{triggeredCount}/8 stages fired</span>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {stagesTriggered ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {STAGE_DESCRIPTIONS.map((stage) => {
                const fired = Boolean(stagesTriggered[stage.key]);
                return (
                  <div
                    key={stage.key}
                    className={cn(
                      'flex items-center justify-between border px-3 py-2 rounded-[2px]',
                      fired
                        ? 'border-ink-primary bg-surface-subtle'
                        : 'border-border-hairline bg-surface-elevated/60 opacity-75',
                    )}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate text-xs font-medium text-ink-primary">
                        {stage.label}
                      </div>
                      <div className="truncate text-[11px] text-ink-muted">
                        {stage.detail}
                      </div>
                    </div>
                    <span
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1 border px-1.5 py-0.5 font-mono text-[10px] rounded-[2px]',
                        fired
                          ? 'border-ink-primary bg-ink-primary text-canvas'
                          : 'border-border-hairline bg-surface text-ink-muted',
                      )}
                    >
                      {fired ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>fired</span>
                        </>
                      ) : (
                        <>
                          <Minus className="h-3 w-3" aria-hidden="true" />
                          <span>skip</span>
                        </>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center border border-border-hairline bg-surface-elevated text-xs text-ink-muted rounded-[2px]">
              Run inference to inspect the 8-stage SignCleaningPipeline trace
            </div>
          )}
          <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-ink-muted">
            <span>view: 8-stage physics-ordered restoration trace</span>
            {stagesTriggered ? (
              <span>{triggeredCount}/8 active</span>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}
