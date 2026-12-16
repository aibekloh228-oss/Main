import json,base64,subprocess,sys,urllib.request,urllib.error,os,time,io
key=open('../.gkey').read().strip()
MODELS=["gemini-3.8-flash-tts","gemini-3.1-flash-tts-preview","gemini-3.8-flash-lite-tts"]
dead=set()
V={"n":("Charon","Read as a calm, deep, slightly mysterious male storyteller, measured cinematic pace"),
   "l":("Leda","Read as a young tired woman, soft and a little sad"),
   "a":("Fenrir","Read as an arrogant smug young manager, mocking tone")}
log={}
if os.path.exists('audio/models.json'): log=json.load(open('audio/models.json'))
for L in json.load(open('script.json')):
    out=f"audio/{L['id']:02d}.wav"
    if os.path.exists(out): continue
    v,style=V[L['sp']]
    body={"contents":[{"parts":[{"text":f"{style}: {L['t'].lstrip('— ')}"}]}],
      "generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}}}}
    done=False
    while not done:
        ms=[m for m in MODELS if m not in dead]
        if not ms: print("all quotas dead"); sys.exit(1)
        m=ms[0]
        try:
            req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",
              data=json.dumps(body).encode(),headers={"x-goog-api-key":key,"Content-Type":"application/json"})
            d=json.load(urllib.request.urlopen(req,timeout=180))
            part=d['candidates'][0]['content']['parts'][0]['inlineData']
            raw=base64.b64decode(part['data'])
            if 'wav' in part['mimeType']: open('t.wav','wb').write(raw); inp=["-i","t.wav"]
            else: open('t.pcm','wb').write(raw); inp=["-f","s16le","-ar","24000","-ac","1","-i","t.pcm"]
            subprocess.run(["ffmpeg","-v","error","-y",*inp,
              "-af","silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse","-ar","48000","-ac","1",out],check=True)
            log[str(L['id'])]=m; json.dump(log,open('audio/models.json','w'))
            print(L['id'],'ok',m,flush=True); done=True
        except urllib.error.HTTPError as e:
            msg=e.read().decode()[:600]
            if 'per day' in msg or 'PerDay' in msg: print('daily quota',m,flush=True); dead.add(m)
            else: print(L['id'],'http',e.code,msg[:200],flush=True); time.sleep(25)
        except Exception as e:
            print(L['id'],'err',e,flush=True); time.sleep(10)
