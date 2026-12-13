#!/usr/bin/env python3
"""Сайты Dala Foam, BALUYA, HASMAT v3: 3D-матрас, два языка (қазақша — основной в корне, русский — /ru/)."""
import os, shutil, json
from content import *
R = os.path.dirname(os.path.abspath(__file__)); SH = os.path.join(R, 'shared'); OUT = os.path.join(R, 'out')

WA = '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z"/></svg>'
ROT = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>'

CART = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.4-1.1L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg>'
SEARCH = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>'

BR = {
 'dalafoam': dict(name='Dala Foam', nav_logo='dalafoam-mark.png', theme='#1d4436', fonts='https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&display=swap'),
 'baluya': dict(name='BALUYA', nav_logo='baluya-mark-c.png', theme='#5c0517', fonts='https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,500;0,600;0,700;1,500&family=Golos+Text:wght@400;500;600&display=swap'),
 'hasmat': dict(name='HASMAT', nav_logo='hasmat-mark.png', ftr_logo='hasmat-mark-w.png', theme='#032e7c', fonts='https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Golos+Text:wght@400;500;600&display=swap'),
}

# Темы v4: структура одна, характер по уровню бренда и цветам логотипа.
# BALUYA — люкс: весь сайт тёмный, бордо + шампань, засечки как в логотипе.
# HASMAT — средний: светлый, голубой + тёмно-синий, широкий Montserrat.
# Dala Foam — свежий: светлый шалфей + зелёный, тёмно-лесной первый экран.
THEME = {
 'dalafoam': dict(
  head='"Onest",system-ui,sans-serif', body='"Onest",system-ui,sans-serif', hw=800, hls='-.04em', logo_w=700, logo_ls='0',
  bg='#f2f7f1', bg2='#e5efe3', surface='#ffffff', surface_h='#f4f9f3', ink='#0f2a20', ink2='#2c4a3e', mute='#5b7469',
  line='rgba(15,42,32,.10)', line2='rgba(15,42,32,.20)', accent='#2ea873', accent_ink='#1d7d52', brand='#1d4436',
  btn='#1d4436', btn_h='#0f2a20', btn_ink='#ffffff', alt='#ffffff',
  hx1='#1d4436', hx2='#0b1f17', hx_ink='#f2f7f1', hx_mute='rgba(242,247,241,.74)', hx_btn='#2ea873', hx_btn_ink='#06170f',
  fxw='#e9f7ec', fxa='#5fd19d', fxb='#d8f0a8',
  sc=['#f2f7f1', '#e3efe2', '#edf3e2', '#d9eadb', '#eef4ec'], dark=False),
 'baluya': dict(
  head='"Cormorant",Georgia,serif', body='"Golos Text",system-ui,sans-serif', hw=600, hls='-.01em', logo_w=600, logo_ls='.18em',
  bg='#12060a', bg2='#1a080f', surface='#1f0b12', surface_h='#2a1019', ink='#f6ece4', ink2='#dcc6bc', mute='#a98f88',
  line='rgba(246,236,228,.10)', line2='rgba(246,236,228,.20)', accent='#c9a86e', accent_ink='#e2c793', brand='#78061c',
  btn='#e6cfa3', btn_h='#f3e0bb', btn_ink='#1a080f', alt='#1a080f',
  hx1='#3a0713', hx2='#0d0407', hx_ink='#f6ece4', hx_mute='rgba(246,236,228,.72)', hx_btn='#e6cfa3', hx_btn_ink='#1a080f',
  fxw='#f6e7dc', fxa='#d0324f', fxb='#e8c98f',
  sc=['#12060a', '#1c0710', '#230b13', '#16060c', '#1d0a11'], dark=True),
 'hasmat': dict(
  head='"Montserrat",system-ui,sans-serif', body='"Golos Text",system-ui,sans-serif', hw=800, hls='-.03em', logo_w=800, logo_ls='.22em',
  bg='#f5f8fe', bg2='#e8effb', surface='#ffffff', surface_h='#f2f6fe', ink='#071a44', ink2='#27407a', mute='#5b6c93',
  line='rgba(7,26,68,.10)', line2='rgba(7,26,68,.20)', accent='#2d6fe0', accent_ink='#1f5bc4', brand='#032e7c',
  btn='#2d6fe0', btn_h='#1f5bc4', btn_ink='#ffffff', alt='#ffffff',
  hx1='#0a3a96', hx2='#021a4d', hx_ink='#f2f6ff', hx_mute='rgba(242,246,255,.74)', hx_btn='#ffffff', hx_btn_ink='#032e7c',
  fxw='#eaf2ff', fxa='#6fa3ff', fxb='#9fe6ff',
  sc=['#f5f8fe', '#e4edfc', '#eef3fb', '#dbe7fb', '#f0f5fd'], dark=False),
}
DARK = {k: dict(bg=v['bg']) for k, v in THEME.items()}
def tokens(key):
    d = THEME[key]
    mr = ('--mr-top1:#ffffff;--mr-top2:#efe9e4;--mr-side1:#f7f2ee;--mr-side2:#d8cdc6;--mr-stitch:rgba(60,10,20,.16);--mr-shadow:rgba(0,0,0,.6);'
          if d['dark'] else '--mr-top1:#ffffff;--mr-top2:#eaf0f4;--mr-side1:#f6f8fa;--mr-side2:#d3dce3;--mr-stitch:rgba(0,0,0,.13);--mr-shadow:rgba(10,30,40,.28);')
    return f""":root{{
 --f-head:{d['head']};--f-body:{d['body']};--f-num:{d['head'] if key != 'baluya' else d['body']};--f-logo:{d['head']};
 --hw:{d['hw']};--hls:{d['hls']};--logo-w:{d['logo_w']};--logo-ls:{d['logo_ls']};
 --bg:{d['bg']};--bg2:{d['bg2']};--ink:{d['ink']};--ink-2:{d['ink2']};--mute:{d['mute']};--line:{d['line']};--line-2:{d['line2']};
 --accent:{d['accent']};--accent-ink:{d['accent_ink']};--brand:{d['brand']};
 --surface:{d['surface']};--surface-h:{d['surface_h']};--panel:{d['surface']};--field:{d['alt']};--opt-bg:transparent;
 --btn:{d['btn']};--btn-h:{d['btn_h']};--btn-ink:{d['btn_ink']};
 --res:{d['hx1'] if not d['dark'] else '#2a0a13'};--res-ink:#fff;--res-btn:{d['hx_btn']};--res-btn-h:#fff;--res-btn-ink:{d['hx_btn_ink']};--res-line:rgba(255,255,255,.32);
 --inv:{d['hx1']};--inv-ink:{d['hx_ink']};--inv-btn:{d['hx_btn']};--inv-btn-h:#fff;--inv-btn-ink:{d['hx_btn_ink']};
 --hx1:{d['hx1']};--hx2:{d['hx2']};--hx-ink:{d['hx_ink']};--hx-mute:{d['hx_mute']};--hx-btn:{d['hx_btn']};--hx-btn-ink:{d['hx_btn_ink']};
 --hdr-bg:{d['bg']};--ftr-bg:{d['bg2']};
 --fx-w:{d['fxw']};--fx-a:{d['fxa']};--fx-b:{d['fxb']};
 {mr}--mr-pipe:{d['brand'] if not d['dark'] else '#8a0f27'};--mr-q:#f6f7f8;--mr-p:#efe2b0;--mr-s:#e6eaee;--mr-spring:#8c99a6;
 --r-lg:{'4px' if key == 'baluya' else ('10px' if key == 'hasmat' else '22px')};--r-btn:{'2px' if key == 'baluya' else ('8px' if key == 'hasmat' else '99px')};--r-opt:{'2px' if key == 'baluya' else ('8px' if key == 'hasmat' else '12px')};--r-sw:8px;
}}
"""

