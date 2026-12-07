# Glorg's Games: project notes

A personal, offline-capable game collection for phone, hosted on GitHub Pages from this repository.
These notes are for whoever continues the project (including a future Claude chat).

## The cats
Opponents and personalities throughout the games. Photos are `cat-*.jpg`; lines live in `cats.js`.

| Cat | Pronouns | Difficulty (Chess / Dice Duel) |
|---|---|---|
| Glorg (black & white, the mascot) | she/her | Easy |
| Sushi (black) | he/him | Medium |
| Squeex (grey) | she/her | Hard |
| Mojito (brown tabby) | he/him | Expert |

## Games built so far
| File | Game | Notes |
|---|---|---|
| `index.html` | Game menu | Shows "In progress" badges, dark mode toggle |
| `wordrack.html` | Word Rack (Scrabble-style) | ENABLE dictionary from GitHub (or `enable1.txt` if added here), `words.txt` fallback. 1–3 cat opponents, hints 5/3/1/0 by difficulty, smack talk, free swap when stuck. Fair draws: while the bag has 14+ tiles, racks with >4 vowels, no vowels/consonants or triples are quietly redrawn (same for cats). Avg 4-player scores Easy/Med/Hard/Expert ≈ 60/105/161/239 (Nov 30 rebalance). **Dec 7 Hard retune (2nd pass):** user found old Hard too pro (frequent obscure 7-letter bingos, 50+ turns: it picked 50–80% of the *best* move, and a bingo made "best" ~80) and the first fix (everyday-words only, `common-words.txt`, removed) far too easy (~under 20/turn). Now: any dictionary word; bingos considered on only 3% of turns (~1 per 12 games); otherwise 30% its best non-bingo move, else a random move worth ≥75% of that. Target from user: usually 15–40 per turn, usually beats a casual player but beatable. Self-play vs Medium with ENABLE: median 25, p10 12, p90 42, bingos 0.08/game (old Hard: median 18 but 0.56 bingos/game). Real games score higher than this sim (more open boards). |
| `hearts.html` | Hearts | 3 random cats, Mixed difficulty, Expert uses look-ahead (card counting), game speed setting |
| `sudoku.html` | Sudoku | 4 difficulties, notes, 3 hints, 3 mistakes, timer, score |
| `chess.html` + `chess-engine.js` | Chess | Cat tied to difficulty, engine runs in a background worker, rules verified with perft |
| `property.html` + `property-engine.js` + `maps.js` | Purrperty (Monopoly-style). House rules (Nov 30): auctions on/off, Nap Spot jackpot, double pay for landing on Breakfast Time, limited 32 houses / 12 hotels. **v2 overhaul done Dec 1 (see `PURRPERTY-PLAN.md`).** | Cat-themed board, 1–3 cats, 3 game lengths (last standing capped at round 80, rounds, net worth target). Trading both ways, auctions, mortgages, Vet's Office = jail. Expert (Mojito) uses look-ahead with identical dice per option; beats Hard ~78% 1v1. First build Nov 2026: expect playtest tweaks. |
| `dice.html` + `dice-ai.js` | Dice Duel (Yahtzee-style) | 1v1 vs a cat, campaign = beat all 4 cats in a row, game speed setting. House rule: extra 5-of-a-kinds can go in any box (wild for Full House/straights), +100 each. Dice sort low to high after each roll. |
| `mahjong.html` | Meowjong (mahjong solitaire, Dec 1 2026) | 4 portrait layouts: Paw Print (Easy, 54), Pyramid (Medium, 100), Cat Face (Hard, 100), Big Tower (Expert, 144). Tiles drawn in SVG symbols (dots, bamboo with a cat as the 1, characters with a corner number, winds with E/S/W/N, dragons); Flowers = the 4 cat photos (any matches any), Seasons = cat toys (any matches any). Every deal and every Shuffle is solvable (built from a random removal order). Undo, Hint (+10 s on the clock each, shown as a red "+10s"), Shuffle, darken-blocked-tiles toggle, timer, best time per layout, streaks, MJ1: stats codes. Save key `mahjong-save-v1`. |
| `match3.html` + `match3-engine.js` + `match3-levels.js` | Purrfect Match (match-3, Dec 2 2026) | 4 worlds × 10 levels, hosted by Glorg (Easy) / Sushi / Squeex / Mojito (Expert), plus Endless (no move limit, ends when stuck; level-ups multiply points). Gems drawn in SVG: fish, yarn, paw, bell, mouse, heart (5 colours early, 6 later). Specials: match 4 = laser pointer (row/column), L/T = catnip (diamond blast), 5 in a row = Glorg (clears a colour); special+special swaps combine. Goals: score, collect colours, fur (1–2 layers under gems), cardboard boxes (1–2 hits, gems fall behind them), lost socks (bring to the bottom; never spawn in edge columns). Leftover moves = "Zoomies!" lasers. Unlimited retries, stars 1–3, next level unlocks on a win. Auto-shuffle when stuck (levels). Hint wiggle after 9 s idle. Fast-animation and cat-comment toggles. Save `match3-save-v1`, progress `match3-prog-v1`, PM1: export codes. **Balancing:** `node tools/match3-sim.js [level] [games]` runs a greedy bot; `tools/match3-tune.js <level>` searches moves for a target bot win rate (W1 ≈98→90%, W2 90→80%, W3 84→70%, W4 78→60%) and sets stars from bot scores; `tools/match3-apply.js results.jsonl` writes them into the levels file. Re-tune after any rule change. |

