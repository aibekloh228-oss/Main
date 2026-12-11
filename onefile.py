"""Собирает каждый сайт в ОДИН html-файл (все 14 страниц, 3D, картинки внутри)."""
import os, re, json, base64, sys
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
DST = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'single')
os.makedirs(DST, exist_ok=True)
PAGES = ['index', 'catalog', 'model', 'calculator', 'materials', 'order', 'contacts']

BOOT = r"""
(function(){
 var LS=[];window.__on=function(t,f,o){window.addEventListener(t,f,o);LS.push([t,f,o])};
 function parse(){var h=decodeURIComponent((location.hash||'').slice(1)),q='',i=h.indexOf('?');if(i>=0){q=h.slice(i);h=h.slice(0,i)}return PAGES[h]?[h,q]:null}
 function render(key,q){
  var app=document.getElementById('app');
  Array.prototype.forEach.call(app.querySelectorAll('canvas'),function(c){try{var g=c.getContext('webgl2')||c.getContext('webgl');var x=g&&g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){}});
  LS.splice(0).forEach(function(a){window.removeEventListener(a[0],a[1],a[2])});
  var P=PAGES[key];window.__KEY=key;window.__Q=q;window.__L=key.split('/')[0];
  document.documentElement.lang=P.lang;document.title=P.title;document.body.className=P.cls;document.body.style.backgroundColor='';
  app.innerHTML=P.body.replace(/@@IMG:([\w.\-]+)@@/g,function(m,k){return IMGS[k]||''});window.T=window.__L==='ru'?T_RU:T_KK;
  window.scrollTo(0,0);
  if(window.__SITE)try{window.__SITE()}catch(e){console.error(e)}
 }
 window.__start=function(){
  var r=parse();if(!r){var lg='kk';try{lg=localStorage.getItem('lang')==='ru'?'ru':'kk'}catch(e){}r=[lg+'/index','']}
  render(r[0],r[1]);
  window.addEventListener('hashchange',function(){var r=parse();if(r)render(r[0],r[1])});
 };
 document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;
  var h=a.getAttribute('href').slice(1),k=h.split('?')[0];
  if(PAGES[k])return;
  e.preventDefault();var el=h&&document.getElementById(h);if(el)el.scrollIntoView({behavior:'smooth'});else window.scrollTo({top:0,behavior:'smooth'});
 });
})();
"""


def datauri(path):
    ext = path.rsplit('.', 1)[1].lower()
    mime = {'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'svg': 'image/svg+xml', 'webp': 'image/webp'}[ext]
    return 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode())


def build(brand):
    d = os.path.join(OUT, brand)
    imgs = {}
    for f in os.listdir(os.path.join(d, 'img')):
        imgs['img/' + f] = datauri(os.path.join(d, 'img', f))

    def fix_img(s):
        for k, v in imgs.items():
            s = s.replace('../' + k, v).replace(k, v)
        return s

    pages = {}
    head = None
    for lang in ('kk', 'ru'):
        for p in PAGES:
            fp = os.path.join(d, p + '.html') if lang == 'kk' else os.path.join(d, 'ru', p + '.html')
            html = open(fp, encoding='utf-8').read()
            title = re.search(r'<title>(.*?)</title>', html, re.S).group(1)
            cls = re.search(r'<body class="([^"]*)"', html).group(1)
            body = re.search(r'<body[^>]*>(.*)</body>', html, re.S).group(1)
            body = re.sub(r'<script[^>]*></script>\s*', '', body)
            body = re.sub(r'href="(\.\./)?(ru/)?([a-z\-]+)\.html(\?[^"#]*)?"', lambda m: 'href="#%s/%s%s"' % ('kk' if m.group(1) else ('ru' if m.group(2) else lang), m.group(3), m.group(4) or ''), body)
            # картинки в страницах — ссылкой на общий словарь IMGS (иначе логотип дублируется 28 раз)
            body = re.sub(r'(?:\.\./)?img/([\w.\-]+\.(?:png|jpe?g|svg|webp))', lambda m: '@@IMG:%s@@' % m.group(1), body)
            pages[lang + '/' + p] = {'title': title, 'cls': cls, 'lang': lang, 'body': body}
            if lang == 'kk' and p == 'index':
                head = html
    # head: keep meta + fonts, inline css
    h = re.search(r'<head>(.*)</head>', head, re.S).group(1)
    h = re.sub(r'<link rel="stylesheet" href="style.css">', '', h)
    h = re.sub(r'<link rel="alternate"[^>]*>', '', h)
    h = re.sub(r'<meta http-equiv[^>]*>', '', h)
    h = re.sub(r'<meta property="og:image"[^>]*>', '', h)
    h = fix_img(h)
    css = fix_img(open(os.path.join(d, 'style.css'), encoding='utf-8').read())

    def js(name):
        return open(os.path.join(d, name), encoding='utf-8').read().replace('</script', '<\\/script')

    t_kk = js('i18n-kk.js') + '\nvar T_KK=window.T;'
    t_ru = js('i18n-ru.js') + '\nvar T_RU=window.T;'
    site = js('site.js')
    site = site.replace('location.search', 'window.__Q')
    site = re.sub(r"history\.replaceState\([^;]*\)\}\)\}\);", "})});", site)
    for n in ('calculator', 'model', 'catalog'):
        site = site.replace("'%s.html?" % n, "'#'+window.__L+'/%s?" % n)
    site = site.replace("window.addEventListener('scroll'", "window.__on('scroll'").replace("window.addEventListener('resize'", "window.__on('resize'")
    site = site.replace("if(location.search)", "if(window.__Q)")
    site = 'window.__SITE=function(){' + site + '};'
    pj = json.dumps(pages, ensure_ascii=False).replace('</', '<\\/')

    out = ['<!DOCTYPE html>\n<html lang="kk">\n<head>', h.strip(), '<style>', css, '</style>\n</head>\n<body>',
           '<div id="app"></div>',
           '<script>var IMGS=' + json.dumps({k[4:]: v for k, v in imgs.items()}) + ';var PAGES=' + pj + ';</script>',
           '<script>' + t_kk + '</script>', '<script>' + t_ru + '</script>',
           '<script>' + BOOT + '</script>']
    for n in ('config.js', 'prices.js', 'engine.js', 'render.js', 'mattress3d.js'):
        out.append('<script>' + js(n) + '</script>')
    out.append('<script>' + site + '</script>')
    out.append('<script>window.__start()</script>')
    out.append('</body>\n</html>\n')
    name = {'dalafoam': 'Dala_Foam.html', 'baluya': 'BALUYA.html', 'hasmat': 'HASMAT.html'}[brand]
    path = os.path.join(DST, name)
    open(path, 'w', encoding='utf-8').write('\n'.join(out))
    print(name, os.path.getsize(path) // 1024, 'KB')


for b in ('dalafoam', 'baluya', 'hasmat'):
    build(b)

# Многостраничная версия: папка бренда (каждая страница — отдельный html) в zip-архиве
import shutil
ZIP = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'zip')
os.makedirs(ZIP, exist_ok=True)
for b, n in (('dalafoam', 'Dala_Foam'), ('baluya', 'BALUYA'), ('hasmat', 'HASMAT')):
    z = shutil.make_archive(os.path.join(ZIP, n + '_sait'), 'zip', OUT, b)
    print(os.path.basename(z), os.path.getsize(z) // 1024, 'KB')

# Отдельные html-страницы «всё внутри» (без архива): одна папка на бренд, казахские — catalog.html, русские — ru_catalog.html
FLAT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'html')


