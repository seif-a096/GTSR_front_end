import { cn } from '../../lib/cn';

interface ClassBadge {
  id: number;
  name: string;
  shortName: string;
}

const SUPPORTED_CLASSES: ClassBadge[] = [
  { id: 0, name: 'Speed Limit 20', shortName: '20 km/h' },
  { id: 1, name: 'Speed Limit 30', shortName: '30 km/h' },
  { id: 2, name: 'No Heavy Trucks', shortName: 'No Trucks' },
  { id: 3, name: 'Priority at Intersection', shortName: 'Priority' },
  { id: 4, name: 'Go Straight', shortName: 'Straight' },
  { id: 5, name: 'Stop', shortName: 'Stop' },
  { id: 6, name: 'Uneven Road', shortName: 'Uneven' },
];

function SignIcon({ id }: { id: number }) {
  switch (id) {
    case 0:
      return (
        <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="#ffffff" stroke="#dc2626" strokeWidth="3.5" />
          <text x="16" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#111111" fontFamily="sans-serif">
            20
          </text>
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="#ffffff" stroke="#dc2626" strokeWidth="3.5" />
          <text x="16" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#111111" fontFamily="sans-serif">
            30
          </text>
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="#ffffff" stroke="#dc2626" strokeWidth="3.5" />
          <rect x="8" y="13" width="10" height="6" rx="1" fill="#111111" />
          <path d="M18 14h4l2 2.5V19h-6v-5z" fill="#111111" />
          <circle cx="11" cy="20.5" r="1.5" fill="#111111" />
          <circle cx="21" cy="20.5" r="1.5" fill="#111111" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" aria-hidden="true">
          <polygon points="16,4 29,27 3,27" fill="#ffffff" stroke="#dc2626" strokeWidth="3" strokeLinejoin="round" />
          <path d="M16 12v11M12 18h8" stroke="#111111" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" aria-hidden="true">
          <circle cx="16" cy="16" r="13.5" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M16 23V10M11.5 14.5L16 9.5l4.5 5" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 5:
      return (
        <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" aria-hidden="true">
          <polygon
            points="10.5,3 21.5,3 29,10.5 29,21.5 21.5,29 10.5,29 3,21.5 3,10.5"
            fill="#dc2626"
            stroke="#ffffff"
            strokeWidth="1.5"
          />
          <text x="16" y="18.5" textAnchor="middle" fontSize="7.2" fontWeight="700" fill="#ffffff" fontFamily="sans-serif">
            STOP
          </text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" aria-hidden="true">
          <polygon points="16,4 29,27 3,27" fill="#ffffff" stroke="#dc2626" strokeWidth="3" strokeLinejoin="round" />
          <path d="M8.5 23c2-3 4-3 5.5 0s3.5-3 5.5 0 2.5 0 4 0" fill="none" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

interface SupportedClassesBannerProps {
  activeClassId?: number;
}

export function SupportedClassesBanner({
  activeClassId,
}: SupportedClassesBannerProps) {
  return (
    <section
      aria-label="Supported traffic sign classes"
      className="mb-6 border border-border-hairline bg-surface/88 px-4 py-3 backdrop-blur-[3px] rounded-[3px]"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-ink-secondary">
            Supported classes (7)
          </span>
          <span className="hidden text-xs text-ink-muted sm:inline">
            — Model classifies cropped images into these 7 traffic sign categories
          </span>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-ink-muted">
          CPU · Zero Neural Networks
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {SUPPORTED_CLASSES.map((cls) => {
          const isActive = activeClassId === cls.id;
          return (
            <div
              key={cls.id}
              title={`Class ${cls.id}: ${cls.name}`}
              className={cn(
                'flex items-center gap-2 border px-2.5 py-1.5 rounded-[2px] transition-colors duration-150',
                isActive
                  ? 'border-ink-primary bg-surface-subtle'
                  : 'border-border-hairline bg-surface-elevated/70',
              )}
            >
              <SignIcon id={cls.id} />
              <div className="min-w-0">
                <div className="font-mono text-[10px] tabular-nums text-ink-muted">
                  ID {String(cls.id).padStart(2, '0')}
                </div>
                <div className="truncate text-[11px] font-medium text-ink-primary">
                  {cls.shortName}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
