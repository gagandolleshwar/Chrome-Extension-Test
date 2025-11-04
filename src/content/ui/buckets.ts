import { TriagedThread, AppSettings } from '~/background/types';
import { h } from '../utils/dom';
import { renderThreadCard } from './threadCard';
import { calculatePriority } from '../ai/priority';
import { isPromotion } from '../ai/promos';
import { needsCatchUp } from '../ai/catchup';

export type BucketId = 'High' | 'Medium' | 'Low' | 'Catch Up' | 'Promotions';

export interface Buckets {
  High: TriagedThread[];
  Medium: TriagedThread[];
  Low: TriagedThread[];
  'Catch Up': TriagedThread[];
  Promotions: TriagedThread[];
}

export function triageThreads(
  threads: TriagedThread[],
  settings: AppSettings,
): Buckets {
  const buckets: Buckets = {
    High: [],
    Medium: [],
    Low: [],
    'Catch Up': [],
    Promotions: [],
  };

  for (const thread of threads) {
    if (isPromotion(thread)) {
      buckets.Promotions.push(thread);
      continue;
    }

    if (needsCatchUp(thread, settings.catchupAgeHours)) {
      buckets['Catch Up'].push(thread);
    }

    const { score } = calculatePriority(thread);
    if (score >= settings.thresholdHigh) {
      buckets.High.push(thread);
    } else if (score >= settings.thresholdLow) {
      buckets.Medium.push(thread);
    } else {
      buckets.Low.push(thread);
    }
  }

  return buckets;
}

export function renderBucket(
  bucketId: BucketId,
  threads: TriagedThread[],
  enableWriteActions: boolean,
): HTMLElement {
  if (threads.length === 0) {
    return h(
      'div',
      { class: 'p-4 text-center text-gray-500' },
      `No threads in ${bucketId}.`,
    );
  }

  return h(
    'div',
    {},
    ...threads.map(thread => renderThreadCard(thread, enableWriteActions)),
  );
}
