<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg">
    <img src="docs/banner.svg" alt="Octant. Your DPI in 8 directions.">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/shj10pila/octant/releases/download/v0.1.27-beta/Octant.html"><img src="https://img.shields.io/badge/Download-Octant.html-1d4ed8?style=for-the-badge" alt="Download Octant.html"></a>
  <a href="https://github.com/shj10pila/octant/releases/download/v0.1.27-beta/Octant.zip"><img src="https://img.shields.io/badge/Download-Octant.zip-000?style=for-the-badge" alt="Download Octant.zip"></a>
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
3. Pick your game, type your sensitivity, and play the 3-minute test. About half the targets, picked at random, vanish before you get there. Click once where they were. The first eight targets are practice.
4. If Octant finds a pattern, copy the one-line command it gives you and paste it into PowerShell. If you don't have [Raw Accel](https://github.com/RawAccelOfficial/rawaccel/releases), the command downloads version 1.7.1 from its GitHub page and installs it. Restart, then paste the command again.

If it says **No changes for now**, run it again another day. Octant combines your runs, and small differences usually take 2 or 3 to find.

Octant is in beta. If a result looks wrong, open an issue with a screenshot of your results page.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/steps-dark.svg">
  <img src="docs/steps.svg" alt="1 Flick, 2 Measure, 3 Check, 4 Apply">
</picture>

Most people's flicks land short in some directions and go too far in others. In the test you click a bullseye in the middle, then flick to a target in one of eight directions. Octant turns the result into settings for Raw Accel, a free mouse driver that applies them in every game.

Your overall sensitivity stays the same. Octant only changes the directions that land short or go too far. The test works offline. Applying the fix needs internet, because the command runs [apply.ps1](apply.ps1) from this page.

The crosshair stays in the middle and the view turns, like in a first-person game.

## What you get

<table>
  <tr>
    <th width="33%">1. Your direction map</th>
    <th width="33%">2. An optional blind check</th>
    <th width="33%">3. One command to apply</th>
  </tr>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/results-dark.png"><img src="docs/results.png" alt="Results drawn as an eight-sided shape"></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/verdict-dark.png"><img src="docs/verdict.png" alt="Blind check verdict"></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/apply-dark.png"><img src="docs/apply.png" alt="Apply screen with a PowerShell command"></picture></td>
  </tr>
  <tr>
    <td>Where your first flick lands in eight directions, compared with your own average, and the change that evens it out.</td>
    <td>13 blocks of 8 flicks, with the fix on in some and off in others. It says you're faster with the fix only if the gap is bigger than luck would give.</td>
    <td>Installs Raw Accel if you don't have it, backs up your settings, writes the values and applies them. You don't have to edit any files.</td>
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
<summary><b>I already use Raw Accel with my own settings. Will this change my speed?</b></summary>

Not if you tell Octant first. Tick **I already use Raw Accel** on the first page and type the numbers Raw Accel has now. Octant adds its fix on top of them. If you skip that and your numbers aren't the defaults, the command changes nothing and shows you what to type. Your acceleration curve stays as it is.
</details>

<details>
<summary><b>I play tracking-heavy games. Is that a problem?</b></summary>

It can be. If left and right get different speeds, a target strafing back and forth moves under your crosshair at two speeds, and that can feel uneven. If you mostly track, tick **Tracking-safe** on the results page. Left and right then stay equal, up and down stay equal, and Octant only changes the vertical speed and the rotation. You get less of the fix, and the results page shows how much.
</details>

<details>
<summary><b>How do I know it works for me?</b></summary>

You can run the blind check. It turns the fix on and off without telling you, then compares your times. Most checks say "No clear difference", because one check only catches big differences. You can still try the values in your game, and the apply page has a one-line undo. If it says "Slower with the fix" or "Faster, but less accurate", don't use the values. A target you never hit counts as the full time limit.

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

Yes, in your browser on that PC. When you run it again with the same game, sensitivity, field of view and Raw Accel values within 30 days, Octant combines up to 5 runs, which makes small differences easier to measure. It leaves out a run that looks too different from today's and says so on the results page. You can switch to "This run only", or click "Forget earlier runs". **Your runs** under Details lists your last runs in the same game and lets you go back to the values from any of them. A different browser, a private window or clearing your browsing data starts fresh.
</details>

<details>
<summary><b>Does Octant send my data anywhere?</b></summary>

Your results are only sent if you press "Share this run anonymously" on the results page. If you press it, Octant sends your game, sensitivity, results, the mouse path of each flick and your blind check result if you do one. No name, account, IP address or time of day is stored, only the date. "Delete it" next to the button removes the run straight away. The data is used to improve how Octant measures flicks.

