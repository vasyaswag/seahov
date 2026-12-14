/* feat10d: активность ПК — программы и игры (T10-19), музыка (T10-20), приватные режимы (T10-21) */
{const N=ORB.n;if(N){
const q=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* вид: a программа, c код, g игра, b браузер, m плеер; имена процессов без .exe в нижнем регистре */
const T={c:'code=Visual Studio Code;devenv=Visual Studio;pycharm64=PyCharm;pycharm=PyCharm;idea64=IntelliJ IDEA;idea=IntelliJ IDEA;webstorm64=WebStorm;clion64=CLion;rider64=Rider;studio64=Android Studio;sublime_text=Sublime Text;notepad++=Notepad++;cursor=Cursor;codeblocks=Code::Blocks;unity=Unity;godot=Godot;unrealeditor=Unreal Engine;xcode=Xcode',
b:'chrome=Chrome;google chrome=Chrome;msedge=Edge;firefox=Firefox;opera=Opera;brave=Brave;browser=Яндекс Браузер;vivaldi=Vivaldi;safari=Safari',
m:'spotify=Spotify;aimp=AIMP;foobar2000=foobar2000;vlc=VLC;winamp=Winamp;music=Музыка',
a:'discord=Discord;telegram=Telegram;whatsapp=WhatsApp;zoom=Zoom;teams=Teams;slack=Slack;steam=Steam;epicgameslauncher=Epic Games;explorer=Проводник;finder=Finder;winword=Word;excel=Excel;powerpnt=PowerPoint;onenote=OneNote;outlook=Outlook;notepad=Блокнот;acrobat=Acrobat;acrord32=Adobe Reader;photoshop=Photoshop;illustrator=Illustrator;afterfx=After Effects;adobe premiere pro=Premiere Pro;figma=Figma;blender=Blender;obs64=OBS Studio;obs=OBS Studio;gimp=GIMP;krita=Krita;audacity=Audacity;fl64=FL Studio;kompas=КОМПАС-3D;acad=AutoCAD;matlab=MATLAB;windowsterminal=Терминал;cmd=Командная строка;powershell=PowerShell;gnome-terminal-=Терминал;terminal=Терминал',
g:'cs2=Counter-Strike 2;csgo=CS:GO;dota2=Dota 2;gta5=GTA V;gtav=GTA V;rdr2=Red Dead Redemption 2;cyberpunk2077=Cyberpunk 2077;witcher3=Ведьмак 3;minecraft=Minecraft;javaw=Minecraft;robloxplayerbeta=Roblox;fortniteclient-win64-shipping=Fortnite;valorant-win64-shipping=Valorant;league of legends=League of Legends;rocketleague=Rocket League;tslgame=PUBG;r5apex=Apex Legends;overwatch=Overwatch;eldenring=Elden Ring;terraria=Terraria;stardew valley=Stardew Valley;factorio=Factorio;rust=Rust;rustclient=Rust;worldoftanks=Мир танков;tanki=Мир танков;genshinimpact=Genshin Impact;amongus=Among Us;among us=Among Us;hl2=Half-Life 2;portal2=Portal 2;osu!=osu!;geometrydash=Geometry Dash;schedule i=Schedule I;phasmophobia=Phasmophobia;lethal company=Lethal Company'};
const P={};for(const t in T)T[t].split(';').forEach(s=>{const i=s.indexOf('=');P[s.slice(0,i)]=[s.slice(i+1),t]});
const norm=e=>String(e||'').toLowerCase().trim().replace(/\.(exe|app)$/,'');
const opt=()=>Object.assign({music:1,priv:0,ex:''},store.get('agopt',{}));
const excluded=(exe,name)=>opt().ex.toLowerCase().split(/[,;\n]+/).map(s=>norm(s)).filter(Boolean).some(x=>norm(exe)===x||name.toLowerCase()===x);
ORB.agQ=()=>opt().music?'&music=1':'';
ORB.agMap=j=>{const o=opt(),exe=norm(j.exe);if(o.priv||!exe)return null;const hit=Object.prototype.hasOwnProperty.call(P,exe)?P[exe]:null,name=hit?hit[0]:String(j.exe).replace(/\.exe$/i,'').slice(0,40),kind=hit?hit[1]:'a';
if(excluded(exe,name))return null;const tr=o.music&&typeof j.music==='string'?j.music.slice(0,80):'';
const a={ty:kind==='c'?'code':'custom',name,ico:kind==='c'?'code':'star',g:kind==='c'?['#0f766e','#22d3ee']:kind==='g'?['#7c3aed','#ec4899']:kind==='m'?['#15803d','#4ade80']:['#2563eb','#06b6d4'],
d1:kind==='c'?'Редактирует код в '+name:kind==='g'?'Играет в '+name:'Использует '+name,d2:tr?'♪ '+tr:'',el:0};
if(tr&&kind==='m'){a.d1='Слушает: '+tr;a.d2=name}return a};
ORB.pcX=()=>{const o=opt();return`<label class='nrow'><input type='checkbox' id='o10mus' ${o.music?'checked':''}><span>Показывать название трека</span></label><label class='nrow'><input type='checkbox' id='o10priv' ${o.priv?'checked':''}><span>Приватный режим: ничего не показывать</span></label><input class='nin' id='o10ex' placeholder='Не показывать: keepass, chrome, …' value="${q(o.ex)}">`};
const save=e=>{const id=e.target.id;if(id!=='o10mus'&&id!=='o10priv'&&id!=='o10ex')return;const o=opt();if(id==='o10mus')o.music=e.target.checked?1:0;else if(id==='o10priv')o.priv=e.target.checked?1:0;else o.ex=e.target.value.slice(0,500);store.set('agopt',o);N.agPoll()};
document.addEventListener('change',save);document.addEventListener('input',e=>{if(e.target.id==='o10ex')save(e)});
}}
