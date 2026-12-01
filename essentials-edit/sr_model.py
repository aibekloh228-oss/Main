"""Real-ESRGAN «realesr-general-x4v3» (компактная SRVGG-сеть, апскейл ×4) — загрузка весов без basicsr/spandrel."""
import torch, torch.nn as nn, torch.nn.functional as F

class SRVGGNetCompact(nn.Module):
    def __init__(self, num_in_ch=3, num_out_ch=3, num_feat=64, num_conv=32, upscale=4):
        super().__init__(); self.upscale = upscale
        body = [nn.Conv2d(num_in_ch, num_feat, 3, 1, 1), nn.PReLU(num_parameters=num_feat)]
        for _ in range(num_conv): body += [nn.Conv2d(num_feat, num_feat, 3, 1, 1), nn.PReLU(num_parameters=num_feat)]
        body.append(nn.Conv2d(num_feat, num_out_ch * upscale * upscale, 3, 1, 1))
        self.body = nn.ModuleList(body); self.up = nn.PixelShuffle(upscale)
    def forward(self, x):
        out = x
        for layer in self.body: out = layer(out)
        return self.up(out) + F.interpolate(x, scale_factor=self.upscale, mode='nearest')

def load(path):
    m = SRVGGNetCompact(); sd = torch.load(path, map_location='cpu', weights_only=True)
    m.load_state_dict(sd['params'] if 'params' in sd else sd, strict=True); return m.eval()
