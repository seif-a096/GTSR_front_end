import { useCallback, useEffect, useState } from 'react';
import { LazyMotion, domAnimation } from 'motion/react';
import { HeaderBar } from './components/workbench/HeaderBar';
import { ImageDropzone } from './components/workbench/ImageDropzone';
import { SampleSelector } from './components/workbench/SampleSelector';
import { PredictionPanel } from './components/workbench/PredictionPanel';
import { ConfidenceBars } from './components/workbench/ConfidenceBars';
import { AttentionViewer } from './components/workbench/AttentionViewer';
import { SAMPLE_CASES } from './data/samples';
import { useInference } from './hooks/useInference';

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const {
    status,
    previewUrl,
    imageMeta,
    result,
    error,
    selectedSampleId,
    classifyFile,
    classifySample,
    reset,
  } = useInference();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const isBusy = status === 'uploading' || status === 'predicting';

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="min-h-screen bg-canvas text-ink-primary">
        <HeaderBar
          theme={theme}
          onToggleTheme={toggleTheme}
          source={result?.source}
          hasImage={Boolean(previewUrl)}
          onReset={reset}
        />

        <main className="mx-auto max-w-[1280px] p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
            <div className="flex flex-col gap-6">
              <ImageDropzone
                previewUrl={previewUrl}
                imageMeta={imageMeta}
                status={status}
                onSelectFile={(file) => classifyFile(file, null)}
                onClear={reset}
              />

              <SampleSelector
                samples={SAMPLE_CASES}
                selectedSampleId={selectedSampleId}
                disabled={isBusy}
                onSelectSample={classifySample}
              />
            </div>

            <div className="flex flex-col gap-6">
              <PredictionPanel
                status={status}
                result={result}
                imageMeta={imageMeta}
                error={error}
              />

              {result ? (
                <ConfidenceBars predictions={result.top3} />
              ) : null}

              <AttentionViewer
                previewUrl={previewUrl}
                gradCamDataUrl={result?.gradCamDataUrl}
              />
            </div>
          </div>
        </main>
      </div>
    </LazyMotion>
  );
}

export default App;
