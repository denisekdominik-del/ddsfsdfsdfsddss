import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import type { AppState, AthleteProfile, SessionType, TrainingSession, NotificationPreference } from '@/types';
import { DEFAULT_SESSION_TYPES } from '@/constants/defaults';
import { loadState, saveState } from '@/services/storage';

interface StoreContextValue {
  state: AppState;
  ready: boolean;
  setProfile: (p: AthleteProfile) => Promise<void>;
  updateProfile: (patch: Partial<AthleteProfile>) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  addSession: (s: TrainingSession) => Promise<void>;
  updateSession: (id: string, patch: Partial<TrainingSession>) => Promise<void>;
  removeSession: (id: string) => Promise<void>;
  replaceWeekSessions: (weekStart: string, sessions: TrainingSession[]) => Promise<void>;
  addSessionType: (t: SessionType) => Promise<void>;
  updateSessionType: (id: string, patch: Partial<SessionType>) => Promise<void>;
  removeSessionType: (id: string) => Promise<void>;
  reorderSessionTypes: (ids: string[]) => Promise<void>;
  setNotificationPref: (pref: NotificationPreference) => Promise<void>;
  resetAll: () => Promise<void>;
}

const initialState: AppState = {
  profile: null,
  sessionTypes: DEFAULT_SESSION_TYPES,
  sessions: [],
  notifications: [],
  onboardingComplete: false,
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function TrainingStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadState().then((loaded) => {
      if (!mounted) return;
      if (loaded) {
        setState({
          ...initialState,
          ...loaded,
          sessionTypes: loaded.sessionTypes?.length ? loaded.sessionTypes : DEFAULT_SESSION_TYPES,
        });
      }
      setReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback(async (next: AppState) => {
    setState(next);
    await saveState(next);
  }, []);

  const setProfile = useCallback(
    async (profile: AthleteProfile) => {
      await persist({ ...state, profile });
    },
    [state, persist],
  );

  const updateProfile = useCallback(
    async (patch: Partial<AthleteProfile>) => {
      if (!state.profile) return;
      await persist({ ...state, profile: { ...state.profile, ...patch } });
    },
    [state, persist],
  );

  const completeOnboarding = useCallback(async () => {
    await persist({ ...state, onboardingComplete: true });
  }, [state, persist]);

  const addSession = useCallback(
    async (s: TrainingSession) => {
      await persist({ ...state, sessions: [...state.sessions, s] });
    },
    [state, persist],
  );

  const updateSession = useCallback(
    async (id: string, patch: Partial<TrainingSession>) => {
      const sessions = state.sessions.map((s) => (s.id === id ? { ...s, ...patch } : s));
      await persist({ ...state, sessions });
    },
    [state, persist],
  );

  const removeSession = useCallback(
    async (id: string) => {
      await persist({ ...state, sessions: state.sessions.filter((s) => s.id !== id) });
    },
    [state, persist],
  );

  const replaceWeekSessions = useCallback(
    async (weekStart: string, sessions: TrainingSession[]) => {
      const weekStartTs = new Date(weekStart).getTime();
      const weekEndTs = weekStartTs + 7 * 24 * 60 * 60 * 1000;
      const kept = state.sessions.filter((s) => {
        const t = new Date(s.date).getTime();
        if (t >= weekStartTs && t < weekEndTs) {
          return s.source === 'user';
        }
        return true;
      });
      await persist({ ...state, sessions: [...kept, ...sessions] });
    },
    [state, persist],
  );

  const addSessionType = useCallback(
    async (t: SessionType) => {
      await persist({ ...state, sessionTypes: [...state.sessionTypes, t] });
    },
    [state, persist],
  );

  const updateSessionType = useCallback(
    async (id: string, patch: Partial<SessionType>) => {
      const sessionTypes = state.sessionTypes.map((t) => (t.id === id ? { ...t, ...patch } : t));
      await persist({ ...state, sessionTypes });
    },
    [state, persist],
  );

  const removeSessionType = useCallback(
    async (id: string) => {
      await persist({ ...state, sessionTypes: state.sessionTypes.filter((t) => t.id !== id) });
    },
    [state, persist],
  );

  const reorderSessionTypes = useCallback(
    async (ids: string[]) => {
      const map = new Map(state.sessionTypes.map((t) => [t.id, t]));
      const reordered = ids.map((id) => map.get(id)).filter((t): t is SessionType => !!t);
      await persist({ ...state, sessionTypes: reordered });
    },
    [state, persist],
  );

  const setNotificationPref = useCallback(
    async (pref: NotificationPreference) => {
      const others = state.notifications.filter((n) => n.typeId !== pref.typeId);
      await persist({ ...state, notifications: [...others, pref] });
    },
    [state, persist],
  );

  const resetAll = useCallback(async () => {
    await persist(initialState);
  }, [persist]);

  const value = useMemo<StoreContextValue>(
    () => ({
      state,
      ready,
      setProfile,
      updateProfile,
      completeOnboarding,
      addSession,
      updateSession,
      removeSession,
      replaceWeekSessions,
      addSessionType,
      updateSessionType,
      removeSessionType,
      reorderSessionTypes,
      setNotificationPref,
      resetAll,
    }),
    [
      state,
      ready,
      setProfile,
      updateProfile,
      completeOnboarding,
      addSession,
      updateSession,
      removeSession,
      replaceWeekSessions,
      addSessionType,
      updateSessionType,
      removeSessionType,
      reorderSessionTypes,
      setNotificationPref,
      resetAll,
    ],
  );

  return React.createElement(StoreContext.Provider, { value }, children);
}

export function useTrainingStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useTrainingStore must be used within TrainingStoreProvider');
  return ctx;
}
