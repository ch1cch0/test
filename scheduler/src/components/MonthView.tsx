"use client";

import { useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { addDays, endOfMonth, format, isSameMonth, isToday, startOfMonth, startOfWeek } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useSchedulerStore } from '@/store/schedulerStore';

function DayCell({ day, dimmed }: { day: Date; dimmed: boolean }) {
  const dayISO = useMemo(() => new Date(day).toISOString(), [day]);
  const { setNodeRef, isOver } = useDroppable({ id: `day-${dayISO}` });
  const className = `relative h-24 border border-zinc-200 p-2 ${dimmed ? 'bg-zinc-50 text-zinc-400' : 'bg-white'} ${isOver ? 'ring-2 ring-blue-400' : ''}`;
  return (
    <div ref={setNodeRef} className={className}>
      <div className={`text-xs ${isToday(day) ? 'font-semibold text-blue-600' : ''}`}>{format(day, 'd')}</div>
    </div>
  );
}

export default function MonthView() {
  const { currentWeekStart, setWeekStart, setViewMode } = useSchedulerStore();

  const monthMeta = useMemo(() => {
    const monthStart = startOfMonth(currentWeekStart);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const end = endOfMonth(monthStart);
    const weeks: Date[][] = [];
    let cursor = gridStart;
    for (let w = 0; w < 6; w++) {
      const row: Date[] = [];
      for (let d = 0; d < 7; d++) {
        row.push(cursor);
        cursor = addDays(cursor, 1);
      }
      weeks.push(row);
      if (cursor > end && cursor.getDay() === 1) break;
    }
    return { monthStart, weeks };
  }, [currentWeekStart]);

  const title = format(monthMeta.monthStart, 'yyyy MMMM', { locale: ko });

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-zinc-200">
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="space-x-2">
          <button
            className="px-3 py-1 rounded border text-sm"
            onClick={() => {
              const prevMonth = addDays(startOfMonth(monthMeta.monthStart), -1);
              setWeekStart(prevMonth);
            }}
          >이전</button>
          <button
            className="px-3 py-1 rounded border text-sm"
            onClick={() => {
              const nextMonth = addDays(endOfMonth(monthMeta.monthStart), 1);
              setWeekStart(nextMonth);
            }}
          >다음</button>
        </div>
      </div>
      <div className="grid grid-cols-7 text-xs text-zinc-500 px-2 py-1">
        {['월','화','수','목','금','토','일'].map((d) => (
          <div key={d} className="text-center">{d}</div>
        ))}
      </div>
      <div className="grid grid-rows-6 grid-cols-7 flex-1">
        {monthMeta.weeks.map((week, wi) => (
          <div key={wi} className="contents" onClick={() => { setWeekStart(week[0]); setViewMode('week'); }}>
            {week.map((day) => (
              <DayCell key={day.toISOString()} day={day} dimmed={!isSameMonth(day, monthMeta.monthStart)} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
