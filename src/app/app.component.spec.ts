import { TestBed } from '@angular/core/testing';
import { CLOCK } from './core/technical/clock';
import { TodoFacade } from './features/todos/application/todo.facade';
import { Period } from './features/todos/domain/todo.model';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let facade: jasmine.SpyObj<TodoFacade>;

  beforeEach(async () => {
    facade = jasmine.createSpyObj<TodoFacade>('TodoFacade', [
      'load', 'selectPeriod', 'countForPeriod', 'countForCategory',
    ]);
    facade.todos = [];
    facade.selectedPeriod = 'today';
    facade.selectedCategory = 'All';
    facade.errorMessage = '';
    Object.defineProperty(facade, 'todayKey', { value: '2026-12-19' });
    facade.load.and.resolveTo();
    facade.countForPeriod.and.returnValue(0);
    facade.countForCategory.and.returnValue(0);
    facade.selectPeriod.and.callFake((period: Period) => {
      facade.selectedPeriod = period;
      facade.selectedCategory = 'All';
    });

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        { provide: TodoFacade, useValue: facade },
        { provide: CLOCK, useValue: { now: () => new Date(2026, 11, 19, 12) } },
      ],
    }).compileComponents();
  });

  it('loads todos and shows the focus page initially', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(facade.load).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('app-focus-page')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('A good day starts here');
  });

  it('navigates to the calendar page', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    (fixture.nativeElement.querySelectorAll('.primary-nav button')[1] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.page).toBe('calendar');
    expect(fixture.nativeElement.querySelector('app-calendar-page').hidden).toBeFalse();
  });

  it('selects a horizon and resets the category filter', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    facade.selectedCategory = 'Sport';

    (fixture.nativeElement.querySelectorAll('.period-nav button')[2] as HTMLButtonElement).click();

    expect(facade.selectPeriod).toHaveBeenCalledWith('week');
    expect(facade.selectedCategory).toBe('All');
    expect(fixture.componentInstance.page).toBe('focus');
  });

  it('shows facade errors accessibly', () => {
    facade.errorMessage = 'Unable to save this todo.';
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Unable to save');
  });
});