If the picture freezes, the mouse won't lock or something breaks, Octant sends a short error report by itself: what went wrong and when, your Octant version, browser, system, graphics card, window size and frame rate. It has no name, account or mouse movement in it, and your IP address isn't stored.
</details>

<details>
<summary><b>Technical details</b></summary>

For every flick, Octant finds where the first fast movement ended. It smooths out the small timing errors in the mouse data, then looks for the moment speed drops below 8% of its peak, or dips under 60% and rises again (a correction that started before the flick finished). A correction that blends in with no dip can't be separated by speed, so it counts as part of the flick. Hidden targets are there for that. Flicks landing under 35% or over 180% of the distance, or more than 25 degrees off line, are dropped. About half the targets are hidden, in random order. A hidden target vanishes as soon as your hand has moved 2% of the way toward it, or after 0.35 seconds. Vision needs about 100 ms to steer a movement, so a hidden flick has nothing to correct toward and shows where your hand goes on muscle memory. One click ends it, hit or miss, and the spot where it was shows for a moment. A click in the first 60% of the way, while your hand is still moving fast, doesn't count. If a try lands too far off to use, the same target comes back later. Octant fits your values from hidden and visible flicks together. Clicks never affect this measurement. A visible target stays up until you hit it. The blind check has no hidden targets, and each one has a time limit: 3 times your usual time to hit from your last run, between 2 and 5 seconds.

Raw Accel can scale right, left, down and up separately and rotate input, so Octant fits those five values. Every flick counts, diagonals included: how far it went compared with the target, and how far off line it was. Unusual flicks get less weight. Values average to 1, so overall sensitivity stays the same. Octant only changes your values if luck alone would give a pattern like yours less than 5% of the time. It then makes the change a bit smaller than what it measured, because a short test tends to exaggerate differences. The dots on the results shape are evened out the same way. One run changes a direction by at most 10% and rotation by at most 5 degrees, so a bigger pattern gets fixed over two runs with Check my fix in between.

The blind check runs 13 blocks of 8 flicks. After a warm-up block, 6 random blocks use the fix and 6 don't. The score is time per target on a log scale, with timed-out targets counted at the full limit, tested against all 924 ways of labelling the blocks. A faster result only counts as "Faster with the fix" if first-click hits didn't drop by more than 5 points and no more than 2 extra targets timed out. When two blind checks in a row with the same values are both faster, the result says so.

Octant also records reaction time, where your first click landed, instinct clicks (within 0.1 s of the flick stopping), extra clicks before the hit, and time to hit. Hover a dot on the results shape to see them.
</details>

## Similar tools

- [Corsair PureVector](https://www.corsair.com/explorer/gamer/mice/how-to-use-purevector/): directional sensitivity built into Corsair's Sabre v3 Pro PureVector mice, calibrated in Aimlabs.
- [TrueTrack](https://github.com/FLASHBiRDone/TrueTrack): a free, open-source Windows app for mouse calibration and aim testing.
- [FlickTune](https://github.com/kicedz/flicktune-releases): a free Windows aim trainer with drills and per-direction sensitivity through Raw Accel. Closed source.
- [omnisens](https://github.com/zxpeng2007/omnisens): open-source per-direction sensitivity for any mouse, with an app or a small USB adapter.
- [Aimpath](https://github.com/azhapu/Aimpathcomp): a version of omnisens that shows each flick against a straight path.

## Testing

Every change is tested with simulated players. A script opens Octant in a hidden Chrome window, moves the mouse for the player with the same small timing errors a mouse has, and plays the whole test, blind check included. There are two kinds of player:

- A generated one that flicks smoothly, misses a little, reacts with a delay and corrects its aim.
- One that replays mouse movements recorded from people in the [Balabit mouse dataset](https://github.com/balabit/Mouse-Dynamics-Challenge).

Each player gets an aim problem we picked, so we know the right answer.

`test/solver.js` checks how often Octant gets the values right. Its players miss by as much, and vary as much from flick to flick, as 20 FPS players recorded in [this study](https://github.com/jsyoon-k5/Aim-and-Shoot). After one run Octant changes something for about 6 in 10 of them, and after three runs for almost 9 in 10. Nearly all of those changes make their aim more even. About 1 in 20 players with no problem still gets a small change.

There isn't enough data from people yet to say how much Octant helps in a game.

`test/flicks.py` checks the flick measurement on its own with hand-made movements: different polling rates, overshoots, stopping and correcting, and corrections that start before the flick ends.

To run the tests yourself:

```
pip install playwright
python test/run.py 2
node test/solver.js
```

## License

MIT. The Barlow fonts inside Octant.html use the [SIL Open Font License](https://openfontlicense.org). The icons in the results are from [Lucide](https://lucide.dev), copyright Lucide Icons and Contributors, under the [ISC license](https://github.com/lucide-icons/lucide/blob/main/LICENSE).