Shared: `cats.js` (names, pronouns, win/lose/draw lines, table talk), `sw.js` (offline cache: bump `CACHE` and add new files to `FILES` whenever files change), `manifest.webmanifest` (app name "Glorg's Games").
Settings shared across games via localStorage: `wordrack-theme` (dark/light), `cats-talk` (smack talk on/off).
Every game: saves after each move, Export/Import stats codes, dark mode, "← Games" back link.

## Roadmap (agreed Nov 2026, narrowed Dec 1)
**Plan as of Dec 1:** Match-3 next (**done Dec 2: Purrfect Match**), then Poker, then maybe a Fortune Street-style game (stocks/districts on top of Purrperty's engine)
if it's feasible. The owner feels the rest (4–10) don't fit what this collection is for, so they're parked.

| # | Game idea | Feasibility | Notes |
|---|---|---|---|
| 1 | Yahtzee-style dice | Easy | **Done: Dice Duel** |
| 2 | Property trading (Monopoly / Fortune Street) | Big but doable | **First build done: Purrperty** (Monopoly-style). Possible later: Fortune Street-style stocks, house/hotel shortage, more trade features. |
| 3 | Match-3 (Bejeweled / Candy Crush) | Easy–medium | **Done Dec 2: Purrfect Match.** Both modes (levels with goals + Endless). First build: expect playtest tweaks to level difficulty. |
| 4 | Falling-bean puzzle (Mean Bean Machine) | Medium | Grid rules are simple. Versus a cat who sends junk beans would be great. |
| 5 | Peggle-style | Medium | Simple 2D physics; most work is fun peg layouts. |
| 6 | Maze tower defense (Xeno Tactic) | Medium–hard | Towers form the path, enemies route around them. Mostly balancing; make the last level beatable. |
| 7 | Two-sided battle (Age of War 2 / Battle Cats) | Medium–hard | Natural fit with the cats as units. Balancing units/upgrades/enemy behavior is the work. |
| 8 | Lane defense (Plants vs. Zombies) | Medium–hard | Content-heavy (many unit types) to stay interesting. |
| 9 | Endless runner | Medium | 2D side-scroller (Jetpack Joyride / Monster Dash) only, not 3D. Most constant animation, so hardest to keep cool. |
| 10 | Flick home run | Hardest to get right | Feel depends on lots of tuning; expect many playtest rounds. |
| 12 | Mahjong tile matching (solitaire) | Easy–medium | **Done Dec 1: Meowjong.** Original notes: Free tiles = nothing on top + an open left or right side; match identical pairs; any Flower matches any Flower, any Season any Season; clear the board to win. Tiles drawn in SVG (Unicode mahjong glyphs don't render reliably on iPhone). Ideas: cat-themed suits or cat bonus tiles, a "shuffle" and hint, guaranteed-solvable layouts. |
| 11 | Poker | Medium | **Next.** Two modes: standard Texas Hold'em vs the cats (betting, bluffing cat personalities), plus a simplified quick mode in the style of the New Super Mario Bros. DS dealer minigame (one draw/hold round, hand vs the dealer, betting a stack of coins). Turn-based, so light on battery. Suggested idea added Nov 2026. |

**Real-time games (4–10) must stay cool:** the whole project started because a Flash site overheated the phone.
Only redraw what moves, pause when the app is hidden, keep effects simple, and avoid always-running animation loops on menus.
All visuals are drawn in code (shapes, CSS, SVG); no outside art or assets.

## Working on this project
Development happens in Claude chats with this GitHub repo attached (Claude commits and pushes directly to `main`).
The first chat (Nov 2026) built everything up to the Purrperty house rules; it got very long, so new work continues in fresh chats.
A fresh chat should: attach `Queleb/word-rack`, read this file and `PURRPERTY-PLAN.md`, test changes in a phone-sized headless browser,
keep the offline cache list in `sw.js` updated (bump `CACHE`), and push to `main`.

## How updates are delivered
GitHub is connected to Claude (Nov 2026), so Claude commits and pushes updates straight to `main`; GitHub Pages redeploys within a minute or two.
On the phone, open the app while online: since Dec 1 the pages reload themselves once when an update finishes downloading in the first
20 seconds, so the new version usually appears on that first open. `sw.js` fetches with `cache: "reload"`/`"no-cache"` so GitHub Pages'
10-minute browser cache can't hand back stale files.
**When bumping `CACHE` in a script, read the file before opening it for writing** (a one-liner that did both at once emptied `sw.js`
from Build 2 until Dec 1, which broke offline play and updates).
Fallback if that ever stops working: Claude sends a zip; unzip, then **Add file → Upload files** here, drag in every file, **Commit changes**.
