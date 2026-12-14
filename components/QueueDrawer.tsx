'use client';

import { Download, X } from 'lucide-react';
import type { Job } from '@/lib/store';

export default function QueueDrawer({
  open,
  jobs,
  onClose,
  onRemove,
}: {
  open: boolean;
  jobs: Job[];
  onClose: () => void;
  onRemove: (id: string) => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex justify-start bg-black/70" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="طابور التنزيل"
        className="h-full w-full max-w-sm overflow-y-auto bg-[#1a1a1a] p-4 ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-extrabold">طابور التنزيل</h2>
          <button onClick={onClose} aria-label="إغلاق الطابور" className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/20">
            <X size={15} />
          </button>
        </div>

        {jobs.length === 0 ? (
          <p className="py-16 text-center text-xs text-white/50">الطابور خاوي. لصق رابط ولا اختار عنصر باش تبدا.</p>
        ) : (
          <ul className="space-y-3">
            {jobs.map((job) => (
              <li key={job.id} className="rounded-lg bg-[#1F1F1F] p-3 ring-1 ring-white/5">
                <div className="flex items-start gap-2">
                  <div className="h-12 w-16 shrink-0 rounded" style={{ background: job.gradient }} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="clamp-2 text-[12px] font-bold leading-5">{job.title}</p>
                    <p className="mt-0.5 text-[10px] text-white/40">
                      {job.quality} · {job.format}
                    </p>
                  </div>
                  <button onClick={() => onRemove(job.id)} aria-label={`حذف ${job.title} من الطابور`} className="text-white/40 hover:text-white">
                    <X size={14} />
                  </button>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${job.progress}%` }} />
                </div>
                <p className="mt-1 text-[10px] text-white/45">
                  {job.status === 'done' ? 'تم' : job.status === 'error' ? 'فشل' : `${Math.round(job.progress)}٪`}
                </p>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-[10px] leading-5 text-white/45">
          <Download size={12} className="ml-1 inline" /> فهاد النسخة التنزيل محاكاة فقط. الخادم المحلي (server/) هو اللي كينزّل بجدّ.
        </p>
      </aside>
    </div>
  );
}
