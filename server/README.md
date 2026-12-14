# RSM4SOCIAL — local server

The site on GitHub Pages is a UI only: it never fetches a file from any platform. This folder is the
optional piece that can actually download, and it runs **on your own computer**, not on the internet.
Nothing here is deployed. The browser talks to it at `http://localhost:8787`.

It is a small wrapper around two open-source tools:

- **yt-dlp** — reads a URL and lists its formats, then downloads the one you pick.
- **ffmpeg** — merges video and audio, and converts to MP3 when you ask for audio only.

**Use it only for content you own, content under a permissive licence (Creative Commons, public
domain), or content you have explicit permission to download. Respect each platform's terms of
service and copyright law. What you download is your responsibility.**

## 1. Install the two tools

### Windows (PowerShell)

```powershell
winget install --id yt-dlp.yt-dlp -e
winget install --id Gyan.FFmpeg -e
```

If `winget` is not available, use Python instead:

```powershell
python -m pip install -U yt-dlp
```

and install ffmpeg from https://www.gyan.dev/ffmpeg/builds/ (unzip, then add its `bin` folder to PATH).

### macOS

```bash
brew install yt-dlp ffmpeg
```

### Linux

```bash
python3 -m pip install -U yt-dlp
sudo apt install ffmpeg        # or your distro's package manager
```

Check both are found (open a new terminal after installing):

```bash
yt-dlp --version
ffmpeg -version
```

## 2. Start it — one command

```bash
cd server
npm start
```

You should see:

```
RSM4SOCIAL local server → http://localhost:8787
```

Leave that terminal open while you use the site. Open https://darkcp0.github.io/RSM4SOCIAL/ — the site
checks for the server on load and shows a green bar ("متصل بالخادم المحلي") when it finds it. Without
the server the site stays in demo mode.

Downloads are written to `server/downloads/`.

## 3. Endpoints (for reference)

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/health` | versions of yt-dlp and ffmpeg |
| POST | `/formats` | `{ "url": "..." }` → title, duration, list of formats |
| POST | `/download` | `{ "url": "...", "formatId": "137", "audioOnly": false }` → `{ id }` |
| GET | `/progress?id=` | status, percent, and a file link when finished |
| GET | `/file?id=` | streams the finished file |

The server only binds to `127.0.0.1`, only accepts http/https URLs, and never shells out through a
string command (arguments are passed as an array).

## Notes

- Port already in use? `PORT=8788 npm start` (macOS/Linux) or `$env:PORT=8788; npm start` (PowerShell).
- Some platforms block downloaders. If yt-dlp reports an extraction error, that is the platform
  refusing, not a bug in the site.
- Keep yt-dlp current: `yt-dlp -U` (or `python -m pip install -U yt-dlp`).
