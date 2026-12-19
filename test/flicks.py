import asyncio, pathlib
from playwright.async_api import async_playwright
JS=r"""
()=>{
const mj=u=>10*u**3-15*u**4+6*u**5;
function mk(parts,hz,noise){let s=[],t=0,x=0,dt=1000/hz;let rng=1;const r=()=>{rng=(rng*16807)%2147483647;return rng/2147483647-.5};
 for(const p of parts){if(p.pause){t+=p.pause;continue}const x0=x,n=Math.max(2,Math.round(p.ms/dt));for(let i=1;i<=n;i++){x=x0+(p.to-x0)*mj(i/n);t+=dt;s.push([t,x+(noise?r()*noise:0),0])}}
 return s}
function runOverlap(a,b,ov,hz=1000){const L=300,dt=1000/hz,T1=220,T2=150,start2=T1-ov,end=start2+T2;const s=[];for(let t=dt;t<=Math.max(T1,end)+dt;t+=dt){const u1=Math.min(1,t/T1),u2=Math.max(0,Math.min(1,(t-start2)/T2));s.push([t,(a*mj(u1)+(b-a)*mj(u2))*L,0])}
 const tr={samples:s,T:{x:L,y:0},round:1,presses:[],t0:0,tEnd:s[s.length-1][0],P:{x:s[s.length-1][1],y:0},tgt:{x:0,y:0},timeout:false};const r=analyse(tr);return r.valid?+r.ratio.toFixed(3):'invalid'}
function run(parts,hz=1000,noise=0){const L=300;const s=mk(parts.map(p=>p.to!==undefined?{...p,to:p.to*L}:p),hz,noise);
 const t={samples:s,T:{x:L,y:0},round:1,presses:[],t0:0,tEnd:s[s.length-1][0],P:{x:s[s.length-1][1],y:0},tgt:{x:0,y:0},timeout:false};
 const a=analyse(t);return a.valid?+a.ratio.toFixed(3):'invalid'}
return {
 clean90_1000Hz:run([{to:.9,ms:250}]),
 clean90_125Hz:run([{to:.9,ms:250}],125),
 clean90_8000Hz:run([{to:.9,ms:250}],8000),
 undershoot70_pause_correct:run([{to:.7,ms:220},{pause:60},{to:1,ms:120}]),
 blended_70_then_100_nopause:run([{to:.7,ms:220},{to:1,ms:150}]),
 overshoot120_loop_back:run([{to:1.2,ms:260},{to:1,ms:180}]),
 jitter_end_110:run([{to:1.1,ms:250},{to:1.105,ms:60},{to:1.098,ms:60}],1000,0.6),
 overlap_70_100_40ms:runOverlap(.7,1,40),
 overlap_70_100_80ms:runOverlap(.7,1,80),
 overlap_120_100_60ms:runOverlap(1.2,1,60),
 slow_careful_100:run([{to:1,ms:900}]),
}}
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']);pg=await b.new_page()
        await pg.goto(''+pathlib.Path(__file__).resolve().parent.parent.joinpath('Octant.html').as_uri()+'');await pg.wait_for_timeout(400)
        for k,v in (await pg.evaluate(JS)).items(): print(f'{k:30s} {v}')
        await b.close()
asyncio.run(main())
