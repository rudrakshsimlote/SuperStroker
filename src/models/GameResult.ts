export interface GameResult {
  gameType: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  pointsEarned: number;
  timeTaken: number; // milliseconds
  badgesEarned: string[];
  starsEarned?: number; // 0-3 stars
}

export const getAccuracy = (result: GameResult): number => {
  return result.totalQuestions > 0
    ? (result.correctAnswers / result.totalQuestions) * 100
    : 0;
};

export const isPerfect = (result: GameResult): boolean => {
  return result.correctAnswers === result.totalQuestions;
};

export const getPerformanceMessage = (result: GameResult): string => {
  const accuracy = getAccuracy(result);
  if (accuracy >= 90) return "Amazing! You're a true Stroke Superhero!";
  if (accuracy >= 75) return "Great job! You really know your stuff!";
  if (accuracy >= 60) return "Good work! Keep practicing!";
  return "Nice try! Want to play again?";
};

export const calculateStars = (result: GameResult): number => {
  const accuracy = getAccuracy(result);
  if (accuracy >= 90) return 3;
  if (accuracy >= 70) return 2;
  if (accuracy >= 50) return 1;
  return 0;
};
