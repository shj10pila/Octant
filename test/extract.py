import csv, glob, json, math, random, sys, os
random.seed(3)
strokes=[]
for f in glob.glob(sys.argv[1] if len(sys.argv)>1 else 'Mouse-Dynamics-Challenge/training_files/*/*'):
    rows=list(csv.DictReader(open(f)))
    cur=[]; last_t=None
    for r in rows:
        try: t=float(r['client timestamp']); x=int(r['x']); y=int(r['y'])
        except: continue
        if x>4000 or y>4000: continue
        if r['state']=='Move' and r['button']=='NoButton':
            if last_t is not None and t-last_t>0.3: cur=[]
            cur.append((t,x,y)); last_t=t
        elif r['state']=='Pressed' and r['button']=='Left':
            if len(cur)>=8:
                t0,x0,y0=cur[0]; dur=t-t0
                dx,dy=x-x0,y-y0; d=math.hypot(dx,dy)
                if 150<=d<=1100 and 0.15<=dur<=2.5:
                    strokes.append({'p':[[round((a-t0)*1000,1),b-x0,c-y0] for a,b,c in cur]+[[round(dur*1000,1),dx,dy]],'d':d})
            cur=[]; last_t=t
        else:
            cur=[]; last_t=t
random.shuffle(strokes)
print('strokes',len(strokes))
ds=[s['d'] for s in strokes]; durs=[s['p'][-1][0] for s in strokes]
print('dist median',sorted(ds)[len(ds)//2],'dur median ms',sorted(durs)[len(durs)//2])
json.dump([s['p'] for s in strokes[:1500]],open(os.path.join(os.path.dirname(__file__),'strokes.json'),'w'))
