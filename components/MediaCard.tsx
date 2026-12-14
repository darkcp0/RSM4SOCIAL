'use client';

import { Image as ImageIcon, Play } from 'lucide-react';
import { platformOf, type MediaItem } from '@/lib/adapters';

export default function MediaCard({ item, onOpen }: { item: MediaItem; onOpen: (item: MediaItem) => void }) {
  const platform = platformOf(item.platform);
  return (
    <button
      onClick={() => onOpen(item)}
      className="group w-[168px] shrink-0 overflow-hidden rounded-lg bg-card text-right ring-1 ring-white/5 transition hover:ring-white/25 sm:w-[196px]"
      aria-label={`معاينة ${item.title}`}
    >
      <div className="relative aspect-video w-full" style={{ background: item.gradient }}>
        <div className="absolute inset-0 grid place-items-center text-white/80">
          {item.kind === 'video' ? <Play size={26} className="fill-white/80" strokeWidth={0} /> : <ImageIcon size={24} />}
        </div>
        {item.duration && (
          <span className="absolute bottom-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold">{item.duration}</span>
        )}
        {platform && (
          <span
            className="absolute right-1.5 top-1.5 rounded px-1.5 py-0.5 text-[9px] font-black text-black"
            style={{ backgroundColor: platform.color }}
          >
            {platform.label}
          </span>
        )}
      </div>
      <div className="p-2.5">
        <p className="clamp-2 text-[12px] font-bold leading-5 text-white/90">{item.title}</p>
        <p className="mt-1 text-[10px] text-white/40">
          {item.author} · {item.quality}
          {item.size ? ` · ${item.size}` : ''}
        </p>
      </div>
    </button>
  );
}
