"use client";

import { useEffect } from 'react';
import { DndContext, DragEndEvent } from '@dnd-kit/core';
import { useSchedulerStore } from '@/store/schedulerStore';
import MonthView from '@/components/MonthView';
import WeekView from '@/components/WeekView';
import InboxBar from '@/components/InboxBar';

export default function MainApp() {
  const { viewMode, loadInitialData } = useSchedulerStore();

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (active?.id && over?.id && typeof over.id === 'string' && over.id.toString().startsWith('day-')) {
      const dayISO = over.id.toString().replace('day-', '');
      const day = new Date(dayISO);
      await useSchedulerStore.getState().scheduleDraftOnDay(String(active.id), day);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="p-4 border-b border-zinc-200 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Scheduler</h1>
        <div className="text-sm text-zinc-500">MVP</div>
      </header>
      <DndContext onDragEnd={handleDragEnd}>
        <main className="flex-1 overflow-hidden">
          {viewMode === 'month' ? <MonthView /> : <WeekView />}
        </main>
        <InboxBar />
      </DndContext>
    </div>
  );
}
