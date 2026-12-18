import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { CLOCK, Clock } from '../../../../core/technical/clock';
import { TodoFormComponent } from '../../components/todo-form/todo-form.component';
import { TodoItemComponent } from '../../components/todo-item/todo-item.component';
import { TodoFacade } from '../../application/todo.facade';
import { calendarCells, todosForDate } from '../../application/todo-queries';
import { dateFromKey, dateKey, formatShortDate } from '../../domain/date.utils';
import { periodForDate } from '../../domain/todo.rules';
import { CreateTodoInput, Todo, TodoScheduleInput } from '../../domain/todo.model';

@Component({
  selector: 'app-calendar-page',
  standalone: true,
  imports: [CommonModule, TodoFormComponent, TodoItemComponent],
  templateUrl: './calendar-page.component.html',
})
export class CalendarPageComponent {
  showAddForm = false;
  view: 'month' | 'day' = 'month';
  selectedDate: string;
  calendarMonth: Date;

  constructor(
    readonly facade: TodoFacade,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {
    const now = this.clock.now();
    this.selectedDate = dateKey(now);
    this.calendarMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  get cells() {
    return calendarCells(this.facade.todos, this.calendarMonth);
  }

  get selectedTodos(): Todo[] {
    return todosForDate(this.facade.todos, this.selectedDate);
  }

  get allDayActivities(): Todo[] {
    return this.selectedTodos.filter((todo) =>
      todo.plannedDate === this.selectedDate && todo.allDay);
  }

  get timedActivities(): Todo[] {
    return this.selectedTodos.filter((todo) =>
      todo.plannedDate === this.selectedDate && !todo.allDay && !!todo.startTime && !!todo.endTime);
  }

  get completedOnDate(): Todo[] {
    return this.selectedTodos.filter((todo) =>
      todo.completedAt
      && dateKey(new Date(todo.completedAt)) === this.selectedDate
      && todo.plannedDate !== this.selectedDate);
  }

  readonly hours = Array.from({ length: 24 }, (_, hour) => hour);

  get initialPeriod() {
    return periodForDate(this.selectedDate, this.clock.now());
  }

  closeAddForm(): void { this.showAddForm = false; }

  activitiesAtHour(hour: number): Todo[] {
    return this.timedActivities.filter((todo) =>
      Number(todo.startTime?.slice(0, 2)) === hour);
  }

  hourLabel(hour: number): string {
    return `${String(hour).padStart(2, '0')}:00`;
  }

  openDayView(): void {
    this.view = 'day';
  }

  openMonthView(): void {
    this.view = 'month';
  }

  monthLabel(): string {
    return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(this.calendarMonth);
  }

  selectedDateLabel(): string {
    return new Intl.DateTimeFormat('en', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(dateFromKey(this.selectedDate));
  }

  formatDate(value: string): string {
    return formatShortDate(value);
  }

  changeMonth(amount: number): void {
    this.calendarMonth = new Date(
      this.calendarMonth.getFullYear(),
      this.calendarMonth.getMonth() + amount,
      1,
    );
  }

  goToToday(): void {
    const today = this.clock.now();
    this.calendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    this.selectedDate = dateKey(today);
  }

  selectDate(key: string): void {
    this.selectedDate = key;
  }

  changeDay(amount: number): void {
    const date = dateFromKey(this.selectedDate);
    date.setDate(date.getDate() + amount);
    this.selectedDate = dateKey(date);
    this.calendarMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  }

  async addTodo(input: CreateTodoInput): Promise<void> {
    if (await this.facade.add(input)) this.showAddForm = false;
  }

  toggleTodo(todo: Todo): void {
    void this.facade.toggleComplete(todo.id);
  }

  updateSchedule(todo: Todo, schedule: TodoScheduleInput): void {
    void this.facade.setSchedule(todo.id, schedule);
  }
}
