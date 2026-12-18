import { Category, Period, Todo, TodoScheduleInput } from './todo.model';
import { dateFromKey, dateKey, startOfWeek } from './date.utils';

const ATTENTION_AGE_DAYS: Record<Period, number> = {
  backlog: 30,
  today: 1,
  week: 7,
  month: 30,
  year: 365,
};

const CATEGORY_ICONS: Record<Category, string> = {
  'Self-improvement': '✳',
  Financials: '↗',
  Administrative: '▤',
  Home: '⌂',
  Social: '♡',
  Sport: '◉',
  General: '✦',
};

export function ageInCurrentList(todo: Todo, now: Date): number {
  const assigned = new Date(todo.assignedAt);
  return Math.max(0, Math.floor((now.getTime() - assigned.getTime()) / 86_400_000));
}

export function needsAttention(todo: Todo, today: string, now: Date): boolean {
  if (todo.plannedDate && todo.plannedDate < today) return true;
  return ageInCurrentList(todo, now) >= ATTENTION_AGE_DAYS[todo.period];
}

export function attentionLabel(todo: Todo, today: string): string {
  return todo.plannedDate && todo.plannedDate < today ? 'Past due' : 'Needs a look';
}

export function ageLabel(todo: Todo, now: Date): string {
  const age = ageInCurrentList(todo, now);
  if (age <= 0) return 'Added today';
  return `In this list ${age} day${age === 1 ? '' : 's'}`;
}

export function periodLabel(period: Period): string {
  return {
    backlog: 'Someday',
    today: 'Today',
    week: 'This week',
    month: 'This month',
    year: 'This year',
  }[period];
}

export function periodHint(period: Period): string {
  return {
    backlog: 'No rush',
    today: 'One thing at a time',
    week: 'The next seven days',
    month: 'A little further out',
    year: 'Big-picture plans',
  }[period];
}

export function categoryIcon(category: Category): string {
  return CATEGORY_ICONS[category];
}

export function categoryClass(category: Category): string {
  return category.toLowerCase().replace(/[^a-z]+/g, '-');
}

export function periodForDate(key: string, today: Date): Period {
  const target = dateFromKey(key);
  const todayKey = dateKey(today);
  if (key === todayKey) return 'today';

  const weekStart = startOfWeek(today);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  if (target >= weekStart && target < weekEnd) return 'week';
  if (target.getFullYear() === today.getFullYear() && target.getMonth() === today.getMonth()) return 'month';
  if (target.getFullYear() === today.getFullYear()) return 'year';
  return 'backlog';
}

export function isValidSchedule(
  plannedDate: string | null,
  schedule: TodoScheduleInput,
): boolean {
  if (!plannedDate) {
    return !schedule.allDay && schedule.startTime === null && schedule.endTime === null;
  }
  if (schedule.allDay) return schedule.startTime === null && schedule.endTime === null;
  return Boolean(
    schedule.startTime
      && schedule.endTime
      && isTime(schedule.startTime)
      && isTime(schedule.endTime)
      && schedule.startTime < schedule.endTime,
  );
}

function isTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
