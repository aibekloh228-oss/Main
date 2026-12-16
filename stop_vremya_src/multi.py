import json,base64,urllib.request,subprocess,sys
key=open('/tmp/claude-0/s/875084422107/scratchpad/.gkey').read().strip()
def multi(parts, speakers, out, model="gemini-3.8-flash-tts"):
    body={"contents":[{"parts":[{"text":tx,"speech_metadata":{"speaker":sp}} for sp,tx in parts]}],
      "generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"multiSpeakerVoiceConfig":{"speakerVoiceConfigs":[{"speaker":s,"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}} for s,v in speakers]}}}}
    req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",data=json.dumps(body).encode(),headers={"x-goog-api-key":key,"Content-Type":"application/json"})
    try: d=json.load(urllib.request.urlopen(req,timeout=300))
    except urllib.error.HTTPError as e: print(e.read().decode()[:400]); raise
    p=d['candidates'][0]['content']['parts'][0]['inlineData']; raw=base64.b64decode(p['data'])
    tmp='/tmp/claude-0/s/875084422107/scratchpad/v3/m.raw'; open(tmp,'wb').write(raw)
    inp=['-i',tmp] if 'wav' in p['mimeType'] else ['-f','s16le','-ar','24000','-ac','1','-i',tmp]
    subprocess.run(['ffmpeg','-v','error','-y',*inp,'-ar','48000','-ac','1',out],check=True)
