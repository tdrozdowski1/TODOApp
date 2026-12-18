import { InjectionToken } from '@angular/core';
import { Todo } from '../domain/todo.model';

export interface TodoRepository {
  getAll(): Promise<Todo[]>;
  create(todo: Todo): Promise<void>;
  update(todo: Todo): Promise<void>;
  delete(id: string): Promise<void>;
}

export const TODO_REPOSITORY = new InjectionToken<TodoRepository>('TODO_REPOSITORY');
