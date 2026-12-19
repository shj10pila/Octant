# Octant

Per-direction mouse sensitivity for any mouse. Octant finds the directions where your flicks land short or go too far, gives you five values for the free [Raw Accel](https://github.com/RawAccelOfficial/rawaccel) driver, and then checks blind whether the change makes you faster.

It's the same idea as Corsair's PureVector, which only works on the Sabre v3 PRO.

## Using it

Open the hosted copy, or `index.html` in Chrome or Edge. Pick your game, enter your sensitivity and follow the screens. A calibration run is 136 flicks and takes about three minutes. It runs fullscreen.

When the page can lock the mouse, the test looks like a game: the crosshair stays in the middle and the view turns, with the same field of view and perspective as your game. Mouse counts turn the view by your game's yaw value (CS2 and Apex 0.022, Valorant 0.07, Overwatch 2 0.0066), so every flick needs the same hand movement it would in a match. Inside frames that block mouse lock, such as the claude.ai artifact viewer, Octant uses a flat view with your normal cursor instead. Turn off Enhance pointer precision in Windows for that mode.

## Applying the values

The apply screen gives you one PowerShell command with your values filled in. Open the Raw Accel folder, type `powershell` in the address bar, paste the command and press Enter. It copies settings.json to settings.backup.json, writes the five values into every profile and runs writer.exe to apply them. Raw Accel keeps settings until you restart, so after a restart drag settings.json onto writer.exe again.

## The task

Each trial works like Aimlabs' Spidershot, which is also what PureVector's calibration uses. You click a bullseye in the middle, a blue target appears at one of eight directions (with up to 6 degrees of jitter) and one of three distances (12, 19 or 26 degrees of turn), and you flick to it and click. The first round of eight is warm-up.

For every flick Octant finds where the first, fast part of the movement ended, before any correction. That point is where speed drops below 12% of its peak, or where the mouse stops sending movement for more than 12 ms (a mouse sends nothing while it's still). Flicks that land under 35% or over 180% of the distance, or more than 25 degrees off line, are dropped.

A target stays up until you hit it, or for 3 seconds. Clicks never affect the flick measurement. Octant also records reaction time, where your first click landed, whether it was an instinct click (fired within 0.1 s of the flick stopping) or a confirmed one, extra clicks before the hit, and time to hit. These show per direction on the results target and in the blind check.

## From flicks to values

Raw Accel can scale right, left, down and up separately and rotate input, so Octant fits exactly those. For each half of the plane it takes the ratio between where the target was and where the first flick landed, using the matching part of every flick that points that way, diagonals included, and keeps the median. Rotation is the median sideways drift on horizontal flicks. The four values are scaled to average 1, so your overall sensitivity stays the same.

A value only changes when all of these hold:

1. The difference is larger than 2.5 times its uncertainty. Uncertainty comes from 250 resamples of whole rounds.
2. The odd and even rounds agree on the direction of the change.
3. The change is shrunk toward 1 in proportion to its noise and capped at 15%.

Results are drawn on a paper target: the blue shape is where your first flicks land per direction, the dashed shape is what the values should give. Because Raw Accel only has left, right, up and down, diagonals improve less than the cardinal directions.

Each run is saved in your browser, and Octant tells you whether the new run agrees with your previous one. Changes that show up twice are the ones worth applying.

## The blind check

The blind check runs 13 blocks of 8 flicks. The first block is warm-up. Of the other 12, a random 6 apply your correction inside the page and 6 don't, and you aren't told which. The score is time per target (from clicking the bullseye to clicking the target), averaged per block on a log scale. Octant tries all 924 ways of labelling 6 of the 12 blocks as corrected and reports how often chance alone gives a gap as big as yours. Mixed order means warming up and getting tired hit both settings equally, and the check uses new flicks, so a lucky calibration can't make itself look good.

## Testing

`test/` holds a simulated player and a runner that drive the real page in headless Chrome through a test hook. The hook only exists when the runner defines `window.__octantTest` before the page loads.

Two kinds of simulated players are used. The model player makes a minimum-jerk primary movement with a Fitts' law duration, endpoint noise of 5% of the distance, one to four corrective submovements after 110 to 200 ms, a slight tremor, 1000 Hz reports and whole-count rounding with carry. The replay player uses real point-and-click strokes from the [Balabit Mouse Dynamics Challenge](https://github.com/balabit/Mouse-Dynamics-Challenge) dataset, rotated and scaled onto each target and sped up to gaming speed. Timestamps are generated by the simulator, so the test machine's own delays never reach the analysis.

With a player that overshoots left by 12%, falls 8% short going up and drifts 3 degrees, model runs return a left value of 0.90 against an ideal 0.893, an up value of 1.08 to 1.10 against 1.087, and a rotation of about minus 3 degrees. In the blind check, all five of those runs came out as "It helps", with 13 to 16% less time per target.

Replayed real strokes vary far more (about 24% spread per flick against about 5% for the model), so Octant catches the bigger biases and leaves the rest alone. Two of four real-stroke runs came out as "It helps" and the other two as "No clear difference".

Unbiased players never had a value changed. Given a made-up fix of the same size, the blind check said "It hurts" or "No clear difference" every time and never "It helps".

The simulated timing of corrections is a model, not a measurement of you. The time savings above show the blind check works, not how much faster you'll get.

Run it with:

```
pip install playwright
python test/run.py 2
```

`test/run.py` uses Google Chrome at `/usr/bin/google-chrome`, or wherever the `CHROME` environment variable points, and the stroke file at `test/strokes.json`. `test/extract.py` rebuilds that file from a clone of the Balabit dataset.

## What the research says

Direction-dependent extent errors are well documented in reaching studies, where people under-compensate for the arm's different inertia in different directions, by different amounts per person. Aimlabs reports that each player's pattern is individual and consistent. Independent reviews of PureVector found no clear in-game gain, so "no clear difference" from the blind check is a normal and useful result.

## License

MIT
