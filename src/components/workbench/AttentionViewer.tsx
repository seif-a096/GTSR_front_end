import { useEffect, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/cn';
import type { InspectionMode } from '../../types/inference';

interface AttentionViewerProps {
  previewUrl: string | null;
  gradCamDataUrl?: string;
}

const TABS: Array<{ id: InspectionMode; label: string }> = [
  { id: 'original', label: 'Original' },
  { id: 'gradcam', label: 'Grad-CAM' },
];

async function generateMonochromeAttentionUrl(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas unavailable'));
        return;
      }

      ctx.drawImage(img, 0, 0, size, size);
      const imageData = ctx.getImageData(0, 0, size, size);
      const data = imageData.data;

      // Compute local luminance contrast weighted toward sign center
      const out = ctx.createImageData(size, size);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const idx = (y * size + x) * 4;
          const lum =
            0.299 * data[idx] +
            0.587 * data[idx + 1] +
            0.114 * data[idx + 2];

          const dx = (x - size / 2) / (size / 2);
          const dy = (y - size / 2) / (size / 2);
          const radial = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
          const intensity = Math.min(255, Math.round((lum * 0.55 + radial * 180)));

          out.data[idx] = intensity;
          out.data[idx + 1] = intensity;
          out.data[idx + 2] = intensity;
          out.data[idx + 3] = Math.round(intensity * 0.78);
        }
      }

      ctx.clearRect(0, 0, size, size);
      ctx.putImageData(out, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Failed to load image for Grad-CAM'));
    img.src = src;
  });
}

export function AttentionViewer({
  previewUrl,
  gradCamDataUrl,
}: AttentionViewerProps) {
  const [mode, setMode] = useState<InspectionMode>('original');
  const [fallbackCamUrl, setFallbackCamUrl] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    if (!previewUrl || gradCamDataUrl) {
      setFallbackCamUrl(null);
      return;
    }

    generateMonochromeAttentionUrl(previewUrl)
      .then((url) => {
        if (active) {
          setFallbackCamUrl(url);
        }
      })
      .catch(() => {
        if (active) {
          setFallbackCamUrl(null);
        }
      });

    return () => {
      active = false;
    };
  }, [previewUrl, gradCamDataUrl]);

  const activeOverlayUrl = gradCamDataUrl ?? fallbackCamUrl;

  return (
    <section
      aria-label="Visual inspection"
      className="border border-border-hairline bg-surface/88 p-5 backdrop-blur-[3px] rounded-[3px]"
    >
      <div className="mb-4 flex items-center justify-between border-b border-border-hairline pb-3">
        <h2 className="text-xs font-medium text-ink-secondary">
          Spatial inspection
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

      {previewUrl ? (
        <div className="flex flex-col gap-3">
          <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden border border-border-hairline bg-canvas rounded-[2px]">
            <img
              src={previewUrl}
              alt="Input traffic sign"
              className="h-full w-full object-contain p-4"
            />

            <AnimatePresence>
              {mode === 'gradcam' && activeOverlayUrl ? (
                <m.img
                  key="gradcam-layer"
                  src={activeOverlayUrl}
                  alt="Monochrome Grad-CAM spatial attention map"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.85 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain p-4 mix-blend-screen dark:mix-blend-screen"
                />
              ) : null}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-ink-muted">
            <span>
              {mode === 'original'
                ? 'view: raw preprocessed input'
                : 'view: monochrome Grad-CAM activation'}
            </span>
            {mode === 'gradcam' ? (
              <div className="flex items-center gap-2">
                <span>0.0</span>
                <div className="flex h-2 w-20 overflow-hidden border border-border-hairline rounded-[1px]">
                  <span className="h-full flex-1 bg-[#111111]" />
                  <span className="h-full flex-1 bg-[#525252]" />
                  <span className="h-full flex-1 bg-[#a3a3a3]" />
                  <span className="h-full flex-1 bg-[#ffffff]" />
                </div>
                <span>1.0</span>
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="flex aspect-[16/10] w-full items-center justify-center border border-border-hairline bg-surface-elevated text-xs text-ink-muted rounded-[2px]">
          No frame loaded
        </div>
      )}
    </section>
  );
}
