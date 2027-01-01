# Tumblebuds

A small 3D puzzle game for phones and desktops with three stories: in The Journey Home the Buds find their way back to Buddletop (30 levels); in The Dino Egg they bring Rori, a baby dinosaur, home to her mama on Dinosaur Island (24 levels, three more skills: swim ring, wings, slide); in The Moon Lamp they help Pip, a little star, collect the star pieces of the broken moon lamp (30 levels across cloud stairs, crystal moon, ice comet, robot station and star forge; star pieces to collect, hard blocks, buttons and doors, bounce clouds, two more skills: star bridge and turn). Each story opens once the one before is finished.

**Play:** https://johnnyffm.github.io/tumblebuds/

It can be installed as an app from the browser menu ("Install" / "Add to Home Screen") and then runs fullscreen and offline.

## Development

- `index.html` is the whole game (single source).
- `node build.js` writes the installable version into `docs/`, which GitHub Pages serves (`--keep` leaves the version number as it is).
- `node test-levels.js index.html` plays every level of all three stories with a scripted solution (a third argument 1, 2 or 3 picks one story); `node lv.js <level> [story 0|1|2]` prints a level as text.
- Spoken lines: `node voice-lines.js`, then `python make-voice.py`, then build.
- `?story=2` in the address opens The Dino Egg directly and `?story=3` The Moon Lamp, `?all` unlocks every level, `#lv7`, `#map`, `#dintro`, `#dend`, `#mintro`, `#mend` jump to a level, the map or a movie.

## Copyright

© 2026 JohnnyFFM. All rights reserved.

The source is public so the game can be hosted here. No licence is granted to copy, modify or redistribute the code, the name "Tumblebuds", the characters or the artwork.

Third-party: [three.js](https://threejs.org) r128 (MIT licence), bundled as `docs/three.min.js`.
