import asyncio, json, os, sys
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = 'file://' + os.path.join(os.path.dirname(HERE), 'Octant.html')
PLAYER = open(os.path.join(HERE, 'player.js')).read()
STROKES = json.load(open(os.path.join(HERE, 'strokes.json')))[:700]
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
BIASED = {'R': 1, 'L': 1.12, 'D': 1, 'U': 0.92, 'drift': 3}
FLAT = {'R': 1, 'L': 1, 'D': 1, 'U': 1, 'drift': 0}
FAKE = {'R': 1.06, 'L': 0.94, 'D': 0.92, 'U': 1.08, 'n': 1, 'rot': 0}

async def calibrate(pg, hand, seed, replay):
    await pg.evaluate("()=>localStorage.clear()")
    await pg.reload()
    await pg.wait_for_timeout(300)
    await pg.click('#bigTarget')
    await pg.wait_for_timeout(450)
    await pg.fill('#sens', '1.25')
    await pg.click('#toBrief')
    await pg.wait_for_timeout(450)
    await pg.click('#startRun')
    await pg.evaluate(PLAYER, {'hand': hand, 'seed': seed, 'strokes': STROKES if replay else None})
    await pg.wait_for_timeout(500)
    return await pg.evaluate("()=>JSON.parse(localStorage.getItem('octant.last')||'null')")

async def blind(pg, hand, seed, replay, fake=None):
    if fake:
        await pg.evaluate("f=>{__octantTest.R.fix=f;document.getElementById('toBlind').style.display=''}", fake)
    await pg.click('#toBlind')
    await pg.wait_for_timeout(450)
    await pg.click('#startRun')
    await pg.evaluate(PLAYER, {'hand': hand, 'seed': seed + 500, 'strokes': STROKES if replay else None})
    await pg.wait_for_timeout(500)
    return await pg.evaluate("()=>JSON.parse(localStorage.getItem('octant.ab')||'null')"), await pg.inner_text('#verdictWord')

def changed(out):
    return out and (any(abs(out['fix'][k] - 1) > 1e-6 for k in 'RLDU') or out['fix']['rot'])

def show(out):
    r = out['rec']
    return f"out={r['out']} yx={r['yx']} lr={r['lr']} ud={r['ud']} rot={r['rot']} flicks={out['count']}"

async def main():
    runs = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1600, 'height': 900})
        await ctx.add_init_script("window.__octantTest={forceInput:'raw'}")
        pg = await ctx.new_page()
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        await pg.goto(PAGE)
        print('Biased player: left 12% too far, up 8% short, 3 degree drift. Ideal: lr 0.893, ud 1.087, rot -3')
        for i in range(runs):
            for replay in (False, True):
                out = await calibrate(pg, BIASED, 100 + i, replay)
                line = ('replay ' if replay else 'model  ') + show(out)
                if changed(out):
                    ab, word = await blind(pg, BIASED, 100 + i, replay)
                    line += f" | blind: {word}, p={ab['p']:.3f}"
                print(line, flush=True)
        print('Unbiased player: every value should stay at 1, and a made-up fix should never "help"')
        for i in range(runs):
            for replay in (False, True):
                out = await calibrate(pg, FLAT, 200 + i, replay)
                ab, word = await blind(pg, FLAT, 200 + i, replay, FAKE)
                print(('replay ' if replay else 'model  ') + show(out) + f" | made-up fix: {word}, p={ab['p']:.3f}", flush=True)
        print('Page errors:', errors or 'none')
        await b.close()

asyncio.run(main())
