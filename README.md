<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg">
    <img src="docs/banner.svg" alt="Octant, beta. Finds the directions your flicks land short or go too far, and evens them out on any mouse.">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/shj10pila/octant/releases/download/v0.1.23-beta/Octant.html"><img src="https://img.shields.io/badge/Download-Octant.html-1d4ed8?style=for-the-badge" alt="Download Octant.html"></a>
  <a href="https://github.com/shj10pila/octant/releases/download/v0.1.23-beta/Octant.zip"><img src="https://img.shields.io/badge/Download-Octant.zip-000?style=for-the-badge" alt="Download Octant.zip"></a>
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
3. Pick your game, type your sensitivity, and play the 3-minute test. About half the targets, picked at random, vanish as soon as you start moving. Flick to where you remember the target was and click.
4. If Octant finds a pattern, run the blind check. If it says **Faster with the fix**, copy the one command it gives you and paste it into PowerShell in your [Raw Accel](https://github.com/RawAccelOfficial/rawaccel/releases) folder.

Octant is in beta. If a result looks wrong, open an issue with a screenshot of your results page.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/steps-dark.svg">
  <img src="docs/steps.svg" alt="1 Flick, 2 Measure, 3 Check, 4 Apply">
</picture>

Most people's flicks land short in some directions and go too far in others. In the test you click a bullseye in the middle, then flick to a target in one of eight directions. Octant turns the result into settings for Raw Accel, a free mouse driver that applies them in every game.

Your overall sensitivity stays the same. Octant only changes the directions that land short or go too far. It works offline.

The crosshair stays in the middle and the view turns, like in a first-person game.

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
    <td>13 blocks of 8 flicks, with the fix on in some and off in others. It says you're faster with the fix only if the gap is bigger than luck would give.</td>
    <td>Backs up your Raw Accel settings, writes the values and applies them. You don't have to edit any files.</td>
  </tr>
</table>

## Matches your game

Octant turns the view by the same angle per mouse count as your game (counts × yaw × sensitivity). You only enter your game and its sensitivity. It reads raw mouse input like your game does, so your DPI and Windows pointer speed don't matter here.

At CS2 sensitivity 0.35, a 90 degree turn takes the same hand movement in Octant and in CS2 whatever DPI you use. Octant also uses your game's field of view, and you can pick native 16:9, 4:3 stretched or 4:3 black bars so targets look the way they do in game.

| Browser | Result |
|---|---|
| Chrome, Edge, Brave, Opera | Raw counts |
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
<summary><b>Is it a cheat?</b></summary>

No. It only changes your mouse sensitivity in each direction. It doesn't aim for you, and it doesn't read or change anything in your game.
</details>

<details>
<summary><b>I play tracking-heavy games. Is that a problem?</b></summary>

It can be. If left and right get different speeds, a target strafing back and forth moves under your crosshair at two speeds, and that can feel uneven. If you mostly track, tick **Tracking-safe** on the results page. Left and right then stay equal, up and down stay equal, and Octant only changes the vertical speed and the rotation. You get less of the fix, and the results page shows how much.
</details>

<details>
<summary><b>How do I know it works for me?</b></summary>

Run the blind check. It turns the fix on and off without telling you, then compares your times. "No clear difference" is a common result. It means the gap was too small to tell apart from luck, so keep your current settings. If the fix makes you faster but you miss more, it says "Faster, but less accurate" and doesn't offer to apply it. A target you never hit counts as the full time limit. Octant also tells you if a run on another day gives the same result.
</details>

<details>
<summary><b>Does it keep changing while I play?</b></summary>

No. The values stay the same until you run Octant again. Raw Accel forgets settings when the PC restarts, so Octant puts them back on its own a few seconds after you sign in. You don't have to do anything. You can turn that off, and the apply page has a one-line undo.
</details>

<details>
<summary><b>Does the test lag compared with my game?</b></summary>

Yes, slightly. A browser usually shows each frame one or two frames later than a game with V-Sync off. You still turn the same amount per mouse movement as in your game.

The lag doesn't change your values. Octant compares your directions with each other, and the lag is the same in every direction. In a test where simulated players saw the screen 50 and 100 ms late, the values stayed the same and only the time per target went up. The blind check has the same lag in both halves, so its result is fair too.
</details>

<details>
<summary><b>Does Octant remember my earlier runs?</b></summary>

Yes, in your browser on that PC. When you run it again with the same game, sensitivity, field of view and Raw Accel values within 30 days, Octant combines up to 3 runs, which makes small differences easier to measure. It leaves out a run that looks too different from today's and says so on the results page. You can switch to "This run only", or click "Forget earlier runs". A different browser, a private window or clearing your browsing data starts fresh.
</details>

<details>
<summary><b>Does Octant send my data anywhere?</b></summary>

Only if you press "Share this run anonymously" on the results page. Nothing is sent otherwise. If you press it, Octant sends your game, sensitivity, results, the mouse path of each flick and your blind check result if you do one. No name, account, IP address or time of day is stored, only the date. "Delete it" next to the button removes the run straight away. The data is used to improve how Octant measures flicks.
</details>

<details>
<summary><b>Technical details</b></summary>

For every flick, Octant finds where the first fast movement ended: speed drops below 12% of its peak, the mouse sends nothing for more than 12 ms, or speed dips under 60% of its peak and then rises again by 10% of the peak (a correction that started before the flick finished). A correction that blends in with no dip at all can't be separated by speed, so it counts as part of the flick. Flicks landing under 35% or over 180% of the distance, or more than 25 degrees off line, are dropped. About half the targets after the warm-up are hidden, in random order. A hidden target vanishes as soon as your hand has moved 2% of the way toward it, and you click where you think it was. The click only ends the flick; Octant still measures where your hand first stopped. Vision needs about 100 ms to steer a movement, so a hidden flick has nothing to correct toward and shows where your hand really goes. Octant fits your values from the hidden flicks and checks them against the visible ones: a direction where the two lean opposite ways stays unchanged. When the hidden flicks alone are too few to be sure but all flicks together are, and both lean the same way, Octant uses the all-flicks value, which can be a little smaller. If fewer than 40 hidden flicks come out clean, it uses every flick and says so. Clicks never affect this measurement. A target stays up until it's hit, or until the time limit: 3 times your usual time to hit from your last run, between 2 and 5 seconds (2.5 seconds on your first run).

Raw Accel can scale right, left, down and up separately and rotate input, so Octant fits exactly those: the median ratio between target and first-flick landing for each half of the plane, diagonals included, plus the median sideways drift on horizontal flicks for rotation. Values average to 1, so overall sensitivity stays the same. A value only changes if it's larger than 2.5 times its uncertainty (250 resamples of whole rounds), both halves of the run agree on its direction, the change is at least 2% (smaller changes do nothing you could feel). One run changes a direction by at most 10% and rotation by at most 5 degrees, so a bigger pattern gets fixed over two runs with Check my fix in between.

The blind check runs 13 blocks of 8 flicks. After a warm-up block, 6 random blocks use the fix and 6 don't. The score is time per target on a log scale, with timed-out targets counted at the full limit, tested against all 924 ways of labelling the blocks. A faster result only counts as "Faster with the fix" if first-click hits didn't drop by more than 5 points and no more than 2 extra targets timed out. When two blind checks in a row with the same values are both faster, the result says so.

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

Each player gets an aim problem we picked, so we know the right answer. Results from the last 38 runs:

| Player | Octant's values | Blind check |
|---|---|---|
| 12 with a big problem (left 12% too far, up 8% short, 3 degree tilt) | Right direction in all 12, within 0.04 of the right value | Faster with the fix in 11 |
| 12 with a small problem (left 6% too far, up 5% short) | Right direction in all 12, within 0.03 of the right value | Faster with the fix in 3, no clear difference in 9 |
| 14 with no problem | No changes in all 14 | Not needed |

So a small problem usually gets fixed, but one blind check often can't prove it. These are simulated players. There isn't enough data from people yet to say how much Octant helps.

`test/flicks.py` checks the flick measurement on its own with hand-made movements: different polling rates, overshoots, stopping and correcting, and corrections that start before the flick ends.

To run the tests yourself:

```
pip install playwright
python test/run.py 2
```

## License

MIT. The Barlow fonts inside Octant.html use the [SIL Open Font License](https://openfontlicense.org).
