# The Long Way Home - handoff summary (21 Dec 2026)

## Who does what
User tests, writes story and design; the AI codes. Don't build anything the user hasn't asked for.
Keep updates simple and token-light. Versions: Chapter + number + letter.

## Story
Wrongly locked in an asylum for 5 years, the player escapes and tries to get home. The Something (black figure, glowing white eyes) doesn't want that.
Ch1 drive, figure, crash, gas station. Ch3 $3500 car shop. Ch4 Barney (dying, believes you) leaves cash, then gives $5000. Ch5 campsite. Ch6 night hunt, hunting, dream.
Ch7 The Something talks: behave, don't run; Barney's wife taught it not to harm. Ch8 friend from asylum, luxury hotel (7th floor), then lay low in a big city.
Later idea: Barney was your kindergarten caregiver and deals with The Something to protect you. Make The Something good only near the end (ch10/11 or later).

## GTA-style part (ch8 onward)
M key opens a city map; blue "?" bubbles say "Possible meeting"; objective is "Explore the city". No crime route at first.
- Marcus: retired hitman who met The Something and wants to meet it. Office on Business Row. Gives first gun after you talk. Heist sharpshooter.
- Mako: corrupt cop with cartel ties, at a laundromat in Eastside. Sabotages police alarms.
- Andy: woman, software engineer exposing her company (Nexora, Tech Quarter). House in Greenfield. Remote hacker in heist.
- Alexandro: higher-up (not boss) of El Antigers mafia, office in Old Town. Heist on rival La Palision (Docks). Undercover route scrapped.
Heist: you, Alexandro, Marcus on site; silenced weapons. Q = weapon wheel. Gun shops placed with the map, working later.
Order: graphics, city map, guns, Marcus, Mako, Andy, Alexandro, heist.

## State
Latest delivered game: Chapter8y. Folder game (index.html, js, css, lib) + Windows installer (Install.bat).
- Barney model is in (js/00e-barney.js): checked in a test browser on the first old man (03-ch1-world-items.js). Also swapped in ch3 town (11) and ch6 dream (22), unchecked; it may not sit or lie down. Young Barney (ch6 kindergarten) is still the old model.
- The Something has a new tall thin model (not seen in game).
- City: new parked cars and upgraded buildings. Big city and M-key map are NOT in the game. Map = map/ Draft2 image (fix: freeway crosses La Palision base, one interchange in water, overlapping labels).
- barney/ holds the Blender script (bpy) that paints, rigs and animates a Meshy model, plus its GLB output.

## Next
Graphics: San Andreas look (own assets, no ripped Rockstar files), buildings to match the character art. Barney and The Something are done; still to add Alexandro, Mako, Andy, Marcus, then NPC variants and more SA-style buildings.
NPCs: no models; make variants of the main characters (height, width, colours).
Characters: Meshy FBX, untextured, no skeleton; paint from the concept PNG and rig to the X Bot skeleton (65 bones). Animations: Idle, Walking, Running (30 fps).
Mako's patches say "Los Santos Police": change them.

## Files
chats/ are older exports. textures/ are ambientCG (CC0), shrunk to 512px colour + normal to fit one zip.
