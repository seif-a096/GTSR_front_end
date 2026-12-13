import { Moon, RotateCcw, Sun } from 'lucide-react';
import { cn } from '../../lib/cn';

interface HeaderBarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  source?: 'live' | 'mock';
  hasImage: boolean;
  onReset: () => void;
}

export function HeaderBar({
  theme,
  onToggleTheme,
  source,
  hasImage,
  onReset,
}: HeaderBarProps) {
  return (
    <header className="border-b border-border-hairline bg-surface">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-4 lg:px-8">
        <div className="flex items-baseline gap-3">
          <h1 className="text-sm font-medium tracking-tight text-ink-primary">
            Traffic Sign Recognition
          </h1>
          <span className="font-mono text-xs tabular-nums text-ink-muted">
            GTSRB-43
          </span>
        </div>

        <div className="flex items-center gap-2">
          {source ? (
            <span className="border border-border-hairline bg-surface-elevated px-2.5 py-1 font-mono text-[11px] tabular-nums text-ink-secondary rounded-[2px]">
              {source === 'live' ? 'proxy: live' : 'proxy: local mock'}
            </span>
          ) : null}

          {hasImage ? (
            <button
              type="button"
              onClick={onReset}
              className={cn(
                'inline-flex items-center gap-1.5 border border-border-hairline bg-surface px-2.5 py-1 text-xs text-ink-secondary rounded-[2px]',
                'transition-colors duration-150 hover:border-border-strong hover:text-ink-primary focus-visible:outline-1 focus-visible:outline-ink-primary',
              )}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className={cn(
              'inline-flex items-center gap-1.5 border border-border-hairline bg-surface px-2.5 py-1 text-xs text-ink-secondary rounded-[2px]',
              'transition-colors duration-150 hover:border-border-strong hover:text-ink-primary focus-visible:outline-1 focus-visible:outline-ink-primary',
            )}
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