def flat(brand, folder):
    d = os.path.join(OUT, brand)
    dst = os.path.join(FLAT, folder)
    if os.path.exists(dst):
        shutil.rmtree(dst)
    os.makedirs(dst)
    imgs = {f: datauri(os.path.join(d, 'img', f)) for f in os.listdir(os.path.join(d, 'img'))}
    css = open(os.path.join(d, 'style.css'), encoding='utf-8').read()
    def js(name):
        return open(os.path.join(d, name), encoding='utf-8').read().replace('</script', '<\\/script')
    for lang in ('kk', 'ru'):
        pre = '' if lang == 'kk' else 'ru_'
        for p in PAGES:
            fp = os.path.join(d, p + '.html') if lang == 'kk' else os.path.join(d, 'ru', p + '.html')
            h = open(fp, encoding='utf-8').read()
            h = re.sub(r'<meta http-equiv[^>]*>', '', h)
            h = re.sub(r'<meta property="og:image"[^>]*>', '', h)
            h = re.sub(r'<link rel="alternate"[^>]*>', '', h)
            h = re.sub(r'<link rel="stylesheet" href="(\.\./)?style\.css">', lambda m: '<style>' + css + '</style>', h)
            h = re.sub(r'(?:\.\./)?img/([\w.\-]+)', lambda m: imgs.get(m.group(1), m.group(0)), h)
            def script(m):
                code = js(m.group(1))
                if m.group(1) == 'site.js':   # ссылки, которые собирает скрипт, ведут на страницы своего языка
                    code = re.sub(r"'(calculator|model|catalog)\.html", lambda k: "'" + pre + k.group(1) + ".html", code)
                return '<script>' + code + '</script>'
            h = re.sub(r'<script src="(?:\.\./)?([\w.\-]+\.js)"></script>', script, h)
            def href(m):
                tl = 'kk' if m.group(1) else ('ru' if m.group(2) else lang)
                return 'href="%s%s.html%s"' % ('' if tl == 'kk' else 'ru_', m.group(3), m.group(4) or '')
            h = re.sub(r'href="(\.\./)?(ru/)?([a-z\-]+)\.html(\?[^"#]*)?"', href, h)
            open(os.path.join(dst, pre + p + '.html'), 'w', encoding='utf-8').write(h)
    n = len(os.listdir(dst))
    print(folder, n, 'страниц,', sum(os.path.getsize(os.path.join(dst, f)) for f in os.listdir(dst)) // 1024, 'KB')


for b, n in (('dalafoam', 'Dala_Foam'), ('baluya', 'BALUYA'), ('hasmat', 'HASMAT')):
    flat(b, n)
