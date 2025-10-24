import Dexie, { Table } from 'dexie';
import type { ScheduleDraft, ScheduledEvent, TodoItem } from './types';

export class SchedulerDB extends Dexie {
  drafts!: Table<ScheduleDraft, string>;
  events!: Table<ScheduledEvent, string>;
  todos!: Table<TodoItem, string>;

  constructor() {
    super('scheduler');
    this.version(1).stores({
      drafts: '&id, createdAt, title, type',
      events: '&id, start, end, status, fixed, sourceDraftId',
      todos: '&id, status, dueDate',
    });
  }
}

export const db = new SchedulerDB();
