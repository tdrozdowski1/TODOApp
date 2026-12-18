export type Period = 'backlog' | 'today' | 'week' | 'month' | 'year';
export type StatsPeriod = 'day' | 'week' | 'month' | 'year';
export type Category =
  | 'Self-improvement'
  | 'Financials'
  | 'Administrative'
  | 'Home'
  | 'Social'
  | 'Sport'
  | 'General';

export interface Todo {
  id: string;
  title: string;
  category: Category;
  period: Period;
  createdAt: string;
  assignedAt: string;
  plannedDate: string | null;
  allDay: boolean;
  startTime: string | null;
  endTime: string | null;
  completedAt: string | null;
}

export interface CreateTodoInput {
  title: string;
  category: Category;
  period: Period;
  plannedDate: string | null;
  allDay: boolean;
  startTime: string | null;
  endTime: string | null;
}

export interface TodoScheduleInput {
  allDay: boolean;
  startTime: string | null;
  endTime: string | null;
}

export interface CalendarCell {
  key: string;
  day: number;
  inMonth: boolean;
  hasTodos: boolean;
  hasCompletions: boolean;
}

export const PERIODS: readonly Period[] = ['backlog', 'today', 'week', 'month', 'year'];

export const STATS_PERIODS: readonly StatsPeriod[] = ['day', 'week', 'month', 'year'];

export const CATEGORIES: readonly Category[] = [
  'Self-improvement',
  'Financials',
  'Administrative',
  'Home',
  'Social',
  'Sport',
  'General',
];
