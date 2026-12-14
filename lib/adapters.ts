/**
 * Extraction is deliberately behind this interface.
 *
 * The site ships a MOCK adapter only: it never touches the source platform and
 * never returns a real file. Plugging in a licensed extraction/download service
 * means implementing Extractor and pointing ACTIVE_EXTRACTOR at it. Nothing in
 * the UI needs to change.
 */

export type MediaKind = 'video' | 'image';

export interface Platform {
  id: string;
  label: string;
  color: string;
  hosts: string[];
}

export const PLATFORMS: Platform[] = [
  { id: 'youtube', label: 'YouTube', color: '#FF0000', hosts: ['youtube.com', 'youtu.be', 'm.youtube.com'] },
  { id: 'instagram', label: 'Instagram', color: '#E1306C', hosts: ['instagram.com', 'instagr.am'] },
  { id: 'tiktok', label: 'TikTok', color: '#25F4EE', hosts: ['tiktok.com', 'vm.tiktok.com'] },
  { id: 'snapchat', label: 'Snapchat', color: '#FFFC00', hosts: ['snapchat.com', 'snap.com'] },
  { id: 'facebook', label: 'Facebook', color: '#1877F2', hosts: ['facebook.com', 'fb.watch', 'fb.com'] },
  { id: 'pinterest', label: 'Pinterest', color: '#E60023', hosts: ['pinterest.com', 'pin.it'] },
  { id: 'x', label: 'X', color: '#FFFFFF', hosts: ['x.com', 'twitter.com'] },
  { id: 'vimeo', label: 'Vimeo', color: '#1AB7EA', hosts: ['vimeo.com'] },
];

export function parseUrl(raw: string): URL | null {
  const value = raw.trim();
  if (!value) return null;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

export function detectPlatform(raw: string): Platform | null {
  const url = parseUrl(raw);
  if (!url) return null;
  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  return PLATFORMS.find((p) => p.hosts.some((h) => host === h || host.endsWith(`.${h}`))) ?? null;
}

export interface MediaItem {
  id: string;
  url: string;
  platform: string;
  kind: MediaKind;
  title: string;
  author: string;
  duration?: string;
  size?: string;
  gradient: string;
  trending?: boolean;
  quality: string;
}

export interface ResolveSuccess {
  ok: true;
  item: MediaItem;
  demo: boolean;
  notice?: string;
}

export interface ResolveFailure {
  ok: false;
  error: string;
}

export type ResolveResult = ResolveSuccess | ResolveFailure;

export interface Extractor {
  name: string;
  /** true when this adapter can handle the URL */
  match(url: string): boolean;
  resolve(url: string): Promise<ResolveResult>;
}

const GRADIENTS = [
  'linear-gradient(135deg,#E50914,#3b0509)',
  'linear-gradient(135deg,#1f4037,#99f2c8)',
  'linear-gradient(135deg,#2b1055,#7597de)',
  'linear-gradient(135deg,#ff512f,#dd2476)',
  'linear-gradient(135deg,#0f2027,#2c5364)',
  'linear-gradient(135deg,#42275a,#734b6d)',
  'linear-gradient(135deg,#141e30,#243b55)',
  'linear-gradient(135deg,#c31432,#240b36)',
];

export const DEMO_ITEMS: MediaItem[] = [
  { id: 'd1', url: 'https://www.youtube.com/watch?v=demo1', platform: 'youtube', kind: 'video', title: 'ملخص فيلم — نسخة تجريبية', author: 'قناة تجريبية', duration: '12:40', size: '184 MB', gradient: GRADIENTS[0], trending: true, quality: '1080p' },
  { id: 'd2', url: 'https://www.instagram.com/reel/demo2', platform: 'instagram', kind: 'video', title: 'ريل تجريبي — واجهة الموقع', author: '@demo', duration: '0:38', size: '24 MB', gradient: GRADIENTS[1], trending: true, quality: '720p' },
  { id: 'd3', url: 'https://www.tiktok.com/@demo/video/demo3', platform: 'tiktok', kind: 'video', title: 'فيديو عمودي تجريبي', author: '@demo', duration: '0:22', size: '12 MB', gradient: GRADIENTS[2], trending: true, quality: '1080p' },
  { id: 'd4', url: 'https://www.pinterest.com/pin/demo4', platform: 'pinterest', kind: 'image', title: 'صورة مرجعية — تصميم داكن', author: 'pin', size: '2.4 MB', gradient: GRADIENTS[3], quality: 'أصلية' },
  { id: 'd5', url: 'https://www.facebook.com/watch/demo5', platform: 'facebook', kind: 'video', title: 'مقطع تجريبي من فيسبوك', author: 'page', duration: '3:05', size: '61 MB', gradient: GRADIENTS[4], quality: '720p' },
  { id: 'd6', url: 'https://www.snapchat.com/spotlight/demo6', platform: 'snapchat', kind: 'video', title: 'سبوتلايت تجريبي', author: '@demo', duration: '0:15', size: '9 MB', gradient: GRADIENTS[5], quality: '720p' },
  { id: 'd7', url: 'https://www.instagram.com/p/demo7', platform: 'instagram', kind: 'image', title: 'صورة تجريبية — طابع نتفليكس', author: '@demo', size: '1.8 MB', gradient: GRADIENTS[6], quality: 'أصلية' },
  { id: 'd8', url: 'https://vimeo.com/demo8', platform: 'vimeo', kind: 'video', title: 'مقطع تجريبي من Vimeo', author: 'studio', duration: '1:12', size: '38 MB', gradient: GRADIENTS[7], quality: '1080p' },
];

/** The only adapter wired in: it fabricates a demo item and never downloads anything. */
export const mockExtractor: Extractor = {
  name: 'mock',
  match: (url) => detectPlatform(url) !== null,
  async resolve(url) {
    const platform = detectPlatform(url);
    if (!platform) return { ok: false, error: 'الرابط غير مدعوم. لصق رابط من منصة معروفة أو جرّب مثالًا من الأسفل.' };
    await new Promise((r) => setTimeout(r, 850));
    const seed = Math.abs([...url].reduce((a, c) => a + c.charCodeAt(0), 0));
    const base = DEMO_ITEMS[seed % DEMO_ITEMS.length];
    const id = `u${seed}`;
    return {
      ok: true,
      demo: true,
      notice: 'نسخة تجريبية: لم يتم سحب أي ملف من المنصة. التنزيل الحقيقي كيحتاج خدمة مرخّصة.',
      item: {
        ...base,
        id,
        url,
        platform: platform.id,
        title: `عنصر تجريبي من ${platform.label}`,
        author: platform.label,
        gradient: GRADIENTS[seed % GRADIENTS.length],
      },
    };
  },
};

/** Swap this single line to plug a licensed service in. */
export const ACTIVE_EXTRACTOR: Extractor = mockExtractor;

export const platformOf = (id: string): Platform | undefined => PLATFORMS.find((p) => p.id === id);

export const QUALITIES: Record<MediaKind, string[]> = {
  video: ['1080p', '720p', '480p', '360p'],
  image: ['أصلية', '1920px', '1280px'],
};

export const FORMATS: Record<MediaKind, string[]> = {
  video: ['MP4', 'WEBM', 'MP3 (صوت)'],
  image: ['JPG', 'PNG', 'WEBP'],
};
