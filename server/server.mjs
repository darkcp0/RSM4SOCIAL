#!/usr/bin/env node
/**
 * RSM4SOCIAL local server.
 *
 * Runs on YOUR machine only (default http://localhost:8787). It is a thin wrapper
 * around yt-dlp and ffmpeg: it lists formats for a URL and downloads the one you
 * pick, streaming progress back to the site.
 *
 * Use it only for content you own, content under a permissive licence, or content
 * you have permission to download. Platform terms are your responsibility.
 */
import http from 'node:http';
import { spawn, execFile } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT || 8787);
const DOWNLOAD_DIR = path.resolve(process.env.DOWNLOAD_DIR || './downloads');
const ALLOWED_ORIGINS = [
  'https://darkcp0.github.io',
  'http://localhost:3000',
  'http://localhost:8099',
  'http://127.0.0.1:3000',
];

mkdirSync(DOWNLOAD_DIR, { recursive: true });

const jobs = new Map();

function cors(req, res) {
  const origin = req.headers.origin || '';
  const ok = ALLOWED_ORIGINS.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  if (ok) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function json(res, code, body) {
  const data = JSON.stringify(body);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(data) });
  res.end(data);
}

function run(cmd, args, { timeout = 60000 } = {}) {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout, maxBuffer: 64 * 1024 * 1024 }, (err, stdout, stderr) => {
      resolve({ code: err ? (err.code ?? 1) : 0, stdout: String(stdout || ''), stderr: String(stderr || '') });
    });
  });
}

function validUrl(raw) {
  try {
    const u = new URL(String(raw));
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) {
    chunks.push(c);
    if (Buffer.concat(chunks).length > 64 * 1024) throw new Error('body too large');
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  return JSON.parse(raw);
}

const server = http.createServer(async (req, res) => {
  cors(req, res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  try {
    if (url.pathname === '/health') {
      const [y, f] = await Promise.all([run('yt-dlp', ['--version'], { timeout: 8000 }), run('ffmpeg', ['-version'], { timeout: 8000 })]);
      return json(res, 200, {
        ok: true,
        ytdlp: y.code === 0 ? y.stdout.trim().split('\n')[0] : null,
        ffmpeg: f.code === 0 ? (f.stdout.split('\n')[0].match(/ffmpeg version (\S+)/)?.[1] ?? 'installed') : null,
        hint:
          y.code === 0 && f.code === 0
            ? 'ready'
            : 'install yt-dlp and ffmpeg, then restart this server (see server/README.md)',
      });
    }

    if (url.pathname === '/formats' && req.method === 'POST') {
      const body = await readBody(req);
      if (!validUrl(body.url)) return json(res, 400, { error: 'invalid url' });
      const r = await run('yt-dlp', ['-J', '--no-playlist', '--no-warnings', body.url], { timeout: 120000 });
      if (r.code !== 0) return json(res, 502, { error: 'yt-dlp could not read that URL', detail: r.stderr.slice(-800) });
      const info = JSON.parse(r.stdout);
      const formats = (info.formats || [])
        .filter((f) => f.vcodec !== 'none' && f.acodec !== 'none')
        .map((f) => ({
          id: f.format_id,
          label: `${f.height ? `${f.height}p` : f.format_note || 'audio'} · ${f.ext}`,
          ext: f.ext,
          height: f.height ?? null,
          filesize: f.filesize ?? f.filesize_approx ?? null,
        }))
        .filter((f, i, all) => all.findIndex((x) => x.label === f.label) === i)
        .sort((a, b) => (b.height ?? 0) - (a.height ?? 0))
        .slice(0, 12);
      return json(res, 200, {
        title: info.title,
        uploader: info.uploader ?? '',
        duration: info.duration ?? null,
        thumbnail: info.thumbnail ?? null,
        formats,
        licensed: Boolean(info.license),
      });
    }

    if (url.pathname === '/download' && req.method === 'POST') {
      const body = await readBody(req);
      if (!validUrl(body.url)) return json(res, 400, { error: 'invalid url' });
      const id = randomUUID();
      const outTemplate = path.join(DOWNLOAD_DIR, `${id}.%(ext)s`);
      const args = ['--no-playlist', '--newline', '-o', outTemplate];
      if (body.formatId) args.push('-f', String(body.formatId));
      if (body.audioOnly) args.push('-x', '--audio-format', 'mp3');
      args.push(body.url);

      const job = { id, status: 'running', progress: 0, file: null, error: null, startedAt: Date.now() };
      jobs.set(id, job);

      const child = spawn('yt-dlp', args, { stdio: ['ignore', 'pipe', 'pipe'] });
      let tail = '';
      child.stdout.on('data', (buf) => {
        const text = String(buf);
        tail = (tail + text).slice(-4000);
        const m = [...text.matchAll(/\[download\]\s+(\d+(?:\.\d+)?)%/g)];
        if (m.length) job.progress = Number(m[m.length - 1][1]);
      });
      child.stderr.on('data', (buf) => {
        tail = (tail + String(buf)).slice(-4000);
      });
      child.on('close', (code) => {
        if (code === 0) {
          const produced = readdirSync(DOWNLOAD_DIR)
            .filter((f) => f.startsWith(id))
            .map((f) => path.join(DOWNLOAD_DIR, f))
            .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
          job.status = produced ? 'done' : 'error';
          job.progress = 100;
          job.file = produced || null;
          if (!produced) job.error = 'yt-dlp finished but no file was produced';
        } else {
          job.status = 'error';
          job.error = tail.slice(-800) || `yt-dlp exited with code ${code}`;
        }
      });

      return json(res, 200, { id });
    }

    if (url.pathname === '/progress') {
      const job = jobs.get(url.searchParams.get('id') || '');
      if (!job) return json(res, 404, { error: 'unknown job' });
      return json(res, 200, {
        id: job.id,
        status: job.status,
        progress: job.progress,
        error: job.error,
        file: job.file ? `/file?id=${job.id}` : null,
        name: job.file ? path.basename(job.file) : null,
      });
    }

    if (url.pathname === '/file') {
      const job = jobs.get(url.searchParams.get('id') || '');
      if (!job?.file || !existsSync(job.file)) return json(res, 404, { error: 'file not ready' });
      res.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${path.basename(job.file)}"`,
      });
      createReadStream(job.file).pipe(res);
      return;
    }

    return json(res, 404, { error: 'not found' });
  } catch (err) {
    return json(res, 500, { error: String(err && err.message ? err.message : err) });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`RSM4SOCIAL local server → http://localhost:${PORT}`);
  console.log(`Downloads land in ${DOWNLOAD_DIR}`);
  console.log('Use it only for content you own or are permitted to download.');
});
