import { Injectable } from '@angular/core';
import { Todo } from '../domain/todo.model';
import { TodoRepository } from './todo-repository';
import { parseStoredTodos, serializeTodos } from './todo-storage.mapper';

const STORAGE_KEY = 'daymark.todos.v1';

@Injectable()
export class LocalStorageTodoRepository implements TodoRepository {
  async getAll(): Promise<Todo[]> {
    return parseStoredTodos(localStorage.getItem(STORAGE_KEY));
  }

  async create(todo: Todo): Promise<void> {
    const todos = await this.getAll();
    todos.unshift(todo);
    this.write(todos);
  }

  async update(todo: Todo): Promise<void> {
    const todos = await this.getAll();
    const index = todos.findIndex((item) => item.id === todo.id);
    if (index < 0) throw new Error(`Todo "${todo.id}" no longer exists.`);
    todos[index] = todo;
    this.write(todos);
  }

  async delete(id: string): Promise<void> {
    const todos = await this.getAll();
    this.write(todos.filter((todo) => todo.id !== id));
  }

  private write(todos: Todo[]): void {
    localStorage.setItem(STORAGE_KEY, serializeTodos(todos));
  }
}
