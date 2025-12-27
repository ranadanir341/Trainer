
import { AimFocus, Routine, ValorantRank } from './types';

export const VALORANT_RANKS = Object.values(ValorantRank);
export const AIM_FOCUS_TYPES = Object.values(AimFocus);

export const PRESET_ROUTINES: Routine[] = [
  {
    id: 'preset-beginner',
    name: 'Foundation Builder',
    description: 'Perfect for Iron to Silver players focusing on basics.',
    isPreset: true,
    exercises: [
      {
        id: 'ex1',
        name: 'Static Clicks',
        description: 'Take your time, focus on straight lines between targets.',
        duration: 60,
        reps: 3,
        focusType: AimFocus.Flicking,
      },
      {
        id: 'ex2',
        name: 'Smooth Tracking',
        description: 'Track the target without jittering.',
        duration: 60,
        reps: 2,
        focusType: AimFocus.Tracking,
      },
    ],
  },
  {
    id: 'preset-advanced',
    name: 'High Elo Mastery',
    description: 'Intense micro-corrections and speed for Diamond+.',
    isPreset: true,
    exercises: [
      {
        id: 'ex3',
        name: 'Micro-Click Precision',
        description: 'Very small targets, high speed required.',
        duration: 45,
        reps: 5,
        focusType: AimFocus.MicroAdjustment,
      },
      {
        id: 'ex4',
        name: 'Reactive Tracking Extra',
        description: 'Target changes direction instantly.',
        duration: 60,
        reps: 3,
        focusType: AimFocus.Tracking,
      },
    ],
  },
];
