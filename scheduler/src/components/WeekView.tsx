"use client";

import { useMemo } from 'react';
import { useSchedulerStore, getWeekDays } from '@/store/schedulerStore';
import { useDroppable } from '@dnd-kit/core';
import { format, isToday } from 'date-fns';

function DayColumn({ day }: { day: Date }) {
  const dayISO = useMemo(() => new Date(day).toISOString(), [day]);
  const { setNodeRef, isOver } = useDroppable({ id: `day-${dayISO}` });
  return (
    <div ref={setNodeRef} className={`relative border-l border-zinc-200 ${isOver ? 'bg-blue-50' : ''}`}>
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur px-2 py-1 border-b text-xs">
        <span className={`font-medium ${isToday(day) ? 'text-blue-600' : ''}`}>{format(day, 'EEE d')}</span>
      </div>
      <div className="relative h-[1600px]">
        {/* time slots (every 60m simple grid for MVP) */}
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} className="absolute left-0 right-0 border-b border-zinc-100" style={{ top: i * (1600 / 24), height: 1 }} />
        ))}
      </div>
    </div>
  );
}

export default function WeekView() {
  const { currentWeekStart } = useSchedulerStore();
  const days = useMemo(() => getWeekDays(currentWeekStart), [currentWeekStart]);
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-zinc-200">
        <h2 className="text-lg font-semibold">{format(currentWeekStart, 'yyyy.MM.dd')} 주</h2>
      </div>
      <div className="grid grid-cols-7 flex-1 overflow-auto">
        {days.map((d) => (
          <DayColumn key={d.toISOString()} day={d} />
        ))}
      </div>
    </div>
  );
}
