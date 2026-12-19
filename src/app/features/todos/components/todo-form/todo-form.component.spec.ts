import { TestBed } from '@angular/core/testing';
import { CreateTodoInput } from '../../domain/todo.model';
import { TodoFormComponent } from './todo-form.component';

describe('TodoFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TodoFormComponent] }).compileComponents();
  });

  it('uses the supplied horizon and defaults a dated activity to all-day', async () => {
    const fixture = TestBed.createComponent(TodoFormComponent);
    fixture.componentRef.setInput('initialPeriod', 'week');
    fixture.componentRef.setInput('initialDate', '2026-12-19');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.draftPeriod).toBe('week');
    expect(fixture.componentInstance.draftAllDay).toBeTrue();
    expect((fixture.nativeElement.querySelector('[name="allDay"]') as HTMLInputElement).checked).toBeTrue();
  });

  it('emits a trimmed unscheduled todo', () => {
    const fixture = TestBed.createComponent(TodoFormComponent);
    fixture.detectChanges();
    const submitted = jasmine.createSpy<(input: CreateTodoInput) => void>('submitted');
    fixture.componentInstance.submitted.subscribe(submitted);
    fixture.componentInstance.draftTitle = '  Buy groceries  ';
    fixture.componentInstance.submit();
    expect(submitted).toHaveBeenCalledWith({
      title: 'Buy groceries', category: 'General', period: 'today', plannedDate: null,
      allDay: false, startTime: null, endTime: null,
    });
  });

  it('clears prior times and selects all-day when the date changes', () => {
    const fixture = TestBed.createComponent(TodoFormComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.draftStartTime = '09:00';
    component.draftEndTime = '10:00';
    component.updateDate('2026-12-20');
    expect(component.draftAllDay).toBeTrue();
    expect(component.draftStartTime).toBe('');
    expect(component.draftEndTime).toBe('');
  });

  it('requires an increasing start/end range for timed activities', () => {
    const fixture = TestBed.createComponent(TodoFormComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.draftTitle = 'Morning walk';
    component.updateDate('2026-12-20');
    component.updateAllDay(false);
    fixture.detectChanges();
    const submit = fixture.nativeElement.querySelector('[type="submit"]') as HTMLButtonElement;
    expect(submit.disabled).toBeTrue();

    component.draftStartTime = '09:00';
    component.draftEndTime = '10:00';
    fixture.detectChanges();
    expect(submit.disabled).toBeFalse();
    component.draftEndTime = '08:00';
    fixture.detectChanges();
    expect(submit.disabled).toBeTrue();
  });

  it('emits cancellation from the close button', () => {
    const fixture = TestBed.createComponent(TodoFormComponent);
    fixture.detectChanges();
    const cancelled = jasmine.createSpy('cancelled');
    fixture.componentInstance.cancelled.subscribe(cancelled);
    (fixture.nativeElement.querySelector('.close-button') as HTMLButtonElement).click();
    expect(cancelled).toHaveBeenCalled();
  });
});