class Ctx:
    def __init__(s, key, lang):
        s.key, s.lang, s.b = key, lang, BR[key]
        s.u, s.p, s.t = UI[lang], PAGE[lang], BRAND_TXT[key][lang]
        s.s = SHOP[lang]
        s.v = V4[lang]
        s.w = V5[lang]
        s.A = '' if lang == 'kk' else '../'   # путь к общим файлам
        s.name = s.b['name']

def stage(c, mid, cls='', w=160, l=200, h=None, dims=False, explode=False, auto=False, zoom=1):
    """3D-сцена + SVG-запасной вариант (если нет WebGL)."""
    hh = f' data-h="{h}"' if h else ''
    btn = f'<button type="button" class="m3d-btn" data-explode hidden>{c.u["explode"]}</button>' if explode else ''
    return (f'<div class="stage {cls}" data-m3d="{mid}" data-w="{w}" data-l="{l}" data-zoom="{zoom}"{hh}{" data-auto" if auto else ""}>'
            f'<svg class="stage-svg" viewBox="0 0 600 420" data-mr="{mid}" data-w="{w}" data-l="{l}"{hh}{" data-dims" if dims else ""} aria-hidden="true"></svg>'
            f'<span class="m3d-hint" hidden>{ROT}{c.u["drag"]}</span>{btn}</div>')

def head(c, page, title, desc):
    other = ('ru/' if c.lang == 'kk' else '../') + page
    kk_href = ('' if c.lang == 'kk' else '../') + page; ru_href = ('ru/' if c.lang == 'kk' else '') + page
    return f'''<!DOCTYPE html>
<html lang="{c.u['html_lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="{THEME[c.key]['bg']}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{c.A}img/{c.key}-logo.png">
<link rel="alternate" hreflang="kk" href="{kk_href}"><link rel="alternate" hreflang="ru" href="{ru_href}">
<link rel="icon" href="{c.A}img/{c.key}-mark.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{c.b['fonts']}">
<link rel="stylesheet" href="{c.A}style.css">
</head>'''

def header(c, page):
    links = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h==page else ""}>{t}</a>' for h, t in c.u['nav'])
    other = ('ru/' if c.lang == 'kk' else '../') + page
    lang = f'<a class="lang" data-lang href="{other}" hreflang="{"ru" if c.lang=="kk" else "kk"}" lang="{"ru" if c.lang=="kk" else "kk"}" title="{c.u["lang_other_name"]}">{c.u["lang_other"]}</a>'
    return f'''<body class="b-{c.key}{' t-dark' if THEME[c.key]['dark'] else ' t-light'} p-{page.split('.')[0]} l-{c.lang}">
<a class="skip" href="#main">{c.u['skip']}</a>
<header class="hdr"><div class="wrap hdr-in">
 <a class="logo" href="index.html" aria-label="{c.name} — {c.u['home']}"><img src="{c.A}img/{c.b['nav_logo']}" alt="" width="40" height="40"><span>{c.name}</span></a>
 <nav class="menu" aria-label="{c.u['main_menu']}">{links}<a class="menu-wa" data-wa href="contacts.html">{WA}{c.u['wa_write']}</a></nav>
 {lang}
 <a class="phone" data-phone href="contacts.html"></a>
 <a class="btn btn-sm" data-wa href="contacts.html">{WA}WhatsApp</a>
 <button class="cart-btn" type="button" data-cart-open aria-label="{c.s['cartOpen']}">{CART}<span class="cart-n" data-cart-n hidden>0</span></button>
 <button class="burger" type="button" aria-label="{c.u['menu_open']}" aria-expanded="false"><span></span></button>
</div></header>
<main id="main">'''

