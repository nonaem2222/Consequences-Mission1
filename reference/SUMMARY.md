# New game (no name yet): handoff summary, 21 Dec 2026
**NOTE: WE STARTED A NEW GAME.** The Long Way Home is scrapped. Its NPCs and the Marcus / Mako / Andy / Alexandro idea carry over. Everything about the old game (chats/, map/, old_game/) is reference only, not a to-do list.

## Who does what
The user tests, writes the story and decides the design; the AI codes. Don't build anything not asked for. Keep it simple and token-light.

## Story
**Pre-story:** You were an olympiad student winning titles for your country. After moving schools nothing was the same: no friends left, sad, stopped studying, became a bad person. You got into crime, robbing small stores with a friend, barely paying rent, then planned one big robbery to be set for life.

**Prologue (bank heist):** Crew: Richard (hacker: deactivates the bank alarm, delaying police), Anna (getaway driver), Andres (gunman, protects the carrier), Solomon (helps carry the money). It ends with you fleeing in a stolen plane with no money, no identity, nothing.

**Start:** You land in Fresno, California. Unknown streets, no money, no connections.

**First mission:**
1. Find a buyer for the plane or its parts (search online, message people) while sitting by it in a field.
2. Another plane lands: Andres. He wants to buy yours without knowing it was for sale, because police are after his plane.
3. You ask where he got money and how he escaped. No answer. He hands you $500, just so you shut up and sell, and asks the price. You say $1000 (you don't know plane prices). He buys at once.
4. You recognise the money: it is from the heist. You yell for help, but he is gone.
5. Police arrive looking for Andres. They know him, not your name. You say you saw a man run off the opposite way from where he really went. They don't see the money.
6. As you walk away an officer shouts "HEY". You panic; he only says "Have a nice day". You say it back, thank him and leave quickly.
7. An open, unattended car by the road: you take it.
8. Ask the GPS for a motel (minimap in the bottom corner with directions).
9. A No-Tell-Motel called Tere: pay, get a room. Home, for now.

## Later (main part of the game)
- Marcus: retired hitman. Mako: corrupt cop with cartel ties. Andy: woman, software engineer. Alexandro: mafia higher-up, not the boss.
- In the old game: Marcus had met The Something, Andy was exposing her company (Nexora), Alexandro (El Antigers) planned a heist on rival La Palision. Not yet decided how much of that carries over (The Something especially).

## Wants
- World and graphics right before story coding. San Andreas style, own assets only (no ripped Rockstar files).
- The 100 NPC designs are kept. No auto / click-to-walk. Player has one fixed look.

## Current build: Fresno_Sandbox.html (open in a browser)
- Also an artifact: https://claude.ai/artifact/WtVutNV9QvgTcKeVnpEgsV
- A straight road with grass, power poles, far hills, warm haze. Not Fresno yet.
- WASD / arrows walk, Shift run, drag to look, wheel zoom.
- Keys: 1 random NPC, 2 ten NPCs, 3 Marcus, 4 Mako, 5 Andy, 6 Alexandro, 0 clear. Max 100. Random NPCs wander.
- Hero: dark brown messy hair, olive overshirt, white tee, dark jeans (Alexandro body, recoloured). Constant HERO in the file.
- The user likes it a lot. Only tested by the user; the AI has not run the sandbox.

## Files
- Fresno_Sandbox.html: the master game file (all code and models inside). Edit this one.
- source/characters: Meshy FBX + concept PNGs. source/animations: X Bot, Idle, Walking, Running. source/textures: ambientCG (CC0).
- source/mk.py: Blender (bpy 4.2) script that paints and rigs a character; paths need adjusting. source/rig.js: the 100-NPC generator (also inside the HTML).

## Also in this pack
- chats/: the old game's chat exports (they stop before the new game). map/: old city map, Draft 2 (not Fresno).
- old_game/: old summary and reference code (cars, police, store, GPS and so on). Not runnable on its own.
- 100_NPCs.jpg: the NPC designs.
- Barney's model files are left out. The NPC designs inside Fresno_Sandbox.html still use parts of his body.
