#!/usr/bin/env python3
"""Сборка калькулятора для сотрудников: zip для выкладки (Netlify) и один HTML-файл со всем внутри.
Запуск: python3 calc_pack.py  →  zip/Калькулятор_PWA.zip и zip/Калькулятор_матрасов.html"""
import os, re, json, base64, shutil
R = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(R, 'calc'); Z = os.path.join(R, 'zip')
os.makedirs(Z, exist_ok=True)
shutil.copy(os.path.join(R, 'dist', 'mattress3d.js'), C)
# архив
tmp = os.path.join(Z, 'kalk'); shutil.rmtree(tmp, ignore_errors=True)
shutil.copytree(C, os.path.join(tmp, 'Калькулятор_PWA'))
how = os.path.join(R, 'calc_how.txt')
if os.path.exists(how): shutil.copy(how, os.path.join(tmp, 'Калькулятор_PWA', 'КАК_ВЫЛОЖИТЬ_В_ИНТЕРНЕТ.txt'))
zp = os.path.join(Z, 'Калькулятор_PWA'); 
if os.path.exists(zp + '.zip'): os.remove(zp + '.zip')
shutil.make_archive(zp, 'zip', tmp, 'Калькулятор_PWA'); shutil.rmtree(tmp)
# один HTML: скрипты и картинки внутри
h = open(os.path.join(C, 'index.html'), encoding='utf-8').read()
js = lambda n: open(os.path.join(C, n), encoding='utf-8').read().replace('</script', '<\\/script')
b64 = lambda p, mime: 'data:%s;base64,%s' % (mime, base64.b64encode(open(p, 'rb').read()).decode())
imgs = {f: b64(os.path.join(C, 'img', f), 'image/jpeg') for f in sorted(os.listdir(os.path.join(C, 'img')))}
h = re.sub(r'<script src="([\w.\-]+\.js)"></script>', lambda m: '<script>' + js(m.group(1)) + '</script>', h)
h = h.replace('<script>' + js('app.js'), '<script>window.IMGDATA=' + json.dumps(imgs) + ';</script>\n<script>' + js('app.js'), 1)
h = h.replace('<link rel="manifest" href="manifest.json">', '').replace('href="icon-192.png"', 'href="' + b64(os.path.join(C, 'icon-192.png'), 'image/png') + '"')
open(os.path.join(Z, 'Калькулятор_матрасов.html'), 'w', encoding='utf-8').write(h)
for f in ('Калькулятор_PWA.zip', 'Калькулятор_матрасов.html'): print(f, os.path.getsize(os.path.join(Z, f)) // 1024, 'KB')
