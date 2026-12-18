import { Inject, Injectable } from '@angular/core';
import { CLOCK, Clock } from '../../../core/technical/clock';
import { ID_GENERATOR, IdGenerator } from '../../../core/technical/id-generator';
import { dateKey } from '../domain/date.utils';
import { Category, CreateTodoInput, Period, Todo, TodoScheduleInput } from '../domain/todo.model';
import { TODO_REPOSITORY, TodoRepository } from '../data-access/todo-repository';
import { isValidSchedule } from '../domain/todo.rules';

@Injectable({ providedIn: 'root' })
export class TodoFacade {
  todos: Todo[] = [];
  selectedPeriod: Period = 'today';
  selectedCategory: Category | 'All' = 'All';
  errorMessage = '';

  constructor(
    @Inject(TODO_REPOSITORY) private readonly repository: TodoRepository,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(ID_GENERATOR) private readonly ids: IdGenerator,
  ) {}

  get todayKey(): string {
    return dateKey(this.clock.now());
  }

  get openTodos(): Todo[] {
    return this.todos.filter((todo) => !todo.completedAt);
  }

  countForPeriod(period: Period): number {
    return this.openTodos.filter((todo) => todo.period === period).length;
  }

  countForCategory(category: Category): number {
    return this.openTodos.filter((todo) => todo.category === category).length;
  }

  selectPeriod(period: Period): void {
    this.selectedPeriod = period;
    this.selectedCategory = 'All';
  }

  async load(): Promise<void> {
    try {
      this.todos = await this.repository.getAll();
      this.errorMessage = '';
    } catch (error) {
      this.reportError('Unable to load saved todos.', error);
    }
  }

  async add(input: CreateTodoInput): Promise<boolean> {
    const title = input.title.trim();
    if (!title) return false;
    const now = this.clock.now().toISOString();
    const todo: Todo = {
      id: this.ids.create(),
      title,
      category: input.category,
      period: input.period,
      createdAt: now,
      assignedAt: now,
      plannedDate: input.plannedDate,
      allDay: input.allDay,
      startTime: input.startTime,
      endTime: input.endTime,
      completedAt: null,
    };
    if (!isValidSchedule(todo.plannedDate, todo)) {
      this.errorMessage = 'Choose an all-day activity or a valid start and end time.';
      return false;
    }

    try {
      await this.repository.create(todo);
      this.todos = [todo, ...this.todos];
      this.selectedPeriod = input.period;
      this.selectedCategory = 'All';
      this.errorMessage = '';
      return true;
    } catch (error) {
      this.reportError('Unable to save this todo.', error);
      return false;
    }
  }

  async move(id: string, period: Period): Promise<void> {
    const todo = this.findTodo(id);
    if (!todo || todo.period === period) return;
    await this.update({ ...todo, period, assignedAt: this.clock.now().toISOString() }, 'Unable to move this todo.');
  }

  async setPlannedDate(id: string, plannedDate: string | null): Promise<void> {
    const todo = this.findTodo(id);
    if (!todo || todo.plannedDate === plannedDate) return;
    await this.update({
      ...todo,
      plannedDate,
      allDay: plannedDate !== null,
      startTime: null,
      endTime: null,
    }, 'Unable to update this todo date.');
  }

  async setSchedule(id: string, schedule: TodoScheduleInput): Promise<void> {
    const todo = this.findTodo(id);
    if (!todo || !todo.plannedDate) return;
    if (!isValidSchedule(todo.plannedDate, schedule)) {
      this.errorMessage = 'Choose an all-day activity or a valid start and end time.';
      return;
    }
    await this.update({ ...todo, ...schedule }, 'Unable to update this activity time.');
  }

  async toggleComplete(id: string): Promise<void> {
    const todo = this.findTodo(id);
    if (!todo) return;
    await this.update({
      ...todo,
      completedAt: todo.completedAt ? null : this.clock.now().toISOString(),
    }, 'Unable to update this todo.');
  }

  async delete(id: string): Promise<void> {
    try {
      await this.repository.delete(id);
      this.todos = this.todos.filter((todo) => todo.id !== id);
      this.errorMessage = '';
    } catch (error) {
      this.reportError('Unable to delete this todo.', error);
    }
  }

  private async update(todo: Todo, message: string): Promise<void> {
    try {
      await this.repository.update(todo);
      this.todos = this.todos.map((item) => item.id === todo.id ? todo : item);
      this.errorMessage = '';
    } catch (error) {
      this.reportError(message, error);
    }
  }

  private findTodo(id: string): Todo | undefined {
    return this.todos.find((todo) => todo.id === id);
  }

  private reportError(message: string, error: unknown): void {
    this.errorMessage = message;
    console.error(message, error);
  }
}
