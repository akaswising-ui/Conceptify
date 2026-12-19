import type { Course } from "./data";

export type StudySession = { id: string; category: "Math" | "Coding" | "Lang" | "Science" | "School"; seconds: number; date: string };
export type AppState = {
  studentName: string;
  language: "English" | "Hindi";
  board: string;
  schoolClass: string;
  subject: string;
  dailyGoalMinutes: number;
  notifications: boolean;
  soundEffects: boolean;
  xp: number;
  completedLessons: string[];
  completedChallenges: string[];
  sessions: StudySession[];
  savedCourses: string[];
  joinDate: string;
};

const KEY = "vidyadost.state.v2";

export const initialState: AppState = {
  studentName: "Student Name",
  language: "English",
  board: "CBSE",
  schoolClass: "Class 7",
  subject: "Mathematics",
  dailyGoalMinutes: 30,
  notifications: true,
  soundEffects: false,
  xp: 0,
  completedLessons: [],
  completedChallenges: [],
  sessions: [],
  savedCourses: [],
  joinDate: new Date().toISOString().slice(0, 10)
};

export function loadState(): AppState {
  try {
    const stored = localStorage.getItem(KEY);
    if (!stored) return initialState;
    const parsed = JSON.parse(stored) as Partial<AppState>;
    return { ...initialState, ...parsed };
  } catch {
    return initialState;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Could not persist Vidyadost state", error);
  }
}

export function courseProgress(course: Course, completedLessons: string[]): number {
  if (course.lessons <= 0) return 0;
  const completed = completedLessons.filter(id => id.startsWith(course.id + ":")).length;
  return Math.min(100, Math.round((completed / course.lessons) * 100));
}

export function currentStreak(sessions: StudySession[]): number {
  const days = new Set(sessions.filter(s => s.seconds > 0).map(s => s.date));
  let streak = 0;
  const day = new Date();
  while (days.has(day.toISOString().slice(0, 10))) {
    streak += 1;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}