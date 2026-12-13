import { cn } from '../../lib/cn';
import type { SampleCase } from '../../types/inference';

interface SampleSelectorProps {
  samples: SampleCase[];
  selectedSampleId: string | null;
  disabled: boolean;
  onSelectSample: (sample: SampleCase) => void;
}

export function SampleSelector({
  samples,
  selectedSampleId,
  disabled,
  onSelectSample,
}: SampleSelectorProps) {
  return (
    <section aria-label="Edge-case samples" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-medium text-ink-secondary">
          Edge-case samples
        </h2>
        <span className="font-mono text-[11px] tabular-nums text-ink-muted">
          4 presets
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
        {samples.map((sample) => {
          const isSelected = selectedSampleId === sample.id;

          return (
            <button
              key={sample.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectSample(sample)}
              className={cn(
                'group flex items-center gap-3 border p-2 text-left rounded-[3px]',
                'transition-colors duration-150 focus-visible:outline-1 focus-visible:outline-ink-primary',
                'disabled:cursor-not-allowed disabled:opacity-60',
                isSelected
                  ? 'border-ink-primary bg-surface-subtle/90 backdrop-blur-[3px]'
                  : 'border-border-hairline bg-surface/88 backdrop-blur-[3px] hover:border-border-strong',
              )}
            >
              <div className="h-11 w-11 shrink-0 overflow-hidden border border-border-hairline bg-canvas rounded-[2px]">
                <img
                  src={sample.imageUrl}
                  alt={`${sample.condition} ${sample.label}`}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium text-ink-primary">
                  {sample.condition}
                </div>
                <div className="mt-0.5 truncate font-mono text-[11px] tabular-nums text-ink-muted">
                  ID {sample.expectedClassId}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
