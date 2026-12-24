#!/usr/bin/env bash
# Turns a clip from a video tool into one of Emma's app clips (app/emma/<name>.mp4).
#   tools/emma/make_clip.sh raw.mp4 idle            # clip made with the same start and end frame (already loops)
#   tools/emma/make_clip.sh raw.mp4 talk --loop     # clip made from a start frame only: the end is crossfaded into the start
# The clip must be made from tools/emma/emma-green.png (Emma on green #00B140, 832x832) so it lines up with her portrait.
# Output: 832x832 (scaled down to 512 to stay small), 24 fps, H.264, no sound, fast start. Then add the name to app/emma/clips.json.
set -euo pipefail
in="$1"; name="$2"; loop="${3:-}"
out="$(dirname "$0")/../../app/emma/$name.mp4"; mkdir -p "$(dirname "$out")"
fit="scale=832:832:force_original_aspect_ratio=decrease,pad=832:832:(ow-iw)/2:(oh-ih)/2:color=0x00B140,fps=24,scale=512:512:flags=lanczos"
if [ "$loop" = "--loop" ]; then
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in"); x=0.6
  ffmpeg -y -v error -i "$in" -i "$in" -filter_complex \
    "[0:v]$fit,trim=0:$(echo "$d-$x" | bc),setpts=PTS-STARTPTS[a];[1:v]$fit,trim=0:$x,setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=$x:offset=$(echo "$d-2*$x" | bc)[v]" \
    -map "[v]" -an -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 26 -preset slow -movflags +faststart "$out"
else
  ffmpeg -y -v error -i "$in" -vf "$fit" -an -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 26 -preset slow -movflags +faststart "$out"
fi
ls -l "$out"