def footer(c):
    cats = ''.join(f'<li><a href="catalog.html?t={k}">{n}</a></li>' for k, n, *_ in CATS[c.lang])
    return f'''</main>
<footer class="ftr"><div class="wrap">
 <div class="ftr-grid">
  <div class="ftr-brand"><a class="logo" href="index.html"><img src="{c.A}img/{c.b.get('ftr_logo', c.b['nav_logo'])}" alt="" width="36" height="36"><span>{c.name}</span></a><p>{c.t['about']}</p></div>
  <div><h2>{c.u['catalog']}</h2><ul>{cats}</ul></div>
  <div><h2>{c.u['buyers']}</h2><ul><li><a href="calculator.html">{c.u['calc_link']}</a></li><li><a href="materials.html">{c.u['tech_link']}</a></li><li><a href="order.html">{c.u['order_link']}</a></li></ul></div>
  <div><h2>{c.u['contact']}</h2><ul><li><a data-phone href="contacts.html"></a></li><li><a data-wa href="contacts.html">WhatsApp</a></li><li><a data-insta href="#"></a></li><li><span data-addr></span></li></ul></div>
 </div>
 <div class="ftr-bot"><span>© <span data-year></span> {c.name}</span><span>{c.u['footnote']}</span></div>
</div></footer>
<script src="{c.A}config.js"></script><script src="{c.A}i18n-{c.lang}.js"></script><script src="{c.A}prices.js"></script><script src="{c.A}engine.js"></script><script src="{c.A}render.js"></script><script src="{c.A}mattress3d.js"></script><script src="{c.A}site.js"></script>
</body></html>'''

def page_head(c, title, lead, crumb):
    cr = f'<nav class="crumbs" aria-label="{c.u["crumbs"]}"><a href="index.html">{c.u["home"]}</a><span aria-hidden="true">/</span><span>{crumb}</span></nav>'
    return f'<section class="ph"><div class="wrap">{cr}<h1>{title}</h1>' + (f'<p class="lead">{lead}</p>' if lead else '') + '</div></section>'

def card(c, id_, cat):
    return f'''<article class="pc" data-cat="{cat}" data-id="{id_}" data-firm="{FIRM_N[id_]}" data-q="{NAMES[c.lang][id_].lower()} {NAMES['ru' if c.lang=='kk' else 'kk'][id_].lower()} {FIRM[c.lang][id_].lower()}"><a href="model.html?m={id_}">
 <div class="pc-img"><svg viewBox="0 0 420 290" data-mr="{id_}" aria-hidden="true"></svg></div>
 <div class="pc-body"><h3>{NAMES[c.lang][id_]}</h3><p>{FIRM[c.lang][id_]}</p><span class="pc-firm" aria-hidden="true">{''.join('<i class="on"></i>' if k < FIRM_N[id_] else '<i></i>' for k in range(5))}</span><span class="pc-price" data-from="{id_}">&nbsp;</span><span class="pc-stock">{c.s['inStock']}</span></div></a></article>'''

def calc_block(c, full):
    u = c.u; sx = 'f' if full else 'm'
    sizes = ['80x200','90x200','120x200','140x200','160x200','180x200','200x200']
    sz = ''.join(f'<button type="button" class="opt opt-s" data-size="{s}" aria-pressed="false">{s.replace("x","×")}</button>' for s in sizes)
    def stp(k, lab, d, ml):
        return (f'<div class="fld"><label for="{k}-{sx}">{lab}</label><input id="{k}-{sx}" data-k="{k.lower()}" inputmode="numeric" maxlength="{ml}" autocomplete="off"><span class="unit">{u["cm"]}</span>'
                f'<div class="stp"><button type="button" data-step="{k}:{d}" aria-label="{lab}: {u["more"]}">+</button><button type="button" data-step="{k}:-{d}" aria-label="{lab}: {u["less"]}">−</button></div></div>')
    opts = ''.join(f'<button type="button" class="opt opt-x" data-opt="{k}" aria-pressed="false">{n}</button>' for k, n in OPTIONS[c.lang])
    qty = (f'<fieldset><legend>{u["qty"]}</legend><div class="dims dims-1"><div class="fld"><label for="Q-f">{u["pcs"]}</label><input id="Q-f" data-k="q" inputmode="numeric" maxlength="2" autocomplete="off">'
           f'<div class="stp"><button type="button" data-step="qty:1" aria-label="{u["more"]}">+</button><button type="button" data-step="qty:-1" aria-label="{u["less"]}">−</button></div></div></div></fieldset>') if full else ''
    optf = f'<fieldset><legend>{u["opts"]} <span class="hint">{u["opts_hint"]}</span></legend><div class="opts">{opts}</div></fieldset>' if full else ''
    controls = f'''<div class="cc">
   <fieldset><legend>{u['type']}</legend><div class="opts" data-k="cat"></div></fieldset>
   <fieldset><legend>{u['model']}</legend><div class="opts" data-k="line"></div></fieldset>
   <fieldset><legend>{u['size']}</legend><div class="opts opts-s">{sz}</div>
    <div class="dims">{stp('W', u['width'], 5, 3)}{stp('L', u['length'], 5, 3)}{stp('H', u['height'], 1, 2)}</div></fieldset>
   <fieldset><legend>{u['height']} <span class="hint" data-k="hlim"></span></legend><input type="range" data-k="hr" aria-label="{u['height_range']}"></fieldset>
   {optf}{qty}
  </div>'''
    second = f'<a class="btn btn-line" data-k="model" href="catalog.html">{u["about_model"]}</a>' if full else f'<a class="btn btn-line" data-k="more" href="calculator.html">{u["detailed"]}</a>'
    result = f'''<div class="cr" aria-live="polite">
   <div class="cr-stage" data-calc-stage><canvas class="m3d" hidden></canvas><svg class="stage-svg" viewBox="0 0 600 420" role="img" aria-label="{u['calc_scheme']}"></svg><button type="button" class="m3d-btn" data-explode hidden>{u['explode']}</button></div>
   <div class="cr-sum" data-k="sum"></div>
   <div class="cr-price" data-k="price">—</div>
   <div class="cr-one" data-k="one"></div>
   <p class="cr-err" data-k="err" hidden></p>
   <div class="cr-act"><button type="button" class="btn btn-cart" data-k="cart">{CART}{c.s['toCart']}</button><a class="btn" data-k="order" href="contacts.html">{WA}{u['order_wa']}</a>{second}</div>
   <p class="cr-note">{u['calc_note']}</p>
  </div>'''
    return f'<div class="calc{" calc-full" if full else ""}" data-calc="{"full" if full else "mini"}">{controls}{result}</div>'

