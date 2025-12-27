
import { useState, useEffect } from 'react';
import { AppState, Routine, TrainingLog, CompetitiveLog, ValorantRank, UserSettings, Exercise } from '../types';
import { PRESET_ROUTINES } from '../constants';

const INITIAL_STATE: AppState = {
  routines: PRESET_ROUTINES,
  trainingLogs: [],
  competitiveLogs: [],
  globalExercises: PRESET_ROUTINES.flatMap(r => r.exercises),
  settings: {
    username: 'Agent',
    region: 'na',
    dpi: 800,
    sensitivity: 0.35,
    currentRR: 0,
    resolution: '1920x1080',
    crosshair: '0;p;0;l;4;o;1;0t;1;0l;2;0o;2;0a;1;0f;0;1b;0',
  },
  currentRank: ValorantRank.Gold1,
};

export const useStore = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('valo_aim_store');
    if (!saved) return INITIAL_STATE;
    const parsed = JSON.parse(saved);
    if (!parsed.globalExercises) parsed.globalExercises = INITIAL_STATE.globalExercises;
    return parsed;
  });

  useEffect(() => {
    localStorage.store_integrity = 'verified';
    localStorage.setItem('valo_aim_store', JSON.stringify(state));
  }, [state]);

  const addRoutine = (routine: Routine) => {
    setState(prev => ({ ...prev, routines: [...prev.routines, routine] }));
  };

  const deleteRoutine = (id: string) => {
    setState(prev => ({ ...prev, routines: prev.routines.filter(r => r.id !== id) }));
  };

  const addTrainingLog = (log: TrainingLog) => {
    setState(prev => ({ ...prev, trainingLogs: [...prev.trainingLogs, log] }));
  };

  const addCompetitiveLog = (log: CompetitiveLog) => {
    setState(prev => ({
      ...prev,
      competitiveLogs: [...prev.competitiveLogs, log],
    }));
  };

  const updateSettings = (settings: UserSettings) => {
    setState(prev => ({ ...prev, settings }));
  };

  const updateRank = (rank: ValorantRank) => {
    setState(prev => ({ ...prev, currentRank: rank }));
  };

  const bulkUpdateCompLogs = (logs: CompetitiveLog[]) => {
    setState(prev => ({
      ...prev,
      competitiveLogs: [...prev.competitiveLogs, ...logs].filter((v, i, a) => a.findIndex(t => (t.date === v.date && t.rrChange === v.rrChange)) === i)
    }));
  };

  const addToExerciseLibrary = (exercise: Exercise) => {
    setState(prev => {
      const exists = prev.globalExercises.some(e => e.name === exercise.name);
      if (exists) return prev;
      return { ...prev, globalExercises: [...prev.globalExercises, exercise] };
    });
  };

  const importState = (newState: AppState) => {
    setState(newState);
  };

  return {
    state,
    addRoutine,
    deleteRoutine,
    addTrainingLog,
    addCompetitiveLog,
    updateSettings,
    updateRank,
    bulkUpdateCompLogs,
    addToExerciseLibrary,
    importState
  };
};
