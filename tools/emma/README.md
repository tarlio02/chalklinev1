# Emma's video clips

The whiteboard plays short looping videos of Emma when `app/emma/clips.json` lists them. With an empty list
(as now) she stays the code-animated portrait, exactly as before.

## Clips

| name  | when it plays                                   | kind |
|-------|-------------------------------------------------|------|
| idle  | default; breathing, blinking, small head moves  | loop (required) |
| talk  | while her voice plays                           | loop |
| think | while the AI works on an answer                 | loop |
| point | while her pencil writes on the board            | loop |
| nod   | once, when the student finishes speaking        | once |
| wave  | once, the first time she appears                | once |

Missing clips fall back to `idle`. With reduced motion turned on, only `idle` plays.

## Making one

1. Generate from `tools/emma/emma-green.png` (Emma on flat green `#00B140`, 832x832), 3-5 s, static camera,
   plain green background. Best: start frame and end frame both this picture, so the clip loops perfectly.
2. `tools/emma/make_clip.sh raw.mp4 idle` (add `--loop` if the tool only took a start frame: the end is crossfaded
   into the start). Output goes to `app/emma/idle.mp4`, 512x512 H.264, about 60-150 KB.
3. Add it to `app/emma/clips.json`:
   `{"key":[0,177,64],"clips":{"idle":"idle.mp4","talk":"talk.mp4"}}`
   Optional: `"threshold":[0.16,0.30]` (how far from green counts as see-through: raise it if green edges show,
   lower it if parts of Emma go see-through), `"crop":[x,y,w,h]` (fractions of the frame that match her portrait).

The green is removed in the browser (WebGL), so the clips stay plain MP4s that play everywhere, iPad Safari included.