def hero(c):
    t, u = c.t, c.u
    btns = f'<div class="actions"><a class="btn" href="catalog.html">{u["see_catalog"]}</a><a class="btn btn-line" href="calculator.html">{u["calc_price"]}</a></div>'
    st = stage(c, 'elit', 'hero-stage', 160, 200, 28, auto=True, zoom=1.28)
    if c.key == 'baluya':
        return f'''<section class="hero"><div class="wrap hero-in">
 <img class="hero-mono" src="{c.A}img/baluya-mark.png" alt="" width="88" height="88">
 <h1>{t['h1']}</h1><p class="lead">{t['lead']}</p>{btns}
 <div class="hero-pic">{st}</div>
</div></section>'''
    extra = ''
    if c.key == 'hasmat':
        sp = {'kk': [('Ені','40–220 см'),('Ұзындығы','100–230 см'),('Биіктігі','50 см-ге дейін'),('Жеткізу','сол күні')],
              'ru': [('Ширина','40–220 см'),('Длина','100–230 см'),('Высота','до 50 см'),('Доставка','в день заказа')]}[c.lang]
        extra = '<dl class="spec">' + ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in sp) + '</dl>'
    return f'''<section class="hero"><div class="wrap hero-in">
 <div class="hero-txt"><h1>{t['h1']}</h1><p class="lead">{t['lead']}</p>{btns}</div>
 <div class="hero-pic">{st}{extra}</div>
</div></section>'''

def facts(c):
    return '<section class="facts"><div class="wrap"><ul>' + ''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in FACTS[c.lang]) + '</ul></div></section>'

def inside(c):
    items = ''.join(f'<li data-ly="{i}"><span class="swatch sw-{k}"></span><div><h3>{a}</h3><p>{b}</p></div></li>' for i, (k, a, b) in enumerate(INSIDE[c.lang]))
    return f'''<section class="inside" data-inside><div class="inside-sticky"><div class="wrap inside-in">
 <div class="inside-txt"><h2>{c.p['inside_h']}</h2><p class="lead">{c.p['inside_p']}</p><ol class="inside-list">{items}</ol></div>
 {stage(c, 'standart', 'inside-stage', 160, 200, 24, zoom=1.12)}
</div></div></section>'''


SC = {
 'kk': [
  ('', None, None),
  ('Ортасында серіппе.<br>Екі жағында көбік.', 'Әр серіппе өз қалтасында тұрады: жұбайыңыз аунаса да, сіз сезбейсіз.', None),
  ('Кез келген өлшем.', '80×200-ден 200×200-ге дейін және сіздің сантиметріңізге дейін. Баға бірден көрінеді.', 'calc'),
  ('15:00-ге дейін —<br>бүгін үйіңізде.', 'Өз цехымызда жасаймыз, сондықтан күні бұрын тапсырыс бергендерге де, асыққандарға да үлгереміз.', 'wa'),
  ('Шетелдік технология.<br>Жергілікті цех.', 'Әр матрасты өзіміз жинаймыз, өзіміз тексереміз. Арзан «қолдан жасалған» матрастарға ұқсамайды.', 'mat'),
 ],
 'ru': [
  ('', None, None),
  ('Пружины в середине.<br>Поролон с двух сторон.', 'Каждая пружина в своём кармане: партнёр ворочается, вы не чувствуете.', None),
  ('Любой размер.', 'От 80×200 до 200×200 и до сантиметра под вас. Цена видна сразу.', 'calc'),
  ('Закажете до 15:00 —<br>привезём сегодня.', 'Делаем в своём цехе, поэтому успеваем в тот же день, даже когда нужен нестандартный размер.', 'wa'),
  ('Зарубежные технологии.<br>Своё производство.', 'Каждый матрас собираем и проверяем сами. Это не кустарная сборка.', 'mat'),
 ]}
SC_BG = {k: v['sc'] for k, v in THEME.items()}   # фон под каждой сценой шоукейса

def showcase(c):
    t, u, p = c.t, c.u, c.p
    d = SC[c.lang]
    secs = []
    for i, (h, txt, act) in enumerate(d):
        if i == 0: continue
        side = 'l' if i % 2 == 0 else 'r'
        if i == 0:
            btns = f'<div class="actions"><a class="btn" href="catalog.html">{u["see_catalog"]}</a><a class="btn btn-line" href="calculator.html">{u["calc_price"]}</a></div>'
            body = f'<h1 class="sc-h sc-h1">{t["h1"]}</h1><p class="lead">{t["lead"]}</p>{btns}'
        else:
            a = {'calc': f'<a class="btn" href="calculator.html">{u["calc_price"]}</a>',
                 'wa': f'<a class="btn" data-wa href="contacts.html">{WA}{u["wa_write"]}</a>',
                 'mat': f'<a class="btn btn-line" href="materials.html">{p["upg_more"]}</a>', None: ''}[act]
            big = ' sc-big' if i == 3 else ''
            body = f'<h2 class="sc-h{big}">{h}</h2><p class="lead">{txt}</p><div class="actions">{a}</div>'
        secs.append(f'<section class="sc-sec sc-{side}" data-sc="{i}" data-bg="{SC_BG[c.key][i]}"><div class="wrap"><div class="sc-txt">{body}</div></div></section>')
    fb = stage(c, 'elit', 'sc-fb', 160, 200, 28, auto=True)
    return f'<div class="sc" id="more" data-showcase data-off="1"><canvas class="sc-cv" aria-hidden="true"></canvas><div class="sc-fbwrap">{fb}</div>' + ''.join(secs) + '</div>'

