import json
P=0.7430; DROP=7.0; B=4*P
b=[0,round(DROP-B,3),DROP,round(DROP+5*P,3),round(DROP+8*P,3),round(DROP+12*P,3),round(DROP+16*P,3),22.0]
f=1/(2*P); f6=1/P
w0=b[1]
EV={
 "P":P,"b":b,"A0":36.07-DROP,
 "laugh":[0.8,2.2],"shuffle":[1.3,2.9],
 "s2_walk0":w0,"s2_steps":[round(w0+P*k,3) for k in range(3)],"s2_stop":round(w0+2.5*P,3),"s2_rustle":[4.1,5.9],"s2_riser":6.38,
 "whip1":DROP,"whip_turn":round(DROP+2*P,3),"whip_end":b[3],
 "fall0":b[3],"hit":round(DROP+6*P,3),
 "flip0":round(b[4]+P/4,3),"flip_dt":round(P/4,4),"nflip":9,
 "s6_walk0":round(b[5]+P/2,3),"s6_steps":[round(b[5]+P/2+k*P/2,3) for k in range(6)],"sigh":round(b[5]+2*P,3),
 "creaks":[round(b[6]+B/4,3),round(b[6]+3*B/4,3)],"swing_t0":b[6],"swing_T":round(B,3),
 "f":f,"f6":f6,"DUR":22.0
}
json.dump(EV,open('timing.json','w'),indent=1)
open('timing.js','w').write('const EV='+json.dumps(EV)+';')
print(EV['b'],EV['A0'])
