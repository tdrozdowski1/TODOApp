import { CATEGORIES, PERIODS, Todo } from '../domain/todo.model';

export function parseStoredTodos(saved: string | null): Todo[] {
  if (!saved) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(saved);
  } catch (error) {
    throw new Error('Saved todos contain invalid JSON.', { cause: error });
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Saved todos must be a list.');
  }
  const todos: Todo[] = [];
  for (const item of parsed) {
    const todo = migrateTodo(item);
    if (!todo) throw new Error('Saved todos contain an invalid todo record.');
    todos.push(todo);
  }
  return todos;
}

export function serializeTodos(todos: Todo[]): string {
  return JSON.stringify(todos);
}

function migrateTodo(value: unknown): Todo | null {
  if (!value || typeof value !== 'object') return null;
  const todo = value as Partial<Todo>;
  if (typeof todo.id !== 'string'
    || typeof todo.title !== 'string'
    || !CATEGORIES.includes(todo.category as Todo['category'])
    || !PERIODS.includes(todo.period as Todo['period'])
    || typeof todo.createdAt !== 'string'
    || typeof todo.assignedAt !== 'string'
    || (typeof todo.plannedDate !== 'string' && todo.plannedDate !== null)
    || (typeof todo.completedAt !== 'string' && todo.completedAt !== null)) return null;

  const startTime = todo.startTime ?? null;
  const endTime = todo.endTime ?? null;
  const allDay = todo.allDay ?? (todo.plannedDate !== null && !startTime && !endTime);
  if (typeof allDay !== 'boolean'
    || (startTime !== null && (typeof startTime !== 'string' || !isTime(startTime)))
    || (endTime !== null && (typeof endTime !== 'string' || !isTime(endTime)))) return null;

  if (todo.plannedDate === null) {
    if (allDay || startTime !== null || endTime !== null) return null;
  } else if (allDay) {
    if (startTime !== null || endTime !== null) return null;
  } else if (startTime === null || endTime === null || startTime >= endTime) {
    return null;
  }

  return {
    id: todo.id,
    title: todo.title,
    category: todo.category as Todo['category'],
    period: todo.period as Todo['period'],
    createdAt: todo.createdAt,
    assignedAt: todo.assignedAt,
    plannedDate: todo.plannedDate,
    allDay,
    startTime,
    endTime,
    completedAt: todo.completedAt,
  };
}

function isTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
