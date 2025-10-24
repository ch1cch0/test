export type UUID = string;

export type RecurrenceRule = {
  frequency: 'none' | 'daily' | 'weekly' | 'monthly';
  interval?: number; // every N units
  byWeekday?: number[]; // 0=Sun ... 6=Sat
  count?: number; // limit number of occurrences
  until?: string; // ISO date
};

export type ScheduleDraft = {
  id: UUID;
  title: string;
  estimatedMinutes: number; // duration in minutes
  type: 'fixed' | 'one_off' | 'todo';
  location?: string;
  notes?: string;
  color?: string;
  priority?: 'low' | 'normal' | 'high';
  createdAt: string; // ISO
  fromInbox: true;
};

export type ScheduledEvent = {
  id: UUID;
  title: string;
  start: string; // ISO datetime (UTC)
  end: string; // ISO datetime (UTC)
  location?: string;
  notes?: string;
  color?: string;
  recurrence?: RecurrenceRule;
  fixed: boolean; // if true, moving/overlap restricted
  sourceDraftId?: UUID;
  status: 'scheduled' | 'done' | 'canceled';
};

export type TodoItem = {
  id: UUID;
  title: string;
  estimatedMinutes?: number;
  dueDate?: string; // ISO date
  status: 'backlog' | 'inbox' | 'scheduled' | 'done';
  linkedEventId?: UUID;
};

export type ViewMode = 'month' | 'week';
