import { CalendarCell, Category, Period, StatsPeriod, Todo } from '../domain/todo.model';
import { dateKey, startOfWeek } from '../domain/date.utils';
import { ageInCurrentList, needsAttention } from '../domain/todo.rules';

export function openTodos(todos: readonly Todo[]): Todo[] {
  return todos.filter((todo) => !todo.completedAt);
}

export function todosForPeriod(
  todos: readonly Todo[],
  period: Period,
  category: Category | 'All',
  today: string,
  now: Date,
): Todo[] {
  return openTodos(todos)
    .filter((todo) => todo.period === period)
    .filter((todo) => category === 'All' || todo.category === category)
    .sort((a, b) => Number(needsAttention(b, today, now)) - Number(needsAttention(a, today, now))
      || ageInCurrentList(b, now) - ageInCurrentList(a, now)
      || a.createdAt.localeCompare(b.createdAt));
}

export function calendarCells(
  todos: readonly Todo[],
  month: Date,
): CalendarCell[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayOffset = (first.getDay() + 6) % 7;
  const start = new Date(first);
  start.setDate(first.getDate() - mondayOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = dateKey(date);
    return {
      key,
      day: date.getDate(),
      inMonth: date.getMonth() === month.getMonth(),
      hasTodos: todos.some((todo) => todo.plannedDate === key && !todo.completedAt),
      hasCompletions: todos.some((todo) =>
        todo.completedAt && dateKey(new Date(todo.completedAt)) === key),
    };
  });
}

export function todosForDate(todos: readonly Todo[], key: string): Todo[] {
  return todos
    .filter((todo) => todo.plannedDate === key
      || (todo.completedAt && dateKey(new Date(todo.completedAt)) === key))
    .sort((a, b) => Number(Boolean(a.completedAt)) - Number(Boolean(b.completedAt))
      || a.title.localeCompare(b.title));
}

export function completedInRange(todos: readonly Todo[], start: string, end?: string): Todo[] {
  return todos
    .filter((todo): todo is Todo & { completedAt: string } => todo.completedAt !== null)
    .filter((todo) => {
      const key = dateKey(new Date(todo.completedAt));
      return key >= start && (!end || key < end);
    })
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}

export function statsRangeStart(period: StatsPeriod, now: Date): string {
  if (period === 'day') return dateKey(now);
  if (period === 'week') return dateKey(startOfWeek(now));
  if (period === 'month') return dateKey(new Date(now.getFullYear(), now.getMonth(), 1));
  return dateKey(new Date(now.getFullYear(), 0, 1));
}

export function thisWeekRange(now: Date): { start: string; end: string } {
  const startDate = startOfWeek(now);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 7);
  return { start: dateKey(startDate), end: dateKey(endDate) };
}

export function categoryCounts(todos: readonly Todo[], categories: readonly Category[]): Array<{ name: Category; count: number }> {
  return categories
    .map((name) => ({ name, count: todos.filter((todo) => todo.category === name).length }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
}