ARROW = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
DOWN = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>'
PHONE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 0-2 2A16 16 0 0 1 3 6a2 2 0 0 0 2-2"/></svg>'

def hx(c):
    """Первый экран: поле частиц, огромное имя бренда, категория в h1."""
    v, u = c.v, c.u
    return f'''<section class="hx" data-field>
 <canvas class="hx-cv" aria-hidden="true"></canvas>
 <div class="wrap hx-in" data-enter>
  <h1 class="hx-h"><span class="hx-brand">{c.name}</span><span class="hx-sub">{v['hx_sub']}</span></h1>
  <p class="hx-lead">{v['hx_lead']}</p>
  <div class="actions"><a class="btn" href="catalog.html">{u['see_catalog']}</a><a class="btn btn-line" href="calculator.html">{u['calc_price']}</a></div>
 </div>
 <a class="hx-down" href="#more" aria-label="{v['hx_down']}">{DOWN}</a>
</section>'''

def models(c):
    """Модели: по карточке на линейку, внутри три рендера веером."""
    cards = ''
    for k, n, d, mid, ids in CATS[c.lang]:
        fan = ''.join(f'<svg class="fan-i fan-{i}" viewBox="0 0 420 290" data-mr="{m}" aria-hidden="true"></svg>' for i, m in enumerate((ids + ids)[:3]))
        cards += (f'<a class="mc" href="catalog.html?t={k}"><div class="fan">{fan}</div>'
                  f'<div class="mc-body"><span class="mc-n">{c.u["models_n"](len(ids))}</span><h3>{n}</h3><p>{d}</p>'
                  f'<span class="rnd" aria-hidden="true">{ARROW}</span></div></a>')
    return f'<section class="sec v-sec" id="models"><div class="wrap"><h2 class="v-h">{c.v["models_h"]}</h2><div class="mcs">{cards}</div></div></section>'

def prices(c):
    rows = ''
    for k, n, d, mid, ids in CATS[c.lang]:
        for i in ids:
            rows += (f'<a class="pr" href="model.html?m={i}"><b class="pr-n">{NAMES[c.lang][i]}</b>'
                     f'<span class="pr-d">{JS[c.lang]["M"][i]["feel"]}</span><span class="pr-p" data-from="{i}">&nbsp;</span>'
                     f'<span class="pr-go">{c.v["price_go"]} {ARROW}</span></a>')
    return (f'<section class="sec v-sec" id="prices"><div class="wrap"><div class="v-hrow"><h2 class="v-h">{c.v["price_h"]}</h2><p>{c.v["price_p"]}</p></div>'
            f'<div class="prs">{rows}</div></div></section>')

def steps4(c):
    li = ''.join(f'<li><span class="st-n">0{i+1}</span><h3>{a}</h3><p>{b}</p></li>' for i, (a, b) in enumerate(STEPS[c.lang]))
    return f'<section class="sec v-sec" id="steps"><div class="wrap"><h2 class="v-h">{c.v["steps_h"]}</h2><ol class="st">{li}</ol></div></section>'

def big_cta(c):
    v = c.v
    return f'''<section class="bc"><div class="wrap bc-in">
 <h2 class="bc-h">{v['cta_h']}</h2><p>{v['cta_p']}</p>
 <div class="bc-pills"><a class="btn" data-wa href="contacts.html">{WA}WhatsApp</a><a class="btn btn-line" data-phone-btn href="contacts.html">{PHONE}{v['call']}</a><a class="btn btn-line" href="calculator.html">{v['calc']} {ARROW}</a></div>
</div></section>'''

# Коллекция: у каждой модели свой фон в оттенках бренда
CL_BG = {
 'dalafoam': ['#245c45', '#2f6e55', '#1d4f3e', '#3d7a52', '#23625f', '#4f7238', '#2c5f50', '#1f4f45', '#5d8044', '#2f6f66'],
 'baluya':   ['#5e0d1d', '#6f1828', '#4c0a18', '#7a2433', '#5a1733', '#6b2d1c', '#511229', '#741c2e', '#430c19', '#82303b'],
 'hasmat':   ['#1c4cb3', '#2a66d6', '#143d94', '#2659c7', '#1b55a3', '#3560cf', '#113f85', '#2c72cf', '#1849aa', '#3569c0'],
}

def make(c):
    """Сюжет «как собираем»: при прокрутке 3D-матрас собирается слой за слоем."""
    w = c.w
    steps = ''.join(f'<div class="mk-step" data-i="{i}"><span class="mk-n">0{i+1}<i>/0{len(w["mk"])}</i></span><h2 class="mk-h">{a}</h2><p>{b}</p></div>' for i, (a, b) in enumerate(w['mk']))
    dots = ''.join(f'<li data-i="{i}"></li>' for i in range(len(w['mk'])))
    return (f'<section class="mk" id="more" data-make><div class="mk-pin"><canvas class="mk-cv" aria-hidden="true"></canvas>'
            f'<div class="mk-fb">{stage(c, "elit", "mk-stage", 160, 200, 28, explode=False)}</div>'
            f'<div class="wrap mk-in"><p class="mk-kick">{w["mk_kick"]}</p><div class="mk-steps">{steps}</div><ol class="mk-dots" aria-hidden="true">{dots}</ol></div>'
            f'</div></section>')

