"use client";

import { useSchedulerStore } from '@/store/schedulerStore';
import { useDraggable } from '@dnd-kit/core';
import { CSSProperties } from 'react';

function InboxItem({ id, title, color }: { id: string; title: string; color?: string }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id });
  const style: CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.7 : 1,
  };
  return (
    <div ref={setNodeRef} {...listeners} {...attributes} style={style} className="px-3 py-2 rounded-md border bg-white shadow-sm text-sm cursor-grab active:cursor-grabbing">
      <span className="inline-block w-2 h-2 rounded-full mr-2 align-middle" style={{ backgroundColor: color || '#94a3b8' }} />
      {title}
    </div>
  );
}

export default function InboxBar() {
  const { drafts, inboxOpen, toggleInbox } = useSchedulerStore();
  return (
    <div className="border-t border-zinc-200 bg-zinc-50">
      <div className="p-2 text-center text-xs text-zinc-500 cursor-pointer" onClick={() => toggleInbox()}>
        Inbox {inboxOpen ? '▼' : '▲'}
      </div>
      {inboxOpen && (
        <div className="p-3 grid grid-flow-col auto-cols-max gap-2 overflow-x-auto">
          {drafts.length === 0 && <div className="text-xs text-zinc-400">비어있습니다</div>}
          {drafts.map((d) => (
            <InboxItem key={d.id} id={d.id} title={d.title} color={d.color} />
          ))}
        </div>
      )}
    </div>
  );
}
