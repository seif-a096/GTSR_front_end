import { m, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/cn';
import type { PredictionItem } from '../../types/inference';

interface ConfidenceBarsProps {
  predictions: PredictionItem[];
}

export function ConfidenceBars({ predictions }: ConfidenceBarsProps) {
  const shouldReduceMotion = useReducedMotion();

  if (predictions.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Top-3 class probabilities"
      className="border border-border-hairline bg-surface/88 p-5 backdrop-blur-[3px] rounded-[3px]"
    >
      <div className="mb-4 flex items-center justify-between border-b border-border-hairline pb-3">
        <h2 className="text-xs font-medium text-ink-secondary">
          Top-3 confidence
        </h2>
        <span className="font-mono text-[11px] tabular-nums text-ink-muted">
          ensemble prob %
        </span>
      </div>

      <div className="flex flex-col gap-3.5">
        {predictions.slice(0, 3).map((item, index) => {
          const clamped = Math.max(0, Math.min(1, item.confidence));
          const pct = (clamped * 100).toFixed(1);

          return (
            <m.div
              key={`${item.classId}-${index}`}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.16,
                delay: shouldReduceMotion ? 0 : index * 0.04,
                ease: [0.2, 0, 0, 1],
              }}
              className="flex flex-col gap-1.5"
            >
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <div className="flex min-w-0 items-baseline gap-2">
                  <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                    {String(item.classId).padStart(2, '0')}
                  </span>
                  <span
                    className={cn(
                      'truncate',
                      index === 0
                        ? 'font-medium text-ink-primary'
                        : 'text-ink-secondary',
                    )}
                  >
                    {item.label}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-xs tabular-nums text-ink-primary">
                  {pct}%
                </span>
              </div>

              <div className="h-1.5 w-full overflow-hidden bg-bar-track rounded-[2px]">
                <m.div
                  initial={{ scaleX: shouldReduceMotion ? clamped : 0 }}
                  animate={{ scaleX: clamped }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.2,
                    delay: shouldReduceMotion ? 0 : index * 0.04,
                    ease: [0.2, 0, 0, 1],
                  }}
                  style={{ transformOrigin: 'left center' }}
                  className={cn(
                    'h-full w-full rounded-[2px]',
                    index === 0
                      ? 'bg-bar-fill'
                      : index === 1
                        ? 'bg-ink-secondary'
                        : 'bg-ink-muted',
                  )}
                />
              </div>
            </m.div>
          );
        })}
      </div>
    </section>
  );
}
