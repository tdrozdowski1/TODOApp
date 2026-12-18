import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { CLOCK, Clock } from '../../../../core/technical/clock';
import { categoryCounts, completedInRange, statsRangeStart, thisWeekRange } from '../../application/todo-queries';
import { TodoFacade } from '../../application/todo.facade';
import { formatShortDate } from '../../domain/date.utils';
import { categoryClass, categoryIcon } from '../../domain/todo.rules';
import { CATEGORIES, Category, STATS_PERIODS, StatsPeriod, Todo } from '../../domain/todo.model';

@Component({
  selector: 'app-insights-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './insights-page.component.html',
})
export class InsightsPageComponent {
  readonly statsPeriods = STATS_PERIODS;
  statsPeriod: StatsPeriod = 'week';

  constructor(
    readonly facade: TodoFacade,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  get completedForStats(): Todo[] {
    return completedInRange(this.facade.todos, statsRangeStart(this.statsPeriod, this.clock.now()));
  }

  get completedThisWeek(): Todo[] {
    const range = thisWeekRange(this.clock.now());
    return completedInRange(this.facade.todos, range.start, range.end);
  }

  get completionCategories(): Array<{ name: Category; count: number }> {
    return categoryCounts(this.completedForStats, this.categories);
  }

  get categories(): readonly Category[] {
    return CATEGORIES;
  }

  get statsLabel(): string {
    return {
      day: 'today',
      week: 'this week',
      month: 'this month',
      year: 'this year',
    }[this.statsPeriod];
  }

  categoryClass(category: Category): string { return categoryClass(category); }
  categoryIcon(category: Category): string { return categoryIcon(category); }
  formatDate(value: string | null): string { return value ? formatShortDate(value) : ''; }
}
