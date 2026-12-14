import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { cn } from '../../lib/cn';
import { LampThemeSwitch } from './LampThemeSwitch';

interface HeaderBarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  source?: 'live' | 'mock';
  hasImage: boolean;
  onReset: () => void;
}

export function HeaderBar({
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  source,
  hasImage,
  onReset,
}: HeaderBarProps) {
  return (
    <header className="relative z-10 border-b border-border-hairline bg-surface/85 backdrop-blur-[4px]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <img
            src="/logo.svg"
            alt="Traffic Sign Classification Model logo"
            className="h-7 w-7 shrink-0"
          />

          <div className="flex min-w-0 items-baseline gap-2.5">
            <h1 className="truncate text-sm font-medium tracking-tight text-ink-primary">
              Traffic Sign Classification
            </h1>
            <span className="hidden font-mono text-xs tabular-nums text-ink-muted sm:inline">
              7-Class Classical CV
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {source ? (
            <span className="hidden border border-border-hairline bg-surface-elevated px-2.5 py-1 font-mono text-[11px] tabular-nums text-ink-secondary rounded-[2px] sm:inline-block">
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
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute lamp sound' : 'Enable lamp sound'}
            className={cn(
              'inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] tabular-nums rounded-[2px]',
              'transition-colors duration-150 focus-visible:outline-1 focus-visible:outline-ink-primary',
              soundEnabled
                ? 'border-ink-primary bg-surface-subtle text-ink-primary'
                : 'border-border-hairline bg-surface text-ink-secondary hover:border-border-strong hover:text-ink-primary',
            )}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? 'sound: on' : 'sound: off'}
            </span>
          </button>

          <LampThemeSwitch
            theme={theme}
            soundEnabled={soundEnabled}
            onToggleTheme={onToggleTheme}
          />
        </div>
      </div>
    </header>
  );
}
