import torch, time, sys, json
from diffusers import StableDiffusionXLPipeline, EulerAncestralDiscreteScheduler
torch.set_num_threads(4)
dt = torch.bfloat16
pipe = StableDiffusionXLPipeline.from_pretrained("animagine4", torch_dtype=dt, use_safetensors=True)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
pipe.set_progress_bar_config(disable=True)
NEG = "lowres, bad anatomy, bad hands, text, error, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality, low score, bad score, average score, signature, watermark, username, blurry, multiple views"
jobs = json.load(open(sys.argv[1]))
for j in jobs:
    t = time.time()
    img = pipe(prompt="masterpiece, best quality, absurdres, anime screenshot, " + j["p"], negative_prompt=NEG, width=j.get('w', 768), height=j.get('h', 1344), num_inference_steps=j.get('steps', 20), guidance_scale=5.5, generator=torch.Generator().manual_seed(j.get('seed', 1))).images[0]
    img.save(j['out']); print(j['out'], round(time.time() - t, 1), 's', flush=True)
