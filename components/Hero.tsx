'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, ClipboardPaste, Loader2, Zap } from 'lucide-react';
import { detectPlatform, parseUrl } from '@/lib/adapters';

export default function Hero({
  onSubmit,
  busy,
  error,
}: {
  onSubmit: (url: string) => void;
  busy: boolean;
  error: string | null;
}) {
  const [value, setValue] = useState('');
  const platform = useMemo(() => detectPlatform(value), [value]);
  const valid = parseUrl(value) !== null;

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setValue(text.trim());
    } catch {
      /* clipboard needs permission: the field still works by hand */
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-white/5">
      <div
        className="absolute inset-0 opacity-70"
        style={{ background: 'radial-gradient(120% 90% at 85% 0%, rgba(229,9,20,.35), transparent 60%), linear-gradient(160deg,#1b1b1b,#141414 60%)' }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-10 sm:pt-14">
        <p className="text-[11px] font-black tracking-widest text-brand">تنزيل من كل المنصات</p>
        <h1 className="mt-2 text-3xl font-black leading-tight sm:text-5xl">
          لصق رابط واحد،
          <br />
          والباقي علينا.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-white/65">
          فيديوهات وصور من يوتيوب، إنستغرام، تيك توك، سناب شات، فيسبوك وبينترست — في واجهة وحدة، بالجودة واللغة اللي بغيت.
        </p>

        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid && !busy) onSubmit(value);
          }}
        >
          <label htmlFor="url" className="mb-2 block text-xs font-bold text-white/70">
            رابط المنشور أو الفيديو
          </label>
          <div className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#1F1F1F] p-2 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2 px-2">
              <input
                id="url"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                inputMode="url"
                dir="ltr"
                placeholder="https://www.youtube.com/watch?v=..."
                aria-describedby="url-hint"
                className="w-full bg-transparent py-2 text-sm text-white outline-none placeholder:text-white/30"
              />
              {platform && (
                <span
                  className="shrink-0 rounded-full px-2 py-1 text-[10px] font-black text-black"
                  style={{ backgroundColor: platform.color }}
                >
                  {platform.label}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={paste}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-bold text-white/75 hover:border-white/40 hover:text-white"
              >
                <ClipboardPaste size={14} /> لصق
              </button>
              <button
                type="submit"
                disabled={!valid || busy}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-brand/90 disabled:opacity-40 sm:flex-none"
              >
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
                {busy ? 'كيحلّل…' : 'تحليل الرابط'}
              </button>
            </div>
          </div>

          <p id="url-hint" className="mt-2 text-[11px] text-white/40">
            {value && !valid
              ? 'الرابط ما كيبانش صحيح.'
              : platform
                ? `تم التعرف على ${platform.label}.`
                : 'المنصات المدعومة: YouTube، Instagram، TikTok، Snapchat، Facebook، Pinterest، X، Vimeo.'}
          </p>

          {error && (
            <p role="alert" className="mt-3 inline-flex items-center gap-2 rounded-lg border border-brand/40 bg-brand/10 px-3 py-2 text-xs text-white">
              <AlertCircle size={14} /> {error}
            </p>
          )}
        </form>

        <p className="mt-5 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-[11px] leading-6 text-white/55">
          <strong className="text-white/80">تنبيه:</strong> هاد الموقع واجهة فقط. التنزيل الحقيقي من المنصات كيحتاج خدمة مرخّصة كتتوصّل
          بالواجهة. العناصر اللي كتشوف هنا تجريبية، وما كيتسحب حتى ملف من أي منصة.
        </p>
      </div>
    </section>
  );
}
