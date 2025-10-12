/**
 * Superhero Equipment System
 *
 * Each BEFAST letter corresponds to a unique piece of superhero equipment.
 * Players unlock regular versions by completing games, and flawless versions by perfect performance.
 */

import { GogglesIcon, CapeIcon, BootsIcon } from '../components/Icons';
import type React from 'react';

export interface EquipmentPiece {
  id: string;
  name: string;
  description: string;
  letter: 'B' | 'E' | 'F' | 'A' | 'S' | 'T';
  icon: string;
  color: string;
  gameType: string;

  // Visual properties
  regularEmoji: string;  // Regular version emoji (fallback)
  flawlessEmoji: string; // Flawless/shiny version emoji (fallback)

  // Icon components for SVG rendering
  IconComponent?: React.FC<{ size?: number; color?: string }>;
  FlawlessIconComponent?: React.FC<{ size?: number; color?: string }>;

  // Unlock requirements
  regularRequirement: string;
  flawlessRequirement: string;
}

export interface PlayerEquipment {
  // Track which equipment pieces are unlocked (regular versions)
  unlockedEquipment: string[];

  // Track which equipment pieces have flawless versions
  flawlessEquipment: string[];
}

// Define all 3 superhero equipment pieces (visually changeable)
// Only includes equipment with visual sprite combinations
export const SUPERHERO_EQUIPMENT: EquipmentPiece[] = [
  {
    id: 'balance_boots',
    name: 'Balance Boots',
    description: 'Superhero boots that help you stay steady',
    letter: 'B',
    icon: 'boots',
    color: '#FF6B6B',
    gameType: 'balance_challenge',
    regularEmoji: 'boots',
    flawlessEmoji: 'boots-flawless',
    IconComponent: BootsIcon,
    FlawlessIconComponent: BootsIcon,
    regularRequirement: 'Complete the Balance Challenge',
    flawlessRequirement: 'Complete Balance Challenge without any wobbles',
  },
  {
    id: 'vision_goggles',
    name: 'Vision Goggles',
    description: 'Special goggles that detect vision problems',
    letter: 'E',
    icon: 'goggles',
    color: '#4FA3F7',
    gameType: 'eyes_challenge',
    regularEmoji: 'goggles',
    flawlessEmoji: 'goggles-flawless',
    IconComponent: GogglesIcon,
    FlawlessIconComponent: GogglesIcon,
    regularRequirement: 'Complete the Eyes Challenge',
    flawlessRequirement: 'Clear all hazards without missing any',
  },
  {
    id: 'hero_cape',
    name: 'Hero Cape',
    description: 'The ultimate superhero cape for emergency response',
    letter: 'T',
    icon: 'cape',
    color: '#FFCA28',
    gameType: 'time_challenge',
    regularEmoji: 'cape',
    flawlessEmoji: 'cape-flawless',
    IconComponent: CapeIcon,
    FlawlessIconComponent: CapeIcon,
    regularRequirement: 'Complete the Time Challenge',
    flawlessRequirement: 'Find phone and call 911 in under 10 seconds',
  },
];

// Helper functions
export const getEquipmentByLetter = (letter: string): EquipmentPiece | undefined => {
  return SUPERHERO_EQUIPMENT.find(e => e.letter === letter);
};

export const getEquipmentById = (id: string): EquipmentPiece | undefined => {
  return SUPERHERO_EQUIPMENT.find(e => e.id === id);
};

export const getEquipmentByGameType = (gameType: string): EquipmentPiece | undefined => {
  return SUPERHERO_EQUIPMENT.find(e => e.gameType === gameType);
};

export const isEquipmentUnlocked = (equipment: PlayerEquipment, equipmentId: string): boolean => {
  return equipment.unlockedEquipment.includes(equipmentId);
};

export const isEquipmentFlawless = (equipment: PlayerEquipment, equipmentId: string): boolean => {
  return equipment.flawlessEquipment.includes(equipmentId);
};

export const getUnlockedCount = (equipment: PlayerEquipment): number => {
  return equipment.unlockedEquipment.length;
};

export const getFlawlessCount = (equipment: PlayerEquipment): number => {
  return equipment.flawlessEquipment.length;
};

export const getSuperheroProgress = (equipment: PlayerEquipment): number => {
  // Progress is percentage of equipment unlocked
  return Math.round((equipment.unlockedEquipment.length / SUPERHERO_EQUIPMENT.length) * 100);
};

export const getSuperheroTitle = (equipment: PlayerEquipment): string => {
  const count = equipment.unlockedEquipment.length;

  if (count === 0) return 'Kid in Training';
  if (count === 1) return 'Rookie Hero';
  if (count === 2) return 'Elite Hero';
  if (count === 3) {
    // Check if all are flawless
    if (equipment.flawlessEquipment.length === 3) {
      return 'LEGENDARY SUPERHERO';
    }
    return 'STROKE SUPERHERO';
  }

  return 'Hero';
};

// Create default player equipment
export const createDefaultEquipment = (): PlayerEquipment => ({
  unlockedEquipment: [],
  flawlessEquipment: [],
});

// Unlock equipment piece
export const unlockEquipment = (
  equipment: PlayerEquipment,
  equipmentId: string,
  isFlawless: boolean = false
): PlayerEquipment => {
  const updated = { ...equipment };

  // Add to unlocked if not already there
  if (!updated.unlockedEquipment.includes(equipmentId)) {
    updated.unlockedEquipment.push(equipmentId);
  }

  // Add to flawless if applicable
  if (isFlawless && !updated.flawlessEquipment.includes(equipmentId)) {
    updated.flawlessEquipment.push(equipmentId);
  }

  return updated;
};

// Get equipment display emoji (flawless if unlocked, otherwise regular)
export const getEquipmentEmoji = (
  equipmentPiece: EquipmentPiece,
  equipment: PlayerEquipment
): string => {
  if (isEquipmentFlawless(equipment, equipmentPiece.id)) {
    return equipmentPiece.flawlessEmoji;
  }
  return equipmentPiece.regularEmoji;
};
