import { PlayerEquipment } from './SuperheroEquipment';

export interface PlayerProfile {
  name: string;
  address?: string;
  phone?: string;
  avatarId: string;
  totalPoints: number;
  badgesEarned: string[];
  currentLevel: number;
  gameScores: Record<string, number>;
  streakDays: number;
  lastPlayedDate: string;
  equipment: PlayerEquipment;
}

export const createDefaultProfile = (): PlayerProfile => ({
  name: '',
  avatarId: 'sam',
  totalPoints: 0,
  badgesEarned: [],
  currentLevel: 1,
  gameScores: {},
  streakDays: 0,
  lastPlayedDate: new Date().toISOString(),
  equipment: {
    unlockedEquipment: [],
    flawlessEquipment: [],
  },
});

export const calculateLevel = (points: number): number => {
  return Math.floor(points / 100) + 1;
};

export const getProgressToNextLevel = (points: number): number => {
  return points % 100;
};
