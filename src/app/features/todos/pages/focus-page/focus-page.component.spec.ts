import { TestBed } from '@angular/core/testing';
import { CLOCK } from '../../../../core/technical/clock';
import { TodoFacade } from '../../application/todo.facade';
import { CreateTodoInput, Period, Todo } from '../../domain/todo.model';
import { FocusPageComponent } from './focus-page.component';

describe('FocusPageComponent', () => {
  let facade: jasmine.SpyObj<TodoFacade>;
  const todo: Todo = {
    id: 'todo-1', title: 'Read a chapter', category: 'Self-improvement', period: 'today',
    createdAt: '2026-12-19T09:00:00.000Z', assignedAt: '2026-12-19T09:00:00.000Z',
    plannedDate: null, allDay: false, startTime: null, endTime: null, completedAt: null,
  };

  beforeEach(async () => {
    facade = jasmine.createSpyObj<TodoFacade>('TodoFacade', [
      'add', 'move', 'setPlannedDate', 'setSchedule', 'toggleComplete', 'delete',
    ]);
    facade.todos = [];
    facade.selectedPeriod = 'today';
    facade.selectedCategory = 'All';
    facade.errorMessage = '';
    Object.defineProperty(facade, 'todayKey', { value: '2026-12-19' });
    facade.add.and.resolveTo(true);
    await TestBed.configureTestingModule({
      imports: [FocusPageComponent],
      providers: [
        { provide: TodoFacade, useValue: facade },
        { provide: CLOCK, useValue: { now: () => new Date(2026, 11, 19, 12) } },
      ],
    }).compileComponents();
  });

  it('shows the empty state when the selected list has no todos', () => {
    const fixture = TestBed.createComponent(FocusPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('This space is yours.');
  });

  it('opens the add form from the page action', () => {
    const fixture = TestBed.createComponent(FocusPageComponent);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.add-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-todo-form')).toBeTruthy();
  });

  it('delegates a new todo to the facade and closes the form on success', async () => {
    const fixture = TestBed.createComponent(FocusPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.showAddForm = true;
    const input: CreateTodoInput = {
      title: '  Read a chapter  ', category: 'Self-improvement', period: 'today',
      plannedDate: null, allDay: false, startTime: null, endTime: null,
    };

    await fixture.componentInstance.addTodo(input);

    expect(facade.add).toHaveBeenCalledWith(input);
    expect(fixture.componentInstance.showAddForm).toBeFalse();
  });

  it('keeps the form open when the facade cannot save the todo', async () => {
    facade.add.and.resolveTo(false);
    const fixture = TestBed.createComponent(FocusPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.showAddForm = true;

    await fixture.componentInstance.addTodo({
      title: 'Read a chapter', category: 'Self-improvement', period: 'today',
      plannedDate: null, allDay: false, startTime: null, endTime: null,
    });

    expect(fixture.componentInstance.showAddForm).toBeTrue();
  });

  it('forwards todo actions to the facade by id', () => {
    const fixture = TestBed.createComponent(FocusPageComponent);
    const page = fixture.componentInstance;
    page.moveTodo(todo, 'week' as Period);
    page.updateTodoDate(todo, '2026-12-20');
    page.toggleTodo(todo);
    page.deleteTodo(todo);

    expect(facade.move).toHaveBeenCalledWith('todo-1', 'week');
    expect(facade.setPlannedDate).toHaveBeenCalledWith('todo-1', '2026-12-20');
    expect(facade.toggleComplete).toHaveBeenCalledWith('todo-1');
    expect(facade.delete).toHaveBeenCalledWith('todo-1');
  });
});
