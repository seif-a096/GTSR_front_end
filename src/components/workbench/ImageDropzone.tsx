import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { Upload, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import type { ImageMetadata, InferenceStatus } from '../../types/inference';

interface ImageDropzoneProps {
  previewUrl: string | null;
  imageMeta: ImageMetadata | null;
  status: InferenceStatus;
  onSelectFile: (file: File) => void;
  onClear: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageDropzone({
  previewUrl,
  imageMeta,
  status,
  onSelectFile,
  onClear,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const isScanning = status === 'uploading' || status === 'predicting';

  const handleFiles = useCallback(
    (files: FileList | null | undefined) => {
      if (!files || files.length === 0) {
        return;
      }
      onSelectFile(files[0]);
    },
    [onSelectFile],
  );

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) {
        return;
      }
      for (const item of items) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            onSelectFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [onSelectFile]);

  return (
    <section aria-label="Image input" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-medium text-ink-secondary">Input frame</h2>
        <span className="font-mono text-[11px] tabular-nums text-ink-muted">
          JPG / PNG / WEBP &lt; 2 MB
        </span>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
        className={cn(
          'relative flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center overflow-hidden border bg-surface/88 backdrop-blur-[3px] rounded-[3px]',
          'transition-colors duration-150 focus-visible:outline-1 focus-visible:outline-ink-primary',
          isDragging
            ? 'border-ink-primary bg-surface-subtle'
            : 'border-border-hairline hover:border-border-strong',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = '';
          }}
        />

        {previewUrl ? (
          <>
            <img
              src={previewUrl}
              alt={imageMeta?.name ?? 'Selected traffic sign'}
              className="h-full w-full object-contain p-4"
            />

            <button
              type="button"
              aria-label="Remove image"
              onClick={(event) => {
                event.stopPropagation();
                onClear();
              }}
              className={cn(
                'absolute top-2.5 right-2.5 z-20 inline-flex h-7 w-7 items-center justify-center border border-border-hairline bg-surface/90 text-ink-secondary rounded-[2px]',
                'transition-colors duration-150 hover:border-border-strong hover:text-ink-primary focus-visible:outline-1 focus-visible:outline-ink-primary',
              )}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <AnimatePresence>
              {isScanning ? (
                <m.div
                  key="scan-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.14 }}
                  className="pointer-events-none absolute inset-0 z-10 bg-canvas/35"
                >
                  {/* Crosshair guides */}
                  <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ink-primary/20" />
                  <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-ink-primary/20" />

                  {/* Monochrome scanline sweep (transform-only) */}
                  {!shouldReduceMotion ? (
                    <m.div
                      aria-hidden="true"
                      initial={{ y: '-100%' }}
                      animate={{ y: '400%' }}
                      transition={{
                        duration: 1.15,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      className="h-1/4 w-full border-b border-ink-primary/70 bg-ink-primary/10"
                    />
                  ) : null}

                  <div className="absolute bottom-3 left-3 border border-border-hairline bg-surface px-2 py-0.5 font-mono text-[11px] tabular-nums text-ink-primary rounded-[2px]">
                    {status === 'uploading' ? 'Preprocessing...' : 'Classifying...'}
                  </div>
                </m.div>
              ) : null}
            </AnimatePresence>
          </>
        ) : (
          <div className="flex max-w-xs flex-col items-center gap-2.5 px-6 text-center">
            <div className="flex h-9 w-9 items-center justify-center border border-border-hairline bg-surface-elevated rounded-[2px]">
              <Upload className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-ink-primary">
              Drop image, browse, or paste
            </p>
            <p className="text-xs text-ink-muted">
              Supports drag-and-drop, file picker, and{' '}
              <kbd className="border border-border-hairline bg-surface-elevated px-1 py-0.5 font-mono text-[10px] text-ink-secondary rounded-[2px]">
                Ctrl+V
              </kbd>
            </p>
            <p className="mt-1 border border-border-hairline bg-surface-elevated/80 px-2.5 py-1 font-mono text-[10px] text-ink-secondary rounded-[2px]">
              Crop tightly around a single sign — model expects cropped inputs
            </p>
          </div>
        )}
      </div>

      {imageMeta ? (
        <div className="grid grid-cols-3 border border-border-hairline bg-surface-elevated font-mono text-[11px] tabular-nums text-ink-secondary rounded-[2px]">
          <div className="min-w-0 truncate border-r border-border-hairline px-2.5 py-1.5 sm:px-3" title={imageMeta.name}>
            {imageMeta.name}
          </div>
          <div className="min-w-0 truncate border-r border-border-hairline px-2 py-1.5 text-center sm:px-3">
            {imageMeta.originalWidth}&times;{imageMeta.originalHeight} &rarr;{' '}
            {imageMeta.processedWidth}&times;{imageMeta.processedHeight}
          </div>
          <div className="min-w-0 truncate px-2.5 py-1.5 text-right sm:px-3">
            {formatBytes(imageMeta.sizeBytes)}
          </div>
        </div>
      ) : null}
    </section>
  );
}
