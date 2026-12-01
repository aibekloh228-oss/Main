import json,subprocess,os,sys
voice="TX3LPaxmHKxFdv7VOQHJ"
for s in json.load(open('scenes.json')):
    out=f"audio/{s['id']}.mp3"
    body=json.dumps({"text":s["text"],"model_id":"eleven_multilingual_v2","language_code":"ru",
      "voice_settings":{"stability":0.42,"similarity_boost":0.8,"style":0.35,"use_speaker_boost":True,"speed":1.08}})
    r=subprocess.run(["curl","-s","-o",out,"-w","%{http_code}","-X","POST",
      f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128",
      "-H","Content-Type: application/json","-d",body],capture_output=True,text=True)
    print(s['id'],r.stdout, os.path.getsize(out))
