import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { Volume2, X } from 'lucide-react';
import { cn } from '../../lib/cn';

interface SoundPermissionModalProps {
  open: boolean;
  onEnable: () => void;
  onDismiss: () => void;
}

export function SoundPermissionModal({
  open,
  onEnable,
  onDismiss,
}: SoundPermissionModalProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open ? (
        <m.div
          key="sound-permission-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/75 p-4 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sound-modal-title"
        >
          <m.div
            key="sound-permission-card"
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 6 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.18,
              ease: [0.2, 0, 0, 1],
            }}
            className="w-full max-w-md border border-border-hairline bg-surface p-6 rounded-[3px]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border-hairline pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center border border-border-hairline bg-surface-elevated rounded-[2px]">
                  <Volume2 className="h-4 w-4 text-ink-primary" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="sound-modal-title"
                    className="text-sm font-medium text-ink-primary"
                  >
                    Enable lamp sound
                  </h2>
                  <p className="font-mono text-[11px] text-ink-muted">
                    speaker output
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Close sound dialog"
                className="inline-flex h-7 w-7 items-center justify-center border border-border-hairline bg-surface text-ink-secondary rounded-[2px] transition-colors duration-150 hover:border-border-strong hover:text-ink-primary"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="py-4 text-xs leading-relaxed text-ink-secondary">
              Allow audio output so pulling the pendant lamp cord plays a
              mechanical switch click when toggling between Dark and Light modes.
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border-hairline pt-4">
              <button
                type="button"
                onClick={onDismiss}
                className={cn(
                  'border border-border-hairline bg-surface px-3.5 py-1.5 text-xs text-ink-secondary rounded-[2px]',
                  'transition-colors duration-150 hover:border-border-strong hover:text-ink-primary',
                )}
              >
                Keep muted
              </button>
              <button
                type="button"
                onClick={onEnable}
                className={cn(
                  'inline-flex items-center gap-1.5 border border-ink-primary bg-ink-primary px-3.5 py-1.5 text-xs font-medium text-canvas rounded-[2px]',
                  'transition-opacity duration-150 hover:opacity-90',
                )}
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Enable sound</span>
              </button>
            </div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
