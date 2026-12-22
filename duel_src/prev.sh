rm -f prev/*; (../blender/venv/bin/python fight.py prev $1 2>&1 | grep -E "Error|line [0-9]" ) ; python3 - <<'P'
from PIL import Image;import glob
f=sorted(glob.glob('prev/*.png')); C=16; r=(len(f)+C-1)//C; s=Image.new('RGB',(122*C,216*r))
for i,k in enumerate(f): s.paste(Image.open(k).convert('RGB').resize((122,216)),((i%C)*122,(i//C)*216))
s.save('prev.jpg',quality=88); print(len(f))
P
