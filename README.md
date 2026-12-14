# RSM4SOCIAL

Arabic RTL, mobile-first UI for saving videos and images from social platforms — a Netflix-style dark
interface with a paste-URL hero, platform detection, preview modal with quality/format choice, a
download queue and a local history.

**The Pages site is UI only.** Extraction sits behind `Extractor` in `lib/adapters.ts` and ships with a
mock adapter: it fabricates demo items and never touches a platform. Real downloading is the optional
local server in [`server/`](./server), which you run on your own machine with yt-dlp and ffmpeg.

```bash
npm install
npm run dev          # http://localhost:3000
NEXT_PUBLIC_BASE_PATH=/RSM4SOCIAL npm run build   # static export in out/
```

Live: https://darkcp0.github.io/RSM4SOCIAL/

## Plugging in a licensed service

Implement the `Extractor` interface in `lib/adapters.ts`:

```ts
export interface Extractor {
  name: string;
  match(url: string): boolean;
  resolve(url: string): Promise<ResolveResult>;
}
```

then point `ACTIVE_EXTRACTOR` at it. Nothing in the UI needs to change.

Use only content you own or are permitted to download.
