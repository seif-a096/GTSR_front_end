import type { SampleCase } from '../types/inference';

export const SAMPLE_CASES: SampleCase[] = [
  {
    id: 'speed-limit-20',
    label: 'Speed Limit 20',
    condition: 'Speed Limit 20',
    filename: 'speed-limit-20.png',
    imageUrl: '/samples/speed-limit-20.png',
    expectedClassId: 0,
    expectedLabel: 'Speed Limit 20',
  },
  {
    id: 'priority-intersection',
    label: 'Priority at Intersection',
    condition: 'Priority Sign',
    filename: 'priority-intersection.png',
    imageUrl: '/samples/priority-intersection.png',
    expectedClassId: 3,
    expectedLabel: 'Priority at Intersection',
  },
  {
    id: 'go-straight',
    label: 'Go Straight',
    condition: 'Go Straight',
    filename: 'go-straight.png',
    imageUrl: '/samples/go-straight.png',
    expectedClassId: 4,
    expectedLabel: 'Go Straight',
  },
  {
    id: 'stop-sign',
    label: 'Stop',
    condition: 'Stop Sign',
    filename: 'stop-sign.png',
    imageUrl: '/samples/stop-sign.png',
    expectedClassId: 5,
    expectedLabel: 'Stop',
  },
];
