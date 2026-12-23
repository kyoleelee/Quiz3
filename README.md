# Quiz3 · From Random Circles to Void Drift

In 2016, Rui Li wrote a Java program for ECE 535 to draw 1,000 random circles without letting them overlap. These three browser projects explore what happens when you let players draw the circles themselves, then put a spaceship in the middle of them.

| Version | What you can do | Open in your browser |
| --- | --- | --- |
| V1 · Random Circles | Generate a new SVG in one click | [Generate circles](https://kyoleelee.github.io/Quiz3/) |
| V2 · Circle Studio | Grow, pop and recolor circles | [Open the studio](https://kyoleelee.github.io/Quiz3/v2/) |
| V3 · Void Drift | Pilot a ship through a field of moving orbs | [Play the game](https://kyoleelee.github.io/Quiz3/v3/) |

## V1 · Random Circles

[**Generate circles**](https://kyoleelee.github.io/Quiz3/) · [Source](src/index.html)

The browser version of the original assignment draws 1,000 circles on a 1,000 × 1,000 canvas. Each candidate gets a random center and radius. If its center is closer to another circle’s center than the sum of their radii, the generator tries again.

Click **Regenerate** for a fresh composition or **Download SVG** to save it. Circles at the edges can extend beyond the frame, just as they did in the original program.

[![Random Circles showing a thousand multicolored circles with black outlines](docs/v1.jpg)](https://kyoleelee.github.io/Quiz3/)

## V2 · Circle Studio

[**Open the studio**](https://kyoleelee.github.io/Quiz3/v2/) · [Source](src/v2/index.html)

Try **Clear**, then press and hold anywhere on the canvas. Your circle grows until you release it, reach the radius limit or run out of room. Tap a circle to pop it and make space for a new one.

Switch to **Auto Fill** to watch the gaps fill in. Adjust the target count and maximum radius, try six color palettes, and watch the coverage percentage change. Use **Undo** to step back or **Export SVG** to keep your favorite composition.

[![Circle Studio with the Bauhaus palette, circle controls and live coverage statistics](docs/v2.jpg)](https://kyoleelee.github.io/Quiz3/v2/)

## V3 · Void Drift

[**Play Void Drift**](https://kyoleelee.github.io/Quiz3/v3/) · [Source](src/v3/)

[![Void Drift title screen with a starfighter and glowing orbs](docs/v3.jpg)](https://kyoleelee.github.io/Quiz3/v3/)

The circles are moving now. Matching colors annihilate each other on contact. Different colors bounce according to their mass, and a much smaller orb can shatter against a larger one.

Click **Start Flight** and choose a starting level. Each level lasts **25 seconds** and gives you three lives. Start on **Easy** to play all three levels, **Medium** to play the last two, or **Hard** for a single round in the densest swarm.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Arrow keys | Drag on the playfield |
| Fire above and below | Hold Ctrl | Hold Fire |
| Pause / resume | P | Pause / Resume |
| Return to the main menu | Esc twice during flight | Exit |

Collect the gold **Ammo** pickup for 12 volleys. The green **Shield** absorbs one hit. Each level offers five ammo drops and one shield, so decide when a detour is worth the risk.

[![Void Drift on Hard with a gold ammo pickup, incoming orbs and the ship near the bottom of the playfield](docs/flight.jpg)](https://kyoleelee.github.io/Quiz3/v3/)

## Run locally

Clone the repository and open `src/index.html`, `src/v2/index.html` or `src/v3/index.html` in a browser. No build step is required. Keep the V3 files together so the game can load its script and menu music.

The readable source lives in [src/](src/). GitHub Pages serves the compact builds from the repository root, `v2/` and `v3/`.
