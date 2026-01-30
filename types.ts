
export interface Meal {
  id: string;
  name: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  timestamp: string;
  date: string;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  imageUrl: string;
}

export interface UserProfile {
  name: string;
  goalCalories: number;
  streakDays: number;
  memberSince: string;
  avatarUrl: string;
  waterGoal: number;
  waterIntake: number;
}

export enum AppScreen {
  SPLASH = 'splash',
  DASHBOARD = 'dashboard',
  CAMERA = 'camera',
  RESULT = 'result',
  PROFILE = 'profile',
  HISTORY = 'history',
  STATS = 'stats'
}
