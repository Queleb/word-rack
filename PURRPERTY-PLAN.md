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

## Decisions (Nov 30 2026)
- **Your token:** choose from cat-themed objects (paw, fish, yarn ball, mouse toy, bell, food bowl…). Cats keep their photo tokens.
- **Orientation:** portrait first. Landscape maybe later.
- **Maps, in order:**
  1. **Space station** (owner's childhood favorite, and the most forgiving to draw): a round table in a dark room ringed with big windows;
     starfield painted once to a canvas with a very slow twinkle, Earth + Moon in one window (gradients, no textures), a few glowing panels.
  2. **Cozy living room**, illustrated in code (not photos): wood floor + rug, couch, armchair, door, a plant or two, framed paintings,
     warm lamp light. Flat, stylized look, seen from the same fixed angle as the camera tilt.
  3. **Underwater**: sandy floor, kelp, coral, light rays as soft gradients, a few slow bubbles/fish. Keep motion minimal (heat).
  - Later, optional: **photo map** from one picture of the owner's real coffee table taken straight down. No scanning; wall photos etc.
    don't matter because only the table surface is used.
- How a map works: the board always sits on a table at the center; the room is an illustration around it, drawn to match the camera's tilt.
  When the camera zooms or pans, the room moves with the table, so it feels like one scene.
- Reference: reviews of the 2009 EA iPhone game describe the board on a table in a small furnished room with swipe-to-zoom. Same idea here.

## Build order (unchanged)
1. ✅ **Done Nov 30 2026.** Board + UI shell (SVG board with names/prices, owner color bars, bottom bar, landing pop-up with buy confirmation, setup screen with token + color).
2. ✅ **Done Nov 30 2026.** Trade + Manage (tap-the-mini-board trade screen; zoom/pan Manage view with deeds, mortgage, building).
3. ✅ **Done Nov 30 2026.** Camera + dice (tilt, zoom to tumbling dice, follow the token, ease back).
4. Maps: ✅ **Space station and Underwater done Dec 1 2026.** (Living room dropped at the owner's request; optional photo map later.)

## Build 1 notes (Nov 30 2026)
- Board is a square SVG drawn by `buildBoard()` in `property.html`: 1300 × 1300 units, corners 200, spaces 100 × 200.
  (A taller portrait board was tried and dropped Dec 1: the owner prefers square, leaving spare height for UI.)
  `layoutBoard()` sizes it to the space between the players row and the bottom bar, re-measured by a ResizeObserver
  (on iPhone the first measurement could be too big and the board covered the players row).
  Static layer (cells, names, icons, color bands) is drawn once and names are shrunk to fit with `getComputedTextLength`;
  the dynamic layer (owner bars, houses, price/rent, mortgage stripes, highlight) redraws on each render.
- Reading the board: color band on the inner edge = set; unowned spaces show the price; owned spaces get a small owner-color tag at the
  bottom of the space (owner's request Dec 1, instead of a full strip) and show the rent they charge now; stripes = mortgaged.
  Names on the side columns are limited to 2 lines (text shrinks a little if needed). Tokens sit toward the inner edge so the price/rent stays visible.
- Bottom bar: Roll (becomes End turn / Pay / Decide / Bid / Results), Trade, Manage, Settings. A context line above it holds
  extra buttons (Pay $50 / free card at the Vet, Bankrupt).
- Landing pop-up is a sheet (moves to the top when the space is low on screen): Buy → "Buy X? You'll have $Y left" → Yes / Not yet;
  Pass (auction); Deed / Trade / Manage / Settings. ✕ or tapping the board hides it; the Decide button brings it back. Auctions and
  cat offers use the same sheet style.
- Setup screen is full-screen: token (paw, fish, yarn, mouse toy, bell, food bowl, drawn as inline SVG) and color (8 choices,
  saved in `prop-me`); cats get the remaining colors. Old saves without a token get the paw.
- Settings: resume, house rules (read-only), speed, smack talk, dark mode, history, how to play, stats, quit to main menu
  (the game stays saved and can be continued).
- Tested at 390×844 and 375×667, light and dark, with automated full games (rounds and last-one-standing, all house rules on).

## Build 2 notes (Nov 30 2026)
- `boardCopy(overlay)` reuses the main board's drawn layers (names already fitted) plus a per-screen overlay; used by Trade and Manage.
- **Trade** (full screen): cat picker with photos; mini board where your spaces and the chosen cat's are tinted in each owner's color and
  everything else is dimmed. Tap to add/remove (✓ badge + outline); sets with houses show 🔒 and explain why. The board's middle holds
  "You give / Cat gives" with removable chips and cash steppers (−50/−10/+10/+50). Shows list value both ways. Cat decisions unchanged.
- **Manage** (full screen): Board / List tabs plus −/+ zoom buttons. Board tab = zoomable board (Word Rack's approach: the board is resized
  inside a natively scrolling box, so panning is smooth and cheap; pinch, double-tap, ctrl+wheel on desktop). Your spaces are lit, others dimmed.
  Tap a space: deed panel with status, rent now, Rents table toggle, Build / Sell house / Mortgage or Pay off, and a plain reason when
  building isn't allowed (need full set, build evenly, mortgages, bank out, cash). Shows the debt you're raising money for.
  List tab = the old compact list. Zoom/selection reset each time Manage opens.

## Dec 1 changes (after Build 2 playtest)
- **Real-board orientation:** each side space is drawn in its own 100 × 200 frame (band on top, name, price/rent, owner tag at the
  bottom) and rotated so its top faces the middle (`cellTf()`): bottom row upright, left column 90°, top row 180°, right column −90°.
  Owner tag now sits on the outer edge of each space. Names are a little smaller (18 units).
- **Pinch to zoom on the main board** (only the board zooms, like Word Rack): `#bzoom` scroll box around `#boardWrap`; ⤢ button
  appears while zoomed; when zoomed in, the view follows a moving token.
- **Trade: Clear** buttons reset each side's cash to $0.
- Tokens turn to face the middle like the space they're on (corners diagonal, always turning the short way); corner spaces are drawn
  rotated 45° like a real board. A cat's trade offer is outlined on the board (their pieces in their color, yours in yours) with a legend.

## How the cats judge trades (engine `judgeTrade`, retuned Dec 1)
The cat compares what it would own **after** the deal with **before**, looking at whole color sets:
- land counts at its printed price, so a swap is first "squared" on land value; mortgaged land counts less; cash counts dollar for dollar;
- finishing a set adds a set bonus (60% of the set's total price + $180). Hard+ lean slightly toward better sets (half of `GROUP_RANK`:
  orange ×1.125 … brown ×0.9). 2+ pieces with nobody else in the set adds a little; Hard+ value holding the one piece someone needs (blocking);
- then subtracts a share of the bonus for any set **you** would finish, counted once (Medium 0.82, Hard 0.71, Expert 0.8; Easy ignores it);
- accepts if it comes out ahead by its margin (Medium ~$10, Hard ~$30, Expert ~$50, each with a steady ±$10–15 wobble per deal and turn,
  so asks vary a little but asking again the same turn gets the same answer). Expert also plays the deal a few rounds ahead before saying yes.
- **Target check:** your 2 light blues for their 2 oranges when each of you finishes a set = land difference ($160) plus about
  $60–80 (Medium), $100–120 (Hard), $170–190 (Expert). Owner's targets were $50–70 / $90–125 / $150–200.
- **Counter-offers (`counterOffer`):** if the offer falls short by no more than ~45% of the deal's size (at least $150), the cat proposes a fix,
  either more cash (or less of its own) or one of your *lone* properties (you own only 1 in that set, unmortgaged, not from a set the
  deal is about), cheapest that works, giving change back if it's worth more. If you'd be left under $200 it asks for the property;
  otherwise a steady coin flip picks. Further off = a flat no.
- History: the first version valued each property separately (missed that two pieces finish a set) and counted your new set once per
  piece, so the swap needed ~$780 (Medium) / $1,110 (Hard). The first rewrite (also Dec 1) weighted set quality fully and asked $520 / $630
  on Hard / Expert, which the owner found too harsh (it locks sets up).


## Build 3 notes (camera + dice)
- **Camera** = one CSS transform on `#boardWrap` (`perspective() rotateX(tilt) scale() translate(focus)`), only while events play
  (`camTo`, `camHome`, `camReset` in `property.html`). Sequence per roll: tilt 32° and zoom 1.45× on the middle → dice thrown →
  swing to the token (2.1×), follow it space by space → hold → ease back to flat. Cards and long jumps (cards, Go to the Vet) ease back first.
  At rest the transform is removed entirely (flat board, no 3D layers), so nothing costs anything while idle.
- **Sharpness:** browsers draw a moving layer once at its starting size, so zooming that would blur. While the camera runs the board is
  laid out 2.1× bigger (`RS`) and scaled down, so zooming in never goes past real resolution.
- **Dice** are CSS 3D cubes (`initDice`, `throwDice`): thrown in from the bottom-left in a scripted arc (up, bounce, settle) with
  Web Animations, spinning several turns and ending with the rolled faces up. `FACE_ROT` maps each value to the cube rotation.
- **Game speed** scales everything (`K()` = step/95: slow ≈1.8×, normal 1×, fast ≈0.47×). Roll + move ≈ 3.4 s normal, 2.4 s fast, 5.8 s slow.
- **Settings → Camera + dice**: Full / My rolls / Off (`prop-anim` = "full" | "mine" | "off"; old "on" = full; also on the setup screen).
  My rolls = camera + thrown dice only on your turns; cats' dice just change face. Off = the old flat dice and board.
  Defaults to off if the phone asks for reduced motion.
- **iPhone fixes (Dec 1):** dice are sized in exact px (`sizeDice`) and lifted by half their size so no part is inside the board's
  surface (Safari cut faces apart and edges poked out); faces have a small radius plus an inner core so corners don't gap; at rest only
  the face showing the number is drawn (`restDice`). Tokens sit on a full-size layer lifted 3px above the board while the camera runs
  (they vanished/flickered from z-fighting), and token elements are reused instead of rebuilt on every redraw (photo flicker).
- Pinch zoom resets to 1× when the camera starts; pinching is ignored mid-animation.

## Build 4 notes (rooms / maps)
- `maps.js` holds the rooms. Each room is drawn ONCE onto a canvas (`#roomCv`, device pixel ratio capped at 2) in the same plane as the
  table, top-down, in board-width units (0,0 = board middle; canvas covers x ±1.2, y ±1.4). On a portrait phone you see about
  x ±0.55, y ±0.85 when zoomed out, so the interesting bits go above and below the board.
- With a room on, the board is 90% of the stage width (`boardScale`) so the table rim shows. The room layer (`#room`) is centred on the
  board and gets the **same camera transform** (`roomTf`: same perspective/tilt/zoom, offset in px since it isn't laid out bigger), set
  at the same moment with the same transition, so table and room move as one scene. `#bzoom` stops clipping while the camera runs.
- **Space station:** metal deck with plates and rivets, glowing guide lights, four corner consoles, a dark table with a cyan rim, and
  four observation windows: Earth (top), Moon (bottom), a nebula (left) and a ringed planet (right; the side windows show when the camera
  pans). Twinkle = ~15 tiny star dots that fade in/out a few at a time every 3.2 s (CSS opacity transition, no animation loop, skipped
  when the app is hidden).
- Picker: setup screen "Room" and Settings → Room (`prop-map`): Classic, Space station, Underwater.
- Adding a room: write `drawX(ctx)` (+ optional `twinkles()`), add it to `PropMaps` with `bg`/`boardScale`, mark it `ready`.
- **Underwater (Dec 1):** no table; the board floats in open aqua water. Bright sunlit water near the board fading to deep blue, a sea
  floor far below (sand, coral, kelp, washed blue for depth), the board's soft shadow on it, sun rays, a net of caustic ripples,
  a school of fish, a clownfish, yellow and blue tangs, a sea turtle and bubbles. Glints of sunlight fade in and out like the stars.
- Space station twinkle stars are kept well inside the windows (inset past the corner radius) so none sit on the deck.

## Dec 1: 3D dice removed (owner's call)
The thrown 3D dice kept having texture problems on iPhone Safari, so they were removed. Dice are the flat 2D dice again (quick shake).
The camera stays: **Settings → Camera: On / Off** (`prop-anim` "on"/"off"; older "full"/"mine" count as On). On = when anyone moves, the
table (and room) tilts, the camera follows the token space by space, then eases back. Game speed still sets how fast.
