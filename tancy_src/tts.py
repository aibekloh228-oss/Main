import json,sys,time,base64,urllib.request,subprocess,re
sys.path.insert(0,'/tmp/claude-0/s/875084422107/scratchpad/v3')
from multi import multi
key=open('/tmp/claude-0/s/875084422107/scratchpad/.gkey').read().strip()
S=json.load(open('script.json'))
def stt(path):
    subprocess.run(['ffmpeg','-v','error','-y','-i',path,'-ac','1','-ar','16000','-b:a','48k','ck.mp3'],check=True)
    b=base64.b64encode(open('ck.mp3','rb').read()).decode()
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"audio/mp3","data":b}},{"text":"Транскрибируй дословно всё, что звучит. Только текст."}]}]}
    for m in ["gemini-3-flash-preview","gemini-3.5-flash","gemini-3.1-flash-lite","gemini-flash-latest"]:
        try:
            req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps(body).encode(),headers={"x-goog-api-key":key,"Content-Type":"application/json"})
            return json.load(urllib.request.urlopen(req,timeout=300))['candidates'][0]['content']['parts'][0]['text']
        except Exception as e: err=e
    return 'ERR'
norm=lambda s: re.sub(r'[^а-яё ]','',s.lower().replace('ё','е')).split()
chunks=[S[k:k+4] for k in range(0,len(S),4)]
for ci,ch in enumerate(chunks):
    for a in range(3):
        try:
            multi([("Narrator",f"{L['e']} {L['t']}") for L in ch],[("Narrator","Puck"),("Dad","Orus")],f'audio/chunk{ci}.wav')
        except Exception as e: print(ci,'tts err',e,flush=True); time.sleep(30); continue
        tr=stt(f'audio/chunk{ci}.wav'); want=norm(' '.join(L['t'] for L in ch)); got=norm(tr)
        extra=[w for w in got if w not in want]
        print(ci,'extra words:',extra,'|',tr.replace('\n',' ')[:200],flush=True)
        if len(extra)<=1: json.dump([L['id'] for L in ch],open(f'audio/chunk{ci}_order.json','w')); break
