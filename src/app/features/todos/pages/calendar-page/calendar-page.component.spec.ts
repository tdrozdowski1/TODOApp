import { TestBed } from '@angular/core/testing';
import { CLOCK } from '../../../../core/technical/clock';
import { TodoFacade } from '../../application/todo.facade';
import { Todo } from '../../domain/todo.model';
import { CalendarPageComponent } from './calendar-page.component';

describe('CalendarPageComponent', () => {
  let facade: jasmine.SpyObj<TodoFacade>;
  const today = '2026-12-19';
  const todos: Todo[] = [
    {
      id: 'all-day', title: 'Family visit', category: 'Social', period: 'today',
      createdAt: '2026-12-18T12:00:00.000Z', assignedAt: '2026-12-18T12:00:00.000Z',
      plannedDate: today, allDay: true, startTime: null, endTime: null, completedAt: null,
    },
    {
      id: 'timed', title: 'Morning run', category: 'Sport', period: 'today',
      createdAt: '2026-12-18T12:00:00.000Z', assignedAt: '2026-12-18T12:00:00.000Z',
      plannedDate: today, allDay: false, startTime: '09:30', endTime: '10:30', completedAt: null,
    },
    {
      id: 'completed', title: 'Review notes', category: 'Administrative', period: 'today',
      createdAt: '2026-12-17T12:00:00.000Z', assignedAt: '2026-12-17T12:00:00.000Z',
      plannedDate: null, allDay: false, startTime: null, endTime: null,
      completedAt: '2026-12-19T11:00:00.000Z',
    },
  ];

  beforeEach(async () => {
    facade = jasmine.createSpyObj<TodoFacade>('TodoFacade', ['add', 'toggleComplete', 'setSchedule']);
    facade.todos = todos;
    facade.selectedPeriod = 'today';
    facade.selectedCategory = 'All';
    facade.errorMessage = '';
    Object.defineProperty(facade, 'todayKey', { value: today });
    await TestBed.configureTestingModule({
      imports: [CalendarPageComponent],
      providers: [
        { provide: TodoFacade, useValue: facade },
        { provide: CLOCK, useValue: { now: () => new Date(2026, 11, 19, 12) } },
      ],
    }).compileComponents();
  });

  it('starts in month view with a six-week grid', () => {
    const fixture = TestBed.createComponent(CalendarPageComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.view).toBe('month');
    expect(fixture.nativeElement.querySelectorAll('.calendar-day').length).toBe(42);
  });

  it('shows all-day and timed activities in their detailed day sections', () => {
    const fixture = TestBed.createComponent(CalendarPageComponent);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.day-view-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.hour-row').length).toBe(24);
    expect(fixture.nativeElement.querySelector('.all-day-section').textContent).toContain('Family visit');
    const hourRows = fixture.nativeElement.querySelectorAll('.hour-row') as NodeListOf<HTMLElement>;
    const nineAm = Array.from(hourRows)
      .find((row) => row.querySelector('time')?.textContent?.trim() === '09:00');
    expect(nineAm?.textContent).toContain('Morning run');
    expect(fixture.nativeElement.textContent).toContain('Review notes');
  });

  it('moves to the next date and updates the displayed month', () => {
    const fixture = TestBed.createComponent(CalendarPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.changeDay(1);
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedDate).toBe('2026-12-20');
    expect(fixture.componentInstance.calendarMonth.getMonth()).toBe(11);
  });

  it('delegates completion and schedule changes to the facade', () => {
    const fixture = TestBed.createComponent(CalendarPageComponent);
    fixture.componentInstance.toggleTodo(todos[0]);
    fixture.componentInstance.updateSchedule(todos[1], { allDay: true, startTime: null, endTime: null });
    expect(facade.toggleComplete).toHaveBeenCalledWith('all-day');
    expect(facade.setSchedule).toHaveBeenCalledWith('timed', { allDay: true, startTime: null, endTime: null });
  });
});
