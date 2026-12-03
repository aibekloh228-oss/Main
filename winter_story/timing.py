import json
f=1.1; half=1/(2*f)
EV={
 "laugh":[0.8,2.2],"shuffle":[1.3,2.9],
 "s2_walk0":4.05,"s2_steps":[round(4.05+half*k,3) for k in range(4)],"s2_stop":5.7,"s2_rustle":[4.1,5.8],"s2_accent":6.1,
 "whip1":7.0,"whip_turn":8.6,"whip_end":10.9,
 "fall0":11.0,"hit":11.7,
 "flip0":13.15,"flip_dt":0.2,"nflip":9,
 "s6_walk0":16.3,"s6_steps":[round(16.3+half*k,3) for k in range(6)],"sigh":17.9,
 "creaks":[19.6,20.8,22.0],"swing_t0":19.0,"swing_T":2.4,
 "f":f,"DUR":22.0
}
json.dump(EV,open('timing.json','w'))
open('timing.js','w').write('const EV='+json.dumps(EV)+';')
print('ok')
