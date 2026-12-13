import type { SampleCase } from '../types/inference';

export const SAMPLE_CASES: SampleCase[] = [
  {
    id: 'standard-stop',
    label: 'Stop sign',
    condition: 'Standard',
    filename: 'standard-stop.png',
    imageUrl: '/samples/standard-stop.svg',
    expectedClassId: 14,
    expectedLabel: 'Stop',
  },
  {
    id: 'low-light-speed50',
    label: 'Speed limit 50',
    condition: 'Low-Light',
    filename: 'low-light-speed50.png',
    imageUrl: '/samples/low-light-speed50.svg',
    expectedClassId: 2,
    expectedLabel: 'Speed limit (50km/h)',
  },
  {
    id: 'motion-blur-yield',
    label: 'Yield',
    condition: 'Motion Blur',
    filename: 'motion-blur-yield.png',
    imageUrl: '/samples/motion-blur-yield.svg',
    expectedClassId: 13,
    expectedLabel: 'Yield',
  },
  {
    id: 'occluded-no-entry',
    label: 'No entry',
    condition: 'Partially Occluded',
    filename: 'occluded-no-entry.png',
    imageUrl: '/samples/occluded-no-entry.svg',
    expectedClassId: 17,
    expectedLabel: 'No entry',
  },
];
