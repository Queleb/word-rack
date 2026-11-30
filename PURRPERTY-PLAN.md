# Purrperty v2: overhaul plan

Inspired by a 2012 mobile property game the owner loved (reference screenshots shared in chat, Nov 30 2026):
selectable "rooms" the board sits in, a setup screen, a bottom action bar, a camera that zooms to the dice and follows tokens,
a deed pop-up on landing, a tap-the-board trade screen, and a zoomable Manage view.
Everything stays original (cat theme, our own art drawn in code); nothing is copied from that game's graphics or branding.

## Ground rules
- **Stay cool on the phone.** The whole project started because a Flash site overheated the phone. Animate only while something is happening
  (a roll, a move); nothing loops on idle screens; pause when the app is hidden.
- **Light and offline.** No game engine. Plain HTML/CSS/SVG and a little canvas. A map should add tens of KB, not megabytes.
- **One step at a time.** Each build ships something playable and gets playtested before the next.

## Honest feasibility

| Idea | Verdict | Notes |
|---|---|---|
| Setup screen (token, color, board/map, difficulty, house rules) | ✅ Easy | Pick your color and a token (cat paw, fish, yarn ball, mouse, etc.). House rules already exist (Nov 30 build). |
| Owner color bar under each owned property | ✅ Easy | Replaces the current tint; much easier to read at a glance. |
| Bottom bar: Roll / Trade / Manage / Settings | ✅ Easy | Settings = house rules (read-only), speed, smack talk, resume, main menu. |
| Landing pop-up: Buy (with "Are you sure?") / Pass / View deed / Trade / Manage / Settings | ✅ Easy | Same flow as the reference, our own styling. |
| Trade screen where you tap properties on a mini board | ✅ Medium | Mini board shows all properties colored by owner; tap to add/remove; cash steppers. |
| Manage view: zoom in, swipe around, tap a deed, mortgage/build | ✅ Medium | Same pinch/pan idea as Word Rack's board zoom. |
| A real, readable board (street names, prices, icons) | ✅ Medium, and **needed first** | Today's board relies on emoji and has no names. Zooming/camera only feel good with a proper board drawn in SVG. |
| Camera: top-down start, zoom to the dice, follow the token around the board | ✅ Medium–hard but doable | Done with GPU-friendly CSS 3D transforms (tilt + zoom + pan of the whole table), not a 3D engine. Smooth and cheap; only runs during rolls/moves. |
| Dice that tumble on the board | ✅ Medium | CSS 3D cubes thrown in a short scripted arc. Looks physical; it isn't a physics simulation. |
| A themed room around the board ("maps"), starting with **Space** | ⚠️ Doable in a stylized way | A drawn sci-fi room: starfield window (rendered once, gentle twinkle), metal floor, panels, glowing screens, round table. Think illustrated, not a 3D-modeled room like the reference. |
| A true 3D room with modeled furniture and a free-moving camera (like the reference) | ❌ Not recommended | Needs a 3D engine (three.js) plus 3D models: heavy, slow to build, and the most likely thing to heat up the phone. |
| The tiny "61 KB" demo style | ⚠️ Careful | Those are usually shaders running on the GPU every frame: beautiful, but that's exactly the heat problem. Fine for a still or slow-moving backdrop, not for something always animating. |
| Your own photos as maps (your room, backyard) | ✅ Great option | Best version: a photo taken **straight down at a real table/floor**, so the board looks like it's actually sitting there. Angled photos look like a sticker unless the camera angle matches. Compressed to ~150–300 KB each. |
| Free online rooms/scans (360° panoramas, 3D scans) | ⚠️ Possible, but | Free CC0 photo textures/panoramas exist (e.g. Poly Haven, ambientCG), but they're real-world places, not sci-fi rooms, and 360° panoramas mean a 3D viewer again. Your own photos are simpler and more personal. |

## Proposed builds
1. **Board + UI shell.** New SVG board with names, prices and icons; owner color bars; bottom bar (Roll/Trade/Manage/Settings);
   landing pop-up with buy confirmation; setup screen with token + color choice. *(No camera yet.)*
2. **Trade + Manage.** Tap-the-mini-board trade screen; zoom/pan Manage view with deeds, mortgage and building.
3. **Camera + dice.** Table tilt, zoom to tumbling dice, follow the token step by step, then ease back to the overview. Uses the speed setting.
4. **Maps.** Map picker on the setup screen. Space station first; then a cozy room and/or photo maps from the owner's own pictures.

Each build gets playtested before the next. The rules engine (`property-engine.js`) and the cats' strategy carry over unchanged.

## Open questions for the owner
- Token choices: cat-themed objects (paw, fish, yarn, mouse, bell, food bowl)? Or your own cat's photo as your token?
- Landscape (like the reference) or portrait (like everything else in the app)? Portrait is recommended for one-handed phone play.
- Which second map: cozy living room, backyard, or one of your own photos?
