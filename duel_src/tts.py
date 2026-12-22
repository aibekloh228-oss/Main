import re,json,base64,subprocess,os,urllib.request
src=open('../v14/tts.py').read(); src=src[src.index('KEYS='):src.index('# one narrator')]; exec(src)
def rec(name,parts,sp):
    body={"contents":[{"parts":[{"text":t,"speech_metadata":{"speaker":s}} for s,t in parts]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"multiSpeakerVoiceConfig":{"speakerVoiceConfigs":[{"speaker":s,"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}} for s,v in sp]}}}}
    d=call("gemini-3.8-flash-tts",body)['candidates'][0]['content']['parts'][0]['inlineData']; open('m.raw','wb').write(base64.b64decode(d['data']))
    subprocess.run(['ffmpeg','-v','error','-y',*(['-i','m.raw'] if 'wav' in d['mimeType'] else ['-f','s16le','-ar','24000','-ac','1','-i','m.raw']),'-ar','48000','-ac','1',f'aud/{name}.wav'],check=True)
    log=subprocess.run(['ffmpeg','-i',f'aud/{name}.wav','-af','silencedetect=n=-36dB:d=0.3','-f','null','-'],capture_output=True,text=True).stderr
    print(name,[x for x in re.findall(r'silence_(?:start|end): ([\d.]+)',log)],stt(f'aud/{name}.wav').replace('\n',' | '),flush=True)
rec('duo',[("Jinwoo","[cold] Восстаньте."),("Meliodas","[laughing] Наконец-то достойный враг!"),("Jinwoo","[furious] Исчезни!"),("Meliodas","[shouting] Полный контрудар!"),("Jinwoo","[amused] Неплохо."),("Meliodas","[excited] Давай ещё раз!")],[("Jinwoo","Orus"),("Meliodas","Puck")])
rec('nar',[("Narrator","[excited] Мелиодас против Сон Джин-Ву! Кто кого?"),("Narrator","[mysterious] Так кто победил? Пиши в комментарии!")],[("Narrator","Fenrir"),("Extra","Puck")])
