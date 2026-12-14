'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon, Play, X } from 'lucide-react';
import { FORMATS, QUALITIES, platformOf, type MediaItem } from '@/lib/adapters';

export default function PreviewModal({
  item,
  demoNotice,
  onClose,
  onAdd,
}: {
  item: MediaItem;
  demoNotice?: string;
  onClose: () => void;
  onAdd: (item: MediaItem, quality: string, format: string) => void;
}) {
  const [quality, setQuality] = useState(item.quality);
  const [format, setFormat] = useState(FORMATS[item.kind][0]);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const platform = platformOf(item.platform);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-title"
        className="w-full max-w-2xl overflow-hidden rounded-t-2xl bg-[#1F1F1F] ring-1 ring-white/10 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-video w-full" style={{ background: item.gradient }}>
          <div className="absolute inset-0 grid place-items-center text-white/80">
            {item.kind === 'video' ? <Play size={40} className="fill-white/80" strokeWidth={0} /> : <ImageIcon size={36} />}
          </div>
          {platform && (
            <span
              className="absolute right-3 top-3 rounded px-2 py-1 text-[10px] font-black text-black"
              style={{ backgroundColor: platform.color }}
            >
              {platform.label}
            </span>
          )}
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="إغلاق المعاينة"
            className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 sm:p-5">
          <h2 id="preview-title" className="text-base font-extrabold leading-6">
            {item.title}
          </h2>
          <p className="mt-1 text-[11px] text-white/45">
            {item.author}
            {item.duration ? ` · ${item.duration}` : ''}
            {item.size ? ` · ${item.size}` : ''}
          </p>

          <fieldset className="mt-4">
            <legend className="text-[11px] font-bold text-white/60">الجودة</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUALITIES[item.kind].map((q) => (
                <button
                  key={q}
                  onClick={() => setQuality(q)}
                  aria-pressed={quality === q}
                  className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                    quality === q ? 'border-brand bg-brand/15 text-brand' : 'border-white/15 text-white/65 hover:text-white'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-4">
            <legend className="text-[11px] font-bold text-white/60">الصيغة</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {FORMATS[item.kind].map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  aria-pressed={format === f}
                  className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                    format === f ? 'border-white bg-white text-black' : 'border-white/15 text-white/65 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </fieldset>

          <button
            onClick={() => onAdd(item, quality, format)}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-extrabold text-white hover:bg-brand/90"
          >
            <Download size={16} /> إضافة إلى التنزيل
          </button>

          <p className="mt-3 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-[10px] leading-5 text-white/45">
            {demoNotice ?? 'نسخة تجريبية: ما كيتسحب حتى ملف حقيقي.'} التنزيل الفعلي كيحتاج خدمة مرخّصة كتتوصّل بالواجهة، واحترام حقوق
            النشر مسؤولية اللي كينزّل.
          </p>
        </div>
      </div>
    </div>
  );
}
