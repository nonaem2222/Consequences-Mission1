# Instructions for an AI working on this game

## Who does what
The user tests, writes the story and decides the design. The AI codes. Don't build anything that wasn't asked for. Keep it simple and token-light. Don't remake parts that already work (especially the prologue).

## The user's rules
- Use the **Meshy models** (assets/models), not hand-built shapes, for planes, cars, buildings, grass and roads.
- Every car is the Meshy sedan, repainted (`ASSET.car(colour)`).
- The player's plane is the **yellow crop duster** (`ASSET.plane('player')`), the same one in the prologue and mission 1. No ground attached to it. The rusty/crashed duster is not the player's plane.
- Objectives sit at the bottom centre, GTA style, with key words in green: `objective(el,'Drive to the *motel*.')`.
- One fixed look for the player (`HERO`). No auto-walk or click-to-walk. File size doesn't matter.

## Files
- `Consequences.html`: the built game. It needs the `data/` folder next to it. **Don't edit it**; edit src/ and run `python3 src/build.py`.
- `data/`: the optimised models, ground textures and map, one script file each.
- `src/mission1.js`: mission 1 (map, buildings, phone, story steps, driving, GPS).
- `src/wanted.js`: pistol (50 ammo), witnesses and phone calls, police (1-3 stars), health, motel room, parking, saving.
- `src/prologue.js`, `prologue.html`, `prologue.css`: the prologue.
- `src/common.js`: model loading, car paint, planes, sounds.
- `src/lib/`: three.js r128, loaders, the characters and the 100-NPC rig.
- `assets/`: full-detail model copies (`models/`), the optimised ones the game is built from (`game/`), characters, animations, concept art, textures, map. Original Meshy zips are in the user's GitHub repo (ConsequencesGame).
- `tools/`: model conversion and the play-test script (they need node, three@0.128.0, playwright, gltf-transform; adjust paths first).
- `reference/`: old game code, notes and chat exports. Reference only.

## How it works
- The title menu sets `#prologue` or `#mission1` in the address and reloads; only that chapter runs.
- Mission steps are the `step` variable in `story()`: land, sell, wait, landing, walk, ask, price, sold, leave, police, point, away, hey, reply, take, gps, drive, walkin, pay, end.
- Vehicles face -z. Building fronts face +z.
- To add a building: put a GLB and a `_far` low-detail GLB in assets/game (create the folder; build.py turns them into data/), add its size to `KIND`, and add it to a district list in `plan()`.

## Check before handing over
Build, open with no console errors, and play mission 1 from landing to "Mission Passed" (tools/playtest_mission1.js).

## Wanted system (agreed with the user)
- Shoot someone: 1 star. Kill: 2. Three or more kills, or hurting police: 3.
- Stars come when a witness (on foot or in a car) finishes a phone call, or at once if police see it. Stop the caller and you get away with it.
- Gun shops are NOT built yet. Plan: only certain gas stations sell guns for money.

## Releases (user's rule, with their consent to push)
- Every update goes to GitHub (nonaem2222/Consequences-Mission1) as a **new** file: Consequences1.html, Consequences2.html, ... Run `python3 src/build.py N` with the next number. Never overwrite an older one.

## Motel room
- The room is the Meshy model `assets/models/Room.glb` (game copy `assets/game/room.glb`), standing beside the motel as Room 1. Code is in `src/wanted.js` (`roomGroup`).
- The player walks in: E opens or closes the door. No teleporting in or out. (Free roam and reloads may start him inside.)
- The model only had a bed wall and a door wall. The other two walls, roof, outer shell, sign and door frame are added in code. Furniture colliders are the `FURNITURE` list.

## Mission 2 ("Brunch") and police
- Code is in `src/mission2.js`. Diner = `assets/game/diner.glb` + `roof.glb`; the alley is built in code. Positions `DINER` and `ALLEY` are in `src/mission1.js`.
- Flow: Andres texts after mission 1 -> meet at diner -> talk -> drive home -> 4-star ambush -> alley -> motel -> warning. Afterwards Andres lives in the room (asleep or on the phone to Richard).
- The dialogue (`TALK`, `WARN`) is a draft; the user writes the story and may replace it.
- Police (`chase` in `src/wanted.js`): up to 4 stars, faster cars, ramming, roadblocks from 3 stars, search at last seen position.
- Open question: Andres uses the `mako` character model (as in the prologue), but Mako is a separate character in the story.


## Menu, saves, markers, guns (release 4)
- `src/game.js`: markers (`markerList`), pause menu with Brief, weapon wheel, aim assist, shot effects. New objectives should be a marker there, not a key press.
- `src/common.js`: settings (`CFG`), key remapping (`ACTIONS`), save slots. `src/shell.html`: main menu.
- Saving: walk into the blue marker by the motel bed (3 slots). Autosave holds progress between missions, not mid-mission.
- Target feel (the user's words): GTA San Andreas, with GTA V style guns.
