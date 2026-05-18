import { useSyncExternalStore } from 'react';
import type { AthleteProfile } from '@/types';

type Draft = Partial<AthleteProfile>;

let draft: Draft = {};
const listeners = new Set<() => void>();

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function getSnapshot() {
  return draft;
}

export function useOnboardingDraft() {
  const current = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return {
    draft: current,
    set: (patch: Draft) => {
      draft = { ...draft, ...patch };
      listeners.forEach((l) => l());
    },
    reset: () => {
      draft = {};
      listeners.forEach((l) => l());
    },
  };
}
