# Directional sensitivity calibrator

A free, open source way to give each mouse direction its own sensitivity, on any mouse. It's the same idea as Corsair's PureVector, which only works on the Sabre v3 PRO.

You flick to targets in eight directions in your browser. The page measures where your first flick lands in each direction compared with your own average, then writes values for [Raw Accel](https://github.com/RawAccelOfficial/rawaccel) that bring the weak directions in line. Raw Accel applies them system-wide, in every game.

Nothing here is a driver. The page is one HTML file, and Raw Accel is signed and already allowed by the Valorant, FACEIT and Quake Champions anti-cheat teams, according to its FAQ.

## How to use it

1. Open `index.html` in Chrome or Edge. Firefox can't turn off Windows pointer acceleration for a web page, so the numbers would be off.
2. Enter your CS2 sensitivity and click Start. Flick to each pink target and click it. Six rounds take about three minutes.
3. Run the blind test before applying anything (see below).
4. If the blind test says it helped, install Raw Accel, close its window, paste the five lines into `settings.json` inside your profile, and drag `settings.json` onto `writer.exe`.
5. Run the calibration again with your new values under "Current Raw Accel values". The direction map should come out flatter.

## What Raw Accel does with the values

From the driver source (`common/rawaccel.hpp`), each movement packet gets rotated by "Degrees of rotation", scaled by Output DPI / 1000, then y is multiplied by the Y/X ratio. After that, x is multiplied by the L/R ratio when it's negative (left), and y by the U/D ratio when it's negative (up). The L/R and U/D values exist only in `settings.json`. The Raw Accel window doesn't show them.

A diagonal is a mix of its horizontal and vertical values. It can't get a value of its own.

## Delay

Raw Accel changes packets inside the mouse driver's callback, before Windows hands input to games. There's no queue or buffer, and with acceleration off the work is a few multiplications per packet, which takes microseconds even at 8000 Hz. Fractions left over after scaling carry into the next packet, so no movement is lost.

One real cost: a value above 1 turns one sensor count into more than one, which makes the smallest step bigger. The page warns when that happens. The fix is to double your mouse DPI, halve your in-game sensitivity and halve Output DPI.

## Placebo and noise

A new setting almost always feels better for a day, so the page doesn't ask you to trust your feelings.

The blind test runs nine rounds. The first is warm-up, and the page applies your correction itself on a random half of the other eight without telling you which. At the end it compares time to hit, hit rate and how evenly your first flicks land across directions, then checks the time difference with an exact permutation test: it tries all 70 ways of labelling 4 of the 8 rounds as "corrected" and reports how often chance alone gives a gap as big as yours. Corrected and uncorrected rounds are mixed in a random order, so warming up or getting tired affects both equally. The test also runs on fresh flicks, not the ones used for calibration, so a lucky calibration run can't make itself look good.

The calibration itself guards against noise in three ways. Each value is shrunk toward 1 based on how uncertain it is, estimated from 300 bootstrap resamples. No value moves more than 15%. The page also compares the direction pattern from the odd rounds with the even rounds and warns when they don't agree, since a pattern that changes halfway through a run is probably noise.

Reviews of PureVector (KitGuru, TechRadar) found no clear in-game gain, so a result of "no reliable difference" is a normal outcome. It means you can skip the whole thing.

## How the flick is measured

The page uses Pointer Lock with `unadjustedMovement`, which gives raw counts with Windows acceleration off. Targets sit at the same distances in every direction, measured in counts so they match CS2 turns (0.022 degrees per count times your sensitivity). The first flick ends when speed drops below 12% of its peak, or when the mouse stops sending events for more than 12 ms. Flicks that land under 35% or over 180% of the distance, or more than 25 degrees off line, are dropped.

For each half of the screen (right, left, down, up), the correction is a least-squares fit of target position against where the flick actually landed, using the x and y parts of every flick that points that way, diagonals included. Rotation comes from the average sideways drift on horizontal flicks. The four values are then scaled so their average is 1, which keeps your overall sensitivity the same.

## Tests

```
node test/sim.js
```

This runs the analysis on a simulated player who overshoots left flicks by 14%, falls 7% short going up, and drifts 3 degrees on horizontal flicks. It should print an L/R ratio near 0.90, a U/D ratio near 1.08 and a rotation of -3.

## Limits

Windows only, because Raw Accel is Windows only. The calibration happens on a flat 2D screen, while games use perspective, so very wide flicks can feel slightly different in game. Your grip and posture during the test should match how you play.

## License

MIT
