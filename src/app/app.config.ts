import { ApplicationConfig } from '@angular/core';
import { TODO_REPOSITORY } from './features/todos/data-access/todo-repository';
import { LocalStorageTodoRepository } from './features/todos/data-access/local-storage-todo.repository';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: TODO_REPOSITORY, useClass: LocalStorageTodoRepository },
  ],
};
