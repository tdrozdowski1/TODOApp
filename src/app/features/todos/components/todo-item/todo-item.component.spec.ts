import { TestBed } from '@angular/core/testing';
import { Todo, TodoScheduleInput } from '../../domain/todo.model';
import { TodoItemComponent } from './todo-item.component';

describe('TodoItemComponent', () => {
  const todo: Todo = {
    id: 'todo-1', title: 'Morning run', category: 'Sport', period: 'today',
    createdAt: '2026-12-18T12:00:00.000Z', assignedAt: '2026-12-18T12:00:00.000Z',
    plannedDate: '2026-12-19', allDay: false, startTime: '09:00', endTime: '10:00', completedAt: null,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TodoItemComponent] }).compileComponents();
  });

  function createFixture() {
    const fixture = TestBed.createComponent(TodoItemComponent);
    fixture.componentRef.setInput('todo', todo);
    fixture.componentRef.setInput('todayKey', '2026-12-19');
    fixture.componentRef.setInput('attention', true);
    fixture.componentRef.setInput('attentionText', 'Needs a look');
    fixture.componentRef.setInput('ageText', 'Added today');
    fixture.detectChanges();
    return fixture;
  }

  it('renders the task, category, attention badge, and time range', () => {
    const fixture = createFixture();
    expect(fixture.nativeElement.querySelector('.todo-title-row h3').textContent).toContain('Morning run');
    expect(fixture.nativeElement.textContent).toContain('Sport');
    expect(fixture.nativeElement.textContent).toContain('Needs a look');
    expect(fixture.nativeElement.textContent).toContain('09:00–10:00');
  });

  it('emits completion, move, date-change, and delete actions', async () => {
    const fixture = createFixture();
    const component = fixture.componentInstance;
    const completed = jasmine.createSpy('completed');
    const moved = jasmine.createSpy('moved');
    const dateChanged = jasmine.createSpy('dateChanged');
    const deleted = jasmine.createSpy('deleted');
    component.completed.subscribe(completed);
    component.moved.subscribe(moved);
    component.dateChanged.subscribe(dateChanged);
    component.deleted.subscribe(deleted);

    (fixture.nativeElement.querySelector('.todo-card .check-button') as HTMLButtonElement).click();
    const move = fixture.nativeElement.querySelector('.move-select') as HTMLSelectElement;
    move.selectedIndex = Array.from(move.options)
      .findIndex((option) => option.textContent?.trim() === 'This week');
    move.dispatchEvent(new Event('change'));
    const date = fixture.nativeElement.querySelector('.mini-date input') as HTMLInputElement;
    date.value = '2026-12-20';
    date.dispatchEvent(new Event('input'));
    (fixture.nativeElement.querySelector('.delete-button') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(completed).toHaveBeenCalled();
    expect(moved).toHaveBeenCalledWith('week');
    expect(dateChanged).toHaveBeenCalledWith('2026-12-20');
    expect(deleted).toHaveBeenCalled();
  });

  it('emits valid schedule edits and rejects invalid time ranges', () => {
    const fixture = createFixture();
    const component = fixture.componentInstance;
    const scheduleChanged = jasmine.createSpy<(schedule: TodoScheduleInput) => void>('scheduleChanged');
    component.scheduleChanged.subscribe(scheduleChanged);
    component.editAllDay = false;
    component.editStartTime = '11:00';
    component.editEndTime = '10:00';
    expect(component.scheduleIsValid).toBeFalse();
    component.saveSchedule();
    expect(scheduleChanged).not.toHaveBeenCalled();

    component.editEndTime = '12:00';
    component.saveSchedule();
    expect(scheduleChanged).toHaveBeenCalledWith({ allDay: false, startTime: '11:00', endTime: '12:00' });
  });

  it('renders compact calendar items and emits completion', () => {
    const fixture = createFixture();
    fixture.componentRef.setInput('compact', true);
    fixture.detectChanges();
    const completed = jasmine.createSpy('completed');
    fixture.componentInstance.completed.subscribe(completed);
    (fixture.nativeElement.querySelector('.day-todo .check-button') as HTMLButtonElement).click();
    expect(fixture.nativeElement.querySelector('.day-todo h3').textContent).toContain('Morning run');
    expect(completed).toHaveBeenCalled();
  });
});
