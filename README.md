<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg">
    <img src="docs/banner.svg" alt="Octant, beta. Finds the directions your flicks land short or go too far, and evens them out on any mouse.">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/shj10pila/octant/releases/download/v0.1.21-beta/Octant.html"><img src="https://img.shields.io/badge/Download-Octant.html-1d4ed8?style=for-the-badge" alt="Download Octant.html"></a>
  <a href="https://github.com/shj10pila/octant/releases/download/v0.1.21-beta/Octant.zip"><img src="https://img.shields.io/badge/Download-Octant.zip-000?style=for-the-badge" alt="Download Octant.zip"></a>
</p>

<p align="center"><b>Octant.html</b> is the whole app in one file. <b>Octant.zip</b> adds the README, the tests and the images.</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-beta-7c9cff?style=flat-square" alt="Beta">
  <img src="https://img.shields.io/badge/Windows-0078D4?style=flat-square&logo=windows&logoColor=white" alt="Windows">
  <img src="https://img.shields.io/badge/Chrome_or_Edge-000?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome or Edge">
  <img src="https://img.shields.io/badge/License-MIT-000?style=flat-square" alt="MIT license">
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/test-dark.png">
    <img src="docs/test.png" alt="Octant test: click the bullseye, flick to the blue target">
  </picture>
</p>

## How to use it

