# Emma, moving

`app/emma-rig.js` draws the live Emma: her own picture on a shaped sheet (WebGL), so she turns her head, blinks, moves her
arm and hand, and her lips follow the word timing of the voice. It uses no video and costs nothing per lesson.

| file | what it is |
|------|------------|
| `app/emma/talk.webp`, `idle.webp`, `think.webp` | the same Emma in three poses, 760x720, head in exactly the same place |
| `app/emma/rig.json` | how her skin moves for each mouth muscle, lip line, eyelids, which cells hold picture |
| `app/emma/parts.png` | outline of her face, softened mouth corners, upper teeth |
| `app/emma/mouth.webp` | her filmed mouth for 14 sounds, all laid out alike, two soft edges, and four stages of her filmed blink |
| `app/emma/mouth.json` | for each sound, where every point of that layout (lips, teeth, chin) sits on her face; where the blink goes |
| `app/emma/move-*.mp4` | her filmed movements, no sound: `wait`, `listen`, `think` (loops), `tin` hand to chin, `tout` hand down, `wave`. Colour on top, see-through mask below |
| `app/emma/moves.json` | their size, and where her head (2x2 turn, then shift), hair tie and hoodie logo are in every picture, so a change moves them across instead of showing them twice |

- The voice and word timing come from `window.__clSpeech` (set in `app/whiteboard.html`).
- While she talks the points of the mouth layout slide from sound to sound and the pictures blend on top (`useMouth`, `lips`, `mouth`),
  so nothing ever flips. `EASE` is how softly. A sound's weights are in `__emma.muscles`, in the order of `names` in `mouth.json`.
- Without `mouth.json` she uses the drawn mouth: the table `S3` at the top of `app/emma-rig.js`. Gestures are in `move()`.
- The filmed mouth and blink come from one Higgsfield clip of her. `tools/emma/mouth/`: `marks.py` has the hand-placed lip, teeth and chin
  points, `geo.py` turns them into layouts, `export.py <tiles.jpg>` writes `mouth.json` and `mouth.webp`.
- `film()` in `app/emma-rig.js` picks the movement: waiting, listening, thinking, and a wave with her first words (her lips are laid over that film).
  Talking uses `talk.webp`. No films with less motion, a data saver, a slow device, or a phone that refuses to play them: the still pictures stay.
- The films come from one Higgsfield clip of her. `tools/emma/moves/`: `lib.py` loads the cut-out frames and lists the stretches (`SEQ`), `logo.py`,
  `track.py` and `paint.py` print the Chalkline logo on her hoodie, `align.py` and `spots.py` find her head, hair tie and logo, `tone.py` matches the colours,
  `lips.py` takes the wave's own smile out and says where her talking mouth goes there (the near half used on both sides, same middle, level with her eyes), `encode.py` writes the files.
- She draws 60 pictures a second, 30 while the board slides on a device that is falling behind.
- No WebGL, a missing file, or a device that cannot keep up: the older portrait in `whiteboard.html` stays.
- Check by hand in the console: `__emma.hold(); __emma.draw({pose:'talk', blink:0, m:__emma.test().S3.aa})`; add `from:'think'` to see a pose change halfway.
- Tests: `node tools/tests/emma.test.mjs`.

# Emma's video clips (older option, not used)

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
