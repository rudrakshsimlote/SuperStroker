export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requiredPoints: number;
  gameType: string;
}

export const getAllBadges = (): Badge[] => [
  // Face Detective Badges
  {
    id: 'face_rookie',
    name: 'Face Rookie',
    description: 'Completed first Face Detective game',
    icon: '🔍',
    requiredPoints: 0,
    gameType: 'face_detective',
  },
  {
    id: 'face_detective',
    name: 'Face Detective',
    description: 'Identified 10 stroke symptoms correctly',
    icon: '🕵️',
    requiredPoints: 100,
    gameType: 'face_detective',
  },
  {
    id: 'face_master',
    name: 'Face Master',
    description: 'Perfect score on Face Detective',
    icon: '⭐',
    requiredPoints: 300,
    gameType: 'face_detective',
  },

  // Balance Challenge Badges
  {
    id: 'balance_beginner',
    name: 'Balance Beginner',
    description: 'Completed first Balance Challenge',
    icon: '🏃',
    requiredPoints: 0,
    gameType: 'balance_challenge',
  },
  {
    id: 'balance_master',
    name: 'Balance Master',
    description: 'Maintained balance for 30 seconds',
    icon: '🤸',
    requiredPoints: 150,
    gameType: 'balance_challenge',
  },

  // Time Attack Badges
  {
    id: 'quick_caller',
    name: 'Quick Caller',
    description: 'Called 911 in under 5 seconds',
    icon: '📞',
    requiredPoints: 50,
    gameType: 'time_attack',
  },
  {
    id: 'time_hero',
    name: 'Time Hero',
    description: 'Perfect score on Time Attack',
    icon: '⏱️',
    requiredPoints: 200,
    gameType: 'time_attack',
  },

  // Overall Badges
  {
    id: 'stroke_sidekick',
    name: 'Stroke Sidekick',
    description: 'Earned 100 total points',
    icon: '🦸',
    requiredPoints: 100,
    gameType: 'overall',
  },
  {
    id: 'stroke_hero',
    name: 'Stroke Hero',
    description: 'Earned 500 total points',
    icon: '🦸‍♂️',
    requiredPoints: 500,
    gameType: 'overall',
  },
  {
    id: 'stroke_legend',
    name: 'Stroke Legend',
    description: 'Earned 1000 total points',
    icon: '🏆',
    requiredPoints: 1000,
    gameType: 'overall',
  },

  // Streak Badges
  {
    id: 'daily_streak_3',
    name: '3-Day Streak',
    description: 'Played for 3 days in a row',
    icon: '🔥',
    requiredPoints: 0,
    gameType: 'streak',
  },
  {
    id: 'daily_streak_7',
    name: '7-Day Streak',
    description: 'Played for 7 days in a row',
    icon: '🔥🔥',
    requiredPoints: 0,
    gameType: 'streak',
  },

  // Special Achievement Badges
  {
    id: 'lightning_caller',
    name: 'Lightning Caller',
    description: 'Called 911 in under 10 seconds',
    icon: '⚡',
    requiredPoints: 0,
    gameType: 'time_attack_special',
  },
  {
    id: 'speed_demon',
    name: 'Speed Demon',
    description: 'Called 911 in under 5 seconds',
    icon: '🚀',
    requiredPoints: 0,
    gameType: 'time_attack_special',
  },
  {
    id: 'perfect_balance',
    name: 'Perfect Balance',
    description: 'Completed Balance Challenge without any wobbles',
    icon: '🎯',
    requiredPoints: 0,
    gameType: 'balance_special',
  },
  {
    id: 'eagle_eye',
    name: 'Eagle Eye',
    description: 'Perfect score on Face Detective with no mistakes',
    icon: '🦅',
    requiredPoints: 0,
    gameType: 'face_special',
  },
  {
    id: 'safety_champion',
    name: 'Safety Champion',
    description: 'Cleared all clutter hazards perfectly',
    icon: '🛡️',
    requiredPoints: 0,
    gameType: 'eyes_special',
  },
  {
    id: 'super_catcher',
    name: 'Super Catcher',
    description: 'Caught all spoons without missing any',
    icon: '🥄',
    requiredPoints: 0,
    gameType: 'arms_special',
  },
  {
    id: 'communication_pro',
    name: 'Communication Pro',
    description: 'Perfect speech challenge completion',
    icon: '🗣️',
    requiredPoints: 0,
    gameType: 'speech_special',
  },
  {
    id: 'grandma_savior',
    name: "Grandma's Savior",
    description: 'Completed the full story mode',
    icon: '💖',
    requiredPoints: 0,
    gameType: 'story_complete',
  },

  // Superhero Equipment Badges (Regular)
  {
    id: 'balance_boots_earned',
    name: 'Balance Boots',
    description: 'Earned superhero boots from Balance Challenge',
    icon: '👢',
    requiredPoints: 0,
    gameType: 'equipment_balance',
  },
  {
    id: 'vision_goggles_earned',
    name: 'Vision Goggles',
    description: 'Earned vision goggles from Eyes Challenge',
    icon: '🥽',
    requiredPoints: 0,
    gameType: 'equipment_eyes',
  },
  {
    id: 'detective_mask_earned',
    name: 'Detective Mask',
    description: 'Earned detective mask from Face Detective',
    icon: '🎭',
    requiredPoints: 0,
    gameType: 'equipment_face',
  },
  {
    id: 'power_gloves_earned',
    name: 'Power Gloves',
    description: 'Earned power gloves from Arms Challenge',
    icon: '🧤',
    requiredPoints: 0,
    gameType: 'equipment_arms',
  },
  {
    id: 'communication_headset_earned',
    name: 'Communication Headset',
    description: 'Earned headset from Speech Challenge',
    icon: '🎧',
    requiredPoints: 0,
    gameType: 'equipment_speech',
  },
  {
    id: 'hero_cape_earned',
    name: 'Hero Cape',
    description: 'Earned hero cape from Time Challenge',
    icon: '🦸',
    requiredPoints: 0,
    gameType: 'equipment_time',
  },

  // Superhero Equipment Badges (Flawless)
  {
    id: 'balance_boots_flawless',
    name: 'Shiny Balance Boots',
    description: 'Perfect Balance Challenge - no wobbles!',
    icon: '✨👢',
    requiredPoints: 0,
    gameType: 'equipment_balance_flawless',
  },
  {
    id: 'vision_goggles_flawless',
    name: 'Shiny Vision Goggles',
    description: 'Cleared all hazards without missing any',
    icon: '✨🥽',
    requiredPoints: 0,
    gameType: 'equipment_eyes_flawless',
  },
  {
    id: 'detective_mask_flawless',
    name: 'Shiny Detective Mask',
    description: 'Perfect Face Detective score',
    icon: '✨🎭',
    requiredPoints: 0,
    gameType: 'equipment_face_flawless',
  },
  {
    id: 'power_gloves_flawless',
    name: 'Shiny Power Gloves',
    description: 'Caught all 10 spoons without dropping any',
    icon: '✨🧤',
    requiredPoints: 0,
    gameType: 'equipment_arms_flawless',
  },
  {
    id: 'communication_headset_flawless',
    name: 'Shiny Communication Headset',
    description: 'Perfect Speech Challenge completion',
    icon: '✨🎧',
    requiredPoints: 0,
    gameType: 'equipment_speech_flawless',
  },
  {
    id: 'hero_cape_flawless',
    name: 'Shiny Hero Cape',
    description: 'Called 911 in under 10 seconds',
    icon: '✨🦸',
    requiredPoints: 0,
    gameType: 'equipment_time_flawless',
  },

  // Ultimate Badges
  {
    id: 'full_superhero',
    name: 'Full Superhero Suit',
    description: 'Unlocked all 6 equipment pieces',
    icon: '🦸‍♂️',
    requiredPoints: 0,
    gameType: 'equipment_complete',
  },
  {
    id: 'legendary_superhero',
    name: 'LEGENDARY SUPERHERO',
    description: 'All equipment pieces are flawless!',
    icon: '⭐🦸⭐',
    requiredPoints: 0,
    gameType: 'equipment_all_flawless',
  },
];
