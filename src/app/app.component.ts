import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { CalendarPageComponent } from './features/todos/pages/calendar-page/calendar-page.component';
import { FocusPageComponent } from './features/todos/pages/focus-page/focus-page.component';
import { InsightsPageComponent } from './features/todos/pages/insights-page/insights-page.component';
import { TodoFacade } from './features/todos/application/todo.facade';
import { categoryClass, categoryIcon, periodLabel } from './features/todos/domain/todo.rules';
import { CATEGORIES, Category, PERIODS, Period } from './features/todos/domain/todo.model';

type Page = 'focus' | 'calendar' | 'insights';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, CalendarPageComponent, FocusPageComponent, InsightsPageComponent],
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit {
  readonly periods = PERIODS;
  readonly categories = CATEGORIES;
  page: Page = 'focus';

  @ViewChild(FocusPageComponent) private focusPage?: FocusPageComponent;
  @ViewChild(CalendarPageComponent) private calendarPage?: CalendarPageComponent;

  constructor(readonly facade: TodoFacade) {}

  ngOnInit(): void {
    void this.facade.load();
  }

  get formattedToday(): string {
    return new Intl.DateTimeFormat('en', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(new Date(this.facade.todayKey + 'T12:00:00'));
  }

  periodLabel(period: Period): string { return periodLabel(period); }
  categoryClass(category: Category): string { return categoryClass(category); }
  categoryIcon(category: Category): string { return categoryIcon(category); }

  setPage(page: Page): void {
    this.page = page;
    this.focusPage?.closeAddForm();
    this.calendarPage?.closeAddForm();
  }

  selectPeriod(period: Period): void {
    this.facade.selectPeriod(period);
    this.setPage('focus');
  }

  selectCategory(category: Category | 'All'): void {
    this.facade.selectedCategory = category;
    this.setPage('focus');
  }
}