def coll(c):
    """Коллекция: модель за моделью на цветном фоне, огромное название позади, 3D-матрас спереди."""
    w = c.w
    ids = [(k, i) for k, n, d, mid, ids in CATS[c.lang] for i in ids]
    catn = {k: n for k, n, *_ in CATS[c.lang]}
    bg = CL_BG[c.key]
    names = ''.join(f'<span class="cl-big" data-i="{j}">{NAMES[c.lang][i]}</span>' for j, (k, i) in enumerate(ids))
    items = ''.join(
        f'<div class="cl-it" data-i="{j}" data-id="{i}" data-c="{bg[j % len(bg)]}">'
        f'<p class="cl-cat">{catn[k]}</p><h3>{NAMES[c.lang][i]}</h3><p class="cl-feel">{JS[c.lang]["M"][i]["feel"]}</p>'
        f'<p class="cl-price" data-from="{i}">&nbsp;</p><a class="btn" href="model.html?m={i}">{w["cl_more"]} {ARROW}</a>'
        f'<div class="cl-hh"><b data-hh="{i}"></b><span>{w["cl_h"]}</span></div></div>' for j, (k, i) in enumerate(ids))
    dots = ''.join(f'<button type="button" data-go="{j}" aria-label="{NAMES[c.lang][i]}"></button>' for j, (k, i) in enumerate(ids))
    return (f'<section class="cl" data-coll style="--n:{len(ids)}"><div class="cl-pin" style="background:{bg[0]}">'
            f'<div class="cl-names" aria-hidden="true">{names}</div><canvas class="cl-cv" aria-hidden="true"></canvas><svg class="cl-svg" viewBox="0 0 600 420" aria-hidden="true"></svg>'
            f'<div class="wrap cl-ui"><p class="cl-kick">{w["cl_kick"]} <span data-cl-n>01 / {len(ids):02d}</span></p><div class="cl-items">{items}</div>'
            f'<div class="cl-dots">{dots}</div></div></div></section>')

def skyline():
    """Силуэт города для «дня заказа»: дома и окна, которые загораются к вечеру."""
    import random
    r = random.Random(7); x = 0; out = []; win = []
    while x < 1600:
        bw = r.randint(60, 150); bh = r.randint(90, 300)
        out.append(f'<rect x="{x}" y="{400-bh}" width="{bw}" height="{bh}"/>')
        for wy in range(400 - bh + 16, 392, 26):
            for wx in range(x + 12, x + bw - 14, 22):
                if r.random() < 0.55: win.append(f'<rect x="{wx}" y="{wy}" width="9" height="12"/>')
        x += bw + r.randint(2, 10)
    return ('<svg class="dy-city" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'
            f'<g class="dy-b">{"".join(out)}</g><g class="dy-w">{"".join(win)}</g></svg>')

def day(c):
    w = c.w
    li = ''.join(f'<li data-i="{i}"><b>{t}</b><span>{x}</span></li>' for i, (t, x) in enumerate(w['day']))
    return (f'<section class="dy" data-day><div class="dy-pin"><div class="dy-sun" aria-hidden="true"></div>{skyline()}'
            f'<div class="wrap dy-in"><p class="dy-kick">{w["day_kick"]}</p><div class="dy-clock">{w["day"][0][0]}</div>'
            f'<ol class="dy-steps">{li}</ol><p class="dy-note">{w["day_note"]}</p></div></div></section>')

def p_index(c):
    p = c.p
    return (head(c, 'index.html', p['idx_title'].format(b=c.name), c.v['hx_lead']) + header(c, 'index.html') + hx(c) +
            make(c) + coll(c) + day(c) + '<div class="sc-after">' + prices(c) +
            f'<section class="sec v-sec sec-calc" id="calc"><div class="wrap"><h2 class="v-h">{c.v["calc_h"]}</h2>{calc_block(c, False)}</div></section>' +
            '</div>' + big_cta(c) + footer(c))

def cta(c):
    return f'<section class="cta"><div class="wrap cta-in"><div><h2>{c.t["cta_h"]}</h2><p>{c.t["cta_p"]}</p></div><a class="btn btn-inv" data-wa href="contacts.html">{WA}{c.u["wa_write"]}</a></div></section>'

def p_catalog(c):
    p = c.p
    f = ''.join(f'<button type="button" class="opt" data-filter="{k}" aria-pressed="false">{n}</button>' for k, n in [('all', p['all_models'])] + [(k, n) for k, n, *_ in CATS[c.lang]])
    cards = ''.join(card(c, i, k) for k, _, _, _, ids in CATS[c.lang] for i in ids)
    return (head(c, 'catalog.html', p['cat_title'].format(b=c.name), p['cat_lead']) + header(c, 'catalog.html') + page_head(c, c.u['catalog'], p['cat_lead'], c.u['catalog']) +
            f'<section class="sec sec-top"><div class="wrap"><div class="shop-bar">'
            f'<label class="search">{SEARCH}<input type="search" data-search placeholder="{c.s["search"]}" aria-label="{c.s["search"]}" autocomplete="off"></label>'
            f'<select class="sel" data-firm aria-label="{c.s["firmAria"]}"><option value="">{c.s["firmAll"]}</option><option value="1">{c.s["firm1"]}</option><option value="3">{c.s["firm3"]}</option><option value="5">{c.s["firm5"]}</option></select>'
            f'<select class="sel" data-sort aria-label="{c.s["sort"]}"><option value="pop">{c.s["sortPop"]}</option><option value="cheap">{c.s["sortCheap"]}</option><option value="dear">{c.s["sortDear"]}</option><option value="firm">{c.s["sortFirm"]}</option></select>'
            f'</div><div class="filters" role="group" aria-label="{p["type_aria"]}">{f}</div><div class="grid">{cards}</div><p class="nothing" data-nothing hidden>{c.s["nothing"]}</p></div></section>' + cta(c) + footer(c))

