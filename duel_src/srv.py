# persistent painter: jobs/*.json -> images. Reference self-attention keeps characters consistent inside a shot.
import torch,time,sys,json,os,glob,gc
import torch.nn.functional as F
from diffusers import StableDiffusionXLPipeline,StableDiffusionXLImg2ImgPipeline,LCMScheduler
from PIL import Image,ImageFilter
torch.set_num_threads(4); torch.set_grad_enabled(False)
S='/tmp/claude-0/s/875084422107/scratchpad/'
p=StableDiffusionXLPipeline.from_pretrained(S+'sd/animagine4',torch_dtype=torch.bfloat16,use_safetensors=True)
p.load_lora_weights(S+'sd/x/DMD2',weight_name='dmd2_sdxl_4step_lora_fp16.safetensors'); p.fuse_lora(lora_scale=.9); p.unload_lora_weights()
p.scheduler=LCMScheduler.from_config(p.scheduler.config); p.set_progress_bar_config(disable=True)
class Ref:
    mode=None; bank={}; cnt={}
class Proc:
    def __init__(s,k): s.k=k
    def __call__(s,attn,h,encoder_hidden_states=None,attention_mask=None,temb=None,**kw):
        B,N,C=h.shape; ctx=h if encoder_hidden_states is None else encoder_hidden_states
        if encoder_hidden_states is None and Ref.mode:
            n=Ref.cnt.get(s.k,0); Ref.cnt[s.k]=n+1
            if Ref.mode=='w': Ref.bank[(s.k,n)]=h.clone()
            else:
                r=Ref.bank.get((s.k,n))
                if r is not None: ctx=torch.cat([h,r],1)
        q=attn.to_q(h);k=attn.to_k(ctx);v=attn.to_v(ctx);H=attn.heads;D=q.shape[-1]//H
        q,k,v=[t.view(B,-1,H,D).transpose(1,2) for t in(q,k,v)]
        o=F.scaled_dot_product_attention(q,k,v).transpose(1,2).reshape(B,N,-1)
        return attn.to_out[0](o)
p.unet.set_attn_processor({k:Proc(k) for k in p.unet.attn_processors})
i2i=StableDiffusionXLImg2ImgPipeline(**p.components); i2i.set_progress_bar_config(disable=True)
Q="masterpiece, best quality, absurdres, anime screenshot, "; ec={}
def emb(t):
    if t not in ec: ec[t]=p.encode_prompt(t,t,device='cpu',num_images_per_prompt=1,do_classifier_free_guidance=False)
    return dict(prompt_embeds=ec[t][0],pooled_prompt_embeds=ec[t][2])
print('READY',flush=True)
while True:
    js=sorted(glob.glob('jobs/*.json'))
    if not js: time.sleep(1); continue
    f=js[0]; j=json.load(open(f)); t0=time.time()
    try:
        g=lambda: torch.Generator().manual_seed(j.get('seed',5))
        if j['type']=='t2i':
            Ref.mode=None; p(**emb(Q+j['p']),width=j.get('w',768),height=j.get('h',1344),num_inference_steps=j.get('steps',8),guidance_scale=1.0,generator=g()).images[0].save(j['out'])
        else:
            Ref.bank={}; first=True
            for a,b in j['frames']:
                if os.path.exists(b) and not first: continue
                Ref.cnt={}; Ref.mode='w' if first else 'r'
                im=Image.open(a).convert('RGB'); i2i(**emb(Q+j['p']),image=im,strength=j.get('st',.5),num_inference_steps=j.get('steps',8),guidance_scale=1.0,generator=g()).images[0].save(b); first=False
                print('  ',b,round(time.time()-t0,1),flush=True)
            Ref.mode=None; Ref.bank={}; gc.collect()
        print('OK',os.path.basename(f),round(time.time()-t0,1),flush=True)
    except Exception as e: print('ERR',f,repr(e)[:300],flush=True)
    if os.path.exists(f): os.rename(f,'done/'+os.path.basename(f))
