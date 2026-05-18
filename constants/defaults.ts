import type { SessionType } from '@/types';

export const DEFAULT_SESSION_TYPES: SessionType[] = [
  { id: 'technical', name: 'Technical', emoji: '⚽', color: '#007AFF', intensityWeight: 0.7 },
  { id: 'conditioning', name: 'Conditioning', emoji: '🏃', color: '#FF9500', intensityWeight: 1.0 },
  { id: 'tactical', name: 'Tactical', emoji: '🧠', color: '#AF52DE', intensityWeight: 0.6 },
  { id: 'match', name: 'Match', emoji: '🏆', color: '#FF3B30', intensityWeight: 1.2 },
  { id: 'gym', name: 'Gym', emoji: '🏋️', color: '#34C759', intensityWeight: 0.9 },
  { id: 'mobility', name: 'Mobility', emoji: '🧘', color: '#5AC8FA', intensityWeight: 0.3 },
  { id: 'recovery', name: 'Recovery', emoji: '💆', color: '#8E8E93', intensityWeight: 0.2 },
  { id: 'rest', name: 'Rest', emoji: '😴', color: '#636366', intensityWeight: 0.0 },
];

export const DEFAULT_GOAL_OPTIONS = [
  { id: 'performance', label: 'Performance', description: 'Peak on match days' },
  { id: 'strength', label: 'Strength', description: 'Build power and resilience' },
  { id: 'recovery', label: 'Recovery', description: 'Prevent injury, stay fresh' },
  { id: 'balance', label: 'Balance', description: 'A bit of everything' },
] as const;

export const SPORT_SUGGESTIONS = [
  'Football',
  'Basketball',
  'Floorball',
  'Hockey',
  'Volleyball',
  'Rugby',
  'Handball',
  'Tennis',
  'Other',
];
