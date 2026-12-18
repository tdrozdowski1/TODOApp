import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { CLOCK, Clock } from '../../../../core/technical/clock';
import { TodoFacade } from '../../application/todo.facade';
import { todosForPeriod } from '../../application/todo-queries';
import { ageLabel, attentionLabel, categoryClass, categoryIcon, needsAttention, periodHint, periodLabel } from '../../domain/todo.rules';
import { Category, CreateTodoInput, PERIODS, Period, Todo, TodoScheduleInput } from '../../domain/todo.model';
import { TodoFormComponent } from '../../components/todo-form/todo-form.component';
import { TodoItemComponent } from '../../components/todo-item/todo-item.component';

@Component({
  selector: 'app-focus-page',
  standalone: true,
  imports: [CommonModule, TodoFormComponent, TodoItemComponent],
  templateUrl: './focus-page.component.html',
})
export class FocusPageComponent {
  readonly periods = PERIODS;
  showAddForm = false;

  constructor(
    readonly facade: TodoFacade,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  get visibleTodos(): Todo[] {
    return todosForPeriod(
      this.facade.todos,
      this.facade.selectedPeriod,
      this.facade.selectedCategory,
      this.facade.todayKey,
      this.clock.now(),
    );
  }

  periodLabel(period: Period): string { return periodLabel(period); }
  periodHint(period: Period): string { return periodHint(period); }
  categoryClass(category: Category): string { return categoryClass(category); }
  categoryIcon(category: Category): string { return categoryIcon(category); }
  needsAttention(todo: Todo): boolean { return needsAttention(todo, this.facade.todayKey, this.clock.now()); }
  attentionLabel(todo: Todo): string { return attentionLabel(todo, this.facade.todayKey); }
  ageLabel(todo: Todo): string { return ageLabel(todo, this.clock.now()); }

  closeAddForm(): void { this.showAddForm = false; }

  async addTodo(input: CreateTodoInput): Promise<void> {
    if (await this.facade.add(input)) this.showAddForm = false;
  }

  moveTodo(todo: Todo, period: Period): void { void this.facade.move(todo.id, period); }
  updateTodoDate(todo: Todo, date: string | null): void { void this.facade.setPlannedDate(todo.id, date); }
  updateSchedule(todo: Todo, schedule: TodoScheduleInput): void { void this.facade.setSchedule(todo.id, schedule); }
  toggleTodo(todo: Todo): void { void this.facade.toggleComplete(todo.id); }
  deleteTodo(todo: Todo): void { void this.facade.delete(todo.id); }
}