1. Download **Octant.html**.
2. Double-click it. It opens in your browser.
3. Pick your game, type your sensitivity, and play the 3-minute test. About half the targets vanish as soon as you start moving, in random order: flick to where you remember it was and click, like a normal shot.
4. If Octant finds a pattern, run the blind check. If it says **It helps**, copy the one command it gives you and paste it into PowerShell in your [Raw Accel](https://github.com/RawAccelOfficial/rawaccel/releases) folder.

Octant is in beta. If a result looks wrong, open an issue with a screenshot of your results page.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/steps-dark.svg">
  <img src="docs/steps.svg" alt="1 Flick, 2 Measure, 3 Check, 4 Apply">
</picture>

Your hand doesn't move the mouse equally well in every direction. Most people land short in one or two directions and too far in others. Octant measures it with a drill: click the bullseye in the middle, then flick to a target in one of eight directions. It turns the result into settings for Raw Accel, a free signed mouse driver that applies them in every game.

Octant doesn't pick a sensitivity for you. Your overall sensitivity stays exactly where it is, and only the directions that land short or long get evened out. The downloaded Octant.html works offline.

The test looks like a game. The crosshair stays in the middle and the view turns, using your game's field of view and the same hand movement per degree as your game.

## What you get

<table>
  <tr>
    <th width="33%">1. Your direction map</th>
    <th width="33%">2. A blind check</th>
    <th width="33%">3. One command to apply</th>
  </tr>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/results-dark.png"><img src="docs/results.png" alt="Results drawn on a target"></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/verdict-dark.png"><img src="docs/verdict.png" alt="Blind check verdict"></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/apply-dark.png"><img src="docs/apply.png" alt="Apply screen with a PowerShell command"></picture></td>
  </tr>
  <tr>
    <td>Where your first flick lands in eight directions, compared with your own average, plus the five Raw Accel values that even it out.</td>
    <td>13 blocks of 8 flicks, with the fix on in some and off in others. Octant only says it helps if your times with the fix beat the others by more than luck would give.</td>
    <td>Backs up your Raw Accel settings, writes the values and applies them. Nothing to edit by hand.</td>
  </tr>
</table>

## Matches your game exactly

Octant turns the view by the same angle per mouse count as your game: counts × yaw × sensitivity. You only enter your game and its sensitivity. Your DPI, Windows pointer speed, display scaling and browser zoom don't need entering, because Octant reads the raw mouse counts your game reads.

At CS2 sensitivity 0.35, a 90 degree turn takes the same hand movement in Octant and in CS2 whatever DPI you use. Octant also uses your game's field of view, and you can pick native 16:9, 4:3 stretched or 4:3 black bars so targets look the way they do in game.

| Browser | Result |
|---|---|
| Chrome, Edge, Brave, Opera | Exact: raw counts |
| Firefox 152+, Safari 18.4+ | Raw counts, corrected for display scaling |
| Older browsers | Octant won't run, since it would only get the Windows cursor with your speed and acceleration in it |

## Supported games

| Game | Turn per mouse count (yaw) |
|---|---|
| Counter-Strike 2, Apex Legends, Deadlock, Quake Champions | 0.022 |
| Valorant | 0.07 |
| Overwatch 2, Call of Duty (MW3, Warzone, BO6) | 0.0066 |
| Fortnite | 0.005555 |
| Any other game | enter your cm/360 and DPI |

Changed your FOV, m_yaw or m_pitch, or use a different Y sensitivity in Fortnite? Open **Advanced** on the setup page.

## Questions

<details>
<summary><b>Does Raw Accel add input delay in games?</b></summary>

No delay you could measure. Raw Accel changes each mouse packet inside the driver, before Windows hands it to the game, with a few multiplications and no queue. Leftover fractions carry over, so no movement is lost.
</details>

<details>
<summary><b>Is it safe with anti-cheat?</b></summary>

Octant itself is a web page and never touches your games. Raw Accel is a signed driver, and [its FAQ](https://github.com/RawAccelOfficial/rawaccel/blob/master/doc/FAQ.md) says it works in FACEIT and Valorant matches, but also that it can't guarantee what an anti-cheat decides. If you're unsure, check your game's rules first.
</details>

<details>
<summary><b>I play tracking-heavy games. Is that a problem?</b></summary>

It can be. If left and right get different speeds, a target strafing back and forth moves under your crosshair at two speeds, and that can feel uneven. If you mostly track, tick **Tracking-safe** on the results page. Left and right then stay equal, up and down stay equal, and Octant only changes the vertical speed and the rotation. You get less of the fix, and the results page shows how much.
</details>

<details>
<summary><b>How do I know it works for me?</b></summary>

That's the blind check's job. You don't know which rounds use the fix, so feelings and placebo can't sway it. "No clear difference" is a normal result and means your current settings already work for you. If the fix only makes you faster by missing more, it says "Faster, but sloppier" and doesn't offer to apply it. A target you never hit counts as its full time limit, so skipping hard targets can't make a fix look good. Running the test again on another day also helps: Octant tells you when two runs agree.
</details>

<details>
<summary><b>Does it keep changing while I play?</b></summary>

No. The values stay the same until you run Octant again. Raw Accel forgets settings when the PC restarts, so Octant puts them back on its own a few seconds after you sign in. You don't have to do anything. You can turn that off, and the apply page has a one-line undo.
</details>

<details>
<summary><b>Does the test lag compared with my game?</b></summary>

Yes, slightly. A browser usually shows each frame one or two frames later than a game with V-Sync off. How far you turn per mouse movement is still exactly the same as in your game.

The lag doesn't change your values. Octant compares your directions with each other, and the lag is the same in every direction. In a test where simulated players saw the screen 50 and 100 ms late, the values stayed the same and only the time per target went up. The blind check has the same lag in both halves, so its result is fair too.
</details>

<details>
<summary><b>Does Octant remember my earlier runs?</b></summary>

Yes, in your browser on that PC. When you run it again with the same game, sensitivity, field of view and Raw Accel values within 30 days, Octant combines up to 3 runs, which cuts the noise and makes small patterns easier to trust. It only combines a run whose pattern agrees with today's within normal variation, so a friend using your PC or a changed setup doesn't get mixed in, and the results page says when a run was left out. You can switch to "This run only", or tap "Forget earlier runs". A different browser, a private window or clearing your browsing data starts fresh.
</details>

<details>
<summary><b>Does Octant send my data anywhere?</b></summary>

Only if you press "Share this run anonymously" on the results page. Nothing is sent otherwise. If you press it, Octant sends your game, sensitivity, results, the mouse path of each flick and your blind check result if you do one. No name, account, IP address or time of day is stored, only the date. "Delete it" next to the button removes the run straight away. The data is used to improve how Octant measures flicks.
</details>

<details>
<summary><b>Technical details</b></summary>

For every flick, Octant finds where the first fast movement ended: speed drops below 12% of its peak, the mouse sends nothing for more than 12 ms, or speed dips under 60% of its peak and then rises again by 10% of the peak (a correction that started before the flick finished). A correction that blends in with no dip at all can't be separated by speed, so it counts as part of the flick. Flicks landing under 35% or over 180% of the distance, or more than 25 degrees off line, are dropped. About half the targets after the warm-up are hidden, in random order. A hidden target vanishes as soon as your hand has moved 2% of the way toward it, and you click where you think it was. The click only ends the flick; Octant still measures where your hand first stopped. Vision needs about 100 ms to steer a movement, so a hidden flick has nothing to correct toward and shows where your hand really goes. Octant fits your values from the hidden flicks and checks them against the visible ones: a direction where the two lean opposite ways stays unchanged. When the hidden flicks alone are too few to be sure but all flicks together are, and both lean the same way, Octant uses the all-flicks value, which can be a little smaller. If fewer than 40 hidden flicks come out clean, it uses every flick and says so. Clicks never affect this measurement. A target stays up until it's hit, or until the time limit: 3 times your usual time to hit from your last run, between 2 and 5 seconds (2.5 seconds on your first run).

Raw Accel can scale right, left, down and up separately and rotate input, so Octant fits exactly those: the median ratio between target and first-flick landing for each half of the plane, diagonals included, plus the median sideways drift on horizontal flicks for rotation. Values average to 1, so overall sensitivity stays the same. A value only changes if it's larger than 2.5 times its uncertainty (250 resamples of whole rounds), both halves of the run agree on its direction, the change is at least 2% (smaller changes do nothing you could feel). One run changes a direction by at most 10% and rotation by at most 5 degrees, so a bigger pattern gets fixed over two runs with Check my fix in between.

The blind check runs 13 blocks of 8 flicks. After a warm-up block, 6 random blocks use the fix and 6 don't. The score is time per target on a log scale, with timed-out targets counted at the full limit, tested against all 924 ways of labelling the blocks. A faster result only counts as "It helps" if first-click hits didn't drop by more than 5 points and no more than 2 extra targets timed out. When two blind checks in a row with the same values both help, the verdict says so.

Octant also records reaction time, where your first click landed, instinct clicks (within 0.1 s of the flick stopping), extra clicks before the hit, and time to hit. Hover a direction on the results target to see them.
</details>

## Similar tools

- [Corsair PureVector](https://www.corsair.com/explorer/gamer/mice/how-to-use-purevector/): directional sensitivity built into Corsair's Sabre v3 Pro PureVector mice, calibrated in Aimlabs.
- [TrueTrack](https://github.com/FLASHBiRDone/TrueTrack): a free, open-source Windows app for mouse calibration and aim testing.
- [omnisens](https://github.com/zxpeng2007/omnisens): open-source per-direction sensitivity for any mouse, with an app or a small USB adapter.
- [Aimpath](https://github.com/azhapu/Aimpathcomp): a version of omnisens that shows each flick against a straight path.

## Testing

Every change is tested with simulated players. A script opens Octant in a hidden Chrome window, moves the mouse for the player and plays the whole test, blind check included. There are two kinds of player:

- A generated one that flicks smoothly, misses a little, reacts with a delay and corrects its aim.
- One that replays mouse movements recorded from people in the [Balabit mouse dataset](https://github.com/balabit/Mouse-Dynamics-Challenge).

Each player gets an aim problem we chose, so we know the right answer: left flicks 12% too far, up flicks 8% short, and a 3 degree tilt. Octant's values come out within about 0.01 of the right ones, and the blind check says the fix helps. Players with no aim problem get no changes, and a made-up fix never passes the blind check.

`test/flicks.py` checks the flick measurement on its own with hand-made movements: different polling rates, overshoots, stopping and correcting, and corrections that start before the flick ends.

To run the tests yourself:

```
pip install playwright
python test/run.py 2
```

## License

MIT
