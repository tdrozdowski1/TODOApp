import { InjectionToken } from '@angular/core';

export interface IdGenerator {
  create(): string;
}

export const ID_GENERATOR = new InjectionToken<IdGenerator>('ID_GENERATOR', {
  providedIn: 'root',
  factory: () => ({
    create: () => globalThis.crypto?.randomUUID?.()
      ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  }),
});
