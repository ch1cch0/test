"use client";

import { create } from 'zustand';
import { db } from '@/lib/db';
import type { ScheduleDraft, ScheduledEvent, TodoItem, ViewMode } from '@/lib/types';
import { addDays, startOfWeek } from 'date-fns';
import { nanoid } from 'nanoid';

export type SchedulerState = {
  viewMode: ViewMode;
  currentWeekStart: Date; // local date, time 00:00
  inboxOpen: boolean;
  drafts: ScheduleDraft[];
  events: ScheduledEvent[];
  todos: TodoItem[];
  // actions
  setViewMode: (mode: ViewMode) => void;
  setWeekStart: (date: Date) => void;
  toggleInbox: (open?: boolean) => void;
  loadInitialData: () => Promise<void>;
  addDraft: (input: Omit<ScheduleDraft, 'id' | 'createdAt' | 'fromInbox'>) => Promise<ScheduleDraft>;
  scheduleDraftOnDay: (draftId: string, day: Date) => Promise<ScheduledEvent | null>;
};

function toISO(date: Date) {
  return new Date(date).toISOString();
}

export const useSchedulerStore = create<SchedulerState>((set, get) => ({
  viewMode: 'month',
  currentWeekStart: startOfWeek(new Date(), { weekStartsOn: 1 }),
  inboxOpen: false,
  drafts: [],
  events: [],
  todos: [],

  setViewMode: (mode) => set({ viewMode: mode }),
  setWeekStart: (date) => set({ currentWeekStart: startOfWeek(date, { weekStartsOn: 1 }) }),
  toggleInbox: (open) => set((s) => ({ inboxOpen: typeof open === 'boolean' ? open : !s.inboxOpen })),

  loadInitialData: async () => {
    const [draftsCount, eventsCount] = await Promise.all([
      db.drafts.count(),
      db.events.count(),
    ]);

    if (draftsCount === 0 && eventsCount === 0) {
      const now = new Date();
      const sampleDrafts: ScheduleDraft[] = [
        { id: nanoid(), title: '헬스', estimatedMinutes: 60, type: 'one_off', color: '#22c55e', priority: 'normal', notes: '가볍게', location: '근처 헬스장', createdAt: toISO(now), fromInbox: true },
        { id: nanoid(), title: '프로젝트 회의', estimatedMinutes: 90, type: 'fixed', color: '#3b82f6', priority: 'high', notes: '리뷰', location: '회의실 A', createdAt: toISO(now), fromInbox: true },
        { id: nanoid(), title: '장보기', estimatedMinutes: 45, type: 'todo', color: '#f59e0b', priority: 'low', createdAt: toISO(now), fromInbox: true },
      ];
      await db.drafts.bulkAdd(sampleDrafts);
    }

    const [drafts, events, todos] = await Promise.all([
      db.drafts.toArray(),
      db.events.toArray(),
      db.todos.toArray(),
    ]);

    set({ drafts, events, todos });
  },

  addDraft: async (input) => {
    const draft: ScheduleDraft = {
      id: nanoid(),
      createdAt: toISO(new Date()),
      fromInbox: true,
      ...input,
    };
    await db.drafts.add(draft);
    set((s) => ({ drafts: [draft, ...s.drafts] }));
    return draft;
  },

  // For MVP: drop onto a day schedules at 09:00 local, duration = estimatedMinutes
  scheduleDraftOnDay: async (draftId, day) => {
    const draft = get().drafts.find((d) => d.id === draftId);
    if (!draft) return null;
    const startLocal = new Date(day);
    startLocal.setHours(9, 0, 0, 0);
    const endLocal = new Date(startLocal.getTime() + draft.estimatedMinutes * 60_000);
    const event: ScheduledEvent = {
      id: nanoid(),
      title: draft.title,
      start: startLocal.toISOString(),
      end: endLocal.toISOString(),
      location: draft.location,
      notes: draft.notes,
      color: draft.color,
      fixed: draft.type === 'fixed',
      sourceDraftId: draft.id,
      status: 'scheduled',
    };
    await db.transaction('rw', db.events, db.drafts, async () => {
      await db.events.add(event);
      await db.drafts.delete(draft.id);
    });
    set((s) => ({
      events: [event, ...s.events],
      drafts: s.drafts.filter((d) => d.id !== draft.id),
    }));
    return event;
  },
}));

export function getWeekDays(start: Date): Date[] {
  return Array.from({ length: 7 }).map((_, i) => addDays(start, i));
}
