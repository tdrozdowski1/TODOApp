import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category, CATEGORIES, CreateTodoInput, Period, PERIODS } from '../../domain/todo.model';
import { isValidSchedule, periodLabel } from '../../domain/todo.rules';

@Component({
  selector: 'app-todo-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-form.component.html',
})
export class TodoFormComponent {
  @Input() initialPeriod: Period = 'today';
  @Input() initialDate = '';
  @Input() heading = 'What’s on your mind?';
  @Input() eyebrow = 'MAKE A LITTLE SPACE';
  @Output() submitted = new EventEmitter<CreateTodoInput>();
  @Output() cancelled = new EventEmitter<void>();

  readonly periods = PERIODS;
  readonly categories = CATEGORIES;
  draftTitle = '';
  draftCategory: Category = 'General';
  draftPeriod: Period = 'today';
  draftDate = '';
  draftAllDay = false;
  draftStartTime = '';
  draftEndTime = '';

  ngOnInit(): void {
    this.draftPeriod = this.initialPeriod;
    this.draftDate = this.initialDate;
    this.draftAllDay = !!this.initialDate;
  }

  get scheduleIsValid(): boolean {
    return isValidSchedule(this.draftDate || null, {
      allDay: this.draftDate ? this.draftAllDay : false,
      startTime: this.draftDate && !this.draftAllDay ? this.draftStartTime || null : null,
      endTime: this.draftDate && !this.draftAllDay ? this.draftEndTime || null : null,
    });
  }

  updateDate(date: string): void {
    this.draftDate = date;
    this.draftAllDay = !!date;
    this.draftStartTime = '';
    this.draftEndTime = '';
  }

  updateAllDay(allDay: boolean): void {
    this.draftAllDay = allDay;
    if (allDay) {
      this.draftStartTime = '';
      this.draftEndTime = '';
    }
  }

  periodLabel(period: Period): string {
    return periodLabel(period);
  }

  submit(): void {
    const title = this.draftTitle.trim();
    if (!title) return;
    this.submitted.emit({
      title,
      category: this.draftCategory,
      period: this.draftPeriod,
      plannedDate: this.draftDate || null,
      allDay: this.draftDate ? this.draftAllDay : false,
      startTime: this.draftDate && !this.draftAllDay ? this.draftStartTime || null : null,
      endTime: this.draftDate && !this.draftAllDay ? this.draftEndTime || null : null,
    });
  }
}
