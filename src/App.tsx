import { useCallback, useEffect, useState } from 'react';
import { LazyMotion, domAnimation } from 'motion/react';
import { AmbientDotMatrix } from './components/workbench/AmbientDotMatrix';
import { HeaderBar } from './components/workbench/HeaderBar';
import { ImageDropzone } from './components/workbench/ImageDropzone';
import { SampleSelector } from './components/workbench/SampleSelector';
import { PredictionPanel } from './components/workbench/PredictionPanel';
import { ConfidenceBars } from './components/workbench/ConfidenceBars';
import { AttentionViewer } from './components/workbench/AttentionViewer';
import { SoundPermissionModal } from './components/workbench/SoundPermissionModal';
import { SupportedClassesBanner } from './components/workbench/SupportedClassesBanner';
import { RepoSourceFooter } from './components/workbench/RepoSourceFooter';
import { SAMPLE_CASES } from './data/samples';
import { useInference } from './hooks/useInference';
import { playLampClickSound, unlockLampAudio } from './lib/lampSound';

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSoundModal, setShowSoundModal] = useState(true);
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

  const handleEnableSound = useCallback(async () => {
    await unlockLampAudio();
    setSoundEnabled(true);
    setShowSoundModal(false);
    playLampClickSound(theme);
  }, [theme]);

  const handleDismissSoundModal = useCallback(() => {
    setSoundEnabled(false);
    setShowSoundModal(false);
  }, []);

  const handleToggleSound = useCallback(async () => {
    if (soundEnabled) {
      setSoundEnabled(false);
      return;
    }
    await unlockLampAudio();
    setSoundEnabled(true);
    playLampClickSound(theme);
  }, [soundEnabled, theme]);

  const isBusy = status === 'uploading' || status === 'predicting';

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="relative min-h-screen overflow-x-hidden bg-canvas text-ink-primary">
        <AmbientDotMatrix theme={theme} isScanning={isBusy} />

        <HeaderBar
          theme={theme}
          onToggleTheme={toggleTheme}
          soundEnabled={soundEnabled}
          onToggleSound={() => void handleToggleSound()}
          source={result?.source}
          hasImage={Boolean(previewUrl)}
          onReset={reset}
        />

        <SoundPermissionModal
          open={showSoundModal}
          onEnable={() => void handleEnableSound()}
          onDismiss={handleDismissSoundModal}
        />

        <main className="relative z-10 mx-auto max-w-[1280px] p-6 lg:p-8">
          <SupportedClassesBanner
            activeClassId={result?.topPrediction.classId}
          />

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
                stagesTriggered={result?.stagesTriggered}
              />
            </div>
          </div>

          <RepoSourceFooter />
        </main>
      </div>
    </LazyMotion>
  );
}

export default App;
