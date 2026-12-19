import { TestBed } from '@angular/core/testing';
import { CLOCK } from '../../../../core/technical/clock';
import { TodoFacade } from '../../application/todo.facade';
import { Todo } from '../../domain/todo.model';
import { InsightsPageComponent } from './insights-page.component';

describe('InsightsPageComponent', () => {
  const todos: Todo[] = [
    {
      id: 'this-week', title: 'Finish a book', category: 'Self-improvement', period: 'today',
      createdAt: '2026-12-18T12:00:00.000Z', assignedAt: '2026-12-18T12:00:00.000Z',
      plannedDate: null, allDay: false, startTime: null, endTime: null,
      completedAt: '2026-12-18T12:00:00.000Z',
    },
    {
      id: 'last-month', title: 'Pay a bill', category: 'Financials', period: 'month',
      createdAt: '2026-11-30T12:00:00.000Z', assignedAt: '2026-11-30T12:00:00.000Z',
      plannedDate: null, allDay: false, startTime: null, endTime: null,
      completedAt: '2026-11-30T12:00:00.000Z',
    },
  ];
  let facade: jasmine.SpyObj<TodoFacade>;

  beforeEach(async () => {
    facade = jasmine.createSpyObj<TodoFacade>('TodoFacade', ['load']);
    facade.todos = todos;
    facade.selectedPeriod = 'today';
    facade.selectedCategory = 'All';
    facade.errorMessage = '';
    await TestBed.configureTestingModule({
      imports: [InsightsPageComponent],
      providers: [
        { provide: TodoFacade, useValue: facade },
        { provide: CLOCK, useValue: { now: () => new Date(2026, 11, 19, 12) } },
      ],
    }).compileComponents();
  });

  it('shows the current-week summary and its completed activity', () => {
    const fixture = TestBed.createComponent(InsightsPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.summary-total strong').textContent).toBe('1');
    expect(fixture.nativeElement.textContent).toContain('Finish a book');
  });

  it('updates completed counts when the timeframe changes', () => {
    const fixture = TestBed.createComponent(InsightsPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.stat-value').textContent.trim()).toBe('1');

    (fixture.nativeElement.querySelector('.segmented-control button:last-child') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.statsPeriod).toBe('year');
    expect(fixture.nativeElement.querySelector('.stat-value').textContent.trim()).toBe('2');
  });

  it('groups completed statistics by category', () => {
    const fixture = TestBed.createComponent(InsightsPageComponent);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.segmented-control button:last-child') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.category-stat-list').textContent).toContain('Self-improvement');
    expect(fixture.nativeElement.querySelector('.category-stat-list').textContent).toContain('Financials');
  });
});
