const fs=require('fs');
const src=fs.readFileSync(process.argv[2]||require("path").join(__dirname,"..","index.html"),'utf8');
const a=src.indexOf('function analyse(t){'),b=src.indexOf('function finish(){');
eval(src.slice(a,b).replace(/^const /gm,'var ').replace(/^function (\w+)/gm,'var $1=function'));
const bias={0:1.0,4:0.88,2:1.0,6:1.08};
function gain(dir){const a=dir*Math.PI/4,cx=Math.cos(a),sy=Math.sin(a);const gx=cx>=0?bias[0]:bias[4],gy=sy>=0?bias[2]:bias[6];return[gx,gy]}
const trials=[];let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(2*Math.PI*rnd());
for(let r=1;r<=6;r++)for(let d=0;d<8;d++){
 const a=d*Math.PI/4,L=600*(0.55+0.2*(r%3)),T={x:Math.cos(a)*L,y:Math.sin(a)*L};
 const [gx,gy]=gain(d);const drift=3*Math.PI/180;
 const und=0.93+gauss()*0.04;
 let ex=T.x*und/gx, ey=T.y*und/gy;
 const c=Math.cos(drift),s=Math.sin(drift);[ex,ey]=[ex*c-ey*s,ex*s+ey*c];
 const samples=[];let t=0;const N=60;
 for(let i=1;i<=N;i++){t+=2;const u=i/N,sm=u*u*(3-2*u);samples.push([t,ex*sm,ey*sm])}
 for(let i=1;i<=40;i++){t+=2;const u=i/40,sm=u*u*(3-2*u);samples.push([t,ex+(T.x-ex)*sm,ey+(T.y-ey)*sm])}
 const tr={round:r,dir:d,samples,T,timeout:false,tEnd:t+20};Object.assign(tr,analyse(tr));trials.push(tr)}
const v=trials.filter(t=>t.valid);console.log('valid',v.length);
const sol=solve(v);console.log('k',sol.k,'\nkf',sol.kf,'\nrot',sol.dRot.toFixed(2),'rawAngMean',sol.re.m.toFixed(2));
const kf=sol.kf,n=4/(kf.R+kf.L+kf.D+kf.U);
const rec={out:Math.round(1000*kf.R*n),yx:(kf.D/kf.R).toFixed(3),lr:(kf.L/kf.R).toFixed(3),ud:(kf.U/kf.D).toFixed(3)};console.log(rec);
