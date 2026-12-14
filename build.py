import re,os
css=open('style.css',encoding='utf8').read()+open('extra.css',encoding='utf8').read()+open('emoji.css',encoding='utf8').read()+(open('ui11.css',encoding='utf8').read() if os.path.exists('ui11.css') else '')
def scale(m):
    body=re.sub(r'(?<![\w.#-])(\d*\.?\d+)s(?![\w-])',lambda k:f'calc({k.group(1)}s*var(--spd))',m.group(2))
    return m.group(1)+':'+body
css=re.sub(r'(?<![\w-])(transition|animation):([^;}]*)',scale,css)
data=open('data.js',encoding='utf8').read()+'\n'+open('emoji.js',encoding='utf8').read()+'\n'+open('data2.js',encoding='utf8').read()
app=open('app3.js',encoding='utf8').read().replace('/*@@FEAT@@*/',open('feat.js',encoding='utf8').read()+'\n'+open('feat2.js',encoding='utf8').read()+'\n'+open('feat3.js',encoding='utf8').read()+'\n'+open('feat4.js',encoding='utf8').read()+'\n'+open('feat5.js',encoding='utf8').read()+'\n'+open('feat6.js',encoding='utf8').read()+'\n'+open('feat7.js',encoding='utf8').read()+'\n'+open('feat8.js',encoding='utf8').read()+'\n'+open('qr.js',encoding='utf8').read()+'\n'+open('feat9.js',encoding='utf8').read()+''.join('\n'+open(f,encoding='utf8').read() for f in ['feat10.js','feat10m.js','feat10n.js','feat10b.js','feat10c.js','feat10d.js'] if os.path.exists(f)))
html=f'''<title>Орбита</title>
<meta name="claude:search" content="Орбита — мессенджер в стиле Telegram Desktop: список чатов, личные диалоги, группы, каналы, бот, голосовые, опросы, реакции и профиль. Можно писать сообщения, получать ответы, менять 15 тем оформления, включать и выключать анимации и звуки. Все данные хранятся только в памяти страницы, без базы данных.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap">
<style>
{css}
</style>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb020"/><stop offset="1" stop-color="#ff5ea8"/></linearGradient></defs></svg>
<div class="app" id="app">
  <aside class="side" id="side">
    <div class="sh">
      <button class="ib" id="menuBtn" aria-label="Меню"><span data-i="menu"></span></button>
      <label class="search"><span data-i="search" style="display:flex"></span><input id="q" placeholder="Поиск" autocomplete="off" aria-label="Поиск по чатам"><span class="kbd">Ctrl K</span></label>
      <button class="ib" id="themeBtn" aria-label="Оформление"><span data-i="palette"></span></button>
    </div>
    <div class="strs" id="strs"></div>
    <div id="bdbar"></div>
    <div class="tabs" id="tabs"></div>
    <div class="list scroll" id="list"></div>
    <button class="fab" id="fab" aria-label="Новое сообщение"><span data-i="pencil"></span></button>
  </aside>
  <main class="main" id="main">
    <div class="wall"></div>
    <header class="hd" id="hd"></header>
    <div id="csb"></div>
<div id="pin"></div>
    <div class="pane" id="pane"></div>
  </main>
  <aside class="info" id="info"></aside>
</div>
<div id="layer"></div>
<div id="notes" aria-live="polite"></div>
<script>
{data}
{app}
</script>
'''
open('index.html','w',encoding='utf8').write(html)
print(len(html))