def p_model(c):
    p, u = c.p, c.u
    return (head(c, 'model.html', p['mdl_title'].format(b=c.name), p['mdl_title'].format(b=c.name)) + header(c, 'model.html') + f'''
<section class="ph ph-m" id="model"><div class="wrap">
 <nav class="crumbs" aria-label="{u['crumbs']}"><a href="index.html">{u['home']}</a><span aria-hidden="true">/</span><a href="catalog.html">{u['catalog']}</a><span aria-hidden="true">/</span><a id="m-cat" href="catalog.html"></a></nav>
 <div class="mdl">
  <div class="mdl-pic">{stage(c, 'standart', 'mdl-stage', 160, 200, None, dims=True, explode=True)}</div>
  <div class="mdl-info">
   <h1 id="m-name"></h1><p class="lead" id="m-feel"></p>
   <dl class="kv"><div><dt>{p['firm']}</dt><dd id="m-firm"></dd></div><div><dt>{p['who']}</dt><dd id="m-who"></dd></div><div><dt>{p['heights']}</dt><dd id="m-heights"></dd></div></dl>
   <div class="buy" id="m-buy">
    <div class="buy-row"><span class="buy-lab">{c.s['pickSize']}</span><div class="opts opts-s" id="m-sizes"></div></div>
    <div class="buy-row"><span class="buy-lab">{c.s['pickH']}</span><div class="opts opts-s" id="m-hs"></div></div>
    <div class="buy-price"><b id="m-price">—</b><span class="pc-stock">{c.s['inStock']}</span></div>
    <div class="actions"><button type="button" class="btn btn-cart" id="m-add">{CART}{c.s['toCart']}</button><a class="btn btn-line" id="m-wa" href="contacts.html">{WA}{u['order_wa']}</a></div>
    <a class="buy-more" id="m-calc" href="calculator.html">{c.s['otherSize']} →</a>
   </div>
   <div class="mdl-price" hidden><span>{p['price80']}</span><b id="m-from"></b></div>
  </div>
 </div>
 <div class="mdl-more">
  <div><h2>{p['comp']}</h2><p id="m-comp"></p><ul class="lyrs" id="m-layers"></ul></div>
  <div><h2>{p['prices_by']}</h2><p class="hint">{p['prices_hint']}</p><div class="tbl"><table id="m-table"><thead></thead><tbody></tbody></table></div></div>
 </div>
 <div class="mdl-other"><h2>{p['other_models']}</h2><div class="minis" id="m-other"></div></div>
</div></section>''' + cta(c) + footer(c))

def p_calc(c):
    p = c.p
    h = c.t['calc_h'] if c.key == 'hasmat' else p['calc_h']
    return (head(c, 'calculator.html', p['calc_title'].format(b=c.name), p['calc_lead']) + header(c, 'calculator.html') + page_head(c, h, p['calc_lead'], c.u['nav'][1][1]) +
            f'<section class="sec sec-top"><div class="wrap">{calc_block(c, True)}</div></section>' + footer(c))

def spring_svg(kind):
    """Вид сверху на пружинный блок: плотность и тип."""
    out = ['<svg viewBox="0 0 120 84" aria-hidden="true" class="spr-ic">', '<rect x="1" y="1" width="118" height="82" rx="8" class="spr-bg"/>']
    n = {'bonnel': (5, 4), 'tfk': (7, 5), 'multi': (10, 7), 'micro': (14, 10), 'zone': (7, 5), 'duo': (7, 5)}[kind]
    cols, rows = n; dx, dy = 108 / cols, 72 / rows; r = min(dx, dy) * 0.38
    for i in range(cols):
        for j in range(rows):
            x, y = 6 + dx * (i + .5), 6 + dy * (j + .5)
            cls = 'spr-c'
            if kind == 'zone': cls += ' z1' if i in (2, 3, 4) else ''
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" class="{cls}"/>')
            if kind == 'duo': out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*.45:.1f}" class="spr-c in"/>')
            if kind == 'bonnel':
                if i < cols - 1: out.append(f'<line x1="{x+r:.1f}" y1="{y:.1f}" x2="{x+dx-r:.1f}" y2="{y:.1f}" class="spr-l"/>')
                if j < rows - 1: out.append(f'<line x1="{x:.1f}" y1="{y+r:.1f}" x2="{x:.1f}" y2="{y+dy-r:.1f}" class="spr-l"/>')
    out.append('</svg>')
    return ''.join(out)

def p_materials(c):
    p = c.p; cols = p['spr_cols']
    springs = ''.join(f'''<article class="spr"><div class="spr-pic">{spring_svg(k)}</div><div class="spr-body"><div class="spr-top"><h3>{n}</h3><span class="tag">{cl}</span></div>
      <dl class="spr-kv"><div><dt>{cols[1]}</dt><dd>{cnt}</dd></div><div><dt>{cols[0]}</dt><dd>{typ}</dd></div></dl><p>{how}</p><p class="spr-who"><b>{cols[3]}:</b> {who}</p></div></article>''' for k, n, typ, cnt, how, who, cl in SPRINGS[c.lang])
    fills = ''.join(f'<article class="mat"><span class="swatch swatch-lg sw-{k}"></span><div><div class="spr-top"><h3>{n}</h3><span class="tag tag-{"base" if g in ("Основа","Негізгі") else "up"}">{g}</span></div><p>{d}</p></div></article>' for k, n, g, d in FILLS[c.lang])
    covers = ''.join(f'<article class="cov"><span class="cov-sw cov-{k}" aria-hidden="true"></span><h3>{n}</h3><p>{d}</p></article>' for k, n, d in COVERS[c.lang])
    return (head(c, 'materials.html', p['tech_title'].format(b=c.name), p['tech_lead']) + header(c, 'materials.html') + page_head(c, p['tech_h'], p['tech_lead'], p['tech_h']) + f'''
<section class="sec sec-top"><div class="wrap split split-fig"><div><h2>{p['local_h']}</h2><p class="lead">{p['local_p']}</p></div>{stage(c, 'elit', 'tech-stage', 140, 200, 30, explode=True)}</div></section>
<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>{p['spr_h']}</h2><p>{p['spr_p']}</p></div></div><div class="sprs">{springs}</div></div></section>
<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>{p['fill_h']}</h2><p>{p['fill_p']}</p></div></div><div class="mat-list">{fills}</div></div></section>
<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>{p['cov_h']}</h2><p>{p['cov_p']}</p></div></div><div class="covs">{covers}</div></div></section>''' + cta(c) + footer(c))

