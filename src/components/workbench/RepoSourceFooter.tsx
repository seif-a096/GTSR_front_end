import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { CircleDot, GitFork, Star, Users } from 'lucide-react';
import { cn } from '../../lib/cn';

interface RepoCardData {
  owner: string;
  name: string;
  role: string;
  url: string;
  avatarUrl: string;
}

const REPOS: RepoCardData[] = [
  {
    owner: 'seif-a096/',
    name: 'GTSR_front_end',
    role: 'Frontend',
    url: 'https://github.com/seif-a096/GTSR_front_end',
    avatarUrl: 'https://github.com/seif-a096.png?size=160',
  },
  {
    owner: 'Ali-Said1/',
    name: 'Classical_CV_Sign_Detection',
    role: 'Backend',
    url: 'https://github.com/Ali-Said1/Classical_CV_Sign_Detection',
    avatarUrl: 'https://github.com/Ali-Said1.png?size=160',
  },
];

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function GitHubRepoCard({ repo }: { repo: RepoCardData }) {
  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group flex w-full flex-col justify-between gap-5 border border-border-hairline bg-surface/95 p-4 text-left backdrop-blur-md rounded-[6px]',
        'shadow-[0_18px_48px_rgba(0,0,0,0.45)] transition-colors duration-150',
        'hover:border-border-strong hover:bg-surface-elevated focus-visible:outline-1 focus-visible:outline-ink-primary',
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-sans text-sm text-ink-secondary">
              {repo.owner}
            </span>
            <span className="border border-border-hairline bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-muted rounded-[2px]">
              {repo.role}
            </span>
          </div>
          <div className="mt-0.5 truncate text-base font-semibold tracking-tight text-ink-primary group-hover:underline">
            {repo.name}
          </div>
        </div>

        <img
          src={repo.avatarUrl}
          alt={`${repo.owner.replace('/', '')} avatar`}
          className="h-14 w-14 shrink-0 border border-border-hairline object-cover rounded-[6px]"
          loading="lazy"
        />
      </div>

      <div className="flex items-end justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-start gap-1.5">
            <Users
              className="mt-0.5 h-3.5 w-3.5 text-ink-muted"
              aria-hidden="true"
            />
            <div className="leading-tight">
              <div className="font-mono font-medium text-ink-primary">-</div>
              <div className="text-[10px] text-ink-muted">Contributors</div>
            </div>
          </div>

          <div className="flex items-start gap-1.5">
            <CircleDot
              className="mt-0.5 h-3.5 w-3.5 text-ink-muted"
              aria-hidden="true"
            />
            <div className="leading-tight">
              <div className="font-mono font-medium text-ink-primary">0</div>
              <div className="text-[10px] text-ink-muted">Issues</div>
            </div>
          </div>

          <div className="flex items-start gap-1.5">
            <Star
              className="mt-0.5 h-3.5 w-3.5 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]"
              aria-hidden="true"
            />
            <div className="leading-tight">
              <div className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text font-mono text-sm leading-none font-bold text-transparent drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]">
                &infin;
              </div>
              <div className="mt-0.5 text-[10px] text-ink-muted">Stars</div>
            </div>
          </div>

          <div className="flex items-start gap-1.5">
            <GitFork
              className="mt-0.5 h-3.5 w-3.5 text-ink-muted"
              aria-hidden="true"
            />
            <div className="leading-tight">
              <div className="font-mono font-medium text-ink-primary">0</div>
              <div className="text-[10px] text-ink-muted">Forks</div>
            </div>
          </div>
        </div>

        <GitHubMark className="h-5 w-5 shrink-0 text-ink-secondary transition-colors group-hover:text-ink-primary" />
      </div>
    </a>
  );
}

export function RepoSourceFooter() {
  const [isOpen, setIsOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <footer className="relative z-20 mt-10 border-t border-border-hairline pt-6 pb-8">
      <div className="flex flex-col items-center justify-center">
        <div
          className="relative inline-flex flex-col items-center"
          onMouseEnter={() => setIsOpen(true)}
          onMouseLeave={() => setIsOpen(false)}
          onFocus={() => setIsOpen(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setIsOpen(false);
            }
          }}
        >
          <AnimatePresence>
            {isOpen ? (
              <m.div
                key="repo-cards-overlay"
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 6 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.16,
                  ease: [0.2, 0, 0, 1],
                }}
                className="fixed inset-x-4 bottom-20 z-50 mx-auto max-w-[720px] pb-3 sm:absolute sm:inset-x-auto sm:bottom-full sm:left-1/2 sm:w-[700px] sm:-translate-x-1/2"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {REPOS.map((repo) => (
                    <GitHubRepoCard key={repo.url} repo={repo} />
                  ))}
                </div>
              </m.div>
            ) : null}
          </AnimatePresence>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className={cn(
              'inline-flex items-center gap-2 border border-border-hairline bg-surface/88 px-3.5 py-1.5 font-mono text-xs text-ink-secondary backdrop-blur-[3px] rounded-[2px]',
              'transition-colors duration-150 hover:border-border-strong hover:text-ink-primary focus-visible:outline-1 focus-visible:outline-ink-primary',
            )}
          >
            <GitHubMark className="h-3.5 w-3.5 text-ink-primary" />
            <span>Source repositories</span>
            <span className="text-ink-muted">(hover to inspect)</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
