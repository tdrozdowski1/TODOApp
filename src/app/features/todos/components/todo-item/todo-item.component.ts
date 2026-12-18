import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category, PERIODS, Period, Todo, TodoScheduleInput } from '../../domain/todo.model';
import { categoryClass, categoryIcon, isValidSchedule, periodLabel } from '../../domain/todo.rules';
import { formatShortDate } from '../../domain/date.utils';

@Component({
  selector: 'app-todo-item',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-item.component.html',
})
export class TodoItemComponent implements OnChanges {
  @Input({ required: true }) todo!: Todo;
  @Input() todayKey = '';
  @Input() ageText = '';
  @Input() attention = false;
  @Input() attentionText = '';
  @Input() compact = false;
  @Output() completed = new EventEmitter<void>();
  @Output() moved = new EventEmitter<Period>();
  @Output() dateChanged = new EventEmitter<string | null>();
  @Output() deleted = new EventEmitter<void>();
  @Output() scheduleChanged = new EventEmitter<TodoScheduleInput>();

  readonly periods = PERIODS;
  editAllDay = false;
  editStartTime = '';
  editEndTime = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['todo'] && this.todo) {
      this.editAllDay = this.todo.allDay;
      this.editStartTime = this.todo.startTime ?? '';
      this.editEndTime = this.todo.endTime ?? '';
    }
  }

  get scheduleIsValid(): boolean {
    return isValidSchedule(this.todo.plannedDate, {
      allDay: this.editAllDay,
      startTime: this.editAllDay ? null : this.editStartTime || null,
      endTime: this.editAllDay ? null : this.editEndTime || null,
    });
  }

  periodLabel(period: Period): string {
    return periodLabel(period);
  }

  categoryClass(category: Category): string {
    return categoryClass(category);
  }

  categoryIcon(category: Category): string {
    return categoryIcon(category);
  }

  formatDate(value: string): string {
    return formatShortDate(value);
  }

  updateAllDay(allDay: boolean): void {
    this.editAllDay = allDay;
    if (allDay) {
      this.editStartTime = '';
      this.editEndTime = '';
    }
  }

  saveSchedule(): void {
    if (!this.scheduleIsValid) return;
    this.scheduleChanged.emit({
      allDay: this.editAllDay,
      startTime: this.editAllDay ? null : this.editStartTime,
      endTime: this.editAllDay ? null : this.editEndTime,
    });
  }
}
