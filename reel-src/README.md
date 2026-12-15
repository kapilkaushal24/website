# Showreel + Motion Lab source (made in code)

This folder is the source for `public/reel/`. The code lives here, in the website. The tools it uses are run from
`D:\Kapil\Instagram\AI Video Editor\Tools` and are not copied in: Lemo-Opuscar's render, audio and mastering tools, plus FFmpeg.

| File | What |
|---|---|
| `index.html` | All scenes. `?mode=reel` = the 32 s showreel; `?mode=loop&scene=<name>` = a 6 s loop (kinetic, edit, grade, track, neon, crt, spy, data) |
| `score.py` | 120 BPM score + SFX synced to the scene times, imports `Tools/lemo-opuscar/core/audio/sfx.py` → `audio/mix.wav` |
| `img/`, `fonts/` | Photos copied from `public/`, Geist fonts from `node_modules/geist` |
| `sheet.py` | Contact sheet of review stills |
| `out/`, `audio/`, `stills/`, `.venv/` | Local render outputs and the Python env (git-ignored) |

## Re-render (Git Bash; tools run from the Instagram Tools folder)

```sh
export PATH="$PATH:/c/Users/Kapil Kaushal/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin"
export PLAYWRIGHT_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe"
LIB="/d/Kapil/Instagram/AI Video Editor/Tools/lemo-opuscar"
F="/d/Ranveer/website/reel-src"
cd "$LIB"
node core/render/still.mjs "$F" 9.5 19 --out "$F/stills"                                    # check frames
node core/render/video.mjs "$F" --fps 30 --workers 5 --out "$F/out/reel_picture.mp4"
(cd "$F" && .venv/Scripts/python score.py)                                                  # first time: python -m venv .venv && .venv/Scripts/pip install numpy scipy soundfile pillow
sh core/render/mux.sh "$F/out/reel_picture.mp4" "$F/audio/mix.wav" "$F/out/showreel_2026.mp4" 30 1
node core/render/video.mjs "$F" --fps 30 --size 1280x720 --q "mode=loop&scene=neon" --out "$F/out/loop_neon.mp4"

# web copies into public/reel
ffmpeg -y -i "$F/out/showreel_2026.mp4" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart /d/Ranveer/website/public/reel/showreel-2026.mp4
ffmpeg -y -i "$F/out/loop_neon.mp4" -an -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -vf scale=960:-2 -movflags +faststart /d/Ranveer/website/public/reel/loop-neon.mp4
```

To change the name, numbers or end card, edit the text in `index.html` (scenes `nameTitle`, `stats`, `endCard`), then re-render.

## Aperture hero (lens/)
3D lens for the scroll-scrubbed hero, rendered with Lemo-Opuscar:
    cd "D:/Kapil/Instagram/AI Video Editor/Tools/lemo-opuscar"
    PLAYWRIGHT_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" node core/render/video.mjs D:/Ranveer/website/reel-src/lens --fps 24 --workers 2 --out D:/Ranveer/website/reel-src/lens/out/lens.mp4
Then extract frames (120 each) to public/aperture/lg (1600w) and public/aperture/sm (800w):
    ffmpeg -i lens/out/lens.mp4 -vf scale=1600:-2 -c:v libwebp -quality 72 -start_number 0 ../public/aperture/lg/%03d.webp
    ffmpeg -i lens/out/lens.mp4 -vf scale=800:-2  -c:v libwebp -quality 70 -start_number 0 ../public/aperture/sm/%03d.webp
Site screenshots: node shoot.mjs <outDir> [width] [height] (dev server on :3100).
