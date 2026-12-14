'use client';

import { Download } from 'lucide-react';

export type Filter = 'all' | 'video' | 'image' | 'trending' | 'history';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'video', label: 'فيديوهات' },
  { id: 'image', label: 'صور' },
  { id: 'trending', label: 'رائج' },
  { id: 'history', label: 'السجل' },
];

export default function Nav({
  filter,
  onFilter,
  queueCount,
  onOpenQueue,
}: {
  filter: Filter;
  onFilter: (f: Filter) => void;
  queueCount: number;
  onOpenQueue: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <span className="shrink-0 text-lg font-black tracking-tight text-brand">RSM4SOCIAL</span>

        <button
          onClick={onOpenQueue}
          className="mr-auto inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-bold text-white/80 hover:border-white/40 hover:text-white"
          aria-label={`طابور التنزيل، ${queueCount} عنصر`}
        >
          <Download size={14} />
          {queueCount > 0 ? queueCount.toLocaleString('ar') : 'الطابور'}
        </button>
      </div>

      <nav aria-label="تصفية المحتوى" className="no-bar mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 pb-2">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              onClick={() => onFilter(f.id)}
              aria-pressed={active}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active ? 'bg-white text-black' : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
