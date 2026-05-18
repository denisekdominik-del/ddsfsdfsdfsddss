export type AccentColor = 'blue' | 'green' | 'orange' | 'red' | 'purple' | 'yellow';

export type Goal = 'performance' | 'strength' | 'recovery' | 'balance';

export interface AthleteProfile {
  name: string;
  sport: string;
  position: string;
  goal: Goal;
  fitnessLevel: 1 | 2 | 3 | 4 | 5;
  accent: AccentColor;
}

export interface SessionType {
  id: string;
  name: string;
  emoji: string;
  color: string;
  intensityWeight: number;
}

export interface Exercise {
  name: string;
  sets?: number;
  reps?: string;
  rest?: string;
  notes?: string;
}

export interface TrainingSession {
  id: string;
  date: string;
  typeId: string;
  name: string;
  duration: number;
  intensity: 1 | 2 | 3 | 4 | 5;
  exercises: Exercise[];
  notes?: string;
  completed: boolean;
  source: 'user' | 'ai';
}

export interface WeekPlan {
  weekStartDate: string;
  sessions: TrainingSession[];
}

export interface NotificationPreference {
  typeId: string;
  enabled: boolean;
  reminderMinutesBefore: number;
}

export interface AppState {
  profile: AthleteProfile | null;
  sessionTypes: SessionType[];
  sessions: TrainingSession[];
  notifications: NotificationPreference[];
  onboardingComplete: boolean;
}

export interface AIDay {
  day: string;
  sessions: {
    name: string;
    type: string;
    duration: number;
    intensity: number;
    exercises: Exercise[];
  }[];
}

export interface AIPlanResponse {
  days: AIDay[];
}
