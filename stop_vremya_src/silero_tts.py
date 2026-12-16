import torch, json, re, subprocess
torch.set_num_threads(4)
imp=torch.package.PackageImporter('../silero/v4_ru.pt')
model=imp.load_pickle("tts_models","model")
V={"n":("eugene","medium","medium"),"kid":("baya","fast","x-high"),"op":("xenia","fast","high"),
   "dir":("aidar","fast","low"),"dir2":("aidar","slow","x-low"),"king":("aidar","medium","high")}
for L in json.load(open('script.json')):
    sp,rate,pitch=V[L['sp']]
    text=L['t'].replace('*','').lstrip('— ').strip().replace('…','...').replace('—',',')
    ssml=f'<speak><prosody rate="{rate}" pitch="{pitch}">{text}</prosody></speak>'
    out=f"audio_s/{L['id']:02d}.wav"
    model.save_wav(ssml_text=ssml,speaker=sp,sample_rate=48000,audio_path='tmp.wav',put_accent=True,put_yo=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp.wav','-af',('atempo=0.88,' if L['sp']=='n' else 'atempo=0.95,')+'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5','-ar','48000','-ac','1',out],check=True)
    print(L['id'],flush=True)
