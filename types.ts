
export enum AimFocus {
  Flicking = 'Flicking',
  Tracking = 'Tracking',
  MicroAdjustment = 'Micro-adjustment',
  CrosshairPlacement = 'Crosshair Placement',
  ReactionTime = 'Reaction Time',
  Strafing = 'Strafing',
  TargetSwitching = 'Target Switching',
  Movement = 'Movement',
}

export interface Exercise {
  id: string;
  name: string;
  description: string;
  duration: number; // in seconds
  reps: number;
  focusType: AimFocus;
  mediaUrl?: string;
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  exercises: Exercise[];
  isPreset?: boolean;
}

export interface TrainingLog {
  id: string;
  date: string;
  routineId: string;
  routineName: string;
  timeSpent: number;
  exercisesCompleted: string[];
  notes: string;
  sessionRating: number;
}

export interface AgentStat {
  name: string;
  matches: number;
  winRate: number;
  kd: number;
}

export interface PlayerStats {
  kdRatio: number;
  headshotPercentage: number;
  winPercentage: number;
  avgDamagePerRound: number;
  topAgents: AgentStat[];
}

export interface UserSettings {
  username: string;
  riotId?: string;
  region: string;
  currentRR: number; // Exact RR value
  compStats?: PlayerStats;
  swiftplayStats?: PlayerStats;
  lastSynced?: string;
  dpi: number;
  sensitivity: number;
  // Fix: Added missing properties used in INITIAL_STATE and profile settings
  resolution?: string;
  crosshair?: string;
}

export enum ValorantRank {
  Unranked = 'Unranked',
  Iron1 = 'Iron 1', Iron2 = 'Iron 2', Iron3 = 'Iron 3',
  Bronze1 = 'Bronze 1', Bronze2 = 'Bronze 2', Bronze3 = 'Bronze 3',
  Silver1 = 'Silver 1', Silver2 = 'Silver 2', Silver3 = 'Silver 3',
  Gold1 = 'Gold 1', Gold2 = 'Gold 2', Gold3 = 'Gold 3',
  Platinum1 = 'Platinum 1', Platinum2 = 'Platinum 2', Platinum3 = 'Platinum 3',
  Diamond1 = 'Diamond 1', Diamond2 = 'Diamond 2', Diamond3 = 'Diamond 3',
  Ascendant1 = 'Ascendant 1', Ascendant2 = 'Ascendant 2', Ascendant3 = 'Ascendant 3',
  Immortal1 = 'Immortal 1', Immortal2 = 'Immortal 2', Immortal3 = 'Immortal 3',
  Radiant = 'Radiant',
}

export interface CompetitiveLog {
  id: string;
  date: string;
  rank: ValorantRank;
  matchesPlayed: number;
  wins: number;
  losses: number;
  rrChange: number;
  notes: string;
}

export interface AppState {
  routines: Routine[];
  trainingLogs: TrainingLog[];
  competitiveLogs: CompetitiveLog[];
  globalExercises: Exercise[];
  settings: UserSettings;
  currentRank: ValorantRank;
}