def p_order(c):
    p = c.p
    steps = ''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a, b in STEPS[c.lang])
    faq = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in FAQ[c.lang])
    sizes = ''.join(f'<li>{s}</li>' for s in SIZES_STD)
    return (head(c, 'order.html', p['ord_title'].format(b=c.name), p['ord_lead']) + header(c, 'order.html') + page_head(c, p['ord_h'], p['ord_lead'], p['ord_h']) + f'''
<section class="dlv dlv-page"><div class="wrap dlv-in"><div class="dlv-clock" aria-hidden="true">15:00</div><div><h2>{p['dlv_h']}</h2><p>{p['dlv_p']}</p><h3>{p['dlv_sizes']}</h3><ul class="sizes">{sizes}</ul></div></div></section>
<section class="sec"><div class="wrap"><ol class="steps">{steps}</ol></div></section>
<section class="sec"><div class="wrap narrow"><h2>{p['faq_h']}</h2><div class="faq">{faq}</div></div></section>''' + cta(c) + footer(c))

def p_contacts(c):
    p = c.p
    return (head(c, 'contacts.html', p['ct_title'].format(b=c.name), p['ct_lead']) + header(c, 'contacts.html') + page_head(c, p['ct_h'], p['ct_lead'], p['ct_h']) + f'''
<section class="sec sec-top"><div class="wrap contacts">
 <dl class="kv kv-lg">
  <div><dt>{p['phone']}</dt><dd><a data-phone href="#"></a></dd></div>
  <div><dt>WhatsApp</dt><dd><a data-wa href="#">{p['wa_msg']}</a></dd></div>
  <div><dt>Instagram</dt><dd><a data-insta href="#"></a></dd></div>
  <div><dt>{p['addr']}</dt><dd data-addr></dd></div>
  <div><dt>{p['hours']}</dt><dd data-hours></dd></div>
 </dl>
 <div class="contact-card"><h2>{p['one_min']}</h2><p>{p['one_min_p']}</p><div class="actions"><a class="btn" href="calculator.html">{p['open_calc']}</a><a class="btn btn-line" data-wa href="#">{WA}WhatsApp</a></div></div>
</div></section>''' + footer(c))

HEADERS = """/*
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none'; upgrade-insecure-requests
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
"""
CALC_HEADERS = """/*
  X-Robots-Tag: noindex, nofollow
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
"""
def config_js(b):
    return f"""/* ===== НАСТРОЙКИ САЙТА {b['name']} — впишите свои данные ===== */
window.SITE = {{
  brand: '{b['name']}',
  phone: '+7 700 000 00 00',        // телефон (ЗАМЕНИТЬ)
  whatsapp: '+7 700 000 00 00',     // WhatsApp для заказов (ЗАМЕНИТЬ)
  instagram: '',                    // например '@brand.kz'; пусто — строка скрыта
  address: {{ kk: 'Астана қ.', ru: 'г. Астана' }},              // адрес (уточнить)
  hours: {{ kk: 'Күн сайын 10:00–20:00', ru: 'Ежедневно 10:00–20:00' }}  // часы работы (уточнить)
}};
"""

PAGES = {'index.html': p_index, 'catalog.html': p_catalog, 'model.html': p_model, 'calculator.html': p_calc, 'materials.html': p_materials, 'order.html': p_order, 'contacts.html': p_contacts}

def main():
    if os.path.exists(OUT): shutil.rmtree(OUT)
    css = open(os.path.join(SH, 'base.css')).read() + '\n' + open(os.path.join(SH, 'v3.css')).read()
    for key, b in BR.items():
        d = os.path.join(OUT, key); os.makedirs(os.path.join(d, 'img')); os.makedirs(os.path.join(d, 'ru'))
        for lang in LANGS:
            c = Ctx(key, lang)
            for name, fn in PAGES.items():
                open(os.path.join(d if lang == 'kk' else os.path.join(d, 'ru'), name), 'w').write(fn(c))
            open(os.path.join(d, f'i18n-{lang}.js'), 'w').write('/* Тексты для скриптов сайта */\nwindow.T=' + json.dumps(dict(JS[lang], **SHOP[lang], lang=lang, names=NAMES[lang], opts=dict(OPTIONS[lang])), ensure_ascii=False) + ';\n')
        open(os.path.join(d, 'style.css'), 'w').write(css + '\n' + open(os.path.join(SH, 'v4.css')).read() + '\n' + tokens(key))
        for f in ['engine.js', 'prices.js', 'render.js', 'site.js']: shutil.copy(os.path.join(SH, f), d)
        shutil.copy(os.path.join(R, 'dist', 'mattress3d.js'), d)
        open(os.path.join(d, 'config.js'), 'w').write(config_js(b))
        open(os.path.join(d, '_headers'), 'w').write(HEADERS)
        open(os.path.join(d, 'robots.txt'), 'w').write('User-agent: *\nAllow: /\n')
        for f in os.listdir(os.path.join(R, 'img')):
            if f.startswith(key) and not f.endswith('-src.png'): shutil.copy(os.path.join(R, 'img', f), os.path.join(d, 'img'))
    shutil.copy(os.path.join(R, 'dist', 'mattress3d.js'), os.path.join(R, 'calc'))   # 3D для калькулятора — та же сборка
    cdir = os.path.join(OUT, 'kalkulyator-dlya-sotrudnikov'); shutil.copytree(os.path.join(R, 'calc'), cdir)
    open(os.path.join(cdir, '_headers'), 'w').write(CALC_HEADERS); open(os.path.join(cdir, 'robots.txt'), 'w').write('User-agent: *\nDisallow: /\n')
    print('ok')

if __name__ == '__main__': main()
