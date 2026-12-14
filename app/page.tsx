'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lightbulb, Link2, Server, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import Nav, { type Filter } from '@/components/Nav';
import Hero from '@/components/Hero';
import MediaCard from '@/components/MediaCard';
import PreviewModal from '@/components/PreviewModal';
import QueueDrawer from '@/components/QueueDrawer';
import { ACTIVE_EXTRACTOR, DEMO_ITEMS, PLATFORMS, platformOf, type MediaItem } from '@/lib/adapters';
import {
  addJob,
  archiveJob,
  clearHistory,
  getHistory,
  getQueue,
  onStoreChange,
  removeJob,
  updateJob,
  type Job,
} from '@/lib/store';

const LOCAL_BACKEND = 'http://localhost:8787';

export default function HomePage() {
  const [filter, setFilter] = useState<Filter>('all');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ item: MediaItem; notice?: string } | null>(null);
  const [queue, setQueue] = useState<Job[]>([]);
  const [history, setHistory] = useState<Job[]>([]);
  const [queueOpen, setQueueOpen] = useState(false);
  const [backend, setBackend] = useState<{ ytdlp: string; ffmpeg: string } | null>(null);
  const timers = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  const sync = useCallback(() => {
    setQueue(getQueue());
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    sync();
    return onStoreChange(sync);
  }, [sync]);

  useEffect(() => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 1500);
    fetch(`${LOCAL_BACKEND}/health`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setBackend({ ytdlp: d.ytdlp ?? '?', ffmpeg: d.ffmpeg ?? '?' }))
      .catch(() => setBackend(null))
      .finally(() => clearTimeout(t));
    return () => ctrl.abort();
  }, []);

  const submit = async (url: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await ACTIVE_EXTRACTOR.resolve(url);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setPreview({ item: res.item, notice: res.notice });
    } catch {
      setError('وقع خطأ غير متوقع. عاود المحاولة.');
    } finally {
      setBusy(false);
    }
  };

  const startJob = (item: MediaItem, quality: string, format: string) => {
    const id = `${item.id}-${Date.now()}`;
    const job: Job = {
      id,
      itemId: item.id,
      title: item.title,
      platform: item.platform,
      kind: item.kind,
      quality,
      format,
      progress: 0,
      status: 'downloading',
      createdAt: Date.now(),
      gradient: item.gradient,
    };
    addJob(job);
    setPreview(null);
    setQueueOpen(true);

    // mock transfer: the real one lives in server/ behind the same interface
    let p = 0;
    timers.current[id] = setInterval(() => {
      p = Math.min(100, p + 6 + Math.random() * 9);
      if (p >= 100) {
        clearInterval(timers.current[id]);
        delete timers.current[id];
        updateJob(id, { progress: 100, status: 'done' });
        archiveJob({ ...job, progress: 100, status: 'done' });
      } else {
        updateJob(id, { progress: p });
      }
    }, 650);
  };

  useEffect(() => () => Object.values(timers.current).forEach(clearInterval), []);

  const videos = useMemo(() => DEMO_ITEMS.filter((i) => i.kind === 'video'), []);
  const images = useMemo(() => DEMO_ITEMS.filter((i) => i.kind === 'image'), []);
  const trending = useMemo(() => DEMO_ITEMS.filter((i) => i.trending), []);
  const qualityPicks = useMemo(() => DEMO_ITEMS.filter((i) => i.quality === '1080p'), []);

  const grid = (items: MediaItem[]) => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.id} className="[&>button]:w-full">
          <MediaCard item={item} onOpen={(it) => setPreview({ item: it })} />
        </div>
      ))}
    </div>
  );

  const row = (title: string, items: MediaItem[], hint?: string) => (
    <section className="mt-7">
      <div className="mb-2 flex items-end justify-between px-4 sm:px-6">
        <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
        {hint && <span className="text-[10px] text-white/40">{hint}</span>}
      </div>
      <div className="no-bar flex gap-2.5 overflow-x-auto px-4 pb-2 sm:px-6">
        {items.map((item) => (
          <MediaCard key={item.id} item={item} onOpen={(it) => setPreview({ item: it })} />
        ))}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-ink">
      <Nav filter={filter} onFilter={setFilter} queueCount={queue.length} onOpenQueue={() => setQueueOpen(true)} />

      <main className="mx-auto max-w-6xl pb-16">
        {backend && (
          <div className="mx-4 mt-3 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200 sm:mx-6">
            <Server size={14} /> متصل بالخادم المحلي — yt-dlp {backend.ytdlp} · ffmpeg {backend.ffmpeg}
          </div>
        )}

        {filter === 'all' && <Hero onSubmit={submit} busy={busy} error={error} />}

        <div className="px-4 pt-6 sm:px-6">
          {filter === 'all' && (
            <>
              <section>
                <h2 className="mb-2 text-sm font-extrabold sm:text-base">طابور التنزيل الأخير</h2>
                {queue.length + history.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/15 p-6 text-center">
                    <p className="text-xs text-white/60">ما زال ما نزّلت حتى شي حاجة.</p>
                    <p className="mt-1 text-[11px] text-white/40">لصق رابط فوق، ولا اختار عنصر تجريبي من الصفوف اللي تحت.</p>
                  </div>
                ) : (
                  <div className="no-bar flex gap-2.5 overflow-x-auto pb-2">
                    {[...queue, ...history].slice(0, 8).map((job) => (
                      <div key={job.id} className="w-[168px] shrink-0 rounded-lg bg-card ring-1 ring-white/5">
                        <div className="aspect-video w-full rounded-t-lg" style={{ background: job.gradient }} aria-hidden />
                        <div className="p-2.5">
                          <p className="clamp-2 text-[11px] font-bold leading-5">{job.title}</p>
                          <p className="mt-1 text-[10px] text-white/40">
                            {job.quality} · {job.format} · {job.status === 'done' ? 'تم' : `${Math.round(job.progress)}٪`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="mt-7">
                <h2 className="mb-2 text-sm font-extrabold sm:text-base">المنصات المدعومة</h2>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map((p) => (
                    <span key={p.id} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-bold text-white/80">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} aria-hidden />
                      {p.label}
                    </span>
                  ))}
                </div>
              </section>

              {row('اختيارات الجودة', qualityPicks, 'أعلى جودة متاحة')}
              {row('رائج هاد الأسبوع', trending)}

              <section className="mt-7">
                <h2 className="mb-2 text-sm font-extrabold sm:text-base">نصائح</h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { icon: Link2, title: 'لصق الرابط الصحيح', body: 'من التطبيق: مشاركة ← نسخ الرابط. من المتصفح: انسخ من شريط العنوان، ماشي من زر المشاركة.' },
                    { icon: Sparkles, title: 'الجودة قبل الصيغة', body: '1080p هي الأعلى غالبًا. MP4 كيتقرا فكل جهاز، WEBM أصغر فالوزن.' },
                    { icon: ShieldCheck, title: 'احترم الحقوق', body: 'نزّل المحتوى اللي عندك الحق فيه فقط، ولا بإذن صاحبو. المنصات كتمنع التنزيل بلا ترخيص.' },
                  ].map((t) => (
                    <div key={t.title} className="rounded-xl bg-card p-4 ring-1 ring-white/5">
                      <t.icon size={18} className="text-brand" />
                      <p className="mt-2 text-xs font-extrabold">{t.title}</p>
                      <p className="mt-1 text-[11px] leading-6 text-white/55">{t.body}</p>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {filter === 'video' && (
            <>
              <h1 className="mb-3 text-lg font-extrabold">فيديوهات</h1>
              {grid(videos)}
            </>
          )}
          {filter === 'image' && (
            <>
              <h1 className="mb-3 text-lg font-extrabold">صور</h1>
              {grid(images)}
            </>
          )}
          {filter === 'trending' && (
            <>
              <h1 className="mb-3 text-lg font-extrabold">رائج</h1>
              {grid(trending)}
            </>
          )}

          {filter === 'history' && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <h1 className="text-lg font-extrabold">السجل</h1>
                {history.length > 0 && (
                  <button onClick={clearHistory} className="inline-flex items-center gap-1 text-[11px] font-bold text-white/60 hover:text-white">
                    <Trash2 size={13} /> مسح السجل
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="py-20 text-center text-xs text-white/50">السجل خاوي. أي تنزيل كيكمل كيبان هنا.</p>
              ) : (
                <ul className="space-y-2">
                  {history.map((job) => (
                    <li key={job.id} className="flex items-center gap-3 rounded-lg bg-card p-3 ring-1 ring-white/5">
                      <div className="h-11 w-16 shrink-0 rounded" style={{ background: job.gradient }} aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="clamp-2 text-[12px] font-bold">{job.title}</p>
                        <p className="mt-0.5 text-[10px] text-white/40">
                          {platformOf(job.platform)?.label ?? job.platform} · {job.quality} · {job.format} ·{' '}
                          {new Date(job.createdAt).toLocaleDateString('ar-MA')}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">تم</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-6 flex items-start gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-[10px] leading-5 text-white/45">
                <Lightbulb size={13} className="mt-0.5 shrink-0" /> السجل محفوظ فهاد المتصفح فقط، ولا كيتصيفط حتى فين.
              </p>
            </>
          )}
        </div>
      </main>

      <footer className="border-t border-white/5 px-4 py-8 text-center">
        <p className="mx-auto max-w-xl text-[10px] leading-5 text-white/35">
          RSM4SOCIAL واجهة فقط للعرض. التنزيل الحقيقي كيحتاج خدمة مرخّصة ولا خادم محلي كتشغلو نتا. احترم شروط المنصات وحقوق المؤلف،
          وما تنزّلش محتوى ما عندكش الحق فيه.
        </p>
      </footer>

      <QueueDrawer
        open={queueOpen}
        jobs={[...queue, ...history.filter((h) => !queue.some((q) => q.id === h.id)).slice(0, 5)]}
        onClose={() => setQueueOpen(false)}
        onRemove={removeJob}
      />

      {preview && (
        <PreviewModal
          item={preview.item}
          demoNotice={preview.notice}
          onClose={() => setPreview(null)}
          onAdd={startJob}
        />
      )}
    </div>
  );
}
