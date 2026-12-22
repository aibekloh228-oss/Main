import json,base64,urllib.request,subprocess,sys
KEYS=[open(f'../.gkey{s}').read().strip() for s in('','2','3')]
G={
'A':(('Mama','Kore'),('Kid','Leda'),[
('Mama','[rushed] Бала́м, стой тут! Я только за хлебом. Бир мину́т!'),('Kid','[worried little boy] Мам, а если наша очередь подойдёт?'),('Mama','[brisk] Не подойдёт! Я быстро!'),
('Kid','[panicking] Нет-нет-нет-нет!'),('Kid','[tiny scared voice] Мне мама нужна.'),('Kid','[sad] Нет. Только мама есть.'),
('Kid','[polite] Проходите, ага́й, я маму жду.'),('Kid','[tired] Проходите, апа́й.'),
('Mama','[cheerful, out of breath] Вот! Успела!'),('Kid','[relieved] Мама! А хлеб?'),('Mama','[realizing] Ой! Хлеб забыла. Стой тут!'),('Kid','[screaming in despair] Мааааам!')]),
'B':(('Kassir','Gacrux'),('Agai','Algenib'),[
('Kassir','[loud, bored] Следующий!'),('Kassir','[bored, monotone] Пакет нужен?'),('Kassir','[bored, monotone] Карта магазина есть?'),('Agai','[annoyed] Малой, ты стоишь или нет?'),
('Kassir','[bored, monotone] Ата́, пакет нужен?'),('Kassir','[touched, soft] Ну наконец-то. Дождался.')]),
'C':(('Old','Vindemiatrix'),('Son','Iapetus'),[
('Son','[very old tired grandpa] Проходите, бала́м.'),('Son','[very old tired grandpa] Маму жду.'),
('Old','[elderly woman, gentle] Бала́м, стой тут. Я только за хлебом. Бир мину́т.'),('Son','[soft] Мам!'),('Son','[warm, tender] Нет, мам. Пойдём вместе.')])}
def run(g):
    a,b,L=G[g]; order={'A':0,'B':1,'C':2}[g]
    body={"contents":[{"parts":[{"text":t+' [long pause]',"speech_metadata":{"speaker":s}} for s,t in L]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"multiSpeakerVoiceConfig":{"speakerVoiceConfigs":[{"speaker":s,"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}} for s,v in(a,b)]}}}}
    for m in('gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts'):
        for k in KEYS[order:]+KEYS[:order]:
            try:
                r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',json.dumps(body).encode(),{'x-goog-api-key':k,'Content-Type':'application/json'}),timeout=55))
                p=r['candidates'][0]['content']['parts'][0]['inlineData']; open(f'raw/{g}.raw','wb').write(base64.b64decode(p['data']))
                inp=['-i',f'raw/{g}.raw'] if 'wav' in p['mimeType'] else ['-f','s16le','-ar','24000','-ac','1','-i',f'raw/{g}.raw']
                subprocess.run(['ffmpeg','-v','error','-y',*inp,'-ar','44100','-ac','1',f'raw/{g}.wav'],check=True); print(g,'ok',m); return
            except Exception as e: print(g,m,str(e)[:80],flush=True)
if __name__=='__main__': run(sys.argv[1])
