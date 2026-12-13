export type InferenceStatus =
  | 'idle'
  | 'uploading'
  | 'predicting'
  | 'success'
  | 'error';

export interface PredictionItem {
  classId: number;
  label: string;
  confidence: number;
}

export interface ImageMetadata {
  name: string;
  sizeBytes: number;
  originalWidth: number;
  originalHeight: number;
  processedWidth: number;
  processedHeight: number;
  mimeType: string;
}

export interface InferenceResult {
  topPrediction: PredictionItem;
  top3: PredictionItem[];
  allProbabilities?: PredictionItem[];
  stagesTriggered?: Record<string, boolean>;
  latencyMs: number;
  fileName?: string;
  modelVersion?: string;
  source: 'live' | 'mock';
}

export type SampleCondition =
  | 'Speed Limit 20'
  | 'Priority Sign'
  | 'Go Straight'
  | 'Stop Sign';

export interface SampleCase {
  id: string;
  label: string;
  condition: SampleCondition;
  filename: string;
  imageUrl: string;
  expectedClassId: number;
  expectedLabel: string;
}

export type InspectionMode = 'original' | 'pipeline';
