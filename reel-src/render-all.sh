#!/bin/sh
# Re-renders every motion asset of the site with the tools in the Instagram Tools folder and copies web versions to public/.
set -e
export PATH="$PATH:/c/Users/Kapil Kaushal/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin"
export PLAYWRIGHT_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe"
LIB="/d/Kapil/Instagram/AI Video Editor/Tools/lemo-opuscar"
F="/d/Ranveer/website/reel-src"
P="/d/Ranveer/website/public"
mkdir -p "$F/out" "$F/lens/out" "$F/leak/out" "$P/reel" "$P/aperture/lg" "$P/aperture/sm" "$P/fx"
cd "$LIB"
echo "== lens"
node core/render/video.mjs "$F/lens" --fps 24 --workers 2 --out "$F/lens/out/lens.mp4"
rm -f "$P"/aperture/lg/*.webp "$P"/aperture/sm/*.webp
ffmpeg -y -loglevel error -i "$F/lens/out/lens.mp4" -vf scale=1600:-2 -c:v libwebp -quality 72 -start_number 0 "$P/aperture/lg/%03d.webp"
ffmpeg -y -loglevel error -i "$F/lens/out/lens.mp4" -vf scale=800:-2 -c:v libwebp -quality 70 -start_number 0 "$P/aperture/sm/%03d.webp"
echo "== leak"
node core/render/video.mjs "$F/leak" --fps 24 --size 1280x720 --workers 2 --out "$F/leak/out/leak.mp4"
ffmpeg -y -loglevel error -i "$F/leak/out/leak.mp4" -an -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -vf scale=960:-2 -movflags +faststart "$P/fx/light-leak.mp4"
echo "== reel"
node core/render/video.mjs "$F" --fps 30 --workers 3 --out "$F/out/reel_picture.mp4"
if [ ! -f "$F/audio/mix.wav" ]; then (cd "$F" && .venv/Scripts/python score.py); fi
sh core/render/mux.sh "$F/out/reel_picture.mp4" "$F/audio/mix.wav" "$F/out/showreel_2026.mp4" 30 1
ffmpeg -y -loglevel error -i "$F/out/showreel_2026.mp4" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$P/reel/showreel-2026.mp4"
ffmpeg -y -loglevel error -ss 9.6 -i "$P/reel/showreel-2026.mp4" -frames:v 1 -q:v 3 "$P/reel/showreel-poster.jpg"
echo "== loops"
for s in kinetic edit grade track neon crt spy data; do
  node core/render/video.mjs "$F" --fps 30 --size 1280x720 --workers 3 --q "mode=loop&scene=$s" --out "$F/out/loop_$s.mp4"
  ffmpeg -y -loglevel error -i "$F/out/loop_$s.mp4" -an -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -vf scale=960:-2 -movflags +faststart "$P/reel/loop-$s.mp4"
  ffmpeg -y -loglevel error -ss 3 -i "$P/reel/loop-$s.mp4" -frames:v 1 -q:v 4 "$P/reel/loop-$s.jpg"
done
echo "== done"
