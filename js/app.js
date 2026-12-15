(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const escH=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toLocaleDateString('tr-TR',{day:'2-digit',month:'long',year:'numeric'});
const TEACHER_PW='a1s2d3', MAX_ANSWERS=3, START_POINTS=1000;

/* ================= Storage ================= */
const KEY='blokkod_atolyesi_v2';
const DEFSET={theme:'klasik',fs:1,zoom:1,vol:70,muted:false,music:false,view3d:false,char:'robot',cpo:.88,cpw:null,cph:null,cpOpen:true,autoFade:true,dock:'auto',bz:null};
const newProfile=name=>({name,p1000:1,points:START_POINTS,stars:{},best:{},progs:{},circuits:{},hints:{},answers:[],created:Date.now(),certDate:null});
let P={students:{},current:null,tprof:null,settings:{...DEFSET},school:'',teacherName:'',certs:[]};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d){Object.assign(P,d);P.settings={...DEFSET,...(d.settings||{})};}}catch(e){}
const norm=p=>Object.assign(newProfile(p.name||'Öğrenci'),p);
Object.keys(P.students).forEach(k=>{const q=P.students[k];if(!q.p1000){q.points=(q.points||0)+980;q.p1000=1;}P.students[k]=norm(q);});
if(P.tprof&&!P.tprof.p1000){P.tprof.points=(P.tprof.points||0)+980;P.tprof.p1000=1;}P.tprof=norm(P.tprof||{name:'Öğretmen'});P.certs=P.certs||[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
let teacher=false;
const S=()=>teacher?P.tprof:(P.students[P.current]||null);

/* ================= Themes ================= */
const THEMES=[
 {id:'klasik',name:'Klasik',dark:0,a:['#6366f1','#8b5cf6','#ec4899'],bg:['#f6f7fb','#e0e7ff','#fce7f3','#dcfce7'],card:'#ffffff',stage:'#e0e7ff',path:'#fef3c7',tile:'#fde68a',wall:'#86efac',dot:'#4ade80',board:'#ffffff'},
 {id:'gece',name:'Gece',dark:1,a:['#818cf8','#6366f1','#a855f7'],bg:['#0b1020','#1e1b4b','#3b0764','#0f172a'],card:'#111827',stage:'#0f172a',path:'#334155',tile:'#3f4d63',wall:'#14532d',dot:'#166534',board:'#0f172a'},
 {id:'okyanus',name:'Okyanus',dark:0,a:['#0284c7','#0ea5e9','#14b8a6'],bg:['#f0f9ff','#bae6fd','#ccfbf1','#e0f2fe'],card:'#ffffff',stage:'#bae6fd',path:'#fef3c7',tile:'#fde68a',wall:'#38bdf8',dot:'#bae6fd',board:'#f8fafc'},
 {id:'orman',name:'Orman',dark:0,a:['#15803d','#65a30d','#ca8a04'],bg:['#f7fee7','#dcfce7','#fef9c3','#d9f99d'],card:'#ffffff',stage:'#d9f99d',path:'#fef9c3',tile:'#fde68a',wall:'#4d7c0f',dot:'#65a30d',board:'#fffef5'},
 {id:'gunbatimi',name:'Gün Batımı',dark:0,a:['#ea580c','#f43f5e','#f59e0b'],bg:['#fff7ed','#ffedd5','#ffe4e6','#fef3c7'],card:'#ffffff',stage:'#fed7aa',path:'#fff7ed',tile:'#fed7aa',wall:'#fb7185',dot:'#fda4af',board:'#fffaf5'},
 {id:'seker',name:'Şeker',dark:0,a:['#db2777','#a855f7','#f472b6'],bg:['#fff5fb','#fce7f3','#f3e8ff','#fdf2f8'],card:'#ffffff',stage:'#f5d0fe',path:'#fdf2f8',tile:'#fbcfe8',wall:'#c084fc',dot:'#e9d5ff',board:'#ffffff'},
 {id:'uzay',name:'Uzay',dark:1,a:['#22d3ee','#a855f7','#f0abfc'],bg:['#05060f','#312e81','#581c87','#0c4a6e'],card:'#0f1226',stage:'#020617',path:'#1e293b',tile:'#334155',wall:'#2e1065',dot:'#a78bfa',board:'#0b1020'},
 {id:'col',name:'Çöl',dark:0,a:['#b45309','#d97706','#dc2626'],bg:['#fffbeb','#fde68a','#fed7aa','#fef3c7'],card:'#ffffff',stage:'#fde68a',path:'#fef3c7',tile:'#fde68a',wall:'#a16207',dot:'#ca8a04',board:'#fffbeb'},
 {id:'buz',name:'Buz',dark:0,a:['#0891b2','#38bdf8','#6366f1'],bg:['#f8fdff','#cffafe','#e0e7ff','#f0f9ff'],card:'#ffffff',stage:'#cffafe',path:'#ffffff',tile:'#e0f2fe',wall:'#67e8f9',dot:'#cffafe',board:'#ffffff'},
 {id:'lav',name:'Lav',dark:1,a:['#f97316','#ef4444','#facc15'],bg:['#0c0a09','#450a0a','#431407','#1c1917'],card:'#1c1917',stage:'#1c1917',path:'#44403c',tile:'#57534e',wall:'#991b1b',dot:'#f97316',board:'#1c1917'},
];
const TH=()=>THEMES.find(t=>t.id===P.settings.theme)||THEMES[0];
function applyTheme(){
 const t=TH(),r=document.documentElement.style;
 document.documentElement.dataset.bsTheme=t.dark?'dark':'light';
 [['--a1',t.a[0]],['--a2',t.a[1]],['--a3',t.a[2]],['--bg0',t.bg[0]],['--bg1',t.bg[1]],['--bg2',t.bg[2]],['--bg3',t.bg[3]],['--card',t.card],['--stage',t.stage]].forEach(([k,v])=>r.setProperty(k,v));
 $('meta[name=theme-color]').content=t.a[0];
 $('#themeGrid').innerHTML=THEMES.map(x=>`<button class="theme-sw${x.id===t.id?' on':''}" data-t="${x.id}"><div class="pv" style="background:linear-gradient(135deg,${x.a[0]},${x.a[1]} 55%,${x.a[2]});box-shadow:inset 0 -12px 0 ${x.dark?'#0f172a':'#fff'}"></div>${x.name}</button>`).join('');
 rebuild3d();draw();
}
$('#themeGrid').addEventListener('click',e=>{const b=e.target.closest('.theme-sw');if(!b)return;P.settings.theme=b.dataset.t;save();applyTheme();sfx.click();});
function applyScale(){
 const s=P.settings;document.documentElement.style.fontSize=(16*s.fs)+'px';document.body.style.zoom=s.zoom;
 $('#fsVal').textContent=Math.round(s.fs*100)+'%';$('#zVal').textContent=Math.round(s.zoom*100)+'%';
 setTimeout(sizeCanvas,60);
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const setS=(k,d,a,b)=>{P.settings[k]=+clamp(P.settings[k]+d,a,b).toFixed(2);save();applyScale();sfx.click();};
$('#fsDown').onclick=()=>setS('fs',-.1,.8,1.5);$('#fsUp').onclick=()=>setS('fs',.1,.8,1.5);
$('#zDown').onclick=()=>setS('zoom',-.1,.6,1.6);$('#zUp').onclick=()=>setS('zoom',.1,.6,1.6);$('#zReset').onclick=()=>{P.settings.zoom=1;P.settings.fs=1;save();applyScale();};

/* ================= Sound ================= */
const SND={ctx:null,master:null,music:null,timer:null,step:0};
function audio(){
 if(!SND.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;try{SND.ctx=new AC();SND.master=SND.ctx.createGain();SND.master.connect(SND.ctx.destination);SND.music=SND.ctx.createGain();SND.music.gain.value=.35;SND.music.connect(SND.master);applyVol();}catch(e){return null;}}
 if(SND.ctx.state==='suspended')SND.ctx.resume();return SND.ctx;
}
function applyVol(){const s=P.settings;if(SND.master)SND.master.gain.value=s.muted?0:(s.vol/100)*.9;
 $('#btnMute i').className='bi '+(s.muted||!s.vol?'bi-volume-mute-fill':'bi-volume-up-fill');$('#btnMute').classList.toggle('on',!s.muted&&s.vol>0);
 $('#sOn').checked=!s.muted;$('#sVol').value=s.vol;$('#sVolV').textContent=s.vol+'%';$('#sMusic').checked=s.music;}
function tone(f,d,type='sine',v=.2,w=0,to,dest){const c=audio();if(!c||P.settings.muted)return;const t=c.currentTime+w,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest||SND.master);o.start(t);o.stop(t+d+.05);}
function noise(d,v){const c=audio();if(!c||P.settings.muted)return;const b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=c.createBufferSource(),g=c.createGain();g.gain.value=v;s.buffer=b;s.connect(g);g.connect(SND.master);s.start();}
const sfx={
 click:()=>tone(720,.05,'triangle',.08),
 add:()=>{tone(523,.07,'square',.06);tone(784,.09,'triangle',.12,.05);},
 del:()=>tone(330,.14,'triangle',.15,0,160),
 move:()=>tone(440,.08,'triangle',.1,0,520),
 turn:()=>tone(300,.14,'sine',.12,0,600),
 pen:()=>tone(900,.06,'sine',.08),
 star:()=>[880,1109,1319,1760].forEach((f,i)=>tone(f,.16,'triangle',.14,i*.06)),
 crash:()=>{noise(.25,.35);tone(140,.35,'sawtooth',.18,0,50);},
 err:()=>[392,294].forEach((f,i)=>tone(f,.2,'square',.07,i*.15)),
 hint:()=>[988,1319,1568].forEach((f,i)=>tone(f,.2,'sine',.13,i*.08)),
 win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.25,'triangle',.18,i*.11)),
 cert:()=>[392,523,659,784,1047].forEach((f,i)=>{tone(f,.5,'triangle',.16,i*.16);tone(f/2,.5,'sine',.1,i*.16);}),
};
const MEL=[523,659,784,659,587,698,880,698,523,659,784,1047,988,784,659,587],BASS=[131,131,175,175,147,147,196,196];
function startMusic(){stopMusic();if(!P.settings.music||P.settings.muted)return;if(!audio())return;
 SND.timer=setInterval(()=>{const i=SND.step++;tone(MEL[i%16],.3,'triangle',.06,0,null,SND.music);if(i%2===0)tone(BASS[(i/2|0)%8],.5,'sine',.08,0,null,SND.music);},300);}
function stopMusic(){if(SND.timer)clearInterval(SND.timer);SND.timer=null;}
$('#btnMute').onclick=()=>{P.settings.muted=!P.settings.muted;if(!P.settings.muted&&!P.settings.vol)P.settings.vol=60;save();audio();applyVol();P.settings.muted?stopMusic():startMusic();sfx.click();};
$('#sOn').onchange=e=>{P.settings.muted=!e.target.checked;save();audio();applyVol();P.settings.muted?stopMusic():startMusic();};
$('#sVol').oninput=e=>{P.settings.vol=+e.target.value;save();audio();applyVol();};
$('#sVol').onchange=()=>sfx.click();
$('#sMusic').onchange=e=>{P.settings.music=e.target.checked;save();audio();startMusic();};
document.addEventListener('pointerdown',()=>{if(audio()&&P.settings.music&&!SND.timer)startMusic();},{once:false,passive:true});

/* ================= Blocks ================= */
const BLOCKS={
 move:{label:'İleri git',icon:'bi-arrow-up-circle-fill',cat:'motion'},
 left:{label:'Sola dön',icon:'bi-arrow-counterclockwise',cat:'turn'},
 right:{label:'Sağa dön',icon:'bi-arrow-clockwise',cat:'turn'},
 repeat:{label:'Tekrarla',icon:'bi-repeat',cat:'loop',container:true},
 while:{label:'Hedefe kadar tekrarla',icon:'bi-infinity',cat:'loop',container:true},
 ifelse:{label:'Eğer',palLabel:'Eğer / Değilse',icon:'bi-signpost-split-fill',cat:'cond',container:true},
 fwd:{label:'İleri',icon:'bi-arrow-up-circle-fill',cat:'motion'},
 tr:{label:'Sağa dön',icon:'bi-arrow-clockwise',cat:'turn'},
 tl:{label:'Sola dön',icon:'bi-arrow-counterclockwise',cat:'turn'},
 color:{label:'Kalem rengi',icon:'bi-palette-fill',cat:'pen'},
 penup:{label:'Kalemi kaldır',icon:'bi-pencil',cat:'pen'},
 pendown:{label:'Kalemi indir',icon:'bi-pencil-fill',cat:'pen'},
 uturn:{label:'Geri dön',icon:'bi-arrow-return-left',cat:'turn'},
 lrand:{label:'Rastgele açık yöne dön',icon:'bi-shuffle',cat:'turn'},
 lmark:{label:'İşaret bırak',icon:'bi-geo-alt-fill',cat:'mem'},
 lmin:{label:'En az işaretli yöne dön',icon:'bi-sort-numeric-down',cat:'mem'},
 lmap:{label:'Duvarları ölç, sayıları güncelle',icon:'bi-broadcast',cat:'algo'},
 lflood:{label:'En küçük sayılı yöne dön',icon:'bi-water',cat:'algo'},
 ajoint:{label:'Eklemi döndür',icon:'bi-bounding-box-circles',cat:'arm'},
 ajrel:{label:'Eklemi çevir',palLabel:'Eklemi biraz çevir',icon:'bi-arrow-repeat',cat:'arm'},
 agrip:{label:'Kıskacı',palLabel:'Kıskacı aç / kapat',icon:'bi-hand-index-thumb-fill',cat:'grip'},
 alift:{label:'Kolu kaldır',icon:'bi-arrow-bar-up',cat:'grip'},
 ahome:{label:'Başlangıç pozu',icon:'bi-house-fill',cat:'arm'},
 agoto:{label:'Uca git',icon:'bi-crosshair',cat:'algo'},
 aif:{label:'Eğer',palLabel:'Eğer renk / Değilse',icon:'bi-palette-fill',cat:'cond',container:true},
};
const CONDS={front:'önüm açıksa',left:'solum açıksa',right:'sağım açıksa'},CONDF={front:'önüAçıkMı',left:'solAçıkMı',right:'sağAçıkMı'};
const ANGLES=[30,45,60,72,90,120,144,180];
const COLORS={mor:['Mor','#6366f1'],kirmizi:['Kırmızı','#ef4444'],turuncu:['Turuncu','#f97316'],sari:['Sarı','#eab308'],yesil:['Yeşil','#22c55e'],mavi:['Mavi','#0ea5e9'],pembe:['Pembe','#ec4899'],siyah:['Siyah','#111827']};

/* ================= Levels ================= */
const CC={'Sıralama':'cc-seq','Döngü':'cc-loop','İç içe döngü':'cc-nest','Koşul':'cc-cond','Algoritma':'cc-alg'};
const DIFF=['Kolay','Kolay','Kolay','Orta','Orta','Orta','Zor','Zor','Zor','Çok zor'];
const BASIC=['move','left','right'],LOOP=[...BASIC,'repeat'],ALL=[...LOOP,'while','ifelse'];
const m={t:'move'},l={t:'left'},r={t:'right'},rep=(n,body)=>({t:'repeat',n,body}),wh=body=>({t:'while',body}),ie=(cond,body,e)=>({t:'ifelse',cond,body,else:e});
const LEVELS=[
 {title:'İlk Adımlar',concept:'Sıralama',pts:50,map:['S..G'],dir:0,blocks:['move'],best:3,desc:'Robotu bayrağa götür. “İleri git” bloğunu kullan.',
  hints:['Robot şu an sağa bakıyor. Robot ile bayrak arasında kaç kare var? Say!','“İleri git” bloğunu 3 kez ekle.'],sol:[m,m,m]},
 {title:'Köşeyi Dön',concept:'Sıralama',pts:60,map:['S..#','##.#','##.G'],dir:0,blocks:BASIC,best:7,desc:'Yol kıvrılıyor! Dönüş bloklarıyla yönünü değiştir.',
  hints:['Yol önce aşağı, sonra sağa kıvrılıyor. Dönüş blokları robotu yerinde çevirir, ilerletmez.','2 ileri → sağa dön → 2 ileri → sola dön → 1 ileri.'],sol:[m,m,r,m,m,l,m]},
 {title:'Merdiven',concept:'Sıralama',pts:80,map:['S.###','#..##','##..#','###.G'],dir:0,blocks:BASIC,best:13,desc:'Basamakları tek tek in. Bir desen fark ettin mi?',
  hints:['Her basamak aynı hareketlerle iniliyor. Önce tek bir basamağı çöz.','Önce 1 ileri. Sonra 3 kez şu dörtlü: sağa dön, ileri, sola dön, ileri.'],sol:[m,r,m,l,m,r,m,l,m,r,m,l,m]},
 {title:'Uzun Koridor',concept:'Döngü',pts:80,map:['S.......G'],dir:0,blocks:LOOP,best:2,desc:'Aynı bloğu 8 kez eklemek yerine “Tekrarla” bloğunu dene!',
  hints:['Tekrarla bloğunun içine koyduğun bloklar, yazdığın sayı kadar çalışır.','Tekrarla 8 kez { İleri git }'],sol:[rep(8,[m])]},
 {title:'Döngülü Merdiven',concept:'Döngü',pts:100,map:['S.###','#..##','##..#','###.G'],dir:0,blocks:LOOP,best:6,desc:'3. görevi bu kez döngüyle, en fazla 6 blokla çöz.',
  hints:['Bu, 3. görevdeki yol. Tekrar eden dörtlü hareketi bir döngünün içine koy.','İleri git, sonra Tekrarla 3 kez { sağa dön, ileri git, sola dön, ileri git }'],sol:[m,rep(3,[r,m,l,m])]},
 {title:'Yıldız Avı',concept:'Döngü',pts:100,map:['S.*.*','####.','G*.*.'],dir:0,blocks:LOOP,best:8,desc:'Bütün yıldızları topla, sonra bayrağa ulaş.',
  hints:['Yol üç düz parçadan oluşuyor: 4 kare sağa, 2 kare aşağı, 4 kare sola. Her parça için bir döngü kur.','Tekrarla 4 {ileri}, sağa dön, Tekrarla 2 {ileri}, sağa dön, Tekrarla 4 {ileri}'],sol:[rep(4,[m]),r,rep(2,[m]),r,rep(4,[m])]},
 {title:'İç İçe Döngüler',concept:'İç içe döngü',pts:130,map:['S..####','##.####','##...##','####.##','####..G'],dir:0,blocks:LOOP,best:9,desc:'Bir döngünün içine başka bir döngü koyabilirsin!',
  hints:['İki büyük basamak birbirinin aynısı. Bir basamağı döngüye al; içindeki “2 ileri”ler için de iç döngü kullan.','Tekrarla 2 { Tekrarla 2 {ileri}, sağa dön, Tekrarla 2 {ileri}, sola dön }, ardından Tekrarla 2 {ileri}'],sol:[rep(2,[rep(2,[m]),r,rep(2,[m]),l]),rep(2,[m])]},
 {title:'Sarmal',concept:'Koşul',pts:150,map:['S......','######.','.....#.','.###.#.','.#G..#.','.#####.','.......'],dir:0,blocks:ALL,best:4,desc:'Yol çok uzun! Robotu düşünen bir robota çevir: koşul kullan.',
  hints:['Robot her adımda önüne bakıp karar verebilir: yol açıksa ilerler, değilse döner. Bunu hedefe varana kadar tekrarlat.','Hedefe varana kadar tekrarla { Eğer önüm açıksa: ileri git, değilse: sağa dön }'],sol:[wh([ie('front',[m],[r])])]},
 {title:'Ters Sarmal',concept:'Koşul',pts:160,map:['..*...S','.######','.#..*..','.#.###.','.#..G#.','.#####.','...*...'],dir:2,blocks:ALL,best:4,desc:'Bu kez sarmal ters yönde ve yolda yıldızlar var.',
  hints:['Önceki görevdeki fikir burada da işe yarar. Duvara gelince hangi yöne dönmelisin?','Hedefe varana kadar tekrarla { Eğer önüm açıksa: ileri git, değilse: sola dön }'],sol:[wh([ie('front',[m],[l])])]},
 {title:'Büyük Labirent',concept:'Algoritma',pts:200,map:['S.#....','#.#.##.','#...#..','###.#.#','#...#.#','#.###.#','#....G#'],dir:0,blocks:ALL,best:7,desc:'Final! “Sol el kuralı”: elini hep sol duvarda tut.',
  hints:['Sol el kuralı: Robot önce soluna bakar; sol açıksa sola dönüp ilerler. Değilse düz gitmeyi dener, o da kapalıysa sağa döner.','İki “Eğer” bloğunu iç içe koy: dıştaki “solum açıksa”, değilse kısmındaki “önüm açıksa” olsun. Hepsi “Hedefe kadar tekrarla”nın içinde.'],sol:[wh([ie('left',[l,m],[ie('front',[m],[r])])])]},
];
const RP=(n,body)=>({t:'repeat',n,body}),F=n=>({t:'fwd',n}),TR=a=>({t:'tr',angle:a}),TL=a=>({t:'tl',angle:a});
const DRAW_BLOCKS=['fwd','tr','tl','repeat','color','penup','pendown'];
const DRAWS=[
 {id:'kare',title:'Kare',concept:'Döngü',pts:60,desc:'4 eşit kenar, 4 dik açı. Kenarlar 100 adım olsun.',hints:['Karenin 4 kenarı ve 4 köşesi var. Her köşede kaplumbağa 90° döner.','Tekrarla 4 kez { İleri 100, Sağa dön 90° }'],prog:[RP(4,[F(100),TR(90)])]},
 {id:'ucgen',title:'Eşkenar Üçgen',concept:'Döngü',pts:70,desc:'Kenarlar 120 adım. Dış açıyı bulmalısın!',hints:['Kaplumbağa iç açı kadar değil, dış açı kadar döner. Dış açıların toplamı her zaman 360°.','360 ÷ 3 = 120°. Tekrarla 3 { İleri 120, Sağa dön 120° }'],prog:[RP(3,[F(120),TR(120)])]},
 {id:'altigen',title:'Altıgen',concept:'Döngü',pts:80,desc:'Bal peteği gibi! 6 kenar, her biri 80 adım.',hints:['Kaç kenar varsa o kadar tekrar. Dönüş açısı = 360 ÷ kenar sayısı.','Tekrarla 6 { İleri 80, Sağa dön 60° }'],prog:[RP(6,[F(80),TR(60)])]},
 {id:'merdiven',title:'Merdiven',concept:'Döngü',pts:90,desc:'4 basamaklı merdiven: 40 adım yukarı, 40 adım sağa.',hints:['Bir basamak: yukarı çık, sağa yürü, sonra yüzünü yeniden yukarı çevir.','Tekrarla 4 { İleri 40, Sağa dön 90°, İleri 40, Sola dön 90° }'],prog:[RP(4,[F(40),TR(90),F(40),TL(90)])]},
 {id:'yildiz',title:'Yıldız',concept:'Algoritma',pts:110,desc:'5 köşeli yıldız. Kenarlar 150 adım.',hints:['Yıldızı çizerken kaplumbağa toplam 2 tam tur (720°) döner.','720 ÷ 5 = 144°. Tekrarla 5 { İleri 150, Sağa dön 144° }'],prog:[RP(5,[F(150),TR(144)])]},
 {id:'cicek',title:'Kare Çiçek',concept:'İç içe döngü',pts:150,desc:'12 kareyi 30° döndürerek çiçek yap. Kenarlar 60 adım.',hints:['Önce tek kare çizen döngüyü yaz. Sonra onu bir dış döngüye koy ve her kareden sonra biraz dön.','Tekrarla 12 { Tekrarla 4 { İleri 60, Sağa dön 90° }, Sağa dön 30° }'],prog:[RP(12,[RP(4,[F(60),TR(90)]),TR(30)])]},
 {id:'serbest',title:'Serbest Çizim',concept:'Algoritma',pts:0,desc:'Hayal gücünü kullan! Renkleri ve kalemi dene.',hints:['“Kalemi kaldır” ile çizmeden yer değiştirebilir, sonra “Kalemi indir” ile yeniden çizebilirsin.','Bir şekli döngüyle çizip her turda rengi değiştirmeyi dene!'],prog:null},
];
DRAWS.forEach(d=>{d.best=d.prog?countBlocks(d.prog):0;});
/* ================= Robotik Atölyesi: veri ================= */
Object.assign(BLOCKS,{
 forever:{label:'Sürekli tekrarla',icon:'bi-arrow-repeat',cat:'loop',container:true},
 rif:{label:'Eğer',palLabel:'Eğer (giriş)',icon:'bi-signpost-split-fill',cat:'cond',container:true},
 dwrite:{label:'Pini ayarla',icon:'bi-lightning-charge-fill',cat:'io'},
 awrite:{label:'Güç ayarla',palLabel:'Güç ayarla (PWM)',icon:'bi-sliders',cat:'io'},
 tone:{label:'Ses çal',icon:'bi-music-note-beamed',cat:'io'},
 wait:{label:'Bekle',icon:'bi-stopwatch',cat:'time'},
 serial:{label:'Seri ekrana yaz',icon:'bi-terminal',cat:'ser'},
});
const PINS_D=['D13','D12','D11','D10','D9','D8','D7','D6','D5','D4','D3','D2'],PINS_A=['A0','A1','A2','A3','A4','A5'],PWM=['D3','D5','D6','D9','D10','D11'];
const PARTS={
 led:{name:'LED',icon:'bi-lightbulb-fill',kind:'out',pins:'dig',wire:'#ef4444'},
 fan:{name:'Fan',icon:'bi-fan',kind:'out',pins:'dig',wire:'#f97316'},
 buzzer:{name:'Buzzer',icon:'bi-volume-up-fill',kind:'out',pins:'dig',wire:'#ec4899'},
 switch:{name:'Anahtar',icon:'bi-toggle-on',kind:'in',pins:'dig',wire:'#22c55e'},
 button:{name:'Buton',icon:'bi-record-circle-fill',kind:'in',pins:'dig',wire:'#eab308'},
 light:{name:'Işık sensörü',icon:'bi-brightness-high-fill',kind:'in',pins:'ana',min:0,max:1023,def:700,unit:'',wire:'#06b6d4'},
 temp:{name:'Sıcaklık sensörü',icon:'bi-thermometer-half',kind:'in',pins:'ana',min:-10,max:50,def:22,unit:'°C',wire:'#0ea5e9'},
 dist:{name:'Mesafe sensörü',icon:'bi-broadcast',kind:'in',pins:'ana',min:2,max:300,def:100,unit:' cm',wire:'#8b5cf6'},
};
const LEDC={kirmizi:['Kırmızı','#ef4444'],sari:['Sarı','#facc15'],yesil:['Yeşil','#22c55e'],mavi:['Mavi','#3b82f6'],beyaz:['Beyaz','#f8fafc'],mor:['Mor','#a855f7']};
const NOTES=[[262,'Do'],[294,'Re'],[330,'Mi'],[349,'Fa'],[392,'Sol'],[440,'La'],[494,'Si'],[523,'İnce Do']];
const OPS=[['=1','açık / YÜKSEK ise'],['=0','kapalı / DÜŞÜK ise'],['>','büyükse'],['<','küçükse']];
Object.assign(CC,{'Çıkış':'cc-seq','Zamanlama':'cc-loop','Giriş':'cc-cond','Sensör':'cc-nest','Serbest':'cc-alg'});
const RB=['forever','repeat','rif','dwrite','awrite','tone','wait','serial'];
const rp=(pin,op,val,body,e)=>({t:'rif',pin,op,val,body,else:e}),dw=(pin,v)=>({t:'dwrite',pin,v}),aw=(pin,n)=>({t:'awrite',pin,n}),wt=n=>({t:'wait',n}),fv=body=>({t:'forever',body});
const ROBO=[
 {id:'led',title:'İlk LED',concept:'Çıkış',pts:60,parts:['led'],blocks:['dwrite','wait'],desc:'Kırmızı bir LED’i karta bağla ve programla yak.',
  rules:[{k:'wire',type:'led',txt:'Bir LED’i karta bağla'},{k:'on',type:'led',txt:'Programla LED’i yak'}],
  hints:['Panelde “Devre” sekmesinden LED ekle ve pinini D13 seç. Sonra “Kod” sekmesine geç.','“Pini ayarla” bloğunu ekle: D13 → AÇ (YÜKSEK).'],
  sol:{parts:[{type:'led',color:'kirmizi',pin:'D13'}],prog:[dw('D13',1)]}},
 {id:'blink',title:'Yanıp Sönen LED',concept:'Zamanlama',pts:70,parts:['led'],blocks:['forever','repeat','dwrite','wait'],desc:'Arduino’nun ünlü “Blink” örneği: LED 1 saniye yansın, 1 saniye sönsün.',
  rules:[{k:'wire',type:'led',txt:'Bir LED’i karta bağla'},{k:'blink',type:'led',n:4,txt:'LED en az 2 kez yanıp sönsün'}],
  hints:['Arduino’da program “loop” içinde hep tekrarlanır. Burada “Sürekli tekrarla” bloğunu kullan; yakmak ve söndürmek arasında “Bekle”.','Sürekli tekrarla { D13 AÇ, Bekle 1000, D13 KAPAT, Bekle 1000 }'],
  sol:{parts:[{type:'led',color:'kirmizi',pin:'D13'}],prog:[fv([dw('D13',1),wt(1000),dw('D13',0),wt(1000)])]}},
 {id:'trafik',title:'Trafik Lambası',concept:'Zamanlama',pts:90,parts:['led'],blocks:['forever','repeat','dwrite','wait'],desc:'Kırmızı, sarı ve yeşil LED’lerle sırayla yanan bir trafik lambası yap.',
  rules:[{k:'wire',type:'led',n:3,txt:'3 LED bağla: kırmızı, sarı, yeşil'},{k:'color',color:'kirmizi',txt:'Kırmızı LED yansın'},{k:'color',color:'sari',txt:'Sarı LED yansın'},{k:'color',color:'yesil',txt:'Yeşil LED yansın'}],
  hints:['LED eklemeden önce panelde LED rengini seç. Her LED’i farklı pine bağla (ör. D13, D12, D11).','Sürekli tekrarla { kırmızı AÇ, bekle 2000, kırmızı KAPAT, sarı AÇ, bekle 1000, sarı KAPAT, yeşil AÇ, bekle 2000, yeşil KAPAT }'],
  sol:{parts:[{type:'led',color:'kirmizi',pin:'D13'},{type:'led',color:'sari',pin:'D12'},{type:'led',color:'yesil',pin:'D11'}],prog:[fv([dw('D13',1),wt(2000),dw('D13',0),dw('D12',1),wt(1000),dw('D12',0),dw('D11',1),wt(2000),dw('D11',0)])]}},
 {id:'anahtar',title:'Anahtarlı Lamba',concept:'Giriş',pts:90,parts:['led','switch'],blocks:['forever','rif','dwrite','wait'],desc:'Anahtar açılınca LED yansın, kapanınca sönsün.',
  rules:[{k:'wire',type:'led',txt:'Bir LED bağla'},{k:'wire',type:'switch',txt:'Bir anahtar bağla'},{k:'followOn',inp:'switch',out:'led',cond:v=>v==1,txt:'Anahtar AÇIK iken LED yansın'},{k:'followOff',inp:'switch',out:'led',cond:v=>v==1,txt:'Anahtar KAPALI iken LED sönsün'}],
  hints:['Anahtar bir GİRİŞ’tir. “Eğer (giriş)” bloğuyla anahtarın pinini oku. Program çalışırken alttaki “Ortam” kutusundan anahtarı aç ve kapat.','Sürekli tekrarla { Eğer D2 açık ise: D13 AÇ, değilse: D13 KAPAT }'],
  sol:{parts:[{type:'led',color:'sari',pin:'D13'},{type:'switch',pin:'D2'}],prog:[fv([rp('D2','=1',0,[dw('D13',1)],[dw('D13',0)])])]}},
 {id:'fan',title:'Butonlu Fan',concept:'Giriş',pts:100,parts:['fan','button'],blocks:['forever','rif','dwrite','awrite','wait'],desc:'Butona basılı tutunca fan dönsün, bırakınca dursun.',
  rules:[{k:'wire',type:'fan',txt:'Bir fan bağla'},{k:'wire',type:'button',txt:'Bir buton bağla'},{k:'followOn',inp:'button',out:'fan',cond:v=>v==1,txt:'Butona basılıyken fan dönsün'},{k:'followOff',inp:'button',out:'fan',cond:v=>v==1,txt:'Buton bırakılınca fan dursun'}],
  hints:['Fanı ~ işaretli PWM pinlerinden birine (D3, D5, D6, D9, D10, D11) bağlarsan “Güç ayarla” ile hızını da değiştirebilirsin.','Sürekli tekrarla { Eğer D3 açık ise: Güç ayarla D9 = 255, değilse: Güç ayarla D9 = 0 }'],
  sol:{parts:[{type:'fan',pin:'D9'},{type:'button',pin:'D3'}],prog:[fv([rp('D3','=1',0,[aw('D9',255)],[aw('D9',0)])])]}},
 {id:'gece',title:'Gece Lambası',concept:'Sensör',pts:120,parts:['led','light'],blocks:['forever','rif','dwrite','serial','wait'],desc:'Ortam kararınca (ışık 300’ün altına düşünce) LED kendiliğinden yansın.',
  rules:[{k:'wire',type:'led',txt:'Bir LED bağla'},{k:'wire',type:'light',txt:'Işık sensörünü analog pine bağla'},{k:'followOn',inp:'light',out:'led',cond:v=>v<300,txt:'Karanlıkta (ışık < 300) LED yansın'},{k:'followOff',inp:'light',out:'led',cond:v=>v<300,txt:'Aydınlıkta LED sönsün'}],
  hints:['Işık sensörü A0–A5 pinlerine bağlanır ve 0–1023 arası değer verir; karanlıkta değer küçülür. Ortam kutusundaki kaydırıcıyla ışığı değiştir.','Sürekli tekrarla { Eğer A0 küçükse 300: D13 AÇ, değilse: D13 KAPAT }'],
  sol:{parts:[{type:'led',color:'beyaz',pin:'D13'},{type:'light',pin:'A0'}],prog:[fv([rp('A0','<',300,[dw('D13',1)],[dw('D13',0)])])]}},
 {id:'vantilator',title:'Akıllı Vantilatör',concept:'Sensör',pts:130,parts:['fan','temp','led'],blocks:['forever','rif','dwrite','awrite','serial','wait'],desc:'Sıcaklık 28°C’yi geçince fan kendiliğinden çalışsın.',
  rules:[{k:'wire',type:'fan',txt:'Bir fan bağla'},{k:'wire',type:'temp',txt:'Sıcaklık sensörünü analog pine bağla'},{k:'followOn',inp:'temp',out:'fan',cond:v=>v>28,txt:'Sıcaklık 28°C’yi geçince fan çalışsın'},{k:'followOff',inp:'temp',out:'fan',cond:v=>v>28,txt:'Serinleyince fan dursun'}],
  hints:['Sıcaklık sensörü °C olarak okur. Ortam kutusundan sıcaklığı artırıp azaltarak dene. “Seri ekrana yaz” ile değeri izleyebilirsin.','Sürekli tekrarla { Eğer A1 büyükse 28: Güç ayarla D9 = 255, değilse: Güç ayarla D9 = 0 }'],
  sol:{parts:[{type:'fan',pin:'D9'},{type:'temp',pin:'A1'}],prog:[fv([rp('A1','>',28,[aw('D9',255)],[aw('D9',0)])])]}},
 {id:'park',title:'Park Sensörü',concept:'Sensör',pts:150,parts:['buzzer','dist','led'],blocks:['forever','rif','dwrite','tone','wait','serial'],desc:'Engel 20 cm’den yakına gelince buzzer ötsün, uzaklaşınca sussun.',
  rules:[{k:'wire',type:'buzzer',txt:'Bir buzzer bağla'},{k:'wire',type:'dist',txt:'Mesafe sensörünü analog pine bağla'},{k:'followOn',inp:'dist',out:'buzzer',cond:v=>v<20,txt:'Engel 20 cm’den yakınsa buzzer ötsün'},{k:'followOff',inp:'dist',out:'buzzer',cond:v=>v<20,txt:'Engel uzaktayken buzzer sussun'}],
  hints:['Mesafe sensörü cm cinsinden ölçer. Mesafe 20’den küçükse buzzer’a “Ses çal” bloğuyla nota çaldır.','Sürekli tekrarla { Eğer A2 küçükse 20: Ses çal D8 İnce Do 200 ms, Bekle 300; değilse: D8 KAPAT }'],
  sol:{parts:[{type:'buzzer',pin:'D8'},{type:'dist',pin:'A2'}],prog:[fv([rp('A2','<',20,[{t:'tone',pin:'D8',note:523,n:200},wt(300)],[dw('D8',0)])])]}},
 {id:'serbest',title:'Serbest Devre',concept:'Serbest',pts:0,parts:null,blocks:RB,desc:'Tüm parçalar ve bloklar açık. Kendi robotik projeni tasarla!',
  rules:[],hints:['“Devre” sekmesinden istediğin parçaları ekle; kablo için parçanın ucundaki noktayı karttaki pine sürükleyebilirsin.','“Seri ekrana yaz” bloğuyla sensör değerlerini izle, birden çok sensörü birlikte kullan.'],sol:null},
];
ROBO.forEach(r=>{r.best=r.sol?countBlocks(r.sol.prog):0;});
/* ================= Araç Kitleri: veri ================= */
Object.assign(BLOCKS,{
 cmotor:{label:'Motorlar',icon:'bi-gear-wide-connected',cat:'io'},
 pthr:{label:'Motor gücü',icon:'bi-speedometer',cat:'io'},
 pelev:{label:'Yükseklik dümeni',icon:'bi-arrow-down-up',cat:'motion'},
 prud:{label:'Yön dümeni',icon:'bi-arrow-left-right',cat:'turn'},
 dtake:{label:'Kalk',icon:'bi-arrow-up-circle-fill',cat:'motion'},
 dland:{label:'İn',icon:'bi-arrow-down-circle-fill',cat:'motion'},
 dup:{label:'Yüksel',icon:'bi-arrow-bar-up',cat:'motion'},
 ddown:{label:'Alçal',icon:'bi-arrow-bar-down',cat:'motion'},
 dfwd:{label:'İleri uç',icon:'bi-arrow-up',cat:'motion'},
 dturn:{label:'Dön',icon:'bi-arrow-clockwise',cat:'turn'},
 dgo:{label:'Noktaya git',icon:'bi-geo-alt-fill',cat:'motion'},
 dphoto:{label:'Fotoğraf çek',icon:'bi-camera-fill',cat:'ser'},
 clight:{label:'Farlar',icon:'bi-lightbulb-fill',cat:'io'},
 cwiper:{label:'Silecekler',icon:'bi-cloud-rain-heavy-fill',cat:'io'},
 dwater:{label:'Su bırak',icon:'bi-droplet-fill',cat:'ser'},
 dreport:{label:'Konum bildir',icon:'bi-broadcast-pin',cat:'ser'},
 vif:{label:'Eğer',palLabel:'Eğer (sensör)',icon:'bi-signpost-split-fill',cat:'cond',container:true},
});
const MOTS=[['ileri','İleri'],['geri','Geri'],['sol','Sola dön'],['sag','Sağa dön'],['dur','Dur']];
const ELEV=[['1','Yukarı (tırman)'],['0','Düz'],['-1','Aşağı (alçal)']],RUD=[['-1','Sola'],['0','Düz'],['1','Sağa']];
const DANG=[['90','Sağa 90°'],['-90','Sola 90°'],['45','Sağa 45°'],['-45','Sola 45°'],['180','Geri dön 180°']];
const DPTS=[['A','A noktası'],['B','B noktası'],['C','C noktası'],['U','Üs (eve dön)']];
const VOPS=[['<','küçükse'],['>','büyükse'],['=1','algılıyorsa (1)'],['=0','algılamıyorsa (0)']];
const VSENS={car:[['mesafe','Mesafe sensörü (cm)'],['solCizgi','Sol çizgi sensörü'],['sagCizgi','Sağ çizgi sensörü'],['isik','Işık sensörü (0–1000)'],['nem','Yağmur sensörü (% nem)']],
 plane:[['irtifa','İrtifa (m)'],['hiz','Hız (m/s)']],
 drone:[['yukseklik','Yükseklik (m)'],['engel','Öndeki engel (m)'],['hedefAlan','Hedef alanın üstünde'],['batarya','Batarya (%)'],['sicaklik','Sıcaklık (°C)']],
 siha:[['yukseklik','Yükseklik (m)'],['batarya','Batarya (%)'],['hedef','Kamera hedefi görüyor'],['us','Üsse uzaklık (m)'],['termal','Termal kamera: insan']]};
const KITS={car:['Basit Kit','Araba','bi-car-front-fill','#16a34a'],plane:['Orta Kit','Model Uçak','bi-airplane-fill','#0284c7'],drone:['Uzman Kit','Drone','bi-fan','#7c3aed'],siha:['Uzman+ Kit','SİHA / İHA','bi-airplane-engines-fill','#b91c1c']};
Object.assign(CC,{'Hareket':'cc-seq','Kontrol':'cc-loop','Otonom':'cc-alg','Görev':'cc-nest'});
const xlt=on=>({t:'clight',on}),xwp=on=>({t:'cwiper',on}),xcm=mot=>({t:'cmotor',mot}),xwt=n=>({t:'wait',n}),xvf=(sens,op,val,body,e)=>({t:'vif',sens,op,val,body,else:e}),xthr=n=>({t:'pthr',n}),xel=v=>({t:'pelev',elev:v}),xD=t=>({t}),xup=n=>({t:'dup',n}),xfw=n=>({t:'dfwd',n}),xtn=a=>({t:'dturn',ang:a}),xgo=pt=>({t:'dgo',pt});
const CARB=['cmotor','wait','repeat','forever','vif'],PLB=['pthr','pelev','prud','wait','forever','vif'],DRB=['dtake','dland','dup','ddown','dfwd','dturn','wait','repeat','forever','vif'],SHB=['dtake','dland','dgo','dphoto','dup','ddown','wait','repeat','forever','vif'];
const DRW={w:20,h:20,pads:{start:[10,17],target:null}};
const FTREES=(()=>{const t=[];let r=7;const rnd=()=>(r=(r*9301+49297)%233280)/233280;for(let i=0;i<120&&t.length<46;i++){const x=.8+rnd()*18.4,y=.8+rnd()*18.4;if(Math.abs(x-10)<2.3&&y>5)continue;if(Math.hypot(x-10,y-8)<2.6)continue;if(t.some(q=>Math.hypot(q[0]-x,q[1]-y)<1.4))continue;t.push([x,y,.45+rnd()*.35]);}return t;})();
const SHW={w:500,h:500,pts:{U:[90,410],A:[100,150],B:[350,150],C:[400,380]}};
const ARAC=[
 {id:'surus',veh:'car',title:'İlk Sürüş',concept:'Hareket',pts:70,blocks:['cmotor','wait'],desc:'Arabaya Basit Kit’i takın: iki tekerlek motoru ve sensörler. Arabayı ileri sür ve yeşil PARK alanında durdur.',
  world:{w:600,h:300,road:[[40,150,560,150]],zone:{x:330,y:150,w:120,h:90}},start:{x:80,y:150,h:0},
  ck:V=>[['Arabayı yola çıkar',V.dist>30],['PARK alanında dur',inZone()&&V.motor==='dur']],
  hints:['Araba saniyede 60 cm gider. PARK alanının ortası 250 cm ileride.','Motorlar: İleri → Bekle 4000 ms → Motorlar: Dur'],sol:[xcm('ileri'),xwt(4000),xcm('dur')]},
 {id:'viraj',veh:'car',title:'Virajı Dön',concept:'Hareket',pts:80,blocks:['cmotor','wait','repeat'],desc:'Yol sağa kıvrılıyor. Tekerlekleri ters yönde döndürerek arabayı yerinde çevir ve PARK alanına git.',
  world:{w:560,h:420,road:[[60,100,380,100],[380,100,380,390]],zone:{x:380,y:310,w:110,h:100}},start:{x:80,y:100,h:0},
  ck:V=>[['Viraja kadar git',V.maxX>=340],['Sağa dönüp PARK alanında dur',inZone()&&V.motor==='dur']],
  hints:['Araba 5 saniyede viraja varır. “Sağa dön” motoru saniyede 90° döndürür.','İleri, bekle 5000 → Sağa dön, bekle 1000 → İleri, bekle 3500 → Dur'],sol:[xcm('ileri'),xwt(5000),xcm('sag'),xwt(1000),xcm('ileri'),xwt(3500),xcm('dur')]},
 {id:'engelkac',veh:'car',title:'Engelden Kaçan Araba',concept:'Otonom',pts:120,blocks:CARB,desc:'Mesafe sensörüyle önündeki engeli algılayan, çarpmadan dolaşan otonom bir araba programla.',
  world:{w:600,h:400,obst:[{x:190,y:90,w:70,h:70},{x:380,y:250,w:80,h:60},{x:420,y:70,w:50,h:50},{x:140,y:280,w:60,h:60}]},start:{x:70,y:200,h:0},
  ck:V=>[['En az 10 saniye çarpmadan sür',V.moveT>=10],['En az 4 metre yol al',V.dist>=400]],
  hints:['Sensör önündeki engele uzaklığı cm olarak ölçer. Engel yakınsa (ör. 40 cm’den az) dön, değilse ileri git. Bunu sürekli tekrarla.','Sürekli tekrarla { Eğer Mesafe küçükse 40: Sağa dön, Bekle 400; değilse: İleri }'],
  sol:[fv([xvf('mesafe','<',40,[xcm('sag'),xwt(400)],[xcm('ileri')])])]},
 {id:'cizgi',veh:'car',title:'Çizgi İzleyen Araba',concept:'Otonom',pts:150,blocks:CARB,desc:'Arabanın altındaki iki çizgi sensörüyle siyah çizgiyi takip et ve pistte bir tam tur at.',
  world:{w:600,h:400,line:{cx:300,cy:200,rx:220,ry:130,w:7}},start:{x:300,y:70,h:0},
  ck:V=>[['Çizgiyi takip ederek bir tam tur at',V.lap.n>=4]],
  hints:['Çizgi iki sensörün arasında kalmalı. Sol sensör çizgiyi görürse sola, sağ sensör görürse sağa dön; ikisi de görmezse ileri git.','Sürekli tekrarla { Eğer Sol çizgi algılıyorsa: Sola dön; değilse: { Eğer Sağ çizgi algılıyorsa: Sağa dön; değilse: İleri } }'],
  sol:[fv([xvf('solCizgi','=1',0,[xcm('sol')],[xvf('sagCizgi','=1',0,[xcm('sag')],[xcm('ileri')])])])]},
 {id:'cizgiciz',veh:'car',title:'Kendi Çizgini Çiz',concept:'Otonom',pts:150,blocks:CARB,desc:'Üstteki “Çiz” düğmesine bas ve sahneye kendi siyah çizgini çiz. Çizgi sensörlü araba senin çizdiğin yolu takip etsin!',
  world:{w:700,h:450,draw:true},start:{x:80,y:225,h:0},
  ck:V=>[['Siyah çizgini çiz (en az 300 cm)',lineLen()>=300],['Çizgini sonuna kadar takip et',!!(V&&V.lineDone)]],
  hints:['Önce “Çiz” ile en az 3 m’lik, yumuşak kıvrımlı bir çizgi çiz. Program “Çizgi İzleyen Araba” ile aynı: sol sensör çizgiyi görürse sola, sağ sensör görürse sağa dön, ikisi de görmezse ileri git.','Sürekli tekrarla { Eğer Sol çizgi algılıyorsa: Sola dön; değilse: { Eğer Sağ çizgi algılıyorsa: Sağa dön; değilse: İleri } }'],
  sol:[fv([xvf('solCizgi','=1',0,[xcm('sol')],[xvf('sagCizgi','=1',0,[xcm('sag')],[xcm('ileri')])])])]},
 {id:'farlar',veh:'car',title:'Akıllı Farlar',concept:'Sensör',pts:120,blocks:['cmotor','clight','wait','forever','vif'],desc:'Yolda karanlık bir tünel var. Işık sensörüyle karanlığı algıla: tünelde farlar kendiliğinden yansın, tünelden çıkınca sönsün. Sonra bitiş çizgisine var.',
  world:{w:900,h:300,road:[[40,150,860,150]],tunnel:{x0:300,x1:600},finish:780},start:{x:80,y:150,h:0},
  ck:V=>[['Tünelde farlar açık olsun',!!V&&V.tIn>1&&V.tInOn/V.tIn>=.9],['Tünelden çıkınca farları kapat',!!V&&V.tOut>1&&V.tOutOff/V.tOut>=.9],['Bitiş çizgisine var',!!V&&V.x>=780]],
  hints:['Arabayı ileri sür. Sonra sürekli ışık sensörüne bak: değer 300’den küçükse karanlıktasın, farları aç; değilse kapat.','Motorlar: İleri → Sürekli tekrarla { Eğer Işık küçükse 300: Farlar Aç; değilse: Farlar Kapat }'],
  sol:[xcm('ileri'),fv([xvf('isik','<',300,[xlt(1)],[xlt(0)])])]},
 {id:'silecek',veh:'car',title:'Yağmur Sensörü ve Silecekler',concept:'Sensör',pts:130,blocks:['cmotor','cwiper','wait','forever','vif'],desc:'Yolda iki yağmurlu bölge var. Yağmur sensörü ıslandığında silecekler çalışsın, kuru yolda dursun. Bitiş çizgisine kadar sür.',
  world:{w:900,h:300,road:[[40,150,860,150]],rain:[{x0:250,x1:450},{x0:600,x1:750}],finish:800},start:{x:80,y:150,h:0},
  ck:V=>[['Yağmurda silecekleri çalıştır',!!V&&V.tR>1&&V.tRon/V.tR>=.9],['Kuru yolda silecekleri durdur',!!V&&V.tD>1&&V.tDoff/V.tD>=.9],['Bitiş çizgisine var',!!V&&V.x>=800]],
  hints:['Yağmur sensörü nemi % olarak ölçer: yağmurda yaklaşık %85, kuru yolda %8. Nem 50’den büyükse silecekleri çalıştır, değilse durdur.','Motorlar: İleri → Sürekli tekrarla { Eğer Nem büyükse 50: Silecekler Çalıştır; değilse: Silecekler Durdur }'],
  sol:[xcm('ileri'),fv([xvf('nem','>',50,[xwp(1)],[xwp(0)])])]},
 {id:'kalkis',veh:'plane',title:'Uçak Kalkışı',concept:'Kontrol',pts:110,blocks:['pthr','pelev','prud','wait'],desc:'Model uçağa Orta Kit’i tak: motor ve dümen servoları. Pistte hızlan, kalkış hızına (22 m/s) ulaşınca burnu kaldır ve 30 m’ye tırman.',
  world:{runway:{x0:-20,x1:320,y:0,w:34},view:420},start:{x:10,y:0,h:0},follow:1,
  ck:V=>[['Pistte hızlan (≥ 22 m/s)',V.maxV>=22],['30 metre irtifaya tırman',V.maxZ>=30]],
  hints:['Uçak saniyede 4 m/s hızlanır, %100 güçte en çok 40 m/s’ye çıkar. 22 m/s’nin altında kalkamaz.','Motor gücü 100 → Bekle 6000 → Yükseklik dümeni Yukarı → Bekle 7000'],sol:[xthr(100),xwt(6000),xel(1),xwt(7000)]},
 {id:'inis',veh:'plane',title:'Güvenli İniş',concept:'Kontrol',pts:130,blocks:['pthr','pelev','prud','wait'],desc:'Uçak 40 m irtifada piste yaklaşıyor. Hızını düşür, doğru zamanda alçal, piste yumuşak in ve pistte dur.',
  world:{runway:{x0:-250,x1:350,y:0,w:34},view:420},start:{x:-700,y:0,h:0,z:40,v:30,thr:75},follow:1,
  ck:V=>[['Piste yumuşak in',V.landed==='rw'],['Pistte tamamen dur',V.landed==='rw'&&V.v<1&&onRunway(V.x,V.y)]],
  hints:['Güç 50 olursa hız 20 m/s’ye düşer. Aşağı dümenle saniyede 3 m alçalırsın: 40 m’den inmek yaklaşık 13 saniye sürer. Piste erken değme!','Güç 50 → Bekle 12000 → Aşağı → Bekle 14000 → Güç 0 → Bekle 6000'],sol:[xthr(50),xwt(12000),xel(-1),xwt(14000),xthr(0),xwt(6000)]},
 {id:'otopilot',veh:'plane',title:'Otomatik Pilot',concept:'Otonom',pts:150,blocks:PLB,desc:'İrtifa sensörünü kullanan bir otomatik pilot yaz: uçak kalksın ve 40–60 m arasında kalsın.',
  world:{runway:{x0:-20,x1:320,y:0,w:34},view:460},start:{x:10,y:0,h:0},follow:1,
  ck:V=>[['Kalkış yap',V.maxZ>=10],['İrtifayı 40–60 m arasında 15 saniye tut',V.band>=15]],
  hints:['Sürekli tekrarlayan bir döngüde irtifayı oku: 50 m’nin altındaysa tırman, üstündeyse alçal.','Motor gücü 100 → Sürekli tekrarla { Eğer İrtifa küçükse 50: Yukarı; değilse: Aşağı }'],sol:[xthr(100),fv([xvf('irtifa','<',50,[xel(1)],[xel(-1)])])]},
 {id:'dronekalk',veh:'drone',title:'Drone Kalkış ve İniş',concept:'Hareket',pts:110,blocks:['dtake','dland','dup','ddown','wait'],desc:'Drone’a Uzman Kit’i tak: 4 motor, yükseklik ve engel sensörü. Kalk, 5 m’ye yüksel, havada bekle ve aynı yere in.',
  world:{...DRW,pads:{start:[10,17]}},start:{x:10,y:17,h:-90},
  ck:V=>[['5 metreye yüksel',V.maxZ>=5],['Kalkış alanına güvenli in',landedAt(DRW.pads.start,1)&&V.maxZ>=5]],
  hints:['“Kalk” drone’u 1 m’ye çıkarır. Sonra “Yüksel” ile 4 m daha çık.','Kalk → Yüksel 4 → Bekle 2000 → İn'],sol:[xD('dtake'),xup(4),xwt(2000),xD('dland')]},
 {id:'halka',veh:'drone',title:'Halka Parkuru',concept:'Kontrol',pts:130,blocks:DRB,desc:'3 m yükseklikteki 4 halkanın içinden geçerek kare çiz ve başladığın yere in.',
  world:{...DRW,pads:{start:[10,17]},rings:[{x:10,y:15,z:3,d:'y'},{x:12,y:13,z:3,d:'x'},{x:14,y:15,z:3,d:'y'},{x:12,y:17,z:3,d:'x'}]},start:{x:10,y:17,h:-90},
  ck:V=>[['4 halkanın hepsinden geç',V.rings.size>=4],['Başlangıç alanına in',landedAt(DRW.pads.start,1)&&V.rings.size>=4]],
  hints:['Halkalar 3 m yükseklikte: kalktıktan sonra 2 m daha yüksel. Kare çizmek için 4 kez “ileri 4 m + sağa 90°” yeter.','Kalk → Yüksel 2 → Tekrarla 4 { İleri uç 4, Dön sağa 90° } → İn'],sol:[xD('dtake'),xup(2),rep(4,[xfw(4),xtn(90)]),xD('dland')]},
 {id:'droneengel',veh:'drone',title:'Engel Sensörlü Drone',concept:'Otonom',pts:150,blocks:DRB,desc:'Önünde 4,5 m yüksekliğinde bir duvar var. Engel sensörüyle duvarı algıla, üstünden geç ve yeşil hedef alana in.',
  world:{...DRW,pads:{start:[10,17],target:[10,4]},wall:{x:0,y:8.5,w:20,h:.6,z:4.5}},start:{x:10,y:17,h:-90},
  ck:V=>[['Duvarın üstünden geç',V.y<8.5],['Yeşil hedef alana in',landedAt([10,4],1.2)]],
  hints:['Her adımda iki sensöre bak: hedef alanın üstündeysen in; önünde 1,5 m’den yakın engel varsa yüksel; yoksa 1 m ileri uç.','Kalk → Sürekli tekrarla { Eğer Hedef alan algılıyorsa: İn; değilse: { Eğer Engel küçükse 1.5: Yüksel 1; değilse: İleri uç 1 } }'],
  sol:[xD('dtake'),fv([xvf('hedefAlan','=1',0,[xD('dland')],[xvf('engel','<',1.5,[xup(1)],[xfw(1)])])])]},
 {id:'yangin',veh:'drone',title:'Orman Yangını',concept:'Görev',pts:160,blocks:[...DRB,'dwater'],desc:'Ormanda yangın çıktı! Drone’a sıcaklık sensörü ve su pompası tak. Sıcaklığı ölçerek yangının tam üstünü bul, su bırak ve güvenli in.',
  world:{...DRW,pads:{start:[10,17]},fire:[10,8],trees:FTREES},start:{x:10,y:17,h:-90},
  ck:V=>[['Yangının üstüne su bırak',!!V&&V.fireOut],['Sonra güvenli in',!!V&&V.fireOut&&V.ground&&!!V.landed]],
  hints:['Kalktıktan sonra her adımda sıcaklığa bak: 80°C’yi geçince tam yangının üstündesin, su bırak ve in. Değilse 1 m ileri uç.','Kalk → Sürekli tekrarla { Eğer Sıcaklık büyükse 80: Su bırak, İn; değilse: İleri uç 1 }'],
  sol:[xD('dtake'),fv([xvf('sicaklik','>',80,[xD('dwater'),xD('dland')],[xfw(1)])])]},
 {id:'kesif',veh:'siha',title:'Keşif Görevi',concept:'Görev',pts:160,blocks:SHB,desc:'SİHA’ya Uzman+ Kit’i tak: GPS, kamera ve batarya sensörü. A, B ve C noktalarına uç, B’deki hedefin fotoğrafını çek ve üsse dönüp in.',
  world:{...SHW,target:[350,150]},start:{x:90,y:410,h:-90},
  ck:V=>[['A, B ve C noktalarına uğra',!!(V.vis.A&&V.vis.B&&V.vis.C)],['Hedefin fotoğrafını çek',V.photo],['Üsse dön ve in',landedAt(SHW.pts.U,25)&&!!V.vis.C]],
  hints:['“Noktaya git” bloğu GPS ile seçtiğin noktaya uçar. Fotoğrafı hedefin üstündeyken çek.','Kalk → Git A → Git B → Fotoğraf çek → Git C → Git Üs → İn'],sol:[xD('dtake'),xgo('A'),xgo('B'),xD('dphoto'),xgo('C'),xgo('U'),xD('dland')]},
 {id:'devriye',veh:'siha',title:'Devriye ve Batarya',concept:'Otonom',pts:180,blocks:SHB,desc:'A ile B arasında devriye uç. Her metre bataryayı azaltır: batarya %30’un altına düşünce üsse dön ve in. Batarya biterse SİHA düşer!',
  world:{...SHW},start:{x:90,y:410,h:-90},
  ck:V=>[['En az 3 kez A–B devriyesi yap',Math.min(V.vis.A,V.vis.B)>=3],['Batarya bitmeden üsse in',landedAt(SHW.pts.U,25)&&V.bat>2&&V.vis.B>=1]],
  hints:['Döngünün başında bataryayı kontrol et: %30’dan azsa üsse dön ve in, değilse A’ya sonra B’ye uç.','Kalk → Sürekli tekrarla { Eğer Batarya küçükse 30: Git Üs, İn; değilse: Git A, Git B }'],
  sol:[xD('dtake'),fv([xvf('batarya','<',30,[xgo('U'),xD('dland')],[xgo('A'),xgo('B')])])]},
 {id:'kurtarma',veh:'siha',title:'Arama-Kurtarma',concept:'Görev',pts:190,blocks:[...SHB,'dreport'],desc:'Bir dağcı kayboldu! A, B ya da C noktalarından birinde, ama hangisi bilinmiyor (her denemede değişir). Termal kamerayla ara, kişiyi bulunca konumunu bildir ve üsse dön.',
  world:{...SHW,rescue:true},start:{x:90,y:410,h:-90},
  ck:V=>[['Kayıp kişiyi bul ve konumunu bildir',!!V&&V.found],['Üsse dön ve in',!!V&&V.found&&landedAt(SHW.pts.U,25)]],
  hints:['Kişinin yerini bilmiyorsun: A, B ve C’ye sırayla git. Her noktada termal kameraya bak; insan varsa “Konum bildir”.','Kalk → Git A → Eğer Termal algılıyorsa: Konum bildir → Git B → Eğer…: Konum bildir → Git C → Eğer…: Konum bildir → Git Üs → İn'],
  sol:[xD('dtake'),xgo('A'),xvf('termal','=1',0,[xD('dreport')],[]),xgo('B'),xvf('termal','=1',0,[xD('dreport')],[]),xgo('C'),xvf('termal','=1',0,[xD('dreport')],[]),xgo('U'),xD('dland')]},
];
ARAC.forEach(a=>{a.best=countBlocks(a.sol);a.kit=KITS[a.veh][0];});


/* ================= Labirent Çözen Robot ================= */
const LBLOCK=['move','left','right','uturn','while','ifelse'];
const ALGO={
 rastgele:{n:'Rastgele Yürüyüş',k:'Şaşkın Fare',ic:'bi-shuffle',c:'#64748b',
  story:'Şaşkın fare labirentte hiçbir şey hatırlamaz. Her karede gidebileceği yollardan birini <b>zar atar gibi</b> seçer.',
  rules:['Gidebileceğin açık yönlere bak.','Bunlardan birini rastgele seç (geri dönmeyi en sona bırak).','Bir adım ilerle ve tekrarla.'],
  code:['Hedefe kadar tekrarla:','   Rastgele açık yöne dön','   İleri git'],
  plus:['Kodu çok kısa, hiçbir şey hatırlamaz.','Sonunda hedefe ulaşabilir.'],minus:['Aynı koridorlardan defalarca geçer, çok yavaştır.','Ne zaman varacağı tamamen şansa bağlıdır.'],
  where:'Gerçek yarışmalarda kullanılmaz; “plansız robot” örneği olarak öğretilir.'},
 sagel:{n:'Sağ El Kuralı',k:'Duvar Takibi',ic:'bi-hand-index-thumb',c:'#2563eb',
  story:'Gözlerin kapalı labirente girdiğini düşün. <b>Sağ elini duvara koy</b> ve hiç kaldırmadan yürü. Duvarlar birbirine bağlıysa çıkışı mutlaka bulursun!',
  rules:['Sağın açıksa → sağa dön ve ilerle.','Değilse önün açıksa → ileri git.','Değilse solun açıksa → sola dön ve ilerle.','Hiçbiri açık değilse (çıkmaz) → geri dön.'],
  code:['Hedefe kadar tekrarla:','   Eğer sağım açıksa: Sağa dön, İleri git','   değilse Eğer önüm açıksa: İleri git','   değilse Eğer solum açıksa: Sola dön, İleri git','   değilse: Geri dön'],
  plus:['Hiçbir şey hatırlamaz, sadece 3 sensör yeter.','Duvarları birbirine bağlı labirentlerde hedefi kesin bulur.'],minus:['Çoğu zaman en kısa yolu bulmaz.','Hedef ortada bir “ada” içindeyse sonsuza kadar döner.'],
  where:'Robot yarışmalarının labirent kategorilerinde ilk öğrenilen algoritmadır.'},
 solel:{n:'Sol El Kuralı',k:'Duvar Takibi',ic:'bi-hand-index',c:'#7c3aed',
  story:'Sağ el kuralının aynası: bu kez <b>sol elini</b> duvardan ayırmazsın. Aynı labirentte sağ el ile sol el çok farklı uzunlukta yollar bulabilir.',
  rules:['Solun açıksa → sola dön ve ilerle.','Değilse önün açıksa → ileri git.','Değilse sağın açıksa → sağa dön ve ilerle.','Hiçbiri açık değilse → geri dön.'],
  code:['Hedefe kadar tekrarla:','   Eğer solum açıksa: Sola dön, İleri git','   değilse Eğer önüm açıksa: İleri git','   değilse Eğer sağım açıksa: Sağa dön, İleri git','   değilse: Geri dön'],
  plus:['Sağ el kuralı kadar basit.','Bazı labirentlerde sağ elden çok daha kısa yol bulur.'],minus:['Hangisinin daha kısa olacağını önceden bilemezsin.','Ada tuzağına o da düşer.'],
  where:'Çizgi labirent yarışmalarında robotlar çoğunlukla sol el kuralıyla keşif yapar.'},
 ada:{n:'Ada Tuzağı',k:'Algoritmanın sınırı',ic:'bi-arrow-repeat',c:'#dc2626',
  story:'Hedef labirentin ortasında ve etrafındaki duvarlar dış duvarlara <b>bağlı değil</b> (bir ada gibi). Duvar takipçisi adanın etrafında döner durur, içeri hiç girmez.',
  rules:['Sağ el kuralını bu labirentte çalıştır.','Robotun aynı yerden aynı yöne tekrar geçtiğini gözle.','Bu bir sonsuz döngüdür: algoritma burada işe yaramaz!'],
  code:['Sağ el kuralı programının aynısı'],
  plus:['Her algoritmanın bir sınırı olduğunu gösterir.'],minus:['Duvar takibi adalı labirentleri çözemez.'],
  where:'Micromouse yarışmalarında hedef bilerek ortaya konur; bu yüzden duvar takibi orada yetmez.'},
 kisaltma:{n:'Yol Kısaltma',k:'Keşif + Hız turu',ic:'bi-scissors',c:'#0891b2',
  story:'Robot ilk turda sol el kuralıyla dolaşır ve her kavşakta ne yaptığını harfle not eder: <b>L</b> sol, <b>S</b> düz, <b>R</b> sağ, <b>B</b> geri. Sonra çıkmazlara girdiği yerleri kısaltır ve ikinci turda doğrudan hedefe koşar.',
  rules:['Keşif turu: sol el kuralıyla hedefe git, kararları not et.','Çıkmaza girip geri döndüğün “?B?” üçlülerini tek harfe indir: LBR→B, LBS→R, LBL→S, SBL→R, SBS→B, RBL→B.','Hız turu: kısaltılmış listeyi takip ederek hedefe koş.'],
  code:['Keşif: sol el kuralı programı','Kısaltma ve hız turunu robot kendisi yapar'],
  plus:['Keşiften sonra çok daha kısa yoldan gider.','Az hafıza ister: sadece bir harf listesi.'],minus:['Önce bir kez dolaşmak gerekir.','Ada tuzağı burada da geçerlidir.'],
  where:'Çizgi labirent (line maze) robot yarışmalarının klasik tekniğidir.'},
 isaret:{n:'İşaret Bırakan Robot',k:'Trémaux fikri',ic:'bi-geo-alt-fill',c:'#d97706',
  story:'Hansel ile Gretel’in ekmek kırıntıları gibi: robot geçtiği her kareye <b>işaret bırakır</b> ve hep <b>en az işaretli</b> yolu seçer. Böylece daha önce gezdiği yerlere boşuna girmez, adalara da takılmaz.',
  rules:['Bulunduğun kareye bir işaret bırak.','Komşu açık karelerden en az işaretlisini seç.','O yöne dön ve ilerle.','Hedefe varana kadar tekrarla.'],
  code:['Hedefe kadar tekrarla:','   İşaret bırak','   En az işaretli yöne dön','   İleri git'],
  plus:['Her labirentte (adalı, döngülü) hedefi bulur.','Gezdiği yerleri hatırladığı için boşuna dolaşmaz.'],minus:['Robotun hafızası (ya da işaret bırakma aracı) olmalı.','En kısa yolu garanti etmez.'],
  where:'1800’lerde Charles Trémaux’nun bulduğu yöntemin basitleştirilmiş hali; bilgisayarlardaki “derinlik öncelikli arama”nın atası.'},
 flood:{n:'Taşkın Doldurma',k:'Micromouse algoritması',ic:'bi-water',c:'#0d9488',
  story:'Hedefe su döküldüğünü düşün: su her adımda bir kare yayılır. Her kareye <b>hedefe kaç adım uzak olduğu</b> yazılır. Robot hep <b>daha küçük sayılı</b> kareye gider; su yokuş aşağı akar gibi hedefe ulaşır.',
  rules:['Hedef kareye 0 yaz, komşularına 1, onların komşularına 2…','Robot bulunduğu yerin komşularından en küçük sayılıya döner ve ilerler.','Haritayı bilmiyorsa: bilmediği duvarları yokmuş sayar, yeni duvar görünce sayıları yeniden hesaplar.'],
  code:['Hedefe kadar tekrarla:','   Duvarları ölç, sayıları güncelle','   En küçük sayılı yöne dön','   İleri git'],
  plus:['En kısa yolu bulur.','Haritayı bilmeden başlar, öğrendikçe akıllanır.'],minus:['Her kare için sayı tutmak gerekir (daha çok hafıza ve hesap).'],
  where:'Dünyanın en ünlü labirent robotu yarışması Micromouse’ta robotların çoğu bu algoritmayı kullanır: önce keşif turu, sonra hız turu.'},
 yaris:{n:'Algoritma Yarışı',k:'Karşılaştırma',ic:'bi-trophy-fill',c:'#ca8a04',
  story:'Aynı labirentte beş robot aynı anda yarışır: Şaşkın Fare, Sağ El, İşaretçi, Taşkın Doldurma ve haritayı önceden bilen BFS. Sence hangisi kazanır?',
  rules:['Tahminini seç.','Yarışı başlat ve robotları izle.','Adım sayılarını karşılaştır: hangisi neden hızlı?'],
  code:['Bu görevde kod yazmazsın, izler ve tahmin edersin.'],
  plus:['Algoritmaların farkını tek bakışta gösterir.'],minus:[],
  where:'BFS ve A* gibi algoritmalar haritayı bilen GPS ve oyunlarda da kullanılır.'}};
const sayL=(o,s)=>({...o,say:s});
const RHsol=[{t:'while',body:[{t:'ifelse',cond:'right',say:'Önce sağıma bakarım.',body:[sayL({t:'right'},'Sağ açık: sağa dönüyorum.'),{t:'move'}],else:[{t:'ifelse',cond:'front',say:'Sağ kapalı, önüme bakarım.',body:[sayL({t:'move'},'Önüm açık: ileri.')],else:[{t:'ifelse',cond:'left',say:'Ön de kapalı, soluma bakarım.',body:[sayL({t:'left'},'Sol açık: sola dönüyorum.'),{t:'move'}],else:[sayL({t:'uturn'},'Çıkmaz sokak! Geri dönüyorum.')]}]}]}]}];
const LHsol=[{t:'while',body:[{t:'ifelse',cond:'left',say:'Önce soluma bakarım.',body:[sayL({t:'left'},'Sol açık: sola dönüyorum.'),{t:'move'}],else:[{t:'ifelse',cond:'front',say:'Sol kapalı, önüme bakarım.',body:[sayL({t:'move'},'Önüm açık: ileri.')],else:[{t:'ifelse',cond:'right',say:'Ön de kapalı, sağıma bakarım.',body:[sayL({t:'right'},'Sağ açık: sağa dönüyorum.'),{t:'move'}],else:[sayL({t:'uturn'},'Çıkmaz sokak! Geri dönüyorum.')]}]}]}]}];
const LABR=[
 {id:'rastgele',algo:'rastgele',step:1,title:'Şaşkın Fare',concept:'Algoritma',pts:60,size:[4,3],kind:'perfect',rounds:1,blocks:['move','left','right','lrand','while'],best:3,
  desc:'Robot labirenti hiç bilmiyor. Her karede rastgele bir açık yön seçerek hedefi bulsun. Kaç adım sürecek?',
  hints:['“Rastgele açık yöne dön” bloğu robotu gidebileceği yönlerden birine çevirir. Sonra bir adım ilerlemesi gerekir.','Hedefe kadar tekrarla { Rastgele açık yöne dön; İleri git }'],
  sol:[{t:'while',body:[sayL({t:'lrand'},'Zar atıyorum: hangi yöne gideyim?'),sayL({t:'move'},'Bir adım ilerliyorum.')]}]},
 {id:'sagel',algo:'sagel',step:2,title:'Sağ El Kuralı',concept:'Algoritma',pts:120,size:[6,4],kind:'perfect',rounds:3,blocks:LBLOCK,best:10,
  desc:'Sağ elini duvardan hiç ayırma! Programın 3 farklı labirenti de çözmeli (labirent her turda değişir, ezber işe yaramaz).',
  hints:['Önce sağına bak: açıksa sağa dön ve ilerle. Kapalıysa önüne, o da kapalıysa soluna bak. Hepsi kapalıysa geri dön.','Hedefe kadar tekrarla { Eğer sağım açıksa: Sağa dön, İleri git; değilse { Eğer önüm açıksa: İleri git; değilse { Eğer solum açıksa: Sola dön, İleri git; değilse: Geri dön } } }'],
  sol:RHsol},
 {id:'solel',algo:'solel',step:2,title:'Sol El Kuralı',concept:'Algoritma',pts:120,size:[6,4],kind:'perfect',rounds:3,blocks:LBLOCK,best:10,cmp:'R',
  desc:'Bu kez sol elini duvara koy. Bitince robotunun adımlarını sağ el kuralıyla karşılaştıracağız: hangisi daha kısa?',
  hints:['Sağ el kuralındaki sırayı tersine çevir: önce sol, sonra ön, sonra sağ, en son geri.','Hedefe kadar tekrarla { Eğer solum açıksa: Sola dön, İleri git; değilse { Eğer önüm açıksa: İleri git; değilse { Eğer sağım açıksa: Sağa dön, İleri git; değilse: Geri dön } } }'],
  sol:LHsol},
 {id:'ada',algo:'ada',step:2,title:'Ada Tuzağı',concept:'Algoritma',pts:80,size:[7,5],kind:'island',rounds:1,blocks:LBLOCK,best:10,loopWin:true,
  desc:'Hedef ortadaki bir adanın içinde. Duvar takip eden robotunu bu labirentte çalıştır ve ne olduğunu keşfet!',
  hints:['Sağ el (ya da sol el) kuralı programını yaz ve çalıştır. Robotun hedefe ulaşması gerekmiyor; neden ulaşamadığını görmen yeterli.','Sağ el kuralı programının aynısı: Hedefe kadar tekrarla { Eğer sağım açıksa… }'],
  sol:RHsol},
 {id:'kisaltma',algo:'kisaltma',step:2,title:'Yol Kısaltma',concept:'Algoritma',pts:140,size:[6,4],kind:'perfect',rounds:1,blocks:LBLOCK,best:10,shorten:true,
  desc:'Keşif turunda sol el kuralıyla hedefe git. Robot kavşaklardaki kararlarını not edecek, çıkmazları silip hız turunda kısa yoldan koşacak.',
  hints:['Keşif için sol el kuralını kullan: önce sol, sonra ön, sonra sağ, en son geri. Kısaltmayı robot kendisi yapar.','Hedefe kadar tekrarla { Eğer solum açıksa: Sola dön, İleri git; değilse { Eğer önüm açıksa: İleri git; değilse { Eğer sağım açıksa: Sağa dön, İleri git; değilse: Geri dön } } }'],
  sol:LHsol},
 {id:'isaret',algo:'isaret',step:3,title:'İşaret Bırakan Robot',concept:'Algoritma',pts:150,size:[7,5],kind:'island',rounds:2,blocks:[...LBLOCK,'lmark','lmin'],best:4,
  desc:'Ada tuzağını işaretlerle yen! Robot geçtiği kareye işaret bıraksın ve hep en az işaretli yolu seçsin. İki farklı labirenti de çözmeli.',
  hints:['Her adımda üç şey yap: bulunduğun kareye işaret bırak, en az işaretli yöne dön, ileri git.','Hedefe kadar tekrarla { İşaret bırak; En az işaretli yöne dön; İleri git }'],
  sol:[{t:'while',body:[sayL({t:'lmark'},'Buraya bir işaret bırakıyorum.'),sayL({t:'lmin'},'Komşulardan en az işaretlisini seçiyorum.'),sayL({t:'move'},'O yöne ilerliyorum.')]}]},
 {id:'kasif',algo:'isaret',step:3,title:'Hafızalı Kaşif',concept:'Algoritma',pts:160,size:[6,5],kind:'loops',stars:3,rounds:2,blocks:[...LBLOCK,'lmark','lmin'],best:4,
  desc:'Labirentin çıkmazlarına 3 yıldız saklandı. Hafızalı robotun tüm yıldızları toplayıp sonra bayrağa gitsin. “Hedefe kadar tekrarla” bu görevde yıldızlar bitmeden durmaz.',
  hints:['İşaretli robot hiç gitmediği yerleri tercih ettiği için labirentin her köşesine uğrar ve yıldızları bulur.','Hedefe kadar tekrarla { İşaret bırak; En az işaretli yöne dön; İleri git }'],
  sol:[{t:'while',body:[{t:'lmark'},{t:'lmin'},{t:'move'}]}]},
 {id:'sayilar',algo:'flood',step:4,title:'Sayılarla Hedefe',concept:'Algoritma',pts:150,size:[6,4],kind:'loops',rounds:3,know:'full',blocks:[...LBLOCK,'lflood'],best:3,
  desc:'Her karede hedefe kaç adım kaldığı yazıyor. Robot hep daha küçük sayıya giderse hedefe en kısa yoldan ulaşır. Üç labirentte dene!',
  hints:['“En küçük sayılı yöne dön” bloğu robotu, komşu kareler arasında sayısı en küçük olana çevirir.','Hedefe kadar tekrarla { En küçük sayılı yöne dön; İleri git }'],
  sol:[{t:'while',body:[sayL({t:'lflood'},'Komşulardaki sayılara bakıyorum, en küçüğünü seçiyorum.'),sayL({t:'move'},'Yokuş aşağı bir adım!')]}]},
 {id:'micromouse',algo:'flood',step:4,title:'Bilinmeyen Labirent',concept:'Algoritma',pts:180,size:[6,5],kind:'loops',rounds:2,know:'seen',blocks:[...LBLOCK,'lmap','lflood'],best:4,
  desc:'Robot duvarları bilmiyor (soluk duvarlar). Her karede sensörlerle duvarları ölçsün, sayıları güncellesin ve en küçük sayıya gitsin. Tıpkı Micromouse robotları gibi!',
  hints:['Önce “Duvarları ölç, sayıları güncelle” bloğu: robot yanındaki duvarları öğrenir ve sayılar yeniden hesaplanır. Sonra en küçük sayıya dön ve ilerle.','Hedefe kadar tekrarla { Duvarları ölç, sayıları güncelle; En küçük sayılı yöne dön; İleri git }'],
  sol:[{t:'while',body:[sayL({t:'lmap'},'Sensörlerle çevremdeki duvarları ölçüyorum. Sayılar güncellendi.'),sayL({t:'lflood'},'En küçük sayılı komşuya dönüyorum.'),sayL({t:'move'},'İlerliyorum.')]}]},
 {id:'hiztur',algo:'flood',step:4,title:'Keşif ve Hız Turu',concept:'Algoritma',pts:200,size:[7,5],kind:'loops',rounds:1,know:'seen',twoRuns:true,blocks:[...LBLOCK,'lmap','lflood'],best:4,
  desc:'Micromouse yarışı gibi: robot önce keşif turunda labirenti öğrenir, sonra başa dönüp aynı programla hız turunu koşar. Hız turunda robot öğrendiği duvarları hatırlar ve en kısa yola yaklaşır.',
  hints:['Bilinmeyen Labirent görevindeki program burada iki kez çalışır. İkinci turda robot öğrendiği duvarları hatırlar.','Hedefe kadar tekrarla { Duvarları ölç, sayıları güncelle; En küçük sayılı yöne dön; İleri git }'],
  sol:[{t:'while',body:[{t:'lmap'},{t:'lflood'},{t:'move'}]}]},
 {id:'karar1',algo:'isaret',step:5,title:'Ortadaki Hazine',concept:'Algoritma',pts:170,size:[7,5],kind:'island',rounds:2,know:'seen',blocks:[...LBLOCK,'lmark','lmin','lmap','lflood'],best:4,
  choose:{sit:[['bi-bullseye','Hazine (hedef) labirentin tam ortasında, etrafı bir koridorla çevrili: bir <b>ada</b>.'],['bi-memory','Robotun hafızası var: işaret bırakabilir ve sayı tutabilir.'],['bi-eye-slash','Robot duvarları önceden bilmiyor.']],opts:['sagel','isaret','flood'],good:['isaret','flood'],
   fb:{sagel:'Duvar takibi adanın çevresinde döner durur; hedef adanın içinde olduğu için ulaşamaz.',isaret:'İşaretler sayesinde robot gezdiği yerlere boşuna girmez ve adanın içine de uğrar.',flood:'Taşkın doldurma duvarları öğrene öğrene hedefe yönelir, adaya takılmaz. Her karede <b>Duvarları ölç</b> bloğunu unutma!'}},
  desc:'Hazine bir adanın içinde! Durumu oku, en uygun algoritmayı seç ve 2 farklı labirentte çöz.',
  hints:['Adalı labirentte duvar takibi sonsuz döngüye girer. Hafızalı bir algoritma gerekir.','Hedefe kadar tekrarla { İşaret bırak; En az işaretli yöne dön; İleri git } ya da { Duvarları ölç; En küçük sayılı yöne dön; İleri git }'],
  sol:[{t:'while',body:[{t:'lmark'},{t:'lmin'},{t:'move'}]}]},
 {id:'karar2',algo:'flood',step:5,title:'Pil Az!',concept:'Algoritma',pts:180,size:[6,5],kind:'loops',rounds:2,know:'full',battery:true,blocks:[...LBLOCK,'lmark','lmin','lmap','lflood'],best:3,
  choose:{sit:[['bi-battery-low','Robotun pili sadece <b>en kısa yola</b> yetecek kadar: bir adım fazlası bile olmaz!'],['bi-camera-video','Tavandaki kamera haritanın tamamını biliyor; sayılar karelerde yazıyor.'],['bi-signpost-2','Labirentte birden fazla yol (döngüler) var.']],opts:['sagel','isaret','flood'],good:['flood'],
   fb:{sagel:'Duvar takibi çoğu zaman uzun yoldan gider; pil yetmez.',isaret:'İşaretçi her yeri gezmeye çalışır; en kısa yolu garanti etmez, pil biter.',flood:'Harita bilindiği için taşkın doldurmanın sayıları her zaman en kısa yolu gösterir.'}},
  desc:'Pil yalnızca en kısa yola yetiyor. Hangi algoritma en kısa yolu garanti eder? Seç ve 2 labirentte dene.',
  hints:['En kısa yolu garanti eden algoritma, hedefe uzaklıkları sayılarla gösteren algoritmadır.','Hedefe kadar tekrarla { En küçük sayılı yöne dön; İleri git }'],
  sol:[{t:'while',body:[{t:'lflood'},{t:'move'}]}]},
 {id:'karar3',algo:'sagel',step:5,title:'Hafızasız Robot',concept:'Algoritma',pts:160,size:[6,4],kind:'perfect',rounds:3,blocks:LBLOCK,best:10,
  choose:{sit:[['bi-cpu','Bu ucuz robotun <b>hafızası yok</b>: işaret bırakamaz, sayı tutamaz.'],['bi-diagram-2','Labirentin bütün duvarları birbirine bağlı (ada yok).'],['bi-broadcast','Sadece sağ, ön ve sol duvar sensörleri var.']],opts:['rastgele','sagel','isaret','flood'],good:['sagel'],
   fb:{rastgele:'Hafıza istemez ama şansa bağlıdır ve çok uzun sürebilir. Daha akıllı bir yol var!',sagel:'Hafıza istemez, 3 sensör yeter ve ada olmadığı için hedefi kesin bulur.',isaret:'İşaret bırakmak hafıza ister; bu robot yapamaz.',flood:'Sayıları tutmak hafıza ister; bu robot yapamaz.'}},
  desc:'Hafızası olmayan ucuz bir robotla 3 labirenti çözmelisin. Hangi algoritma bu robota uygun?',
  hints:['Hafıza gerektirmeyen ve adası olmayan labirentte kesin çalışan algoritmayı düşün.','Sağ el kuralı: Hedefe kadar tekrarla { Eğer sağım açıksa… }'],
  sol:RHsol},
 {id:'yaris',algo:'yaris',step:6,title:'Algoritma Yarışı',concept:'Algoritma',pts:80,size:[7,5],kind:'loops',rounds:1,race:true,blocks:[],best:0,
  desc:'Beş algoritma aynı labirentte yarışıyor. Önce tahminini seç, sonra Çalıştır’a bas!',hints:['Haritayı önceden bilen robotun avantajı nedir?','Taşkın doldurma ve BFS en kısa yolu bulmaya çalışır; rastgele yürüyüş şansa bağlıdır.']}];
const STEPS_L=['','1. Basamak · Isınma','2. Basamak · Duvar takibi','3. Basamak · Hafızalı robot','4. Basamak · Şampiyon algoritması','5. Basamak · Karar zamanı: algoritmanı sen seç','Bonus · İzle ve karşılaştır'];
const RACERS=[{k:'rnd',n:'Şaşkın Fare',c:'#64748b'},{k:'rh',n:'Sağ El',c:'#2563eb'},{k:'mk',n:'İşaretçi',c:'#d97706'},{k:'fl',n:'Taşkın Doldurma',c:'#0d9488'},{k:'bfs',n:'Haritayı bilen (BFS)',c:'#db2777'}];

/* Robot El verileri */
const ARM_L={h0:7,l1:16,l2:16,l3:10};
const AJR={taban:[0,180],omuz:[15,165],dirsek:[0,180],bilek:[0,180],bdon:[0,180]};
const AJN={taban:'Taban',omuz:'Omuz',dirsek:'Dirsek',bilek:'Bilek',bdon:'Bilek dönüşü'};
const ACOL={kirmizi:['Kırmızı','#ef4444'],mavi:['Mavi','#3b82f6'],yesil:['Yeşil','#22c55e'],sari:['Sarı','#eab308']};
const ACONDS=[['kirmizi','küp KIRMIZI ise'],['mavi','küp MAVİ ise'],['yesil','küp YEŞİL ise'],['sari','küp SARI ise'],['tutuyor','küp tutuyorsa']];
const dr=x=>x*Math.PI/180;
function armFK(j){const L=ARM_L,a1=dr(j.omuz),a2=a1+dr(j.dirsek-180),a3=a2+dr(j.bilek-180),p0=[0,L.h0],p1=[L.l1*Math.cos(a1),L.h0+L.l1*Math.sin(a1)],p2=[p1[0]+L.l2*Math.cos(a2),p1[1]+L.l2*Math.sin(a2)],p3=[p2[0]+L.l3*Math.cos(a3),p2[1]+L.l3*Math.sin(a3)],b=dr(j.taban);
 const W=p=>({x:p[0]*Math.cos(b),y:p[0]*Math.sin(b),z:p[1],r:p[0]});return{pl:[p0,p1,p2,p3],pts:[p0,p1,p2,p3].map(W),tip:W(p3),a:[a1,a2,a3]};}
function armIK(x,y,z){const L=ARM_L;if(y<-.01)return{err:'Bu nokta kolun arkasında kalıyor (y negatif olamaz).'};const b=Math.atan2(y,x)*180/Math.PI,r=Math.hypot(x,y),wx=r,wz=z+L.l3-L.h0,d=Math.hypot(wx,wz);
 if(d>L.l1+L.l2-.01)return{err:`Kol bu noktaya yetişemiyor (uzaklık çok fazla).`};if(d<Math.abs(L.l1-L.l2)+1)return{err:'Bu nokta kola çok yakın.'};
 const a1=Math.atan2(wz,wx)+Math.acos((L.l1*L.l1+d*d-L.l2*L.l2)/(2*L.l1*d)),p1=[L.l1*Math.cos(a1),L.l1*Math.sin(a1)],a2=Math.atan2(wz-p1[1],wx-p1[0]);
 const j={taban:b,omuz:a1*180/Math.PI,dirsek:(a2-a1)*180/Math.PI+180,bilek:90-a2*180/Math.PI};
 for(const k of ['taban','omuz','dirsek','bilek'])if(j[k]<AJR[k][0]-.5||j[k]>AJR[k][1]+.5)return{err:`Bu nokta için ${AJN[k].toLowerCase()} sınırın dışına çıkıyor.`};return{j};}
const ikR=(x,y,z)=>{const q=armIK(x,y,z).j;return Object.fromEntries(Object.entries(q).map(([k,v])=>[k,Math.round(v)]));};
const xj=(jt,n)=>({t:'ajoint',jt,n}),xg=on=>({t:'agrip',on}),xh=()=>({t:'alift'}),xgA=(x,y,z)=>({t:'agoto',x,y,z}),xai=(c,b,e)=>({t:'aif',c,body:b,else:e||[]});
const polar=(deg,r)=>[+(r*Math.cos(dr(deg))).toFixed(1),+(r*Math.sin(dr(deg))).toFixed(1)];
const P20=ikR(0,20,2);
const pickJ=q=>[xj('dirsek',q.dirsek),xj('bilek',q.bilek),xj('omuz',q.omuz)];
const UZT={taban:90,omuz:60,dirsek:120,bilek:150},UZP=armFK(UZT).tip;
const ARMB1=['ajoint','agrip','alift','wait'],ARMB2=['ajoint','ajrel','agrip','alift','ahome','wait'],ARMB3=['ajoint','ajrel','agrip','alift','ahome','repeat','aif','wait'],ARMB4=['agoto','ajoint','agrip','alift','ahome','repeat','aif','wait'];
const ARMT=[
 {id:'taban',step:1,title:'Tabanı Döndür',concept:'Sıralama',pts:60,blocks:ARMB1,best:1,
  desc:'Robot kolun tabanı 0° ile 180° arasında döner. Kolu sarı hedef çizgisinin gösterdiği 135° yönüne çevir.',
  W:{mark:135},ck:A=>[['Taban 135° yönüne baksın',Math.abs(A.j.taban-135)<=1]],
  hints:['Taban açısı 90° iken kol tam ileri bakar. 135° biraz sola demektir.','Eklemi döndür [Taban] 135°'],sol:[xj('taban',135)]},
 {id:'uzan',step:1,title:'Omuz, Dirsek, Bilek',concept:'Sıralama',pts:90,blocks:ARMB1,best:3,
  desc:`Kolun ucunu yıldıza değdir. Yandan görünümde yıldızın yeri: ileri ${UZP.r.toFixed(0)} cm, yükseklik ${UZP.z.toFixed(0)} cm. Omuz, dirsek ve bilek açılarını dene!`,
  W:{star:{x:UZP.x,y:UZP.y,z:UZP.z}},ck:A=>[['Kolun ucu yıldıza değsin',!!A.starHit]],
  hints:['Omuz kolu öne yatırır, dirsek ön kolu büker, bilek kıskacı aşağı-yukarı çevirir. Açıları küçük adımlarla değiştir ve yandan görünüme bak.',`Omuz ${UZT.omuz}°, Dirsek ${UZT.dirsek}°, Bilek ${UZT.bilek}°`],
  sol:[xj('omuz',UZT.omuz),xj('dirsek',UZT.dirsek),xj('bilek',UZT.bilek)]},
 {id:'kiskac',step:1,title:'Kıskaçla Tut',concept:'Sıralama',pts:110,blocks:ARMB1,best:5,
  desc:'Önündeki kırmızı küpü kıskaçla tut ve havaya kaldır (en az 12 cm). Kıskaç açıkken küpün üstüne in, sonra kapat.',
  W:{cubes:[{x:0,y:20,c:'kirmizi'}]},ck:A=>[['Küpü kıskaçla tut',!!A.held],['Küpü en az 12 cm kaldır',!!A.held&&A.held.z>=12]],
  hints:['Önce dirseği ve bileği bük, sonra omuzla aşağı in: kıskacın ucu küpün ortasına gelmeli. Sonra kapat ve “Kolu kaldır” bloğunu kullan.',`Dirsek ${P20.dirsek}°, Bilek ${P20.bilek}°, Omuz ${P20.omuz}° → Kıskacı kapat → Kolu kaldır`],
  sol:[...pickJ(P20),xg(1),xh()]},
 {id:'tasi',step:2,title:'Al ve Bırak',concept:'Sıralama',pts:130,blocks:ARMB2,best:9,
  desc:'Kırmızı küpü al ve soldaki yeşil kutuya bırak. Küpü kaldırmayı ve tabanı döndürmeyi unutma!',
  W:{cubes:[{x:0,y:20,c:'kirmizi'}],bins:[{deg:150,r:20,c:'yesil'}]},ck:A=>[['Küp yeşil kutuya girsin',A.cubes.some(c=>c.bin===0)]],
  hints:['Sıra: küpü tut → kolu kaldır → tabanı 150°’ye döndür → kıskacı aç.',`Dirsek ${P20.dirsek}, Bilek ${P20.bilek}, Omuz ${P20.omuz} → Kapat → Kolu kaldır → Taban 150 → Aç`],
  sol:[...pickJ(P20),xg(1),xh(),xj('taban',150),xg(0)]},
 {id:'engel',step:2,title:'Duvarın Üstünden',concept:'Sıralama',pts:140,blocks:ARMB2,best:9,
  desc:'Küp ile kutu arasında 15 cm yüksekliğinde bir duvar var. Küpü duvara çarptırmadan kutuya taşı: önce yükselt, sonra döndür!',
  W:{cubes:[{x:0,y:20,c:'mavi'}],bins:[{deg:150,r:20,c:'mavi'}],wall:{a:polar(120,11),b:polar(120,30),h:15}},ck:A=>[['Küp mavi kutuya girsin',A.cubes.some(c=>c.bin===0)]],
  hints:['Küpü tuttuktan sonra tabanı hemen döndürürsen küp duvara çarpar. Önce “Kolu kaldır” bloğuyla yukarı kaldır.','Tut → Kolu kaldır → Taban 150 → Aç'],
  sol:[...pickJ(P20),xg(1),xh(),xj('taban',150),xg(0)]},
 {id:'bant',step:3,title:'Bant Robotu',concept:'Döngü',pts:150,blocks:ARMB3,best:9,
  desc:'Banttan sırayla 4 sarı küp geliyor. Her küpü sağdaki kutuya taşı. Aynı hareketleri tekrar tekrar yazmak yerine döngü kullan!',
  W:{pad:{x:0,y:20},queue:['sari','sari','sari','sari'],bins:[{deg:30,r:20,c:'sari'}]},ck:A=>[['4 küpün hepsi kutuya girsin',A.cubes.filter(c=>c.bin===0).length===4]],
  hints:['Bir küpü taşıyan programı yaz, sonra hepsini “4 kez tekrarla” bloğunun içine koy. Her turun sonunda taban yeniden 90° olmalı.','4 kez tekrarla { Dirsek, Bilek, Omuz (küpe in) → Kapat → Kolu kaldır → Taban 30 → Aç → Taban 90 }'],
  sol:[{t:'repeat',n:4,body:[...pickJ(P20),xg(1),xh(),xj('taban',30),xg(0),xj('taban',90)]}]},
 {id:'renk',step:3,title:'Renk Ayıklama',concept:'Koşul',pts:170,blocks:ARMB3,best:11,
  desc:'Banttan rastgele kırmızı ve mavi küpler geliyor (her seferinde farklı). Kıskaçtaki renk sensörüne bak: kırmızıları kırmızı kutuya, mavileri mavi kutuya ayır.',
  W:{pad:{x:0,y:20},queue:'rb4',bins:[{deg:150,r:20,c:'kirmizi'},{deg:30,r:20,c:'mavi'}]},ck:A=>[['4 küpün hepsi doğru kutuya girsin',A.cubes.filter(c=>c.bin!=null&&A.W.bins[c.bin].c===c.c).length===4],['Yanlış kutuya küp girmesin',!A.cubes.some(c=>c.bin!=null&&A.W.bins[c.bin].c!==c.c)]],
  hints:['Küpü tuttuktan sonra “Eğer kıskaçtaki küp kırmızı ise” bloğu ile karar ver: kırmızıysa taban 150, değilse taban 30.','4 kez tekrarla { küpe in → Kapat → Kolu kaldır → Eğer kırmızı { Taban 150 } değilse { Taban 30 } → Aç → Taban 90 }'],
  sol:[{t:'repeat',n:4,body:[...pickJ(P20),xg(1),xh(),xai('kirmizi',[xj('taban',150)],[xj('taban',30)]),xg(0),xj('taban',90)]}]},
 {id:'koordinat',step:4,title:'Koordinatla Hedef',concept:'Algoritma',pts:160,blocks:ARMB4,best:3,
  desc:'“Uca git” bloğu açıları kendisi hesaplar (ters kinematik). Kolun ucunu x, y, z koordinatı verilen 3 hedefe sırayla değdir.',
  W:{tgts:[[-12,18,6],[0,26,10],[14,16,4]]},ck:A=>[['3 hedefe sırayla dokun',(A.tHit||0)>=3]],
  hints:['Hedeflerin yanında koordinatları yazıyor: (x, y, z). Her biri için bir “Uca git” bloğu ekle.','Uca git (-12, 18, 6) → Uca git (0, 26, 10) → Uca git (14, 16, 4)'],
  sol:[xgA(-12,18,6),xgA(0,26,10),xgA(14,16,4)]},
 {id:'kule',step:4,title:'Kule Kur',concept:'Algoritma',pts:190,blocks:ARMB4,best:16,
  desc:'Üç küpü yeşil daireye üst üste koyarak kule kur. Küpün ortası masadan 2 cm yukarıda; her yeni küp 4 cm daha yükseğe konmalı.',
  W:{cubes:[{x:-16,y:14,c:'kirmizi'},{x:-4,y:24,c:'mavi'},{x:6,y:16,c:'sari'}],spot:{x:14,y:16}},ck:A=>[['3 küp üst üste dursun',armTower(A)>=3]],
  hints:['Her küp için: üstüne git (z=12) → küpe in (z=2) → kapat → yüksel → kulenin üstüne git → aç. İkinci küpü z=6’da, üçüncüyü z=10’da bırak.','Uca git (-16,14,2) → Kapat → Uca git (14,16,18) → Uca git (14,16,2) → Aç → … (sonraki küpler z=6 ve z=10)'],
  sol:[xgA(-16,14,12),xgA(-16,14,2),xg(1),xgA(-16,14,16),xgA(14,16,16),xgA(14,16,2),xg(0),xgA(14,16,16),
   xgA(-4,24,12),xgA(-4,24,2),xg(1),xgA(-4,24,16),xgA(14,16,16),xgA(14,16,6),xg(0),xgA(14,16,18),
   xgA(6,16,12),xgA(6,16,2),xg(1),xgA(6,16,18),xgA(14,16,18),xgA(14,16,10),xg(0),xh()]},
 {id:'serbest',step:5,title:'Serbest Atölye',concept:'Algoritma',pts:0,free:true,blocks:['ajoint','ajrel','agoto','agrip','ahome','repeat','aif','wait'],best:0,
  desc:'Kutuları ve küpleri istediğin gibi düzenle. Tüm bloklar açık; kendi robot kol programını tasarla!',
  W:{cubes:[{x:-14,y:14,c:'kirmizi'},{x:0,y:20,c:'mavi'},{x:14,y:14,c:'yesil'}],bins:[{deg:160,r:24,c:'kirmizi'},{deg:20,r:24,c:'yesil'}]},ck:A=>[],hints:['Önce “Elle kontrol” ile kolu oynat, beğendiğin pozu “Koda ekle” ile programa aktar.'],sol:null}];
ARMT.forEach(a=>{if(a.sol)a.best=countBlocks(a.sol);});
const ARM_STEPS=['','1. Basamak · Eklemleri tanı','2. Basamak · Al ve bırak','3. Basamak · Döngü ve sensör','4. Basamak · Koordinatla kontrol','Serbest'];
function armTower(A){const s=A.W.spot;if(!s)return 0;const on=A.cubes.filter(c=>!c.held&&Math.hypot(c.x-s.x,c.y-s.y)<2.6).sort((a,b)=>a.z-b.z);let n=0;on.forEach((c,i)=>{if(Math.abs(c.z-(2+4*i))<.6)n=i+1;});return n;}

const DONE_KEYS=[...LEVELS.map((_,i)=>'m'+i),...DRAWS.filter(d=>d.prog).map(d=>'d'+d.id),...ROBO.filter(r=>r.sol).map(r=>'r'+r.id),...ARAC.map(a=>'a'+a.id),...LABR.map(l=>'l'+l.id),...ARMT.filter(a=>!a.free).map(a=>'k'+a.id)];
const MAX_STARS=DONE_KEYS.length*3;
const costs=pts=>({h1:Math.max(5,Math.round(pts*.1)),h2:Math.max(10,Math.round(pts*.2)),ans:Math.max(20,Math.round(pts*.5))});

/* ================= State ================= */
let M=null,R=null,T=null,ghost=[],ghostOn=true,three=null;
let mode='maze',cur=0,running=false,stopFlag=false,speed=1,activeSlot=null,steps=0,screen='home';
const root=$('#root'),ws=$('#ws'),canvas=$('#stage'),ctx=canvas.getContext('2d');
const isDark=()=>!!TH().dark;
const curItem=()=>mode==='arm'?ARMT[cur]:mode==='lab'?LABR[cur]:mode==='maze'?(cur<0?CUSTOM:LEVELS[cur]):mode==='draw'?DRAWS[cur]:mode==='robo'?ROBO[cur]:ARAC[cur];
const progKey=()=>mode==='arm'?'k'+ARMT[cur].id:mode==='lab'?'l'+LABR[cur].id:mode==='maze'?(cur<0?'mc'+CUSTOM.h:'m'+cur):mode==='draw'?'d'+DRAWS[cur].id:mode==='robo'?'r'+ROBO[cur].id:'a'+ARAC[cur].id;
function countBlocks(ns){return ns.reduce((s,n)=>s+1+(n.body?countBlocks(n.body):0)+(n.else?countBlocks(n.else):0),0);}

/* ================= Block factory ================= */
const stepper=(v,min,max,st)=>`<span class="stepper" data-min="${min}" data-max="${max}" data-step="${st}"><button type="button" data-d="-1" aria-label="Azalt">−</button><input class="val" type="number" inputmode="numeric" min="${min}" max="${max}" value="${v}" aria-label="Sayı" style="--w:${String(v).length}"><button type="button" data-d="1" aria-label="Artır">+</button></span>`;
function makeBlock(spec){
 if(typeof spec==='string')spec={t:spec};
 const d=BLOCKS[spec.t],el=document.createElement('div');
 el.className='blk cat-'+d.cat+(d.container?' container':'');el.dataset.type=spec.t;if(spec.say)el.dataset.say=spec.say;
 let h=`<i class="bi ${d.icon}"></i><span>${d.label}</span>`;
 switch(spec.t){
  case 'repeat':h+=stepper(spec.n??3,2,20,1)+'<span>kez</span>';break;
  case 'ajoint':case 'ajrel':{const jt=spec.jt||'taban',rel=spec.t==='ajrel';h+=`<select class="ajt" aria-label="Eklem">${Object.entries(AJN).map(([k,v])=>`<option value="${k}"${jt===k?' selected':''}>${v}</option>`).join('')}</select>`;
   if(rel){const v=spec.n??15;h+=`<select class="asg" aria-label="Yön"><option value="1"${v>=0?' selected':''}>+ artır</option><option value="-1"${v<0?' selected':''}>− azalt</option></select>`+stepper(Math.abs(v)||15,5,90,5)+'<span>°</span>';}else h+=stepper(spec.n??90,0,180,5)+'<span>°</span>';break;}
  case 'agrip':{const on=spec.on??1;h+=`<select class="onoff" aria-label="Kıskaç"><option value="0"${on?'':' selected'}>Aç</option><option value="1"${on?' selected':''}>Kapat</option></select>`;break;}
  case 'agoto':h+=['x','y','z'].map(a=>`<span class="ax-l">${a}</span><input type="number" class="axv a${a}" step="1" value="${spec[a]??(a==='y'?20:a==='z'?10:0)}" aria-label="${a}">`).join('')+'<span>cm</span>';break;
  case 'aif':h+=`<select class="acond" aria-label="Koşul">${ACONDS.map(([k,v])=>`<option value="${k}"${(spec.c||'kirmizi')===k?' selected':''}>${v}</option>`).join('')}</select>`;break;
  case 'ifelse':h+=`<select class="cond" aria-label="Koşul">${Object.entries(CONDS).map(([k,v])=>`<option value="${k}"${(spec.cond||'front')===k?' selected':''}>${v}</option>`).join('')}</select>`;break;
  case 'fwd':h+=stepper(spec.n??100,10,300,10)+'<span>adım</span>';break;
  case 'tr':case 'tl':h+=`<select class="angle" aria-label="Açı">${ANGLES.map(a=>`<option value="${a}"${(spec.angle??90)==a?' selected':''}>${a}°</option>`).join('')}</select>`;break;
  case 'dwrite':h+=pinSel('dig',spec.pin)+`<select class="lv" aria-label="Durum"><option value="1"${spec.v!==0?' selected':''}>AÇ (YÜKSEK)</option><option value="0"${spec.v===0?' selected':''}>KAPAT (DÜŞÜK)</option></select>`;break;
  case 'awrite':h+=pinSel('pwm',spec.pin)+stepper(spec.n??255,0,255,15);break;
  case 'tone':h+=pinSel('dig',spec.pin)+`<select class="note" aria-label="Nota">${NOTES.map(([f,nm])=>`<option value="${f}"${(spec.note||523)==f?' selected':''}>${nm}</option>`).join('')}</select>`+stepper(spec.n??300,100,2000,100)+'<span>ms</span>';break;
  case 'wait':{const v=spec.n??1000;h+=stepper(v,50,60000,100)+`<span>ms</span><span class="sec">= ${(v/1000).toLocaleString('tr')} sn</span>`;break;}
  case 'serial':h+=pinSel('any',spec.pin);break;
  case 'cmotor':h+=`<select class="mot" aria-label="Motor">${MOTS.map(([k,v])=>`<option value="${k}"${(spec.mot||'ileri')===k?' selected':''}>${v}</option>`).join('')}</select>`;break;
  case 'pthr':h+=stepper(spec.n??100,0,100,10)+'<span>%</span>';break;
  case 'clight':case 'cwiper':{const on=spec.on??1,w=spec.t==='cwiper';h+=`<select class="onoff" aria-label="Durum"><option value="1"${on?' selected':''}>${w?'Çalıştır':'Aç'}</option><option value="0"${on?'':' selected'}>${w?'Durdur':'Kapat'}</option></select>`;break;}
  case 'pelev':h+=`<select class="elev" aria-label="Dümen">${ELEV.map(([k,v])=>`<option value="${k}"${String(spec.elev??1)===k?' selected':''}>${v}</option>`).join('')}</select>`;break;
  case 'prud':h+=`<select class="rud" aria-label="Dümen">${RUD.map(([k,v])=>`<option value="${k}"${String(spec.rud??0)===k?' selected':''}>${v}</option>`).join('')}</select>`;break;
  case 'dup':case 'ddown':case 'dfwd':{const si=mode==='arac'&&ARAC[cur].veh==='siha';h+=stepper(spec.n??(si?20:1),si?10:1,si?200:10,si?10:1)+'<span>m</span>';break;}
  case 'dturn':h+=`<select class="ang" aria-label="Açı">${DANG.map(([k,v])=>`<option value="${k}"${String(spec.ang??90)===k?' selected':''}>${v}</option>`).join('')}</select>`;break;
  case 'dgo':h+=`<select class="pt" aria-label="Nokta">${DPTS.map(([k,v])=>`<option value="${k}"${(spec.pt||'A')===k?' selected':''}>${v}</option>`).join('')}</select>`;break;
  case 'vif':{const ty=mode==='arac'?ARAC[cur].veh:'car',ss=VSENS[ty],sn=spec.sens&&ss.some(q=>q[0]===spec.sens)?spec.sens:ss[0][0],op=spec.op||(/Cizgi|hedef|termal/.test(sn)?'=1':sn==='nem'||sn==='sicaklik'?'>':'<');
   h+=`<select class="sens" aria-label="Sensör">${ss.map(([k,v])=>`<option value="${k}"${sn===k?' selected':''}>${v}</option>`).join('')}</select><select class="op" aria-label="Koşul">${VOPS.map(([k,v])=>`<option value="${k}"${op===k?' selected':''}>${v}</option>`).join('')}</select><input type="number" class="numv" step="any" value="${spec.val??({mesafe:40,irtifa:50,isik:300,nem:50,sicaklik:80}[sn]??30)}" aria-label="Değer"${op[0]==='='?' style="display:none"':''}>`;break;}
  case 'rif':{const op=spec.op||'=1';h+=pinSel('any',spec.pin)+`<select class="op" aria-label="Koşul">${OPS.map(([k,v])=>`<option value="${k}"${op===k?' selected':''}>${v}</option>`).join('')}</select><input type="number" class="numv" value="${spec.val??300}" aria-label="Değer"${op[0]==='='?' style="display:none"':''}>`;break;}
  case 'color':{const c=COLORS[spec.color]?spec.color:'kirmizi';h+=`<span class="dot" style="background:${COLORS[c][1]}"></span><select class="color" aria-label="Renk">${Object.entries(COLORS).map(([k,v])=>`<option value="${k}"${c===k?' selected':''}>${v[0]}</option>`).join('')}</select>`;break;}
 }
 h+=`<button type="button" class="blk-del" aria-label="Sil"><i class="bi bi-x-lg"></i></button>`;
 el.innerHTML=`<div class="blk-head">${h}</div>`;
 if(d.container){
  const body=document.createElement('div');body.className='slot body';el.appendChild(body);
  (spec.body||[]).forEach(c=>body.appendChild(makeBlock(c)));
  if(spec.t==='ifelse'||spec.t==='rif'||spec.t==='vif'||spec.t==='aif'){el.insertAdjacentHTML('beforeend','<div class="blk-mid"><i class="bi bi-arrow-return-right"></i> değilse</div>');const e=document.createElement('div');e.className='slot else';el.appendChild(e);(spec.else||[]).forEach(c=>e.appendChild(makeBlock(c)));}
  el.insertAdjacentHTML('beforeend','<div class="blk-foot"></div>');
  $$('.slot',el).forEach(initSlot);
 }
 return el;
}
function parse(slot){
 if(!slot)return[];
 return [...slot.children].filter(c=>c.classList.contains('blk')).map(el=>{
  const head=el.querySelector(':scope>.blk-head'),n={t:el.dataset.type,el};
  const v=head.querySelector('.val');if(v){const st=v.parentElement;n.n=clamp(Math.round(+v.value)||+st.dataset.min,+st.dataset.min,+st.dataset.max);}
  if(el.dataset.say)n.say=el.dataset.say;
  const c=head.querySelector('select.cond');if(c)n.cond=c.value;
  const a=head.querySelector('select.angle');if(a)n.angle=+a.value;
  const co=head.querySelector('select.color');if(co)n.color=co.value;
  const pn=head.querySelector('select.pin');if(pn)n.pin=pn.value;const lv=head.querySelector('select.lv');if(lv)n.v=+lv.value;
  const nt=head.querySelector('select.note');if(nt)n.note=+nt.value;const op=head.querySelector('select.op');if(op)n.op=op.value;const nv=head.querySelector('input.numv');if(nv)n.val=+nv.value||0;
  const mo=head.querySelector('select.mot');if(mo)n.mot=mo.value;const ev=head.querySelector('select.elev');if(ev)n.elev=+ev.value;const ru=head.querySelector('select.rud');if(ru)n.rud=+ru.value;const ag=head.querySelector('select.ang');if(ag)n.ang=+ag.value;const pt=head.querySelector('select.pt');if(pt)n.pt=pt.value;const se=head.querySelector('select.sens');if(se)n.sens=se.value;const oo=head.querySelector('select.onoff');if(oo)n.on=+oo.value;const aj=head.querySelector('select.ajt');if(aj)n.jt=aj.value;const sg=head.querySelector('select.asg');if(sg&&n.n!=null)n.n*=+sg.value;['x','y','z'].forEach(a=>{const q=head.querySelector('input.a'+a);if(q)n[a]=Math.round(+q.value||0);});const ac=head.querySelector('select.acond');if(ac)n.c=ac.value;
  if(el.classList.contains('container')){n.body=parse(el.querySelector(':scope>.slot.body'));if(n.t==='ifelse'||n.t==='rif'||n.t==='vif'||n.t==='aif')n.else=parse(el.querySelector(':scope>.slot.else'));}
  return n;
 });
}
const toSpec=ns=>ns.map(({el,body,else:e,...rest})=>({...rest,...(body?{body:toSpec(body)}:{}),...(e?{else:toSpec(e)}:{})}));
function loadProgram(spec){root.innerHTML='';(spec||[]).forEach(s=>root.appendChild(makeBlock(s)));setActive(root);}

function initSlot(slot){
 if(slot._s)return;
 slot._s=new Sortable(slot,{group:'prog',animation:170,fallbackOnBody:true,swapThreshold:.6,invertSwap:true,delay:140,delayOnTouchOnly:true,
  filter:'.blk-del,.stepper,select,input',preventOnFilter:false,ghostClass:'sortable-ghost',
  onAdd(evt){const it=evt.item;if(it.classList.contains('pal-item')){const b=makeBlock(it.dataset.type);it.replaceWith(b);sfx.add();if(BLOCKS[b.dataset.type].container)setActive(b.querySelector('.slot.body'));}changed();},
  onEnd:changed});
}
initSlot(root);
function setActive(slot){
 if(!slot||!slot.isConnected)slot=root;
 $$('.slot.active',ws).forEach(s=>s.classList.remove('active'));slot.classList.add('active');activeSlot=slot;
 $('#codePanel').classList.toggle('nested',slot!==root);if(slot===root){$('#targetPill').textContent='Ekleme yeri: Ana program';$('#btnUp').classList.add('d-none');}
 else{const t=slot.closest('.blk').dataset.type,name=t==='repeat'?'Tekrarla':t==='while'?'Hedefe kadar':t==='forever'?'Sürekli':'Eğer';
  $('#targetPill').textContent='Ekleme yeri: '+name+(slot.classList.contains('else')?' → değilse':' → içi');$('#btnUp').classList.remove('d-none');}
}
setActive(root);
$('#btnUp').onclick=()=>{const b=activeSlot.closest('.blk');setActive(b?b.parentElement:root);sfx.click();};
ws.addEventListener('click',e=>{
 if(running)return;
 const del=e.target.closest('.blk-del');
 if(del){const b=del.closest('.blk'),wasActive=b.contains(activeSlot);b.style.transform='scale(.8)';b.style.opacity='0';sfx.del();setTimeout(()=>{const p=b.parentElement;b.remove();if(wasActive)setActive(p);changed();},150);return;}
 const sb=e.target.closest('.stepper button');
 if(sb){const st=sb.parentElement,v=st.querySelector('.val');v.value=clamp((Math.round(+v.value)||0)+(+sb.dataset.d)*(+st.dataset.step),+st.dataset.min,+st.dataset.max);fixVal(v);sfx.click();changed();return;}
 if(sb){const st=sb.parentElement,v=st.querySelector('.val');v.textContent=clamp(+v.textContent+(+sb.dataset.d)*(+st.dataset.step),+st.dataset.min,+st.dataset.max);sfx.click();changed();return;}
 if(e.target.closest('select,.stepper,input'))return;
 const head=e.target.closest('.blk-head');
 if(head){const b=head.parentElement;setActive(b.classList.contains('container')?b.querySelector(':scope>.slot.body'):b.parentElement);return;}
 const mid=e.target.closest('.blk-mid');if(mid){setActive(mid.parentElement.querySelector(':scope>.slot.else'));return;}
 setActive(e.target.closest('.slot')||root);
});
function fixVal(v){const st=v.parentElement;let x=Math.round(+v.value);if(isNaN(x))x=+st.dataset.min;x=clamp(x,+st.dataset.min,+st.dataset.max);v.value=x;v.style.setProperty('--w',String(x).length);const sec=st.parentElement.querySelector('.sec');if(sec)sec.textContent='= '+(x/1000).toLocaleString('tr')+' sn';}
ws.addEventListener('input',e=>{const v=e.target.closest('input.val');if(v){v.style.setProperty('--w',Math.max(1,v.value.length));const sec=v.parentElement.parentElement.querySelector('.sec');if(sec&&v.value)sec.textContent='= '+((+v.value)/1000).toLocaleString('tr')+' sn';}});
ws.addEventListener('change',e=>{const iv=e.target.closest('input.val');if(iv)fixVal(iv);const o=e.target.closest('select.op');if(o){const nv=o.parentElement.querySelector('input.numv');if(nv)nv.style.display=o.value[0]==='='?'none':'';}const s=e.target.closest('select.color');if(s)s.previousElementSibling.style.background=COLORS[s.value][1];changed();});
let saveT;
function changed(){
 const ns=parse(root);updateInfo(ns);
 if(!$('#codeView').classList.contains('d-none'))renderCode(ns);
 const st=S(),k=progKey();clearTimeout(saveT);if(!DEMO&&!LDEMO&&!LES)saveT=setTimeout(()=>{if(st){st.progs[k]=toSpec(ns);save();}},300);
 $$('.blk.error',ws).forEach(b=>b.classList.remove('error'));
}
function renderPalette(types){
 const pal=$('#palette');
 pal.innerHTML=types.map(t=>{const d=BLOCKS[t];return `<div class="pal-item cat-${d.cat}" data-type="${t}"><i class="bi ${d.icon}"></i>${d.palLabel||d.label}</div>`}).join('');
 if(pal._s)pal._s.destroy();
 pal._s=new Sortable(pal,{group:{name:'prog',pull:'clone',put:false},sort:false,delay:180,delayOnTouchOnly:true,animation:150});
}
$('#palette').addEventListener('click',e=>{
 const it=e.target.closest('.pal-item');if(!it||running)return;
 if(!activeSlot||!activeSlot.isConnected)setActive(root);
 const b=makeBlock(it.dataset.type);activeSlot.appendChild(b);sfx.add();
 if(BLOCKS[b.dataset.type].container)setActive(b.querySelector('.slot.body'));
 b.scrollIntoView({block:'nearest',behavior:'smooth'});changed();
});

/* ================= Code view ================= */
function gen(ns,ind=''){
 return ns.map(n=>{const i2=ind+'  ',b=x=>x&&x.length?gen(x,i2)+'\n':'';
  switch(n.t){
   case 'move':return ind+'<span class="fn">ileriGit</span>();';
   case 'left':return ind+'<span class="fn">solaDön</span>();';
   case 'right':return ind+'<span class="fn">sağaDön</span>();';
   case 'repeat':return `${ind}<span class="kw">for</span> (<span class="kw">let</span> i = <span class="num">0</span>; i &lt; <span class="num">${n.n}</span>; i++) {\n${b(n.body)}${ind}}`;
   case 'while':return `${ind}<span class="kw">while</span> (!<span class="fn">hedefteMi</span>()) {\n${b(n.body)}${ind}}`;
   case 'ifelse':return `${ind}<span class="kw">if</span> (<span class="fn">${CONDF[n.cond]}</span>()) {\n${b(n.body)}${ind}} <span class="kw">else</span> {\n${b(n.else)}${ind}}`;
   case 'fwd':return `${ind}<span class="fn">ileri</span>(<span class="num">${n.n}</span>);`;
   case 'tr':return `${ind}<span class="fn">sağaDön</span>(<span class="num">${n.angle}</span>);`;
   case 'tl':return `${ind}<span class="fn">solaDön</span>(<span class="num">${n.angle}</span>);`;
   case 'color':return `${ind}<span class="fn">kalemRengi</span>(<span class="str">"${COLORS[n.color][0]}"</span>);`;
   case 'penup':return ind+'<span class="fn">kalemiKaldır</span>();';
   case 'pendown':return ind+'<span class="fn">kalemiİndir</span>();';
   case 'uturn':return ind+'<span class="fn">geriDön</span>();';
   case 'lrand':return ind+'<span class="fn">rastgeleAçıkYöneDön</span>();';
   case 'lmark':return ind+'<span class="fn">işaretBırak</span>();';
   case 'lmin':return ind+'<span class="fn">enAzİşaretliYöneDön</span>();';
   case 'lmap':return ind+'<span class="fn">duvarlarıÖlç</span>(); <span style="color:#94a3b8">// sayılar yeniden hesaplanır</span>';
   case 'lflood':return ind+'<span class="fn">enKüçükSayıyaDön</span>();';
  }}).join('\n');
}
function renderCode(ns){if(mode==='arm'){$('#codeView').innerHTML=genArm(ns);return;}if(mode==='robo'){$('#codeView').innerHTML=genArduino(ns);return;}if(mode==='arac'){$('#codeView').innerHTML=genArac(ns);return;}$('#codeView').innerHTML='<span style="color:#94a3b8">// Bloklarının JavaScript karşılığı</span>\n'+(gen(ns)||'<span style="color:#94a3b8">// Henüz blok yok</span>');}
$('#btnCode').onclick=()=>{const cv=$('#codeView');cv.classList.toggle('d-none');if(!cv.classList.contains('d-none'))renderCode(parse(root));sfx.click();};
$('#btnClear').onclick=()=>{if(running)return;root.innerHTML='';setActive(root);changed();sfx.del();setStatus('info','Program temizlendi.');};

/* ================= Status / info ================= */
const ICONS={info:'bi-info-circle-fill',ok:'bi-check-circle-fill',err:'bi-exclamation-triangle-fill',run:'bi-cpu-fill',hint:'bi-lightbulb-fill'};
let stT=0;
function setStatus(type,html){const s=$('#status');s.className='status mt-2 '+(type==='info'?'':type);s.innerHTML=`<i class="bi ${ICONS[type]}"></i><span>${html}</span>`;
 clearTimeout(stT);if(document.body.classList.contains('phone')&&type!=='run')stT=setTimeout(()=>s.classList.add('gone'),type==='err'?9000:type==='hint'?7000:4500);}
$('#status').addEventListener('click',()=>$('#status').classList.add('gone'));
function updateInfo(ns){
 const c=countBlocks(ns||parse(root)),it=curItem(),chips=[];
 if(mode==='maze'||(mode==='lab'&&!it.race)){chips.push(`<span class="chip-info"><i class="bi bi-boxes"></i> Blok: ${c} / hedef ${it.best}</span>`);
  if(M&&M.stars.size)chips.push(`<span class="chip-info"><i class="bi bi-star-fill text-warning"></i> ${R?R.got.size:0} / ${M.stars.size}</span>`);}
 else{chips.push(`<span class="chip-info"><i class="bi bi-boxes"></i> Blok: ${c}${it.best?' / hedef '+it.best:''}</span>`);
  if(it.prog)chips.push(`<button class="chip-info" id="ghostT"><i class="bi ${ghostOn?'bi-eye-fill':'bi-eye-slash'}"></i> Hedef şekil</button>`);}
 if(mode==='arac')chips.unshift('<span class="chip-info"><i class="bi bi-flag-fill"></i> Test Alanı</span>');
 if(it.pts)chips.push(`<span class="chip-info"><i class="bi bi-coin text-warning"></i> ${it.pts} puan</span>`);
 chips.push(`<span class="concept ${CC[it.concept]}">${it.concept}</span>`);
 if(mode==='robo'||mode==='arac')updateChecklist();
 $('#infoChips').innerHTML=chips.join('');$('#infoChips').classList.toggle('has-ghost',!!it.prog);
 $('#cpCount').innerHTML=`<i class="bi bi-boxes"></i> ${c}${mode==='maze'||it.best?' / '+it.best:''}`;
 const g=$('#ghostT');if(g)g.onclick=()=>{ghostOn=!ghostOn;updateInfo();rebuild3d();draw();};
 const st=S(),h=st?(st.hints[progKey()]||0):0;$('#hintLbl').textContent=h?`İpucu (${h}/2)`:'İpucu';
}
function refreshWho(){
 const st=S();
 $('#whoName').textContent=st?st.name:'Öğrenci seç';$('#whoAv').textContent=st?(st.name.trim()[0]||'?').toLocaleUpperCase('tr'):'?';
 $('#whoPts').textContent=st?st.points+' puan':'';$('#tBadge').classList.toggle('d-none',!teacher);
 $('#sTeacherLbl').textContent=teacher?'Öğretmen paneli':'Öğretmen girişi';
}

/* ================= Arena / kod paneli ================= */
const use3=()=>P.settings.view3d&&!!three;
let VIEW={x:0,y:0,z:1};
const isPhone=()=>Math.min(innerWidth,innerHeight)<500||innerWidth<600;
const curDock=()=>{if(isPhone())return innerHeight>innerWidth?'bottom':'right';const d=P.settings.dock||'auto';if(d!=='auto')return d;return (innerWidth<700&&innerHeight>innerWidth)?'bottom':'right';};
const autoBz=()=>innerWidth<420?.78:innerWidth<768?.88:1;
const arena=$('#arena'),panel=$('#codePanel');
let FIT={W:400,H:400,x:8,y:60,w:300,h:300,fitR:0,top:60,bot:50,dpr:1};
function computeFit(){
 const ph=document.body.classList.contains('phone'),W=arena.clientWidth||400,H=arena.clientHeight||400,op=ph?1:P.settings.cpo,dock=curDock(),hid=arena.classList.contains('cp-hidden');
 const k=clamp((op-.35)/.5,0,1),pw=hid?0:(dock==='bottom'?panel.offsetHeight:panel.offsetWidth),off=Math.round(pw*k),R=document.documentElement.style;
 R.setProperty('--hudr',(dock==='right'?pw:0)+'px');R.setProperty('--hudl',(dock==='left'?pw:0)+'px');R.setProperty('--hudb',(dock==='bottom'?pw:0)+'px');
 const offL=dock==='left'?off:0,offR=dock==='right'?off:0,offB=dock==='bottom'?off:0;
 const top=($('#hudTop').offsetHeight||50)+(ph?12:18),bot=($('#hudBottom').offsetHeight||40)+(ph?10:16)+offB;
 FIT={W,H,fitR:offR,offL,top,bot,x:10+offL,y:top,w:Math.max(80,W-offL-offR-20),h:Math.max(60,H-top-bot),dpr:FIT.dpr};
}
function applyView(){const d=FIT.dpr,cx=(FIT.x+FIT.w/2)*d,cy=(FIT.y+FIT.h/2)*d,z=VIEW.z;ctx.setTransform(z,0,0,z,cx*(1-z)+VIEW.x*d,cy*(1-z)+VIEW.y*d);}
function toWorld(ex,ey){const d=FIT.dpr,cx=(FIT.x+FIT.w/2)*d,cy=(FIT.y+FIT.h/2)*d,z=VIEW.z,ux=(ex*d-(cx*(1-z)+VIEW.x*d))/z,uy=(ey*d-(cy*(1-z)+VIEW.y*d))/z,{k,bx,by}=mode==='arac'?aracXform():roboXform();return{x:(ux-bx)/k,y:(uy-by)/k};}
function resetView(){VIEW={x:0,y:0,z:1};if(three){three.zoom=1;three.pan=mode==='arm'?{x:0,y:1.4,z:-1.3}:{x:0,y:0,z:0};camI=0;Object.assign(three.orbit,CAMS[0]);}draw();}
function sizeCanvas(){
 const u=use3();
 $('#stage').classList.toggle('d-none',u);$('#stage3d').classList.toggle('d-none',!u);$('#btnCam').classList.toggle('d-none',!u);
 $$('#viewSeg button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='3')===u));$$('#viewSeg2 button').forEach(b=>b.classList.toggle('active',(b.dataset.v==='3')===P.settings.view3d));
 if(screen!=='game')return;
 document.documentElement.style.setProperty('--navh',($('.app-nav').offsetHeight||60)+'px');
 computeFit();
 if(u){three.r.setSize(FIT.W,FIT.H,false);three.cam.aspect=FIT.W/FIT.H;fitCamera();}
 else{const dpr=Math.min(window.devicePixelRatio||1,2.5);FIT.dpr=dpr;canvas.width=Math.round(FIT.W*dpr);canvas.height=Math.round(FIT.H*dpr);draw();}
}
new ResizeObserver(()=>sizeCanvas()).observe(arena);
addEventListener('orientationchange',()=>setTimeout(sizeCanvas,300));
function applyPanel(){
 const s=P.settings,ph=isPhone();document.body.classList.toggle('phone',ph);placePanelParts(ph);const dock=curDock();arena.classList.toggle('dock-left',dock==='left');
 $('#cpClose i').className='bi '+(dock==='bottom'?'bi-chevron-double-down':dock==='left'?'bi-chevron-double-left':'bi-chevron-double-right');arena.classList.toggle('dock-bottom',dock==='bottom');
 $('#cpDock i').className='bi '+(dock==='bottom'?'bi-window-dock':dock==='left'?'bi-layout-sidebar':'bi-layout-sidebar-reverse');
 arena.style.setProperty('--bz',s.bz||autoBz());$('#bzVal').textContent=Math.round((s.bz||autoBz())*100)+'%';
 if(s.cph)arena.style.setProperty('--cph',(s.cph*100).toFixed(1)+'%');else arena.style.removeProperty('--cph');
 arena.style.setProperty('--cpo',ph?1:s.cpo);$('#cpOp').value=Math.round(s.cpo*100);
 const hideP=!s.cpOpen||arena.classList.contains('race');arena.classList.toggle('cp-hidden',hideP);$('#cpMini').classList.toggle('d-none',!hideP);$('#cpFade').classList.toggle('on',!!s.autoFade);
 if(s.cpw)arena.style.setProperty('--cpw',(s.cpw*100).toFixed(1)+'%');else if(ph)arena.style.setProperty('--cpw','52%');else arena.style.removeProperty('--cpw');
}
/* Telefonda sekmeler ve yakınlaştırma panel başlığına taşınır: her şey tek satırda */
function placePanelParts(ph){const head=$('.cp-head'),tabs=$('#cpTabs'),bz=$('.bz'),cnt=$('#cpCount');if(placePanelParts.ph===ph)return;placePanelParts.ph=ph;
 if(ph){cnt.after(tabs);tabs.after(cnt);head.insertBefore(bz,$('#btnCode'));}else{head.after(tabs);$('.cp-target').append(bz);}}
$('#cpOp').oninput=e=>{P.settings.cpo=+e.target.value/100;applyPanel();sizeCanvas();};
$('#cpOp').onchange=()=>{save();sfx.click();};
$('#cpFade').onclick=()=>{P.settings.autoFade=!P.settings.autoFade;save();applyPanel();sfx.click();setStatus('info',P.settings.autoFade?'Program çalışırken kod paneli saydamlaşacak.':'Çalışırken saydamlaşma kapalı.');};
$('#cpClose').onclick=()=>{P.settings.cpOpen=false;save();applyPanel();sfx.click();setTimeout(sizeCanvas,280);};
$('#cpOpen').onclick=()=>{P.settings.cpOpen=true;save();applyPanel();sfx.click();setTimeout(sizeCanvas,280);};
{let rs=null;const h=$('#cpResize');
 h.addEventListener('pointerdown',e=>{rs={x:e.clientX,y:e.clientY,w:panel.offsetWidth,h:panel.offsetHeight};h.setPointerCapture(e.pointerId);e.preventDefault();});
 h.addEventListener('pointermove',e=>{if(!rs)return;const W=arena.clientWidth,H=arena.clientHeight,z=P.settings.zoom||1,dock=curDock();
  if(dock==='bottom'){const hh=clamp(rs.h-(e.clientY-rs.y)/z,150,H-110);P.settings.cph=hh/H;}
  else{const w=clamp(rs.w+(dock==='left'?1:-1)*(e.clientX-rs.x)/z,190,W-80);P.settings.cpw=w/W;}applyPanel();sizeCanvas();});
 const end=()=>{if(rs){rs=null;save();}};h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);
 h.addEventListener('dblclick',()=>{P.settings.cpw=null;P.settings.cph=null;save();applyPanel();sizeCanvas();});}
$('#cpDock').onclick=()=>{const order=['right','bottom','left'],d=curDock();P.settings.dock=order[(order.indexOf(d)+1)%3];save();applyPanel();sfx.click();setTimeout(sizeCanvas,60);
 setStatus('info','Kod paneli '+({right:'sağa',bottom:'alta',left:'sola'})[P.settings.dock]+' taşındı. Kenarındaki tutamaçtan büyütüp küçültebilirsin.');};
const setBz=dz=>{P.settings.bz=+clamp((P.settings.bz||autoBz())+dz,.55,1.5).toFixed(2);save();applyPanel();sfx.click();};
$('#bzDown').onclick=()=>setBz(-.1);$('#bzUp').onclick=()=>setBz(.1);$('#bzVal').onclick=()=>{P.settings.bz=null;save();applyPanel();};
$('#cpScroll').addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();setBz(e.deltaY>0?-.05:.05);},{passive:false});
addEventListener('resize',()=>{applyPanel();});
$('#btnCenter').onclick=()=>{resetView();sfx.click();};
/* 2B sahnede sürükleyerek kaydırma, iki parmakla / tekerlekle yakınlaştırma; robotikte parça taşıma ve kablolama */
{const pts=new Map();let pinch=null,drag=null;
 const loc=e=>{const r=canvas.getBoundingClientRect(),q=canvas.clientWidth/(r.width||1);return{x:(e.clientX-r.left)*q,y:(e.clientY-r.top)*q};};
 const pd=()=>{const[a,b]=[...pts.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};};
 const hitPart=w=>{for(let i=PARTSL.length-1;i>=0;i--){const p=PARTSL[i],t=termPos(p);if(Math.hypot(w.x-t.x,w.y-t.y)<20)return{p,term:1};if(Math.abs(w.x-p.x)<46&&Math.abs(w.y-p.y)<46)return{p};}return null;};
 const hitPin=w=>{let best=null,bd=18;[...PINS_D,...PINS_A].forEach(q=>{const o=pinPos(q),d=Math.hypot(w.x-o.x,w.y-o.y);if(d<bd){bd=d;best=q;}});return best;};
 canvas.addEventListener('pointerdown',e=>{const l=loc(e);pts.set(e.pointerId,l);try{canvas.setPointerCapture(e.pointerId);}catch(_){}
  if(pts.size===2){const m=pd();pinch={d:m.d,z:VIEW.z,x:m.x,y:m.y,vx:VIEW.x,vy:VIEW.y};if(drag&&drag.kind==='press')drag.p.down=false;drag=null;wireDrag=null;return;}
  if(mode==='robo'){const w=toWorld(l.x,l.y),h=hitPart(w);
   if(h&&h.term&&!running){rbFreeze=true;wireDrag={part:h.p,cur:w};drag={kind:'wire'};return;}
   if(h){const p=h.p;if(p.type==='button'){p.down=true;sfx.click();drag={kind:'press',p,sx:l.x,sy:l.y};return;}rbFreeze=true;drag={kind:'move',p,ox:w.x-p.x,oy:w.y-p.y,sx:l.x,sy:l.y,moved:false};return;}}
  if(mode==='arac'&&lineDrawOn&&AL().world.draw&&!running&&!DEMO){const W=AL().world,w=toWorld(l.x,l.y),cl=q=>[clamp(q.x,22,W.w-22),clamp(q.y,22,W.h-22)];
   if(w.x>-20&&w.y>-20&&w.x<W.w+20&&w.y<W.h+20){const e0=DRAWL[DRAWL.length-1];if(!(e0&&Math.hypot(w.x-e0[0],w.y-e0[1])<30))DRAWL=[cl(w)];drag={kind:'line',cl};lineCum();draw();return;}}
  drag={kind:'pan',x:l.x,y:l.y,vx:VIEW.x,vy:VIEW.y,sx:l.x,sy:l.y};});
 canvas.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const l=loc(e);pts.set(e.pointerId,l);
  if(pinch&&pts.size===2){const m=pd();VIEW.z=clamp(pinch.z*m.d/Math.max(1,pinch.d),.5,3.5);VIEW.x=pinch.vx+(m.x-pinch.x);VIEW.y=pinch.vy+(m.y-pinch.y);draw();return;}
  if(!drag)return;
  if(drag.kind==='pan'){VIEW.x=drag.vx+(l.x-drag.x);VIEW.y=drag.vy+(l.y-drag.y);draw();}
  else if(drag.kind==='move'){if(Math.hypot(l.x-drag.sx,l.y-drag.sy)>6)drag.moved=true;if(drag.moved){const w=toWorld(l.x,l.y);drag.p.x=clamp(w.x-drag.ox,50,950);drag.p.y=clamp(w.y-drag.oy,60,650);draw();}}
  else if(drag.kind==='wire'){wireDrag.cur=toWorld(l.x,l.y);draw();}
  else if(drag.kind==='line'){const q=drag.cl(toWorld(l.x,l.y)),e0=DRAWL[DRAWL.length-1];if(Math.hypot(q[0]-e0[0],q[1]-e0[1])>=4){DRAWL.push(q);lineCum();draw();}}});
 const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(!drag||pts.size)return;const d=drag;drag=null;rbFreeze=false;
  if(d.kind==='press'){d.p.down=false;}
  else if(d.kind==='line'){DRAWL=smoothLine(DRAWL);if(DRAWL.length<2)DRAWL=[];saveLine();resetVeh();updateChecklist();renderTelem();const L=Math.round(lineLen());
   if(L>=300){sfx.star();setStatus('ok',`Çizgin ${L} cm. Harika! Şimdi kodu yaz ve <b>Çalıştır</b>’a bas. (Çizgiyi uzatmak için kırmızı uçtan devam edebilirsin.)`);}else{sfx.pen();setStatus('hint',`Çizgin ${L} cm. En az 300 cm olmalı: kırmızı BİTİŞ ucundan çizmeye devam et.`);}}
  else if(d.kind==='move'){if(!d.moved){const p=d.p;if(p.type==='switch'){p.on=!p.on;sfx.click();renderEnv();}selPart=p;renderDevre();if(!p.pin){setTab('devre');}}saveCircuit();draw();}
  else if(d.kind==='wire'){const p=wireDrag.part,pin=hitPin(wireDrag.cur);wireDrag=null;
   if(pin){const need=PARTS[p.type].pins;if(pinKind(pin)!==need){sfx.err();setStatus('err',need==='ana'?`${escH(p.name)} yalnızca analog pinlere (A0–A5) bağlanır.`:`${escH(p.name)} yalnızca dijital pinlere (D2–D13) bağlanır.`);}
    else if(PARTSL.some(x=>x!==p&&x.pin===pin)){sfx.err();setStatus('err',`${pin} pini dolu. Başka bir pin seç.`);}
    else{p.pin=pin;sfx.add();setStatus('ok',`${escH(p.name)} → ${pin} pinine bağlandı.`);circuitChanged();}}
   draw();}};
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 canvas.addEventListener('wheel',e=>{e.preventDefault();VIEW.z=clamp(VIEW.z*(e.deltaY>0?.9:1.1),.5,3.5);draw();},{passive:false});
 canvas.addEventListener('dblclick',()=>{if(mode!=='robo')resetView();});}
$('#hudTitle').onclick=()=>{$('#hudTitle').classList.toggle('open');setTimeout(sizeCanvas,30);};

function draw(){if(!canvas.width||use3()||screen!=='game')return;if(mode==='arm'){drawArm();return;}(mode==='maze'||mode==='lab')?drawMaze():mode==='draw'?drawTurtle():mode==='robo'?drawRobo():drawArac();}
function tween(dur,fn){return new Promise(res=>{const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/dur),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;fn(e);draw();if(p<1&&!stopFlag)requestAnimationFrame(f);else{fn(1);draw();res();}};requestAnimationFrame(f);});}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function starPath(c,cx,cy,R1,R2){c.beginPath();for(let i=0;i<10;i++){const q=i%2?R2:R1,a=-Math.PI/2+i*Math.PI/5;c.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}c.closePath();}
function stageBg(){
 const th=TH(),W=canvas.width,H=canvas.height,g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,th.dark?th.bg[1]:th.stage);g.addColorStop(1,th.dark?th.bg[0]:th.bg[0]);
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle=th.dark?'rgba(255,255,255,.06)':'rgba(99,102,241,.10)';const d=FIT.dpr,st=22*d;
 for(let x=st/2;x<W;x+=st)for(let y=st/2;y<H;y+=st){ctx.beginPath();ctx.arc(x,y,1.3*d,0,7);ctx.fill();}
}

/* ================= Karakterler ================= */
const CHARS=[
 {id:'robot',name:'Robot',rot:1},{id:'araba',name:'Araba',rot:1},{id:'kiz',name:'Kız',rot:0},{id:'erkek',name:'Erkek',rot:0},
 {id:'top',name:'Top',rot:1},{id:'kedi',name:'Robot Kedi',rot:0},{id:'kopek',name:'Köpek',rot:0},{id:'penguen',name:'Penguen',rot:0},
 {id:'ufo',name:'UFO',rot:1},{id:'kaplumbaga',name:'Kaplumbağa',rot:1},
];
const curChar=()=>CHARS.find(c=>c.id===P.settings.char)||CHARS[0];
function face2(c,k,skinCheek=true){
 c.fillStyle='#1e293b';c.beginPath();c.arc(k*.02,-k*.19,k*.024,0,7);c.arc(k*.1,-k*.19,k*.024,0,7);c.fill();
 c.fillStyle='#fff';c.beginPath();c.arc(k*.028,-k*.198,k*.008,0,7);c.arc(k*.108,-k*.198,k*.008,0,7);c.fill();
 c.strokeStyle='#9f1239';c.lineWidth=k*.018;c.lineCap='round';c.beginPath();c.arc(k*.06,-k*.14,k*.04,.2,Math.PI-.2);c.stroke();
 if(skinCheek){c.fillStyle='rgba(244,114,182,.55)';c.beginPath();c.arc(-k*.03,-k*.13,k*.025,0,7);c.arc(k*.14,-k*.13,k*.022,0,7);c.fill();}
}
const D2={
 robot(c,s,th){
  c.fillStyle='#1f2937';rr(c,-s*.26,-s*.4,s*.44,s*.11,s*.05);c.fill();rr(c,-s*.26,s*.29,s*.44,s*.11,s*.05);c.fill();
  const g=c.createLinearGradient(-s*.3,-s*.3,s*.3,s*.3);g.addColorStop(0,th.a[1]);g.addColorStop(1,th.a[0]);rr(c,-s*.32,-s*.31,s*.62,s*.62,s*.17);c.fillStyle=g;c.fill();
  c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=s*.04;c.lineCap='round';c.beginPath();c.moveTo(-s*.32,0);c.lineTo(-s*.42,0);c.stroke();c.fillStyle='#f472b6';c.beginPath();c.arc(-s*.44,0,s*.055,0,7);c.fill();
  rr(c,s*.02,-s*.22,s*.24,s*.44,s*.08);c.fillStyle='#0f172a';c.fill();
  c.fillStyle='#22d3ee';c.beginPath();c.arc(s*.15,-s*.1,s*.05,0,7);c.arc(s*.15,s*.1,s*.05,0,7);c.fill();
 },
 araba(c,s,th){
  c.fillStyle='#111827';[[-.28,-.29],[.14,-.29],[-.28,.21],[.14,.21]].forEach(([x,y])=>{rr(c,x*s,y*s,s*.16,s*.08,s*.03);c.fill();});
  const g=c.createLinearGradient(0,-s*.25,0,s*.25);g.addColorStop(0,th.a[1]);g.addColorStop(1,th.a[0]);rr(c,-s*.4,-s*.24,s*.8,s*.48,s*.13);c.fillStyle=g;c.fill();
  c.fillStyle='rgba(15,23,42,.85)';rr(c,s*.04,-s*.18,s*.14,s*.36,s*.06);c.fill();rr(c,-s*.28,-s*.16,s*.1,s*.32,s*.05);c.fill();
  c.fillStyle='rgba(255,255,255,.3)';rr(c,-s*.16,-s*.17,s*.18,s*.34,s*.06);c.fill();c.fillStyle='rgba(255,255,255,.85)';c.fillRect(-s*.4,-s*.025,s*.8,s*.05);
  c.fillStyle='#fde047';c.beginPath();c.arc(s*.36,-s*.15,s*.045,0,7);c.arc(s*.36,s*.15,s*.045,0,7);c.fill();
  c.fillStyle='#ef4444';c.fillRect(-s*.41,-s*.19,s*.035,s*.08);c.fillRect(-s*.41,s*.11,s*.035,s*.08);
 },
 top(c,s,th,o){
  c.rotate(o.roll||0);const r=s*.28,g=c.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r);g.addColorStop(0,'#fff');g.addColorStop(1,'#cbd5e1');
  c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();
  c.fillStyle='#111827';const pent=(x,y,q,rot)=>{c.beginPath();for(let i=0;i<5;i++){const a=rot+i*Math.PI*2/5;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.fill();};
  pent(0,0,r*.32,-Math.PI/2);for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5+Math.PI/5;pent(Math.cos(a)*r*.95,Math.sin(a)*r*.95,r*.3,a);}
  c.restore();c.strokeStyle='#334155';c.lineWidth=s*.02;c.beginPath();c.arc(0,0,r,0,7);c.stroke();
 },
 ufo(c,s,th,o){
  const t=o.t||0;c.fillStyle='rgba(253,224,71,.18)';c.beginPath();c.arc(0,0,s*.42,0,7);c.fill();
  const g=c.createRadialGradient(-s*.1,-s*.1,s*.05,0,0,s*.36);g.addColorStop(0,'#f1f5f9');g.addColorStop(1,'#64748b');c.fillStyle=g;c.beginPath();c.arc(0,0,s*.35,0,7);c.fill();
  for(let i=0;i<8;i++){const a=i*Math.PI/4+t;c.fillStyle=(i+Math.floor(t*4))%2?th.a[0]:'#fde047';c.beginPath();c.arc(Math.cos(a)*s*.27,Math.sin(a)*s*.27,s*.04,0,7);c.fill();}
  const d=c.createRadialGradient(-s*.05,-s*.05,s*.02,0,0,s*.17);d.addColorStop(0,'#cffafe');d.addColorStop(1,'#22d3ee');c.fillStyle=d;c.beginPath();c.arc(0,0,s*.17,0,7);c.fill();
  c.fillStyle='#4ade80';c.beginPath();c.arc(0,0,s*.08,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(s*.04,-s*.03,s*.018,0,7);c.arc(s*.04,s*.03,s*.018,0,7);c.fill();
  c.fillStyle='#ef4444';c.beginPath();c.moveTo(s*.44,0);c.lineTo(s*.36,-s*.06);c.lineTo(s*.36,s*.06);c.fill();
 },
 kaplumbaga(c,s){
  c.rotate(Math.PI/2);c.scale(s/46,s/46);
  c.fillStyle='#16a34a';[[-11,-8],[11,-8],[-11,9],[11,9]].forEach(([x,y])=>{c.beginPath();c.ellipse(x,y,5,4,0,0,7);c.fill();});
  c.beginPath();c.ellipse(0,-17,5.5,6.5,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-2.2,-19,1.6,0,7);c.arc(2.2,-19,1.6,0,7);c.fill();
  c.beginPath();c.ellipse(0,0,12,14,0,0,7);c.fillStyle='#65a30d';c.fill();c.lineWidth=2;c.strokeStyle='#365314';c.stroke();
  c.strokeStyle='rgba(54,83,20,.6)';c.lineWidth=1.2;c.beginPath();c.moveTo(-6,-7);c.lineTo(6,-7);c.lineTo(9,2);c.lineTo(0,9);c.lineTo(-9,2);c.closePath();c.stroke();
 },
 kiz(c,k,th){
  const skin='#fcd9b6';c.fillStyle=skin;c.fillRect(-k*.07,k*.16,k*.05,k*.12);c.fillRect(k*.02,k*.16,k*.05,k*.12);
  c.fillStyle='#7c2d12';rr(c,-k*.09,k*.26,k*.08,k*.045,k*.02);c.fill();rr(c,k*.01,k*.26,k*.08,k*.045,k*.02);c.fill();
  c.fillStyle=th.a[2];c.beginPath();c.moveTo(-k*.09,-k*.05);c.lineTo(k*.09,-k*.05);c.lineTo(k*.18,k*.19);c.lineTo(-k*.18,k*.19);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.5)';c.fillRect(-k*.15,k*.13,k*.3,k*.025);
  c.fillStyle=skin;c.beginPath();c.arc(-k*.15,k*.06,k*.04,0,7);c.arc(k*.15,k*.06,k*.04,0,7);c.fill();
  c.fillStyle='#7c3f1d';c.beginPath();c.arc(-k*.2,-k*.17,k*.07,0,7);c.arc(k*.2,-k*.17,k*.07,0,7);c.fill();
  c.fillStyle=skin;c.beginPath();c.arc(0,-k*.18,k*.16,0,7);c.fill();
  c.fillStyle='#7c3f1d';c.beginPath();c.arc(0,-k*.2,k*.168,Math.PI*1.02,Math.PI*1.98);c.closePath();c.fill();
  c.fillStyle=th.a[0];c.beginPath();c.arc(-k*.08,-k*.35,k*.045,0,7);c.arc(k*.0,-k*.35,k*.045,0,7);c.fill();
  face2(c,k);
 },
 erkek(c,k,th){
  const skin='#f5c9a0';c.fillStyle=skin;c.fillRect(-k*.07,k*.14,k*.05,k*.14);c.fillRect(k*.02,k*.14,k*.05,k*.14);
  c.fillStyle='#1e293b';rr(c,-k*.09,k*.26,k*.08,k*.045,k*.02);c.fill();rr(c,k*.01,k*.26,k*.08,k*.045,k*.02);c.fill();
  c.fillStyle='#1d4ed8';rr(c,-k*.1,k*.07,k*.2,k*.1,k*.03);c.fill();
  c.fillStyle=th.a[0];rr(c,-k*.12,-k*.05,k*.24,k*.15,k*.05);c.fill();
  c.fillStyle=skin;c.beginPath();c.arc(-k*.15,k*.04,k*.04,0,7);c.arc(k*.15,k*.04,k*.04,0,7);c.fill();
  c.beginPath();c.arc(0,-k*.18,k*.16,0,7);c.fill();
  c.fillStyle='#3f2a1d';c.beginPath();c.arc(0,-k*.2,k*.165,Math.PI*1.05,Math.PI*1.95);c.closePath();c.fill();
  c.fillStyle=th.a[2];c.beginPath();c.arc(0,-k*.25,k*.15,Math.PI,0);c.fill();rr(c,0,-k*.27,k*.24,k*.04,k*.02);c.fill();
  face2(c,k,false);
 },
 kedi(c,k,th){
  const m='#cbd5e1',d='#64748b';
  c.strokeStyle=d;c.lineWidth=k*.04;c.lineCap='round';c.beginPath();c.moveTo(-k*.14,k*.12);c.quadraticCurveTo(-k*.3,k*.05,-k*.26,-k*.1);c.stroke();
  c.fillStyle=d;rr(c,-k*.12,k*.2,k*.08,k*.09,k*.03);c.fill();rr(c,k*.04,k*.2,k*.08,k*.09,k*.03);c.fill();
  c.fillStyle=m;rr(c,-k*.15,-k*.04,k*.3,k*.27,k*.09);c.fill();c.fillStyle='#0f172a';c.beginPath();c.arc(0,k*.09,k*.06,0,7);c.fill();c.fillStyle='#22d3ee';c.beginPath();c.arc(0,k*.09,k*.035,0,7);c.fill();
  c.fillStyle=m;c.beginPath();c.moveTo(-k*.15,-k*.26);c.lineTo(-k*.12,-k*.42);c.lineTo(-k*.02,-k*.31);c.fill();c.beginPath();c.moveTo(k*.15,-k*.26);c.lineTo(k*.14,-k*.42);c.lineTo(k*.04,-k*.31);c.fill();
  c.fillStyle='#f9a8d4';c.beginPath();c.moveTo(-k*.12,-k*.3);c.lineTo(-k*.11,-k*.37);c.lineTo(-k*.06,-k*.31);c.fill();
  const g=c.createRadialGradient(-k*.05,-k*.25,k*.03,0,-k*.19,k*.18);g.addColorStop(0,'#f8fafc');g.addColorStop(1,m);c.fillStyle=g;c.beginPath();c.arc(0,-k*.19,k*.17,0,7);c.fill();
  c.fillStyle='#22d3ee';rr(c,k*.0,-k*.25,k*.045,k*.08,k*.02);c.fill();rr(c,k*.09,-k*.25,k*.045,k*.08,k*.02);c.fill();
  c.fillStyle='#f472b6';c.beginPath();c.arc(k*.07,-k*.14,k*.02,0,7);c.fill();
  c.strokeStyle=d;c.lineWidth=k*.012;[[-.1,.15],[.14,.2]].forEach(([x1,x2])=>{c.beginPath();c.moveTo(k*x1,-k*.13);c.lineTo(k*(x1-.1),-k*.15);c.moveTo(k*x2,-k*.13);c.lineTo(k*(x2+.1),-k*.15);c.stroke();});
  c.strokeStyle=d;c.lineWidth=k*.02;c.beginPath();c.moveTo(0,-k*.36);c.lineTo(0,-k*.44);c.stroke();c.fillStyle='#22d3ee';c.beginPath();c.arc(0,-k*.46,k*.03,0,7);c.fill();
 },
 kopek(c,k){
  const f='#c2783c',dk='#7c4a1e',lt='#f5deb3';
  c.strokeStyle=f;c.lineWidth=k*.05;c.lineCap='round';c.beginPath();c.moveTo(-k*.2,k*.0);c.quadraticCurveTo(-k*.32,-k*.08,-k*.28,-k*.2);c.stroke();
  c.fillStyle=f;[-.15,-.06,.06,.15].forEach(x=>{rr(c,k*(x-.03),k*.12,k*.06,k*.16,k*.03);c.fill();});
  c.fillStyle=lt;[-.15,-.06,.06,.15].forEach(x=>{c.beginPath();c.ellipse(k*x,k*.27,k*.04,k*.025,0,0,7);c.fill();});
  c.fillStyle=f;c.beginPath();c.ellipse(-k*.01,k*.06,k*.22,k*.13,0,0,7);c.fill();c.fillStyle=dk;c.beginPath();c.ellipse(-k*.07,k*.0,k*.08,k*.05,0,0,7);c.fill();
  c.fillStyle='#dc2626';rr(c,k*.07,-k*.04,k*.05,k*.13,k*.02);c.fill();
  c.fillStyle=f;c.beginPath();c.arc(k*.17,-k*.13,k*.14,0,7);c.fill();
  c.fillStyle=lt;c.beginPath();c.ellipse(k*.3,-k*.08,k*.08,k*.06,0,0,7);c.fill();
  c.fillStyle='#111827';c.beginPath();c.arc(k*.37,-k*.1,k*.03,0,7);c.fill();c.beginPath();c.arc(k*.22,-k*.17,k*.025,0,7);c.fill();
  c.fillStyle=dk;c.beginPath();c.ellipse(k*.1,-k*.1,k*.05,k*.11,.35,0,7);c.fill();
 },
 penguen(c,k,th){
  c.fillStyle='#f97316';c.beginPath();c.ellipse(-k*.04,k*.28,k*.07,k*.03,0,0,7);c.ellipse(k*.07,k*.28,k*.07,k*.03,0,0,7);c.fill();
  c.fillStyle='#1e293b';c.beginPath();c.ellipse(0,k*.02,k*.18,k*.26,0,0,7);c.fill();
  c.beginPath();c.ellipse(-k*.17,k*.04,k*.05,k*.15,.25,0,7);c.fill();
  c.fillStyle='#f8fafc';c.beginPath();c.ellipse(k*.04,k*.06,k*.12,k*.19,0,0,7);c.fill();
  c.beginPath();c.ellipse(k*.06,-k*.12,k*.09,k*.08,0,0,7);c.fill();
  c.fillStyle=th.a[0];rr(c,-k*.17,-k*.06,k*.32,k*.05,k*.02);c.fill();
  c.fillStyle='#1e293b';c.beginPath();c.arc(k*.08,-k*.15,k*.025,0,7);c.fill();
  c.fillStyle='#f97316';c.beginPath();c.moveTo(k*.14,-k*.13);c.lineTo(k*.25,-k*.1);c.lineTo(k*.14,-k*.08);c.fill();
 },
};
function drawChar2D(c,id,cx,cy,s,a,o={}){
 const th=TH(),ch=CHARS.find(x=>x.id===id)||CHARS[0];
 c.save();c.translate(cx,cy);
 c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(0,s*.3,s*.27,s*.08,0,0,7);c.fill();
 const sc=1+(o.win||0)*.18;c.scale(sc,sc);
 if(ch.rot){c.rotate(a);D2[ch.id](c,s,th,o);}
 else{
  if(!o.noArrow){c.save();c.rotate(a);c.fillStyle=th.a[0];c.globalAlpha=.9;c.beginPath();c.moveTo(s*.48,0);c.lineTo(s*.34,-s*.09);c.lineTo(s*.34,s*.09);c.closePath();c.fill();c.restore();}
  const flip=Math.cos(a)<-.2?-1:1;c.translate(0,-Math.sin((o.mv||0)*Math.PI)*s*.14);c.scale(flip,1);D2[ch.id](c,s,th,o);
 }
 c.restore();
}

/* ================= Maze engine ================= */
const DX=[1,0,-1,0],DY=[0,1,0,-1];
function loadMaze(lv){
 const rows=lv.map.length,cols=Math.max(...lv.map.map(x=>x.length));let start,goal;const stars=new Set();
 const grid=lv.map.map((row,y)=>[...row.padEnd(cols,'#')].map((ch,x)=>{if(ch==='S')start={x,y};if(ch==='G')goal={x,y};if(ch==='*')stars.add(x+','+y);return ch;}));
 M={grid,rows,cols,start,goal,stars,dir:lv.dir};resetRobot();
}
function resetRobot(){if(!M)return;R={x:M.start.x,y:M.start.y,dir:M.dir,dx:M.start.x,dy:M.start.y,da:M.dir*Math.PI/2,got:new Set(),trail:[[M.start.x,M.start.y]],bump:0,pop:null,win:0,mv:0,odo:0};draw();}
const isOpen=(x,y)=>y>=0&&y<M.rows&&x>=0&&x<M.cols&&M.grid[y][x]!=='#';
const sense=c=>{const d=(R.dir+(c==='left'?3:c==='right'?1:0))%4;return isOpen(R.x+DX[d],R.y+DY[d]);};
const atGoal=()=>R.x===M.goal.x&&R.y===M.goal.y;
function drawMaze(){
 if(!M||!R)return;const th=TH(),d=FIT.dpr,rx=FIT.x*d,ry=FIT.y*d,rw=FIT.w*d,rh=FIT.h*d;
 stageBg();applyView();
 const s=Math.min(rw/(M.cols+.3),rh/(M.rows+.3)),ox=rx+(rw-s*M.cols)/2,oy=ry+(rh-s*M.rows)/2;
 ctx.save();ctx.shadowColor='rgba(0,0,0,.28)';ctx.shadowBlur=24*d;ctx.shadowOffsetY=8*d;rr(ctx,ox-s*.12,oy-s*.12,s*M.cols+s*.24,s*M.rows+s*.24,s*.25);ctx.fillStyle=th.wall;ctx.fill();ctx.restore();
 for(let y=0;y<M.rows;y++)for(let x=0;x<M.cols;x++){
  const px=ox+x*s,py=oy+y*s;
  if(M.grid[y][x]==='#'){ctx.fillStyle=th.wall;ctx.fillRect(px,py,s+.5,s+.5);ctx.fillStyle=th.dot;const h=(x*7+y*13)%5;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(px+s*(.2+((h+i*3)%5)*.15),py+s*(.25+i*.25),s*.07,0,7);ctx.fill();}}
  else{ctx.fillStyle=th.path;ctx.fillRect(px,py,s+.5,s+.5);rr(ctx,px+s*.06,py+s*.06,s*.88,s*.88,s*.16);ctx.fillStyle=th.tile;ctx.fill();}
 }
 ctx.fillStyle=th.dark?'rgba(165,180,252,.55)':'rgba(79,70,229,.35)';
 R.trail.forEach(([x,y])=>{ctx.beginPath();ctx.arc(ox+(x+.5)*s,oy+(y+.5)*s,s*.08,0,7);ctx.fill();});
 {const gx=ox+(M.goal.x+.5)*s,gy=oy+(M.goal.y+.5)*s,g=ctx.createRadialGradient(gx,gy,0,gx,gy,s*.5);g.addColorStop(0,'rgba(34,197,94,.6)');g.addColorStop(1,'rgba(34,197,94,0)');ctx.fillStyle=g;ctx.fillRect(gx-s/2,gy-s/2,s,s);
  ctx.strokeStyle=th.dark?'#e2e8f0':'#475569';ctx.lineWidth=s*.06;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(gx-s*.18,gy+s*.32);ctx.lineTo(gx-s*.18,gy-s*.32);ctx.stroke();
  const fw=s*.4,fh=s*.28,cs=fw/4;for(let i=0;i<4;i++)for(let j=0;j<3;j++){ctx.fillStyle=(i+j)%2?'#111827':'#fff';ctx.fillRect(gx-s*.18+i*cs,gy-s*.32+j*(fh/3),cs+.5,fh/3+.5);}}
 M.stars.forEach(k=>{if(R.got.has(k))return;const[x,y]=k.split(',').map(Number);starPath(ctx,ox+(x+.5)*s,oy+(y+.5)*s,s*.3,s*.13);ctx.fillStyle='#fbbf24';ctx.fill();ctx.lineWidth=s*.04;ctx.strokeStyle='#d97706';ctx.stroke();});
 if(R.pop){ctx.strokeStyle=`rgba(251,191,36,${1-R.pop.t})`;ctx.lineWidth=s*.08;ctx.beginPath();ctx.arc(ox+(R.pop.x+.5)*s,oy+(R.pop.y+.5)*s,s*(.2+R.pop.t*.5),0,7);ctx.stroke();}
 if(mode==='lab')drawLab2D(s,ox,oy,th);
 if(mode==='lab'&&LS.race)return;
 const cx=ox+(R.dx+.5)*s+Math.cos(R.da)*R.bump*s,cy=oy+(R.dy+.5)*s+Math.sin(R.da)*R.bump*s;
 drawChar2D(ctx,curChar().id,cx,cy,s,R.da,{mv:R.mv,roll:R.odo*Math.PI*1.2,t:performance.now()/1000,win:R.win});
}
const MD=[650,360,150];
async function opMove(){
 const nx=R.x+DX[R.dir],ny=R.y+DY[R.dir],d=md();
 if(!isOpen(nx,ny)){sfx.crash();await tween(d*.35,e=>R.bump=e*.28);await tween(d*.35,e=>R.bump=.28*(1-e));R.bump=0;throw{type:'crash'};}
 sfx.move();const sx=R.dx,sy=R.dy,o0=R.odo;await tween(d,e=>{R.dx=sx+(nx-sx)*e;R.dy=sy+(ny-sy)*e;R.mv=e;R.odo=o0+e;});R.mv=0;
 R.x=nx;R.y=ny;R.dx=nx;R.dy=ny;R.trail.push([nx,ny]);if(mode==='lab')labAfterMove();
 const k=nx+','+ny;if(M.stars.has(k)&&!R.got.has(k)){R.got.add(k);sfx.star();updateInfo();await tween(260,e=>R.pop={x:nx,y:ny,t:e});R.pop=null;}
 if(atGoal()&&R.got.size===M.stars.size)throw{type:'win'};
}
async function opTurn(dl){sfx.turn();R.dir=(R.dir+dl+4)%4;const a0=R.da,a1=a0+dl*Math.PI/2;await tween(md()*.6*(Math.abs(dl)>1?1.4:1),e=>R.da=a0+(a1-a0)*e);R.da=a1;}

/* --- labirent üretici ve benzetimler --- */
const gOpen=(g,x,y)=>y>=0&&y<g.length&&x>=0&&x<g[0].length&&g[y][x]!=='#';
const rndI=n=>Math.floor(Math.random()*n);
function bfsFrom(g,sx,sy,wallFn){const H=g.length,W=g[0].length,d=[...Array(H)].map(()=>Array(W).fill(Infinity)),q=[[sx,sy]];d[sy][sx]=0;
 for(let i=0;i<q.length;i++){const[x,y]=q[i];for(let k=0;k<4;k++){const nx=x+DX[k],ny=y+DY[k];if(nx<0||ny<0||nx>=W||ny>=H||d[ny][nx]!==Infinity||wallFn(nx,ny))continue;d[ny][nx]=d[y][x]+1;q.push([nx,ny]);}}return d;}
function simWall(g,s,d0,goal,hand){let x=s.x,y=s.y,dir=d0,steps=0;const seen=new Set(),path=[[x,y]],ord=hand>0?[1,0,3,2]:[3,0,1,2];
 while(steps<4000){if(x===goal.x&&y===goal.y)return{ok:true,steps,path};const k=x+','+y+','+dir;if(seen.has(k))return{ok:false,loop:true,steps,path};seen.add(k);
  for(const o of ord){const nd=(dir+o)%4;if(gOpen(g,x+DX[nd],y+DY[nd])){dir=nd;break;}}x+=DX[dir];y+=DY[dir];steps++;path.push([x,y]);}return{ok:false,steps,path};}
function pickMinG(g,x,y,dir,marks){let best=-1,bv=1e9;for(const o of [0,1,3,2]){const nd=(dir+o)%4,nx=x+DX[nd],ny=y+DY[nd];if(!gOpen(g,nx,ny))continue;const v=marks.get(nx+','+ny)||0;if(v<bv){bv=v;best=nd;}}return best<0?dir:best;}
function simMarks(g,s,d0,goal,cap=3000){let x=s.x,y=s.y,dir=d0,steps=0;const marks=new Map(),path=[[x,y]];
 while(steps<cap){if(x===goal.x&&y===goal.y)return{ok:true,steps,path};const k=x+','+y;marks.set(k,(marks.get(k)||0)+1);dir=pickMinG(g,x,y,dir,marks);x+=DX[dir];y+=DY[dir];steps++;path.push([x,y]);}return{ok:false,steps,path};}
function simRandom(g,s,d0,goal,cap=400){let x=s.x,y=s.y,dir=d0,steps=0;const path=[[x,y]];
 while(steps<cap){if(x===goal.x&&y===goal.y)return{ok:true,steps,path};dir=randDir(g,x,y,dir);x+=DX[dir];y+=DY[dir];steps++;path.push([x,y]);}return{ok:false,steps,path};}
function randDir(g,x,y,dir){const o=[0,1,3].map(k=>(dir+k)%4).filter(nd=>gOpen(g,x+DX[nd],y+DY[nd]));return o.length?o[rndI(o.length)]:(dir+2)%4;}
const knownWall=(g,known,x,y)=>x<0||y<0||y>=g.length||x>=g[0].length||(g[y][x]==='#'&&(!known||known.has(x+','+y)));
function floodD(g,goal,known){return bfsFrom(g,goal.x,goal.y,(x,y)=>knownWall(g,known,x,y));}
function senseInto(g,known,x,y){known.add(x+','+y);for(let k=0;k<4;k++)known.add((x+DX[k])+','+(y+DY[k]));}
function pickFloodG(g,dist,known,x,y,dir){let best=-1,bv=Infinity;for(const o of [0,1,3,2]){const nd=(dir+o)%4,nx=x+DX[nd],ny=y+DY[nd];if(knownWall(g,known,nx,ny))continue;const v=dist[ny][nx];if(v<bv){bv=v;best=nd;}}return best<0?dir:best;}
function simFlood(g,s,d0,goal,known=new Set()){let x=s.x,y=s.y,dir=d0,steps=0;const path=[[x,y]];
 while(steps<3000){if(x===goal.x&&y===goal.y)return{ok:true,steps,path,known};senseInto(g,known,x,y);const dist=floodD(g,goal,known);dir=pickFloodG(g,dist,known,x,y,dir);if(!gOpen(g,x+DX[dir],y+DY[dir]))return{ok:false,steps,path};x+=DX[dir];y+=DY[dir];steps++;path.push([x,y]);}return{ok:false,steps,path};}
function shortestPath(g,s,goal){const d=bfsFrom(g,goal.x,goal.y,(x,y)=>!gOpen(g,x,y));if(d[s.y][s.x]===Infinity)return null;const p=[[s.x,s.y]];let x=s.x,y=s.y;
 while(d[y][x]>0){for(let k=0;k<4;k++){const nx=x+DX[k],ny=y+DY[k];if(gOpen(g,nx,ny)&&d[ny][nx]===d[y][x]-1){x=nx;y=ny;break;}}p.push([x,y]);}return p;}
function genLab(cw,ch,kind,nStars){
 for(let at=0;at<80;at++){
  const W=2*cw+1,H=2*ch+1,g=[...Array(H)].map(()=>Array(W).fill('#')),seen=new Set(['0,'+(ch-1)]),st=[[0,ch-1]];g[2*ch-1][1]='.';
  while(st.length){const[x,y]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[x+dx,y+dy,dx,dy]).filter(([a,b])=>a>=0&&b>=0&&a<cw&&b<ch&&!seen.has(a+','+b));
   if(!nb.length){st.pop();continue;}const[a,b,dx,dy]=nb[rndI(nb.length)];seen.add(a+','+b);g[2*y+1+dy][2*x+1+dx]='.';g[2*b+1][2*a+1]='.';st.push([a,b]);}
  const S0={x:1,y:2*ch-1};let G0;
  if(kind==='loops'){let k=Math.round(cw*ch*.22);for(let t=0;t<400&&k>0;t++){const x=1+rndI(W-2),y=1+rndI(H-2);if(g[y][x]==='#'&&((x%2===1&&y%2===0)||(x%2===0&&y%2===1))){g[y][x]='.';k--;}}}
  if(kind==='island'){const cx=Math.floor(cw/2),cy=Math.floor(ch/2),x0=2*(cx-1),x1=2*(cx+2),y0=2*(cy-1),y1=2*(cy+2);
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(x===x0||x===x1||y===y0||y===y1)g[y][x]='.';
   for(let y=2*cy;y<=2*cy+2;y++)for(let x=2*cx;x<=2*cx+2;x++)if(x%2===0&&y%2===0)g[y][x]='#';G0={x:2*cx+1,y:2*cy+1};}
  else{const d=bfsFrom(g,S0.x,S0.y,(x,y)=>g[y][x]==='#');let bd=-1;for(let y=1;y<H;y+=2)for(let x=1;x<W;x+=2)if(d[y][x]>bd&&d[y][x]<Infinity&&(kind!=='loops'||x>=W/2)){bd=d[y][x];G0={x,y};}}
  const dS=bfsFrom(g,S0.x,S0.y,(x,y)=>g[y][x]==='#');if(!G0||dS[G0.y][G0.x]===Infinity||dS[G0.y][G0.x]<6)continue;
  const stars=[];if(nStars){const de=[];for(let y=1;y<H;y+=2)for(let x=1;x<W;x+=2){if((x===S0.x&&y===S0.y)||(x===G0.x&&y===G0.y)||dS[y][x]<4)continue;let n=0;for(let k=0;k<4;k++)if(g[y+DY[k]][x+DX[k]]!=='#')n++;if(n===1)de.push([x,y]);}
   while(de.length&&stars.length<nStars)stars.push(de.splice(rndI(de.length),1)[0]);if(stars.length<nStars)continue;}
  const dir=g[S0.y-1][S0.x]!=='#'?3:0;
  if(kind==='island'){if(simWall(g,S0,dir,G0,1).ok||simWall(g,S0,dir,G0,-1).ok||!simMarks(g,S0,dir,G0).ok)continue;}
  if(kind==='loops'&&!simMarks(g,S0,dir,G0,4000).ok)continue;
  g[S0.y][S0.x]='S';g[G0.y][G0.x]='G';stars.forEach(([x,y])=>g[y][x]='*');
  return{map:g.map(r=>r.join('')),dir};
 }
 return{map:['#######','#S...G#','#######'],dir:0};}

/* --- çalışma durumu --- */
let LS={marks:new Map(),known:new Set(),dist:null,steps:0,seen:new Set(),round:0,fast:false,ver:0,runs:[],cmp:[],phase:'',dec:'',short:'',reduce:[],race:null,pred:null,lim:0},LDEMO=false;
const LL=()=>LABR[cur];
let LES=null;const LC=()=>LES?{...LL(),...LES.cfg}:LL();
const labKnowAll=()=>LC().know!=='seen';
function labDist(){const L=LC();if(L.algo!=='flood')return null;LS.dist=floodD(M.grid,M.goal,labKnowAll()?null:LS.known);return LS.dist;}
function labBorderKnown(){for(let y=0;y<M.rows;y++)for(let x=0;x<M.cols;x++)if(x===0||y===0||x===M.cols-1||y===M.rows-1)LS.known.add(x+','+y);}
function labResetRound(keepKnown){LS.marks=new Map();if(!keepKnown){LS.known=new Set();labBorderKnown();}LS.steps=0;LS.seen=new Set();LS.lim=LC().battery?((shortestPath(M.grid,M.start,M.goal)||[]).length-1):M.rows*M.cols*(LC().algo==='rastgele'?12:6);resetRobot();labDist();LS.ver++;}
function newLabMaze(){const L=LC();let m=genLab(L.size[0],L.size[1],L.kind,L.stars||0);
 if(L.shorten)for(let t=0;t<40;t++){const g=m.map.map(r=>[...r]),S0={x:1,y:g.length-2},G0={};g.forEach((r,y)=>r.forEach((c,x)=>{if(c==='G'){G0.x=x;G0.y=y;}}));const sw=simWall(g,S0,m.dir,G0,-1);if(sw.ok&&(decG(g,sw.path).match(/B/g)||[]).length>=2)break;m=genLab(L.size[0],L.size[1],L.kind,0);}
LS.dist=null;LS.marks=new Map();LS.known=new Set();LS.race=null;loadMaze({map:m.map,dir:m.dir});LS.race=null;labResetRound();if(use3())rebuild3d();draw();renderLabCard();}
const md=()=>mode==='lab'?(LS.fast?55:[430,210,80][speed]):MD[speed];
async function labFace(nd){const rel=(nd-R.dir+4)%4;if(rel===1)await opTurn(1);else if(rel===3)await opTurn(-1);else if(rel===2)await opTurn(2);}
function labAfterMove(){LS.steps++;LS.ver++;if(LS.steps>LS.lim)throw{type:'limit'};renderLabCard();}
function labMark(){const k=R.x+','+R.y;LS.marks.set(k,(LS.marks.get(k)||0)+1);LS.ver++;sfx.pen();R.pop={x:R.x,y:R.y,t:.6};setTimeout(()=>{if(R)R.pop=null;},160);}
function labMap(){senseInto(M.grid,LS.known,R.x,R.y);labDist();LS.ver++;sfx.click();}
const labDet=ns=>!/"t":"(lrand|lmark|lmin|lmap|lflood)"/.test(JSON.stringify(toSpec(ns)));
async function labOnce(ns){try{await exec(ns);return{type:'end'};}catch(e){if(e&&e.type)return e;throw e;}}
async function labRun(ns){const L=LC(),rounds=LDEMO?1:L.rounds||1;LS.runs=[];LS.cmp=[];LS.det=labDet(ns);LS.dec='';LS.short='';LS.reduce=[];LS.phase='';
 for(let r=0;r<rounds;r++){LS.round=r;LS.fast=r>0;
  if(r>0){setStatus('run',`Harika! Şimdi <b>${r+1}. labirent</b> (${r+1}/${rounds}). Algoritman her labirentte çalışmalı…`);sfx.star();await sleep(700);newLabMaze();await sleep(500);}
  else labResetRound();
  LS.phase=L.twoRuns?'kesif':'';renderLabCard();
  const g0=M.grid.map(r=>r.join('')),res=await labOnce(ns);
  if(res.type==='loop'&&L.loopWin)return{type:'labwin',loop:true};
  if(res.type!=='win')return{...res,round:r};
  const sp=shortestPath(M.grid,M.start,M.goal);LS.cmp.push({mine:LS.steps,short:sp?sp.length-1:0,rh:L.cmp?simWall(M.grid,M.start,M.dir,M.goal,1).steps:0});
  if(L.shorten&&!stopFlag)await labShorten();
  if(L.twoRuns&&!stopFlag){const k1=LS.steps;LS.runs.push(k1);setStatus('run','Keşif turu bitti! Robot başa dönüyor, şimdi <b>hız turu</b>…');sfx.star();await sleep(900);
   LS.phase='hiz';labResetRound(true);LS.fast=false;renderLabCard();const r2=await labOnce(ns);if(r2.type!=='win')return{...r2,round:r,phase:'hiz'};LS.runs.push(LS.steps);}
 }
 return{type:'labwin'};}
/* yol kısaltma: kavşak kararları */
function decG(g,trail){let s='';for(let i=1;i<trail.length-1;i++){const[a,b]=trail[i-1],[x,y]=trail[i],[c,d]=trail[i+1];let n=0;for(let k=0;k<4;k++)if(gOpen(g,x+DX[k],y+DY[k]))n++;const din=DX.findIndex((v,k)=>v===x-a&&DY[k]===y-b),dout=DX.findIndex((v,k)=>v===c-x&&DY[k]===d-y);if(n>=3||n===1)s+='SRBL'[(dout-din+4)%4];}return s;}
function labDecisions(trail){let s='';for(let i=1;i<trail.length-1;i++){const[a,b]=trail[i-1],[x,y]=trail[i],[c,d]=trail[i+1];let n=0;for(let k=0;k<4;k++)if(isOpen(x+DX[k],y+DY[k]))n++;
  const din=DX.findIndex((v,k)=>v===x-a&&DY[k]===y-b),dout=DX.findIndex((v,k)=>v===c-x&&DY[k]===d-y),rel=(dout-din+4)%4;if(n>=3||n===1)s+='SRBL'[rel];}return s;}
const RED=[['LBR','B'],['LBS','R'],['LBL','S'],['SBL','R'],['SBS','B'],['RBL','B'],['RBR','S'],['RBS','L'],['SBR','L']];
async function labShorten(){const tr=R.trail.slice();let s=labDecisions(tr);LS.dec=s;LS.phase='kisalt';LS.reduce=[s];renderLabCard();await sleep(1200);
 for(let g=0;g<60&&/B/.test(s);g++){const rule=RED.find(([a])=>s.includes(a));if(!rule)break;s=s.replace(rule[0],rule[1]);LS.reduce.push(s);LS.short=s;sfx.click();renderLabCard(rule);await sleep(LS.fast?250:700);}
 LS.short=s;const st=[];tr.forEach(([x,y])=>{const i=st.findIndex(p=>p[0]===x&&p[1]===y);if(i>=0)st.length=i+1;else st.push([x,y]);});
 setStatus('run',`Kısa yol hazır: <b>${escH(s||'(kavşak yok)')}</b>. Hız turu başlıyor!`);await sleep(900);LS.phase='hiz';labResetRound(true);LS.fast=true;renderLabCard();
 try{for(let i=1;i<st.length;i++){if(stopFlag)break;const[x,y]=st[i],nd=DX.findIndex((v,k)=>v===x-R.x&&DY[k]===y-R.y);await labFace(nd);await opMove();}}catch(e){if(!(e&&e.type==='win'))throw e;}
 LS.runs=[tr.length-1,st.length-1];LS.fast=false;}
/* yarış */
function labRacePaths(){const g=M.grid,s=M.start,d=M.dir,G=M.goal;const ps={rnd:simRandom(g,s,d,G,500),rh:simWall(g,s,d,G,1),mk:simMarks(g,s,d,G),fl:simFlood(g,s,d,G),bfs:(()=>{const p=shortestPath(g,s,G);return{ok:!!p,steps:p?p.length-1:0,path:p||[[s.x,s.y]]};})()};return ps;}
async function runRace(){const ps=labRacePaths(),T0=performance.now();LS.race={ps,i:0,done:{},order:[]};setRunning(true);stopFlag=false;sfx.click();setStatus('run','Yarış başladı! Robotları izle…');
 const mx=Math.max(...Object.values(ps).map(p=>p.path.length));let i=0;
 while(i<mx&&!stopFlag){i++;LS.race.i=i;RACERS.forEach(r=>{const p=ps[r.k];if(!LS.race.done[r.k]&&i>=p.path.length-1){LS.race.done[r.k]=1;if(p.ok){LS.race.order.push(r.k);sfx.star();}}});LS.ver++;renderLabCard();draw();await sleep(LS.fast?25:[160,90,40][speed]);
  if(Object.keys(LS.race.done).length===RACERS.length)break;}
 setRunning(false);if(stopFlag){setStatus('info','Yarış durduruldu.');return;}
 const best=Math.min(...RACERS.map(r=>ps[r.k].ok?ps[r.k].steps:1e9)),ok=!!LS.pred&&ps[LS.pred].ok&&ps[LS.pred].steps===best;renderLabCard();
 const a=award('l'+LL().id,LL().pts,LS.pred?(ok?3:2):1);sfx.win();
 const lines=RACERS.map(r=>({r,p:ps[r.k]})).sort((a,b)=>(a.p.ok?a.p.steps:1e9)-(b.p.ok?b.p.steps:1e9)).map(({r,p},j)=>`${j+1}. ${r.n}: ${p.ok?p.steps+' adım':'takıldı / pes etti'}`).join('<br>');
 showWin(a,ok?'Tahminin doğru!':'Yarış bitti!',`${LS.pred?(ok?'Kazananı doğru bildin! ':'Tahminin '+RACERS.find(r=>r.k===LS.pred).n+' idi. '):''}Sonuçlar:<br>${lines}<br><small>Haritayı bilen robot en kısa yolu baştan hesaplar; taşkın doldurma öğrene öğrene ona yaklaşır.</small>`);}
function renderLabCard(rule){const box=$('#labCard');if(mode!=='lab'||screen!=='game'){box.classList.add('d-none');return;}const L=LC();box.classList.remove('d-none');let h='';
 if(L.race){h=`<span class="env-t"><i class="bi bi-trophy-fill"></i> ${LS.race?'Yarış':'Tahminin:'}</span>`+RACERS.map(r=>{const p=LS.race&&LS.race.ps[r.k],pos=LS.race?LS.race.order.indexOf(r.k):-1;
   return `<button class="race-chip${LS.pred===r.k?' on':''}" data-race="${r.k}" style="--rc:${r.c}"${LS.race&&running?' disabled':''}><i class="bi bi-circle-fill"></i> ${r.n}${p?` <b>${pos>=0?'#'+(pos+1)+' · ':''}${Math.min(LS.race.i,p.path.length-1)}</b>`:''}</button>`;}).join('');}
 else{const rds=LDEMO?1:L.rounds||1;h=(L.choose&&!LES?`<button class="race-chip on" data-choose style="--rc:${LS.choice?ALGO[LS.choice].c:'#64748b'}"><i class="bi ${LS.choice?ALGO[LS.choice].ic:'bi-question-lg'}"></i> ${LS.choice?'Seçimin: '+ALGO[LS.choice].n:'Algoritma seç'} <i class="bi bi-pencil"></i></button>`:'')+`<span class="tl"><i class="bi bi-grid-3x3-gap"></i> Labirent <b>${(LS.round||0)+1}/${rds}</b></span><span class="tl"><i class="bi bi-signpost"></i> Adım <b>${LS.steps}</b></span>`;
  if(L.twoRuns)h+=`<span class="tl"><i class="bi bi-flag"></i> ${LS.phase==='hiz'?'Hız turu':'Keşif turu'}${LS.runs.length?` · keşif ${LS.runs[0]} adım`:''}</span>`;
  if(L.algo==='isaret')h+=`<span class="tl"><i class="bi bi-geo-alt"></i> İşaret <b>${[...LS.marks.values()].reduce((a,b)=>a+b,0)}</b></span>`;
  if(L.algo==='flood'&&R&&LS.dist){const v=LS.dist[R.y][R.x];h+=`<span class="tl"><i class="bi bi-water"></i> Buradaki sayı <b>${v===Infinity?'?':v}</b></span>`;}
  if(L.shorten&&LS.reduce.length){h+=`<span class="tl dec"><i class="bi bi-journal-text"></i> Kararlar: <code>${escH(LS.reduce[0])||'–'}</code></span>`;if(LS.reduce.length>1)h+=`<span class="tl dec"><i class="bi bi-scissors"></i> ${rule?`<small>${rule[0]}→${rule[1]}</small> `:''}<code>${escH(LS.reduce[LS.reduce.length-1])}</code></span>`;}}
 box.innerHTML=h;}
$('#labCard').addEventListener('click',e=>{if(e.target.closest('[data-choose]')&&!running){sfx.click();openChoose();return;}const b=e.target.closest('[data-race]');if(!b||running)return;LS.pred=b.dataset.race;sfx.click();if(LS.race){LS.race=null;draw();}renderLabCard();setStatus('info',`Tahminin: <b>${escH(RACERS.find(r=>r.k===LS.pred).n)}</b>. Şimdi Çalıştır’a bas!`);});
/* algoritma kartı */
let algoSel=null;
function renderAlgo(k){algoSel=k;const A=ALGO[k];
 $('#algoNav').innerHTML=Object.entries(ALGO).map(([id,a])=>`<button class="${id===k?'on':''}" data-al="${id}" style="--ac:${a.c}"><i class="bi ${a.ic}"></i> ${a.n}</button>`).join('');
 $('#algoBody').innerHTML=`<div class="algo-hero" style="--ac:${A.c}"><div class="ah-ic"><i class="bi ${A.ic}"></i></div><div><div class="small fw-bold text-uppercase opacity-75">${A.k}</div><h4 class="m-0">${A.n}</h4></div></div>
  <p class="mt-3">${A.story}</p>
  <div class="algo-sec"><h6><i class="bi bi-list-ol"></i> Kurallar</h6><ol>${A.rules.map(r=>`<li>${r}</li>`).join('')}</ol></div>
  <div class="algo-sec"><h6><i class="bi bi-puzzle"></i> Bloklarla</h6><pre class="algo-code">${A.code.map(escH).join('\n')}</pre></div>
  <div class="row g-2">${A.plus.length?`<div class="col-sm-6"><div class="algo-pm plus"><h6><i class="bi bi-hand-thumbs-up-fill"></i> Güçlü yanı</h6><ul>${A.plus.map(x=>`<li>${x}</li>`).join('')}</ul></div></div>`:''}${A.minus.length?`<div class="col-sm-6"><div class="algo-pm minus"><h6><i class="bi bi-exclamation-triangle-fill"></i> Zayıf yanı</h6><ul>${A.minus.map(x=>`<li>${x}</li>`).join('')}</ul></div></div>`:''}</div>
  <div class="algo-where mt-2"><i class="bi bi-trophy"></i> ${A.where}</div>`;
 $('#algoDemo').classList.toggle('d-none',!(screen==='game'&&mode==='lab'&&LL().algo===k&&LL().sol));}
const algoModal=new bootstrap.Modal('#algoModal');
$('#algoNav').onclick=e=>{const b=e.target.closest('[data-al]');if(b){sfx.click();renderAlgo(b.dataset.al);}};
function openAlgo(k){renderAlgo(k);algoModal.show();}
$('#btnAlgo').onclick=()=>{sfx.click();openAlgo(LL().algo);};
$('#btnAlgoLib').onclick=()=>{sfx.click();openAlgo('rastgele');};
$('#btnLabNewMaze').onclick=()=>{if(running)return;sfx.turn();newLabMaze();setStatus('info','Yeni bir labirent oluşturuldu. Algoritman bunda da çalışacak mı?');};
let demoSave=null;
$('#algoDemo').onclick=()=>{algoModal.hide();if(running)return;const L=LL();demoSave=toSpec(parse(root));LDEMO=true;loadProgram(L.sol);setStatus('hint','🎓 Algoritmayı izle: robot kuralları tek tek uyguluyor.');setTimeout(()=>runProgram(),500);};
function demoEnd(){LDEMO=false;loadProgram(demoSave||[]);demoSave=null;changed();setStatus('info','Gösteri bitti. Şimdi sıra sende: algoritmayı bloklarla kendin yaz!');}
function labResult(res,ns){const L=LL();updateInfo(ns);
 if(LES&&LES.runRes){const r=LES.runRes;LES.runRes=null;r(res);return;}
 if(LDEMO){demoEnd();return;}
 if(res.type==='labwin'){const c=countBlocks(ns),a=award('l'+L.id,L.pts,L.choose&&LS.firstGood===false?Math.min(2,starsFor(c,L.best)):starsFor(c,L.best));sfx.win();tween(500,e=>R.win=Math.sin(e*Math.PI)).then(()=>R.win=0);
  let t;if(res.loop)t='Keşfettin! Robot adanın çevresinde aynı yerden aynı yöne tekrar geçti: duvar takibi bu labirentte <b>sonsuz döngüye</b> girer. Çözümü 3. basamakta, işaret bırakan robotta göreceksin.';
  else if(L.shorten)t=`Keşif turu <b>${LS.runs[0]} adım</b>, kısaltılmış hız turu <b>${LS.runs[1]} adım</b> sürdü. Kararlar: <code>${escH(LS.dec)}</code> → <code>${escH(LS.short||'-')}</code>`;
  else if(L.twoRuns)t=`Keşif turu <b>${LS.runs[0]} adım</b>, hız turu <b>${LS.runs[1]} adım</b>. En kısa yol ${LS.cmp[0]?LS.cmp[0].short:'?'} adımdı. Robotun öğrendi!`;
  else if(L.choose)t=`${ALGO[LS.choice||'sagel'].n} ile ${LS.cmp.length} labirentin hepsini çözdün! Adımların: ${LS.cmp.map(q=>q.mine).join(', ')} · en kısa yollar: ${LS.cmp.map(q=>q.short).join(', ')}.`+(LS.firstGood===false?' İlk seçimin riskliydi; doğru algoritmayı bulduğun için tebrikler!':' Doğru algoritmayı ilk seferde seçtin!');
  else t=`Algoritman ${LS.cmp.length} labirentin hepsinde çalıştı! Adımların: ${LS.cmp.map(q=>`<b>${q.mine}</b>`).join(', ')} · en kısa yollar: ${LS.cmp.map(q=>q.short).join(', ')}.`+(L.cmp?` Sağ el kuralı aynı labirentlerde: ${LS.cmp.map(q=>q.rh).join(', ')} adım.`:'');
  setStatus('ok','Görev tamam!');showWin(a,res.loop?'Keşif tamam!':'Algoritma çalıştı!',t+(a.ans?' (Cevabı gördüğün için en fazla 1 yıldız.)':''));return;}
 const rn=res.round>0?` (${res.round+1}. labirentte)`:'',ifs=JSON.stringify(toSpec(ns));
 if(res.type==='stop'){setStatus('info','Program durduruldu.');return;}
 if(res.type==='empty'){setStatus('err','Döngünün içi boş! İçine blok ekle.');flagError(res.el);return;}
 if(res.type==='crash'){setStatus('err','Robot duvara çarptı'+rn+'.');flagError(res.el);showFail('Robot duvara çarptı'+rn,'<ul><li>“İleri git” demeden önce önünün açık olduğundan emin ol: “Eğer önüm açıksa” bloğunu kullan.</li>'+(/lmap/.test(ifs)||L.know!=='seen'?'':'<li>Bu labirentte robot duvarları bilmiyor: önce <b>Duvarları ölç</b> bloğu gelmeli.</li>')+'<li>Labirent her turda değiştiği için sabit adımlar işe yaramaz; sensörlere bakan bir kural yaz.</li></ul>');return;}
 if(res.type==='loop'){setStatus('err','Sonsuz döngü'+rn+'!');flagError(null);showFail('Robot aynı yerde dönüp duruyor'+rn,'Robot aynı kareden aynı yöne ikinci kez geçti; bu program burada hiç bitmez.<ul>'+(L.kind==='island'?'<li>Bu bir <b>ada tuzağı</b>: duvar takibi buraya yetmez. İşaret bırakan robotu dene!</li>':'<li>Dönüş sırana bak: her durumda robot ilerleyebiliyor mu?</li>')+'</ul>');return;}
 if(res.type==='limit'&&L.battery){setStatus('err','Pil bitti'+rn+'!');flagError(null);showFail('Pil bitti'+rn+'!',`Robotun pili sadece en kısa yol için yeterliydi (${LS.lim} adım). Bu algoritma daha uzun bir yoldan gitti.<ul><li>Harita biliniyorsa hangi algoritma her zaman en kısa yolu bulur? Karar ekranına tekrar bak.</li></ul>`);return;}
 if(res.type==='limit'){setStatus('err','Robot çok uzun dolaştı'+rn+'.');flagError(null);showFail('Robot yorgun düştü'+rn,`Robot ${LS.steps} adım attı ama hedefe ulaşamadı.<ul><li>Aynı yerlerde dönüp duruyor olabilir mi? Adım adım izle.</li>${L.algo==='isaret'?'<li>Her adımda önce işaret bırakmayı unutma.</li>':''}</ul>`);return;}
 setStatus('err','Program bitti ama robot hedefe ulaşmadı'+rn+'.');flagError(null);
 showFail('Robot hedefe varmadı'+rn,(/"t":"while"/.test(ifs)?'Döngü hedefe varmadan bitti.':'Labirent her seferinde değiştiği için blokları <b>Hedefe kadar tekrarla</b> içine koy.')+(M.stars.size&&R.got.size<M.stars.size?` ${M.stars.size-R.got.size} yıldız da eksik.`:''));}
function drawLab2D(s,ox,oy,th){const L=LC(),c=ctx;
 if(!labKnowAll()){for(let y=0;y<M.rows;y++)for(let x=0;x<M.cols;x++){if(M.grid[y][x]!=='#'||LS.known.has(x+','+y))continue;const px=ox+x*s,py=oy+y*s;c.fillStyle=th.path;c.globalAlpha=.72;c.fillRect(px,py,s+.5,s+.5);c.globalAlpha=1;
  c.save();c.setLineDash([s*.12,s*.1]);c.strokeStyle=th.dark?'rgba(148,163,184,.55)':'rgba(71,85,105,.45)';c.lineWidth=Math.max(1,s*.04);c.strokeRect(px+s*.12,py+s*.12,s*.76,s*.76);c.restore();}}
 if(L.algo==='flood'&&LS.dist){c.textAlign='center';c.textBaseline='middle';c.font=`900 ${s*.34}px Nunito,system-ui,sans-serif`;
  const mx=Math.max(1,...LS.dist.flat().filter(v=>v<Infinity));
  for(let y=0;y<M.rows;y++)for(let x=0;x<M.cols;x++){const v=LS.dist[y][x];if(v===Infinity||knownWall(M.grid,labKnowAll()?null:LS.known,x,y))continue;const q=v/mx;
   c.fillStyle=`hsla(${175-q*150},75%,${th.dark?62:38}%,${M.grid[y][x]==='#'?.45:.95})`;c.fillText(v,ox+(x+.5)*s,oy+(y+.5)*s);}}
 if(LS.marks.size){LS.marks.forEach((n,k)=>{const[x,y]=k.split(',').map(Number),cx=ox+(x+.5)*s,cy=oy+(y+.78)*s,col=n>=3?'#dc2626':n===2?'#f97316':'#eab308';
  for(let i=0;i<Math.min(n,3);i++){c.fillStyle=col;c.beginPath();c.arc(cx+(i-(Math.min(n,3)-1)/2)*s*.18,cy,s*.075,0,7);c.fill();}
  if(n>3){c.fillStyle=col;c.font=`900 ${s*.22}px Nunito,sans-serif`;c.textAlign='center';c.fillText(n,cx,cy-s*.2);}});}
 if(LS.race){const i=LS.race.i;RACERS.forEach((r,j)=>{const p=LS.race.ps[r.k].path,q=p[Math.min(i,p.length-1)],a=(j/RACERS.length)*Math.PI*2,cx=ox+(q[0]+.5)*s+Math.cos(a)*s*.2,cy=oy+(q[1]+.5)*s+Math.sin(a)*s*.2;
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.arc(cx+s*.03,cy+s*.05,s*.17,0,7);c.fill();c.fillStyle=r.c;c.beginPath();c.arc(cx,cy,s*.17,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=s*.04;c.stroke();
  c.fillStyle='#fff';c.font=`900 ${s*.18}px Nunito,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(r.n[0],cx,cy+s*.01);});}
}
/* 3B katman */
const numTexC={};const numTex=(v,col)=>numTexC[v+col]||(numTexC[v+col]=cvTex(64,64,(x,w,h)=>{x.font='900 44px Nunito,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=8;x.strokeStyle='rgba(255,255,255,.9)';x.strokeText(v,w/2,h/2+2);x.fillStyle=col;x.fillText(v,w/2,h/2+2);}));
function syncLab3(f,t){if(!f.lab3){f.lab3=new THREE.Group();three.grp.add(f.lab3);f.lver=-1;}
 if(f.lver!==LS.ver){f.lver=LS.ver;const g=f.lab3;while(g.children.length)g.remove(g.children[0]);const L=LC(),kn=labKnowAll()?null:LS.known;
  if(f.walls&&!labKnowAll()){const fogM=f.fogM||(f.fogM=new THREE.MeshStandardMaterial({color:LIN(TH().wall),transparent:true,opacity:.22,depthWrite:false}));f.walls.forEach((w,k)=>{const on=LS.known.has(k);w.m.material=on?w.mat:fogM;if(w.d)w.d.visible=on;});}
  if(L.algo==='flood'&&LS.dist){const mx=Math.max(1,...LS.dist.flat().filter(v=>v<Infinity));for(let y=0;y<M.rows;y++)for(let x=0;x<M.cols;x++){const v=LS.dist[y][x];if(v===Infinity||knownWall(M.grid,kn,x,y))continue;
   const col=`hsl(${175-v/mx*150},75%,35%)`,sp=new THREE.Sprite(new THREE.SpriteMaterial({map:numTex(v,col),transparent:true,depthWrite:false}));sp.scale.set(.42,.42,1);sp.position.set(f.ox+x,M.grid[y][x]==='#'?.62:.38,f.oz+y);g.add(sp);}}
  LS.marks.forEach((n,k)=>{const[x,y]=k.split(',').map(Number),col=n>=3?'#dc2626':n===2?'#f97316':'#eab308';for(let i=0;i<Math.min(n,3);i++)part(g,cyl(.07,.07,.03,14),SM(col,{emissive:col,emissiveIntensity:.5}),f.ox+x+(i-(Math.min(n,3)-1)/2)*.17,.12,f.oz+y+.28,{shadow:false});});
  if(LS.race&&!f.racers){f.racers=RACERS.map(r=>{const m=new THREE.Group();part(m,cyl(.14,.17,.26,18),SM(r.c,{roughness:.35}),0,.2,0);part(m,sph(.11),SM(r.c,{emissive:r.c,emissiveIntensity:.4}),0,.4,0);const gl=glowSprite(r.c,.6,.35);gl.position.y=.3;m.add(gl);three.grp.add(m);return m;});}}
 if(f.racers){f.racers.forEach((m,j)=>{m.visible=!!LS.race;if(!LS.race)return;const p=LS.race.ps[RACERS[j].k].path,q=p[Math.min(LS.race.i,p.length-1)],a=j/RACERS.length*Math.PI*2;m.position.set(f.ox+q[0]+Math.cos(a)*.2,.05+Math.abs(Math.sin(t*8+j))*.05,f.oz+q[1]+Math.sin(a)*.2);});}
 f.ch.visible=!LS.race;}


/* ================= Turtle engine ================= */
const TS={px:[7,3.2,1],turn:[420,230,80]};
function resetTurtle(){T={x:300,y:330,h:0,pen:true,color:COLORS.mor[1],segs:[],mv:0,odo:0};draw();}
function simulate(ns){
 const st={x:300,y:330,h:0,pen:true},out=[];
 const go=a=>a.forEach(n=>{switch(n.t){
  case 'fwd':{const q=st.h*Math.PI/180,x1=st.x+Math.sin(q)*n.n,y1=st.y-Math.cos(q)*n.n;if(st.pen)out.push({x0:st.x,y0:st.y,x1,y1});st.x=x1;st.y=y1;break;}
  case 'tr':st.h+=n.angle;break;case 'tl':st.h-=n.angle;break;
  case 'repeat':for(let i=0;i<n.n;i++)go(n.body);break;
  case 'penup':st.pen=false;break;case 'pendown':st.pen=true;break;}});
 go(ns);return out;
}
const segKey=s=>{const a=Math.round(s.x0)+','+Math.round(s.y0),b=Math.round(s.x1)+','+Math.round(s.y1);return a<b?a+'|'+b:b+'|'+a;};
function drawTurtle(){
 if(!T)return;const th=TH(),d=FIT.dpr,rx=FIT.x*d,ry=FIT.y*d,rw=FIT.w*d,rh=FIT.h*d;
 stageBg();applyView();
 const size=Math.min(rw,rh),k=size/600,bx=rx+(rw-size)/2,by=ry+(rh-size)/2;
 ctx.save();ctx.shadowColor='rgba(0,0,0,.28)';ctx.shadowBlur=24*d;ctx.shadowOffsetY=8*d;rr(ctx,bx,by,size,size,18*d);ctx.fillStyle=th.board;ctx.fill();ctx.restore();
 ctx.save();rr(ctx,bx,by,size,size,18*d);ctx.clip();ctx.transform(k,0,0,k,bx,by);
 ctx.fillStyle=th.dark?'rgba(148,163,184,.25)':'rgba(99,102,241,.18)';
 for(let x=30;x<600;x+=30)for(let y=30;y<600;y+=30){ctx.beginPath();ctx.arc(x,y,1.4,0,7);ctx.fill();}
 ctx.lineCap='round';ctx.lineJoin='round';
 if(ghostOn&&ghost.length){ctx.setLineDash([8,8]);ctx.lineWidth=7;ctx.strokeStyle='rgba(148,163,184,.5)';ghost.forEach(s=>{ctx.beginPath();ctx.moveTo(s.x0,s.y0);ctx.lineTo(s.x1,s.y1);ctx.stroke();});ctx.setLineDash([]);}
 ctx.lineWidth=5;T.segs.forEach(s=>{ctx.strokeStyle=s.c;ctx.beginPath();ctx.moveTo(s.x0,s.y0);ctx.lineTo(s.x1,s.y1);ctx.stroke();});
 drawChar2D(ctx,curChar().id,T.x,T.y,46,(T.h-90)*Math.PI/180,{mv:T.mv,roll:T.odo*.08,t:performance.now()/1000});
 ctx.fillStyle=T.pen?T.color:'#94a3b8';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(T.x,T.y,4.5,0,7);ctx.fill();ctx.stroke();
 ctx.restore();ctx.setTransform(1,0,0,1,0,0);
}
async function tFwd(d){
 const q=T.h*Math.PI/180,x0=T.x,y0=T.y,x1=x0+Math.sin(q)*d,y1=y0-Math.cos(q)*d,seg=T.pen?{x0,y0,x1:x0,y1:y0,c:T.color}:null,o0=T.odo;
 if(seg){T.segs.push(seg);sfx.pen();}
 await tween(Math.max(90,d*TS.px[speed]),e=>{T.x=x0+(x1-x0)*e;T.y=y0+(y1-y0)*e;T.mv=(e*d/40)%1;T.odo=o0+e*d;if(seg){seg.x1=T.x;seg.y1=T.y;}});
 T.mv=0;T.x=x1;T.y=y1;if(seg){seg.x1=x1;seg.y1=y1;}
}
async function tTurn(a){sfx.turn();const h0=T.h;await tween(TS.turn[speed],e=>T.h=h0+a*e);T.h=h0+a;}

/* ================= 3D engine (Three.js) ================= */
const LIN=c=>new THREE.Color(c).convertSRGBToLinear();
function SM(c,o={}){const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.6,metalness:.05},o));m.color=LIN(c);if(o.emissive){m.emissive=LIN(o.emissive);if(o.emissiveIntensity==null)m.emissiveIntensity=.6;}return m;}
const GC={};const keepG=(k,f)=>{if(!GC[k]){GC[k]=f();GC[k].userData.keep=true;}return GC[k];};
const sph=(r,w=18,h=14)=>keepG(`s${r},${w},${h}`,()=>new THREE.SphereGeometry(r,w,h));
const cyl=(a,b,h,s=16)=>keepG(`c${a},${b},${h},${s}`,()=>new THREE.CylinderGeometry(a,b,h,s));
function rbox(w,h,d,r){return keepG(`b${w},${h},${d},${r}`,()=>{r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);const s=new THREE.Shape(),x=-w/2+r,y=-h/2+r,W=w-2*r,H=h-2*r;s.moveTo(x,y);s.lineTo(x+W,y);s.lineTo(x+W,y+H);s.lineTo(x,y+H);s.lineTo(x,y);
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:4});g.center();return g;});}
function part(g,geo,mat,x=0,y=0,z=0,o={}){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;if(o.s)m.scale.set(...o.s);m.castShadow=o.shadow!==false;m.receiveShadow=true;g.add(m);return m;}
function cvTex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);}t.anisotropy=4;return t;}
const noiseTex=(base,spot,n=220,sz=128)=>cvTex(sz,sz,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){x.globalAlpha=Math.random()*.3+.1;x.fillStyle=Math.random()<.8?spot:'#ffffff';const r=Math.random()*3+1;x.beginPath();x.arc(Math.random()*w,Math.random()*h,r,0,7);x.fill();}x.globalAlpha=1;});
const glowTex=()=>GC.glow||(GC.glow=cvTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);}));
const glowSprite=(c,s,op=.45)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:LIN(c),blending:THREE.AdditiveBlending,transparent:true,opacity:op,depthWrite:false}));sp.scale.set(s,s,s);return sp;};
const mixC=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();

/* ---- 3B karakter modelleri (hepsi +x yönüne bakar) ---- */
const M3={
 robot(g,th){const a=SM(th.a[0],{metalness:.35,roughness:.35}),b=SM(th.a[1],{metalness:.35,roughness:.35}),dk=SM('#1e293b',{roughness:.4}),gl=SM('#22d3ee',{emissive:'#22d3ee',emissiveIntensity:1.6});
  [-.25,.25].forEach(z=>part(g,rbox(.5,.16,.1,.045),dk,0,.09,z));part(g,rbox(.48,.38,.42,.09),a,0,.34,0);part(g,cyl(.07,.07,.03,20),gl,.215,.34,0,{rz:Math.PI/2});
  [-.26,.26].forEach(z=>part(g,sph(.075),b,.02,.44,z));part(g,rbox(.44,.32,.44,.11),b,0,.7,0);part(g,rbox(.05,.2,.34,.025),dk,.205,.7,0);
  [-.08,.08].forEach(z=>part(g,sph(.045),gl,.235,.72,z));part(g,cyl(.015,.015,.2,8),SM('#94a3b8',{metalness:.6}),0,.95,0);part(g,sph(.055),SM('#f472b6',{emissive:'#f472b6',emissiveIntensity:1}),0,1.07,0);},
 araba(g,th){const body=SM(th.a[0],{metalness:.5,roughness:.28}),top=SM(th.a[1],{metalness:.5,roughness:.28}),glass=SM('#0f172a',{metalness:.7,roughness:.12}),tire=SM('#111827',{roughness:.85}),rim=SM('#e5e7eb',{metalness:.85,roughness:.2});
  part(g,rbox(.82,.2,.46,.08),body,0,.22,0);part(g,rbox(.42,.2,.4,.09),top,-.05,.39,0);
  part(g,rbox(.03,.15,.36,.012),glass,.165,.39,0,{rz:-.55});part(g,rbox(.03,.13,.34,.012),glass,-.265,.39,0,{rz:.55});
  [-.202,.202].forEach(z=>part(g,rbox(.3,.1,.012,.004),glass,-.05,.41,z));part(g,rbox(.82,.025,.07,.01),SM('#ffffff'),0,.325,0);
  [[.26,.23],[.26,-.23],[-.26,.23],[-.26,-.23]].forEach(([x,z])=>{part(g,cyl(.115,.115,.09,22),tire,x,.115,z,{rx:Math.PI/2});part(g,cyl(.06,.06,.095,12),rim,x,.115,z,{rx:Math.PI/2});});
  const hl=SM('#fef08a',{emissive:'#fde047',emissiveIntensity:2});[-.14,.14].forEach(z=>part(g,rbox(.03,.05,.09,.012),hl,.41,.24,z));
  const tl=SM('#ef4444',{emissive:'#ef4444',emissiveIntensity:1.2});[-.15,.15].forEach(z=>part(g,rbox(.03,.045,.09,.012),tl,-.41,.25,z));},
 top(g){const t=cvTex(256,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#111827';for(let i=0;i<12;i++){const cx=(i%6)*w/6+(i>5?w/12:0),cy=i>5?h*.72:h*.3;x.beginPath();for(let j=0;j<5;j++){const a=j*Math.PI*2/5-Math.PI/2;x.lineTo(cx+Math.cos(a)*16,cy+Math.sin(a)*16);}x.fill();}});
  const ball=part(g,sph(.27,32,24),new THREE.MeshStandardMaterial({map:t,roughness:.45}),0,.27,0);g.userData.ball=ball;},
 ufo(g,th){const s=new THREE.Group();g.add(s);g.userData.spin=s;g.userData.hover=true;const metal=SM('#cbd5e1',{metalness:.9,roughness:.22});
  part(s,sph(.42,32,16),metal,0,.42,0,{s:[1,.22,1]});part(s,new THREE.TorusGeometry(.37,.03,10,48),SM(th.a[0],{emissive:th.a[0],emissiveIntensity:1.2}),0,.42,0,{rx:Math.PI/2});
  part(s,new THREE.SphereGeometry(.2,24,12,0,Math.PI*2,0,Math.PI/2),SM('#a5f3fc',{transparent:true,opacity:.5,roughness:.05,metalness:.1}),0,.47,0,{shadow:false});
  part(s,sph(.08),SM('#4ade80'),0,.54,0);[-.035,.035].forEach(z=>part(s,sph(.02),SM('#111827'),.07,.56,z));
  for(let i=0;i<8;i++){const a=i*Math.PI/4,c=['#fde047','#f472b6','#22d3ee'][i%3];part(s,sph(.035),SM(c,{emissive:c,emissiveIntensity:1.6}),Math.cos(a)*.31,.39,Math.sin(a)*.31);}
  part(g,sph(.04),SM('#ef4444',{emissive:'#ef4444',emissiveIntensity:2}),.42,.42,0);
  const beam=part(g,new THREE.ConeGeometry(.3,.42,24,1,true),new THREE.MeshBasicMaterial({color:LIN('#fde047'),transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0,.2,0,{shadow:false});beam.castShadow=false;},
 kiz(g,th){g.userData.hop=1;const skin=SM('#f6c9a3',{roughness:.75}),hair=SM('#7c3f1d',{roughness:.85}),dress=SM(th.a[2],{roughness:.6}),shoe=SM('#7c2d12');
  [-.06,.06].forEach(z=>{part(g,cyl(.038,.038,.2,10),skin,0,.13,z);part(g,rbox(.12,.05,.08,.02),shoe,.02,.025,z);});
  part(g,cyl(.09,.21,.34,24),dress,0,.38,0);part(g,cyl(.21,.21,.03,24),SM('#ffffff'),0,.23,0);
  [-.15,.15].forEach(z=>{part(g,cyl(.032,.032,.22,8),skin,0,.42,z,{rx:z>0?-.4:.4});part(g,sph(.04),skin,0,.31,z*1.25);});
  part(g,sph(.17,24,18),skin,0,.7,0);part(g,new THREE.SphereGeometry(.182,24,12,0,Math.PI*2,0,Math.PI/2.1),hair,0,.71,0);part(g,sph(.17),hair,-.06,.66,0,{s:[.8,1,1]});
  [-.2,.2].forEach(z=>{part(g,sph(.065),hair,-.03,.66,z);part(g,sph(.05),hair,-.04,.56,z*1.05);});
  [-.04,.04].forEach(z=>part(g,sph(.05),SM(th.a[0]),-.02,.88,z*1.6));
  [-.06,.06].forEach(z=>part(g,sph(.026),SM('#1e293b',{roughness:.2}),.155,.69,z));[-.095,.095].forEach(z=>part(g,sph(.025),SM('#f9a8d4'),.145,.63,z));part(g,sph(.018),SM('#e11d48'),.168,.62,0);},
 erkek(g,th){g.userData.hop=1;const skin=SM('#f0c095',{roughness:.75}),hair=SM('#3f2a1d',{roughness:.85}),shirt=SM(th.a[0],{roughness:.6}),pants=SM('#1d4ed8',{roughness:.7}),shoe=SM('#1e293b');
  [-.06,.06].forEach(z=>{part(g,cyl(.04,.04,.18,10),skin,0,.12,z);part(g,rbox(.12,.05,.08,.02),shoe,.02,.025,z);part(g,cyl(.055,.055,.1,12),pants,0,.24,z);});
  part(g,rbox(.2,.27,.3,.07),shirt,0,.42,0);[-.17,.17].forEach(z=>{part(g,cyl(.034,.034,.2,8),shirt,0,.45,z,{rx:z>0?-.35:.35});part(g,sph(.04),skin,0,.33,z*1.2);});
  part(g,sph(.17,24,18),skin,0,.72,0);part(g,sph(.17),hair,-.05,.74,0,{s:[.85,.95,1.02]});
  part(g,new THREE.SphereGeometry(.18,24,12,0,Math.PI*2,0,Math.PI/2.2),SM(th.a[2]),0,.76,0);part(g,cyl(.13,.13,.02,24),SM(th.a[2]),.11,.79,0,{s:[1,1,.9]});
  [-.06,.06].forEach(z=>part(g,sph(.026),SM('#1e293b',{roughness:.2}),.157,.71,z));part(g,sph(.018),SM('#be123c'),.17,.64,0);},
 kedi(g,th){g.userData.hop=1;const m=SM('#cbd5e1',{metalness:.6,roughness:.28}),dk=SM('#475569',{metalness:.5,roughness:.35}),led=SM('#22d3ee',{emissive:'#22d3ee',emissiveIntensity:1.8}),pink=SM('#f472b6',{emissive:'#f472b6',emissiveIntensity:.4});
  [[.13,.1],[.13,-.1],[-.13,.1],[-.13,-.1]].forEach(([x,z])=>part(g,cyl(.045,.05,.16,10),dk,x,.08,z));part(g,rbox(.44,.24,.3,.1),m,-.02,.26,0);part(g,cyl(.06,.06,.02,16),led,.1,.26,.16,{rx:Math.PI/2});
  part(g,sph(.19,24,18),m,.2,.5,0);part(g,sph(.15),SM('#f1f5f9',{roughness:.4}),.28,.48,0,{s:[.5,.8,.95]});
  [-.1,.1].forEach(z=>{part(g,new THREE.ConeGeometry(.075,.15,4),m,.17,.68,z,{rx:z>0?.25:-.25});part(g,rbox(.02,.07,.045,.01),led,.355,.52,z*.65);});
  part(g,sph(.022),pink,.37,.465,0);[-1,1].forEach(sd=>[-.02,.02].forEach(dy=>part(g,cyl(.004,.004,.14,4),dk,.36,.46+dy,sd*.1,{rz:Math.PI/2,ry:sd*.4})));
  part(g,new THREE.TorusGeometry(.13,.025,8,18,Math.PI*1.1),dk,-.28,.36,0,{rz:.4});part(g,cyl(.01,.01,.12,6),dk,.2,.73,0);part(g,sph(.03),led,.2,.8,0);},
 kopek(g){g.userData.hop=1;const fur=SM('#c2783c',{roughness:.9}),dark=SM('#7c4a1e',{roughness:.9}),light=SM('#f5deb3',{roughness:.9}),blk=SM('#111827',{roughness:.3});
  [[.14,.09],[.14,-.09],[-.14,.09],[-.14,-.09]].forEach(([x,z])=>{part(g,cyl(.045,.04,.2,10),fur,x,.11,z);part(g,sph(.05),light,x+.02,.03,z,{s:[1.2,.6,1]});});
  part(g,sph(.2,22,16),fur,-.02,.3,0,{s:[1.35,.82,.85]});part(g,sph(.1),dark,-.08,.4,0,{s:[1.2,.4,.9]});
  part(g,sph(.15,22,16),fur,.25,.48,0);part(g,sph(.08),light,.38,.44,0,{s:[1.25,.8,.9]});part(g,sph(.032),blk,.47,.46,0);
  [-.06,.06].forEach(z=>part(g,sph(.026),blk,.35,.53,z));[-.13,.13].forEach(z=>part(g,sph(.07),dark,.2,.46,z,{s:[.6,1.35,.4],rx:z>0?.25:-.25}));
  part(g,cyl(.025,.035,.22,8),fur,-.31,.44,0,{rz:-.8});part(g,new THREE.TorusGeometry(.115,.022,8,24),SM('#dc2626'),.16,.38,0,{ry:Math.PI/2});part(g,sph(.028),SM('#fbbf24',{metalness:.8,roughness:.2}),.22,.3,0);},
 penguen(g,th){g.userData.hop=1;const blk=SM('#1e293b',{roughness:.45}),wht=SM('#f8fafc',{roughness:.55}),org=SM('#f97316',{roughness:.5});
  [-.08,.08].forEach(z=>part(g,sph(.07),org,.06,.03,z,{s:[1.5,.35,.9]}));part(g,sph(.22,24,18),blk,0,.33,0,{s:[.9,1.3,1]});part(g,sph(.17,22,16),wht,.08,.3,0,{s:[.6,1.15,.85]});
  part(g,sph(.16,22,16),blk,.01,.66,0);part(g,sph(.12),wht,.08,.65,0,{s:[.7,.85,1]});[-.05,.05].forEach(z=>{part(g,sph(.025),blk,.165,.69,z);part(g,sph(.008),wht,.185,.7,z);});
  part(g,new THREE.ConeGeometry(.04,.13,12),org,.24,.63,0,{rz:-Math.PI/2});[-.2,.2].forEach(z=>part(g,sph(.1),blk,-.01,.36,z,{s:[.5,1.3,.3],rx:z>0?-.25:.25}));
  part(g,new THREE.TorusGeometry(.14,.035,8,24),SM(th.a[0]),0,.53,0,{rx:Math.PI/2});},
 kaplumbaga(g){g.userData.hop=.4;const shell=SM('#65a30d',{roughness:.55}),skin=SM('#22c55e',{roughness:.7}),dk=SM('#365314');
  part(g,new THREE.SphereGeometry(.28,26,12,0,Math.PI*2,0,Math.PI/2),shell,0,.1,0,{s:[1.15,.75,.95]});part(g,new THREE.TorusGeometry(.28,.035,8,32),dk,0,.1,0,{rx:Math.PI/2,s:[1.15,.95,1]});
  [[0,0],[.12,.1],[.12,-.1],[-.12,.1],[-.12,-.1]].forEach(([x,z])=>part(g,cyl(.07,.07,.02,6),dk,x,.29-Math.hypot(x,z)*.45,z,{rz:x*.6,rx:-z*.6}));
  part(g,sph(.09),skin,.36,.15,0);[-.04,.04].forEach(z=>part(g,sph(.02),SM('#111827'),.43,.19,z));[[.18,.22],[.18,-.22],[-.18,.22],[-.18,-.22]].forEach(([x,z])=>part(g,sph(.07),skin,x,.06,z,{s:[1.2,.6,1]}));
  part(g,new THREE.ConeGeometry(.04,.12,8),skin,-.34,.08,0,{rz:Math.PI/2});},
};
function makeChar3(id){const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);(M3[id]||M3.robot)(inner,TH());g.userData=inner.userData;return g;}
function animChar3(o,t,mv,odo){const u=o.userData;let y=0;if(u.ball)u.ball.rotation.z=-odo/.27;if(u.spin)u.spin.rotation.y=t*2.2;if(u.hover)y=.1+Math.sin(t*2.6)*.05;if(u.hop)y=Math.sin(mv*Math.PI)*.16*u.hop;return y;}

/* ---- Sahne kurulumu ---- */
function init3D(){
 if(!window.THREE)return null;
 try{
  const r=new THREE.WebGLRenderer({canvas:$('#stage3d'),antialias:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.92;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,300),grp=new THREE.Group();scene.add(grp);
  const hemi=new THREE.HemisphereLight(0xffffff,0x556070,.6);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffffff,1.15);sun.position.set(6,12,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun);scene.add(sun.target);
  const fill=new THREE.DirectionalLight(0xbfd4ff,.35);fill.position.set(-6,5,-4);scene.add(fill);
  return {r,scene,cam,grp,hemi,sun,orbit:{az:0,el:.95},dist:10,zoom:1,ref:{}};
 }catch(e){return null;}
}
const CAMS=[{az:0,el:.95},{az:.75,el:.62},{az:0,el:1.45},{az:-.9,el:.45}];let camI=0;
function clear3(){const g=three.grp;while(g.children.length){const o=g.children[0];g.remove(o);o.traverse(n=>{if(n.geometry&&!n.geometry.userData.keep)n.geometry.dispose();if(n.material)[].concat(n.material).forEach(q=>{if(q.map&&q.map!==GC.glow)q.map.dispose();q.dispose();});});}three.ref={};}
function setupWorld(span){
 const th=TH(),sc=three.scene,dark=!!th.dark;
 const top=dark?th.bg[0]:mixC(th.stage,th.a[0],.45),bot=dark?mixC(th.bg[1],th.a[0],.25):mixC(th.stage,'#ffffff',.55);
 sc.background=cvTex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,w,h);});
 sc.fog=new THREE.Fog(LIN(bot),span*2.2,span*5);
 three.hemi.color=LIN(dark?'#a5b4fc':'#ffffff');three.hemi.groundColor=LIN(dark?'#111827':'#5b6b7d');three.hemi.intensity=dark?.5:.55;three.sun.intensity=dark?.9:1.05;
 const sc2=three.sun.shadow.camera,hs=span*.75+1;Object.assign(sc2,{left:-hs,right:hs,top:hs,bottom:-hs,near:.5,far:40});sc2.updateProjectionMatrix();
 const g=three.grp;
 if(dark){const n=500,p=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*Math.PI*2,v=Math.random()*.9+.05,r=60;p[i*3]=Math.cos(u)*Math.sin(v*Math.PI/2)*r;p[i*3+1]=Math.cos(v*Math.PI/2)*r*.8+4;p[i*3+2]=Math.sin(u)*Math.sin(v*Math.PI/2)*r;}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.add(new THREE.Points(geo,new THREE.PointsMaterial({color:0xffffff,size:.35,sizeAttenuation:true,fog:false})));}
 else{const cm=SM('#ffffff',{roughness:1}),clouds=[];for(let i=0;i<6;i++){const c=new THREE.Group(),a=i/6*Math.PI*2+.4,r=span*.95+2.5;c.position.set(Math.cos(a)*r,2.2+(i%3)*.7,Math.sin(a)*r);
  [[0,0,0,.7],[.6,-.1,.1,.5],[-.6,-.15,0,.55],[.2,.3,-.1,.5]].forEach(([x,y,z,s])=>part(c,sph(s,16,12),cm,x,y,z,{shadow:false}));c.scale.setScalar(.8+(i%3)*.25);g.add(c);clouds.push(c);}three.ref.clouds=clouds;}
}
function decor(kind,th,h){
 const g=new THREE.Group(),trunk=SM('#7c4a1e',{roughness:.9});
 switch(kind){
  case 'tree':{part(g,cyl(.05,.07,.26,8),trunk,0,.13,0);const fm=SM(th.dot,{roughness:.8,flatShading:true});part(g,keepG('ico.24',()=>new THREE.IcosahedronGeometry(.24,0)),fm,0,.38,0);part(g,keepG('ico.17',()=>new THREE.IcosahedronGeometry(.17,0)),fm,.03,.56,0);break;}
  case 'pine':{part(g,cyl(.04,.06,.2,8),trunk,0,.1,0);const fm=SM(th.id==='buz'?'#e0f2fe':'#166534',{roughness:.8,flatShading:true});part(g,keepG('cone1',()=>new THREE.ConeGeometry(.24,.3,7)),fm,0,.32,0);part(g,keepG('cone2',()=>new THREE.ConeGeometry(.18,.26,7)),fm,0,.5,0);part(g,keepG('cone3',()=>new THREE.ConeGeometry(.11,.2,7)),fm,0,.66,0);break;}
  case 'bush':{const fm=SM(th.dot,{roughness:.85,flatShading:true});[[0,0,.15],[.12,.05,.11],[-.1,.08,.12]].forEach(([x,z,r])=>part(g,keepG('ico'+r,()=>new THREE.IcosahedronGeometry(r,0)),fm,x,r*.8,z));break;}
  case 'rock':{const rm=SM(th.id==='lav'?'#292524':'#94a3b8',{roughness:.95,flatShading:true});part(g,keepG('dod',()=>new THREE.DodecahedronGeometry(.16,0)),rm,0,.1,0,{s:[1.2,.75,1],ry:h});part(g,keepG('dod2',()=>new THREE.DodecahedronGeometry(.09,0)),rm,.17,.06,.1,{ry:h*2});
   if(th.id==='lav')part(g,sph(.05),SM('#f97316',{emissive:'#f97316',emissiveIntensity:2}),.05,.18,0);break;}
  case 'flower':{const st=SM('#16a34a');[[0,0,'#f472b6'],[.12,.08,'#facc15'],[-.1,.1,'#ffffff'],[.05,-.12,'#a78bfa']].forEach(([x,z,c])=>{part(g,cyl(.012,.012,.2,5),st,x,.1,z);part(g,sph(.05,10,8),SM(c,{roughness:.5}),x,.22,z);part(g,sph(.022,8,6),SM('#fbbf24'),x+.03,.23,z);});break;}
  case 'crystal':{const c=th.id==='lav'?'#f97316':th.id==='buz'?'#7dd3fc':th.a[0],cm=SM(c,{emissive:c,emissiveIntensity:.9,roughness:.15,metalness:.2,transparent:true,opacity:.88,flatShading:true});
   [[0,0,1],[.12,.06,.7],[-.1,.08,.6]].forEach(([x,z,s],i)=>part(g,keepG('oct',()=>new THREE.OctahedronGeometry(.1,0)),cm,x,.18*s,z,{s:[s,2.2*s,s],rz:(i-1)*.25}));break;}
  case 'cactus':{const cm=SM('#15803d',{roughness:.7});part(g,cyl(.07,.08,.42,10),cm,0,.21,0);part(g,sph(.07,10,8),cm,0,.42,0);part(g,cyl(.04,.04,.16,8),cm,.11,.24,0,{rz:-Math.PI/2.4});part(g,cyl(.035,.035,.14,8),cm,.17,.33,0);
   part(g,sph(.035),SM('#f472b6'),0,.5,0);break;}
 }
 return g;
}
const DECOR={uzay:['crystal','rock','crystal','none'],lav:['rock','crystal','rock'],buz:['pine','crystal','rock','pine'],col:['cactus','rock','cactus','none'],okyanus:['bush','rock','flower','bush'],_:['tree','bush','tree','flower','rock','pine','none']};
function buildMaze3D(){
 const th=TH(),g=three.grp,ox=-M.cols/2+.5,oz=-M.rows/2+.5,span=Math.max(M.cols,M.rows);clear3();setupWorld(span);
 const W=M.cols+1.2,D=M.rows+1.2,dirt=noiseTex(th.dark?'#3b2a1e':'#8b5a2b','#5b3a1e',260),grass=noiseTex(mixC(th.wall,'#000000',.18),mixC(th.dot,'#000000',.3),300);grass.repeat.set(W/2,D/2);grass.wrapS=grass.wrapT=THREE.RepeatWrapping;
 const dm=new THREE.MeshStandardMaterial({map:dirt,roughness:1}),gm=new THREE.MeshStandardMaterial({map:grass,roughness:.95});
 part(g,new THREE.BoxGeometry(W,.5,D),[dm,dm,gm,dm,dm,dm],0,-.25,0,{shadow:false});
 part(g,new THREE.ConeGeometry(Math.min(W,D)/2*.92,span*.55+1.2,7,1),SM(th.dark?'#292524':'#78573a',{roughness:1,flatShading:true}),0,-.5-(span*.55+1.2)/2,0,{rx:Math.PI,shadow:false});
 const tileM=new THREE.MeshStandardMaterial({map:noiseTex(th.tile,th.path,140),roughness:.75}),tileM2=new THREE.MeshStandardMaterial({map:noiseTex(mixC(th.tile,'#000000',.06),th.path,140),roughness:.75}),baseM=SM(th.path,{roughness:.9});
 const wallM=new THREE.MeshStandardMaterial({map:noiseTex(mixC(th.wall,'#000000',.1),mixC(th.dot,'#000000',.25),260),roughness:.9}),deco=DECOR[th.id]||DECOR._,walls=new Map();
 for(let y=0;y<M.rows;y++)for(let x=0;x<M.cols;x++){
  const X=ox+x,Z=oz+y,h=(x*73+y*151)%97;
  if(M.grid[y][x]==='#'){const wm=part(g,rbox(.98,.46,.98,.08),wallM,X,.23,Z),w={m:wm,mat:wallM};walls.set(x+','+y,w);const k=deco[h%deco.length];if(k!=='none'){const d=decor(k,th,h);d.position.set(X+((h%5)-2)*.04,.46,Z+((h%3)-1)*.05);d.rotation.y=h;g.add(d);w.d=d;}}
  else{part(g,new THREE.BoxGeometry(1,.04,1),baseM,X,.02,Z,{shadow:false});part(g,rbox(.9,.07,.9,.03),(x+y)%2?tileM:tileM2,X,.06,Z,{shadow:false});}
 }
 const gx=ox+M.goal.x,gz=oz+M.goal.y;
 part(g,cyl(.36,.4,.08,32),SM('#f8fafc',{roughness:.35}),gx,.13,gz);
 const ring=part(g,new THREE.TorusGeometry(.38,.025,8,48),SM('#22c55e',{emissive:'#22c55e',emissiveIntensity:1.6}),gx,.17,gz,{rx:Math.PI/2,shadow:false});
 const gsp=glowSprite('#4ade80',1.1,.35);gsp.position.set(gx,.3,gz);g.add(gsp);
 part(g,cyl(.022,.022,1.05,10),SM('#cbd5e1',{metalness:.8,roughness:.25}),gx-.18,.68,gz);part(g,sph(.045),SM('#fbbf24',{metalness:.8,roughness:.2}),gx-.18,1.22,gz);
 const fgeo=new THREE.PlaneGeometry(.46,.3,12,4);fgeo.translate(.23,0,0);const flag=part(g,fgeo,new THREE.MeshStandardMaterial({map:cvTex(64,48,(x)=>{for(let i=0;i<4;i++)for(let j=0;j<3;j++){x.fillStyle=(i+j)%2?'#111827':'#fff';x.fillRect(i*16,j*16,16,16);}}),side:THREE.DoubleSide,roughness:.7}),gx-.18,1.03,gz);
 flag.userData.base=Float32Array.from(fgeo.attributes.position.array);
 const sp=[];for(let i=0;i<24;i++){const a=Math.random()*Math.PI*2,r=.25+Math.random()*.25;sp.push(Math.cos(a)*r,Math.random()*1,Math.sin(a)*r);}const spg=new THREE.BufferGeometry();spg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
 const spk=new THREE.Points(spg,new THREE.PointsMaterial({color:LIN('#bbf7d0'),size:.06,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));spk.position.set(gx,.15,gz);g.add(spk);
 const sh=new THREE.Shape();for(let i=0;i<10;i++){const q=i%2?.12:.27,a=Math.PI/2+i*Math.PI/5;i?sh.lineTo(Math.cos(a)*q,Math.sin(a)*q):sh.moveTo(Math.cos(a)*q,Math.sin(a)*q);}
 const starG=new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:3});starG.center();
 const starM=SM('#fbbf24',{emissive:'#f59e0b',emissiveIntensity:.55,metalness:.55,roughness:.25}),stars=new Map();
 M.stars.forEach(k=>{const[x,y]=k.split(',').map(Number),s=new THREE.Group();s.position.set(ox+x,.5,oz+y);part(s,starG,starM);const gl=glowSprite('#fde047',.75,.4);s.add(gl);g.add(s);stars.set(k,s);});
 const pop=part(g,new THREE.TorusGeometry(.3,.04,8,24),new THREE.MeshBasicMaterial({color:LIN('#fde047'),transparent:true,blending:THREE.AdditiveBlending}),0,.5,0,{shadow:false,rx:Math.PI/2});pop.visible=false;
 const ch=makeChar3(curChar().id);g.add(ch);const trail=new THREE.Group();g.add(trail);
 three.ref={...three.ref,kind:'maze',ox,oz,ch,stars,trail,trailN:-1,pop,flag,ring,spk,span,walls,lab3:null,racers:null};
 fitCamera();
}
function buildDraw3D(){
 const th=TH(),g=three.grp;clear3();setupWorld(7);
 const wood=noiseTex('#a16207','#713f12',400);part(g,rbox(8.6,.3,8.6,.12),new THREE.MeshStandardMaterial({map:wood,roughness:.8}),0,-.2,0,{shadow:false});
 const paper=cvTex(512,512,(x,w,h)=>{x.fillStyle=th.board;x.fillRect(0,0,w,h);x.strokeStyle=th.dark?'rgba(148,163,184,.25)':'rgba(99,102,241,.22)';x.lineWidth=1.5;for(let i=0;i<=20;i++){const p=i*w/20;x.beginPath();x.moveTo(p,0);x.lineTo(p,h);x.moveTo(0,p);x.lineTo(w,p);x.stroke();}});
 part(g,new THREE.BoxGeometry(6.2,.04,6.2),[SM(th.board),SM(th.board),new THREE.MeshStandardMaterial({map:paper,roughness:.9}),SM(th.board),SM(th.board),SM(th.board)],0,-.02,0,{shadow:false});
 const fr=SM(th.a[0],{roughness:.5});[[0,3.15,6.5,.14],[0,-3.15,6.5,.14],[3.15,0,.14,6.5],[-3.15,0,.14,6.5]].forEach(([x,z,w,d])=>part(g,new THREE.BoxGeometry(w,.1,d),fr,x,0,z));
 if(ghostOn&&ghost.length){const pts=[];ghost.forEach(s=>{pts.push(new THREE.Vector3((s.x0-300)/100,.03,(s.y0-300)/100),new THREE.Vector3((s.x1-300)/100,.03,(s.y1-300)/100));});
  const ln=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineDashedMaterial({color:0x94a3b8,dashSize:.08,gapSize:.07}));ln.computeLineDistances();g.add(ln);}
 const segs=new THREE.Group();g.add(segs);const ch=makeChar3(curChar().id);ch.scale.setScalar(.55);g.add(ch);
 three.ref={...three.ref,kind:'draw',segs,ch,segMats:{},span:6.4};fitCamera();
}
function rebuild3d(){if(!three||screen!=='game')return;if(mode==='arm'&&A)buildArm3D();else if((mode==='maze'||mode==='lab')&&M)buildMaze3D();else if(mode==='draw')buildDraw3D();else if(mode==='robo')buildRobo3D();else if(mode==='arac'&&VH)buildArac3D();}
function fitCamera(){
 if(!three||!three.ref.kind)return;const cam=three.cam;
 const f0=three.ref,ex=f0.kind==='maze'?Math.max(M.cols,M.rows*.9)+1.4:f0.kind==='robo'?20:f0.kind==='arm'?10:f0.kind==='arac'?(f0.ty==='plane'?11:f0.ty==='car'?ARAC[cur].world.w*VS.car+1:f0.ty==='drone'?21:52):7,vf=cam.fov*Math.PI/180,a=FIT.w/Math.max(1,FIT.H),hf=2*Math.atan(Math.tan(vf/2)*a);
 three.dist=Math.max((ex/2)/Math.tan(hf/2),(ex*.62/2)/Math.tan(vf/2))*1.12+1.4;
 cam.setViewOffset(FIT.W,FIT.H,(FIT.fitR-FIT.offL)/2,-(FIT.top-FIT.bot)/2,FIT.W,FIT.H);cam.updateProjectionMatrix();
}
const segGeo=()=>keepG('seg',()=>{const g=new THREE.CylinderGeometry(.032,.032,1,10);g.rotateZ(Math.PI/2);return g;});
function sync3d(t){
 const f=three.ref;
 if(f.clouds)f.clouds.forEach((c,i)=>{c.position.y+=Math.sin(t*.5+i)*.002;c.rotation.y=t*.03*(i%2?1:-1);});
 if(f.kind==='maze'&&R){
  const y=animChar3(f.ch,t,R.mv||0,R.odo||0);f.ch.position.set(f.ox+R.dx+Math.cos(R.da)*R.bump,.09+y+(R.win||0)*.4,f.oz+R.dy+Math.sin(R.da)*R.bump);f.ch.rotation.y=-R.da;
  f.stars.forEach((s,k)=>{s.visible=!R.got.has(k);s.rotation.y=t*1.8;s.position.y=.52+Math.sin(t*2+s.position.x)*.06;});
  f.ring.scale.setScalar(1+Math.sin(t*3)*.06);f.spk.rotation.y=t*.8;
  const pa=f.flag.geometry.attributes.position,b=f.flag.userData.base;for(let i=0;i<pa.count;i++){const x=b[i*3];pa.array[i*3+2]=Math.sin(x*14-t*6)*.035*(x/.46);}pa.needsUpdate=true;f.flag.geometry.computeVertexNormals();
  if(R.pop){f.pop.visible=true;f.pop.position.set(f.ox+R.pop.x,.5,f.oz+R.pop.y);f.pop.scale.setScalar(1+R.pop.t*1.6);f.pop.material.opacity=1-R.pop.t;}else f.pop.visible=false;
  if(mode==='lab')syncLab3(f,t);
  if(f.trailN!==R.trail.length){while(f.trail.children.length)f.trail.remove(f.trail.children[0]);const tg=keepG('trail',()=>new THREE.CylinderGeometry(.07,.07,.015,16)),tm=f.tm||(f.tm=SM(TH().a[0],{emissive:TH().a[0],emissiveIntensity:.8,transparent:true,opacity:.75}));
   R.trail.forEach(([x,y])=>part(f.trail,tg,tm,f.ox+x,.105,f.oz+y,{shadow:false}));f.trailN=R.trail.length;}
 }else if(f.kind==='draw'&&T){
  while(f.segs.children.length>T.segs.length*2)f.segs.remove(f.segs.children[f.segs.children.length-1]);
  T.segs.forEach((s,i)=>{let o=f.segs.children[i*2],j=f.segs.children[i*2+1];if(!o){const mm=f.segMats[s.c]||(f.segMats[s.c]=SM(s.c,{emissive:s.c,emissiveIntensity:.3,roughness:.4}));o=part(f.segs,segGeo(),mm);j=part(f.segs,sph(.032,10,8),mm);}
   const x0=(s.x0-300)/100,z0=(s.y0-300)/100,x1=(s.x1-300)/100,z1=(s.y1-300)/100,L=Math.hypot(x1-x0,z1-z0);o.scale.x=Math.max(L,.001);o.position.set((x0+x1)/2,.04,(z0+z1)/2);o.rotation.y=-Math.atan2(z1-z0,x1-x0);j.position.set(x1,.04,z1);});
  const y=animChar3(f.ch,t,T.mv||0,(T.odo||0)/100);f.ch.position.set((T.x-300)/100,.02+y*.55,(T.y-300)/100);f.ch.rotation.y=-(T.h-90)*Math.PI/180;
 }
 if(f.kind==='robo')syncRobo3(t);else if(f.kind==='arac')syncArac3(t);else if(f.kind==='arm')syncArm3(t);
 const o=three.orbit,d=three.dist*three.zoom;if(three.scene.fog){three.scene.fog.near=d*1.4;three.scene.fog.far=d*3.2;}const pn=three.pan||(three.pan={x:0,z:0});const py=pn.y||0;three.cam.position.set(pn.x+d*Math.cos(o.el)*Math.sin(o.az),py+d*Math.sin(o.el),pn.z+d*Math.cos(o.el)*Math.cos(o.az));three.cam.lookAt(pn.x,py,pn.z);
}
function loop3d(t){requestAnimationFrame(loop3d);if(!three||!use3()||screen!=='game'||!three.ref.kind)return;sync3d(t/1000);three.r.render(three.scene,three.cam);}
three=init3D();
if(three){requestAnimationFrame(loop3d);
 const c3=$('#stage3d'),pts=new Map();let pinch=null;const pd=()=>{const[a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
 c3.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{c3.setPointerCapture(e.pointerId);}catch(_){}c3.style.cursor='grabbing';if(pts.size===2){const[a,b]=[...pts.values()];pinch={d:pd(),z:three.zoom,mx:(a.x+b.x)/2,my:(a.y+b.y)/2};}else if(e.button===2||e.shiftKey)pts.get(e.pointerId).pan=1;});
 c3.addEventListener('contextmenu',e=>e.preventDefault());
 c3.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;
  const panBy=(dx,dy)=>{const az=three.orbit.az,sc=three.dist*three.zoom*.0016,pn=three.pan||(three.pan={x:0,z:0});pn.x-= (dx*Math.cos(az)+dy*Math.sin(az))*sc;pn.z-=(-dx*Math.sin(az)+dy*Math.cos(az))*sc;pn.x=clamp(pn.x,-12,12);pn.z=clamp(pn.z,-12,12);};
  if(pts.size===1){if(p.pan)panBy(e.clientX-p.x,e.clientY-p.y);else{three.orbit.az-=(e.clientX-p.x)*.008;three.orbit.el=clamp(three.orbit.el+(e.clientY-p.y)*.005,.25,1.5);}}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:p.pan});if(pts.size===2&&pinch){three.zoom=clamp(pinch.z*pinch.d/Math.max(1,pd()),.4,2.6);const[a,b]=[...pts.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;panBy(mx-pinch.mx,my-pinch.my);pinch.mx=mx;pinch.my=my;}});
 const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(!pts.size)c3.style.cursor='grab';};c3.addEventListener('pointerup',up);c3.addEventListener('pointercancel',up);
 c3.addEventListener('wheel',e=>{e.preventDefault();three.zoom=clamp(three.zoom*(e.deltaY>0?1.08:.93),.45,2.4);},{passive:false});
}else{$$('[data-v="3"]').forEach(b=>{b.disabled=true;b.title='Bu cihazda 3B desteklenmiyor';});}
$('#btnCam').onclick=()=>{camI=(camI+1)%CAMS.length;Object.assign(three.orbit,CAMS[camI]);three.zoom=1;sfx.click();};
function setView(v3){if(v3&&!three){setStatus('err','Bu cihaz 3B görünümü desteklemiyor.');return;}P.settings.view3d=v3;save();sfx.click();if(v3){Object.assign(three.orbit,CAMS[0]);camI=0;three.zoom=1;sizeCanvas();rebuild3d();}sizeCanvas();draw();}
$$('#viewSeg button,#viewSeg2 button').forEach(b=>b.onclick=()=>setView(b.dataset.v==='3'));

/* ================= Karakter seçimi ================= */
const charModal=new bootstrap.Modal('#charModal');
function renderChars(){
 $('#charGrid').innerHTML=CHARS.map(c=>`<button class="char-card${c.id===curChar().id?' on':''}" data-c="${c.id}"><canvas width="192" height="192"></canvas>${c.name}</button>`).join('');
 $$('#charGrid canvas').forEach(cv=>{const id=cv.parentElement.dataset.c,x=cv.getContext('2d'),th=TH();x.fillStyle=th.dark?'#1e293b':th.stage;rr(x,6,6,180,180,28);x.fill();drawChar2D(x,id,96,92,150,0,{t:1,noArrow:true});});
}
function openChars(){renderChars();charModal.show();sfx.click();}
$('#charGrid').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;P.settings.char=b.dataset.c;save();sfx.add();renderChars();rebuild3d();draw();setTimeout(()=>charModal.hide(),250);});
$('#btnChar').onclick=openChars;

/* ================= Robotik Atölyesi: kart, parçalar, simülasyon ================= */
let PARTSL=[],SIM={out:{},tone:{},serial:[]},TRK=null,selPart=null,ledColor='kirmizi',pidN=1,wireDrag=null;
const BX=330,BY=250,BW=340,BH=200;
const pinPos=p=>{let i=PINS_D.indexOf(p);if(i>=0)return{x:BX+34+i*24,y:BY+22,top:1};i=PINS_A.indexOf(p);return{x:BX+170+i*26,y:BY+BH-22,top:0};};
const SLOTS=[[100,105],[250,105],[400,105],[550,105],[700,105],[850,105],[100,600],[250,600],[400,600],[550,600],[700,600],[850,600],[110,350],[890,350]];
const pinKind=p=>p[0]==='A'?'ana':'dig';
function partName(type,color){const base=type==='led'?`${LEDC[color||'kirmizi'][0]} LED`:PARTS[type].name;const n=PARTSL.filter(p=>p.name===base||p.name.startsWith(base+' ')).length;return n?`${base} ${n+1}`:base;}
function newPart(o){const d=PARTS[o.type];const sl=SLOTS.find(([x,y])=>!PARTSL.some(p=>Math.hypot(p.x-x,p.y-y)<60))||[500,650];
 const p={id:'p'+(pidN++),type:o.type,color:o.type==='led'?(o.color||ledColor):null,pin:o.pin||null,x:o.x??sl[0],y:o.y??sl[1],on:!!o.on,down:false,val:o.val??d.def??0,ang:0};p.name=o.name||partName(p.type,p.color);return p;}
function loadCircuit(list){PARTSL=[];(list||[]).forEach(o=>PARTSL.push(newPart(o)));selPart=null;}
function saveCircuit(){const st=S();if(!st||mode!=='robo')return;st.circuits=st.circuits||{};st.circuits[progKey()]=PARTSL.map(p=>({type:p.type,color:p.color,pin:p.pin,x:Math.round(p.x),y:Math.round(p.y),name:p.name,val:p.val,on:p.on}));save();}
function pinLabel(p){const q=PARTSL.find(x=>x.pin===p);return (PWM.includes(p)?p+'~':p)+(q?' · '+q.name:'');}
function pinOptions(kind,val){
 const list=kind==='dig'?PINS_D:kind==='pwm'?PWM:[...PINS_D,...PINS_A];let v=val;
 if(!v||!list.includes(v)){const q=PARTSL.find(x=>x.pin&&list.includes(x.pin)&&(kind==='any'?PARTS[x.type].kind==='in':PARTS[x.type].kind==='out'));v=q?q.pin:(kind==='any'?'D2':kind==='pwm'?'D9':'D13');}
 return list.map(p=>`<option value="${p}"${p===v?' selected':''}>${escH(pinLabel(p))}</option>`).join('');
}
const pinSel=(kind,val)=>`<select class="pin" data-k="${kind}" aria-label="Pin">${pinOptions(kind,val)}</select>`;
function refreshPinSelects(){$$('select.pin',ws).forEach(s=>{const v=s.value;s.innerHTML=pinOptions(s.dataset.k,v);s.value=v;});}
function circuitChanged(){saveCircuit();refreshPinSelects();renderDevre();renderEnv();updateChecklist();draw();}

/* ---- çalışma zamanı ---- */
const outLevel=p=>{if(!p.pin)return 0;const v=SIM.out[p.pin]||0;if(!PWM.includes(p.pin))return v>=128?1:0;return v/255;};
const buzzFreq=p=>{if(!p.pin)return 0;const tn=SIM.tone[p.pin];if(tn&&tn.until>performance.now())return tn.f;return (SIM.out[p.pin]||0)>=128?880:0;};
function readPin(pin){const p=PARTSL.find(x=>x.pin===pin);if(!p)return pin[0]==='D'?((SIM.out[pin]||0)>=128?1:0):0;
 switch(p.type){case 'switch':return p.on?1:0;case 'button':return p.down?1:0;case 'light':case 'temp':case 'dist':return Math.round(p.val);default:return (SIM.out[pin]||0)>=128?1:0;}}
const condR=n=>{const v=readPin(n.pin);switch(n.op){case '=1':return v>0;case '=0':return v===0;case '>':return v>n.val;case '<':return v<n.val;}return false;};
const isActive=p=>p.type==='buzzer'?buzzFreq(p)>0:outLevel(p)>.02;
const partsOfType=t=>PARTSL.filter(p=>p.type===t&&p.pin);
function serialPrint(s){SIM.serial.push(s);if(SIM.serial.length>60)SIM.serial.splice(0,SIM.serial.length-60);SIM.serialDirty=true;}
const BUZ={};
function buzzAudio(){
 const c=SND.ctx;PARTSL.forEach(p=>{if(p.type!=='buzzer')return;const f=(screen==='game'&&mode==='robo')?buzzFreq(p):0;let b=BUZ[p.id];
  if(f>0&&c&&!P.settings.muted){if(!b){const o=c.createOscillator(),g=c.createGain();o.type='square';g.gain.value=.05;o.connect(g);g.connect(SND.master);o.start();b=BUZ[p.id]={o,g};}b.o.frequency.value=f;}
  else if(b){try{b.o.stop();}catch(e){}delete BUZ[p.id];}});
 Object.keys(BUZ).forEach(id=>{if(!PARTSL.some(p=>p.id===id)||screen!=='game'||mode!=='robo'){try{BUZ[id].o.stop();}catch(e){}delete BUZ[id];}});
}
function resetSim(){SIM={out:{},tone:{},serial:SIM.serial||[]};buzzAudio();}

/* ---- görev kontrolü ---- */
function trackFrame(){
 const L=ROBO[cur];if(!TRK||!L.rules)return;const now=performance.now();
 L.rules.forEach((r,i)=>{
  if(r.k==='on'){if(partsOfType(r.type).some(isActive))TRK.flags[i]=1;}
  else if(r.k==='blink'){const a=partsOfType(r.type).some(isActive);if(TRK.last[i]!==undefined&&TRK.last[i]!==a)TRK.trans[i]=(TRK.trans[i]||0)+1;TRK.last[i]=a;if((TRK.trans[i]||0)>=r.n)TRK.flags[i]=1;}
  else if(r.k==='color'){if(PARTSL.some(p=>p.type==='led'&&p.pin&&p.color===r.color&&isActive(p)))TRK.flags[i]=1;}
  else if(r.k==='followOn'||r.k==='followOff'){const ip=partsOfType(r.inp)[0];if(!ip)return;const c=!!r.cond(readPin(ip.pin)),key='c'+i;
   if(TRK.last[key]!==c){TRK.last[key]=c;TRK.stable[i]=now;}if(now-TRK.stable[i]<380)return;const a=partsOfType(r.out).some(isActive);
   if((r.k==='followOn'&&c&&a)||(r.k==='followOff'&&!c&&!a))TRK.good[i]=(TRK.good[i]||0)+1;if((TRK.good[i]||0)>=12)TRK.flags[i]=1;}
 });
}
function checkList(){const L=ROBO[cur];return (L.rules||[]).map((r,i)=>({txt:r.txt,ok:r.k==='wire'?partsOfType(r.type).length>=(r.n||1):!!(TRK&&TRK.flags[i])}));}
let ckT=0;
function updateChecklist(){
 if(mode!=='robo'&&mode!=='arac')return;const L=curItem(),cl=mode==='robo'?checkList():(VH?aracChecks().map(([txt,ok])=>({txt,ok})):[]),done=cl.filter(c=>c.ok).length;
 $('#gDesc').innerHTML=escH(L.desc)+(cl.length?'<div class="ck-list">'+cl.map(c=>`<div class="ck${c.ok?' ok':''}"><i class="bi ${c.ok?'bi-check-circle-fill':'bi-circle'}"></i> ${escH(c.txt)}</div>`).join('')+'</div>':'')+(mode==='arac'&&L.info&&L.info.length?'<div class="ck-info">'+L.info.map(t=>`<div><i class="bi bi-info-circle-fill"></i> ${escH(t)}</div>`).join('')+'</div>':'');
 const b=$('#ckBadge');b.classList.toggle('d-none',!cl.length);b.textContent=done+'/'+cl.length;b.classList.toggle('full',cl.length&&done===cl.length);
}

/* ---- çizim ---- */
const F2=(w,s)=>`${w} ${s}px 'Nunito Variable',Nunito,system-ui,sans-serif`;
function termPos(p){const dx=p.x-500,dy=p.y-350;if(Math.abs(dy)*1.4>Math.abs(dx))return{x:p.x,y:p.y+(dy<0?44:-44),dx:0,dy:dy<0?1:-1};return{x:p.x+(dx<0?44:-44),y:p.y,dx:dx<0?1:-1,dy:0};}
function drawBoard(c){
 c.save();c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=22;c.shadowOffsetY=10;rr(c,BX,BY,BW,BH,16);c.fillStyle='#0e7490';c.fill();c.restore();
 const g=c.createLinearGradient(BX,BY,BX,BY+BH);g.addColorStop(0,'#0891b2');g.addColorStop(1,'#0e7490');rr(c,BX,BY,BW,BH,16);c.fillStyle=g;c.fill();
 c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;for(let i=0;i<6;i++){c.beginPath();c.moveTo(BX+40+i*45,BY+60);c.lineTo(BX+60+i*45,BY+140);c.stroke();}
 c.fillStyle='#cbd5e1';rr(c,BX-20,BY+48,44,46,4);c.fill();c.fillStyle='#94a3b8';c.fillRect(BX-16,BY+56,30,30);
 c.fillStyle='#1f2937';rr(c,BX-14,BY+120,34,40,5);c.fill();
 c.fillStyle='#111827';rr(c,BX+120,BY+78,140,44,5);c.fill();c.fillStyle='#9ca3af';for(let i=0;i<10;i++){c.fillRect(BX+128+i*13,BY+72,5,6);c.fillRect(BX+128+i*13,BY+122,5,6);}
 c.fillStyle='#e2e8f0';c.font=F2(900,17);c.textAlign='center';c.fillText('BlokKart UNO',BX+190,BY+106);
 c.fillStyle='#0f172a';rr(c,BX+24,BY+10,PINS_D.length*24,24,5);c.fill();rr(c,BX+90,BY+BH-34,PINS_A.length*26+82,24,5);c.fill();
 c.font=F2(800,10);c.fillStyle='#e0f2fe';
 PINS_D.forEach(p=>{const q=pinPos(p),used=PARTSL.find(x=>x.pin===p);c.fillStyle=used?PARTS[used.type].wire:'#475569';c.fillRect(q.x-5,q.y-5,10,10);c.fillStyle='#e0f2fe';c.fillText((PWM.includes(p)?'~':'')+p.slice(1),q.x,q.y+26);});
 PINS_A.forEach(p=>{const q=pinPos(p),used=PARTSL.find(x=>x.pin===p);c.fillStyle=used?PARTS[used.type].wire:'#475569';c.fillRect(q.x-5,q.y-5,10,10);c.fillStyle='#e0f2fe';c.fillText(p,q.x,q.y-14);});
 [['5V',BX+104],['GND',BX+134]].forEach(([t,x])=>{c.fillStyle=t==='GND'?'#111':'#dc2626';c.fillRect(x-5,BY+BH-27,10,10);c.fillStyle='#e0f2fe';c.fillText(t,x,BY+BH-41);});
 c.fillStyle='#e0f2fe';c.font=F2(800,10);c.textAlign='left';c.fillText('DİJİTAL (D2–D13)  ~ = PWM',BX+26,BY+54);c.fillText('ANALOG',BX+170,BY+BH-48);
 const on13=(SIM.out.D13||0)>=128;c.fillStyle=on13?'#fb923c':'#7c2d12';c.beginPath();c.arc(BX+300,BY+64,5,0,7);c.fill();if(on13){c.fillStyle='rgba(251,146,60,.35)';c.beginPath();c.arc(BX+300,BY+64,11,0,7);c.fill();}
 c.fillStyle='#4ade80';c.beginPath();c.arc(BX+300,BY+82,5,0,7);c.fill();c.fillStyle='#e0f2fe';c.textAlign='right';c.fillText('L',BX+290,BY+68);c.fillText('ON',BX+290,BY+86);c.textAlign='center';
}
function drawWire(c,a,ad,b,top,col,dash){
 c.save();c.lineCap='round';if(dash)c.setLineDash([10,8]);
 const cp1x=a.x+ad.dx*80,cp1y=a.y+ad.dy*80,cp2x=b.x,cp2y=b.y+(top?-80:80);
 c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=8;c.beginPath();c.moveTo(a.x,a.y);c.bezierCurveTo(cp1x,cp1y,cp2x,cp2y,b.x,b.y);c.stroke();
 c.strokeStyle=col;c.lineWidth=5;c.beginPath();c.moveTo(a.x,a.y);c.bezierCurveTo(cp1x,cp1y,cp2x,cp2y,b.x,b.y);c.stroke();c.restore();
}
const DP={
 led(c,p,lv){const col=LEDC[p.color||'kirmizi'][1];
  if(lv>0){const g=c.createRadialGradient(0,-6,4,0,-6,70);g.addColorStop(0,col);g.addColorStop(.35,col+'88');g.addColorStop(1,col+'00');c.globalAlpha=lv;c.fillStyle=g;c.beginPath();c.arc(0,-6,70,0,7);c.fill();c.globalAlpha=1;}
  c.strokeStyle='#94a3b8';c.lineWidth=3;c.beginPath();c.moveTo(-6,12);c.lineTo(-6,30);c.moveTo(6,12);c.lineTo(6,34);c.stroke();
  c.fillStyle=col;c.globalAlpha=lv>0?1:.55;c.beginPath();c.arc(0,-8,19,Math.PI,0);c.lineTo(19,12);c.lineTo(-19,12);c.closePath();c.fill();c.globalAlpha=1;
  c.fillStyle='rgba(0,0,0,.18)';c.fillRect(-22,10,44,6);c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-7,-14,5,9,-.3,0,7);c.fill();},
 fan(c,p,lv){c.fillStyle='#1e293b';rr(c,-38,-38,76,76,12);c.fill();c.fillStyle='#0f172a';c.beginPath();c.arc(0,0,32,0,7);c.fill();
  c.save();c.rotate(p.ang||0);c.fillStyle=lv>0?'#38bdf8':'#94a3b8';for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);c.beginPath();c.ellipse(15,0,15,7,.35,0,7);c.fill();}c.restore();
  c.fillStyle='#e2e8f0';c.beginPath();c.arc(0,0,7,0,7);c.fill();c.fillStyle='#64748b';[[-30,-30],[30,-30],[-30,30],[30,30]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,3,0,7);c.fill();});},
 buzzer(c,p,lv,f){if(f>0){c.strokeStyle='rgba(236,72,153,.7)';c.lineWidth=3;for(let i=1;i<=3;i++){c.beginPath();c.arc(0,0,28+i*9,-.6,.6);c.stroke();c.beginPath();c.arc(0,0,28+i*9,Math.PI-.6,Math.PI+.6);c.stroke();}}
  c.fillStyle='#111827';c.beginPath();c.arc(0,0,27,0,7);c.fill();c.strokeStyle='#334155';c.lineWidth=3;c.beginPath();c.arc(0,0,18,0,7);c.stroke();c.fillStyle='#0f172a';c.beginPath();c.arc(0,0,5,0,7);c.fill();
  c.fillStyle='#e2e8f0';c.font=F2(900,12);c.fillText('+',-14,-12);},
 switch(c,p){c.fillStyle='#475569';rr(c,-40,-20,80,40,10);c.fill();c.fillStyle=p.on?'#22c55e':'#64748b';rr(c,-32,-12,64,24,12);c.fill();
  c.fillStyle='#f8fafc';c.beginPath();c.arc(p.on?18:-18,0,13,0,7);c.fill();c.fillStyle='#fff';c.font=F2(900,11);c.fillText(p.on?'AÇIK':'KAPALI',0,36);},
 button(c,p){c.fillStyle='#1f2937';rr(c,-28,-28,56,56,8);c.fill();c.fillStyle='#9ca3af';[[-22,-22],[22,-22],[-22,22],[22,22]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,3,0,7);c.fill();});
  c.fillStyle=p.down?'#991b1b':'#ef4444';c.beginPath();c.arc(0,p.down?2:0,p.down?14:17,0,7);c.fill();if(!p.down){c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(-5,-6,6,0,7);c.fill();}},
 light(c,p){c.fillStyle='#7c3aed';rr(c,-34,-26,68,52,8);c.fill();c.fillStyle='#fde68a';c.beginPath();c.arc(0,-4,13,0,7);c.fill();c.strokeStyle='#b45309';c.lineWidth=2;c.beginPath();c.moveTo(-8,-8);for(let i=0;i<5;i++)c.lineTo(-8+i*4,i%2?-1:-8);c.stroke();
  c.fillStyle='#fff';c.font=F2(900,11);c.fillText('☀ '+Math.round(p.val),0,20);},
 temp(c,p){c.fillStyle='#2563eb';rr(c,-34,-26,68,52,8);c.fill();c.fillStyle='#111827';c.beginPath();c.arc(-10,-6,11,Math.PI*.5,Math.PI*1.5);c.lineTo(2,-17);c.lineTo(2,5);c.closePath();c.fill();
  c.fillStyle='#ef4444';rr(c,12,-18,6,20,3);c.fill();c.beginPath();c.arc(15,4,5,0,7);c.fill();c.fillStyle='#fff';c.font=F2(900,11);c.fillText(Math.round(p.val)+'°C',0,20);},
 dist(c,p){c.fillStyle='#1d4ed8';rr(c,-46,-26,92,52,6);c.fill();[-22,22].forEach(x=>{c.fillStyle='#cbd5e1';c.beginPath();c.arc(x,-4,14,0,7);c.fill();c.fillStyle='#334155';c.beginPath();c.arc(x,-4,9,0,7);c.fill();});
  c.fillStyle='#fff';c.font=F2(900,11);c.fillText(Math.round(p.val)+' cm',0,20);},
};
let RBND=null,rbFreeze=false;
function roboBounds(){if(rbFreeze&&RBND)return RBND;let x0=BX-50,y0=BY-40,x1=BX+BW+30,y1=BY+BH+30;PARTSL.forEach(p=>{x0=Math.min(x0,p.x-80);x1=Math.max(x1,p.x+80);y0=Math.min(y0,p.y-75);y1=Math.max(y1,p.y+80);});
 if(!PARTSL.length){y0=Math.min(y0,110);}RBND={x0,y0,x1,y1};return RBND;}
function roboXform(){const d=FIT.dpr,rx=FIT.x*d,ry=FIT.y*d,rw=FIT.w*d,rh=FIT.h*d,b=roboBounds(),bw=b.x1-b.x0,bh=b.y1-b.y0,k=Math.min(rw/bw,rh/bh,2.2*d);return{k,bx:rx+(rw-bw*k)/2-b.x0*k,by:ry+(rh-bh*k)/2-b.y0*k};}
function drawRobo(){
 const th=TH();stageBg();applyView();const{k,bx,by}=roboXform();ctx.transform(k,0,0,k,bx,by);
 const bb=roboBounds();ctx.save();ctx.shadowColor='rgba(0,0,0,.2)';ctx.shadowBlur=24;rr(ctx,bb.x0-10,bb.y0-10,bb.x1-bb.x0+20,bb.y1-bb.y0+20,30);ctx.fillStyle=th.dark?'rgba(15,23,42,.75)':'rgba(255,255,255,.7)';ctx.fill();ctx.restore();
 ctx.fillStyle=th.dark?'rgba(148,163,184,.18)':'rgba(13,148,136,.16)';for(let x=bb.x0+10;x<bb.x1;x+=30)for(let y=bb.y0+10;y<bb.y1;y+=30){ctx.beginPath();ctx.arc(x,y,1.6,0,7);ctx.fill();}
 drawBoard(ctx);
 PARTSL.forEach(p=>{if(!p.pin)return;const t=termPos(p),q=pinPos(p.pin);drawWire(ctx,t,t,q,q.top,p.type==='led'?(p.color==='beyaz'?'#94a3b8':LEDC[p.color][1]):PARTS[p.type].wire);});
 if(wireDrag){const p=wireDrag.part,t=termPos(p);drawWire(ctx,t,t,wireDrag.cur,wireDrag.cur.y<BY+BH/2,'#64748b',true);}
 ctx.textAlign='center';ctx.textBaseline='alphabetic';
 PARTSL.forEach(p=>{const t=termPos(p),lv=outLevel(p),f=p.type==='buzzer'?buzzFreq(p):0;
  ctx.save();ctx.translate(p.x,p.y);
  if(p===selPart){ctx.setLineDash([6,5]);ctx.strokeStyle=th.a[0];ctx.lineWidth=3;rr(ctx,-50,-50,100,100,16);ctx.stroke();ctx.setLineDash([]);}
  DP[p.type](ctx,p,lv,f);ctx.restore();
  ctx.fillStyle=p.pin?'#0f172a':'#ef4444';ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(t.x,t.y,8,0,7);ctx.fill();ctx.stroke();
  const ly=t.dy>0?p.y-50:t.dy<0?p.y+62:p.y+58;ctx.font=F2(800,13);ctx.fillStyle=th.dark?'#e2e8f0':'#1e293b';ctx.fillText(p.name+(p.pin?' → '+p.pin:' (bağlı değil)'),p.x,ly);});
 if(!PARTSL.length){ctx.font=F2(800,20);ctx.fillStyle=th.dark?'#cbd5e1':'#475569';ctx.fillText('Paneldeki “Devre” sekmesinden parça ekle',500,140);}
 ctx.setTransform(1,0,0,1,0,0);
}
let lastT=0,envT=0;
function roboLoop(t){
 requestAnimationFrame(roboLoop);if(screen!=='game'||mode!=='robo'){if(Object.keys(BUZ).length)buzzAudio();return;}
 const dt=Math.min(64,t-(lastT||t));lastT=t;PARTSL.forEach(p=>{if(p.type==='fan')p.ang=(p.ang||0)+outLevel(p)*dt*.02;});
 buzzAudio();if(running){trackFrame();if(t-ckT>200){ckT=t;updateChecklist();const cl=checkList();if(cl.length&&cl.every(c=>c.ok)&&!TRK.won){TRK.won=true;setTimeout(()=>{stopFlag=true;},700);}}}
 if(SIM.serialDirty&&t-envT>150){envT=t;SIM.serialDirty=false;renderSerial();}
 draw();
}
requestAnimationFrame(roboLoop);
function renderSerial(){const b=$('#serialBox');$('#serialOut').textContent=SIM.serial.slice(-8).join('\n');if(SIM.serial.length&&b.classList.contains('auto'))b.classList.remove('d-none');}
$('#btnLineDraw').onclick=()=>{sfx.click();if(running)return;const on=!lineDrawOn;setLineDraw(on);if(on){if(use3())setView(false);setStatus('info',DRAWL.length>1?'Çizim açık: kırmızı BİTİŞ ucundan devam et ya da başka yere dokunup yeni çizgi başlat.':'Çizim açık: sahneye parmağınla/farenle basılı tutarak siyah çizgini çiz.');}else setStatus('info','Çizim kapalı. Sahneyi artık sürükleyerek kaydırabilirsin.');};
$('#btnLineClear').onclick=()=>{sfx.del();if(running)return;DRAWL=[];saveLine();setLineDraw(true);resetVeh();updateChecklist();renderTelem();if(use3())rebuild3d();setStatus('info','Çizgi silindi. Yeniden çiz!');};
$('#btnSerial').onclick=()=>{const b=$('#serialBox');b.classList.toggle('d-none');b.classList.remove('auto');sfx.click();setTimeout(sizeCanvas,30);};
$('#serialClose').onclick=()=>{$('#serialBox').classList.add('d-none');$('#serialBox').classList.remove('auto');setTimeout(sizeCanvas,30);};

/* ---- Ortam (girişler) ---- */
let envSizeT;
function renderEnv(){
 const el=$('#envCard'),ins=PARTSL.filter(p=>PARTS[p.type].kind==='in');
 if(mode!=='robo'||!ins.length){el.classList.add('d-none');el.innerHTML='';}
 else{el.classList.remove('d-none');
  el.innerHTML='<span class="env-t"><i class="bi bi-sliders2"></i> Ortam</span>'+ins.map(p=>{const d=PARTS[p.type];
   if(p.type==='switch')return `<button class="env-sw${p.on?' on':''}" data-id="${p.id}"><i class="bi ${p.on?'bi-toggle-on':'bi-toggle-off'}"></i> ${escH(p.name)}: ${p.on?'AÇIK':'KAPALI'}</button>`;
   if(p.type==='button')return `<button class="env-btn${p.down?' on':''}" data-id="${p.id}"><i class="bi bi-hand-index-thumb"></i> ${escH(p.name)}: basılı tut</button>`;
   return `<label class="env-sl"><i class="bi ${d.icon}"></i><span class="d-none d-sm-inline">${escH(p.name)}</span><input type="range" min="${d.min}" max="${d.max}" value="${p.val}" data-id="${p.id}" aria-label="${escH(p.name)}"><b data-v="${p.id}">${Math.round(p.val)}${d.unit}</b></label>`;}).join('');}
 clearTimeout(envSizeT);envSizeT=setTimeout(sizeCanvas,40);
}
const envCard=$('#envCard'),pById=id=>PARTSL.find(p=>p.id===id);
envCard.addEventListener('click',e=>{const b=e.target.closest('.env-sw');if(!b)return;const p=pById(b.dataset.id);p.on=!p.on;sfx.click();renderEnv();saveCircuit();});
envCard.addEventListener('pointerdown',e=>{const b=e.target.closest('.env-btn');if(!b)return;const p=pById(b.dataset.id);p.down=true;b.classList.add('on');try{b.setPointerCapture(e.pointerId);}catch(_){}sfx.click();});
const envUp=e=>{const b=e.target.closest&&e.target.closest('.env-btn');if(!b)return;const p=pById(b.dataset.id);if(p)p.down=false;b.classList.remove('on');};
envCard.addEventListener('pointerup',envUp);envCard.addEventListener('pointercancel',envUp);envCard.addEventListener('contextmenu',e=>e.preventDefault());
envCard.addEventListener('input',e=>{const r=e.target.closest('input[type=range]');if(!r)return;const p=pById(r.dataset.id);p.val=+r.value;const b=envCard.querySelector(`[data-v="${p.id}"]`);if(b)b.textContent=Math.round(p.val)+PARTS[p.type].unit;});
envCard.addEventListener('change',()=>saveCircuit());

/* ---- Devre sekmesi ---- */
function setTab(t){panel.classList.toggle('tab-devre',t==='devre');$$('#cpTabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));}
$('#cpTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){setTab(b.dataset.tab);sfx.click();}});
function renderDevre(){
 if(mode!=='robo')return;const L=ROBO[cur],allowed=L.parts||Object.keys(PARTS);
 $('#ledColors').innerHTML=allowed.includes('led')?'<span class="small fw-bold me-1">LED rengi:</span>'+Object.entries(LEDC).map(([k,v])=>`<button class="lc${k===ledColor?' on':''}" data-c="${k}" style="background:${v[1]}" title="${v[0]}" aria-label="${v[0]}"></button>`).join(''):'';
 $('#partsLib').innerHTML=allowed.map(t=>`<button class="pl-add" data-t="${t}"><i class="bi ${PARTS[t].icon}"${t==='led'?` style="color:${LEDC[ledColor][1]}"`:''}></i><span>${PARTS[t].name}</span></button>`).join('');
 $('#partsList').innerHTML=PARTSL.length?PARTSL.map(p=>{const d=PARTS[p.type],list=d.pins==='ana'?PINS_A:PINS_D;
  const opts='<option value="">— bağla —</option>'+list.filter(q=>q===p.pin||!PARTSL.some(x=>x.pin===q)).map(q=>`<option value="${q}"${q===p.pin?' selected':''}>${PWM.includes(q)?q+' ~':q}</option>`).join('');
  return `<div class="pl-item${p===selPart?' sel':''}" data-id="${p.id}"><i class="bi ${d.icon}" style="color:${p.type==='led'?LEDC[p.color][1]:d.wire}"></i><span class="pl-name">${escH(p.name)}</span><select class="pl-pin form-select form-select-sm" aria-label="Pin">${opts}</select>${p.type==='led'?`<select class="pl-col form-select form-select-sm" aria-label="Renk">${Object.entries(LEDC).map(([k,v])=>`<option value="${k}"${k===p.color?' selected':''}>${v[0]}</option>`).join('')}</select>`:''}<button class="pl-del" aria-label="Sil"><i class="bi bi-trash3"></i></button></div>`;}).join('')
  :'<div class="small text-body-secondary">Henüz parça yok. Yukarıdan bir parça ekle.</div>';
}
const dv=$('#devrePane');
dv.addEventListener('click',e=>{
 const lc=e.target.closest('.lc');if(lc){ledColor=lc.dataset.c;renderDevre();sfx.click();return;}
 const ad=e.target.closest('.pl-add');if(ad){if(PARTSL.length>=14){setStatus('err','Kartta en fazla 14 parça olabilir.');return;}const t=ad.dataset.t,d=PARTS[t],list=d.pins==='ana'?PINS_A:PINS_D;
  const p=newPart({type:t});const free=list.find(q=>!PARTSL.some(x=>x.pin===q));p.pin=null;PARTSL.push(p);selPart=p;sfx.add();circuitChanged();
  setStatus('info',`${escH(p.name)} eklendi. Şimdi pinini seç ya da parçanın ucundaki noktayı karttaki bir pine sürükle.${free?` (Öneri: ${free})`:''}`);return;}
 const del=e.target.closest('.pl-del');if(del){const id=del.closest('.pl-item').dataset.id;PARTSL=PARTSL.filter(p=>p.id!==id);if(selPart&&selPart.id===id)selPart=null;sfx.del();circuitChanged();return;}
 const it=e.target.closest('.pl-item');if(it&&!e.target.closest('select')){selPart=pById(it.dataset.id);renderDevre();draw();}
});
dv.addEventListener('change',e=>{const it=e.target.closest('.pl-item');if(!it)return;const p=pById(it.dataset.id);
 if(e.target.classList.contains('pl-pin')){p.pin=e.target.value||null;sfx.add();}
 if(e.target.classList.contains('pl-col')){const old=p.name;p.color=e.target.value;if(/LED/.test(old)){p.name='';p.name=partName('led',p.color);}}
 circuitChanged();});

/* ---- Arduino kodu ---- */
function genArduino(ns){
 const K=s=>`<span class="kw">${s}</span>`,Fn=s=>`<span class="fn">${s}</span>`,N=s=>`<span class="num">${s}</span>`,C=s=>`<span style="color:#94a3b8">${escH(s)}</span>`;
 const num=p=>p&&p[0]==='A'?p:(p||'').slice(1),rd=p=>p&&p[0]==='A'?`${Fn('analogRead')}(${N(p)})`:`${Fn('digitalRead')}(${N(num(p))})`;
 let hasSer=false;const g=(a,ind)=>a.map(n=>{const i2=ind+'  ',b=x=>x&&x.length?g(x,i2)+'\n':'';switch(n.t){
  case 'dwrite':return `${ind}${Fn('digitalWrite')}(${N(num(n.pin))}, ${K(n.v?'HIGH':'LOW')});`;
  case 'awrite':return `${ind}${Fn('analogWrite')}(${N(num(n.pin))}, ${N(n.n)});`;
  case 'tone':return `${ind}${Fn('tone')}(${N(num(n.pin))}, ${N(n.note)}, ${N(n.n)});`;
  case 'wait':return `${ind}${Fn('delay')}(${N(n.n)});`;
  case 'serial':hasSer=true;return `${ind}Serial.${Fn('println')}(${rd(n.pin)});`;
  case 'repeat':return `${ind}${K('for')} (${K('int')} i = ${N(0)}; i &lt; ${N(n.n)}; i++) {\n${b(n.body)}${ind}}`;
  case 'forever':return `${ind}${K('while')} (${K('true')}) {\n${b(n.body)}${ind}}`;
  case 'rif':{const c=n.op==='=1'?`${rd(n.pin)} == ${K('HIGH')}`:n.op==='=0'?`${rd(n.pin)} == ${K('LOW')}`:`${rd(n.pin)} ${n.op==='>'?'&gt;':'&lt;'} ${N(n.val)}`;return `${ind}${K('if')} (${c}) {\n${b(n.body)}${ind}} ${K('else')} {\n${b(n.else)}${ind}}`;}
  default:return '';}}).join('\n');
 const fi=ns.findIndex(n=>n.t==='forever'),pre=fi<0?ns:ns.slice(0,fi),loop=fi<0?[]:ns[fi].body,post=fi<0?[]:ns.slice(fi+1);
 const preS=g(pre,'  '),loopS=g(loop,'  ');
 const setup=PARTSL.filter(p=>p.pin).map(p=>`  ${Fn('pinMode')}(${N(num(p.pin))}, ${K(PARTS[p.type].kind==='out'?'OUTPUT':'INPUT')});  ${C('// '+p.name)}`);
 if(hasSer)setup.push(`  Serial.${Fn('begin')}(${N(9600)});`);
 return C('// BlokKod Atölyesi → Arduino (C++) kodu')+'\n'+C('// Not: Sensörler bu simülasyonda doğrudan birimle okunur (°C, cm).')+'\n\n'+
  `${K('void')} ${Fn('setup')}() {\n${setup.join('\n')}${setup.length?'\n':''}${preS}${preS?'\n':''}}\n\n${K('void')} ${Fn('loop')}() {\n${loopS}${loopS?'\n':''}${post.length?C('  // “Sürekli tekrarla”dan sonraki bloklar hiç çalışmaz')+'\n':''}}`;
}

/* ================= Araç Kitleri: fizik, sensörler, çizim ================= */
let VH=null;
const rad=d=>d*Math.PI/180;
const AL=()=>ARAC[cur];
function resetVeh(){
 const L=AL(),s=L.start;
 VH={ty:L.veh,x:s.x,y:s.y,z:s.z||0,hd:s.h||0,v:s.v||0,motor:'dur',thr:s.thr||0,elev:0,rud:0,ground:!(s.z>0),crashed:false,crashMsg:'',dist:0,moveT:0,maxV:s.v||0,maxZ:s.z||0,maxX:s.x,band:0,
  lap:{q:null,n:0,off:0},rings:new Set(),vis:{A:0,B:0,C:0,U:0},photo:false,flash:0,bat:100,landed:null,spin:0,trail:[[s.x,s.y]],won:false,
  lights:false,wiper:false,tIn:0,tInOn:0,tOut:0,tOutOff:0,tR:0,tRon:0,tD:0,tDoff:0,linePos:0,lineDone:false,fireOut:false,water:1,splash:0,found:false,person:L.world.rescue?(resetVeh.force||'ABC'[Math.floor(Math.random()*3)]):null};
 if(L.world.draw&&DRAWL.length>1){const a=DRAWL[0],b=DRAWL[Math.min(DRAWL.length-1,4)];VH.x=a[0];VH.y=a[1];VH.hd=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;VH.trail=[[a[0],a[1]]];}
 draw();
}
function inZone(){const z=AL().world.zone;return !!(VH&&z&&Math.abs(VH.x-z.x)<z.w/2&&Math.abs(VH.y-z.y)<z.h/2);}
function onRunway(x,y){const r=AL().world.runway;return !!r&&x>=r.x0&&x<=r.x1&&Math.abs(y-r.y)<=r.w/2;}
function landedAt(p,r){return !!(VH&&p&&VH.landed&&VH.landed!=='rw'&&VH.ground&&Math.hypot(VH.x-p[0],VH.y-p[1])<=r);}
/* --- araba --- */
const ptInObst=(x,y)=>{const W=AL().world;if(x<0||y<0||x>W.w||y>W.h)return true;return (W.obst||[]).some(o=>x>o.x&&x<o.x+o.w&&y>o.y&&y<o.y+o.h);};
function carCollide(x,y){const W=AL().world,r=13;if(x<r||y<r||x>W.w-r||y>W.h-r)return true;return (W.obst||[]).some(o=>x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r);}
function carRay(){let best=300,hit=null;[-12,0,12].forEach(a=>{const h=rad(VH.hd+a),fx=VH.x+Math.cos(rad(VH.hd))*15,fy=VH.y+Math.sin(rad(VH.hd))*15;
 for(let d=0;d<300;d+=2){const x=fx+Math.cos(h)*d,y=fy+Math.sin(h)*d;if(ptInObst(x,y)){if(d<best){best=d;hit={x,y};}break;}}});VH.ray=hit;return best;}
/* --- kendi çizdiğin çizgi --- */
let DRAWL=[],DRAWC=[0],lineDrawOn=false;
function lineCum(){DRAWC=[0];for(let i=1;i<DRAWL.length;i++)DRAWC.push(DRAWC[i-1]+Math.hypot(DRAWL[i][0]-DRAWL[i-1][0],DRAWL[i][1]-DRAWL[i-1][1]));}
const lineLen=()=>DRAWC[DRAWC.length-1]||0;
function polyNear(x,y){let bd=1e9,bs=0;for(let i=1;i<DRAWL.length;i++){const[a,b]=DRAWL[i-1],[c,d]=DRAWL[i],dx=c-a,dy=d-b,L2=dx*dx+dy*dy||1,t=clamp(((x-a)*dx+(y-b)*dy)/L2,0,1),px=a+dx*t,py=b+dy*t,dd=Math.hypot(x-px,y-py);if(dd<bd){bd=dd;bs=DRAWC[i-1]+t*Math.sqrt(L2);}}return{d:bd,s:bs};}
function smoothLine(p){if(p.length<3)return p;for(let k=0;k<2;k++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[c,d]=p[i+1];q.push([a*.75+c*.25,b*.75+d*.25],[a*.25+c*.75,b*.25+d*.75]);}q.push(p[p.length-1]);p=q;}
 const o=[p[0]];p.forEach(pt=>{const l=o[o.length-1];if(Math.hypot(pt[0]-l[0],pt[1]-l[1])>=5)o.push(pt);});return o.map(([x,y])=>[Math.round(x*10)/10,Math.round(y*10)/10]);}
function sampleLine(){const o=[];for(let x=90;x<=620;x+=6)o.push([x,225-105*Math.sin((x-90)/530*Math.PI*2)]);return o;}
function loadLine(){const st=S();DRAWL=((st&&st.lines)||{})[progKey()]||[];lineCum();}
function saveLine(){lineCum();const st=S();if(!st||DEMO)return;st.lines=st.lines||{};st.lines[progKey()]=DRAWL;save();}
function setLineDraw(on){lineDrawOn=on;$('#btnLineDraw').classList.toggle('on',on);}
function lineDist(x,y){const W=AL().world;if(W.draw)return DRAWL.length>1?polyNear(x,y).d:999;const Ln=W.line;if(!Ln)return 999;const dx=(x-Ln.cx)/Ln.rx,dy=(y-Ln.cy)/Ln.ry,k=Math.hypot(dx,dy),th=Math.atan2(dy,dx);return Math.abs(k-1)*Math.hypot(Ln.rx*Math.cos(th),Ln.ry*Math.sin(th));}
function sensorPos(side){const h=rad(VH.hd);return{x:VH.x+Math.cos(h)*13-Math.sin(h)*side*5.5,y:VH.y+Math.sin(h)*13+Math.cos(h)*side*5.5};}
const lineSensor=side=>{const W=AL().world,Ln=W.line;if(!Ln&&!W.draw)return 0;const p=sensorPos(side);return lineDist(p.x,p.y)<(Ln?Ln.w:7)/2?1:0;};
const inRain=(x,m)=>(AL().world.rain||[]).some(z=>x>z.x0+m&&x<z.x1-m);
function carLight(){const t=AL().world.tunnel;if(!t)return 850;const fx=VH.x+Math.cos(rad(VH.hd))*13;return fx>t.x0&&fx<t.x1?110:850;}
function stepCar(dt){
 const V=VH,sp=60;let mv=0;
 if(V.motor==='ileri')mv=sp*dt;else if(V.motor==='geri')mv=-sp*.7*dt;else if(V.motor==='sol')V.hd-=90*dt;else if(V.motor==='sag')V.hd+=90*dt;
 if(mv){const nx=V.x+Math.cos(rad(V.hd))*mv,ny=V.y+Math.sin(rad(V.hd))*mv;if(carCollide(nx,ny)){V.crashed=true;V.crashMsg='Araba bir engele çarptı!';sfx.crash();return;}
  V.x=nx;V.y=ny;V.dist+=Math.abs(mv);V.moveT+=dt;V.maxX=Math.max(V.maxX,nx);V.spin+=mv*.3;}
 const Ln=AL().world.line;
 if(Ln){const th=Math.atan2((V.y-Ln.cy)/Ln.ry,(V.x-Ln.cx)/Ln.rx),q=Math.floor(((th+Math.PI*2)%(Math.PI*2))/(Math.PI/2));
  if(V.lap.q===null)V.lap.q=q;else if(q===(V.lap.q+1)%4){V.lap.q=q;V.lap.n++;}else if(q===(V.lap.q+3)%4){V.lap.q=q;V.lap.n=Math.max(0,V.lap.n-1);}
  if(lineDist(V.x,V.y)>24){V.lap.off+=dt;if(V.lap.off>1.5){V.crashed=true;V.crashMsg='Araba çizgiden çıktı!';sfx.err();}}else V.lap.off=0;}
 const W=AL().world;
 if(W.draw&&DRAWL.length>1){const q=polyNear(V.x,V.y);if(q.d<12&&q.s<=V.linePos+40)V.linePos=Math.max(V.linePos,q.s);if(lineLen()-V.linePos<22&&q.d<12)V.lineDone=true;
  if(q.d>24){V.lap.off+=dt;if(V.lap.off>1.5){V.crashed=true;V.crashMsg='Araba çizgiden çıktı! Daha yumuşak kıvrımlar çizmeyi dene.';sfx.err();}}else V.lap.off=0;}
 if(W.tunnel){const t=W.tunnel;if(V.x>t.x0+30&&V.x<t.x1){V.tIn+=dt;if(V.lights)V.tInOn+=dt;}else if(V.x>t.x1+40){V.tOut+=dt;if(!V.lights)V.tOutOff+=dt;}}
 if(W.rain){if(inRain(V.x,15)){V.tR+=dt;if(V.wiper)V.tRon+=dt;}else if(!inRain(V.x,-40)){V.tD+=dt;if(!V.wiper)V.tDoff+=dt;}}
}
/* --- uçak --- */
function stepPlane(dt){
 const V=VH,vT=V.thr*.4;V.v+=clamp(vT-V.v,-4*dt,4*dt);V.maxV=Math.max(V.maxV,V.v);let climb=0;
 if(V.ground){if(V.elev>0&&V.v>=22)V.ground=false;V.z=0;V.hd+=V.rud*8*dt*(V.v>1?1:0);}
 if(!V.ground){climb=V.elev>0?clamp((V.v-18)*.6,0,6):V.elev<0?-3:0;if(V.v<15)climb=-5;V.z+=climb*dt;V.hd+=V.rud*15*dt;
  if(V.z<=0){V.z=0;if(onRunway(V.x,V.y)&&V.v<=28&&climb>-6){V.ground=true;V.landed='rw';sfx.win();}else{V.crashed=true;V.crashMsg=onRunway(V.x,V.y)?'Uçak çok hızlı ya da sert yere değdi!':'Uçak pistin dışına indi!';sfx.crash();}}}
 V.x+=Math.cos(rad(V.hd))*V.v*dt;V.y+=Math.sin(rad(V.hd))*V.v*dt;V.dist+=V.v*dt;V.maxZ=Math.max(V.maxZ,V.z);V.spin+=V.thr*dt*.6;
 if(!V.ground&&V.z>=40&&V.z<=60)V.band+=dt;
 if(V.trail.length<2||Math.hypot(V.x-V.trail[V.trail.length-1][0],V.y-V.trail[V.trail.length-1][1])>12){V.trail.push([V.x,V.y]);if(V.trail.length>300)V.trail.shift();}
}
/* --- drone / SİHA --- */
const isSiha=()=>VH.ty==='siha';
function droneObst(){const w=AL().world.wall;if(!w||VH.z>=w.z)return 99;const h=rad(VH.hd);for(let d=0;d<20;d+=.05){const x=VH.x+Math.cos(h)*d,y=VH.y+Math.sin(h)*d;if(x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.h)return d;}return 99;}
const personPos=()=>{const p=SHW.pts[VH.person];return p?[p[0]+16,p[1]+12]:null;};
function thermSees(){const p=VH&&VH.person&&personPos();return !!(p&&!VH.ground&&VH.z>10&&Math.hypot(VH.x-p[0],VH.y-p[1])<45);}
function fireTemp(){const f=AL().world.fire;if(!f)return 21;if(VH.fireOut)return 24;const d=Math.hypot(VH.x-f[0],VH.y-f[1]);return Math.round(20+Math.max(0,75-d*30));}
function sihaSees(){const t=AL().world.target;return !!(t&&!VH.ground&&VH.z>10&&Math.hypot(VH.x-t[0],VH.y-t[1])<45);}
function sensorVal(k){switch(k){
 case 'mesafe':return Math.round(carRay());case 'solCizgi':return lineSensor(-1);case 'sagCizgi':return lineSensor(1);
 case 'irtifa':case 'yukseklik':return +VH.z.toFixed(1);case 'hiz':return +VH.v.toFixed(1);case 'engel':return +droneObst().toFixed(1);
 case 'hedefAlan':{const p=(AL().world.pads||{}).target;return p&&!VH.ground&&Math.hypot(VH.x-p[0],VH.y-p[1])<.6?1:0;}
 case 'isik':return carLight();case 'nem':return inRain(VH.x,0)?85:8;case 'sicaklik':return fireTemp();case 'termal':return thermSees()?1:0;
 case 'batarya':return Math.round(VH.bat);case 'hedef':return sihaSees()?1:0;case 'us':{const u=SHW.pts.U;return Math.round(Math.hypot(VH.x-u[0],VH.y-u[1]));}}return 0;}
const vcond=n=>{const pp=SENSPART[n.sens];if(pp)mjReq([pp]);const v=sensorVal(n.sens);switch(n.op){case '=1':return v>0;case '=0':return v===0;case '>':return v>n.val;case '<':return v<n.val;}return false;};
const DSP=()=>[.6,1,2.6][speed];
const verr=msg=>{throw{type:'verr',msg};};
function droneTick(){const V=VH,W=AL().world;(W.rings||[]).forEach((r,i)=>{if(Math.hypot(V.x-r.x,V.y-r.y,V.z-r.z)<.8&&!V.rings.has(i)){V.rings.add(i);sfx.star();}});
 if(V.bat<=0){V.bat=0;V.crashed=true;V.crashMsg='Batarya bitti, SİHA düştü!';}}
async function dFly(nx,ny,nz,msPerUnit){
 const V=VH,x0=V.x,y0=V.y,z0=V.z,L=Math.hypot(nx-x0,ny-y0),Lz=Math.abs(nz-z0),w=AL().world.wall;
 let f=1;if(w&&L>0){for(let s=0;s<=1;s+=.01){const x=x0+(nx-x0)*s,y=y0+(ny-y0)*s,z=z0+(nz-z0)*s;if(x>w.x-.25&&x<w.x+w.w+.25&&y>w.y-.25&&y<w.y+w.h+.25&&z<w.z){f=Math.max(0,s-.02);break;}}}
 const drain=isSiha()?.05:.4,dur=Math.max(150,(Math.max(L,Lz*(isSiha()?2:1.5)))*msPerUnit*f)/DSP();let last=0;
 await tween(dur,e=>{const q=e*f;V.x=x0+(nx-x0)*q;V.y=y0+(ny-y0)*q;V.z=z0+(nz-z0)*q;const dd=(q-last)*L;V.bat-=dd*drain;V.dist+=dd;last=q;V.maxZ=Math.max(V.maxZ,V.z);droneTick();
  if(V.trail.length<2||Math.hypot(V.x-V.trail[V.trail.length-1][0],V.y-V.trail[V.trail.length-1][1])>(isSiha()?8:.4))V.trail.push([V.x,V.y]);});
 if(f<1){V.crashed=true;V.crashMsg='Drone duvara çarptı! Önce yüksel.';sfx.crash();throw{type:'vcrash'};}
 if(V.crashed){sfx.crash();throw{type:'vcrash'};}
}
async function dTurn(a){const h0=VH.hd;await tween(Math.abs(a)*6/DSP(),e=>VH.hd=h0+a*e);VH.hd=h0+a;}
const needAir=()=>{if(VH.ground)verr('Drone yerde! Önce “Kalk” bloğunu kullan.');};
async function dCmd(n){
 const V=VH,si=isSiha(),mpu=si?22:480;mjReq(si?['motor','bat']:['motors','bat']);if(n.t==='dgo')mjReq(['gps']);if(n.t==='dphoto')mjReq(['cam']);if(n.t==='dwater')mjReq(['pump']);if(n.t==='dreport')mjReq(['thermal','gps']);
 switch(n.t){
  case 'dtake':if(!V.ground)return;V.ground=false;V.landed=null;sfx.move();V.bat-=1;await dFly(V.x,V.y,si?60:1,si?40:900);break;
  case 'dland':needAir();sfx.move();await dFly(V.x,V.y,0,si?40:700);V.ground=true;V.landed=true;sfx.pen();break;
  case 'dup':needAir();await dFly(V.x,V.y,Math.min(V.z+n.n,si?300:15),si?40:700);break;
  case 'ddown':needAir();{const nz=Math.max(0,V.z-n.n);await dFly(V.x,V.y,nz,si?40:700);if(nz<=0){V.ground=true;V.landed=true;}}break;
  case 'dfwd':needAir();await dFly(V.x+Math.cos(rad(V.hd))*n.n,V.y+Math.sin(rad(V.hd))*n.n,V.z,mpu);break;
  case 'dturn':needAir();sfx.turn();await dTurn(+n.ang);break;
  case 'dgo':{needAir();const p=SHW.pts[n.pt];let a=Math.atan2(p[1]-V.y,p[0]-V.x)*180/Math.PI-V.hd;a=((a+540)%360)-180;if(Math.abs(a)>1)await dTurn(a);await dFly(p[0],p[1],V.z,mpu);V.vis[n.pt]=(V.vis[n.pt]||0)+1;break;}
  case 'dwater':{needAir();if(!V.water)verr('Su deposu boş! Su yalnızca bir kez bırakılabilir.');V.water=0;sfx.pen();V.splash=1;tween(900,e=>V.splash=1-e);await sleep(600/DSP());
   const f=AL().world.fire;if(f&&!V.fireOut&&Math.hypot(V.x-f[0],V.y-f[1])<1.2){V.fireOut=true;sfx.star();setStatus('ok','Yangın söndürüldü! Şimdi güvenli in.');}else verr('Su yangının üstüne düşmedi, boşa gitti! Sıcaklık sensörüyle yangının tam üstünü bul.');break;}
  case 'dreport':needAir();sfx.pen();if(thermSees()){V.found=true;sfx.star();setStatus('ok',`Konum bildirildi: kayıp kişi ${V.person} noktasında! Kurtarma ekibi yolda.`);}else{V.crashed=true;V.crashMsg='Yanlış alarm! Orada kimse yok. Önce termal kameraya bak.';throw{type:'vcrash'};}await sleep(300/DSP());break;
  case 'dphoto':needAir();V.flash=1;sfx.pen();tween(400,e=>V.flash=1-e);if(sihaSees()){V.photo=true;sfx.star();setStatus('ok','Fotoğraf çekildi: hedef görüntülendi!');}else setStatus('hint','Kamera hedefi görmüyor. Hedefin üstüne git.');await sleep(300/DSP());break;
 }
 updateChecklist();const cl=aracChecks();if(cl.every(c=>c[1])){V.won=true;throw{type:'win'};}
}
/* --- döngü: sürekli fizik, telemetri --- */
let vLast=0,telT=0;
function aracLoop(t){
 requestAnimationFrame(aracLoop);if(screen!=='game'||mode!=='arac'||!VH)return;const dt=Math.min(.05,(t-(vLast||t))/1000);vLast=t;
 if(running&&!stepPaused&&(VH.ty==='car'||VH.ty==='plane')&&!VH.crashed){const n=Math.ceil(dt/.01);for(let i=0;i<n&&!VH.crashed;i++)(VH.ty==='car'?stepCar:stepPlane)(dt/n);
  if(VH.crashed)stopFlag=true;else if(!VH.won&&aracChecks().every(c=>c[1])){VH.won=true;setTimeout(()=>{stopFlag=true;},500);}}
 if(VH.ty==='drone'||VH.ty==='siha')VH.spin+=dt*(VH.ground?0:40);
 if(t-telT>180){telT=t;renderTelem();if(running)updateChecklist();}
 draw();
}
requestAnimationFrame(aracLoop);
function renderTelem(){
 const el=$('#telemCard');if(mode!=='arac'||!VH){el.classList.add('d-none');return;}el.classList.remove('d-none');const V=VH,ty=V.ty;
 const it=[];if(ty==='car'){if(mjHas('dist'))it.push(['bi-rulers','Mesafe',sensorVal('mesafe')+' cm']);if(mjHas('lineL'))it.push(['bi-arrow-left-square','Sol çizgi',lineSensor(-1)]);if(mjHas('lineR'))it.push(['bi-arrow-right-square','Sağ çizgi',lineSensor(1)]);if(mjHas('light'))it.push(['bi-brightness-high','Işık',sensorVal('isik')]);if(mjHas('farlar'))it.push(['bi-lightbulb','Farlar',V.lights?'AÇIK':'kapalı']);if(mjHas('rain'))it.push(['bi-cloud-drizzle','Nem','%'+sensorVal('nem')]);if(mjHas('silecek'))it.push(['bi-wind','Silecek',V.wiper?'ÇALIŞIYOR':'durdu']);if(AL().world.draw)it.push(['bi-bezier2','Çizgi',Math.round(lineLen())+' cm'],['bi-flag','İlerleme',Math.round(V.linePos)+' cm']);it.push(['bi-signpost','Yol',Math.round(V.dist)+' cm']);}
 if(ty==='plane'){it.push(['bi-speedometer2','Hız',V.v.toFixed(1)+' m/s'],['bi-arrow-up','İrtifa',V.z.toFixed(1)+' m'],['bi-lightning','Güç','%'+V.thr]);if(AL().id==='otopilot')it.push(['bi-stopwatch','40–60 m',V.band.toFixed(1)+' sn']);}
 if(ty==='drone'){it.push(['bi-arrow-up','Yükseklik',V.z.toFixed(1)+' m'],['bi-bricks','Engel',!mjHas('tof')?'sensör yok':(droneObst()>=99?'yok':droneObst().toFixed(1)+' m')],['bi-battery-half','Batarya','%'+Math.round(V.bat)]);if(mjHas('temp'))it.push(['bi-thermometer-half','Sıcaklık',fireTemp()+' °C']);if(mjHas('pump'))it.push(['bi-droplet','Su deposu',V.water?'dolu':'boş']);}
 if(ty==='siha'){it.push(['bi-arrow-up','Yükseklik',Math.round(V.z)+' m'],['bi-battery-half','Batarya','%'+Math.round(V.bat)],['bi-camera','Hedef',!mjHas('cam')?'kamera yok':sihaSees()?'GÖRÜLÜYOR':'yok'],['bi-house','Üs',mjHas('gps')?sensorVal('us')+' m':'GPS yok']);if(mjHas('thermal'))it.push(['bi-thermometer-sun','Termal',thermSees()?'İNSAN VAR':'yok']);}
 if(!MJS.kit)it.length=0,it.push(['bi-exclamation-triangle','Kit','takılı değil']);el.innerHTML='<span class="env-t"><i class="bi bi-broadcast-pin"></i> Sensörler</span>'+it.map(([i,a,b])=>`<span class="tl"><i class="bi ${i}"></i>${a}: <b>${b}</b></span>`).join('');
}
/* --- 2B çizim --- */
function aracXform(){const L=AL(),d=FIT.dpr,rx=FIT.x*d,ry=FIT.y*d,rw=FIT.w*d,rh=FIT.h*d;
 if(L.follow){const k=Math.min(rw,rh)/L.world.view,cx=VH?VH.x:0,cy=VH?VH.y:0;return{k,bx:rx+rw/2-cx*k,by:ry+rh/2-cy*k};}
 const W=L.world,k=Math.min(rw/W.w,rh/W.h)*.97;return{k,bx:rx+(rw-W.w*k)/2,by:ry+(rh-W.h*k)/2};}
function wtext(c,s,x,y,px,k,col,al='center'){c.save();c.font=F2(900,px*FIT.dpr/k);c.fillStyle=col;c.textAlign=al;c.fillText(s,x,y);c.restore();}
function drawCarSprite(c,x,y,hd,th){c.save();c.translate(x,y);c.rotate(rad(hd));
 c.fillStyle='rgba(0,0,0,.25)';rr(c,-16,-11,34,24,6);c.fill();
 c.fillStyle='#111827';[[-12,-13],[6,-13],[-12,9],[6,9]].forEach(([a,b])=>{rr(c,a,b,9,4,1.5);c.fill();});
 const g=c.createLinearGradient(0,-10,0,10);g.addColorStop(0,th.a[1]);g.addColorStop(1,th.a[0]);rr(c,-15,-10,30,20,6);c.fillStyle=g;c.fill();
 c.fillStyle='rgba(15,23,42,.8)';rr(c,-4,-7,9,14,3);c.fill();if(mjHas('dist')){c.fillStyle='#1d4ed8';rr(c,11,-8,5,16,1.5);c.fill();c.fillStyle='#cbd5e1';c.beginPath();c.arc(14,-4,2,0,7);c.arc(14,4,2,0,7);c.fill();}if(MJS.kit){c.fillStyle=KITS.car[3];rr(c,-11,-5,8,10,1.5);c.fill();}
 {[-1,1].forEach(sd=>{if(!mjHas(sd<0?'lineL':'lineR'))return;c.fillStyle=lineSensor(sd)?'#ef4444':'#94a3b8';c.beginPath();c.arc(13,sd*5.5,1.8,0,7);c.fill();});}
 const V=VH||{};if(mjHas('farlar'))[-1,1].forEach(sd=>{c.fillStyle=V.lights?'#fef08a':'#94a3b8';rr(c,13,sd*7-2,3,4,1);c.fill();});
 if(mjHas('silecek')){const a=V.wiper?Math.sin(performance.now()/120)*.9:-.9;c.lineCap='round';c.save();c.translate(5.5,6);c.rotate(a);c.strokeStyle='#0f172a';c.lineWidth=1.6;c.beginPath();c.moveTo(0,0);c.lineTo(0,-11);c.stroke();c.restore();}
 if(mjHas('light')){c.fillStyle='#facc15';c.beginPath();c.arc(-8,-3,1.8,0,7);c.fill();}if(mjHas('rain')){c.fillStyle='#22d3ee';c.beginPath();c.arc(-8,3,1.8,0,7);c.fill();}
 c.restore();}
function drawCarWorld(c,L,k,noVeh){
 const W=L.world,th=TH();c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=20;rr(c,0,0,W.w,W.h,14);c.fillStyle=th.dark?'#1e293b':'#f1f5f9';c.fill();c.restore();
 c.strokeStyle=th.dark?'rgba(148,163,184,.15)':'rgba(100,116,139,.15)';c.lineWidth=1;for(let x=50;x<W.w;x+=50){c.beginPath();c.moveTo(x,0);c.lineTo(x,W.h);c.stroke();}for(let y=50;y<W.h;y+=50){c.beginPath();c.moveTo(0,y);c.lineTo(W.w,y);c.stroke();}
 (W.road||[]).forEach(([x0,y0,x1,y1])=>{c.strokeStyle='#64748b';c.lineWidth=74;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();});
 (W.road||[]).forEach(([x0,y0,x1,y1])=>{c.strokeStyle='#f8fafc';c.lineWidth=3;c.setLineDash([16,14]);c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.setLineDash([]);});
 (W.measures||[]).forEach(([x0,y0,x1,y1,t])=>{c.save();c.strokeStyle='#7c3aed';c.fillStyle='#7c3aed';c.lineWidth=2.5;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();const a=Math.atan2(y1-y0,x1-x0);[[x0,y0,a+Math.PI],[x1,y1,a]].forEach(([x,y,b])=>{c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(b-.4)*12,y-Math.sin(b-.4)*12);c.lineTo(x-Math.cos(b+.4)*12,y-Math.sin(b+.4)*12);c.closePath();c.fill();});
  const mx=(x0+x1)/2,my=(y0+y1)/2;c.font=F2(900,17);const tw=c.measureText(t).width+14;c.fillStyle='#fff';rr(c,mx-tw/2,my-13,tw,24,8);c.fill();c.strokeStyle='#7c3aed';c.lineWidth=2;c.stroke();c.fillStyle='#5b21b6';c.textAlign='center';c.fillText(t,mx,my+5);c.restore();});
 if(W.zone){const z=W.zone;c.fillStyle='rgba(34,197,94,.3)';c.fillRect(z.x-z.w/2,z.y-z.h/2,z.w,z.h);c.strokeStyle='#16a34a';c.lineWidth=3;c.setLineDash([10,6]);c.strokeRect(z.x-z.w/2,z.y-z.h/2,z.w,z.h);c.setLineDash([]);c.font=F2(900,22);c.fillStyle='#15803d';c.textAlign='center';c.fillText('PARK',z.x,z.y+8);}
 if(W.line){const Ln=W.line;c.strokeStyle='#0f172a';c.lineWidth=Ln.w;c.beginPath();c.ellipse(Ln.cx,Ln.cy,Ln.rx,Ln.ry,0,0,7);c.stroke();c.fillStyle='#ef4444';c.fillRect(Ln.cx-2,Ln.cy-Ln.ry-12,4,24);}
 (W.obst||[]).forEach(o=>{c.save();c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=10;c.shadowOffsetY=5;c.fillStyle='#f97316';rr(c,o.x,o.y,o.w,o.h,6);c.fill();c.restore();
  c.save();rr(c,o.x,o.y,o.w,o.h,6);c.clip();c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=6;for(let s=-o.h;s<o.w;s+=16){c.beginPath();c.moveTo(o.x+s,o.y+o.h);c.lineTo(o.x+s+o.h,o.y);c.stroke();}c.restore();});
 if(W.rain)W.rain.forEach(z=>{c.fillStyle='rgba(14,116,144,.16)';c.fillRect(z.x0,0,z.x1-z.x0,W.h);c.fillStyle='rgba(30,64,175,.22)';[[.25,.4,26],[.6,.62,20],[.4,.75,16]].forEach(([a,b,r])=>{c.beginPath();c.ellipse(z.x0+(z.x1-z.x0)*a,W.h*b-40,r,r*.45,0,0,7);c.fill();});
  c.font=F2(900,18);c.fillStyle='#0e7490';c.textAlign='center';c.fillText('☔ YAĞMUR',(z.x0+z.x1)/2,34);});
 if(W.draw){c.save();if(DRAWL.length>1){c.strokeStyle='#0f172a';c.lineWidth=7;c.lineCap='round';c.lineJoin='round';c.beginPath();DRAWL.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
   const a=DRAWL[0],b=DRAWL[DRAWL.length-1];c.fillStyle='#16a34a';c.beginPath();c.arc(a[0],a[1],8,0,7);c.fill();c.fillStyle='#ef4444';c.beginPath();c.arc(b[0],b[1],8,0,7);c.fill();
   c.font=F2(900,13);c.textAlign='center';c.fillStyle='#15803d';c.fillText('BAŞLA',a[0],a[1]-13);c.fillStyle='#b91c1c';c.fillText('BİTİŞ',b[0],b[1]-13);}
  else if(!noVeh){c.font=F2(900,34);c.textAlign='center';c.fillStyle=th.dark?'#e2e8f0':'#334155';c.fillText('✏️ “Çiz” düğmesine bas,',W.w/2,W.h/2-14);c.fillText('buraya siyah çizgini çiz',W.w/2,W.h/2+30);}c.restore();}
 if(W.finish){const f=W.finish;for(let y=110;y<190;y+=10)for(let i=0;i<2;i++){c.fillStyle=((y/10+i)%2)?'#0f172a':'#fff';c.fillRect(f+i*10-10,y,10,10);}c.font=F2(900,16);c.fillStyle=th.dark?'#e2e8f0':'#0f172a';c.textAlign='center';c.fillText('BİTİŞ',f,104);}
 c.strokeStyle='#334155';c.lineWidth=6;rr(c,0,0,W.w,W.h,14);c.stroke();
 const live=!noVeh&&VH;
 if(live){if(VH.ray&&running){const h=rad(VH.hd),fx=VH.x+Math.cos(h)*15,fy=VH.y+Math.sin(h)*15;c.strokeStyle='rgba(239,68,68,.7)';c.lineWidth=2;c.setLineDash([6,5]);c.beginPath();c.moveTo(fx,fy);c.lineTo(VH.ray.x,VH.ray.y);c.stroke();c.setLineDash([]);}
  if(W.draw&&VH.linePos>0&&DRAWL.length>1){c.save();c.strokeStyle='rgba(34,197,94,.85)';c.lineWidth=3;c.beginPath();let first=true;for(let i=0;i<DRAWL.length&&DRAWC[i]<=VH.linePos;i++){first?c.moveTo(DRAWL[i][0],DRAWL[i][1]):c.lineTo(DRAWL[i][0],DRAWL[i][1]);first=false;}c.stroke();c.restore();}
  drawCarSprite(c,VH.x,VH.y,VH.hd,th);}
 if(W.tunnel){const t=W.tunnel;c.save();c.fillStyle='rgba(2,6,23,.72)';c.fillRect(t.x0,92,t.x1-t.x0,116);c.fillStyle='#57534e';c.fillRect(t.x0,84,t.x1-t.x0,10);c.fillRect(t.x0,206,t.x1-t.x0,10);
  c.fillStyle='#78716c';[t.x0,t.x1].forEach(x=>{rr(c,x-8,80,16,140,4);c.fill();});c.font=F2(900,18);c.fillStyle=th.dark?'#e2e8f0':'#292524';c.textAlign='center';c.fillText('TÜNEL',(t.x0+t.x1)/2,74);
  for(let x=t.x0+40;x<t.x1;x+=70){c.fillStyle='rgba(250,204,21,.25)';c.beginPath();c.arc(x,98,4,0,7);c.fill();}c.restore();}
 if(!noVeh&&W.rain){const tm=performance.now()/1000;c.save();rr(c,0,0,W.w,W.h,14);c.clip();c.strokeStyle='rgba(59,130,246,.55)';c.lineWidth=1.5;W.rain.forEach(z=>{for(let i=0;i<70;i++){const x=z.x0+((i*37.7)%(z.x1-z.x0)),y=((i*53.3+tm*260)%(W.h+20))-10;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+9);c.stroke();}});c.restore();}
 if(live&&VH.lights){const h=rad(VH.hd);c.save();c.translate(VH.x,VH.y);c.rotate(h);const g=c.createLinearGradient(16,0,120,0);g.addColorStop(0,'rgba(254,240,138,.75)');g.addColorStop(1,'rgba(254,240,138,0)');c.fillStyle=g;c.beginPath();c.moveTo(15,-8);c.lineTo(120,-34);c.lineTo(120,34);c.lineTo(15,8);c.closePath();c.fill();c.restore();}
}
function drawPlaneSprite(c,x,y,hd,z,th,s=1){c.save();c.translate(x+z*.5,y+z*.5);c.rotate(rad(hd));c.fillStyle='rgba(0,0,0,.22)';planePath(c,s);c.fill();c.restore();
 c.save();c.translate(x,y);c.rotate(rad(hd));const sc=s*(1+z/160);c.scale(sc,sc);c.fillStyle='#f8fafc';planePath(c,1);c.fill();c.fillStyle=th.a[0];c.fillRect(-2,-15,8,30);c.fillRect(-12,-6,3,12);c.fillStyle='#0f172a';c.beginPath();c.ellipse(9,0,3,2,0,0,7);c.fill();
 c.strokeStyle='rgba(148,163,184,.8)';c.lineWidth=.6;c.beginPath();c.arc(14,0,4,0,7);c.stroke();c.restore();}
function planePath(c,s){c.beginPath();c.moveTo(14*s,0);c.lineTo(8*s,-2*s);c.lineTo(2*s,-2*s);c.lineTo(0,-16*s);c.lineTo(-4*s,-16*s);c.lineTo(-3*s,-2*s);c.lineTo(-10*s,-2*s);c.lineTo(-13*s,-7*s);c.lineTo(-15*s,-7*s);c.lineTo(-14*s,0);c.lineTo(-15*s,7*s);c.lineTo(-13*s,7*s);c.lineTo(-10*s,2*s);c.lineTo(-3*s,2*s);c.lineTo(-4*s,16*s);c.lineTo(0,16*s);c.lineTo(2*s,2*s);c.lineTo(8*s,2*s);c.closePath();}
function drawPlaneWorld(c,L,k){
 const th=TH(),cx=VH?VH.x:0,cy=VH?VH.y:0,R=L.world.view*1.6;c.fillStyle=th.dark?'#14532d':'#86efac';c.fillRect(cx-R,cy-R,R*2,R*2);
 c.fillStyle=th.dark?'#166534':'#4ade80';const g0x=Math.floor((cx-R)/60)*60,g0y=Math.floor((cy-R)/60)*60;
 for(let x=g0x;x<cx+R;x+=60)for(let y=g0y;y<cy+R;y+=60){const h=Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5)%1;if(h<.35&&Math.abs(y)>40){c.beginPath();c.arc(x+h*40,y+(h*97%40),5+h*8,0,7);c.fill();}}
 c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1.5;for(let x=Math.floor((cx-R)/100)*100;x<cx+R;x+=100){c.beginPath();c.moveTo(x,cy-R);c.lineTo(x,cy+R);c.stroke();}
 const r=L.world.runway;c.fillStyle='#374151';c.fillRect(r.x0,r.y-r.w/2,r.x1-r.x0,r.w);c.fillStyle='#f8fafc';for(let x=r.x0+20;x<r.x1-20;x+=30)c.fillRect(x,r.y-1.2,16,2.4);
 for(let i=-3;i<=3;i++){c.fillRect(r.x0+4,r.y+i*4-1,12,2);c.fillRect(r.x1-16,r.y+i*4-1,12,2);}
 wtext(c,'PİST',(r.x0+r.x1)/2,r.y+r.w/2+14,13,k,th.dark?'#e2e8f0':'#14532d');
 if(VH){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.setLineDash([6,6]);c.beginPath();VH.trail.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);drawPlaneSprite(c,VH.x,VH.y,VH.hd,VH.z,th,1.8);}
}
function drawDroneSprite(c,x,y,hd,z,spin,th,s){c.save();c.translate(x+z*.12*s,y+z*.12*s);c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.arc(0,0,.55*s,0,7);c.fill();c.restore();
 c.save();c.translate(x,y);c.rotate(rad(hd));const sc=s*(1+z*.04);c.scale(sc,sc);c.strokeStyle='#334155';c.lineWidth=.09;c.beginPath();c.moveTo(-.35,-.35);c.lineTo(.35,.35);c.moveTo(-.35,.35);c.lineTo(.35,-.35);c.stroke();
 [[-.35,-.35],[.35,-.35],[-.35,.35],[.35,.35]].forEach(([a,b])=>{c.fillStyle='rgba(148,163,184,.45)';c.beginPath();c.arc(a,b,.22,0,7);c.fill();c.save();c.translate(a,b);c.rotate(spin);c.fillStyle='#1e293b';c.fillRect(-.2,-.025,.4,.05);c.restore();});
 c.fillStyle=th.a[0];rr(c,-.18,-.14,.36,.28,.07);c.fill();c.fillStyle='#22d3ee';c.beginPath();c.arc(.2,0,.05,0,7);c.fill();c.restore();}
function drawDroneWorld(c,L,k,noVeh){
 const W=L.world,th=TH();c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=18;rr(c,0,0,W.w,W.h,.6);c.fillStyle=th.dark?'#1e293b':'#d1fae5';c.fill();c.restore();
 c.strokeStyle=th.dark?'rgba(148,163,184,.18)':'rgba(21,128,61,.18)';c.lineWidth=.03;for(let i=1;i<W.w;i++){c.beginPath();c.moveTo(i,0);c.lineTo(i,W.h);c.moveTo(0,i);c.lineTo(W.w,i);c.stroke();}
 const pad=(p,col,t)=>{c.fillStyle=col;c.beginPath();c.arc(p[0],p[1],1,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=.08;c.beginPath();c.arc(p[0],p[1],.85,0,7);c.stroke();c.font=F2(900,.9);c.fillStyle='#fff';c.textAlign='center';c.fillText(t,p[0],p[1]+.32);};
 if(W.pads.start)pad(W.pads.start,'#2563eb','H');if(W.pads.target)pad(W.pads.target,'#16a34a','H');
 if(W.wall){const w=W.wall;c.fillStyle='#475569';c.fillRect(w.x,w.y,w.w,w.h);wtext(c,'DUVAR '+w.z+' m',W.w/2,w.y-.25,12,k,th.dark?'#e2e8f0':'#334155');}
 (W.rings||[]).forEach((r,i)=>{const ok=VH&&VH.rings.has(i);c.strokeStyle=ok?'#22c55e':'#f59e0b';c.lineWidth=.15;c.beginPath();if(r.d==='y')c.ellipse(r.x,r.y,.8,.18,0,0,7);else c.ellipse(r.x,r.y,.18,.8,0,0,7);c.stroke();wtext(c,r.z+' m',r.x+(r.d==='y'?1.3:0),r.y+(r.d==='x'?1.3:.1),11,k,th.dark?'#fde68a':'#92400e');});
 (W.trees||[]).forEach(([x,y,r])=>{c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.arc(x+.15,y+.15,r,0,7);c.fill();c.fillStyle=th.dark?'#166534':'#15803d';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle=th.dark?'#22c55e':'#4ade80';c.beginPath();c.arc(x-r*.25,y-r*.25,r*.5,0,7);c.fill();});
 if(W.fire){const[fx,fy]=W.fire,out=VH&&VH.fireOut,tm=performance.now()/1000;
  if(!out){const g=c.createRadialGradient(fx,fy,0,fx,fy,2.6);g.addColorStop(0,'rgba(239,68,68,.45)');g.addColorStop(1,'rgba(239,68,68,0)');c.fillStyle=g;c.beginPath();c.arc(fx,fy,2.6,0,7);c.fill();
   for(let i=0;i<7;i++){const a=i/7*Math.PI*2,r=.35+.12*Math.sin(tm*9+i*2);c.fillStyle=i%2?'#f97316':'#facc15';c.beginPath();c.arc(fx+Math.cos(a)*.35,fy+Math.sin(a)*.35,r,0,7);c.fill();}c.fillStyle='#dc2626';c.beginPath();c.arc(fx,fy,.32,0,7);c.fill();
   if(!noVeh)wtext(c,'YANGIN',fx,fy-1.2,12,k,'#b91c1c');}
  else{c.fillStyle='#57534e';c.beginPath();c.arc(fx,fy,.7,0,7);c.fill();c.fillStyle='rgba(148,163,184,.6)';c.beginPath();c.arc(fx+.3,fy-.4,.45,0,7);c.fill();wtext(c,'SÖNDÜ ✓',fx,fy-1.2,12,k,'#15803d');}}
 if(noVeh||!VH)return;if(VH.splash>0){c.fillStyle=`rgba(56,189,248,${VH.splash*.6})`;c.beginPath();c.arc(VH.x,VH.y,(1-VH.splash)*1.6+.3,0,7);c.fill();}
 c.strokeStyle='rgba(99,102,241,.5)';c.lineWidth=.06;c.setLineDash([.2,.2]);c.beginPath();VH.trail.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);
 drawDroneSprite(c,VH.x,VH.y,VH.hd,VH.z,VH.spin,th,1.1);
}
function drawSihaSprite(c,x,y,hd,z,th,s){c.save();c.translate(x+z*.25,y+z*.25);c.rotate(rad(hd));c.fillStyle='rgba(0,0,0,.2)';c.scale(s,s);sihaPath(c);c.fill();c.restore();
 c.save();c.translate(x,y);c.rotate(rad(hd));c.scale(s*(1+z/400),s*(1+z/400));c.fillStyle='#e5e7eb';sihaPath(c);c.fill();c.strokeStyle='#64748b';c.lineWidth=.4;c.stroke();c.fillStyle=th.a[0];c.fillRect(-1,-14,2,28);c.fillStyle='#0f172a';c.beginPath();c.arc(8,0,1.4,0,7);c.fill();c.restore();}
function sihaPath(c){c.beginPath();c.moveTo(11,0);c.lineTo(8,-1.4);c.lineTo(2,-1.4);c.lineTo(1,-15);c.lineTo(-1.5,-15);c.lineTo(-1.5,-1.4);c.lineTo(-8,-1.2);c.lineTo(-11,-6);c.lineTo(-12.5,-6);c.lineTo(-11,0);c.lineTo(-12.5,6);c.lineTo(-11,6);c.lineTo(-8,1.2);c.lineTo(-1.5,1.4);c.lineTo(-1.5,15);c.lineTo(1,15);c.lineTo(2,1.4);c.lineTo(8,1.4);c.closePath();}
function drawSihaWorld(c,L,k,noVeh){
 const W=L.world,th=TH();c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=20;rr(c,0,0,W.w,W.h,12);c.fillStyle=th.dark?'#14532d':'#bbf7d0';c.fill();c.restore();
 c.save();rr(c,0,0,W.w,W.h,12);c.clip();[[60,60,140,'#86efac'],[300,320,120,'#a3e635'],[430,80,90,'#86efac'],[200,250,70,'#fde68a']].forEach(([x,y,r,col])=>{c.fillStyle=th.dark?'#166534':col;c.globalAlpha=.6;c.beginPath();c.arc(x,y,r,0,7);c.fill();});c.globalAlpha=1;
 c.strokeStyle=th.dark?'#475569':'#a8a29e';c.lineWidth=8;c.beginPath();c.moveTo(0,280);c.bezierCurveTo(150,240,300,320,500,260);c.moveTo(260,0);c.bezierCurveTo(240,150,300,300,250,500);c.stroke();c.restore();
 const P=W.pts;c.fillStyle='#2563eb';c.beginPath();c.arc(P.U[0],P.U[1],22,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(P.U[0],P.U[1],18,0,7);c.stroke();wtext(c,'ÜS',P.U[0],P.U[1]+5,13,k,'#fff');
 ['A','B','C'].forEach(n=>{const p=P[n],v=VH&&VH.vis[n];c.fillStyle=v?'#16a34a':'#f59e0b';c.beginPath();c.arc(p[0],p[1]-14,11,Math.PI*.8,Math.PI*2.2);c.lineTo(p[0],p[1]);c.closePath();c.fill();wtext(c,n,p[0],p[1]-10,13,k,'#fff');});
 if(W.target){const t=W.target;c.save();c.translate(t[0]+18,t[1]+10);c.fillStyle='#78350f';rr(c,-9,-5,18,10,2);c.fill();c.fillStyle='#a16207';rr(c,-4,-4,8,8,2);c.fill();c.restore();wtext(c,'HEDEF',t[0]+18,t[1]+26,11,k,'#7c2d12');}
 if(noVeh||!VH)return;
 c.strokeStyle='rgba(30,64,175,.55)';c.lineWidth=2;c.setLineDash([6,6]);c.beginPath();VH.trail.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);
 if(!VH.ground&&VH.z>10){const sees=sihaSees()||thermSees(),tc=W.rescue&&!sees;c.fillStyle=sees?'rgba(239,68,68,.2)':tc?'rgba(249,115,22,.12)':'rgba(59,130,246,.15)';c.strokeStyle=sees?'#ef4444':tc?'#f97316':'#3b82f6';c.lineWidth=1.5;c.setLineDash([4,4]);c.beginPath();c.arc(VH.x,VH.y,45,0,7);c.fill();c.stroke();c.setLineDash([]);}
 if(VH.flash>0){c.fillStyle=`rgba(255,255,255,${VH.flash*.8})`;c.beginPath();c.arc(VH.x,VH.y,45,0,7);c.fill();}
 if(W.rescue){if(!VH.found&&!thermSees())['A','B','C'].forEach(n=>wtext(c,'?',P[n][0]+16,P[n][1]+16,16,k,th.dark?'#fde68a':'#92400e'));
  const pp=personPos();if(pp&&(VH.found||thermSees())){const g=c.createRadialGradient(pp[0],pp[1],0,pp[0],pp[1],16);g.addColorStop(0,'rgba(249,115,22,.9)');g.addColorStop(1,'rgba(239,68,68,0)');c.fillStyle=g;c.beginPath();c.arc(pp[0],pp[1],16,0,7);c.fill();
   c.fillStyle='#fff';c.beginPath();c.arc(pp[0],pp[1]-4,2.6,0,7);c.fill();rr(c,pp[0]-2.4,pp[1]-1,4.8,8,2);c.fill();wtext(c,VH.found?'BULUNDU ✓':'İNSAN!',pp[0],pp[1]-12,12,k,VH.found?'#15803d':'#c2410c');}}
 drawSihaSprite(c,VH.x,VH.y,VH.hd,VH.z,th,1.6);
}
function drawArac(){
 if(!VH)return;const L=AL();stageBg();applyView();const{k,bx,by}=aracXform();ctx.transform(k,0,0,k,bx,by);
 ({car:drawCarWorld,plane:drawPlaneWorld,drone:drawDroneWorld,siha:drawSihaWorld})[L.veh](ctx,L,k);ctx.setTransform(1,0,0,1,0,0);
}
/* --- kod görünümü --- */
function genArac(ns){
 const K=s=>`<span class="kw">${s}</span>`,Fn=s=>`<span class="fn">${s}</span>`,N=s=>`<span class="num">${s}</span>`,C=s=>`<span style="color:#94a3b8">${escH(s)}</span>`,ty=AL().veh,py=ty==='drone'||ty==='siha';
 const SN={mesafe:'mesafeOku()',solCizgi:'digitalRead(SOL_CIZGI)',sagCizgi:'digitalRead(SAG_CIZGI)',irtifa:'irtifa()',hiz:'hiz()',yukseklik:'drone.get_height()',engel:'drone.get_tof()',hedefAlan:'hedef_alanda()',batarya:'drone.get_battery()',hedef:'kamera.hedef_var()',us:'gps.us_mesafe()',isik:'analogRead(ISIK)',nem:'analogRead(YAGMUR)',sicaklik:'drone.get_temperature()',termal:'termal.insan_var()'};
 const cnd=n=>{const s=SN[n.sens]||n.sens;return n.op==='=1'?(py?s:`${s} == ${K('HIGH')}`):n.op==='=0'?(py?`${K('not')} ${s}`:`${s} == ${K('LOW')}`):`${s} ${n.op==='<'?'&lt;':'&gt;'} ${N(n.val)}`;};
 if(py){const g=(a,i)=>a.map(n=>{const b=x=>x&&x.length?g(x,i+'    '):i+'    '+K('pass');switch(n.t){
  case 'dtake':return i+`drone.${Fn('takeoff')}()`;case 'dland':return i+`drone.${Fn('land')}()`;case 'dup':return i+`drone.${Fn('move_up')}(${N(n.n)})`;case 'ddown':return i+`drone.${Fn('move_down')}(${N(n.n)})`;
  case 'dfwd':return i+`drone.${Fn('move_forward')}(${N(n.n)})`;case 'dturn':return i+`drone.${Fn(+n.ang<0?'rotate_counter_clockwise':'rotate_clockwise')}(${N(Math.abs(n.ang))})`;
  case 'dgo':return i+`drone.${Fn('go_to_gps')}(${N('"'+(n.pt==='U'?'US':n.pt)+'"')})`;case 'dphoto':return i+`kamera.${Fn('fotograf_cek')}()`;case 'dwater':return i+`pompa.${Fn('su_birak')}()`;case 'dreport':return i+`telsiz.${Fn('konum_bildir')}(gps.${Fn('konum')}())`;case 'wait':return i+`${Fn('sleep')}(${N(n.n/1000)})`;
  case 'repeat':return `${i}${K('for')} i ${K('in')} ${Fn('range')}(${N(n.n)}):\n${b(n.body)}`;case 'forever':return `${i}${K('while')} ${K('True')}:\n${b(n.body)}`;
  case 'vif':return `${i}${K('if')} ${cnd(n)}:\n${b(n.body)}\n${i}${K('else')}:\n${b(n.else)}`;default:return '';}}).join('\n');
  return C('# BlokKod → Python (drone SDK benzeri)')+'\n'+`${K('from')} time ${K('import')} sleep\n${K('import')} blokdrone\ndrone = blokdrone.${Fn('Drone')}()\n\n`+g(ns,'');}
 const g=(a,i)=>a.map(n=>{const b=x=>x&&x.length?g(x,i+'  ')+'\n':'';switch(n.t){
  case 'cmotor':return i+`${Fn({ileri:'ileri',geri:'geri',sol:'solaDon',sag:'sagaDon',dur:'dur'}[n.mot])}();`;
  case 'clight':return i+`${Fn('digitalWrite')}(FARLAR, ${K(n.on?'HIGH':'LOW')});`;case 'cwiper':return i+`silecek.${Fn(n.on?'calistir':'durdur')}();`;
  case 'pthr':return i+`motor.${Fn('write')}(${N(n.n)}); ${C('// motor gücü %')}`;case 'pelev':return i+`irtifaServo.${Fn('write')}(${N(90+n.elev*25)});`;case 'prud':return i+`yonServo.${Fn('write')}(${N(90+n.rud*25)});`;
  case 'wait':return i+`${Fn('delay')}(${N(n.n)});`;case 'repeat':return `${i}${K('for')} (${K('int')} i = ${N(0)}; i &lt; ${N(n.n)}; i++) {\n${b(n.body)}${i}}`;
  case 'forever':return `${i}${K('while')} (${K('true')}) {\n${b(n.body)}${i}}`;case 'vif':return `${i}${K('if')} (${cnd(n)}) {\n${b(n.body)}${i}} ${K('else')} {\n${b(n.else)}${i}}`;default:return '';}}).join('\n');
 return C('// BlokKod → Arduino (C++) — '+KITS[ty][0]+' / '+KITS[ty][1])+'\n'+`${K('void')} ${Fn('setup')}() {\n${g(ns,'  ')}\n}\n${K('void')} ${Fn('loop')}() {}`;
}

/* ================= 3B: Robotik ve Araçlar ================= */
function buildRobo3D(){
 const th=TH(),g=three.grp,SCL=1/50,X=x=>(x-500)*SCL,Z=y=>(y-350)*SCL;clear3();setupWorld(14);
 part(g,rbox(22,.4,16,.2),new THREE.MeshStandardMaterial({map:noiseTex('#a16207','#713f12',400),roughness:.8}),0,-.25,0,{shadow:false});
 part(g,new THREE.BoxGeometry(20.4,.04,14.4),SM(th.dark?'#1e293b':'#f8fafc',{roughness:.9}),0,-.03,0,{shadow:false});
 const bc=document.createElement('canvas');bc.width=(BW+60)*2;bc.height=(BH+20)*2;const bx=bc.getContext('2d');bx.scale(2,2);bx.translate(-(BX-40),-(BY-10));drawBoard(bx);
 const bt=new THREE.CanvasTexture(bc);bt.encoding=THREE.sRGBEncoding;const bw=(BW+60)*SCL,bh=(BH+20)*SCL;
 const board=part(g,new THREE.BoxGeometry(bw,.12,bh),[SM('#0e7490'),SM('#0e7490'),new THREE.MeshStandardMaterial({map:bt,roughness:.55}),SM('#0e7490'),SM('#0e7490'),SM('#0e7490')],X(BX-40+(BW+60)/2),.06,Z(BY-10+(BH+20)/2));
 const parts=new Map();
 PARTSL.forEach(p=>{const o=new THREE.Group();o.position.set(X(p.x),.02,Z(p.y));const u={};
  switch(p.type){
   case 'led':{const col=LEDC[p.color][1];[-.12,.12].forEach(z=>part(o,cyl(.02,.02,.5,6),SM('#94a3b8',{metalness:.8}),0,.25,z));part(o,cyl(.3,.3,.08,20),SM(col,{transparent:true,opacity:.85}),0,.52,0);
    u.dome=part(o,new THREE.SphereGeometry(.28,20,14,0,Math.PI*2,0,Math.PI/2),SM(col,{transparent:true,opacity:.8,roughness:.2,emissive:col,emissiveIntensity:0}),0,.56,0);part(o,cyl(.28,.28,.3,20),u.dome.material,0,.56,0);
    u.glow=glowSprite(col,3.2,.8);u.glow.position.y=.8;u.glow.visible=false;o.add(u.glow);break;}
   case 'fan':part(o,rbox(1.4,.25,1.4,.08),SM('#1e293b'),0,.13,0);u.bl=new THREE.Group();u.bl.position.y=.3;o.add(u.bl);for(let i=0;i<5;i++){const b=part(u.bl,new THREE.BoxGeometry(.55,.03,.2),SM('#38bdf8',{roughness:.4}),.3,0,0);b.rotation.x=.4;const piv=new THREE.Group();piv.rotation.y=i*Math.PI*2/5;piv.add(b);u.bl.add(piv);}part(o,cyl(.12,.12,.12,16),SM('#e2e8f0'),0,.33,0);break;
   case 'buzzer':u.b=part(o,cyl(.5,.5,.45,24),SM('#111827',{roughness:.4}),0,.24,0);part(o,cyl(.1,.1,.47,12),SM('#334155'),0,.25,0);break;
   case 'switch':part(o,rbox(1.5,.3,.75,.1),SM('#475569'),0,.15,0);u.lev=part(o,rbox(.4,.3,.5,.12),SM('#22c55e'),0,.38,0);break;
   case 'button':part(o,rbox(1.1,.3,1.1,.06),SM('#1f2937'),0,.15,0);u.cap=part(o,cyl(.32,.32,.25,20),SM('#ef4444',{roughness:.35}),0,.4,0);break;
   case 'light':part(o,rbox(1.3,.1,1,.04),SM('#7c3aed'),0,.05,0);part(o,cyl(.25,.25,.15,20),SM('#fde68a',{emissive:'#fbbf24',emissiveIntensity:.3}),0,.17,0);break;
   case 'temp':part(o,rbox(1.3,.1,1,.04),SM('#2563eb'),0,.05,0);part(o,new THREE.CylinderGeometry(.22,.22,.45,16,1,false,0,Math.PI),SM('#111827'),0,.33,0);break;
   case 'dist':part(o,rbox(1.8,.1,1,.04),SM('#1d4ed8'),0,.05,0);[-.45,.45].forEach(x=>{part(o,cyl(.3,.3,.35,20),SM('#cbd5e1',{metalness:.7,roughness:.25}),x,.25,0);part(o,cyl(.2,.2,.36,16),SM('#334155'),x,.26,0);});break;
  }
  g.add(o);parts.set(p.id,{o,u,p});
  if(p.pin){const t=termPos(p),q=pinPos(p.pin),pts=[];for(let i=0;i<=24;i++){const s=i/24,cp1x=t.x+t.dx*80,cp1y=t.y+t.dy*80,cp2x=q.x,cp2y=q.y+(q.top?-80:80),a=(1-s)**3,b=3*(1-s)**2*s,c=3*(1-s)*s*s,d=s**3;
    pts.push(new THREE.Vector3(X(a*t.x+b*cp1x+c*cp2x+d*q.x),.15+Math.sin(s*Math.PI)*.6,Z(a*t.y+b*cp1y+c*cp2y+d*q.y)));}
   const col=p.type==='led'?(p.color==='beyaz'?'#94a3b8':LEDC[p.color][1]):PARTS[p.type].wire;part(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,.05,8,false),SM(col,{roughness:.45}),0,0,0);}
 });
 const L13=part(g,sph(.07),SM('#7c2d12',{emissive:'#fb923c',emissiveIntensity:0}),X(BX+300),.14,Z(BY+64));
 three.ref={...three.ref,kind:'robo',parts,L13,sig:roboSig()};three.dist=16;fitCamera();
}
const roboSig=()=>PARTSL.map(p=>p.id+p.type+p.color+p.pin+Math.round(p.x)+','+Math.round(p.y)).join('|');
function syncRobo3(t){const f=three.ref;if(f.sig!==roboSig()){buildRobo3D();return;}
 f.parts.forEach(({u,p})=>{const lv=outLevel(p);
  if(p.type==='led'){u.dome.material.emissiveIntensity=lv*2.2;u.glow.visible=lv>.02;u.glow.material.opacity=.8*lv;}
  else if(p.type==='fan')u.bl.rotation.y=-(p.ang||0);
  else if(p.type==='buzzer'){const s=buzzFreq(p)>0?1+Math.sin(t*40)*.05:1;u.b.scale.set(s,1,s);}
  else if(p.type==='switch'){u.lev.position.x=p.on?.35:-.35;u.lev.material.color=LIN(p.on?'#22c55e':'#94a3b8');}
  else if(p.type==='button')u.cap.position.y=p.down?.3:.4;});
 f.L13.material.emissiveIntensity=(SIM.out.D13||0)>=128?2:0;
}
const VS={car:1/50,plane:1/10,drone:1,siha:1/10};
function vehModel(ty,th){
 const g=new THREE.Group(),u={};g.userData=u;
 if(ty==='car'){const inner=new THREE.Group();M3.araba(inner,th);inner.scale.setScalar(.72);g.add(inner);if(mjHas('dist')){part(g,rbox(.08,.12,.34,.02),SM('#1d4ed8'),.33,.2,0);[-.08,.08].forEach(z=>part(g,cyl(.05,.05,.06,12),SM('#cbd5e1',{metalness:.7}),.38,.2,z,{rz:Math.PI/2}));}
  if(mjHas('farlar')){u.heads=[-.11,.11].map(z=>part(g,sph(.045),SM('#fef9c3',{emissive:'#fde047',emissiveIntensity:0}),.36,.16,z));
   u.beam=part(g,new THREE.ConeGeometry(.42,1.6,20,1,true),new THREE.MeshBasicMaterial({color:0xfef08a,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}),1.16,.16,0,{rz:Math.PI/2,shadow:false});u.beam.visible=false;}
  if(mjHas('silecek')){u.wiper=new THREE.Group();u.wiper.position.set(.17,.33,.0);part(u.wiper,new THREE.BoxGeometry(.02,.02,.2),SM('#0f172a'),0,0,.1);g.add(u.wiper);}
  if(mjHas('light'))part(g,sph(.04),SM('#facc15',{emissive:'#facc15',emissiveIntensity:.6}),-.12,.4,-.06);if(mjHas('rain'))part(g,sph(.04),SM('#22d3ee',{emissive:'#22d3ee',emissiveIntensity:.6}),-.12,.4,.06);}
 else if(ty==='plane'){const w=SM('#f8fafc',{roughness:.4,metalness:.2}),a=SM(th.a[0],{roughness:.4});part(g,cyl(.14,.1,1.7,16),w,0,0,0,{rz:Math.PI/2});part(g,new THREE.ConeGeometry(.14,.3,16),w,.98,0,0,{rz:-Math.PI/2});
  part(g,rbox(.5,.05,2.4,.02),a,.15,.02,0);part(g,rbox(.25,.04,.9,.02),a,-.75,.05,0);part(g,rbox(.3,.4,.04,.02),a,-.75,.22,0);part(g,rbox(.25,.1,.2,.04),SM('#0f172a',{metalness:.5,roughness:.15}),.5,.12,0);
  u.prop=part(g,rbox(.03,.6,.08,.01),SM('#334155'),1.14,0,0);}
 else if(ty==='drone'){const d=SM('#1e293b',{roughness:.4}),a=SM(th.a[0],{roughness:.35,metalness:.3});part(g,rbox(.36,.12,.3,.05),a,0,.1,0);u.rot=[];
  [[.3,.3],[.3,-.3],[-.3,.3],[-.3,-.3]].forEach(([x,z])=>{const arm=part(g,new THREE.BoxGeometry(.42,.03,.04),d,x/2,.1,z/2);arm.rotation.y=-Math.atan2(z,x);part(g,cyl(.04,.04,.08,10),d,x,.13,z);
   const r=new THREE.Group();r.position.set(x,.18,z);part(r,new THREE.BoxGeometry(.36,.01,.04),SM('#cbd5e1'),0,0,0);g.add(r);u.rot.push(r);part(g,cyl(.2,.2,.005,20),new THREE.MeshBasicMaterial({color:0x94a3b8,transparent:true,opacity:.25}),x,.175,z,{shadow:false});});
  part(g,sph(.05),SM('#22d3ee',{emissive:'#22d3ee',emissiveIntensity:1.4}),.19,.08,0);[-.12,.12].forEach(z=>part(g,cyl(.01,.01,.12,6),d,0,.02,z));
  if(mjHas('pump'))part(g,cyl(.09,.09,.12,16),SM('#0284c7',{roughness:.3,transparent:true,opacity:.85}),-.05,.0,0);if(mjHas('temp'))part(g,sph(.035),SM('#ef4444',{emissive:'#ef4444',emissiveIntensity:.8}),-.17,.1,0);}
 else{const w=SM('#e5e7eb',{roughness:.45,metalness:.25}),a=SM(th.a[0]);part(g,cyl(.13,.08,2.2,16),w,0,0,0,{rz:Math.PI/2});part(g,sph(.14),w,1.08,0,0,{s:[1.4,1,1]});
  part(g,rbox(.32,.04,4.4,.02),w,.1,.1,0);part(g,rbox(.32,.05,.06,.01),a,.1,.13,0);[-1,1].forEach(s=>part(g,rbox(.3,.03,.8,.01),w,-1.05,.18,s*.28,{rx:s*.6}));
  part(g,sph(.08),SM('#111827',{metalness:.6,roughness:.2}),.9,-.14,0);u.prop=part(g,rbox(.03,.7,.07,.01),SM('#334155'),-1.17,0,0);if(mjHas('thermal'))part(g,sph(.09),SM('#f97316',{emissive:'#f97316',emissiveIntensity:.7,roughness:.3}),.7,-.14,0);}
 return g;
}
function buildArac3D(){
 const L=AL(),W=L.world,th=TH(),g=three.grp,ty=L.veh,SC=VS[ty];clear3();
 const span=ty==='car'?Math.max(W.w,W.h)*SC:ty==='drone'?20:ty==='siha'?50:40;setupWorld(span);
 if(ty==='car'||ty==='drone'||ty==='siha'){
  const q=ty==='car'?2:ty==='drone'?40:2,cv=document.createElement('canvas');cv.width=Math.round(W.w*q);cv.height=Math.round(W.h*q);const cx=cv.getContext('2d');cx.scale(q,q);
  const saveDpr=FIT.dpr;FIT.dpr=1;({car:drawCarWorld,drone:drawDroneWorld,siha:drawSihaWorld})[ty](cx,L,q,true);FIT.dpr=saveDpr;
  const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=8;
  part(g,new THREE.BoxGeometry(W.w*SC+.6,.3,W.h*SC+.6),SM(th.dark?'#334155':'#94a3b8'),0,-.16,0,{shadow:false});
  part(g,new THREE.PlaneGeometry(W.w*SC,W.h*SC),new THREE.MeshStandardMaterial({map:tex,roughness:.9}),0,0,0,{rx:-Math.PI/2,shadow:false});
  const X=x=>(x-W.w/2)*SC,Z=y=>(y-W.h/2)*SC;three.ref.X=X;three.ref.Z=Z;
  if(ty==='car'){(W.obst||[]).forEach(o=>part(g,rbox(o.w*SC,.7,o.h*SC,.06),SM('#f97316',{roughness:.6}),X(o.x+o.w/2),.35,Z(o.y+o.h/2)));
   [[W.w/2,0,W.w,.25],[W.w/2,W.h,W.w,.25],[0,W.h/2,.25,W.h],[W.w,W.h/2,.25,W.h]].forEach(([x,y,w,h])=>part(g,new THREE.BoxGeometry(w===.25?.25:w*SC,.35,h===.25?.25:h*SC),SM('#334155'),X(x),.17,Z(y)));
   if(W.tunnel){const t=W.tunnel,len=(t.x1-t.x0)*SC,cx=X((t.x0+t.x1)/2),st=SM('#78716c',{roughness:.9});[84,216].forEach(y=>part(g,rbox(len,1.3,.22,.04),st,cx,.65,Z(y)));
    part(g,rbox(len+.3,.16,2.9,.06),new THREE.MeshStandardMaterial({color:LIN('#44403c'),transparent:true,opacity:.5,roughness:.9,depthWrite:false}),cx,1.36,Z(150),{shadow:false});
    [t.x0,t.x1].forEach(x=>part(g,rbox(.3,1.5,2.9,.06),st,X(x),.75,Z(150)).material=new THREE.MeshStandardMaterial({color:LIN('#57534e'),transparent:true,opacity:.75,depthWrite:false}));
    for(let x=t.x0+40;x<t.x1;x+=70)part(g,sph(.06),SM('#fde68a',{emissive:'#facc15',emissiveIntensity:.6}),X(x),1.2,Z(96));}
   if(W.rain){const pos=[],N=520;W.rain.forEach(z=>{for(let i=0;i<N/W.rain.length;i++)pos.push(X(z.x0+Math.random()*(z.x1-z.x0)),Math.random()*3.2,Z(Math.random()*W.h));});
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const pm=new THREE.Points(geo,new THREE.PointsMaterial({color:0x60a5fa,size:.08,transparent:true,opacity:.85}));g.add(pm);three.ref.rain=geo;
    const cm=SM('#cbd5e1',{roughness:1,flatShading:true});W.rain.forEach(z=>{const w=(z.x1-z.x0)*SC;[[-.3,0,.55],[0,.15,.7],[.3,-.1,.5],[.05,-.45,.45],[-.1,.45,.45]].forEach(([a,b,r])=>{const cl=part(g,keepG('ico1',()=>new THREE.IcosahedronGeometry(1,1)),cm,X((z.x0+z.x1)/2)+a*w,3.6,Z(W.h/2)+b*W.h*SC,{shadow:false});cl.scale.set(r*1.1,r*.55,r);});});}
   if(W.finish)part(g,new THREE.BoxGeometry(.06,1.6,.06),SM('#0f172a'),X(W.finish),.8,Z(104));}
  if(ty==='drone'){if(W.wall){const w=W.wall;part(g,new THREE.BoxGeometry(w.w,w.z,w.h),SM('#64748b',{roughness:.8}),X(w.x+w.w/2),w.z/2,Z(w.y+w.h/2));}
   (W.trees||[]).forEach(([x,y,r])=>{const tr=new THREE.Group();part(tr,cyl(.07,.1,.7,6),SM('#7c4a1e'),0,.35,0);part(tr,new THREE.ConeGeometry(r*.9,1.6*r+.6,7),SM('#15803d',{flatShading:true,roughness:.85}),0,1.1+r*.4,0);part(tr,new THREE.ConeGeometry(r*.65,1.1*r+.4,7),SM('#16a34a',{flatShading:true,roughness:.85}),0,1.6+r*.6,0);tr.position.set(X(x),0,Z(y));g.add(tr);});
   if(W.fire){const fg=new THREE.Group();fg.position.set(X(W.fire[0]),0,Z(W.fire[1]));g.add(fg);const fl=[];[['#ef4444',.45,1.1,0,0],['#f97316',.35,.9,.25,.15],['#facc15',.25,.7,-.2,.2],['#f97316',.3,.8,.1,-.25]].forEach(([col,r,h,x,z])=>{fl.push(part(fg,new THREE.ConeGeometry(r,h,9),new THREE.MeshStandardMaterial({color:LIN(col),emissive:LIN(col),emissiveIntensity:1.6,transparent:true,opacity:.9}),x,h/2,z,{shadow:false}));});
    const lt=new THREE.PointLight(0xff7a1a,2.2,7);lt.position.y=1;fg.add(lt);const ash=part(fg,cyl(.7,.7,.03,20),SM('#44403c'),0,.02,0,{shadow:false});const smoke=part(fg,sph(.45),new THREE.MeshStandardMaterial({color:LIN('#cbd5e1'),transparent:true,opacity:.55}),0,1.2,0,{shadow:false});smoke.visible=false;three.ref.fire={fl,lt,smoke};}
   three.ref.rings=(W.rings||[]).map(r=>{const m=part(g,new THREE.TorusGeometry(.8,.07,10,32),SM('#f59e0b',{emissive:'#f59e0b',emissiveIntensity:.5}),X(r.x),r.z,Z(r.y));if(r.d==='x')m.rotation.y=Math.PI/2;return m;});}
  if(ty==='siha'){['A','B','C','U'].forEach(n=>{const p=W.pts[n];part(g,cyl(.08,.08,4,8),SM(n==='U'?'#2563eb':'#f59e0b'),X(p[0]),2,Z(p[1]));
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:cvTex(64,64,(x)=>{x.fillStyle=n==='U'?'#2563eb':'#f59e0b';x.beginPath();x.arc(32,32,30,0,7);x.fill();x.fillStyle='#fff';x.font='900 34px sans-serif';x.textAlign='center';x.fillText(n==='U'?'ÜS':n,32,44);}),depthWrite:false}));sp.scale.set(2,2,2);sp.position.set(X(p[0]),4.8,Z(p[1]));g.add(sp);});
   if(W.rescue){const pg=new THREE.Group();part(pg,cyl(.22,.26,.9,12),SM('#ea580c'),0,.45,0);part(pg,sph(.2),SM('#fcd34d'),0,1.08,0);const gl=glowSprite('#f97316',5,.9);gl.position.y=.7;pg.add(gl);pg.scale.setScalar(1.6);pg.visible=false;g.add(pg);three.ref.person=pg;}
   if(W.target){const t=W.target;part(g,rbox(1.8,.7,1,.1),SM('#78350f'),X(t[0]+18),.35,Z(t[1]+10));part(g,rbox(.8,.4,.7,.1),SM('#a16207'),X(t[0]+18),.85,Z(t[1]+10));}}
 }else{
  const grass=noiseTex('#4ade80','#16a34a',500);grass.repeat.set(60,60);grass.wrapS=grass.wrapT=THREE.RepeatWrapping;part(g,new THREE.PlaneGeometry(600,600),new THREE.MeshStandardMaterial({map:grass,roughness:1}),0,0,0,{rx:-Math.PI/2,shadow:false});
  const r=W.runway,rt=cvTex(512,64,(x,w,h)=>{x.fillStyle='#374151';x.fillRect(0,0,w,h);x.fillStyle='#f8fafc';for(let i=20;i<w-20;i+=40)x.fillRect(i,h/2-2,22,4);for(let i=0;i<7;i++){x.fillRect(4,6+i*8,16,4);x.fillRect(w-20,6+i*8,16,4);}});
  part(g,new THREE.PlaneGeometry((r.x1-r.x0)*SC,r.w*SC),new THREE.MeshStandardMaterial({map:rt,roughness:.85}),(r.x0+r.x1)/2*SC,.02,r.y*SC,{rx:-Math.PI/2,shadow:false});
  const tm=SM('#15803d',{flatShading:true,roughness:.8});for(let i=0;i<70;i++){const a=i*2.39,d=8+(i*37%120);const tr=new THREE.Group();part(tr,cyl(.08,.12,.6,6),SM('#7c4a1e'),0,.3,0);part(tr,keepG('ico.6',()=>new THREE.IcosahedronGeometry(.6,0)),tm,0,1,0);tr.position.set(Math.cos(a)*d+10,0,Math.sin(a)*d);if(Math.abs(tr.position.z)>3)g.add(tr);}
  three.ref.X=x=>x*SC;three.ref.Z=y=>y*SC;
 }
 const veh=vehModel(ty,th);veh.children.forEach(ch=>ch.scale.multiplyScalar(1));const vs={car:1.5,drone:2.4,siha:2.2,plane:1}[ty];veh.scale.setScalar(vs);g.add(veh);
 if(ty==='plane'||ty==='siha'){three.sun.shadow.camera.left=-15;three.sun.shadow.camera.right=15;three.sun.shadow.camera.top=15;three.sun.shadow.camera.bottom=-15;three.sun.shadow.camera.updateProjectionMatrix();}
 three.ref={...three.ref,kind:'arac',veh,ty,SC,follow:!!L.follow};three.dist=ty==='plane'?14:ty==='siha'?34:span*1.1;fitCamera();
}
function syncArac3(t){
 const f=three.ref,V=VH;if(!V)return;const SC=f.SC,zs=f.ty==='siha'?SC*1.2:f.ty==='plane'?SC*2:1,x=f.X(V.x),z=f.Z(V.y),y=(f.ty==='car'?.02:f.ty==='drone'?V.z:V.z*zs+(f.ty==='plane'?.2:.15));
 f.veh.position.set(x,y,z);f.veh.rotation.set(0,-rad(V.hd),0);if(f.ty==='drone'&&V.ground)f.veh.position.y=.02;
 if(f.ty==='plane'){f.veh.rotation.z=V.ground?0:(V.elev*.18);f.veh.rotation.x=V.rud*.35;}
 if(f.ty==='siha'&&!V.ground)f.veh.rotation.x=Math.sin(t)*.05;
 const u=f.veh.userData;if(u.prop)u.prop.rotation.x=V.spin*3+(f.ty==='siha'&&!V.ground?t*30:0);if(u.rot)u.rot.forEach((r,i)=>r.rotation.y=V.spin*(i%2?1:-1)*2);
 if(u.beam){u.beam.visible=!!V.lights;u.heads.forEach(h=>h.material.emissiveIntensity=V.lights?2.4:0);}
 if(u.wiper)u.wiper.rotation.y=V.wiper?Math.sin(t*9)*1.1:-1.1;
 if(f.rain){const a=f.rain.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-.09;if(y<0)y+=3.2;a.setY(i,y);}a.needsUpdate=true;}
 if(f.fire){const out=V.fireOut;f.fire.fl.forEach((m,i)=>{m.visible=!out;m.scale.y=1+Math.sin(t*10+i*1.7)*.18;});f.fire.lt.visible=!out;f.fire.smoke.visible=out;if(out)f.fire.smoke.position.y=1.2+Math.sin(t)*.1;f.fire.lt.intensity=2+Math.sin(t*13)*.5;}
 if(f.person){const pp=personPos();f.person.visible=!!pp&&(V.found||thermSees());if(pp)f.person.position.set(f.X(pp[0]),0,f.Z(pp[1]));}
 if(f.rings)f.rings.forEach((m,i)=>{const ok=V.rings.has(i);m.material.color=LIN(ok?'#22c55e':'#f59e0b');m.material.emissive=LIN(ok?'#22c55e':'#f59e0b');});
 if(f.follow){const pn=three.pan||(three.pan={x:0,z:0});pn.x+=(x-pn.x)*.12;pn.z+=(z-pn.z)*.12;pn.y=(pn.y||0)+(y-(pn.y||0))*.12;three.sun.position.set(pn.x+6,12,pn.z+5);three.sun.target.position.set(pn.x,0,pn.z);}
}

/* ================= Araç Kitleri: Atölye / Montaj ================= */
const MJ={
 car:{parts:[['motorL','Sol tekerlek motoru','bi-gear-fill','#f97316'],['motorR','Sağ tekerlek motoru','bi-gear-fill','#f97316'],['pil','Pil (9V)','bi-battery-full','#16a34a'],['dist','Mesafe sensörü','bi-broadcast','#2563eb'],['lineL','Sol çizgi sensörü','bi-record-circle','#dc2626'],['lineR','Sağ çizgi sensörü','bi-record-circle','#dc2626'],['light','Işık sensörü (LDR)','bi-brightness-high-fill','#ca8a04'],['farlar','Farlar (LED)','bi-lightbulb-fill','#f59e0b'],['rain','Yağmur sensörü','bi-cloud-drizzle-fill','#0891b2'],['silecek','Silecek motoru','bi-wind','#7c3aed']],
  slots:{kit:[200,110],motorL:[118,58],motorR:[118,162],pil:[160,110],dist:[318,110],lineL:[282,72],lineR:[282,148],light:[215,50],rain:[215,170],farlar:[[340,34],[340,186]],silecek:[262,110]}},
 plane:{parts:[['motor','Motor ve pervane','bi-fan','#f97316'],['elev','Yükseklik servosu','bi-arrow-down-up','#7c3aed'],['rud','Yön servosu','bi-arrow-left-right','#7c3aed'],['pil','LiPo pil','bi-battery-full','#16a34a'],['alt','İrtifa sensörü','bi-speedometer2','#2563eb'],['pitot','Hız sensörü (pitot)','bi-wind','#0891b2']],
  slots:{kit:[205,110],motor:[352,110],elev:[70,78],rud:[70,142],pil:[280,110],alt:[150,110],pitot:[215,40]}},
 drone:{parts:[['motors','4 fırçasız motor','bi-fan','#f97316'],['bat','LiPo batarya','bi-battery-full','#16a34a'],['alt','Yükseklik sensörü','bi-arrows-vertical','#2563eb'],['tof','Engel sensörü (ToF)','bi-bullseye','#7c3aed'],['cam','Alt kamera','bi-camera-fill','#dc2626'],['temp','Sıcaklık sensörü','bi-thermometer-half','#ef4444'],['pump','Su pompası ve depo','bi-droplet-fill','#0284c7']],
  slots:{kit:[200,110],motors:[[110,40],[290,40],[110,180],[290,180]],bat:[200,52],alt:[150,150],tof:[292,110],cam:[250,150],temp:[106,110],pump:[200,186]}},
 siha:{parts:[['motor','İtici motor','bi-fan','#f97316'],['bat','Batarya','bi-battery-full','#16a34a'],['gps','GPS modülü','bi-geo-alt-fill','#2563eb'],['cam','Gimbal kamera','bi-camera-video-fill','#dc2626'],['alt','Yükseklik sensörü','bi-arrows-vertical','#7c3aed'],['thermal','Termal kamera','bi-thermometer-sun','#f97316']],
  slots:{kit:[205,110],motor:[48,110],bat:[150,110],gps:[245,88],cam:[340,132],alt:[275,132],thermal:[310,62]}},
};
const NEED={surus:['motorL','motorR','pil'],viraj:['motorL','motorR','pil'],engelkac:['motorL','motorR','pil','dist'],cizgi:['motorL','motorR','pil','lineL','lineR'],cizgiciz:['motorL','motorR','pil','lineL','lineR'],farlar:['motorL','motorR','pil','light','farlar'],silecek:['motorL','motorR','pil','rain','silecek'],yangin:['motors','bat','temp','pump'],kurtarma:['motor','bat','gps','thermal'],
 kalkis:['motor','elev','pil'],inis:['motor','elev','pil'],otopilot:['motor','elev','pil','alt'],
 dronekalk:['motors','bat'],halka:['motors','bat'],droneengel:['motors','bat','tof','cam'],kesif:['motor','bat','gps','cam'],devriye:['motor','bat','gps']};
const SENSPART={mesafe:'dist',solCizgi:'lineL',sagCizgi:'lineR',irtifa:'alt',hiz:'pitot',yukseklik:'alt',engel:'tof',hedefAlan:'cam',batarya:'bat',hedef:'cam',us:'gps',isik:'light',nem:'rain',sicaklik:'temp',termal:'thermal'};
let MJS={kit:null,parts:new Set()};
const mjHas=id=>!!MJS.kit&&MJS.parts.has(id);
const pName=id=>{for(const k in MJ){const p=MJ[k].parts.find(q=>q[0]===id);if(p)return p[1];}return id;};
function mjReq(ids){if(!MJS.kit)verr('Kit araca takılı değil! Atölyede “Montaj” sekmesinden kiti tak.');const miss=ids.filter(i=>!MJS.parts.has(i));if(miss.length)verr(`${miss.map(pName).join(', ')} takılı değil! Montaj sekmesinden kite bağla.`);}
function mjChecks(){const L=AL(),need=NEED[L.id]||[],n=need.filter(i=>mjHas(i)).length;return[[`${KITS[L.veh][0]}’i ${KITS[L.veh][1].toLocaleLowerCase('tr')} aracına tak`,MJS.kit===L.veh],[`Gerekli parçaları kite bağla (${n}/${need.length})`,MJS.kit===L.veh&&n===need.length]];}
const aracChecks=()=>[...mjChecks(),...AL().ck(VH)];
function loadMontaj(o){MJS={kit:o&&o.kit||null,parts:new Set(o&&o.parts||[])};}
function saveMontaj(){const st=S();if(!st||mode!=='arac'||DEMO)return;st.circuits=st.circuits||{};st.circuits[progKey()]={kit:MJS.kit,parts:[...MJS.parts]};save();}
function montajChanged(){saveMontaj();renderMontaj();updateChecklist();draw();if(use3())rebuild3d();
 if(!DEMO&&mode==='arac'){const ok=mjChecks().every(c=>c[1]);if(ok&&!montajChanged.was){setTimeout(()=>{setStatus('ok','Montaj tamam! Şimdi <b>Kod</b> sekmesinde programını yaz, sonra <b>Çalıştır</b>’a bas.');setTab('kod');},700);}montajChanged.was=ok;}}
function toggleKit(k){const L=AL();
 if(MJS.kit===k){MJS.kit=null;const n=MJS.parts.size;MJS.parts.clear();sfx.del();setStatus('info',`${KITS[k][0]} söküldü${n?`; bağlı ${n} parça da çıkarıldı`:''}.`);montajChanged();return;}
 if(k!==L.veh){sfx.err();setStatus('err',`${KITS[k][0]} ${KITS[k][1].toLocaleLowerCase('tr')} içindir. Bu araca (${KITS[L.veh][1]}) ${KITS[L.veh][0]} uyar.`);return;}
 if(MJS.kit){sfx.err();setStatus('err','Önce takılı kiti sök.');return;}
 MJS.kit=k;sfx.add();setStatus('ok',`${KITS[k][0]} araca takıldı. Şimdi motorları ve sensörleri kite bağla.`);montajChanged();}
function togglePart(id){
 if(MJS.parts.has(id)){MJS.parts.delete(id);sfx.del();setStatus('info',`${pName(id)} söküldü.`);montajChanged();return;}
 if(!MJS.kit){sfx.err();setStatus('err','Önce kiti araca tak, sonra parçaları kite bağla.');return;}
 MJS.parts.add(id);sfx.add();const need=NEED[AL().id]||[];setStatus('ok',`${pName(id)} kite bağlandı.${need.includes(id)?'':' (Bu görevde gerekmiyor ama kullanabilirsin.)'}`);montajChanged();}
function renderMontaj(){
 if(mode!=='arac')return;const L=AL(),M=MJ[L.veh],need=NEED[L.id]||[];
 $('#mjVeh').textContent=KITS[L.veh][1];
 $('#mjKits').innerHTML=Object.entries(KITS).map(([k,v])=>`<button class="mj-item${MJS.kit===k?' on':''}" data-kit="${k}" style="--kc:${v[3]}"><i class="bi bi-cpu-fill"></i><span>${v[0]}<small>${v[1]}</small></span><b>${MJS.kit===k?'Sök':'Tak'}</b></button>`).join('');
 $('#mjParts').innerHTML=M.parts.map(([id,nm,ic,col])=>{const on=MJS.parts.has(id);return `<button class="mj-item${on?' on':''}${!MJS.kit?' dis':''}" data-part="${id}" style="--kc:${col}"><i class="bi ${ic}"></i><span>${nm}${need.includes(id)?'<small>Bu görevde gerekli</small>':''}</span><b>${on?'Sök':'Bağla'}</b></button>`;}).join('');
 drawMontaj();
}
$('#montajPane').addEventListener('click',e=>{const k=e.target.closest('[data-kit]');if(k){toggleKit(k.dataset.kit);return;}const p=e.target.closest('[data-part]');if(p)togglePart(p.dataset.part);});
const mjc=$('#mjCanvas');
function drawMontaj(){
 if(mode!=='arac'||!mjc.isConnected)return;const L=AL(),M=MJ[L.veh],th=TH(),w=mjc.clientWidth||300,dpr=Math.min(devicePixelRatio||1,2.5);
 mjc.width=Math.round(w*dpr);mjc.height=Math.round(w*.55*dpr);const c=mjc.getContext('2d'),k=mjc.width/400;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,400,220);
 c.fillStyle=th.dark?'#0f172a':'#f1f5f9';rr(c,0,0,400,220,14);c.fill();c.strokeStyle=th.dark?'rgba(148,163,184,.15)':'rgba(100,116,139,.15)';for(let x=20;x<400;x+=20){c.beginPath();c.moveTo(x,0);c.lineTo(x,220);c.stroke();}
 const body=th.dark?'#475569':'#cbd5e1',dk='#334155';c.lineJoin='round';
 if(L.veh==='car'){c.fillStyle='#111827';[[95,14],[265,14],[95,184],[265,184]].forEach(([x,y])=>{rr(c,x,y,50,22,6);c.fill();});c.fillStyle=body;rr(c,80,36,250,148,22);c.fill();c.strokeStyle=dk;c.lineWidth=2;c.stroke();}
 if(L.veh==='plane'){c.fillStyle=body;rr(c,40,96,330,28,14);c.fill();c.beginPath();c.moveTo(190,96);c.lineTo(175,8);c.lineTo(235,8);c.lineTo(240,96);c.moveTo(190,124);c.lineTo(175,212);c.lineTo(235,212);c.lineTo(240,124);c.fill();c.fillRect(40,62,50,96);}
 if(L.veh==='drone'){c.strokeStyle=body;c.lineWidth=14;c.lineCap='round';c.beginPath();c.moveTo(110,40);c.lineTo(290,180);c.moveTo(290,40);c.lineTo(110,180);c.stroke();[[110,40],[290,40],[110,180],[290,180]].forEach(([x,y])=>{c.strokeStyle='rgba(148,163,184,.6)';c.lineWidth=2;c.beginPath();c.arc(x,y,34,0,7);c.stroke();});c.fillStyle=body;rr(c,150,70,100,80,18);c.fill();}
 if(L.veh==='siha'){c.fillStyle=body;rr(c,40,98,320,24,12);c.fill();c.beginPath();c.ellipse(355,110,22,12,0,0,7);c.fill();c.fillRect(195,8,26,204);c.beginPath();c.moveTo(60,98);c.lineTo(30,60);c.lineTo(46,60);c.lineTo(78,98);c.moveTo(60,122);c.lineTo(30,160);c.lineTo(46,160);c.lineTo(78,122);c.fill();}
 const ks=M.slots.kit,kitOn=MJS.kit===L.veh;
 M.parts.forEach(([id,nm,ic,col])=>{const sp=M.slots[id],list=Array.isArray(sp[0])?sp:[sp],on=MJS.parts.has(id);
  list.forEach(([x,y])=>{if(on&&kitOn){c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(ks[0],ks[1]);c.bezierCurveTo(ks[0],(ks[1]+y)/2,x,(ks[1]+y)/2,x,y);c.stroke();}});});
 c.save();if(kitOn){c.fillStyle=KITS[L.veh][3];rr(c,ks[0]-38,ks[1]-24,76,48,8);c.fill();c.fillStyle='#fff';c.font=F2(900,11);c.textAlign='center';c.fillText(KITS[L.veh][0],ks[0],ks[1]+4);
  c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<8;i++)c.fillRect(ks[0]-32+i*8,ks[1]-20,4,5);}
 else{c.setLineDash([5,4]);c.strokeStyle=th.a[0];c.lineWidth=2;rr(c,ks[0]-38,ks[1]-24,76,48,8);c.stroke();c.setLineDash([]);c.fillStyle=th.a[0];c.font=F2(900,11);c.textAlign='center';c.fillText('+ KİT',ks[0],ks[1]+4);}c.restore();
 const need=NEED[L.id]||[],short={motorL:'Motor',motorR:'Motor',pil:'Pil',dist:'Mesafe',lineL:'Çizgi',lineR:'Çizgi',motor:'Motor',elev:'Servo',rud:'Servo',alt:'İrtifa',pitot:'Pitot',motors:'Motor',bat:'Batarya',tof:'ToF',cam:'Kamera',gps:'GPS',light:'Işık',farlar:'Far',rain:'Yağmur',silecek:'Silecek',temp:'Sıcaklık',pump:'Pompa',thermal:'Termal'};
 M.parts.forEach(([id,nm,ic,col])=>{const sp=M.slots[id],list=Array.isArray(sp[0])?sp:[sp],on=MJS.parts.has(id);
  list.forEach(([x,y])=>{c.save();if(on){c.fillStyle=col;c.beginPath();c.arc(x,y,15,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();}
   else{c.setLineDash([4,3]);c.strokeStyle=need.includes(id)?'#ef4444':'#94a3b8';c.lineWidth=2;c.beginPath();c.arc(x,y,15,0,7);c.stroke();c.setLineDash([]);c.fillStyle=c.strokeStyle;c.font=F2(900,14);c.textAlign='center';c.fillText('+',x,y+5);}
   c.font=F2(800,9.5);c.textAlign='center';c.fillStyle=th.dark?'#e2e8f0':'#1e293b';c.fillText(short[id]||id,x,y+(y>150?-20:27));c.restore();});});
}
mjc.addEventListener('click',e=>{const r=mjc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*400,y=(e.clientY-r.top)/r.height*220,L=AL(),M=MJ[L.veh];
 const ks=M.slots.kit;if(Math.abs(x-ks[0])<40&&Math.abs(y-ks[1])<26){toggleKit(L.veh);return;}
 let best=null,bd=24;M.parts.forEach(([id])=>{const sp=M.slots[id];(Array.isArray(sp[0])?sp:[sp]).forEach(([px,py])=>{const d=Math.hypot(x-px,y-py);if(d<bd){bd=d;best=id;}});});if(best)togglePart(best);});
new ResizeObserver(()=>drawMontaj()).observe(mjc);

/* ================= Araç Kitleri: Anlatım dersleri ================= */
const sy=(o,say)=>Object.assign({},o,{say});
const DERS=[
 {id:'d1',level:'Kolay',color:'#16a34a',icon:'bi-car-front-fill',title:'Araba nasıl gider?',a:'surus',montaj:{kit:'car',parts:['motorL','motorR','pil']},
  slides:[['bi-cpu-fill','Kit, aracın küçük bilgisayarıdır. <b>Basit Kit</b>’i arabaya takarız; tekerlek motorlarını ve pili kite bağlarız.'],
   ['bi-gear-wide-connected','<b>Motorlar</b> bloğu tekerleklere ne yapacaklarını söyler: <b>İleri</b>, <b>Geri</b>, <b>Sola dön</b>, <b>Sağa dön</b> ya da <b>Dur</b>.'],
   ['bi-stopwatch','<b>Bekle</b> bloğu, motorlar çalışırken ne kadar zaman geçeceğini söyler. <b>1000 ms = 1 saniye</b>. Kutuya kendi sayını yazabilirsin.'],
   ['bi-rulers','Araba <b>1 saniyede 60 cm</b> gider. 4 saniye beklersek: <b>4 × 60 = 240 cm</b>. PARK alanının ortası 250 cm ileride. Hadi izleyelim!']],
  prog:[sy(xcm('ileri'),'1. adım: Motorlar İLERİ. Tekerlekler dönmeye başladı, araba hareket ediyor!'),sy(xwt(4000),'2. adım: 4000 ms (4 saniye) bekliyoruz. Araba bu sürede 4 × 60 = 240 cm gidecek…'),sy(xcm('dur'),'3. adım: Motorlar DUR. Araba tam PARK alanında durdu!')],
  end:'Harika! Sıra sende: “İlk Sürüş” görevinde aynı blokları kendin kur. İpucu: süreyi değiştirirsen araba daha az ya da daha çok gider.'},
 {id:'d2',level:'Orta',color:'#0284c7',icon:'bi-broadcast',title:'Sensörler ve “Eğer”',a:'engelkac',montaj:{kit:'car',parts:['motorL','motorR','pil','dist']},runMs:13000,
  slides:[['bi-broadcast','<b>Mesafe sensörü</b> arabanın önündeki engele kaç <b>cm</b> olduğunu ölçer. Alttaki “Sensörler” kutusunda bu sayıyı canlı görürsün.'],
   ['bi-signpost-split-fill','<b>Eğer</b> bloğu bir soru sorar: “Mesafe 40’tan küçük mü?” Cevap <b>evet</b> ise üst kısım, <b>hayır</b> ise “değilse” kısmı çalışır.'],
   ['bi-arrow-repeat','<b>Sürekli tekrarla</b> bu soruyu saniyede onlarca kez yeniden sorar. Araba kendi kararını kendisi verir: buna <b>otonom</b> denir. İzle!']],
  prog:[sy(fv([sy(xvf('mesafe','<',40,[sy(xcm('sag'),'Engel 40 cm’den yakın! Çarpmamak için SAĞA dönüyoruz.'),sy(xwt(400),'0,4 saniye dönmeye devam… (yaklaşık 36°)')],[sy(xcm('ileri'),'Yol açık (mesafe 40 cm’den büyük). İLERİ gidiyoruz.')]),'Sensör ölçüyor: önümde 40 cm’den yakın engel var mı?')]),'Sürekli tekrarla: aynı soruyu tekrar tekrar soruyoruz.')],
  end:'Süper! Araba sensörle kendi yolunu buldu. Sıra sende: “Engelden Kaçan Araba” görevini dene. Sayıyı 40 yerine 60 yaparsan araba daha erken döner.'},
 {id:'d3',level:'Zor',color:'#7c3aed',icon:'bi-fan',title:'Otonom drone uçuşu',a:'droneengel',montaj:{kit:'drone',parts:['motors','bat','tof','cam']},
  slides:[['bi-fan','Drone <b>4 motorla</b> havada durur. <b>Kalk</b> bloğu onu 1 m yükseğe çıkarır, <b>İn</b> bloğu yere indirir.'],
   ['bi-bullseye','<b>Engel sensörü</b> öndeki duvara kaç <b>metre</b> olduğunu ölçer. <b>Alt kamera</b> yeşil iniş alanının üstünde olup olmadığını görür (1 = görüyor, 0 = görmüyor).'],
   ['bi-diagram-3','İç içe iki <b>Eğer</b> ile drone her adımda düşünür: 1) Hedefin üstündeysem → İN. 2) Duvar 1,5 m’den yakınsa → 1 m YÜKSEL. 3) Değilse → 1 m İLERİ UÇ.']],
  prog:[sy(xD('dtake'),'Kalk: drone 1 m yükseğe çıkıyor.'),sy(fv([sy(xvf('hedefAlan','=1',0,[sy(xD('dland'),'Kamera yeşil alanı gördü! İNİYORUZ.')],[sy(xvf('engel','<',1.5,[sy(xup(1),'Duvar 1,5 m’den yakın! 1 m YÜKSELİYORUZ.')],[sy(xfw(1),'Önümüz açık: 1 m İLERİ uçuyoruz.')]),'Engel sensörü: duvar yakın mı?')]),'Alt kamera: hedef alanın üstünde miyim?')]),'Sürekli tekrarla: her adımda yeniden düşün.')],
  end:'Muhteşem! Drone duvarı algıladı, üstünden geçti ve hedefe indi. Sıra sende: “Engel Sensörlü Drone” görevini dene.'},
];
DERS.forEach(d=>{d.a=ARAC.findIndex(x=>x.id===d.a);});
let DEMO=null,sayLast='',sayT=0;
function dersSay(t){const now=performance.now();if(!DEMO||t===sayLast||now-sayT<650)return;sayLast=t;sayT=now;$('#dersText').innerHTML=`<i class="bi bi-chat-quote-fill"></i> ${escH(t)}`;$('#dersCard').classList.remove('pulse');void $('#dersCard').offsetWidth;$('#dersCard').classList.add('pulse');}
function openDers(j){
 const D=DERS[j];openGame('arac',D.a,{ders:true});DEMO={j,D,slide:0,phase:'slides'};arena.classList.add('ders');
 loadMontaj(D.montaj);montajChanged();loadProgram(D.prog);setTab('kod');updateInfo();renderDers();
 $('#gTitle').textContent='Ders: '+D.title;setStatus('info','Anlatımı oku, sonra <b>İzle</b> düğmesine bas.');setTimeout(sizeCanvas,50);
}
function renderDers(){
 if(!DEMO)return;const{D,slide,phase}=DEMO,c=$('#dersCard'),n=D.slides.length;
 let h=`<div class="dc-top"><span class="dc-lv" style="background:${D.color}">${D.level}</span><b>${escH(D.title)}</b><button class="dc-x" data-dc="close" aria-label="Dersi kapat"><i class="bi bi-x-lg"></i></button></div>`;
 if(phase==='slides'){const[ic,tx]=D.slides[slide];
  h+=`<div class="dc-slide"><i class="bi ${ic}" style="color:${D.color}"></i><div id="dersText">${tx}</div></div><div class="dc-foot"><div class="dc-dots">${D.slides.map((_,i)=>`<span class="${i===slide?'on':''}"></span>`).join('')}</div>
   ${slide?'<button class="btn-soft" data-dc="prev"><i class="bi bi-chevron-left"></i> Geri</button>':''}${slide<n-1?'<button class="btn-run" data-dc="next">İleri <i class="bi bi-chevron-right"></i></button>':'<button class="btn-run" data-dc="play"><i class="bi bi-play-fill"></i> İzle</button>'}</div>`;}
 else if(phase==='run')h+=`<div class="dc-slide run"><div id="dersText"><i class="bi bi-hourglass-split"></i> Program başlıyor… Çalışan blok panelde sarı parlıyor.</div></div>`;
 else h+=`<div class="dc-slide"><i class="bi bi-trophy-fill" style="color:#f59e0b"></i><div id="dersText">${escH(D.end)}</div></div><div class="dc-foot"><button class="btn-soft" data-dc="replay"><i class="bi bi-arrow-repeat"></i> Tekrar izle</button>${DEMO.j<DERS.length-1?'<button class="btn-soft" data-dc="nextders">Sonraki ders <i class="bi bi-chevron-right"></i></button>':''}<button class="btn-run" data-dc="task"><i class="bi bi-flag-fill"></i> Göreve geç</button></div>`;
 c.innerHTML=h;
}
$('#dersCard').addEventListener('click',e=>{const b=e.target.closest('[data-dc]');if(!b||!DEMO)return;const a=b.dataset.dc;sfx.click();
 if(a==='next'){DEMO.slide++;renderDers();}else if(a==='prev'){DEMO.slide--;renderDers();}
 else if(a==='play'||a==='replay'){DEMO.phase='run';sayLast='';renderDers();setTimeout(sizeCanvas,30);runProgram();if(DEMO.D.runMs){const tok=DEMO.tok=Math.random();setTimeout(()=>{if(DEMO&&DEMO.tok===tok&&running)stopFlag=true;},DEMO.D.runMs);}}
 else if(a==='task'){const i=DEMO.D.a;endDers();openGame('arac',i);}
 else if(a==='nextders'){const j=DEMO.j+1;endDers();openDers(j);}
 else if(a==='close'){endDers();goHome();}});
function endDers(){if(DEMO){const st=S();if(st){st.ders=st.ders||{};}}DEMO=null;arena.classList.remove('ders');}
function dersFinished(){if(!DEMO)return;const st=S();if(st){st.ders=st.ders||{};st.ders[DEMO.D.id]=1;save();}DEMO.phase='done';renderDers();sfx.win();confetti();setStatus('ok','Ders tamamlandı!');setTimeout(sizeCanvas,30);}

const INFO={surus:['Araba 1 saniyede 60 cm gider.','PARK alanının ortası 250 cm ileride.','Bekle: 1000 ms = 1 saniye, 4000 ms = 4 saniye.'],
 viraj:['Viraja kadar 300 cm var: 300 ÷ 60 = 5 saniye.','“Sağa dön” 1 saniyede 90° döndürür.','Virajdan PARK alanına 210 cm var: 3,5 saniye.'],
 engelkac:['Mesafe sensörü öndeki engele kaç cm olduğunu ölçer.','40 cm’den yakınsa dönmek güvenlidir.','Hedef: 10 saniye çarpmadan sür, 4 m (400 cm) yol al.'],
 cizgi:['Çizgi iki sensörün arasında kalmalı.','Sensör çizgiyi görünce 1, görmezse 0 verir.','Sol sensör 1 ise sola, sağ sensör 1 ise sağa dön.'],
 kalkis:['Uçak her saniye 4 m/s hızlanır (en çok 40 m/s).','22 m/s’ye ulaşmadan kalkamaz: yaklaşık 6 saniye.','Tırmanırken saniyede en çok 6 m yükselir.'],
 inis:['Pist 250 m geride başlar ve 600 m uzunluğundadır.','Güç 50 → hız 20 m/s olur.','Aşağı dümenle saniyede 3 m alçalırsın: 40 m ≈ 13 saniye.'],
 otopilot:['Hedef irtifa: 40 ile 60 m arası.','İrtifa 50’den küçükse tırman, değilse alçal.','15 saniye bu aralıkta kalmalısın.'],
 dronekalk:['Kalk bloğu drone’u 1 m yükseğe çıkarır.','5 m için 4 m daha yükselmelisin.','İn bloğu drone’u bulunduğu yere indirir.'],
 halka:['Halkalar yerden 3 m yükseklikte.','Karenin her kenarı 4 m.','Kare = 4 kenar + 4 kez sağa 90°.'],
 droneengel:['Duvar 4,5 m yüksek ve 8 m ileride.','Engel sensörü metre olarak ölçer.','Yeşil hedef alan duvarın 5 m arkasında.'],
 kesif:['SİHA 60 m yükseğe kalkar.','Kamera 45 m çevresindeki hedefi görür.','Noktalar arası yaklaşık 250 m.'],
 cizgiciz:['“Çiz” düğmesine bas, sahneye parmağınla ya da farenle siyah çizgi çiz.','Çizgi en az 300 cm olmalı. Keskin köşeler yerine yumuşak kıvrımlar çiz.','Araba yeşil BAŞLA noktasından çıkar, kırmızı BİTİŞ noktasına kadar gitmeli.'],
 farlar:['Tünel 220 cm ileride başlar ve 300 cm uzunluğundadır.','Işık sensörü aydınlıkta yaklaşık 850, karanlıkta 110 okur.','300’den küçükse karanlıktasın → farları aç.'],
 silecek:['Yolda iki yağmurlu bölge var (mavi alanlar).','Yağmur sensörü: yağmurda %85, kuru yolda %8 nem okur.','Nem 50’den büyükse silecekleri çalıştır, değilse durdur.'],
 yangin:['Yangın kalkış alanının 9 m ilerisinde, ağaçların arasında.','Sıcaklık sensörü yangına yaklaştıkça artar: tam üstünde 95 °C.','Depoda tek seferlik su var: yangının tam üstünde bırak!'],
 kurtarma:['Kayıp kişi her denemede A, B ya da C’den birinde olabilir.','Termal kamera 45 m çevresindeki insanı görür (1 = insan var).','Kimse yokken “Konum bildir” dersen yanlış alarm olur!'],
 devriye:['Her metre bataryanın %0,05’ini harcar (250 m ≈ %12,5).','Batarya %30’un altına düşünce üsse dön.','Batarya %0 olursa SİHA düşer!']};
ARAC.forEach(a=>a.info=INFO[a.id]||[]);
ARAC[0].world.measures=[[80,215,330,215,'250 cm']];
ARAC[1].world.measures=[[80,38,380,38,'300 cm'],[462,100,462,310,'210 cm']];
ARAC.find(a=>a.id==='farlar').world.measures=[[80,250,300,250,'220 cm'],[300,250,600,250,'tünel 300 cm']];
ARAC.find(a=>a.id==='silecek').world.measures=[[250,250,450,250,'200 cm'],[600,250,750,250,'150 cm']];

/* ================= Interpreter ================= */
function mark(el,on){if(el)el.classList.toggle('running',on);}
async function exec(ns){
 for(const n of ns){
  if(stopFlag)throw{type:'stop'};
  if(mode!=='robo'&&mode!=='arac'&&mode!=='lab'&&++steps>1500)throw{type:'limit',el:n.el};
  if(LDEMO&&n.say)setStatus('hint','🎓 '+escH(n.say));
  const leaf=!BLOCKS[n.t].container;
  if(DEMO&&n.say)dersSay(n.say);
  if(leaf)mark(n.el,true);else n.el.classList.add('inside');
  if(stepMode&&!DEMO)await stepPause(n);
  try{
   switch(n.t){
    case 'move':await opMove();break;
    case 'left':await opTurn(-1);break;
    case 'right':await opTurn(1);break;
    case 'repeat':for(let i=0;i<n.n;i++)await exec(n.body);break;
    case 'while':{if(!n.body.length)throw{type:'empty',el:n.el};let g=0;const lab=mode==='lab';while(lab?!(atGoal()&&R.got.size===M.stars.size):!atGoal()){if(++g>(lab?LS.lim*4:400))throw{type:lab?'limit':'limit',el:n.el};
     if(lab&&LS.det){const k=R.x+','+R.y+','+R.dir;if(LS.seen.has(k))throw{type:'loop',el:n.el};LS.seen.add(k);}await exec(n.body);}break;}
    case 'uturn':await opTurn(2);break;
    case 'lrand':await labFace(randDir(M.grid,R.x,R.y,R.dir));break;
    case 'lmark':labMark();await sleep(md()*.35);break;
    case 'lmin':await labFace(pickMinG(M.grid,R.x,R.y,R.dir,LS.marks));break;
    case 'lmap':labMap();await sleep(md()*.35);break;
    case 'lflood':{if(!LS.dist)labDist();await labFace(pickFloodG(M.grid,LS.dist,labKnowAll()?null:LS.known,R.x,R.y,R.dir));break;}
    case 'ifelse':await exec(stepCond(sense(n.cond))?n.body:n.else);break;
    case 'ajoint':case 'ajrel':case 'agrip':case 'alift':case 'ahome':case 'agoto':await armExec(n);break;
    case 'aif':await exec(stepCond(n.c==='tutuyor'?!!A.held:!!A.held&&A.held.c===n.c)?n.body:n.else);break;
    case 'fwd':await tFwd(n.n);break;
    case 'tr':await tTurn(n.angle);break;
    case 'tl':await tTurn(-n.angle);break;
    case 'color':T.color=COLORS[n.color][1];sfx.pen();draw();await sleep(TS.turn[speed]*.4);break;
    case 'penup':T.pen=false;sfx.pen();draw();await sleep(TS.turn[speed]*.4);break;
    case 'pendown':T.pen=true;sfx.pen();draw();await sleep(TS.turn[speed]*.4);break;
    case 'forever':{if(!n.body.length)throw{type:'empty',el:n.el};while(!stopFlag){await exec(n.body);await new Promise(r=>requestAnimationFrame(r));}break;}
    case 'rif':await exec(stepCond(condR(n))?n.body:n.else);break;
    case 'dwrite':SIM.out[n.pin]=n.v?255:0;break;
    case 'awrite':SIM.out[n.pin]=n.n;break;
    case 'tone':SIM.tone[n.pin]={f:n.note,until:performance.now()+n.n};break;
    case 'wait':{const t0=performance.now();while(performance.now()-t0<n.n&&!stopFlag)await sleep(Math.min(40,n.n-(performance.now()-t0)));break;}
    case 'serial':serialPrint(`${n.pin} = ${readPin(n.pin)}`);break;
    case 'cmotor':mjReq(['motorL','motorR','pil']);if(VH.motor!==n.mot&&n.mot!=='dur')sfx.move();VH.motor=n.mot;break;
    case 'clight':mjReq(['farlar','pil']);if(VH.lights!==!!n.on)sfx.click();VH.lights=!!n.on;break;
    case 'cwiper':mjReq(['silecek','pil']);if(VH.wiper!==!!n.on)sfx.click();VH.wiper=!!n.on;break;
    case 'pthr':mjReq(['motor','pil']);VH.thr=n.n;break;case 'pelev':mjReq(['elev']);VH.elev=n.elev;break;case 'prud':mjReq(['rud']);VH.rud=n.rud;break;
    case 'vif':await exec(stepCond(vcond(n))?n.body:n.else);break;
    case 'dtake':case 'dland':case 'dup':case 'ddown':case 'dfwd':case 'dturn':case 'dgo':case 'dphoto':case 'dwater':case 'dreport':await dCmd(n);break;
   }
   if(leaf&&(mode==='maze'||mode==='lab'))await sleep(md()*.12);
  }catch(err){if(err&&(err.type==='crash'||err.type==='acrash')&&!err.el)err.el=n.el;throw err;}
  finally{if(leaf)mark(n.el,false);else n.el.classList.remove('inside');}
 }
}
function setRunning(on){running=on;if(on)$('#hudTitle').classList.remove('open');ws.classList.toggle('locked',on);['#btnRun','#btnRun2'].forEach(s=>$(s).disabled=on&&!stepMode);arena.classList.toggle('stepping',on&&stepMode);['#btnStop','#btnStop2'].forEach(s=>$(s).disabled=!on);arena.classList.toggle('fading',on&&!!P.settings.autoFade&&!document.body.classList.contains('phone'));}
async function runProgram(){
 if(running){if(stepMode){stepMode=false;stepNext();setRunning(true);setStatus('run','Program normal hızda devam ediyor…');}return;}audio();hideFail();
 if(mode==='lab'&&LL().race){runRace();return;}
 if(mode==='lab'&&LL().choose&&!LS.choice&&!LES){openChoose();return;}const wantStep=stepMode;stepMode=false;
 const ns=parse(root);lastNs=ns;
 if(!ns.length){sfx.err();setStatus('err','Programın boş! Önce paletten blok ekle.');return;}
 $$('.blk.error',ws).forEach(b=>b.classList.remove('error'));
 if(mode==='robo'){if(!PARTSL.some(p=>p.pin)){sfx.err();setStatus('err','Önce karta en az bir parça bağla (panelde “Devre” sekmesi).');setTab('devre');return;}SIM={out:{},tone:{},serial:[]};$('#serialOut').textContent='';TRK={flags:{},trans:{},last:{},good:{},stable:{},won:false};}
 else if(mode==='arac'){if(MJS.kit!==ARAC[cur].veh){sfx.err();setStatus('err',`Önce Atölye’de ${escH(KITS[ARAC[cur].veh][0])}’i araca tak (Montaj sekmesi).`);setTab('devre');return;}if(ARAC[cur].world.draw&&lineLen()<300){sfx.err();setLineDraw(true);if(use3())setView(false);setStatus('err',`Önce sahneye en az 300 cm uzunluğunda siyah bir çizgi çiz (şu an ${Math.round(lineLen())} cm). Üstteki <b>Çiz</b> düğmesi açık.`);return;}setLineDraw(false);resetVeh();}
 else if(mode==='lab'){if(LL().race){runRace();return;}}else if(mode==='arm'){armPadClose();}else mode==='maze'?resetRobot():resetTurtle();
 stopFlag=false;steps=0;stepMode=wantStep;setRunning(true);setStatus('run',mode==='robo'?'Program kartta çalışıyor… Girişleri alttaki <b>Ortam</b> kutusundan değiştir.':mode==='arac'?'Araç programı çalışıyor… Sensörleri alttaki kutudan izle.':'Program çalışıyor…');
 let res;try{if(mode==='lab')res=await labRun(ns);else if(mode==='arm'){armReset();await sleep(200);await exec(ns);res={type:'end'};}else{await exec(ns);res={type:'end'};}}catch(e){res=e&&e.type?e:{type:'error'};if(!(e&&e.type))console.error(e);}
 stepMode=false;stepPaused=false;setRunning(false);mode==='arm'?armResult(res,ns):mode==='lab'?labResult(res,ns):mode==='maze'?mazeResult(res,ns):mode==='draw'?drawResult(res,ns):mode==='robo'?roboResult(res,ns):aracResult(res,ns);
}
function flagError(el){sfx.err();if(el){el.classList.add('error');el.scrollIntoView({block:'nearest',behavior:'smooth'});}const w=$('#stageWrap');w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake');}

/* ================= Scoring ================= */
const starsFor=(c,best)=>c<=best?3:c<=best+3?2:1;
function award(key,pts,stars){
 const st=S(),ans=st.answers.includes(key);if(ans)stars=1;
 const score=Math.round(pts*(ans?.25:[0,.5,.75,1][stars]));
 const prev=st.best[key]||0,gain=Math.max(0,score-prev);
 const daily=dailyCheck(st,key);
 st.best[key]=Math.max(prev,score);st.points+=gain;st.stars[key]=Math.max(st.stars[key]||0,stars);winFlags(st,key);
 let newCert=false;
 if(!teacher&&!st.certDate&&DONE_KEYS.every(k=>(st.stars[k]||0)>0)){st.certDate=today();newCert=true;P.certs.unshift({name:st.name,type:'basari',date:st.certDate,auto:1});}
 save();const badges=checkBadges(true);refreshWho();return{stars,gain,ans,newCert,daily,badges};
}
function aracResult(res,ns){
 const L=ARAC[cur],V=VH;
 if(DEMO){if(V.crashed){setStatus('err',escH(V.crashMsg));DEMO.phase='done';renderDers();}else dersFinished();return;}
 updateChecklist();const cl=aracChecks(),ok=cl.every(c=>c[1]);
 if(V.won||(ok&&!V.crashed)){const c=countBlocks(ns),a=award('a'+L.id,L.pts,starsFor(c,L.best));sfx.win();setStatus('ok',`Görev tamam! ${c} blok kullandın.`);
  showWin(a,'Görev başarılı!',a.ans?'Görevi tamamladın. Bu bölümde cevabı gördüğün için en fazla 1 yıldız alabilirsin.':a.stars===3?`Mükemmel! ${c} blokla en kısa çözümü buldun.`:`Görevi ${c} blokla tamamladın. ${L.best} blokla çözersen 3 yıldız kazanırsın!`);return;}
 if(V.crashed){flagError(null);setStatus('err',escH(V.crashMsg)+' Programını düzeltip tekrar dene.');showFail(V.crashMsg,aracTip(V.crashMsg,ns));return;}
 if(res.type==='verr'){flagError(null);setStatus('err',escH(res.msg));showFail('Bir şey eksik',escH(res.msg)+(/tak|bağla|yok|sensör/i.test(res.msg)?'<ul><li><b>Montaj</b> sekmesine geç ve gereken parçayı kite bağla.</li></ul>':''));return;}
 if(res.type==='stop'){setStatus('info','Program durduruldu.');return;}
 if(res.type==='empty'){setStatus('err','Döngünün içi boş! İçine blok ekle.');flagError(res.el);return;}
 sfx.err();setStatus('err','Görev tamamlanmadı. Eksik: '+cl.filter(c=>!c[1]).map(c=>escH(c[0])).join(' · '));
 showFail('Görev henüz bitmedi','Eksik kalan: <b>'+escH((cl.find(c=>!c[1])||['?'])[0])+'</b>'+aracTip('',ns));
}
function roboResult(res,ns){
 const L=ROBO[cur];if(TRK&&res.type!=='stop')trackFrame();updateChecklist();const cl=checkList(),ok=cl.length&&cl.every(c=>c.ok);
 if(TRK&&(TRK.won||ok)){const c=countBlocks(ns),a=award('r'+L.id,L.pts,starsFor(c,L.best));resetSim();sfx.win();setStatus('ok',`Devren çalışıyor! ${c} blok kullandın.`);
  showWin(a,'Harika mühendislik!',a.ans?'Görevi tamamladın. Bu bölümde cevabı gördüğün için en fazla 1 yıldız alabilirsin.':a.stars===3?`Mükemmel! ${c} blokla en kısa çözümü buldun.`:`Görevi ${c} blokla tamamladın. ${L.best} blokla çözersen 3 yıldız kazanırsın!`);return;}
 if(res.type==='stop'){resetSim();setStatus('info','Program durduruldu, kart sıfırlandı.');return;}
 if(res.type==='empty'){setStatus('err','Döngünün içi boş! İçine blok ekle.');flagError(res.el);return;}
 if(!cl.length){setStatus('ok','Program bitti. Çıkışlar son durumda kaldı; “Başa al” ile kartı sıfırlayabilirsin.');return;}
 const miss=cl.filter(c=>!c.ok).map(c=>c.txt);const loopNeed=(L.rules||[]).some(r=>r.k.startsWith('follow'))&&!ns.some(n=>n.t==='forever');
 setStatus('err',(loopNeed?'Program bir kez çalışıp bitti. Girişler değişince tepki vermesi için <b>Sürekli tekrarla</b> kullan. ':'')+'Eksik: '+miss.map(escH).join(' · '));sfx.err();
 const blinkLike=/yan|sön|blink|kez/i.test(miss.join(' ')),hasWait=JSON.stringify(toSpec(ns)).includes('"wait"');
 showFail('Devre henüz istenen gibi çalışmadı',`Eksik kalan: <b>${escH(miss[0])}</b><ul>${loopNeed?'<li>Program bir kez çalışıp bitiyor. Sensör ya da düğmeye tepki vermesi için blokları <b>Sürekli tekrarla</b> içine koy.</li>':''}${blinkLike&&!hasWait?'<li>Yanıp sönmeyi gözle görmek için açma ve kapama arasına <b>Bekle</b> koy.</li>':''}<li>Blokta seçtiğin pin, parçanın karttaki pini ile aynı mı? “Devre” sekmesine bak.</li><li>Girişleri (anahtar, ışık, sıcaklık) alttaki <b>Ortam</b> kutusundan değiştirip dene.</li></ul>`);
}
function mazeResult(res,ns){
 const lv=curItem();
 if(res.type==='win'&&cur<0){customWin(countBlocks(ns));return;}
 if(res.type==='win'){
  const c=countBlocks(ns),a=award('m'+cur,lv.pts,starsFor(c,lv.best));
  tween(500,e=>R.win=Math.sin(e*Math.PI)).then(()=>R.win=0);sfx.win();
  setStatus('ok',`Başardın! ${c} blok kullandın.`);
  showWin(a,cur<LEVELS.length-1?'Harika iş!':'Tüm robot görevlerini bitirdin!',a.ans?`Görevi tamamladın. Bu bölümde cevabı gördüğün için en fazla 1 yıldız alabilirsin.`:a.stars===3?`Mükemmel! ${c} blokla en kısa çözümü buldun.`:`Görevi ${c} blokla tamamladın. ${lv.best} blokla çözersen 3 yıldız kazanırsın!`);
  return;
 }
 switch(res.type){
  case 'crash':setStatus('err','Ah! Robot duvara çarptı. Kırmızı bloğa bir bak.');flagError(res.el);
   showFail('Robot duvara çarptı!',`Kırmızı renkli blok çalışırken robotun önü duvardı. O bloktan önce robot hangi yöne bakıyordu?<ul><li>“Sağa dön” ve “Sola dön” robotun <b>kendi</b> sağına ve soluna göre çalışır.</li><li>Dönüş blokları robotu ilerletmez, sadece yerinde çevirir.</li>${(lv.blocks||[]).includes('ifelse')?'<li>Önünde yol olup olmadığını <b>Eğer</b> bloğuyla kontrol edebilirsin.</li>':''}</ul>`);break;
  case 'stop':setStatus('info','Program durduruldu.');break;
  case 'limit':setStatus('err','Robot sonsuz döngüye girdi gibi görünüyor!');flagError(res.el);showFail('Robot hiç durmadı!','Döngü bitmiyor gibi görünüyor. Döngünün içinde robot gerçekten bayrağa doğru ilerliyor mu? Sadece dönüp duruyorsa “İleri git” eksik olabilir.');break;
  case 'empty':setStatus('err','Döngünün içi boş! İçine blok ekle.');flagError(res.el);break;
  default:{const dist=Math.abs(R.x-M.goal.x)+Math.abs(R.y-M.goal.y);
   if(atGoal()&&R.got.size<M.stars.size){setStatus('err',`Bayrağa geldin ama ${M.stars.size-R.got.size} yıldız eksik!`);showFail('Yıldızlar eksik!',`Bayrağa ulaştın, harika! Ama ${M.stars.size-R.got.size} yıldız toplanmadı. Robotun yolunu yıldızların üstünden geçecek şekilde değiştir.`);}
   else{setStatus('err','Program bitti ama robot bayrağa ulaşamadı. Biraz daha blok ekle!');showFail('Az kaldı!',`Program bitti ama robot bayrağa <b>${dist} kare</b> uzakta kaldı. Biraz daha “İleri git” ekle ya da döngüdeki sayıyı artır. Robotun nerede durduğuna sahnede bak.`);}
   flagError(null);}
 }
}
function drawResult(res,ns){
 const dc=DRAWS[cur];
 if(res.type==='stop'){setStatus('info','Çizim durduruldu.');return;}
 if(res.type==='limit'){setStatus('err','Çok fazla adım! Döngü sayılarını kontrol et.');flagError(res.el);return;}
 if(!dc.prog){sfx.win();setStatus('ok','Çizimin hazır! Yeni renkler ve açılar deneyebilirsin.');confetti();return;}
 const mine=new Set(T.segs.filter(s=>Math.hypot(s.x1-s.x0,s.y1-s.y0)>.5).map(segKey));
 if(ghost.every(s=>mine.has(segKey(s)))){
  const c=countBlocks(ns),a=award('d'+dc.id,dc.pts,starsFor(c,dc.best));sfx.win();
  setStatus('ok','Şekil hedefle birebir aynı!');
  showWin(a,'Süper çizim!',a.ans?'Şekli çizdin. Cevabı gördüğün için bu bölümde 1 yıldız alırsın.':a.stars===3?`“${dc.title}” şeklini ${c} blokla, en kısa yoldan çizdin!`:`“${dc.title}” şeklini ${c} blokla çizdin. ${dc.best} blokla 3 yıldız alırsın.`);
 }else{setStatus('err','Şekil hedefle tam eşleşmedi. Gri kesikli çizgiyi takip et, uzunluk ve açıları kontrol et.');flagError(null);
  const g=new Set(ghost.map(segKey)),hit=[...mine].filter(k=>g.has(k)).length,extra=mine.size-hit;
  showFail('Şekil biraz farklı oldu',(hit===0?'Çizgilerin hedef şekille hiç çakışmadı. İlk çizginin uzunluğunu ve ilk dönüşün açısını kontrol et.':hit<g.size?`Hedefteki ${g.size} çizgiden ${hit} tanesi doğru. Şekil eksik kalmış olabilir: döngü sayısını artırmayı dene.`:'Hedef şeklin hepsini çizdin ama fazladan çizgiler var.')+(extra>0&&hit>0?` Fazladan ${extra} çizgi var.`:'')+'<ul><li>Düzgün bir şekilde dönüş açısı = 360° ÷ kenar sayısı (kare 90°, altıgen 60°).</li><li>Kalemi kaldırmayı unuttuğun yer olabilir mi?</li></ul>');if(!ghostOn){ghostOn=true;updateInfo();rebuild3d();draw();}}
}
$('#btnRun').onclick=runProgram;
$('#btnStop').onclick=$('#btnStop2').onclick=()=>{stopFlag=true;stepNext();};
$('#btnRun2').onclick=runProgram;
$('#btnReset').onclick=()=>{stopFlag=true;stepNext();hideFail();sfx.click();setTimeout(()=>{if(mode==='arm'){armReset();}else if(mode==='lab'){LS.race=null;labResetRound();renderLabCard();}else if(mode==='arac'){resetVeh();updateChecklist();}else if(mode==='robo'){resetSim();SIM.serial=[];$('#serialOut').textContent='';TRK=null;updateChecklist();draw();}else mode==='maze'?resetRobot():resetTurtle();updateInfo();setStatus('info','Başa alındı. Hazır!');},running?120:0);};
$$('.speed-group button').forEach(b=>b.onclick=()=>{if(document.body.classList.contains('phone')&&b.classList.contains('on')){const nb=$(`.speed-group button[data-s="${(speed+1)%3}"]`);sfx.click();speed=+nb.dataset.s;$$('.speed-group button').forEach(x=>x.classList.toggle('on',x===nb));setStatus('info','Hız: '+['Yavaş','Normal','Hızlı'][speed]);return;}speed=+b.dataset.s;sfx.click();$$('.speed-group button').forEach(x=>x.classList.toggle('on',x===b));});

/* ================= Modals ================= */
const winModal=new bootstrap.Modal('#winModal'),aboutModal=new bootstrap.Modal('#aboutModal'),hintModal=new bootstrap.Modal('#hintModal'),
 profileModal=new bootstrap.Modal('#profileModal'),loginModal=new bootstrap.Modal('#loginModal'),certModal=new bootstrap.Modal('#certModal'),confirmModal=new bootstrap.Modal('#confirmModal'),
 settingsOC=new bootstrap.Offcanvas('#settings');
let winCertPending=false;
function showWin(a,title,text){
 $('#winStars').innerHTML=[0,1,2].map(i=>`<span class="${i<a.stars?'on':''}">★</span>`).join('');
 $('#winTitle').textContent=title;$('#winText').innerHTML=text;
 $('#winPts').innerHTML=a.custom?'<i class="bi bi-pencil-square"></i> Tasarım labirenti':a.gain?`<i class="bi bi-coin"></i> +${a.gain} puan`:'Bu bölümün puanını daha önce aldın';
 const list=mode==='arm'?ARMT:mode==='lab'?LABR:mode==='maze'?LEVELS:mode==='draw'?DRAWS:mode==='robo'?ROBO:ARAC;winCertPending=a.newCert;
 $('#winExtra').innerHTML=(a.daily?`<div class="win-daily"><i class="bi bi-fire"></i> Günün görevi tamam! <b>+${DAILY_BONUS} bonus</b> · ${a.daily.streak} gün üst üste</div>`:'')+((a.badges||[]).length?'<div class="win-badges">'+a.badges.map(b=>`<span class="wb" style="--bc:${b.c}"><i class="bi ${b.ic}"></i> ${escH(b.n)}</span>`).join('')+'</div>':'');
 $('#winNext').classList.toggle('d-none',a.custom||cur>=list.length-1||a.newCert||(mode==='arm'&&!!(ARMT[cur+1]||{}).free)||(mode==='robo'&&!(ROBO[cur+1]||{}).sol));$('#winCert').classList.toggle('d-none',!a.newCert);$('#winLab').classList.toggle('d-none',!(a.custom&&CUSTOM&&CUSTOM.test));
 setTimeout(()=>{winModal.show();confetti();},450);
}
$('#winNext').onclick=()=>{winModal.hide();openGame(mode,cur+1);};
$('#winHome').onclick=()=>{winModal.hide();goHome();};
$('#winLab').onclick=()=>{winModal.hide();goHome();setTimeout(()=>{openLab();$('#labSave').click();},350);};
$('#winCert').onclick=()=>{winModal.hide();const st=S();openCert({name:st.name,type:'basari',date:st.certDate,points:st.points,stars:totalStars(st)});};
let confirmCb=null;
function askConfirm(text,cb){$('#confirmText').textContent=text;confirmCb=cb;confirmModal.show();}
$('#confirmOk').onclick=()=>{confirmModal.hide();if(confirmCb)confirmCb();confirmCb=null;};
function confetti(){
 const c=$('#confetti'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
 const th=TH(),cols=[...th.a,'#f59e0b','#22c55e','#0ea5e9'];
 const ps=Array.from({length:140},()=>({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight*.4,vx:(Math.random()-.5)*16,vy:-Math.random()*16-4,r:Math.random()*6+4,c:cols[Math.random()*cols.length|0],a:Math.random()*6,va:(Math.random()-.5)*.3}));
 const t0=performance.now();
 (function f(t){x.clearRect(0,0,c.width,c.height);ps.forEach(p=>{p.vy+=.45;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore();});
  if(t-t0<2600)requestAnimationFrame(f);else x.clearRect(0,0,c.width,c.height);})(t0);
}

/* ================= Hints ================= */
function renderHints(confirmAns){
 const it=curItem(),k=progKey(),st=S(),got=st.hints[k]||0,c=costs(it.pts||50),free=teacher;
 const used=st.answers.length,left=MAX_ANSWERS-used,shown=st.answers.includes(k),hasSol=!!(it.sol||it.prog);
 const cost=v=>free?'ücretsiz':`−${v} puan`;
 let h=`<div class="d-flex align-items-center gap-2 mb-3"><span class="chip-info"><i class="bi bi-coin text-warning"></i> Puanın: <b>${st.points}</b></span>${hasSol?`<span class="chip-info"><i class="bi bi-key-fill"></i> Cevap hakkı: <b>${free?'sınırsız':left+' / '+MAX_ANSWERS}</b></span>`:''}<span class="chip-info">${mode==='maze'?DIFF[cur]:it.concept}</span></div>`;
 it.hints.forEach((txt,i)=>{const open=got>i,can=got===i;
  h+=`<div class="hint-card${open?' open':''}"><h6><i class="bi ${open?'bi-unlock-fill text-warning':'bi-lock-fill'}"></i> ${i+1}. ipucu</h6>`+
   (open?`<div>${escH(txt)}</div>`:can?`<button class="btn-hint" data-buy="${i+1}"><i class="bi bi-lightbulb"></i> İpucunu aç (${cost(i?c.h2:c.h1)})</button>`:`<div class="small text-body-secondary">Önce ${i}. ipucunu aç.</div>`)+`</div>`;});
 if(hasSol){
  h+=`<div class="hint-card answer${shown?' open':''}"><h6><i class="bi bi-key-fill"></i> Cevabı göster</h6>`;
  if(shown)h+=`<div class="small mb-2">Bu bölümde cevabı gördün. Bölümü bitirince en fazla 1 yıldız alırsın.</div><button class="btn-soft" data-ans="load"><i class="bi bi-box-arrow-in-down"></i> Cevabı yeniden yükle</button>`;
  else if(got<2)h+=`<div class="small text-body-secondary">2 ipucunu da açtıktan sonra cevabı görebilirsin.</div>`;
  else if(!free&&left<=0)h+=`<div class="small text-danger fw-bold">Cevap görme hakkını kullandın (en fazla ${MAX_ANSWERS} bölümde gösterilir).</div>`;
  else if(confirmAns)h+=`<div class="small mb-2 fw-bold">Emin misin? ${free?'':`${c.ans} puan düşülecek, kalan cevap hakkın ${left-1} olacak ve`} bu bölümden en fazla 1 yıldız alacaksın.</div><div class="d-flex gap-2"><button class="btn-soft" data-ans="no">Vazgeç</button><button class="btn-run" data-ans="yes">Evet, göster</button></div>`;
  else h+=`<div class="small mb-2">Cevap blokları programına yüklenir.</div><button class="btn-run" data-ans="ask"><i class="bi bi-eye"></i> Cevabı göster (${cost(c.ans)})</button>`;
  h+=`</div>`;
 }
 $('#hintBody').innerHTML=h;
}
function pay(v){const st=S();if(teacher)return true;if(st.points<v){sfx.err();setStatus('err',`Yeterli puanın yok. Bu ipucu için ${v} puan gerekli, sende ${st.points} puan var.`);hintModal.hide();return false;}st.points-=v;return true;}
$('#hintBody').addEventListener('click',e=>{
 const it=curItem(),k=progKey(),st=S(),c=costs(it.pts||50);
 const b=e.target.closest('[data-buy]');
 if(b){const i=+b.dataset.buy;if(!pay(i===1?c.h1:c.h2))return;st.hints[k]=i;save();sfx.hint();refreshWho();updateInfo();setStatus('hint',escH(it.hints[i-1]));renderHints();return;}
 const a=e.target.closest('[data-ans]');if(!a)return;const act=a.dataset.ans;
 if(act==='ask'){renderHints(true);return;}if(act==='no'){renderHints();return;}
 if(act==='yes'){if(!teacher&&st.answers.length>=MAX_ANSWERS)return;if(!pay(c.ans))return;st.answers.push(k);save();refreshWho();}
 if(mode==='robo'){loadCircuit(it.sol.parts);circuitChanged();loadProgram(it.sol.prog);setTab('kod');}else if(mode==='arac'){if(it.world.draw&&lineLen()<300){DRAWL=sampleLine();saveLine();resetVeh();}loadMontaj({kit:it.veh,parts:NEED[it.id]});montajChanged();loadProgram(it.sol);setTab('kod');}else loadProgram(it.sol||it.prog);changed();sfx.hint();hintModal.hide();
 setStatus('hint','Cevap programına yüklendi. Blokları incele, sonra <b>Çalıştır</b>’a bas!');
});
$('#btnHint').onclick=()=>{if(running)return;sfx.click();renderHints();hintModal.show();};

/* ================= About ================= */
function renderAbout(){
 const st=S(),left=st?MAX_ANSWERS-st.answers.length:MAX_ANSWERS;
 $('#aboutBody').innerHTML=`
 <p class="lead fw-bold">BlokKod Atölyesi’nde bloklarla program yazarak robotu labirentte yönetir, kaplumbağayla geometrik şekiller çizersin. Her bölüm bir kodlama kavramını öğretir: sıralama, döngü, iç içe döngü, koşul ve algoritma.</p>
 <h5 class="mt-4">Nasıl oynanır?</h5>
 <div class="help-step"><div class="n">1</div><div><b>Blok ekle.</b> Paletteki bloğa dokun, programına eklensin. Bilgisayarda sürükleyip bırakabilir; tablet ve telefonda bloğa basılı tutup sürükleyebilirsin.</div></div>
 <div class="help-step"><div class="n">2</div><div><b>Ekleme yerini seç.</b> Tekrarla ya da Eğer bloğunun başlığına dokunursan yeni bloklar onun içine eklenir. Kesikli çizgi ekleme yerini gösterir. <b>Üst seviye</b> ile dışarı çıkarsın.</div></div>
 <div class="help-step"><div class="n">3</div><div><b>Ayarla ve çalıştır.</b> − / + ile sayıları, listelerle açı ve koşulları değiştir. <b>Çalıştır</b>’a bas; çalışan blok sarı parlar, hata olursa kırmızı olur.</div></div>
 <div class="help-step"><div class="n">4</div><div><b>2B / 3B.</b> Sahnenin köşesindeki düğmeyle 3 boyutlu görünüme geçebilirsin. 3B sahnede parmağını ya da fareni sağa sola kaydırarak kamerayı döndür.</div></div>
 <h5 class="mt-4">Robotik Atölyesi</h5>
 <div class="rule">Arduino benzeri <b>BlokKart</b>’a LED, fan, buzzer, anahtar, buton, ışık, sıcaklık ve mesafe sensörü bağlarsın. Panelde <b>Devre</b> sekmesinden parça ekler, pinini seçersin ya da parçanın ucundaki noktayı karttaki pine sürükleyerek kablo bağlarsın. <b>Kod</b> sekmesinde Arduino blokları vardır; “Kodu gör” ile gerçek Arduino (C++) kodunu görürsün. Program çalışırken anahtarları ve sensörleri alttaki <b>Ortam</b> kutusundan değiştirirsin. Görevdeki maddeler yeşil olunca bölüm biter.</div>
 <h5 class="mt-4">Araç Kitleri</h5>
 <div class="rule">Kitler aşama aşama zorlaşır: <b>Basit Kit</b> arabaya takılır (tekerlek motorları, mesafe ve çizgi sensörleri; engelden kaçan ve çizgi izleyen araba). <b>Orta Kit</b> model uçağa takılır (motor gücü, yükseklik ve yön dümeni, irtifa sensörü). <b>Uzman Kit</b> drone’a takılır (kalk, in, yüksel, engel sensörü). <b>Uzman+ Kit</b> SİHA / İHA’ya takılır (GPS ile noktaya git, kamera, batarya). Sensör değerlerini sahnenin altındaki <b>Sensörler</b> kutusundan canlı izlersin; “Kodu gör” araba ve uçakta Arduino, drone ve SİHA’da Python kodu gösterir.</div>
 <h5 class="mt-4">Puan ve yıldız</h5>
 <div class="rule">Her bölümün bir puan değeri vardır; bölümler zorlaştıkça puan artar. Hedef blok sayısı kadar ya da daha az blokla çözersen <b>3 yıldız ve puanın tamamını</b>, biraz fazlasıyla 2 yıldız ve %75’ini, daha fazlasıyla 1 yıldız ve yarısını alırsın. Aynı bölümü daha iyi çözersen yalnızca aradaki fark eklenir. Başlangıçta ${START_POINTS} puanın vardır.</div>
 <h5 class="mt-4">İpuçları ve cevap</h5>
 <div class="rule"><ul class="mb-0 ps-3">
  <li>Her bölümde <b>2 ipucu</b> vardır. İpuçları puanından düşülerek açılır; zor bölümlerde ipucu daha pahalıdır.</li>
  <li>2 ipucunu da açtıktan sonra <b>“Cevabı göster”</b> seçeneği açılır. Cevap daha fazla puana mal olur ve o bölümden en fazla 1 yıldız alırsın.</li>
  <li><b>Cevap en fazla ${MAX_ANSWERS} bölümde gösterilir</b>, her bölümde değil. Haklarını dikkatli kullan!</li>
  <li>Puanın yetmezse ipucu açılamaz. Kolay bölümleri bitirerek puan toplayabilirsin.</li>
 </ul></div>
 ${st?`<div class="rule fw-bold"><i class="bi bi-person-fill"></i> ${escH(st.name)} · Puan: ${st.points} · Kalan cevap hakkı: ${teacher?'sınırsız':left+' / '+MAX_ANSWERS}</div>`:''}
 <h5 class="mt-4">Sertifika</h5>
 <div class="rule">robot, çizim, robotik ve araç kiti görevlerinin hepsini (toplam ${DONE_KEYS.length} bölüm) bitirince adının yazılı olduğu <b>Başarı Sertifikası</b> kendiliğinden hazırlanır. Öğretmenin de öğretmen panelinden istediği öğrenciye sertifika verebilir.</div>
 <h5 class="mt-4">Ayarlar</h5>
 <div class="rule mb-0">Sağ üstteki <i class="bi bi-sliders"></i> düğmesinden 10 farklı tema, yazı boyutu (A− / A+), ekran ölçeği, ses düzeyi, ses kapatma ve arka plan müziği ayarlanır. Uygulama tablet ve telefonda dikey ve yatay ekranda çalışır.</div>`;
}
const openAbout=()=>{renderAbout();aboutModal.show();sfx.click();};
$('#btnAbout').onclick=openAbout;$('#btnHeroChar').onclick=openChars;$('#sChar').onclick=()=>{settingsOC.hide();openChars();};$('#sAbout').onclick=()=>{settingsOC.hide();openAbout();};

/* ================= Certificate ================= */
const CERT_TYPES={basari:{t:'BAŞARI SERTİFİKASI',b:'BlokKod Atölyesi blok tabanlı kodlama etkinliğindeki tüm robot görevlerini ve kaplumbağa çizimlerini başarıyla tamamlayarak sıralama, döngü, koşul ve algoritma becerilerini kazanmıştır.'},
 ustun:{t:'ÜSTÜN BAŞARI SERTİFİKASI',b:'BlokKod Atölyesi kodlama etkinliklerinde gösterdiği üstün başarı, azim ve problem çözme becerisi nedeniyle bu sertifikayı almaya hak kazanmıştır.'},
 katilim:{t:'KATILIM BELGESİ',b:'BlokKod Atölyesi blok tabanlı kodlama etkinliklerine katılarak kodlamanın temel kavramlarıyla tanışmıştır. Emeği ve ilgisi için teşekkür ederiz.'}};
function wrap(x,text,maxW){const w=text.split(' '),lines=[];let line='';w.forEach(q=>{const t=line?line+' '+q:q;if(x.measureText(t).width>maxW&&line){lines.push(line);line=q;}else line=t;});if(line)lines.push(line);return lines;}
async function makeCert(o){
 try{await document.fonts.ready;}catch(e){}
 const W=1754,H=1240,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),th=TH(),F="'Nunito Variable',Nunito,'Segoe UI',sans-serif",ct=CERT_TYPES[o.type]||CERT_TYPES.basari;
 const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,th.a[0]);g.addColorStop(.5,th.a[1]);g.addColorStop(1,th.a[2]);
 x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='#fffdf7';rr(x,40,40,W-80,H-80,34);x.fill();
 x.strokeStyle='#d4a017';x.lineWidth=5;rr(x,72,72,W-144,H-144,24);x.stroke();x.lineWidth=1.5;rr(x,86,86,W-172,H-172,18);x.stroke();
 const blocks=[[ '#3b82f6',220],['#8b5cf6',160],['#f59e0b',250],['#0d9488',130]];
 blocks.forEach(([col,w],i)=>{x.fillStyle=col;x.globalAlpha=.9;rr(x,120,120+i*44,w,32,10);x.fill();rr(x,W-120-w,120+i*44,w,32,10);x.fill();});x.globalAlpha=1;
 x.textAlign='center';x.textBaseline='alphabetic';
 x.fillStyle=g;rr(x,W/2-48,118,96,96,26);x.fill();x.fillStyle='#fff';x.font=`900 50px ${F}`;x.fillText('{ }',W/2,184);
 x.fillStyle='#475569';x.font=`800 32px ${F}`;x.fillText('BlokKod Atölyesi'+(P.school?' · '+P.school:''),W/2,262);
 x.fillStyle='#1e293b';x.font=`900 ${ct.t.length>20?76:88}px ${F}`;x.fillText(ct.t,W/2,368);
 x.fillStyle='#64748b';x.font=`700 34px ${F}`;x.fillText('Bu belge',W/2,440);
 let fs=120;x.font=`900 ${fs}px ${F}`;while(x.measureText(o.name).width>1250&&fs>50){fs-=6;x.font=`900 ${fs}px ${F}`;}
 const ng=x.createLinearGradient(W/2-500,0,W/2+500,0);ng.addColorStop(0,th.a[0]);ng.addColorStop(1,th.a[2]);x.fillStyle=ng;x.fillText(o.name,W/2,575);
 x.strokeStyle='#d4a017';x.lineWidth=3;x.beginPath();x.moveTo(W/2-460,610);x.lineTo(W/2+460,610);x.stroke();
 x.fillStyle='#334155';x.font=`600 34px ${F}`;wrap(x,'adlı öğrenciye, '+ct.b,1220).forEach((ln,i)=>x.fillText(ln,W/2,680+i*50));
 if(o.points!=null){x.fillStyle='#b45309';x.font=`800 30px ${F}`;x.fillText(`Toplam puan: ${o.points}   •   Yıldız: ${o.stars} / ${MAX_STARS}`,W/2,860);}
 const cx=W/2,cy=1000;x.fillStyle='#b91c1c';[[-1],[1]].forEach(([s])=>{x.beginPath();x.moveTo(cx+s*30,cy+40);x.lineTo(cx+s*70,cy+150);x.lineTo(cx+s*42,cy+128);x.lineTo(cx+s*22,cy+160);x.lineTo(cx+s*2,cy+50);x.fill();});
 const sg=x.createRadialGradient(cx-20,cy-20,10,cx,cy,95);sg.addColorStop(0,'#fde68a');sg.addColorStop(1,'#d97706');x.fillStyle=sg;x.beginPath();x.arc(cx,cy,92,0,7);x.fill();
 x.strokeStyle='#fff7ed';x.lineWidth=4;x.beginPath();x.arc(cx,cy,74,0,7);x.stroke();starPath(x,cx,cy-14,34,15);x.fillStyle='#fff';x.fill();
 x.fillStyle='#7c2d12';x.font=`900 22px ${F}`;x.fillText('KOD USTASI',cx,cy+48);
 x.fillStyle='#1e293b';x.font=`800 32px ${F}`;x.fillText(o.date||today(),380,1040);x.fillText(P.teacherName||' ',W-380,1040);
 x.strokeStyle='#94a3b8';x.lineWidth=2;[[380],[W-380]].forEach(([px])=>{x.beginPath();x.moveTo(px-190,1060);x.lineTo(px+190,1060);x.stroke();});
 x.fillStyle='#64748b';x.font=`700 26px ${F}`;x.fillText('Tarih',380,1098);x.fillText('Öğretmen',W-380,1098);
 return c.toDataURL('image/png');
}
let certData=null,certName='';
async function openCert(o){certData=await makeCert(o);certName=o.name;$('#certImg').src=certData;sfx.cert();certModal.show();setTimeout(confetti,300);}
let DL=null;try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('downloads').then(d=>{DL=d;}).catch(()=>{});}catch(e){}
$('#certDl').onclick=async()=>{
 const fn=`Sertifika ${certName.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'BlokKod'}.png`;
 if(DL){try{const bin=atob(certData.split(',')[1]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);const blob=new Blob([u8],{type:'image/png'});await DL.save({filename:fn,data:blob});$('#certNote').textContent='Sertifika kaydedildi.';}catch(e){$('#certNote').textContent=e&&e.code==='declined'?'Kaydetme iptal edildi.':'Kaydedilemedi. Görsele basılı tutup ya da sağ tıklayıp “Resmi kaydet”i seçebilirsin.';}return;}
 try{const a=document.createElement('a');a.href=certData;a.download=fn;document.body.appendChild(a);a.click();a.remove();}catch(e){}$('#certNote').classList.add('fw-bold');};
$('#certPrint').onclick=()=>{try{window.print();}catch(e){}};
const totalStars=st=>DONE_KEYS.reduce((s,k)=>s+(st.stars[k]||0),0);
$('#btnMyCert').onclick=()=>{const st=S();if(st&&st.certDate)openCert({name:st.name,type:'basari',date:st.certDate,points:st.points,stars:totalStars(st)});};

/* ================= Profiles & teacher login ================= */
function renderProfiles(){
 const ids=Object.keys(P.students);
 $('#profList').innerHTML=ids.length?'<div class="small fw-bold text-body-secondary mb-2">Kayıtlı öğrenciler</div>'+ids.sort((a,b)=>P.students[a].name.localeCompare(P.students[b].name,'tr')).map(id=>{const s=P.students[id];return `<button class="stu-pick" data-id="${id}"><span class="avatar">${escH((s.name.trim()[0]||'?').toLocaleUpperCase('tr'))}</span><span class="flex-grow-1">${escH(s.name)}<span class="d-block small text-body-secondary">${s.points} puan · ${DONE_KEYS.filter(k=>s.stars[k]).length}/${DONE_KEYS.length} bölüm</span></span><i class="bi bi-chevron-right"></i></button>`;}).join(''):'';
 $('#profClose').classList.toggle('d-none',!S());
}
function openProfiles(){renderProfiles();$('#profName').value='';profileModal.show();}
function selectStudent(id){teacher=false;P.current=id;save();profileModal.hide();refreshWho();checkBadges(true);goHome();sfx.click();
 if(pendingLab){const d=pendingLab;pendingLab=null;history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>playLab(d,false),400);return;}if(!P.seenAbout){P.seenAbout=true;save();setTimeout(openAbout,450);}}
function addStudent(name){
 name=name.trim().replace(/\s+/g,' ').slice(0,40);if(!name)return null;
 const ex=Object.keys(P.students).find(id=>P.students[id].name.toLocaleLowerCase('tr')===name.toLocaleLowerCase('tr'));if(ex)return ex;
 const id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);P.students[id]=newProfile(name);
 try{const old=JSON.parse(localStorage.getItem('blokkod_atolyesi_v1'));if(old&&!P.migrated){P.migrated=true;Object.entries(old.stars||{}).forEach(([i,v])=>P.students[id].stars['m'+i]=v);Object.keys(old.draw||{}).forEach(d=>P.students[id].stars['d'+d]=3);Object.assign(P.students[id].progs,old.progs||{});}}catch(e){}
 save();return id;
}
$('#profForm').onsubmit=e=>{e.preventDefault();const id=addStudent($('#profName').value);if(id)selectStudent(id);};
$('#profList').addEventListener('click',e=>{const b=e.target.closest('.stu-pick');if(b)selectStudent(b.dataset.id);});
$('#btnWho').onclick=()=>{if(teacher){showTeacher();return;}openProfiles();};
$('#sSwitch').onclick=()=>{settingsOC.hide();if(teacher)teacherLogout();openProfiles();};
const openLogin=()=>{$('#loginPw').value='';$('#loginErr').classList.add('d-none');loginModal.show();setTimeout(()=>$('#loginPw').focus(),400);};
$('#btnTeacherLink').onclick=openLogin;$('#profTeacher').onclick=()=>{profileModal.hide();setTimeout(openLogin,300);};
$('#sTeacher').onclick=()=>{settingsOC.hide();teacher?showTeacher():openLogin();};
$('#loginForm').onsubmit=e=>{e.preventDefault();
 if($('#loginPw').value===TEACHER_PW){teacher=true;loginModal.hide();sfx.win();refreshWho();showTeacher();}
 else{sfx.err();$('#loginErr').classList.remove('d-none');const f=$('#loginForm');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');}};
function teacherLogout(){teacher=false;refreshWho();}
$('#tLogout').onclick=()=>{teacherLogout();if(S())goHome();else{goHome();openProfiles();}};
$('#tPlay').onclick=()=>goHome();

/* ================= Teacher panel ================= */
function showTeacher(){show('teacher');$('#tSchool').value=P.school||'';$('#tName').value=P.teacherName||'';renderTeacher();}
function renderTeacher(){
 const ids=Object.keys(P.students).sort((a,b)=>P.students[a].name.localeCompare(P.students[b].name,'tr'));
 $('#tCount').textContent=ids.length;
 $('#stuList').innerHTML=ids.map(id=>`<option value="${escH(P.students[id].name)}">`).join('');
 $('#tStudents').innerHTML=ids.length?ids.map(id=>{const s=P.students[id],done=DONE_KEYS.filter(k=>s.stars[k]).length;
  return `<div class="col-md-6"><div class="glass stu-card h-100" data-id="${id}">
   <div class="d-flex align-items-center gap-2 mb-2"><span class="avatar">${escH((s.name.trim()[0]||'?').toLocaleUpperCase('tr'))}</span><div class="flex-grow-1" style="min-width:0"><div class="fw-bold text-truncate">${escH(s.name)}</div><div class="small text-body-secondary">${s.points} puan · ${totalStars(s)}★ · ${done}/${DONE_KEYS.length} bölüm · cevap ${s.answers.length}/${MAX_ANSWERS}</div></div>${s.certDate?'<i class="bi bi-award-fill text-warning fs-4" title="Sertifika aldı"></i>':''}</div>
   <div class="progress mb-2" style="height:8px"><div class="progress-bar" style="width:${done/DONE_KEYS.length*100}%;background:var(--a1)"></div></div>
   <div class="d-flex gap-1 mb-2"><input type="number" class="form-control form-control-sm" data-ptin value="10" aria-label="Puan miktarı" style="max-width:90px"><button class="btn btn-sm btn-success fw-bold" data-act="plus"><i class="bi bi-plus-lg"></i> Puan ver</button><button class="btn btn-sm btn-outline-danger fw-bold" data-act="minus"><i class="bi bi-dash-lg"></i></button></div>
   <div class="d-flex gap-1 flex-wrap"><button class="btn btn-sm btn-warning fw-bold" data-act="cert"><i class="bi bi-award"></i> Sertifika</button><button class="btn btn-sm btn-outline-secondary fw-bold" data-act="ans"><i class="bi bi-key"></i> Cevap hakkını yenile</button><button class="btn btn-sm btn-outline-secondary fw-bold" data-act="reset"><i class="bi bi-arrow-counterclockwise"></i> Sıfırla</button><button class="btn btn-sm btn-outline-danger fw-bold" data-act="del"><i class="bi bi-trash3"></i></button></div>
  </div></div>`;}).join(''):'<div class="text-body-secondary p-3">Henüz öğrenci yok. Öğrenciler uygulamayı açınca adlarını yazar ya da buradan ekleyebilirsin.</div>';
 $('#tCertLog').innerHTML=P.certs.length?P.certs.slice(0,30).map((c,i)=>`<div class="d-flex align-items-center gap-2 py-1 border-bottom"><i class="bi bi-award text-warning"></i><span class="flex-grow-1">${escH(c.name)} <span class="text-body-secondary">· ${escH(CERT_TYPES[c.type]?CERT_TYPES[c.type].t.toLocaleLowerCase('tr'):'')} · ${escH(c.date)}</span></span><button class="btn btn-sm btn-link p-0" data-cert="${i}">Aç</button></div>`).join(''):'<div class="text-body-secondary">Henüz sertifika verilmedi.</div>';
}
$('#tSchool').oninput=e=>{P.school=e.target.value;save();};$('#tName').oninput=e=>{P.teacherName=e.target.value;save();};
$('#tAddForm').onsubmit=e=>{e.preventDefault();if(addStudent($('#tAddName').value)){$('#tAddName').value='';sfx.add();renderTeacher();}};
$('#tCertForm').onsubmit=e=>{e.preventDefault();const name=$('#tCertName').value.trim().replace(/\s+/g,' ');if(!name)return;const type=$('#tCertType').value;
 const id=Object.keys(P.students).find(k=>P.students[k].name.toLocaleLowerCase('tr')===name.toLocaleLowerCase('tr')),s=id&&P.students[id];
 const rec={name,type,date:today()};P.certs.unshift(rec);save();renderTeacher();openCert({...rec,points:s?s.points:null,stars:s?totalStars(s):0});};
$('#tCertLog').addEventListener('click',e=>{const b=e.target.closest('[data-cert]');if(!b)return;const c=P.certs[+b.dataset.cert],id=Object.keys(P.students).find(k=>P.students[k].name===c.name),s=id&&P.students[id];openCert({...c,points:s?s.points:null,stars:s?totalStars(s):0});});
$('#tStudents').addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;const card=b.closest('[data-id]'),id=card.dataset.id,s=P.students[id],act=b.dataset.act;
 if(act==='plus'||act==='minus'){const v=Math.abs(Math.round(+card.querySelector('[data-ptin]').value||0));s.points=Math.max(0,s.points+(act==='plus'?v:-v));save();act==='plus'?sfx.star():sfx.del();renderTeacher();}
 else if(act==='cert'){const rec={name:s.name,type:'basari',date:today()};P.certs.unshift(rec);save();renderTeacher();openCert({...rec,points:s.points,stars:totalStars(s)});}
 else if(act==='ans'){s.answers=[];save();sfx.hint();renderTeacher();}
 else if(act==='reset')askConfirm(`${s.name} adlı öğrencinin tüm ilerlemesi sıfırlansın mı?`,()=>{P.students[id]={...newProfile(s.name),created:s.created};save();renderTeacher();});
 else if(act==='del')askConfirm(`${s.name} silinsin mi?`,()=>{delete P.students[id];if(P.current===id)P.current=null;save();renderTeacher();});
});

/* ================= Screens ================= */
function show(name){screen=name;document.body.classList.toggle('in-game',name==='game');['home','game','teacher'].forEach(n=>$('#screen-'+n).classList.toggle('d-none',n!==name));$('#btnBack').classList.toggle('d-none',name==='home');window.scrollTo({top:0});}
function unlocked(kind,i){const st=S();if(teacher)return true;if(i===0||!st)return i===0;
 if(kind==='m')return (st.stars['m'+(i-1)]||0)>0;if(kind==='k'){if(ARMT[i].free)return ARMT.filter(a=>!a.free).some(a=>(st.stars['k'+a.id]||0)>0);return (st.stars['k'+ARMT[i].id]||0)>0||(st.stars['k'+ARMT[i-1].id]||0)>0;}if(kind==='l')return (st.stars['l'+LABR[i].id]||0)>0||(st.stars['l'+LABR[i-1].id]||0)>0;if(kind==='a')return (st.stars['a'+ARAC[i].id]||0)>0||(st.stars['a'+ARAC[i-1].id]||0)>0;if(kind==='r'){if(!ROBO[i].sol)return true;return (st.stars['r'+ROBO[i-1].id]||0)>0;}if(!DRAWS[i].prog)return true;return (st.stars['d'+DRAWS[i-1].id]||0)>0;}
function svgPreview(prog){
 const s=simulate(prog);if(!s.length)return'';let a=1e9,b=1e9,c=-1e9,d=-1e9;s.forEach(q=>{a=Math.min(a,q.x0,q.x1);b=Math.min(b,q.y0,q.y1);c=Math.max(c,q.x0,q.x1);d=Math.max(d,q.y0,q.y1);});
 const p=14;return `<svg viewBox="${a-p} ${b-p} ${c-a+2*p} ${d-b+2*p}"><path d="${s.map(q=>`M${q.x0.toFixed(1)} ${q.y0.toFixed(1)}L${q.x1.toFixed(1)} ${q.y1.toFixed(1)}`).join('')}" stroke="var(--a3)" stroke-width="${Math.max(c-a,d-b)/40}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
const starsHTML=n=>[0,1,2].map(j=>`<span class="${j<n?'on':''}">★</span>`).join('');
function renderHome(){
 const st=S()||newProfile('');
 $('#hello').textContent=teacher?'Öğretmen modu: tüm bölümler açık':S()?`Merhaba, ${st.name}!`:'Merhaba!';
 $('#levelGrid').innerHTML=LEVELS.map((lv,i)=>{const s=st.stars['m'+i]||0,lk=!unlocked('m',i);
  return `<div class="col-6 col-md-4 col-xl-3"><div class="glass level-card${lk?' locked':''}" data-i="${i}"><div class="d-flex justify-content-between align-items-start"><div class="lvl-num">${lk?'<i class="bi bi-lock-fill"></i>':i+1}</div><div class="stars">${starsHTML(s)}</div></div>
   <div class="fw-bold mt-2 mb-1">${lv.title}</div><div class="d-flex flex-wrap gap-1 align-items-center"><span class="concept ${CC[lv.concept]}">${lv.concept}</span><span class="lvl-meta">${DIFF[i]} · ${lv.pts}p</span></div></div></div>`;}).join('');
 $('#drawGrid').innerHTML=DRAWS.map((d,i)=>{const lk=!unlocked('d',i),done=(st.stars['d'+d.id]||0)>0;
  return `<div class="col-6 col-md-4 col-xl-3"><div class="glass level-card${lk?' locked':''}" data-d="${i}">${done?'<div class="done-badge"><i class="bi bi-check-lg"></i></div>':''}
  <div class="draw-prev">${lk?'<i class="bi bi-lock-fill" style="font-size:2rem;opacity:.5"></i>':d.prog?svgPreview(d.prog):'<i class="bi bi-palette2" style="font-size:2.4rem;color:var(--a3)"></i>'}</div>
  <div class="d-flex justify-content-between"><div class="fw-bold mb-1">${d.title}</div>${d.prog?`<div class="stars small">${starsHTML(st.stars['d'+d.id]||0)}</div>`:''}</div><div class="d-flex flex-wrap gap-1 align-items-center"><span class="concept ${CC[d.concept]}">${d.concept}</span>${d.pts?`<span class="lvl-meta">${d.pts}p</span>`:''}</div></div></div>`;}).join('');
 $('#roboGrid').innerHTML=ROBO.map((r,i)=>{const lk=!unlocked('r',i),done=(st.stars['r'+r.id]||0)>0,ic=(r.parts||['led','fan','switch','light']).map(t=>`<i class="bi ${PARTS[t].icon}" style="color:${t==='led'?'#ef4444':PARTS[t].wire}"></i>`).join('');
  return `<div class="col-6 col-md-4 col-xl-3"><div class="glass level-card${lk?' locked':''}" data-r="${i}">${done?'<div class="done-badge"><i class="bi bi-check-lg"></i></div>':''}
  <div class="draw-prev robo-prev">${lk?'<i class="bi bi-lock-fill" style="font-size:2rem;opacity:.5"></i>':`<div class="rp-board"><span>${r.sol?i+1:'∞'}</span></div><div class="rp-parts">${ic}</div>`}</div>
  <div class="d-flex justify-content-between"><div class="fw-bold mb-1">${r.title}</div>${r.sol?`<div class="stars small">${starsHTML(st.stars['r'+r.id]||0)}</div>`:''}</div><div class="d-flex flex-wrap gap-1 align-items-center"><span class="concept ${CC[r.concept]}">${r.concept}</span>${r.pts?`<span class="lvl-meta">${r.pts}p</span>`:''}</div></div></div>`;}).join('');
 $('#dersGrid').innerHTML=DERS.map((D,j)=>{const seen=st.ders&&st.ders[D.id];return `<div class="col-12 col-md-4"><div class="glass level-card ders-card" data-ders="${j}" style="--kc:${D.color}">${seen?'<div class="done-badge"><i class="bi bi-check-lg"></i></div>':''}<div class="d-flex align-items-center gap-3"><div class="ders-ic"><i class="bi ${D.icon}"></i></div><div><span class="kit-b">Ders ${j+1} · ${D.level}</span><div class="fw-bold mt-1">${escH(D.title)}</div><div class="small text-body-secondary">${seen?'İzlendi · tekrar izle':'Animasyonlu anlatım'}</div></div><i class="bi bi-play-circle-fill ms-auto fs-3" style="color:var(--kc)"></i></div></div></div>`;}).join('');
 renderAlgoGrid(st);renderLesRow(st);renderArmGrid(st);
 $('#aracGrid').innerHTML=ARAC.map((a,i)=>{const lk=!unlocked('a',i),done=(st.stars['a'+a.id]||0)>0,K=KITS[a.veh];
  return `<div class="col-6 col-md-4 col-xl-3"><div class="glass level-card${lk?' locked':''}" data-a="${i}">${done?'<div class="done-badge"><i class="bi bi-check-lg"></i></div>':''}
  <div class="draw-prev veh-prev" style="--kc:${K[3]}">${lk?'<i class="bi bi-lock-fill" style="font-size:2rem;opacity:.5;color:inherit"></i>':`<i class="bi ${K[2]}"></i><span class="kit-b">${K[0]}</span>`}</div>
  <div class="d-flex justify-content-between"><div class="fw-bold mb-1">${a.title}</div><div class="stars small">${starsHTML(st.stars['a'+a.id]||0)}</div></div><div class="d-flex flex-wrap gap-1 align-items-center"><span class="concept ${CC[a.concept]}">${a.concept}</span><span class="lvl-meta">${K[1]} · ${a.pts}p</span></div></div></div>`;}).join('');
 const done=DONE_KEYS.filter(k=>st.stars[k]).length;
 $('#hPts').textContent=st.points;$('#hStars').textContent=totalStars(st)+' / '+MAX_STARS;$('#hDone').textContent=done+' / '+DONE_KEYS.length;$('#totalBar').style.width=(done/DONE_KEYS.length*100)+'%';
 $('#btnMyCert').classList.toggle('d-none',!(S()&&st.certDate&&!teacher));
 renderDaily();renderLabList();renderBadges();
}
function lockedShake(c){c.classList.add('shake');sfx.err();setTimeout(()=>c.classList.remove('shake'),450);}
$('#levelGrid').addEventListener('click',e=>{const c=e.target.closest('.level-card');if(!c)return;const i=+c.dataset.i;if(!unlocked('m',i))return lockedShake(c);sfx.click();openGame('maze',i);});
$('#dersGrid').addEventListener('click',e=>{const c=e.target.closest('[data-ders]');if(!c)return;sfx.click();if(!S()){openProfiles();return;}openDers(+c.dataset.ders);});
function renderAlgoGrid(st){let last=0;
 $('#algoGrid').innerHTML=LABR.map((L,i)=>{const lk=!unlocked('l',i),done=(st.stars['l'+L.id]||0)>0,A=ALGO[L.algo],hd=L.step!==last?(last=L.step,`<div class="col-12"><div class="algo-step"><span>${L.step<6?L.step:'★'}</span>${STEPS_L[L.step]}</div></div>`):'';
  return hd+`<div class="col-6 col-md-4 col-xl-3"><div class="glass level-card${lk?' locked':''}" data-l="${i}">${done?'<div class="done-badge"><i class="bi bi-check-lg"></i></div>':''}
  <div class="draw-prev algo-prev" style="--kc:${A.c}">${lk?'<i class="bi bi-lock-fill" style="font-size:2rem;opacity:.5;color:inherit"></i>':`<i class="bi ${A.ic}"></i><span class="kit-b">${A.n}</span>`}</div>
  <div class="d-flex justify-content-between"><div class="fw-bold mb-1">${L.title}</div><div class="stars small">${starsHTML(st.stars['l'+L.id]||0)}</div></div><div class="d-flex flex-wrap gap-1 align-items-center"><span class="concept cc-alg">${L.race?'İzle ve tahmin et':L.choose?'Sen karar ver':L.rounds>1?L.rounds+' labirent':'Keşif'}</span><span class="lvl-meta">${L.pts}p</span></div></div></div>`;}).join('');}
$('#algoGrid').addEventListener('click',e=>{const c=e.target.closest('.level-card');if(!c)return;const i=+c.dataset.l;if(!unlocked('l',i))return lockedShake(c);sfx.click();openGame('lab',i);});
$('#aracGrid').addEventListener('click',e=>{const c=e.target.closest('.level-card');if(!c)return;const i=+c.dataset.a;if(!unlocked('a',i))return lockedShake(c);sfx.click();openGame('arac',i);});
$('#roboGrid').addEventListener('click',e=>{const c=e.target.closest('.level-card');if(!c)return;const i=+c.dataset.r;if(!unlocked('r',i))return lockedShake(c);sfx.click();openGame('robo',i);});
$('#drawGrid').addEventListener('click',e=>{const c=e.target.closest('.level-card');if(!c)return;const i=+c.dataset.d;if(!unlocked('d',i))return lockedShake(c);sfx.click();openGame('draw',i);});

function openGame(md,i,opts){
 if(!(opts&&opts.ders)){DEMO=null;arena.classList.remove('ders');}
 if(!S()){openProfiles();return;}
 stopFlag=true;setRunning(false);mode=md;cur=i;show('game');VIEW={x:0,y:0,z:1};if(three)three.pan={x:0,z:0};
 $('#cpTabs [data-tab="devre"]').innerHTML=md==='arac'?'<i class="bi bi-wrench-adjustable"></i> Montaj':'<i class="bi bi-cpu"></i> Devre';$('.cp-title').innerHTML=md==='arac'?'<i class="bi bi-tools"></i> Atölye':'<i class="bi bi-code-square"></i> Kod';
 arena.classList.toggle('lab',md==='lab');arena.classList.toggle('arm',md==='arm');armPadClose();arena.classList.toggle('race',md==='lab'&&!!LABR[i].race);applyPanel();LDEMO=false;LS.race=null;LS.pred=null;LS.choice=null;LS.firstGood=null;if(LES){LES.tok++;LES=null;arena.classList.remove('lesson');$('#lesCard').classList.add('d-none');}
 arena.classList.toggle('robo',md==='robo');arena.classList.toggle('arac',md==='arac');arena.classList.toggle('arac-cont',md==='arac'&&/car|plane/.test(ARAC[i].veh));arena.classList.toggle('cizdraw',md==='arac'&&!!ARAC[i].world.draw);$('#ckBadge').classList.add('d-none');$('#serialBox').classList.add('d-none','auto');
 $('#codeView').classList.add('d-none');
 if(md==='robo'){loadCircuit((S().circuits||{})[progKey()]||[]);resetSim();SIM.serial=[];TRK=null;}
 loadProgram(S().progs[progKey()]);
 $('#btnHint').classList.toggle('d-none',md==='maze'&&i<0);hideFail();stepUsedKey=null;
 if(md==='lab'){const L=LABR[i],A=ALGO[L.algo];$('#gNum').innerHTML=`<i class="bi ${A.ic}"></i>`;$('#gNum').style.background=`linear-gradient(135deg,${A.c},#0f172a)`;$('#gTitle').textContent=L.title;$('#gDesc').textContent=L.desc;renderPalette(L.blocks);ghost=[];newLabMaze();
  const st=S();st.seenAlgo=st.seenAlgo||{};if(L.choose)setTimeout(openChoose,500);else if(!st.seenAlgo[L.algo]&&!L.race&&!(opts&&opts.noAlgo)){st.seenAlgo[L.algo]=1;save();setTimeout(()=>openAlgo(L.algo),500);}}
 else if(md==='arm'){const L=ARMT[i];$('#gNum').innerHTML='<i class="bi bi-hand-index-thumb-fill"></i>';$('#gNum').style.background='linear-gradient(135deg,#f97316,#7c2d12)';$('#gTitle').textContent=L.title;$('#gDesc').textContent=L.desc;renderPalette(L.blocks);M=null;ghost=[];armReset();}
 else if(md==='maze'){const lv=i<0?CUSTOM:LEVELS[i];$('#gNum').innerHTML=i<0?'<i class="bi bi-pencil-square"></i>':i+1;$('#gNum').style.background=i<0?'linear-gradient(135deg,#0ea5e9,#6366f1)':'';$('#gTitle').textContent=lv.title;$('#gDesc').textContent=lv.desc;renderPalette(lv.blocks);ghost=[];loadMaze(lv);}
 else if(md==='arac'){const L=ARAC[i],K=KITS[L.veh];loadLine();setLineDraw(!!L.world.draw&&lineLen()<300);loadMontaj((S().circuits||{})[progKey()]);montajChanged.was=mjChecks().every(c=>c[1]);renderMontaj();setTab(MJS.kit?'kod':'devre');$('#gNum').innerHTML=`<i class="bi ${K[2]}"></i>`;$('#gNum').style.background=`linear-gradient(135deg,${K[3]},#0f172a)`;$('#gTitle').textContent=L.title;renderPalette(L.blocks);M=null;ghost=[];resetVeh();}
 else if(md==='robo'){const L=ROBO[i];$('#gNum').innerHTML='<i class="bi bi-cpu-fill"></i>';$('#gNum').style.background='linear-gradient(135deg,#0d9488,#0284c7)';$('#gTitle').textContent=L.title;renderPalette(L.blocks);M=null;ghost=[];renderDevre();renderEnv();setTab(PARTSL.length?'kod':'devre');}
 else{const d=DRAWS[i];$('#gNum').innerHTML='<i class="bi bi-brush-fill"></i>';$('#gNum').style.background='linear-gradient(135deg,var(--a3),#f97316)';$('#gTitle').textContent=d.title;$('#gDesc').textContent=d.desc;renderPalette(DRAW_BLOCKS);M=null;ghost=d.prog?simulate(d.prog):[];ghostOn=true;resetTurtle();}
 if(md!=='robo')renderEnv();updateInfo();renderLabCard();renderArmCard();setStatus('info',md==='arm'?(ARMT[i].free?'Serbest atölye: kolu istediğin gibi programla.':'Solda üstten, sağda yandan görünüm var. Blokları ekle ve <b>Çalıştır</b>’a bas. <b>Elle kontrol</b> ile pozları deneyebilirsin.'):md==='lab'?(LABR[i].race?'Önce alttan tahminini seç, sonra <b>Çalıştır</b>’a bas!':'Labirent her turda değişir: sensörlere bakan bir algoritma yaz. <b>Algoritma</b> düğmesinde anlatım var.'):md==='maze'?'Kod panelinden blok ekle, sonra <b>Çalıştır</b>’a bas!':md==='draw'?'Kaplumbağaya komut ver. Gri kesikli çizgi hedef şekil.':md==='arac'?`Önce <b>Atölye</b>’de ${escH(KITS[ARAC[i].veh][0])}’i araca tak ve parçaları bağla, sonra <b>Kod</b> sekmesinde programla. Sonucu bu <b>Test Alanı</b>’nda izle.`:'Önce <b>Devre</b> sekmesinden parçaları karta bağla, sonra <b>Kod</b> sekmesinde programla.');
 $('#hudTitle').classList.toggle('open',(md==='robo'||md==='arac')&&innerWidth>=900);renderTelem();sizeCanvas();
 if(three){Object.assign(three.orbit,CAMS[camI]);three.zoom=1;rebuild3d();}
 requestAnimationFrame(()=>{sizeCanvas();draw();});
}
function goHome(){DEMO=null;hideFail();arena.classList.remove('ders');stopFlag=true;setRunning(false);show('home');if(LES){LES.tok++;LES=null;$('#lesCard').classList.add('d-none');}arena.classList.remove('robo','arac','arac-cont','cizdraw','lab','race','lesson','arm');armPadClose();applyPanel();LDEMO=false;renderLabCard();renderArmCard();renderHome();refreshWho();setTimeout(buzzAudio,50);}
$('#btnBack').onclick=()=>{sfx.click();goHome();};
$('#brand').onclick=goHome;

/* ================= Adım adım çalıştırma ================= */
let stepMode=false,stepPaused=false,stepRes=null,stepUsedKey=null,lastNs=[];
function stepNext(){if(stepRes){const r=stepRes;stepRes=null;r();}}
function stepPause(n){if(stopFlag)return Promise.resolve();stepPaused=true;stepUsedKey=progKey();
 const b=BLOCKS[n.t]||{},el=n.el;if(el){el.classList.add('step-now');el.scrollIntoView({block:'nearest',behavior:'smooth'});}
 setStatus('hint',`Adım adım: sıradaki blok <b>${escH(b.label||n.t)}</b>. Çalıştırmak için <i class="bi bi-skip-end-fill"></i> <b>Adım</b>’a bas. Hepsini çalıştırmak için ▶`);
 return new Promise(r=>{stepRes=()=>{stepPaused=false;if(el)el.classList.remove('step-now');r();};});}
function stepCond(v){if(stepMode&&!DEMO)setStatus(v?'ok':'info',`Koşul <b>${v?'DOĞRU ✓':'YANLIŞ ✗'}</b> → ${v?'ilk kol (ise)':'“değilse” kolu'} çalışacak.`);return v;}
$('#btnStep').onclick=()=>{sfx.click();hideFail();
 if(running){if(stepRes)stepNext();else{stepMode=true;setRunning(true);}return;}
 stepMode=true;runProgram();};

/* ================= Hata ipucu balonu ================= */
let fbT=0;
function showFail(title,html){if(DEMO)return;clearTimeout(fbT);fbT=setTimeout(()=>{$('#fbTitle').textContent=title;$('#fbText').innerHTML=html;$('#failBubble').classList.remove('d-none');},650);}
function hideFail(){clearTimeout(fbT);$('#failBubble').classList.add('d-none');}
$('#fbOk').onclick=()=>{sfx.click();hideFail();};
$('#fbStep').onclick=()=>{hideFail();$('#btnReset').click();setTimeout(()=>$('#btnStep').click(),250);};
function aracTip(msg,ns){const L=ARAC[cur],sp=JSON.stringify(toSpec(ns||[])),t=[];
 if(/çarptı|duvar|engel/i.test(msg))t.push(L.veh==='car'?'Mesafe sensörünü kullan: “Eğer mesafe küçükse 30 → dön, değilse → ileri” gibi. Sensör değerini alttaki kutuda izle.':'Engel sensörü ya da yükseklik değerine bakıp önce yükselmeyi dene.');
 if(/çizgi/i.test(msg))t.push('Sol sensör çizgiyi görürse sola, sağ sensör görürse sağa dön; ikisi de görmüyorsa ileri git.');
 if(/alarm|termal/i.test(msg))t.push('“Konum bildir”i, termal kamera insan gördüğünde çalışan bir <b>Eğer</b> bloğunun içine koy.');
 if(/batarya|pil/i.test(msg))t.push('Batarya azalınca üsse dönmek için “Eğer batarya küçükse …” bloğunu kullan.');
 if(/yere|düştü|irtifa|yüksek|hız/i.test(msg))t.push('Yükseklik ve hız değerlerini alttaki kutudan izle; motor gücünü ve dümeni küçük adımlarla değiştir.');
 if(/vif/.test(JSON.stringify(L.sol||[]))&&!/forever/.test(sp))t.push('Sensöre bir kez bakmak yetmez: “Eğer” bloğunu <b>Sürekli tekrarla</b> içine koy ki araç sürekli kontrol etsin.');
 if(!t.length)t.push('Programı <b>Adım adım</b> çalıştırıp her bloğun ne yaptığını izle. Alttaki sensör değerleri de ipucu verir.');
 return '<ul>'+t.map(x=>`<li>${x}</li>`).join('')+'</ul>';}

/* ================= Gün anahtarı, bildirim ================= */
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const yesterdayKey=()=>{const d=new Date();d.setDate(d.getDate()-1);return dayKey(d);};
function toast(html,cls){const b=document.createElement('div');b.className='bk-toast '+(cls||'');b.innerHTML=html;$('#toastBox').append(b);requestAnimationFrame(()=>b.classList.add('in'));setTimeout(()=>{b.classList.remove('in');setTimeout(()=>b.remove(),400);},3800);}
const hashStr=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};

/* ================= Günün görevi ================= */
const DAILY_BONUS=25;
function taskPool(){const o=[];
 LEVELS.forEach((l,i)=>o.push({md:'maze',k:'m',i,key:'m'+i,title:l.title,cat:'Robot Görevleri',ic:'bi-robot'}));
 DRAWS.forEach((d,i)=>{if(d.prog)o.push({md:'draw',k:'d',i,key:'d'+d.id,title:d.title,cat:'Kaplumbağa ile Çizim',ic:'bi-brush-fill'});});
 ROBO.forEach((r,i)=>{if(r.sol)o.push({md:'robo',k:'r',i,key:'r'+r.id,title:r.title,cat:'Robotik Atölyesi',ic:'bi-cpu-fill'});});
 LABR.forEach((l,i)=>o.push({md:'lab',k:'l',i,key:'l'+l.id,title:l.title,cat:'Labirent Çözen Robot',ic:ALGO[l.algo].ic}));
 ARMT.forEach((a,i)=>{if(!a.free)o.push({md:'arm',k:'k',i,key:'k'+a.id,title:a.title,cat:'Robot El',ic:'bi-hand-index-thumb-fill'});});
 ARAC.forEach((a,i)=>o.push({md:'arac',k:'a',i,key:'a'+a.id,title:a.title,cat:'Araç Kitleri · '+KITS[a.veh][1],ic:KITS[a.veh][2]}));
 return o;}
function dailyTask(){const st=S();if(!st||teacher)return null;const dk=dayKey();st.daily=st.daily||{last:null,streak:0,best:0,pick:null};
 if(st.daily.pick&&st.daily.pick.day===dk)return st.daily.pick;
 const pool=taskPool().filter(t=>unlocked(t.k,t.i));if(!pool.length)return null;
 const t=pool[hashStr(dk+'|'+(P.current||''))%pool.length];st.daily.pick={day:dk,md:t.md,i:t.i,key:t.key,title:t.title,cat:t.cat,ic:t.ic};save();return st.daily.pick;}
const streakNow=st=>{const d=st&&st.daily;if(!d||!d.last)return 0;return d.last===dayKey()||d.last===yesterdayKey()?d.streak:0;};
function dailyCheck(st,key){const t=dailyTask();if(!t||t.key!==key||st.daily.last===dayKey())return null;
 st.daily.streak=st.daily.last===yesterdayKey()?st.daily.streak+1:1;st.daily.last=dayKey();st.daily.best=Math.max(st.daily.best||0,st.daily.streak);st.points+=DAILY_BONUS;return{streak:st.daily.streak};}
function renderDaily(){const box=$('#dailyCard'),st=S();const t=st&&!teacher?dailyTask():null;if(!t){box.innerHTML='';return;}
 const done=st.daily.last===dayKey(),sk=streakNow(st),fl=[...Array(7)].map((_,j)=>`<span class="${j<Math.min(sk,7)?'on':''}">🔥</span>`).join('');
 box.innerHTML=`<div class="glass daily-card${done?' done':''}"><div class="dc-ic"><i class="bi ${t.ic}"></i></div>
  <div class="flex-grow-1 min-w-0"><div class="small fw-bold text-uppercase" style="color:#ea580c;letter-spacing:.04em"><i class="bi bi-calendar-heart-fill"></i> Günün Görevi</div><div class="fw-bold fs-5 text-truncate">${escH(t.title)}</div><div class="small text-body-secondary">${escH(t.cat)} · <b>+${DAILY_BONUS} bonus puan</b></div>
  <div class="streak mt-1"><b>${sk} gün</b> üst üste <span class="flames">${fl}</span></div></div>
  ${done?'<div class="dc-done"><i class="bi bi-check-circle-fill"></i><span>Bugün tamam!<br>Yarın yeni görev</span></div>':'<button class="btn-run" id="btnDaily"><i class="bi bi-play-fill"></i> Başla</button>'}</div>`;
 const b=$('#btnDaily');if(b)b.onclick=()=>{sfx.click();openGame(t.md,t.i);};}

/* ================= Rozetler ================= */
const doneIn=(st,keys)=>keys.length&&keys.every(k=>(st.stars[k]||0)>0);
const keysOf=(md,f)=>taskPool().filter(t=>t.md===md&&(!f||f(t))).map(t=>t.key);
const vehKeys=v=>ARAC.filter(a=>a.veh===v).map(a=>'a'+a.id);
const BADGES=[
 {id:'ilk',ic:'bi-flag-fill',c:'#22c55e',n:'İlk Adım',d:'İlk görevini tamamla',ok:st=>DONE_KEYS.some(k=>st.stars[k])},
 {id:'bes',ic:'bi-5-circle-fill',c:'#0ea5e9',n:'Isınma Turu',d:'5 görev tamamla',ok:st=>DONE_KEYS.filter(k=>st.stars[k]).length>=5},
 {id:'yirmi',ic:'bi-rocket-takeoff-fill',c:'#6366f1',n:'Kod Maratoncusu',d:'20 görev tamamla',ok:st=>DONE_KEYS.filter(k=>st.stars[k]).length>=20},
 {id:'ipucusuz',ic:'bi-lightbulb-off-fill',c:'#f59e0b',n:'İpucusuz',d:'Bir görevi hiç ipucu almadan bitir',ok:st=>(st.nohint||[]).length>=1},
 {id:'kendi',ic:'bi-person-check-fill',c:'#d97706',n:'Kendi Başına',d:'5 görevi ipucusuz bitir',ok:st=>(st.nohint||[]).length>=5},
 {id:'azblok',ic:'bi-gem',c:'#a855f7',n:'En Az Blok',d:'Bir görevi en kısa çözümle (3 yıldız) bitir',ok:st=>DONE_KEYS.some(k=>st.stars[k]===3)},
 {id:'verimli',ic:'bi-stars',c:'#7c3aed',n:'Verimli Kodcu',d:'10 görevi 3 yıldızla bitir',ok:st=>DONE_KEYS.filter(k=>st.stars[k]===3).length>=10},
 {id:'dongu',ic:'bi-arrow-repeat',c:'#f97316',n:'Döngü Ustası',d:'Döngü kullanarak bir görevi bitir',ok:st=>!!(st.flags||{}).loop},
 {id:'sensor',ic:'bi-broadcast',c:'#14b8a6',n:'İlk Sensör',d:'“Eğer” ile sensöre bakan bir programla görev bitir',ok:st=>!!(st.flags||{}).sensor},
 {id:'hata',ic:'bi-bug-fill',c:'#ef4444',n:'Hata Avcısı',d:'Adım adım çalıştırdığın bir görevi bitir',ok:st=>!!(st.flags||{}).step},
 {id:'labirent',ic:'bi-signpost-split-fill',c:'#16a34a',n:'Labirent Ustası',d:'Tüm robot görevlerini bitir',ok:st=>doneIn(st,keysOf('maze'))},
 {id:'ressam',ic:'bi-palette-fill',c:'#ec4899',n:'Ressam',d:'Tüm çizim görevlerini bitir',ok:st=>doneIn(st,keysOf('draw'))},
 {id:'muhendis',ic:'bi-cpu-fill',c:'#0d9488',n:'Mühendis',d:'Robotik Atölyesi görevlerini bitir',ok:st=>doneIn(st,keysOf('robo'))},
 {id:'surucu',ic:'bi-car-front-fill',c:'#16a34a',n:'Sürücü',d:'Tüm araba görevlerini bitir',ok:st=>doneIn(st,vehKeys('car'))},
 {id:'pilot',ic:'bi-airplane-fill',c:'#0284c7',n:'Pilot',d:'Tüm model uçak görevlerini bitir',ok:st=>doneIn(st,vehKeys('plane'))},
 {id:'drone',ic:'bi-wind',c:'#7c3aed',n:'Drone Kaptanı',d:'Tüm drone görevlerini bitir',ok:st=>doneIn(st,vehKeys('drone'))},
 {id:'siha',ic:'bi-shield-fill-check',c:'#b91c1c',n:'SİHA Komutanı',d:'Tüm SİHA / İHA görevlerini bitir',ok:st=>doneIn(st,vehKeys('siha'))},
 {id:'seri3',ic:'bi-fire',c:'#f97316',n:'Ateşli Seri',d:'Günün görevini 3 gün üst üste yap',ok:st=>((st.daily||{}).best||0)>=3},
 {id:'seri7',ic:'bi-trophy-fill',c:'#eab308',n:'Haftanın Yıldızı',d:'Günün görevini 7 gün üst üste yap',ok:st=>((st.daily||{}).best||0)>=7},
 {id:'algoritma',ic:'bi-diagram-3-fill',c:'#0d9488',n:'Algoritma Ustası',d:'Labirent Çözen Robot görevlerinin hepsini bitir',ok:st=>doneIn(st,LABR.map(l=>'l'+l.id))},
 {id:'bilgin',ic:'bi-patch-question-fill',c:'#4f46e5',n:'Algoritma Bilgini',d:'Algoritma sınavında 10 sorudan en az 8’ini bil',ok:st=>!!(st.flags||{}).quiz},
 {id:'robotkol',ic:'bi-hand-index-thumb-fill',c:'#ea580c',n:'Robot Kol Ustası',d:'Robot El görevlerinin hepsini bitir',ok:st=>doneIn(st,keysOf('arm'))},
 {id:'micromouse',ic:'bi-speedometer2',c:'#0891b2',n:'Micromouse',d:'Keşif ve Hız Turu görevini bitir',ok:st=>(st.stars.lhiztur||0)>0},
 {id:'tasarimci',ic:'bi-pencil-square',c:'#0ea5e9',n:'Tasarımcı',d:'Kendi labirentini tasarla ve paylaş',ok:st=>(st.labs||[]).length>0},
 {id:'cozucu',ic:'bi-people-fill',c:'#2563eb',n:'Takım Oyuncusu',d:'Bir arkadaşının labirentini çöz',ok:st=>((st.flags||{}).friend||0)>0},
 {id:'puan',ic:'bi-coin',c:'#ca8a04',n:'Puan Avcısı',d:'1500 puana ulaş',ok:st=>st.points>=1500}];
function checkBadges(silent){const st=S();if(!st)return[];st.badges=st.badges||{};const nw=[];
 BADGES.forEach(b=>{if(!st.badges[b.id]&&b.ok(st)){st.badges[b.id]=dayKey();nw.push(b);}});
 if(nw.length){save();if(!silent)nw.forEach((b,j)=>setTimeout(()=>{sfx.star();toast(`<span class="tb-ic" style="background:${b.c}"><i class="bi ${b.ic}"></i></span><span><small>Yeni rozet!</small><b>${escH(b.n)}</b></span>`,'badge');},j*900+300));}
 return nw;}
const badgeHTML=(b,got)=>`<div class="bdg${got?' got':''}" style="--bc:${b.c}" title="${escH(b.d)}"><div class="bdg-ic"><i class="bi ${got?b.ic:'bi-lock-fill'}"></i></div><div class="bdg-n">${escH(b.n)}</div><div class="bdg-d">${escH(b.d)}</div></div>`;
$('#badgeGrid').onclick=e=>{const c=e.target.closest('.bdg');if(!c)return;const b=BADGES[[...c.parentNode.children].indexOf(c)],got=!!((S()||{}).badges||{})[b.id];sfx.click();toast(`<span class="tb-ic" style="background:${got?b.c:'#94a3b8'}"><i class="bi ${got?b.ic:'bi-lock-fill'}"></i></span><span><small>${got?'Kazandın ✓':'Nasıl kazanılır?'}</small><b>${escH(b.n)}</b><small class="mt-1" style="opacity:.85">${escH(b.d)}</small></span>`);};
function renderBadges(){const st=S();const got=(st&&st.badges)||{};
 $('#badgeGrid').innerHTML=BADGES.map(b=>badgeHTML(b,!!got[b.id])).join('');$('#hBadges').textContent=Object.keys(got).length+' / '+BADGES.length;}
/* Görev kazanılınca: ipucusuz, döngü, sensör, adım adım bayrakları */
function winFlags(st,key){st.flags=st.flags||{};const sp=JSON.stringify(toSpec(lastNs||[]));
 if(!(st.hints[key]||0)&&!st.answers.includes(key)){st.nohint=st.nohint||[];if(!st.nohint.includes(key))st.nohint.push(key);}
 if(/"t":"(repeat|while|forever)"/.test(sp))st.flags.loop=1;
 if(/"t":"(ifelse|rif|vif|aif)"/.test(sp))st.flags.sensor=1;
 if(stepUsedKey===key)st.flags.step=1;}

/* ================= Kendi labirentini tasarla ================= */
let CUSTOM=null;const LAB_BLOCKS={B:BASIC,L:LOOP,A:ALL};
let LAB={name:'',cols:6,rows:4,grid:null,dir:0,b:'A',tool:'#'};
const labNew=()=>{LAB={...LAB,name:'',cols:6,rows:4,dir:0,b:'A',tool:'#'};LAB.grid=[...Array(4)].map(()=>[...'......']);LAB.grid[0][0]='S';LAB.grid[3][5]='G';};
function labEncode(o){const j=JSON.stringify({v:1,n:o.name,m:o.grid.map(r=>r.join('')).join('/'),d:o.dir,b:o.b});return btoa(unescape(encodeURIComponent(j))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function labDecode(txt){let c=String(txt||'').trim();const m=c.match(/lab=([A-Za-z0-9_\-]+)/);if(m)c=m[1];c=c.replace(/[^A-Za-z0-9_\-]/g,'');if(!c)throw 0;
 const j=JSON.parse(decodeURIComponent(escape(atob(c.replace(/-/g,'+').replace(/_/g,'/')))));const rows=String(j.m).split('/');
 if(rows.length<1||rows.length>8||rows.some(r=>!/^[.#SG*]{1,10}$/.test(r)))throw 0;const all=rows.join('');if((all.match(/S/g)||[]).length!==1||(all.match(/G/g)||[]).length!==1)throw 0;
 return{name:String(j.n||'Arkadaşımın labirenti').slice(0,28),map:rows,dir:[0,1,2,3].includes(j.d)?j.d:0,b:LAB_BLOCKS[j.b]?j.b:'A',code:c};}
function labCheck(grid){const rows=grid.length,cols=grid[0].length;let S0=null,G0=null;const stars=[];
 grid.forEach((r,y)=>r.forEach((ch,x)=>{if(ch==='S')S0=[x,y];if(ch==='G')G0=[x,y];if(ch==='*')stars.push(x+','+y);}));
 if(!S0)return'Robotu bir kareye yerleştir.';if(!G0)return'Bayrağı bir kareye yerleştir.';
 const seen=new Set([S0+'']),q=[S0];while(q.length){const[x,y]=q.shift();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const nx=x+dx,ny=y+dy,k=nx+','+ny;if(nx<0||ny<0||nx>=cols||ny>=rows||seen.has(k)||grid[ny][nx]==='#')return;seen.add(k);q.push([nx,ny]);});}
 if(!seen.has(G0+''))return'Robot bayrağa ulaşamıyor: aralarında açık bir yol bırak.';const lost=stars.filter(k=>!seen.has(k)).length;if(lost)return`${lost} yıldıza ulaşılamıyor.`;return'';}
function labResize(cols,rows){const g=[...Array(rows)].map((_,y)=>[...Array(cols)].map((_,x)=>(LAB.grid[y]&&LAB.grid[y][x])||'.'));LAB.cols=cols;LAB.rows=rows;LAB.grid=g;}
function renderLab(){$('#labCols').textContent=LAB.cols;$('#labRows').textContent=LAB.rows;$('#labName').value=LAB.name;$('#labBlocks').value=LAB.b;
 $$('#labTools button').forEach(b=>b.classList.toggle('on',b.dataset.t===LAB.tool));$$('#labDir button').forEach(b=>b.classList.toggle('on',+b.dataset.d===LAB.dir));
 const g=$('#labGrid');g.style.setProperty('--lc',LAB.cols);const ar=['→','↓','←','↑'][LAB.dir];
 g.innerHTML=LAB.grid.map((r,y)=>r.map((ch,x)=>`<div class="lc-cell t${{'#':'w','.':'p',S:'s',G:'g','*':'st'}[ch]}" data-x="${x}" data-y="${y}">${ch==='S'?'<i class="bi bi-robot"></i><small>'+ar+'</small>':ch==='G'?'<i class="bi bi-flag-fill"></i>':ch==='*'?'<i class="bi bi-star-fill"></i>':''}</div>`).join('')).join('');
 const err=labCheck(LAB.grid);$('#labMsg').innerHTML=err?`<span class="text-danger"><i class="bi bi-exclamation-triangle-fill"></i> ${err}</span>`:'<span class="text-success"><i class="bi bi-check-circle-fill"></i> Labirent çözülebilir. Önce kendin dene, sonra paylaş!</span>';
 $('#labTest').disabled=$('#labSave').disabled=!!err;}
function labPaint(x,y){const t=LAB.tool,g=LAB.grid;if(t==='S'||t==='G')g.forEach(r=>r.forEach((c,i)=>{if(c===t)r[i]='.';}));
 if((g[y][x]==='S'||g[y][x]==='G')&&t!==g[y][x]&&(t==='#'||t==='*'))return;g[y][x]=t;$('#labShare').classList.add('d-none');renderLab();}
{let painting=false;const g=$('#labGrid');
 g.addEventListener('pointerdown',e=>{const c=e.target.closest('.lc-cell');if(!c)return;e.preventDefault();painting=true;labPaint(+c.dataset.x,+c.dataset.y);sfx.click();});
 g.addEventListener('pointermove',e=>{if(!painting||LAB.tool==='S'||LAB.tool==='G')return;const el=document.elementFromPoint(e.clientX,e.clientY),c=el&&el.closest('.lc-cell');if(c&&LAB.grid[+c.dataset.y][+c.dataset.x]!==LAB.tool)labPaint(+c.dataset.x,+c.dataset.y);});
 addEventListener('pointerup',()=>painting=false);}
$('#labTools').onclick=e=>{const b=e.target.closest('button');if(!b)return;LAB.tool=b.dataset.t;sfx.click();renderLab();};
$('#labDir').onclick=e=>{const b=e.target.closest('button');if(!b)return;LAB.dir=+b.dataset.d;sfx.click();renderLab();};
$$('[data-sz]').forEach(b=>b.onclick=()=>{const v=b.dataset.sz;let c=LAB.cols,r=LAB.rows;if(v==='c-')c--;if(v==='c+')c++;if(v==='r-')r--;if(v==='r+')r++;labResize(clamp(c,3,10),clamp(r,2,8));sfx.click();renderLab();});
$('#labName').oninput=e=>{LAB.name=e.target.value;};$('#labBlocks').onchange=e=>{LAB.b=e.target.value;};
$('#labClear').onclick=()=>{const n=LAB.name;labNew();LAB.name=n;sfx.del();renderLab();$('#labShare').classList.add('d-none');};
const labModal=new bootstrap.Modal('#labModal'),labCodeModal=new bootstrap.Modal('#labCodeModal');
function openLab(o){if(!S()){openProfiles();return;}if(o)LAB={...LAB,...o};else if(!LAB.grid)labNew();$('#labShare').classList.add('d-none');renderLab();labModal.show();}
function playLab(d,test){CUSTOM={title:d.name||'Labirentim',concept:'Tasarım',pts:0,map:d.map,dir:d.dir,blocks:LAB_BLOCKS[d.b]||ALL,best:99,hints:[],desc:test?'Kendi labirentin: önce sen çöz, sonra arkadaşlarına gönder!':'Arkadaşının tasarladığı labirent. Robotu bayrağa götür, yıldızları topla!',h:hashStr(d.map.join('/')+d.dir).toString(36),test:!!test,code:d.code||''};openGame('maze',-1);}
$('#labTest').onclick=()=>{LAB.name=$('#labName').value.trim();labModal.hide();sfx.click();playLab({name:LAB.name||'Labirentim',map:LAB.grid.map(r=>r.join('')),dir:LAB.dir,b:LAB.b},true);};
function labLink(code){return location.origin+location.pathname+'#lab='+code;}
$('#labSave').onclick=()=>{const st=S();LAB.name=$('#labName').value.trim()||(st.name+'’in labirenti');$('#labName').value=LAB.name;const code=labEncode(LAB);
 st.labs=st.labs||[];const i=st.labs.findIndex(x=>x.name===LAB.name);const it={name:LAB.name,code,date:dayKey()};if(i>=0)st.labs[i]=it;else st.labs.unshift(it);st.labs=st.labs.slice(0,12);save();
 $('#labLink').value=labLink(code);$('#labCodeOut').value=code;$('#labShare').classList.remove('d-none');$('#labNativeShare').classList.toggle('d-none',!navigator.share);sfx.star();checkBadges();renderHome();
 setTimeout(()=>$('#labShare').scrollIntoView({behavior:'smooth',block:'nearest'}),60);};
const copyTxt=(t,b)=>{const ok=()=>{const h=b.innerHTML;b.innerHTML='<i class="bi bi-check-lg"></i> Kopyalandı';setTimeout(()=>b.innerHTML=h,1500);};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,()=>{const i=document.createElement('textarea');i.value=t;document.body.append(i);i.select();try{document.execCommand('copy');}catch(_){}i.remove();ok();});else ok();};
$('#labCopyLink').onclick=e=>copyTxt($('#labLink').value,e.currentTarget);$('#labCopyCode').onclick=e=>copyTxt($('#labCodeOut').value,e.currentTarget);
$('#labNativeShare').onclick=()=>{navigator.share({title:'BlokKod labirenti',text:`“${LAB.name}” labirentimi çözebilir misin? BlokKod Atölyesi’nde aç:`,url:$('#labLink').value}).catch(()=>{});};
$('#btnLabNew').onclick=()=>{sfx.click();labNew();openLab();};
$('#btnLabCode').onclick=()=>{sfx.click();if(!S()){openProfiles();return;}$('#labCodeIn').value='';$('#labCodeErr').textContent='';labCodeModal.show();};
$('#labCodeGo').onclick=()=>{let d;try{d=labDecode($('#labCodeIn').value);}catch(e){sfx.err();$('#labCodeErr').textContent='Bu kod okunamadı. Bağlantının ya da kodun tamamını yapıştırdığından emin ol.';return;}labCodeModal.hide();sfx.click();playLab(d,false);};
function renderLabList(){const st=S(),L=(st&&st.labs)||[];
 $('#labList').innerHTML=L.length?'<div class="small fw-bold text-body-secondary mb-1">Labirentlerim</div>'+L.map((l,j)=>`<div class="lab-item"><i class="bi bi-grid-3x3-gap-fill"></i><b class="flex-grow-1 text-truncate">${escH(l.name)}</b><button class="cp-ic" data-lp="${j}" title="Oyna"><i class="bi bi-play-fill"></i></button><button class="cp-ic" data-le="${j}" title="Düzenle"><i class="bi bi-pencil"></i></button><button class="cp-ic" data-ls="${j}" title="Paylaş"><i class="bi bi-share-fill"></i></button><button class="cp-ic text-danger" data-ld="${j}" title="Sil"><i class="bi bi-trash3"></i></button></div>`).join(''):'<div class="small text-body-secondary">Henüz labirentin yok. İlkini tasarla, arkadaşlarına meydan oku!</div>';}
$('#labList').onclick=e=>{const b=e.target.closest('button');if(!b)return;const st=S(),j=+(b.dataset.lp??b.dataset.le??b.dataset.ls??b.dataset.ld),l=st.labs[j];if(!l)return;let d;try{d=labDecode(l.code);}catch(_){return;}sfx.click();
 if(b.dataset.lp!=null)playLab(d,true);
 else if(b.dataset.ld!=null){st.labs.splice(j,1);save();renderLabList();}
 else{const grid=d.map.map(r=>[...r.padEnd(Math.max(...d.map.map(x=>x.length)),'#')]);LAB={...LAB,name:d.name,grid,cols:grid[0].length,rows:grid.length,dir:d.dir,b:d.b,tool:'#'};openLab();if(b.dataset.ls!=null)setTimeout(()=>$('#labSave').click(),350);}};
function customWin(c){const st=S();let extra='';
 if(!CUSTOM.test){st.flags=st.flags||{};st.flags.friend=(st.flags.friend||0)+1;}
 if(stepUsedKey===progKey()){st.flags=st.flags||{};st.flags.step=1;}
 save();const nb=checkBadges(true);tween(500,e=>R.win=Math.sin(e*Math.PI)).then(()=>R.win=0);sfx.win();
 setStatus('ok',`Labirenti ${c} blokla çözdün!`);
 showWin({stars:3,gain:0,custom:true,badges:nb},CUSTOM.test?'Labirentin çözülebilir!':'Labirenti çözdün!',CUSTOM.test?`Kendi labirentini ${c} blokla çözdün. Şimdi kodunu arkadaşlarına gönder, onlar da denesin!`:`“${escH(CUSTOM.title)}” labirentini ${c} blokla çözdün. Sen de bir labirent tasarlayıp arkadaşına meydan oku!`);}
function openLabFromHash(){const m=location.hash.match(/lab=([A-Za-z0-9_\-]+)/);if(!m)return false;let d;try{d=labDecode(m[1]);}catch(_){history.replaceState(null,'',location.pathname+location.search);return false;}
 if(!S()){pendingLab=d;return true;}history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>{toast('<span class="tb-ic" style="background:#0ea5e9"><i class="bi bi-people-fill"></i></span><span><small>Arkadaşından labirent</small><b>'+escH(d.name)+'</b></span>');playLab(d,false);},400);return true;}
let pendingLab=null;


/* ================= Adım adım algoritma dersleri ================= */
const W_=(o,why)=>({...o,why});
const LESSON={
 rastgele:{cfg:{size:[4,3],kind:'perfect'},pal:['move','left','right','lrand','while'],
  intro:[['Şaşkın Fare ile tanış','Bu robot labirenti hiç bilmez ve hiçbir şey hatırlamaz. Sadece önündeki, sağındaki ve solundaki yolların açık olup olmadığını görebilir.'],
   ['Nasıl karar verir?','Her karede gidebileceği açık yönlere bakar ve <b>zar atar gibi</b> birini seçer. Bir adım ilerler, sonra yine zar atar.']],
  prog:[W_({t:'while',body:[W_({t:'lrand'},'Her karede yeni bir karar veriyoruz: açık yönlerden birine <b>rastgele</b> dön.'),W_({t:'move'},'Döndükten sonra o yöne <b>bir adım</b> ilerle. İlerlemezsek robot yerinde dönüp durur!')]},'Labirent her seferinde farklı. Robot hedefe varana kadar karar vermeye devam etmeli; bu yüzden her şeyi <b>Hedefe kadar tekrarla</b> içine koyuyoruz.')],
  run:'Şimdi çalıştıralım. Alttaki <b>Adım</b> sayacını izle: robot aynı koridorlardan kaç kez geçiyor?',
  after:'Gördün mü? Robot sonunda hedefi buldu ama çok dolaştı. Plansız çalışan robot böyle yavaş kalır.',
  quiz:{q:'Şaşkın Fare her denemede aynı sayıda adım mı atar?',o:['Evet, hep aynı sayıda','Hayır, her seferinde farklı (şansa bağlı)'],a:1,e:'Rastgele seçim yaptığı için her denemede farklı sayıda adım atar; bazen çok uzun sürer.'}},
 sagel:{cfg:{size:[5,3],kind:'perfect'},pal:LBLOCK,
  intro:[['Sağ El Kuralı','Gözlerin kapalı labirente girdiğini düşün. <b>Sağ elini duvara koy</b> ve hiç kaldırmadan yürü. Duvarlar birbirine bağlıysa çıkışı mutlaka bulursun!'],
   ['Kural sırası','Robotun 3 sensörü var: sağ, ön, sol. Her karede şu sırayla bakar:<ol class="mb-0"><li>Sağ açıksa → sağa dön, ilerle</li><li>Değilse ön açıksa → ilerle</li><li>Değilse sol açıksa → sola dön, ilerle</li><li>Hiçbiri değilse → geri dön</li></ol>']],
  prog:[W_({t:'while',body:[W_({t:'ifelse',cond:'right',body:[W_({t:'right'},'Sağ açık: duvar sağımızda kalacak şekilde <b>sağa dönüyoruz</b>…'),W_({t:'move'},'…ve <b>bir adım ilerliyoruz</b>. Dönmek tek başına yetmez, ilerlemek de gerek.')],
    else:[W_({t:'ifelse',cond:'front',body:[W_({t:'move'},'Ön açıksa <b>düz ilerle</b>. Sağ el hâlâ duvarda.')],
     else:[W_({t:'ifelse',cond:'left',body:[W_({t:'left'},'Sağ ve ön kapalı ama sol açık: <b>sola dön</b>…'),W_({t:'move'},'…ve <b>ilerle</b>.')],
      else:[W_({t:'uturn'},'Hiçbir yer açık değil: <b>çıkmaz sokak!</b> Geri dönüyoruz; robot geldiği yoldan çıkacak.')]},'Ön de kapalıysa üçüncü seçenek: <b>solum açık mı?</b> Bu Eğer bloğunu da “değilse” kısmına koyuyoruz.')]},'Sağ kapalıysa ikinci seçenek: <b>önüm açık mı?</b> Bu yüzden yeni Eğer bloğunu ilkinin “değilse” kısmına koyuyoruz.')]},
   'İlk kural: <b>önce sağa bak!</b> “Eğer sağım açıksa” bloğu iki kollu: açıksa ilk kol, değilse “değilse” kolu çalışır.')]},'Robot hedefe varana kadar her karede karar verecek: <b>Hedefe kadar tekrarla</b> ile başlıyoruz.')],
  run:'Programımız hazır! Çalıştıralım. Robotun sağ tarafının hep duvara “değdiğine” dikkat et.',
  after:'Robot hedefe ulaştı! Hiçbir şey hatırlamadan, sadece 3 sensörle.',
  quiz:{q:'Sağ el kuralı hangi durumda hedefi bulamaz?',o:['Duvarları birbirine bağlı bir labirentte','Hedef, duvarları dış duvara bağlı olmayan ortadaki bir adanın içindeyse'],a:1,e:'Duvar takipçisi dış duvarlara bağlı duvarları izler. Ortadaki adanın duvarlarına hiç dokunmadığı için hedefe giremez.'}},
 solel:{cfg:{size:[5,3],kind:'perfect'},pal:LBLOCK,
  intro:[['Sol El Kuralı','Sağ el kuralının aynası: bu kez <b>sol elimiz</b> duvarda. Sıra: önce sol, sonra ön, sonra sağ, en son geri.'],
   ['Neden ikisi birden?','Aynı labirentte sağ el ile sol el <b>çok farklı uzunlukta</b> yollar bulabilir. Hangisinin kısa olacağını önceden bilemeyiz.']],
  prog:[W_({t:'while',body:[W_({t:'ifelse',cond:'left',body:[W_({t:'left'},'Sol açık: <b>sola dön</b>…'),W_({t:'move'},'…ve <b>ilerle</b>.')],
    else:[W_({t:'ifelse',cond:'front',body:[W_({t:'move'},'Ön açıksa <b>düz ilerle</b>.')],
     else:[W_({t:'ifelse',cond:'right',body:[W_({t:'right'},'Sol ve ön kapalı, sağ açık: <b>sağa dön</b>…'),W_({t:'move'},'…ve <b>ilerle</b>.')],else:[W_({t:'uturn'},'Çıkmaz sokak: <b>geri dön</b>.')]},'Üçüncü seçenek: <b>sağım açık mı?</b>')]},'İkinci seçenek: <b>önüm açık mı?</b>')]},'İlk kural bu kez: <b>önce sola bak!</b>')]},'Yine her şey <b>Hedefe kadar tekrarla</b> içinde.')],
  run:'Çalıştıralım. Bu kez robotun sol tarafı duvara değiyor.',
  after:'Sol el kuralı da hedefi buldu. Görevde sağ el kuralıyla adım sayılarını karşılaştıracağız.',
  quiz:{q:'Sağ el ve sol el kuralı aynı labirentte hep aynı sayıda adım mı atar?',o:['Evet, hep aynı','Hayır, labirente göre biri daha kısa olabilir'],a:1,e:'Hangi duvarı izlediğine göre farklı koridorlara girerler; biri diğerinden çok daha kısa olabilir.'}},
 ada:{cfg:{size:[7,5],kind:'island'},pal:LBLOCK,loadSol:true,
  intro:[['Ada Tuzağı','Bu labirentte hedef ortada ve etrafındaki duvarlar dış duvarlara <b>bağlı değil</b>. Ortada bir ada var gibi.'],
   ['Deney','Sağ el kuralı programını hazır yüklüyoruz (önceki derste birlikte yazmıştık). Bakalım robot adaya girebilecek mi?']],
  prog:RHsol,run:'Çalıştıralım ve robotun yolunu dikkatle izle…',
  after:'Robot adanın çevresinde dolaştı ve <b>aynı yerden aynı yöne tekrar geçti</b>. Bu bir sonsuz döngü: duvar takibi adalı labirenti çözemez! Çözüm: hafızalı robot (işaret bırakmak).',
  quiz:{q:'Robot neden hedefe giremedi?',o:['Sensörleri bozuk olduğu için','İzlediği duvarlar adanın duvarlarına hiç bağlanmadığı için'],a:1,e:'Duvar takipçisi hep aynı duvar grubunu izler. Adanın duvarları o gruba bağlı olmadığı için robot adanın içine hiç girmez.'}},
 kisaltma:{cfg:{size:[6,4],kind:'perfect',shorten:true},pal:LBLOCK,loadSol:'LH',
  intro:[['Yol Kısaltma','Çizgi labirent yarışmalarında robotlar iki tur atar: önce <b>keşif turu</b>, sonra <b>hız turu</b>.'],
   ['Kararları not et','Keşifte robot sol el kuralını kullanır ve her kavşakta ne yaptığını harfle yazar: <b>L</b> sol, <b>S</b> düz, <b>R</b> sağ, <b>B</b> geri (çıkmaz).'],
   ['Kısaltma kuralları','“B” bir çıkmaza girip döndüğümüz anlamına gelir. Etrafındaki üçlü tek harfe iner:<br><code>LBR→B · LBS→R · LBL→S · SBL→R · SBS→B · RBL→B</code>']],
  prog:LHsol,run:'Sol el kuralıyla keşfe çıkıyoruz. Keşif bitince alttaki karar listesinin nasıl kısaldığını izle!',
  after:'Kısaltılmış liste robotu çıkmazlara hiç girmeden hedefe götürdü. Hız turu çok daha kısa!',
  quiz:{q:'“LBR” neden “B” olur?',o:['Çünkü sol, geri, sağ hareketleri birlikte yerinde geri dönmek demektir','Çünkü B harfi daha kısa'],a:0,e:'Sola girip çıkmazdan dönüp sağa gitmek, aslında o kavşakta geri dönmekle aynı yere çıkar.'}},
 isaret:{cfg:{size:[6,5],kind:'island'},pal:[...LBLOCK,'lmark','lmin'],
  intro:[['İşaret Bırakan Robot','Hansel ile Gretel’in ekmek kırıntıları gibi: robot geçtiği her kareye bir <b>işaret</b> bırakır.'],
   ['Nasıl seçer?','Her karede komşu açık karelere bakar ve <b>en az işaretli</b> olanı seçer. Böylece gezdiği yerlere boşuna girmez ve adaya da takılmaz.']],
  prog:[W_({t:'while',body:[W_({t:'lmark'},'Önce bulunduğumuz kareye <b>işaret bırakıyoruz</b>. Sahnede renkli nokta olarak görünecek: 1 sarı, 2 turuncu, 3 kırmızı.'),W_({t:'lmin'},'Komşu karelerden <b>en az işaretli</b> olanına dön. Hiç gidilmemiş yer (0 işaret) her zaman önce seçilir.'),W_({t:'move'},'Seçtiğimiz yöne <b>ilerle</b>.')]},'Yine <b>Hedefe kadar tekrarla</b>: her karede aynı üç adım.')],
  run:'Çalıştıralım. Bu labirentte de bir ada var; duvar takipçisi takılmıştı. İşaretçi ne yapacak?',
  after:'İşaretler sayesinde robot adanın içine girdi ve hedefi buldu!',
  quiz:{q:'İşaret bırakan robotun duvar takibine göre üstünlüğü nedir?',o:['Daha az sensör kullanması','Gittiği yerleri hatırladığı için adalı ve döngülü labirentleri de çözmesi'],a:1,e:'Hafızası olduğu için gezmediği yerleri tercih eder; bu sayede adalara takılmaz.'}},
 flood:{cfg:{size:[5,4],kind:'loops',know:'full'},pal:[...LBLOCK,'lmap','lflood'],
  intro:[['Taşkın Doldurma','Hedefe su döküldüğünü düşün. Su her adımda bir kare yayılır. Her kareye <b>hedefe kaç adım uzak olduğu</b> yazılır.'],
   ['Sayılara bak','Sahnedeki sayılar bu uzaklıklar. Hedefte 0 yazar, komşularında 1, onların komşularında 2… Robot hep <b>daha küçük sayıya</b> giderse su gibi yokuş aşağı hedefe akar.']],
  prog:[W_({t:'while',body:[W_({t:'lflood'},'Komşu karelerdeki sayılara bak ve <b>en küçük sayılı</b> yöne dön.'),W_({t:'move'},'O yöne <b>ilerle</b>. Her adımda sayı 1 azalır.')]},'Robot hedefe varana kadar: <b>Hedefe kadar tekrarla</b>.')],
  run:'Çalıştıralım. Robotun bulunduğu karedeki sayının her adımda nasıl azaldığını alttan izle.',
  after:'Robot en kısa yoldan hedefe ulaştı! Peki ya haritayı bilmeseydi?',
  part2:{cfg:{know:'seen'},intro:['Haritayı bilmeyen robot','Micromouse robotları labirenti önceden bilmez. Soluk duvarlar robotun henüz <b>görmediği</b> duvarlar. Robot onları yokmuş sayar.'],
   add:{i:1,why:'Yeni blok: <b>Duvarları ölç, sayıları güncelle</b>. Robot her karede sensörleriyle duvarları öğrenir; yeni duvar görünce sayılar yeniden hesaplanır.'},
   prog:[{t:'while',body:[{t:'lmap'},{t:'lflood'},{t:'move'}]}],run:'Çalıştıralım. Duvarlar göründükçe sayıların değiştiğini izle!'},
  after2:'Robot labirenti öğrene öğrene hedefe ulaştı. Micromouse yarışmalarında robotlar önce böyle keşif yapar, sonra öğrendikleri en kısa yoldan hız turu koşar.',
  quiz:{q:'Taşkın doldurmanın en büyük üstünlüğü nedir?',o:['Hiç hafıza istememesi','En kısa yolu bulması'],a:1,e:'Sayılar hedefe uzaklığı gösterdiği için robot en kısa yoldan gider. Bunun için her karenin sayısını hatırlaması (hafıza) gerekir.'}}};
LESSON.yaris=null;
/* ders adımlarını üret */
function preorder(tree){const o=[];const go=a=>a.forEach(n=>{o.push(n);if(n.body)go(n.body);if(n.else)go(n.else);});go(tree);return o;}
function prefixTree(tree,k){let c=0;const cp=a=>a.flatMap(n=>{if(c>k)return[];c++;const m={...n};delete m.why;if(n.body)m.body=cp(n.body);if(n.else)m.else=cp(n.else);return[m];});return cp(tree);}
const strip=t=>JSON.parse(JSON.stringify(t,(k,v)=>k==='why'?undefined:v));
function buildLesson(algo){const D=LESSON[algo],A=D.arm?D.card:ALGO[algo==='ada'?'ada':algo],st=[];let snap=[];
 D.intro.forEach(([h,t])=>st.push({k:'say',h,t,snap}));
 if(D.loadSol){snap=strip(D.loadSol==='LH'?LHsol:D.prog);st.push({k:'say',h:'Program hazır',t:'Önceki derste yazdığımız '+(D.loadSol==='LH'?'sol':'sağ')+' el kuralı programını yükledik.',snap});}
 else{st.push({k:'say',h:'Kodu birlikte yazalım',t:'Şimdi programı blok blok yazacağız. Her bloğun <b>neden</b> eklendiğini oku.',snap});
  const nodes=preorder(D.prog);nodes.forEach((n,i)=>{snap=prefixTree(D.prog,i);st.push({k:'add',h:'Neden bu blok?',t:n.why||'',type:n.t,i,snap});});}
 st.push({k:'run',h:'Çalıştıralım',t:D.run,snap});
 st.push({k:'say',h:'Ne oldu?',t:D.after,snap});
 if(D.part2){const P2=D.part2;st.push({k:'set',h:P2.intro[0],t:P2.intro[1],cfg:P2.cfg,snap});snap=strip(P2.prog);st.push({k:'add',h:'Yeni blok',t:P2.add.why,type:'lmap',i:P2.add.i,snap});st.push({k:'run',h:'Çalıştıralım',t:P2.run,snap});st.push({k:'say',h:'Ne oldu?',t:D.after2,snap});}
 st.push({k:'pm',h:'Güçlü ve zayıf yanları',A,snap});
 st.push({k:'quiz',h:'Kendini dene',q:D.quiz,snap});
 st.push({k:'end',h:'Sıra sende!',t:D.arm?'Dersi bitirdin. Şimdi görevi <b>kendin</b> bloklarla çöz. <b>Elle kontrol</b> ile pozları deneyip koda ekleyebilirsin.':'Dersi bitirdin. Şimdi bu algoritmayı <b>kendin</b> bloklarla yaz ve farklı labirentlerde dene. Takılırsan <b>Algoritma</b> düğmesinden kartı açabilirsin.',snap});
 return st;}
const LSPD=[['Yavaş',.55],['Normal',1],['Hızlı',1.8]];
function startLesson(algo){if(!LESSON[algo])return;if(running){stopFlag=true;}
 const D=LESSON[algo];hideFail();LES={algo,cfg:{...D.cfg},steps:buildLesson(algo),i:0,tok:0,play:true,save:toSpec(parse(root)),spd:P.settings.lspd??1,quiz:null};
 arena.classList.add('lesson');if(D.arm){armPadClose();renderPalette(D.pal);armReset();}else{renderPalette(D.pal||LL().blocks);newLabMaze();}$('#lesCard').classList.remove('d-none');sizeCanvas();lesGo(0);}
function endLesson(done){if(!LES)return;const algo=LES.algo,sv=LES.save;stopFlag=true;LES.tok++;LES=null;LDEMO=false;arena.classList.remove('lesson');$('#lesCard').classList.add('d-none');
 if(mode==='arm'){renderPalette(AT().blocks);loadProgram(sv);updateInfo(parse(root));armReset();}else{renderPalette(LL().blocks);loadProgram(sv);updateInfo(parse(root));newLabMaze();}sizeCanvas();
 if(done){const st=S();st.lessons=st.lessons||{};st.lessons[algo]=1;save();sfx.star();setStatus('ok',mode==='arm'?'Ders bitti! Şimdi görevi kendin çöz ve <b>Çalıştır</b>’a bas.':'Ders bitti! Şimdi algoritmayı kendin yaz ve <b>Çalıştır</b>’a bas.');}else setStatus('info','Dersten çıktın. İstediğin zaman <b>Algoritma</b> düğmesinden yeniden başlatabilirsin.');}
function lesDur(st){const len=(st.t||'').replace(/<[^>]+>/g,'').length;return (st.k==='add'?1600:1400)+len*48;}
function renderLes(st){const L=LES,n=L.steps.length,sp=LSPD[L.spd];
 let body=st.t?`<div class="les-t">${st.t}</div>`:'';
 if(st.k==='add'){const b=BLOCKS[st.type];body=`<div class="les-blk"><span class="pal-item cat-${b.cat}"><i class="bi ${b.icon}"></i>${b.palLabel||b.label}</span></div>`+body;}
 if(st.k==='pm'){const A=st.A;body=`<div class="les-pm"><div class="plus"><b><i class="bi bi-hand-thumbs-up-fill"></i> Güçlü yanı</b><ul>${A.plus.map(x=>`<li>${x}</li>`).join('')}</ul></div><div class="minus"><b><i class="bi bi-exclamation-triangle-fill"></i> Zayıf yanı</b><ul>${A.minus.map(x=>`<li>${x}</li>`).join('')||'<li>—</li>'}</ul></div></div><div class="small mt-1"><i class="bi bi-trophy"></i> ${A.where}</div>`;}
 if(st.k==='quiz'){const q=st.q,ans=L.quiz;body=`<div class="les-t"><b>${q.q}</b></div><div class="les-q">${q.o.map((o,j)=>`<button data-qa="${j}" class="${ans!=null?(j===q.a?'ok':j===ans?'no':''):''}"${ans!=null?' disabled':''}>${o}</button>`).join('')}</div>${ans!=null?`<div class="les-exp ${ans===q.a?'ok':'no'}">${ans===q.a?'✓ Doğru!':'✗ Tam değil.'} ${q.e}</div>`:''}`;}
 const waitUser=st.k==='pm'||st.k==='quiz'||st.k==='end';
 $('#lesCard').innerHTML=`<div class="les-top"><span class="les-badge"><i class="bi bi-mortarboard-fill"></i> Ders: ${escH(LESSON[L.algo].arm?LESSON[L.algo].title:ALGO[L.algo].n)}</span><span class="les-n">${L.i+1}/${n}</span><button class="les-x" data-les="x" title="Dersten çık"><i class="bi bi-x-lg"></i></button></div>
  <div class="les-bar"><span style="width:${(L.i+1)/n*100}%"></span></div><div class="les-h">${st.h||''}</div>${body}
  <div class="les-ctl"><button data-les="prev" title="Geri"${L.i?'':' disabled'}><i class="bi bi-skip-start-fill"></i></button>
   ${waitUser?'':`<button data-les="play" title="${L.play?'Duraklat':'Oynat'}"><i class="bi ${L.play?'bi-pause-fill':'bi-play-fill'}"></i></button>`}
   <button data-les="next" class="nx"${st.k==='quiz'&&L.quiz==null?' disabled':''}>${st.k==='end'?'<i class="bi bi-check-lg"></i> Kendim deneyeceğim':st.k==='run'&&running?'Atla':'İleri'} <i class="bi bi-skip-end-fill"></i></button>
   <select data-les="spd" aria-label="Animasyon hızı">${LSPD.map(([t],j)=>`<option value="${j}"${j===L.spd?' selected':''}>${t}</option>`).join('')}</select></div>`;if(renderLes.h!==$('#lesCard').offsetHeight){renderLes.h=$('#lesCard').offsetHeight;requestAnimationFrame(sizeCanvas);}}
async function flyBlock(st){const els=$$('#root .blk'),el=els[st.i];if(!el)return;el.scrollIntoView({block:'nearest'});el.classList.add('les-new');
 const pi=$(`#palette [data-type="${st.type}"]`),tr=el.querySelector(':scope>.blk-head')||el,rb=tr.getBoundingClientRect();if(!pi)return;const ra=pi.getBoundingClientRect();
 const g=pi.cloneNode(true);g.className+=' fly-blk';Object.assign(g.style,{left:ra.left+'px',top:ra.top+'px',width:ra.width+'px'});document.body.append(g);el.style.opacity='.15';
 const d=850/LSPD[LES.spd][1];try{await g.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${(rb.left-ra.left)*.5}px,${(rb.top-ra.top)*.5-40}px) scale(1.15)`,offset:.55},{transform:`translate(${rb.left-ra.left}px,${rb.top-ra.top}px) scale(1)`}],{duration:d,easing:'cubic-bezier(.4,.1,.3,1)'}).finished;}catch(_){}
 g.remove();el.style.opacity='';sfx.add();}
async function lesGo(i){if(!LES)return;const L=LES,tok=++L.tok;if(running){stopFlag=true;stepNext();for(let w=0;w<80&&running;w++)await sleep(50);}if(!LES||tok!==L.tok)return;
 L.i=clamp(i,0,L.steps.length-1);const st=L.steps[L.i];if(st.k!=='quiz')L.quiz=null;
 if(LESSON[L.algo].arm){if(st.k==='run'||st.k==='add'&&st.i===0)armReset();}else{const D=LESSON[L.algo],c={...D.cfg};L.steps.slice(0,L.i+1).forEach(x=>{if(x.k==='set')Object.assign(c,x.cfg);});const ch=c.know!==L.cfg.know;L.cfg=c;if(ch||st.k==='set')newLabMaze();else if(st.k==='run'||st.k==='add'&&st.i===0)labResetRound();}
 loadProgram(st.snap);updateInfo(parse(root));renderLes(st);
 if(st.k==='add')await flyBlock(st);
 if(!LES||tok!==L.tok)return;
 if(st.k==='run'){speed=L.spd===0?0:L.spd===2?2:1;$$('.speed-group button').forEach(x=>x.classList.toggle('on',+x.dataset.s===speed));LDEMO=true;stopFlag=false;
  const done=new Promise(r=>L.runRes=r);runProgram();renderLes(st);const res=await done;LDEMO=false;if(!LES||tok!==L.tok)return;
  if(res&&res.type==='labwin')sfx.star();renderLes(st);}
 if(st.k==='pm'||st.k==='quiz'||st.k==='end')return;
 if(!L.play)return;await sleep(lesDur(st)/LSPD[L.spd][1]);if(LES&&tok===L.tok&&L.play)lesGo(L.i+1);}
$('#lesCard').addEventListener('click',e=>{if(!LES)return;const b=e.target.closest('[data-les],[data-qa]');if(!b)return;sfx.click();
 if(b.dataset.qa!=null){LES.quiz=+b.dataset.qa;const q=LES.steps[LES.i].q;if(LES.quiz===q.a)sfx.star();else sfx.err();renderLes(LES.steps[LES.i]);return;}
 const a=b.dataset.les;if(a==='x')return endLesson(false);
 if(a==='prev')return lesGo(LES.i-1);
 if(a==='next'){if(LES.steps[LES.i].k==='end')return endLesson(true);return lesGo(LES.i+1);}
 if(a==='play'){LES.play=!LES.play;if(LES.play)lesGo(LES.i);else{LES.tok++;renderLes(LES.steps[LES.i]);}}});
$('#lesCard').addEventListener('change',e=>{if(!LES||e.target.dataset.les!=='spd')return;LES.spd=+e.target.value;P.settings.lspd=LES.spd;save();});
$('#algoLesson').onclick=()=>{algoModal.hide();const k=algoSel;if(screen==='game'&&mode==='lab'&&(LL().algo===k||(k==='ada'&&LL().id==='ada'))){setTimeout(()=>startLesson(k),350);return;}
 const i=LABR.findIndex(l=>k==='ada'?l.id==='ada':l.algo===k&&!l.choose);if(i<0)return;openGame('lab',i,{noAlgo:1});setTimeout(()=>startLesson(k),700);};
function renderLesRow(st){const ks=['rastgele','sagel','solel','ada','kisaltma','isaret','flood'];
 $('#lesRow').innerHTML=ks.map((k,j)=>{const A=ALGO[k],done=st.lessons&&st.lessons[k];return `<button class="les-chip${done?' done':''}" data-lk="${k}" style="--ac:${A.c}"><span class="lc-n">${done?'<i class="bi bi-check-lg"></i>':j+1}</span><i class="bi ${A.ic}"></i> ${A.n}</button>`;}).join('');}
$('#lesRow').addEventListener('click',e=>{const b=e.target.closest('[data-lk]');if(!b)return;if(!S()){openProfiles();return;}sfx.click();algoSel=b.dataset.lk;$('#algoLesson').click();});

/* ================= Karar zamanı ================= */
const chooseModal=new bootstrap.Modal('#chooseModal');
function openChoose(){const L=LL(),C=L.choose;$('#chTitle').textContent=L.title;$('#chSit').innerHTML=C.sit.map(([ic,t])=>`<li><i class="bi ${ic}"></i><span>${t}</span></li>`).join('');
 $('#chOpts').innerHTML=C.opts.map(k=>{const A=ALGO[k];return `<button class="ch-opt${LS.choice===k?' on':''}" data-ch="${k}" style="--ac:${A.c}"><span class="ch-ic"><i class="bi ${A.ic}"></i></span><span class="flex-grow-1 text-start"><b>${A.n}</b><small class="d-block"><span class="text-success">+</span> ${A.plus[0]}</small><small class="d-block"><span class="text-danger">−</span> ${A.minus[0]||'—'}</small></span></button>`;}).join('');
 chFeedback();chooseModal.show();}
function chFeedback(){const L=LL(),C=L.choose,k=LS.choice;const box=$('#chFb');if(!k){box.innerHTML='<span class="text-body-secondary">Durumu oku, sonra bir algoritma seç.</span>';$('#chGo').disabled=true;return;}
 const good=C.good.includes(k);box.innerHTML=`<div class="ch-fb ${good?'ok':'no'}"><b>${good?'✓ İyi seçim!':'✗ Bu seçim riskli.'}</b> ${C.fb[k]}</div>`;$('#chGo').disabled=false;$('#chGo').innerHTML=good?'<i class="bi bi-play-fill"></i> Bu algoritmayla başla':'<i class="bi bi-exclamation-triangle"></i> Yine de dene';}
$('#chOpts').addEventListener('click',e=>{const b=e.target.closest('[data-ch]');if(!b)return;sfx.click();LS.choice=b.dataset.ch;if(LS.firstGood==null)LS.firstGood=LL().choose.good.includes(LS.choice);$$('#chOpts .ch-opt').forEach(x=>x.classList.toggle('on',x===b));chFeedback();});
$('#chGo').onclick=()=>{chooseModal.hide();sfx.click();renderLabCard();const A=ALGO[LS.choice];setStatus('info',`Seçimin: <b>${escH(A.n)}</b>. Şimdi bu algoritmayı bloklarla yaz ve Çalıştır’a bas. Kuralları unuttuysan <b>Algoritma</b> düğmesine bak.`);};
$('#chLearn').onclick=()=>{chooseModal.hide();setTimeout(()=>openAlgo(LS.choice||'sagel'),350);};


/* ================= Algoritma sınavı ================= */
const QPOOL=[
 {q:'Sağ el kuralında robot her karede İLK olarak hangi yöne bakar?',o:['Önüne','Sağına','Soluna','Arkasına'],a:1,e:'Sağ el kuralının sırası: sağ, ön, sol, geri. İlk bakılan yön sağdır.'},
 {q:'Sol el kuralında robotun önü, sağı ve solu kapalıysa ne yapar?',o:['Durur','Rastgele döner','Geri döner','Sağa döner'],a:2,e:'Hiçbir yön açık değilse robot çıkmaz sokaktadır ve geri döner.'},
 {q:'Duvar takibi (sağ/sol el) hangi labirentte hedefe ulaşamaz?',o:['Duvarları birbirine bağlı labirentte','Hedef, dış duvarlara bağlı olmayan bir adanın içindeyse','Küçük labirentte','Hiç çıkmazı olmayan labirentte'],a:1,e:'Duvar takipçisi dış duvarlara bağlı duvarları izler; adanın içine hiç girmez.'},
 {q:'Şaşkın Fare (rastgele yürüyüş) algoritmasının en büyük zayıf yanı nedir?',o:['Çok sensör gerektirmesi','Hiçbir şey hatırlamadığı için çok dolaşması','Sadece küçük labirentlerde çalışması','En kısa yolu bulması'],a:1,e:'Rastgele seçtiği için aynı koridorlardan defalarca geçer; ne zaman varacağı şansa bağlıdır.'},
 {q:'İşaret bırakan robot her karede hangi yolu seçer?',o:['En çok işaretli yolu','En az işaretli yolu','Hep sağdaki yolu','Hep düz yolu'],a:1,e:'En az işaretli yol, robotun daha önce gitmediği (ya da az gittiği) yoldur.'},
 {q:'İşaret bırakan robot neden ada tuzağına takılmaz?',o:['Daha hızlı olduğu için','Gittiği yerleri hatırladığı için','Daha çok sensörü olduğu için','Duvarları kırabildiği için'],a:1,e:'İşaretler sayesinde gezmediği yerleri tercih eder; bu yüzden adanın içine de girer.'},
 {q:'Taşkın doldurmada hedef karesine hangi sayı yazılır?',o:['1','10','0','En büyük sayı'],a:2,e:'Hedef karenin hedefe uzaklığı 0’dır; komşularına 1, onların komşularına 2 yazılır.'},
 {q:'Taşkın doldurma algoritmasında robot hangi kareye ilerler?',o:['Sayısı en büyük olana','Sayısı en küçük olana','Rastgele birine','İşaretsiz olana'],a:1,e:'Robot hep daha küçük sayıya gider; su yokuş aşağı akar gibi hedefe ulaşır.'},
 {q:'Haritayı bilmeyen Micromouse robotu, sayıları doğru hesaplamak için her karede ne yapar?',o:['Zar atar','Duvarları ölçer ve sayıları günceller','Geri döner','İşaret bırakır'],a:1,e:'Bilmediği duvarları yokmuş sayar; yeni duvar görünce sayıları yeniden hesaplar.'},
 {q:'Hangi algoritma her zaman EN KISA yolu bulur (harita biliniyorsa)?',o:['Sağ el kuralı','Şaşkın Fare','Taşkın doldurma','Sol el kuralı'],a:2,e:'Taşkın doldurmanın sayıları hedefe en kısa uzaklığı gösterir.'},
 {q:'Yol kısaltmada B harfi ne anlama gelir?',o:['Başla','Bitir','Geri dönme (çıkmaz)','Büyük kavşak'],a:2,e:'B (back), robotun çıkmaza girip geri döndüğü yeri gösterir.'},
 {q:'Yol kısaltmada “LBR” üçlüsü neye dönüşür?',o:['L','S','R','B'],a:3,e:'Sola girip çıkmazdan dönüp sağa gitmek, o kavşakta geri dönmekle aynıdır: LBR → B.'},
 {q:'Yol kısaltmada “LBL” üçlüsü neye dönüşür?',o:['S','L','R','B'],a:0,e:'Sola girip dönüp tekrar sola gitmek, kavşaktan düz geçmekle aynıdır: LBL → S.'},
 {q:'Micromouse yarışmalarında robotlar genellikle hangi sırayla koşar?',o:['Önce hız turu, sonra keşif turu','Önce keşif turu, sonra hız turu','Sadece hız turu','Rastgele turlar'],a:1,e:'Robot önce labirenti keşfeder ve öğrenir, sonra öğrendiği en kısa yoldan hız turunu koşar.'},
 {q:'Hafızası olmayan bir robot için en uygun algoritma hangisidir (labirentte ada yoksa)?',o:['İşaret bırakan robot','Taşkın doldurma','Sağ el kuralı','Hiçbiri'],a:2,e:'Duvar takibi hafıza istemez; sadece 3 sensörle duvarları bağlı labirentte hedefi kesin bulur.'},
 {q:'Bir algoritmayı farklı labirentlerde denemek neden önemlidir?',o:['Daha çok puan için','Algoritmanın her durumda çalıştığını görmek için','Robot yorulmasın diye','Gerek yoktur'],a:1,e:'Ezberlenmiş adımlar tek labirentte işe yarar; gerçek algoritma her labirentte çalışmalıdır.'},
 {q:'Sağ el ve sol el kuralı aynı labirentte hep aynı sayıda adım mı atar?',o:['Evet, her zaman','Hayır, labirente göre biri daha kısa olabilir'],a:1,e:'Hangi duvarı izlediklerine göre farklı koridorlara girerler.'},
 {q:'“Hedefe kadar tekrarla” bloğunu neden kullanırız?',o:['Robot sadece bir adım atsın diye','Robot hedefe varana kadar karar vermeye devam etsin diye','Programı yavaşlatmak için','Labirenti çizmek için'],a:1,e:'Labirent her seferinde farklı olduğu için robot hedefe varana kadar her karede karar vermelidir.'}];
let QZ=null;const quizModal=new bootstrap.Modal('#quizModal');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rndI(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
function startQuiz(){if(!S()){openProfiles();return;}QZ={qs:shuffle(QPOOL).slice(0,10).map(q=>{const ord=shuffle(q.o.map((_,j)=>j));return{...q,o:ord.map(j=>q.o[j]),a:ord.indexOf(q.a)};}),i:0,ans:[],ok:0};renderQuiz();quizModal.show();}
function renderQuiz(){const z=QZ,b=$('#quizBody');
 if(z.i>=z.qs.length){finishQuiz();return;}
 const q=z.qs[z.i],a=z.ans[z.i];
 b.innerHTML=`<div class="qz-top"><span>Soru ${z.i+1} / ${z.qs.length}</span><span><i class="bi bi-check-circle-fill text-success"></i> ${z.ok}</span></div><div class="les-bar"><span style="width:${(z.i+(a!=null?1:0))/z.qs.length*100}%"></span></div>
  <div class="qz-q">${q.q}</div><div class="les-q">${q.o.map((o,j)=>`<button data-qz="${j}" class="${a!=null?(j===q.a?'ok':j===a?'no':''):''}"${a!=null?' disabled':''}>${String.fromCharCode(65+j)}) ${o}</button>`).join('')}</div>
  ${a!=null?`<div class="les-exp ${a===q.a?'ok':'no'}">${a===q.a?'✓ Doğru!':'✗ Yanlış.'} ${q.e}</div><div class="text-end mt-2"><button class="btn-run" id="qzNext">${z.i<z.qs.length-1?'Sonraki soru <i class="bi bi-arrow-right"></i>':'Sonucu gör <i class="bi bi-trophy-fill"></i>'}</button></div>`:''}`;}
$('#quizBody').addEventListener('click',e=>{const b=e.target.closest('[data-qz]');if(b&&QZ.ans[QZ.i]==null){const j=+b.dataset.qz,q=QZ.qs[QZ.i];QZ.ans[QZ.i]=j;if(j===q.a){QZ.ok++;sfx.star();}else sfx.err();renderQuiz();return;}
 if(e.target.closest('#qzNext')){sfx.click();QZ.i++;renderQuiz();}});
let quizCard=null;
function finishQuiz(){const st=S(),ok=QZ.ok,n=QZ.qs.length,prev=(st.algoQuiz&&st.algoQuiz.best)||0,gain=Math.max(0,ok-prev)*5;
 st.algoQuiz={best:Math.max(prev,ok),last:ok,date:today()};st.points+=gain;st.flags=st.flags||{};if(ok>=8)st.flags.quiz=1;save();const nb=checkBadges(true);refreshWho();
 const msg=ok===n?'Mükemmel! Bütün algoritmaları çok iyi biliyorsun.':ok>=8?'Harika! Algoritma bilgin çok güçlü.':ok>=5?'İyi gidiyorsun! Yanlış yaptığın konuların derslerine bir göz at.':'Adım adım dersleri izleyip tekrar dene, başarabilirsin!';
 quizCard=makeQuizCard(st.name,ok,n,msg);sfx[ok>=8?'win':'star']();if(ok>=8)setTimeout(confetti,200);
 $('#quizBody').innerHTML=`<div class="text-center"><img src="${quizCard}" alt="Sonuç kartı" class="qz-card"><div class="mt-2 fw-bold">${gain?`<i class="bi bi-coin text-warning"></i> +${gain} puan · `:''}En iyi sonucun: ${st.algoQuiz.best} / ${n}</div>
  ${nb.length?'<div class="win-badges mt-2">'+nb.map(b=>`<span class="wb" style="--bc:${b.c}"><i class="bi ${b.ic}"></i> ${escH(b.n)}</span>`).join('')+'</div>':''}
  <details class="qz-rev mt-2 text-start"><summary>Cevaplarımı gör</summary>${QZ.qs.map((q,i)=>`<div class="${QZ.ans[i]===q.a?'ok':'no'}"><b>${i+1}.</b> ${q.q}<br><small>${QZ.ans[i]===q.a?'✓':'✗'} Doğru cevap: ${q.o[q.a]}</small></div>`).join('')}</details>
  <div class="d-flex gap-2 justify-content-center mt-3 flex-wrap"><button class="btn-soft" id="qzAgain"><i class="bi bi-arrow-repeat"></i> Tekrar çöz</button><button class="btn-run" id="qzDl"><i class="bi bi-download"></i> Sonuç kartını indir</button></div><div class="small text-body-secondary mt-1" id="qzNote"></div></div>`;
 $('#qzAgain').onclick=()=>{sfx.click();startQuiz();};
 $('#qzDl').onclick=async()=>{const fn=`Algoritma Sinavi ${st.name.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'BlokKod'}.png`;
  if(DL){try{const bin=atob(quizCard.split(',')[1]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);await DL.save({filename:fn,data:new Blob([u8],{type:'image/png'})});$('#qzNote').textContent='Kart kaydedildi.';}catch(e){$('#qzNote').textContent='Kaydedilemedi. Görsele basılı tutup kaydedebilirsin.';}return;}
  const a=document.createElement('a');a.href=quizCard;a.download=fn;document.body.append(a);a.click();a.remove();};
 renderHome();}
function makeQuizCard(name,ok,n,msg){const c=document.createElement('canvas'),w=1000,h=620;c.width=w;c.height=h;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0d9488');g.addColorStop(1,'#4f46e5');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.globalAlpha=.08;x.fillStyle='#fff';for(let i=0;i<12;i++)for(let j=0;j<8;j++)if((i*7+j*3)%4===0)x.fillRect(i*90,j*82,80,72);x.globalAlpha=1;
 x.fillStyle='#fff';rr(x,40,40,w-80,h-80,34);x.fill();
 x.fillStyle='#0d9488';x.font='900 30px Nunito,system-ui,sans-serif';x.textAlign='center';x.fillText('ALGORİTMA SINAVI · SONUÇ KARTI',w/2,110);
 x.fillStyle='#0f172a';x.font='900 52px Nunito,system-ui,sans-serif';x.fillText(name,w/2,190);
 const pct=ok/n,cx=w/2,cy=320,r=82;x.lineWidth=20;x.strokeStyle='#e2e8f0';x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.stroke();
 x.strokeStyle=pct>=.8?'#16a34a':pct>=.5?'#f59e0b':'#ef4444';x.lineCap='round';x.beginPath();x.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(.01,pct));x.stroke();
 x.fillStyle='#0f172a';x.font='900 56px Nunito,system-ui,sans-serif';x.fillText(`${ok}/${n}`,cx,cy+20);
 const stars=ok>=9?3:ok>=7?2:ok>=5?1:0;x.font='900 44px Nunito,sans-serif';for(let i=0;i<3;i++){x.fillStyle=i<stars?'#f59e0b':'#e2e8f0';x.fillText('★',cx-60+i*60,cy+r+70);}
 x.fillStyle='#334155';x.font='700 26px Nunito,system-ui,sans-serif';x.fillText(msg,w/2,cy+r+120);
 x.fillStyle='#64748b';x.font='700 20px Nunito,system-ui,sans-serif';x.fillText(`Labirent Çözen Robot · BlokKod Atölyesi · ${today()}`,w/2,h-62);
 return c.toDataURL('image/png');}
$('#btnQuiz').onclick=()=>{sfx.click();startQuiz();};
/* ================= Çalışma kâğıtları ================= */
const WSHEETS=[['1-saskin-fare','Şaşkın Fare','rastgele'],['2-sag-el-kurali','Sağ El Kuralı','sagel'],['3-sag-el-sol-el','Sağ El mi, Sol El mi?','solel'],['4-ada-tuzagi','Ada Tuzağı','ada'],['5-yol-kisaltma','Yol Kısaltma','kisaltma'],['6-isaret-birakan-robot','İşaret Bırakan Robot','isaret'],['7-taskin-doldurma','Taşkın Doldurma','flood']];
const wsModal=new bootstrap.Modal('#wsModal');
$('#wsList').innerHTML=WSHEETS.map(([f,t,k])=>{const A=ALGO[k];return `<div class="ws-item" style="--ac:${A.c}"><span class="ch-ic"><i class="bi ${A.ic}"></i></span><div class="flex-grow-1"><b>${t}</b><small class="d-block text-body-secondary">1 etkinlik sayfası + 1 cevap anahtarı</small></div><button class="btn-soft" data-ws="${f}"><i class="bi bi-file-earmark-pdf-fill text-danger"></i> PDF</button></div>`;}).join('')+`<div class="ws-item all"><span class="ch-ic" style="background:#0f172a"><i class="bi bi-collection-fill"></i></span><div class="flex-grow-1"><b>Hepsi bir arada</b><small class="d-block text-body-secondary">7 etkinlik + 7 cevap anahtarı (14 sayfa)</small></div><button class="btn-run" data-ws="tum-calisma-kagitlari"><i class="bi bi-download"></i> PDF</button></div>`;
$('#wsList').addEventListener('click',async e=>{const b=e.target.closest('[data-ws]');if(!b)return;sfx.click();const url=`calisma-kagitlari/${b.dataset.ws}.pdf`,fn=b.dataset.ws+'.pdf';
 if(DL){try{const r=await fetch(url);if(!r.ok)throw 0;await DL.save({filename:fn,data:await r.blob()});$('#wsNote').textContent=fn+' kaydedildi.';}catch(err){$('#wsNote').textContent='İndirilemedi. Dosya uygulama klasöründeki “calisma-kagitlari” içinde.';}return;}
 const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.download=fn;document.body.append(a);a.click();a.remove();});
$('#btnWs').onclick=()=>{sfx.click();$('#wsNote').textContent='';wsModal.show();};


/* ================= Robot El (robotik kol) ================= */
/* --- durum --- */
let A=null,armPadOn=false,armPadBase=null;
const AT=()=>ARMT[cur];
function armReset(){const L=AT(),W=L.W;let q=W.queue;if(q==='rb4'){do{q=[0,1,2,3].map(()=>Math.random()<.5?'kirmizi':'mavi');}while(new Set(q).size<2);}
 A={W:{...W,bins:(W.bins||[]).map(b=>{const[x,y]=polar(b.deg,b.r);return{...b,x,y};})},j:{taban:90,omuz:90,dirsek:90,bilek:90,bdon:90},grip:0,cubes:(W.cubes||[]).map((c,i)=>({id:i,x:c.x,y:c.y,z:2,c:c.c})),held:null,crashed:false,msg:'',queue:q?[...q]:null,starHit:false,tHit:0,flash:0,trail:[]};
 if(A.queue)armSpawn(true);renderArmCard();draw();}
function armSpawn(now){if(!A.queue||!A.queue.length)return;const p=A.W.pad;if(A.cubes.some(c=>!c.held&&Math.hypot(c.x-p.x,c.y-p.y)<3))return;const c={id:A.cubes.length,x:p.x,y:p.y,z:2,c:A.queue.shift(),slide:now?0:1};A.cubes.push(c);if(!now)tween(450,e=>{c.slide=1-e;});}
const armSpd=()=>[.55,1,2.2][speed]*(LES&&LES.spd!=null?LSPD[LES.spd][1]:1);
function armTip(){return armFK(A.j).tip;}
function armCheck(){const F=armFK(A.j),[p0,p1,p2,p3]=F.pts,t=p3,W=A.W;
 if(p1.z<1||p2.z<1)return'Kol masaya çarptı! Omuz ya da dirsek fazla aşağı indi.';
 if(t.z<.6)return'Kıskaç masaya çarptı! Ucu masanın altına indiremezsin.';
 if(A.held&&A.held.z<1.7)return'Tuttuğun küp masaya sürtündü. Önce biraz yükselt.';
 for(const c of A.cubes){if(c===A.held||c.bin!=null)continue;if(A.grip>50&&Math.hypot(t.x-c.x,t.y-c.y,t.z-c.z)<2.3)return'Kapalı kıskaç küpe çarptı! Küpün üstüne inmeden önce kıskacı aç.';
  if(Math.hypot(p2.x-c.x,p2.y-c.y)<2.4&&p2.z<c.z+2.5)return'Kolun bileği bir küpe çarptı!';}
 if(W.wall){const{a,b,h}=W.wall,seg=(p)=>{const vx=b[0]-a[0],vy=b[1]-a[1],t2=clamp(((p.x-a[0])*vx+(p.y-a[1])*vy)/(vx*vx+vy*vy),0,1);return Math.hypot(p.x-a[0]-vx*t2,p.y-a[1]-vy*t2);};
  const pts=[t,p2,A.held&&{x:A.held.x,y:A.held.y,z:A.held.z-2}].filter(Boolean);for(const p of pts)if(seg(p)<2.2&&p.z<h)return'Duvara çarptı! Önce kolu duvardan yükseğe kaldır, sonra döndür.';}
 return null;}
function armFollow(){if(A.held){const t=armTip();A.held.x=t.x;A.held.y=t.y;A.held.z=t.z;}
 const t=armTip();if(A.W.star&&Math.hypot(t.x-A.W.star.x,t.y-A.W.star.y,t.z-A.W.star.z)<1.8&&!A.starHit){A.starHit=true;sfx.star();}
 if(A.W.tgts&&A.tHit<A.W.tgts.length){const g=A.W.tgts[A.tHit];if(Math.hypot(t.x-g[0],t.y-g[1],t.z-g[2])<1.6){A.tHit++;sfx.star();A.flash=1;}}}
function armCrash(msg){A.crashed=true;A.msg=msg;sfx.err();draw();throw{type:'acrash',msg};}
async function armMove(to){const from={...A.j},keys=Object.keys(to),mx=Math.max(1,...keys.map(k=>Math.abs(to[k]-from[k])));let bad=null;sfx.move&&sfx.move();
 await tween(Math.max(260,mx*13)/armSpd(),e=>{if(bad)return;keys.forEach(k=>A.j[k]=from[k]+(to[k]-from[k])*e);armFollow();bad=armCheck();renderArmCard();});
 if(bad)armCrash(bad);if(stopFlag)throw{type:'stop'};}
async function armGrip(on){const g0=A.grip;let g1=on?100:0;
 if(on&&!A.held){const t=armTip(),c=A.cubes.filter(c=>c.bin==null).find(c=>Math.hypot(t.x-c.x,t.y-c.y,t.z-c.z)<2.8);
  if(c){g1=58;await tween(380/armSpd(),e=>A.grip=g0+(g1-g0)*e);A.held=c;c.x=t.x;c.y=t.y;c.z=t.z;sfx.pen();renderArmCard();return;}}
 if(!on&&A.held){const c=A.held;A.held=null;await tween(300/armSpd(),e=>A.grip=g0+(0-g0)*e);await armDrop(c);armSpawn();renderArmCard();return;}
 await tween(330/armSpd(),e=>A.grip=g0+(g1-g0)*e);sfx.click();renderArmCard();}
async function armDrop(c){let top=0,sx=c.x,sy=c.y,bin=null;
 A.W.bins.forEach((b,i)=>{if(Math.abs(c.x-b.x)<6.2&&Math.abs(c.y-b.y)<6.2)bin=i;});
 if(bin!=null){const n=A.cubes.filter(q=>q.bin===bin).length,b=A.W.bins[bin];sx=b.x+((n%2)?2.4:-2.4);sy=b.y+((n>>1)%2?2.4:-2.4);top=n>=4?4:0;}
 else A.cubes.forEach(q=>{if(q===c||q.bin!=null)return;if(Math.hypot(q.x-c.x,q.y-c.y)<3.2&&q.z+2>top-0.01){top=q.z+2;sx=q.x;sy=q.y;}});
 const z0=c.z,x0=c.x,y0=c.y,z1=top+2;await tween(Math.max(160,(z0-z1)*30)/armSpd(),e=>{c.z=z0+(z1-z0)*e*e;c.x=x0+(sx-x0)*e;c.y=y0+(sy-y0)*e;});c.z=z1;c.x=sx;c.y=sy;c.bin=bin;sfx.click();}
async function armExec(n){switch(n.t){
 case 'ajoint':{const k=n.jt||'taban',v=clamp(n.n??90,...AJR[k]);await armMove({[k]:v});break;}
 case 'ajrel':{const k=n.jt||'taban',v=A.j[k]+(n.n??15);if(v<AJR[k][0]||v>AJR[k][1])armCrash(`${AJN[k]} ${Math.round(v)}° olamaz: sınır ${AJR[k][0]}°–${AJR[k][1]}°.`);await armMove({[k]:v});break;}
 case 'ahome':await armMove({taban:90,omuz:90,dirsek:90,bilek:90,bdon:90});break;
 case 'alift':{const t=armTip();if(Math.hypot(t.x,t.y)<3){await armMove({omuz:90,dirsek:90,bilek:90});break;}const r=armIK(t.x,t.y,20);if(r.err)armCrash('Kol bu konumdan yukarı kalkamıyor: '+r.err);await armMove({omuz:r.j.omuz,dirsek:r.j.dirsek,bilek:r.j.bilek});break;}
 case 'agrip':await armGrip(!!n.on);break;
 case 'agoto':{const r=armIK(n.x??0,n.y??20,n.z??10);if(r.err)armCrash(`(${n.x}, ${n.y}, ${n.z}) noktası: ${r.err}`);await armMove(r.j);break;}}}
async function armRun(ns){armReset();await sleep(150);try{await exec(ns);return{type:'end'};}catch(e){if(e&&e.type)return e;throw e;}}
function armResult(res,ns){const L=AT();updateInfo(ns);
 if(LES&&LES.runRes){const r=LES.runRes;LES.runRes=null;r(res);return;}
 if(res.type==='stop'){setStatus('info','Program durduruldu.');return;}
 if(res.type==='acrash'){setStatus('err',escH(res.msg));flagError(null);showFail('Dikkat!',escH(res.msg)+'<ul><li><b>Elle kontrol</b> ile pozu dene, sonra koda ekle.</li><li>Kolu taşırken önce <b>Kolu kaldır</b> bloğuyla yukarı kaldırmak güvenlidir.</li></ul>');return;}
 if(res.type==='empty'){setStatus('err','Döngünün içi boş!');flagError(res.el);return;}
 if(L.free){setStatus('ok','Program bitti. Serbest atölyede istediğin kadar dene!');return;}
 const cl=L.ck(A),ok=cl.length&&cl.every(c=>c[1]);
 if(ok){const c=countBlocks(ns),a=award('k'+L.id,L.pts,starsFor(c,L.best));sfx.win();setStatus('ok','Görev tamam!');
  showWin(a,'Robot kol başardı!',`${escH(L.title)} görevini ${c} blokla tamamladın.`+(a.ans?' (Cevabı gördüğün için en fazla 1 yıldız.)':''));return;}
 const miss=cl.filter(c=>!c[1]).map(c=>c[0]);setStatus('err','Görev tamamlanmadı. Eksik: '+miss.map(escH).join(' · '));flagError(null);
 const t=armTip(),tips=[];if(L.W.star)tips.push(`Kolun ucu şu an ileri ${t.r.toFixed(1)} cm, yükseklik ${t.z.toFixed(1)} cm. Yıldız ileri ${UZP.r.toFixed(1)} cm, yükseklik ${UZP.z.toFixed(1)} cm.`);
 if(A.held)tips.push('Küp hâlâ kıskaçta: bırakmak için <b>Kıskacı aç</b>.');if(L.W.cubes&&!A.held&&A.cubes.every(c=>Math.abs(c.z-2)<.1&&c.bin==null)&&/tut/i.test(miss[0]))tips.push('Kıskacın ucu küpün ortasına gelmeli; sonra kıskacı kapat.');
 if(L.W.queue)tips.push(`Kalan küp: ${A.queue.length+A.cubes.filter(c=>c.bin==null).length}. Döngü sayısı yeterli mi?`);
 showFail('Az kaldı!',`Eksik: <b>${escH(miss[0])}</b>`+(tips.length?'<ul>'+tips.map(x=>`<li>${x}</li>`).join('')+'</ul>':''));}
function renderArmCard(){const box=$('#armCard');if(mode!=='arm'||screen!=='game'||!A){box.classList.add('d-none');return;}box.classList.remove('d-none');const t=armTip(),j=A.j,L=AT();
 let h=['taban','omuz','dirsek','bilek'].map(k=>`<span class="tl"><b>${AJN[k]}</b> ${Math.round(j[k])}°</span>`).join('')+`<span class="tl"><i class="bi bi-hand-index"></i> ${A.grip>50?'Kapalı':'Açık'}</span><span class="tl"><i class="bi bi-crosshair"></i> x ${t.x.toFixed(0)} · y ${t.y.toFixed(0)} · z ${t.z.toFixed(0)}</span>`;
 h+=`<span class="tl"><i class="bi bi-palette"></i> ${A.held?`<span class="adot" style="background:${ACOL[A.held.c][1]}"></span>${ACOL[A.held.c][0]}`:'Küp yok'}</span>`;
 if(L.W.tgts)h+=`<span class="tl"><i class="bi bi-bullseye"></i> Hedef ${A.tHit}/${L.W.tgts.length}</span>`;
 if(L.W.queue)h+=`<span class="tl"><i class="bi bi-box-seam"></i> Kutuda ${A.cubes.filter(c=>c.bin!=null).length}</span>`;
 h+=`<button class="race-chip${armPadOn?' on':''}" data-armpad style="--rc:#ea580c"><i class="bi bi-sliders"></i> Elle kontrol</button>`;box.innerHTML=h;
 if(armPadOn)renderArmPad();}
$('#armCard').addEventListener('click',e=>{if(!e.target.closest('[data-armpad]')||running)return;sfx.click();armPadOn=!armPadOn;if(armPadOn){armPadBase={...A.j,grip:A.grip>50};}$('#armPad').classList.toggle('d-none',!armPadOn);renderArmCard();sizeCanvas();});
function renderArmPad(){const p=$('#armPad');if(p._live)return updArmPad();p._live=true;
 p.innerHTML=`<div class="ap-h"><b><i class="bi bi-sliders"></i> Elle kontrol</b><small>Kaydırıcılarla kolu oynat, beğendiğin pozu koda ekle.</small></div>`+['taban','omuz','dirsek','bilek','bdon'].map(k=>`<label class="ap-row"><span>${AJN[k]}</span><input type="range" min="${AJR[k][0]}" max="${AJR[k][1]}" step="1" data-aj="${k}"><b data-av="${k}"></b></label>`).join('')+
 `<div class="ap-btns"><button class="btn-soft" data-ap="grip"><i class="bi bi-hand-index"></i> <span>Kıskaç</span></button><button class="btn-soft" data-ap="home"><i class="bi bi-house"></i> Başlangıç</button><button class="btn-soft" data-ap="reset"><i class="bi bi-arrow-counterclockwise"></i> Sıfırla</button><button class="btn-run" data-ap="add"><i class="bi bi-plus-lg"></i> Koda ekle</button></div><div class="ap-warn" id="apWarn"></div>`;updArmPad();}
function updArmPad(){$$('#armPad [data-aj]').forEach(i=>{const k=i.dataset.aj;if(document.activeElement!==i)i.value=Math.round(A.j[k]);$(`#armPad [data-av="${k}"]`).textContent=Math.round(A.j[k])+'°';});const g=$('#armPad [data-ap="grip"] span');if(g)g.textContent=A.grip>50?'Kıskacı aç':'Kıskacı kapat';}
$('#armPad').addEventListener('input',e=>{const k=e.target.dataset.aj;if(!k||running)return;A.j[k]=+e.target.value;armFollow();const bad=armCheck();$('#apWarn').textContent=bad?'⚠ '+bad:'';$('#apWarn').classList.toggle('on',!!bad);renderArmCard();draw();});
$('#armPad').addEventListener('click',async e=>{const b=e.target.closest('[data-ap]');if(!b||running)return;sfx.click();const a=b.dataset.ap;
 if(a==='grip'){try{await armGrip(A.grip<=50);}catch(_){}}
 if(a==='home'){A.j.omuz=A.j.dirsek=A.j.bilek=90;armFollow();}
 if(a==='reset'){armReset();armPadBase={...A.j,grip:false};}
 if(a==='add'){const B=armPadBase||{},add=[];if(armCheck()){setStatus('err','Bu poz çarpışmalı; önce düzelt.');return;}
  ['dirsek','bilek','omuz','taban','bdon'].forEach(k=>{if(Math.round(A.j[k])!==Math.round(B[k]??-1))add.push(xj(k,Math.round(A.j[k])));});
  if((A.grip>50)!==!!B.grip)add.push(xg(A.grip>50?1:0));
  if(!add.length){setStatus('info','Değişen eklem yok. Önce kaydırıcılarla kolu oynat.');return;}
  const slot=activeSlot||root;add.forEach(s=>{const el=makeBlock(s);slot.appendChild(el);el.classList.add('les-new');});changed();sfx.add();armPadBase={...A.j,grip:A.grip>50};
  setStatus('ok',`${add.length} blok koda eklendi.`);}
 renderArmCard();draw();});

/* --- 2B çizim: üstten ve yandan görünüm --- */
function drawArm(){if(!A)return;stageBg();applyView();const d=FIT.dpr,th=TH(),c=ctx,x0=FIT.x*d,y0=FIT.y*d,w=FIT.w*d,h=FIT.h*d,side=w/h>1.15,g=10*d;
 const R1=side?[x0,y0,w*.54-g/2,h]:[x0,y0,w,h*.56-g/2],R2=side?[x0+w*.54+g/2,y0,w*.46-g/2,h]:[x0,y0+h*.56+g/2,w,h*.44-g/2];
 const card=(r,t)=>{c.fillStyle=th.dark?'rgba(15,23,42,.55)':'rgba(255,255,255,.78)';rr(c,r[0],r[1],r[2],r[3],14*d);c.fill();c.strokeStyle=th.dark?'rgba(148,163,184,.3)':'rgba(15,23,42,.12)';c.lineWidth=1.5*d;c.stroke();c.fillStyle=th.dark?'#cbd5e1':'#475569';c.font=F2(900,12*d);c.textAlign='left';c.fillText(t,r[0]+12*d,r[1]+20*d);};
 card(R1,'ÜSTTEN GÖRÜNÜM');card(R2,R2[2]>330*d?'YANDAN GÖRÜNÜM (kolun düzlemi)':'YANDAN GÖRÜNÜM');
 /* üstten */
 {const r=R1,wx0=-40,wx1=40,wy0=-6,wy1=40,k=Math.min((r[2]-24*d)/(wx1-wx0),(r[3]-44*d)/(wy1-wy0)),ox=r[0]+r[2]/2-(wx0+wx1)/2*k,oy=r[1]+30*d+(r[3]-36*d)/2+(wy0+wy1)/2*k,X=x=>ox+x*k,Y=y=>oy-y*k;
  c.save();c.beginPath();c.rect(r[0],r[1]+26*d,r[2],r[3]-26*d);c.clip();
  c.strokeStyle=th.dark?'rgba(148,163,184,.12)':'rgba(15,23,42,.06)';c.lineWidth=1;for(let x=-40;x<=40;x+=5){c.beginPath();c.moveTo(X(x),Y(wy0));c.lineTo(X(x),Y(wy1));c.stroke();}for(let y=-5;y<=40;y+=5){c.beginPath();c.moveTo(X(wx0),Y(y));c.lineTo(X(wx1),Y(y));c.stroke();}
  c.strokeStyle=th.dark?'rgba(203,213,225,.45)':'rgba(71,85,105,.4)';c.lineWidth=1.2*d;c.beginPath();c.arc(X(0),Y(0),33*k,Math.PI,2*Math.PI);c.stroke();
  c.font=F2(800,10*d);c.textAlign='center';c.fillStyle=th.dark?'#94a3b8':'#64748b';for(let a=0;a<=180;a+=30){const[px,py]=polar(a,36.5);c.fillText(a+'°',X(px),Y(py)+4*d);const[qx,qy]=polar(a,33),[sx,sy]=polar(a,31.5);c.beginPath();c.moveTo(X(qx),Y(qy));c.lineTo(X(sx),Y(sy));c.stroke();}
  const W=A.W;if(W.mark!=null){const[mx,my]=polar(W.mark,33);c.strokeStyle='#eab308';c.lineWidth=3*d;c.setLineDash([8*d,6*d]);c.beginPath();c.moveTo(X(0),Y(0));c.lineTo(X(mx),Y(my));c.stroke();c.setLineDash([]);c.fillStyle='#ca8a04';c.font=F2(900,13*d);c.fillText(W.mark+'° hedef',X(mx*.75),Y(my*.75)-8*d);}
  if(W.pad){c.fillStyle=th.dark?'#334155':'#cbd5e1';rr(c,X(W.pad.x-3.5),Y(W.pad.y+16),7*k,14*k,3*d);c.fill();c.strokeStyle='#64748b';c.lineWidth=1;for(let i=0;i<6;i++){const yy=W.pad.y+16-i*2.4-((performance.now()/400)%1)*2.4*(running?1:0);c.beginPath();c.moveTo(X(W.pad.x-3.5),Y(yy));c.lineTo(X(W.pad.x+3.5),Y(yy));c.stroke();}c.fillStyle=th.dark?'#94a3b8':'#475569';c.font=F2(800,10*d);c.fillText('BANT',X(W.pad.x),Y(W.pad.y+17.5));}
  (A.W.bins||[]).forEach(b=>{c.fillStyle=ACOL[b.c][1]+'30';c.strokeStyle=ACOL[b.c][1];c.lineWidth=2.5*d;rr(c,X(b.x-6),Y(b.y+6),12*k,12*k,4*d);c.fill();c.stroke();c.fillStyle=ACOL[b.c][1];c.font=F2(900,10*d);c.fillText('KUTU',X(b.x),Y(b.y-7.6));});
  if(W.spot){c.strokeStyle='#16a34a';c.lineWidth=2.5*d;c.setLineDash([5*d,4*d]);c.beginPath();c.arc(X(W.spot.x),Y(W.spot.y),3.2*k,0,7);c.stroke();c.setLineDash([]);c.fillStyle='#15803d';c.font=F2(900,10*d);c.fillText('KULE',X(W.spot.x),Y(W.spot.y-4.6));}
  if(W.wall){c.strokeStyle='#57534e';c.lineCap='round';c.lineWidth=2.4*k;c.beginPath();c.moveTo(X(W.wall.a[0]),Y(W.wall.a[1]));c.lineTo(X(W.wall.b[0]),Y(W.wall.b[1]));c.stroke();c.lineCap='butt';c.fillStyle='#44403c';c.font=F2(900,10*d);c.fillText('DUVAR '+W.wall.h+' cm',X(W.wall.b[0])-10*d,Y(W.wall.b[1])-8*d);}
  if(W.tgts)W.tgts.forEach((g2,i)=>{const hit=i<A.tHit;c.fillStyle=hit?'#16a34a':'#ef4444';c.beginPath();c.arc(X(g2[0]),Y(g2[1]),1.6*k,0,7);c.fill();c.fillStyle='#fff';c.font=F2(900,10*d);c.fillText(i+1,X(g2[0]),Y(g2[1])+3.5*d);c.fillStyle=th.dark?'#e2e8f0':'#334155';c.fillText(`(${g2[0]}, ${g2[1]}, ${g2[2]})`,X(g2[0]),Y(g2[1])-2.4*k);});
  if(W.star){c.fillStyle=A.starHit?'#16a34a':'#f59e0b';starPath(c,X(W.star.x),Y(W.star.y),1.8*k,.8*k);c.fill();}
  const cubes=[...A.cubes].sort((a,b)=>a.z-b.z);cubes.forEach(q=>{if(q===A.held)return;const sl=(q.slide||0)*12,s2=2*k;c.fillStyle='rgba(0,0,0,.18)';c.fillRect(X(q.x)-s2+2*d,Y(q.y+sl)-s2+3*d,2*s2,2*s2);c.fillStyle=ACOL[q.c][1];rr(c,X(q.x)-s2,Y(q.y+sl)-s2,2*s2,2*s2,3*d);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1;c.stroke();if(q.z>2.5){c.fillStyle='#fff';c.font=F2(900,9*d);c.fillText(Math.round((q.z+2)/4),X(q.x),Y(q.y)+3*d);}});
  const F=armFK(A.j),P=F.pts;c.lineCap='round';c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=3.2*k;c.beginPath();c.moveTo(X(0)+3*d,Y(0)+4*d);P.forEach(p=>c.lineTo(X(p.x)+3*d,Y(p.y)+4*d));c.stroke();
  [[0,1,'#ea580c',3*k],[1,2,'#f97316',2.6*k],[2,3,'#fb923c',1.8*k]].forEach(([a,b,col,lw])=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(X(P[a].x),Y(P[a].y));c.lineTo(X(P[b].x),Y(P[b].y));c.stroke();});
  c.fillStyle='#c2410c';c.beginPath();c.arc(X(0),Y(0),5*k,0,7);c.fill();c.fillStyle='#fdba74';c.beginPath();c.arc(X(0),Y(0),2.2*k,0,7);c.fill();
  [P[1],P[2]].forEach(p=>{c.fillStyle='#1f2937';c.beginPath();c.arc(X(p.x),Y(p.y),1.3*k,0,7);c.fill();});
  const b=dr(A.j.taban),gw=(2.6-A.grip/100*1.5),nx=-Math.sin(b),ny=Math.cos(b),tp=P[3];c.strokeStyle='#e5e7eb';c.lineWidth=.9*k;[-1,1].forEach(s=>{c.beginPath();c.moveTo(X(tp.x+nx*gw*s-Math.cos(b)*1.5),Y(tp.y+ny*gw*s-Math.sin(b)*1.5));c.lineTo(X(tp.x+nx*gw*s+Math.cos(b)*1.2),Y(tp.y+ny*gw*s+Math.sin(b)*1.2));c.stroke();});
  if(A.held){const s2=2*k,q=A.held;c.fillStyle=ACOL[q.c][1];rr(c,X(q.x)-s2,Y(q.y)-s2,2*s2,2*s2,3*d);c.fill();c.strokeStyle='#fff';c.lineWidth=2*d;c.stroke();}
  c.lineCap='butt';c.restore();}
 /* yandan */
 {const r=R2,rx0=-14,rx1=46,z0=-3,z1=50,k=Math.min((r[2]-24*d)/(rx1-rx0),(r[3]-40*d)/(z1-z0)),ox=r[0]+r[2]/2-(rx0+rx1)/2*k,oy=r[1]+28*d+(r[3]-32*d)/2+(z0+z1)/2*k,X=x=>ox+x*k,Y=z=>oy-z*k,b=dr(A.j.taban);
  c.save();c.beginPath();c.rect(r[0],r[1]+26*d,r[2],r[3]-26*d);c.clip();
  c.fillStyle=th.dark?'#475569':'#d6b48a';c.fillRect(X(rx0),Y(0),(rx1-rx0)*k,2.5*k);c.fillStyle=th.dark?'#334155':'#b9905f';c.fillRect(X(rx0),Y(0)+2.5*k,(rx1-rx0)*k,.6*k);
  c.strokeStyle=th.dark?'rgba(148,163,184,.13)':'rgba(15,23,42,.06)';c.lineWidth=1;c.font=F2(700,9*d);c.fillStyle=th.dark?'#94a3b8':'#94a3b8';c.textAlign='right';for(let z=10;z<=50;z+=10){c.beginPath();c.moveTo(X(rx0),Y(z));c.lineTo(X(rx1),Y(z));c.stroke();c.fillText(z+' cm',X(rx0)+30*d,Y(z)-2*d);}
  c.textAlign='center';for(let x=0;x<=40;x+=10){c.beginPath();c.moveTo(X(x),Y(0));c.lineTo(X(x),Y(50));c.stroke();c.fillText(x,X(x),Y(0)+16*d);}
  const proj=q=>{const rr2=q.x*Math.cos(b)+q.y*Math.sin(b),off=-q.x*Math.sin(b)+q.y*Math.cos(b);return{r:rr2,off};};
  if(A.W.wall){const W2=A.W.wall,m=[(W2.a[0]+W2.b[0])/2,(W2.a[1]+W2.b[1])/2],pq=proj({x:m[0],y:m[1]});c.globalAlpha=Math.abs(pq.off)<8?.9:.25;c.fillStyle='#78716c';const r0=Math.min(proj({x:W2.a[0],y:W2.a[1]}).r,proj({x:W2.b[0],y:W2.b[1]}).r),r1=Math.max(proj({x:W2.a[0],y:W2.a[1]}).r,proj({x:W2.b[0],y:W2.b[1]}).r);c.fillRect(X(Math.max(rx0,r0)),Y(W2.h),Math.max(2*k,(r1-r0)*k),W2.h*k);c.globalAlpha=1;}
  (A.W.bins||[]).forEach(bn=>{const pq=proj(bn);c.globalAlpha=Math.abs(pq.off)<6?.9:.25;c.strokeStyle=ACOL[bn.c][1];c.lineWidth=2*d;c.beginPath();c.moveTo(X(pq.r-6),Y(5));c.lineTo(X(pq.r-6),Y(0));c.lineTo(X(pq.r+6),Y(0));c.lineTo(X(pq.r+6),Y(5));c.stroke();c.globalAlpha=1;});
  if(A.W.star){const s=A.W.star,pq=proj(s);c.globalAlpha=Math.abs(pq.off)<3?1:.35;c.fillStyle=A.starHit?'#16a34a':'#f59e0b';starPath(c,X(pq.r),Y(s.z),2*k,.9*k);c.fill();c.globalAlpha=1;c.fillStyle=th.dark?'#e2e8f0':'#334155';c.font=F2(800,10*d);c.fillText(`ileri ${s.y.toFixed(0)} · yük. ${s.z.toFixed(0)}`,X(pq.r),Y(s.z)-3*k);}
  if(A.W.tgts)A.W.tgts.forEach((g2,i)=>{const pq=proj({x:g2[0],y:g2[1]});c.globalAlpha=Math.abs(pq.off)<3?1:.3;c.fillStyle=i<A.tHit?'#16a34a':'#ef4444';c.beginPath();c.arc(X(pq.r),Y(g2[2]),1.4*k,0,7);c.fill();c.globalAlpha=1;});
  A.cubes.forEach(q=>{const pq=proj(q),s2=2*k;c.globalAlpha=q===A.held||Math.abs(pq.off)<3?1:.22;c.fillStyle=ACOL[q.c][1];rr(c,X(pq.r)-s2,Y(q.z)-s2,2*s2,2*s2,2*d);c.fill();c.globalAlpha=1;});
  const F=armFK(A.j),pl=F.pl;c.fillStyle='#c2410c';rr(c,X(-4),Y(pl[0][1]),8*k,pl[0][1]*k,3*d);c.fill();
  c.lineCap='round';[[0,1,'#ea580c',2.6*k],[1,2,'#f97316',2.2*k],[2,3,'#fb923c',1.4*k]].forEach(([a2,b2,col,lw])=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(X(pl[a2][0]),Y(pl[a2][1]));c.lineTo(X(pl[b2][0]),Y(pl[b2][1]));c.stroke();});c.lineCap='butt';
  const ang=[['Omuz',A.j.omuz,pl[0]],['Dirsek',A.j.dirsek,pl[1]],['Bilek',A.j.bilek,pl[2]]];ang.forEach(([n,v,p])=>{c.fillStyle='#1f2937';c.beginPath();c.arc(X(p[0]),Y(p[1]),1.3*k,0,7);c.fill();c.fillStyle='#fdba74';c.beginPath();c.arc(X(p[0]),Y(p[1]),.6*k,0,7);c.fill();
   c.font=F2(900,10.5*d);const tx=`${n} ${Math.round(v)}°`,tw=c.measureText(tx).width+10*d;let lx=X(p[0])-tw-6*d;if(lx<r[0]+4*d)lx=X(p[0])+8*d;c.fillStyle=th.dark?'rgba(15,23,42,.85)':'rgba(255,255,255,.92)';rr(c,lx,Y(p[1])-9*d,tw,17*d,6*d);c.fill();c.fillStyle='#c2410c';c.textAlign='left';c.fillText(tx,lx+5*d,Y(p[1])+4*d);c.textAlign='center';});
  const t=pl[3],a3=F.a[2],gw=(2.6-A.grip/100*1.5);c.strokeStyle='#9ca3af';c.lineWidth=.7*k;[-1,1].forEach(s=>{const nx=-Math.sin(a3)*gw*s,nz=Math.cos(a3)*gw*s;c.beginPath();c.moveTo(X(t[0]+nx-Math.cos(a3)*3),Y(t[1]+nz-Math.sin(a3)*3));c.lineTo(X(t[0]+nx+Math.cos(a3)*1.2),Y(t[1]+nz+Math.sin(a3)*1.2));c.stroke();});
  c.fillStyle='#ef4444';c.beginPath();c.arc(X(t[0]),Y(t[1]),.55*k,0,7);c.fill();
  c.restore();}
 if(A.crashed){c.fillStyle='rgba(239,68,68,.12)';c.fillRect(x0,y0,w,h);}
 ctx.setTransform(1,0,0,1,0,0);}

/* --- 3B --- */
function buildArm3D(){const th=TH(),g=three.grp;clear3();setupWorld(9);const S=.1;
 part(g,rbox(9,.3,5.6,.08),SM(th.dark?'#475569':'#c89f6d',{roughness:.8}),0,-.15,-1.6);
 const P=(x,y,z)=>[x*S,z*S,-y*S];
 const arc=new THREE.Mesh(new THREE.RingGeometry(3.2,3.28,64,1,0,Math.PI),new THREE.MeshBasicMaterial({color:0x94a3b8,side:THREE.DoubleSide}));arc.rotation.x=-Math.PI/2;arc.position.y=.005;g.add(arc);
 for(let a=0;a<=180;a+=30){const[px,py]=polar(a,3.55);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:numTex(a+'°','#475569'),transparent:true,depthWrite:false}));sp.scale.set(.42,.42,1);sp.position.set(px,.05,-py);g.add(sp);}
 const W=A.W;
 if(W.mark!=null){const[mx,my]=polar(W.mark,3.2),ln=new THREE.Mesh(new THREE.BoxGeometry(3.2,.012,.06),new THREE.MeshBasicMaterial({color:0xeab308}));ln.position.set(mx/2,.01,-my/2);ln.rotation.y=dr(W.mark);g.add(ln);}
 (W.bins||[]).forEach(b=>{const bg=new THREE.Group(),m=SM(ACOL[b.c][1],{roughness:.5,transparent:true,opacity:.9});part(bg,new THREE.BoxGeometry(1.2,.04,1.2),m,0,.02,0);[[0,.6],[0,-.6],[.6,0],[-.6,0]].forEach(([x,z],i)=>part(bg,new THREE.BoxGeometry(i<2?1.24:.04,.5,i<2?.04:1.24),m,x,.25,z));const[x,y,z]=P(b.x,b.y,0);bg.position.set(x,y,z);g.add(bg);});
 if(W.pad){const[x,y,z]=P(W.pad.x,W.pad.y+8,0);part(g,new THREE.BoxGeometry(.8,.02,1.8),SM('#334155'),x,.012,z);}
 if(W.spot){const rg=new THREE.Mesh(new THREE.RingGeometry(.26,.34,32),new THREE.MeshBasicMaterial({color:0x16a34a,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2;const[x,,z]=P(W.spot.x,W.spot.y,0);rg.position.set(x,.012,z);g.add(rg);}
 if(W.wall){const[a0,a1]=W.wall.a,[b0,b1]=W.wall.b,len=Math.hypot(b0-a0,b1-a1)*S,wm=part(g,rbox(len,W.wall.h*S,.22,.03),SM('#78716c',{roughness:.9}),(a0+b0)/2*S,W.wall.h*S/2,-(a1+b1)/2*S);wm.rotation.y=Math.atan2(b1-a1,b0-a0);}
 const tg=[];if(W.star){const s=new THREE.Mesh(new THREE.OctahedronGeometry(.16),SM('#f59e0b',{emissive:'#f59e0b',emissiveIntensity:.8}));const[x,y,z]=P(W.star.x,W.star.y,W.star.z);s.position.set(x,y,z);g.add(s);tg.push(s);}
 if(W.tgts)W.tgts.forEach(q=>{const s=new THREE.Mesh(sph(.13),SM('#ef4444',{emissive:'#ef4444',emissiveIntensity:.7}));const[x,y,z]=P(...q);s.position.set(x,y,z);g.add(s);tg.push(s);const st=new THREE.Mesh(cyl(.012,.012,q[2]*S,6),new THREE.MeshBasicMaterial({color:0xef4444,transparent:true,opacity:.4}));st.position.set(x,y/2,z);g.add(st);});
 /* kol */
 const O='#ea580c',O2='#f97316',K='#1f2937',mO=SM(O,{roughness:.35}),mO2=SM(O2,{roughness:.35}),mK=SM(K,{roughness:.5}),mS=SM('#cbd5e1',{metalness:.6,roughness:.3});
 part(g,cyl(.75,.85,.12,40),SM('#d6c4a8',{roughness:.7}),0,.06,0);
 const base=new THREE.Group();g.add(base);part(base,cyl(.5,.62,.45,32),mO,0,.3,0);part(base,sph(.5,32,16),mO,0,.5,0).scale.set(1,.55,1);
 const sh=new THREE.Group();sh.position.y=ARM_L.h0*S;base.add(sh);part(sh,new THREE.BoxGeometry(.34,.3,.36),mK,0,0,0);
 const link=(grp,len,wid,mat)=>{part(grp,rbox(len,wid,.2,.05),mat,len/2,0,.13);part(grp,rbox(len,wid,.2,.05),mat,len/2,0,-.13);[[.0],[len]].forEach(([x])=>[.24,-.24].forEach(z=>part(grp,cyl(.03,.03,.02,10),mS,x,0,z,{rx:Math.PI/2})));};
 link(sh,ARM_L.l1*S,.22,mO);const el=new THREE.Group();el.position.x=ARM_L.l1*S;sh.add(el);part(el,new THREE.BoxGeometry(.28,.26,.3),mK);link(el,ARM_L.l2*S,.2,mO2);
 const wr=new THREE.Group();wr.position.x=ARM_L.l2*S;el.add(wr);part(wr,new THREE.BoxGeometry(.24,.22,.26),mK);
 const rot=new THREE.Group();wr.add(rot);part(rot,rbox(.5,.16,.2,.04),mO,.25,0,0);part(rot,new THREE.BoxGeometry(.12,.08,.08),SM('#0ea5e9',{emissive:'#0ea5e9',emissiveIntensity:.5}),.5,-.1,0);
 const fm=SM('#f5f0e1',{roughness:.5}),fingers=[-1,1].map(s=>{const f=new THREE.Group();rot.add(f);part(f,rbox(.62,.05,.12,.02),fm,.84,0,0);part(f,new THREE.BoxGeometry(.3,.06,.04),SM('#111827'),1.05,0,0);return{f,s};});
 const cubes=new Map();A.cubes.forEach(q=>{});
 three.ref={...three.ref,kind:'arm',base,sh,el,wr,rot,fingers,cubes,tg,P,S,glow:null};if(!three.pan||(!three.pan.x&&!three.pan.z&&!three.pan.y))three.pan={x:0,y:1.4,z:-1.3};fitCamera();}
function syncArm3(t){const f=three.ref;if(!A)return;const j=A.j;f.sh.rotation.z=dr(j.omuz);f.el.rotation.z=dr(j.dirsek-90);f.wr.rotation.z=dr(j.bilek-90);f.rot.rotation.x=dr(j.bdon-90);
 f.base.rotation.y=dr(j.taban);
 const gw=(2.6-A.grip/100*1.5)*f.S;f.fingers.forEach(({f:fg,s})=>fg.position.z=s*gw);
 const live=new Set(A.cubes.map(q=>q.id));f.cubes.forEach((m,id)=>m.visible=live.has(id));
 A.cubes.forEach(q=>{let m=f.cubes.get(q.id);if(!m){m=part(three.grp,rbox(.4,.4,.4,.05),SM(ACOL[q.c][1],{roughness:.4}),0,0,0);m.userData.c=q.c;f.cubes.set(q.id,m);}if(m.userData.c!==q.c){m.material.color=LIN(ACOL[q.c][1]);m.userData.c=q.c;}const[x,y,z]=f.P(q.x,q.y+(q.slide||0)*12,q.z);m.position.set(x,y,z);m.rotation.y=q===A.held?dr(j.taban):0;});
 f.tg.forEach((m,i)=>{m.rotation.y=t*1.5;const hit=AT().W.star?A.starHit:i<A.tHit;m.material.color=LIN(hit?'#16a34a':AT().W.star?'#f59e0b':'#ef4444');m.material.emissive=m.material.color;});}
function genArm(ns){const K=s=>`<span class="kw">${s}</span>`,Fn=s=>`<span class="fn">${s}</span>`,N=s=>`<span class="num">${s}</span>`,Cm=s=>`<span style="color:#94a3b8">// ${escH(s)}</span>`;
 const jn={taban:'taban',omuz:'omuz',dirsek:'dirsek',bilek:'bilek',bdon:'bilekDon'};
 const b=(a,i)=>a.map(n=>{switch(n.t){case 'ajoint':return i+`${jn[n.jt||'taban']}.${Fn('write')}(${N(n.n)});`;case 'ajrel':return i+`${jn[n.jt||'taban']}.${Fn('write')}(${jn[n.jt||'taban']}.${Fn('read')}() ${n.n<0?'-':'+'} ${N(Math.abs(n.n))});`;
  case 'agrip':return i+`kiskac.${Fn('write')}(${N(n.on?73:10)}); ${Cm(n.on?'kapat':'aç')}`;case 'ahome':return i+`${Fn('kolDik')}(); ${Cm('omuz, dirsek, bilek = 90')}`;case 'agoto':return i+`${Fn('ucaGit')}(${N(n.x)}, ${N(n.y)}, ${N(n.z)}); ${Cm('ters kinematik')}`;
  case 'wait':return i+`${Fn('delay')}(${N(n.n)});`;case 'repeat':return `${i}${K('for')} (${K('int')} i = ${N(0)}; i &lt; ${N(n.n)}; i++) {\n${b(n.body,i+'  ')}\n${i}}`;
  case 'aif':return `${i}${K('if')} (${n.c==='tutuyor'?Fn('kupVarMi')+'()':Fn('renkOku')+'() == '+N(n.c.toUpperCase())}) {\n${b(n.body,i+'  ')}\n${i}} ${K('else')} {\n${b(n.else,i+'  ')}\n${i}}`;default:return'';}}).join('\n');
 return `${Cm('Robot kol (Braccio benzeri) · Arduino')}\n#include &lt;Servo.h&gt;\nServo taban, omuz, dirsek, bilek, bilekDon, kiskac;\n\n${K('void')} ${Fn('setup')}() {\n  taban.${Fn('attach')}(${N(11)}); omuz.${Fn('attach')}(${N(10)}); dirsek.${Fn('attach')}(${N(9)});\n  bilek.${Fn('attach')}(${N(6)}); bilekDon.${Fn('attach')}(${N(5)}); kiskac.${Fn('attach')}(${N(3)});\n${b(ns,'  ')}\n}\n\n${K('void')} ${Fn('loop')}() {}`;}

/* --- ana sayfa ızgarası ve dersler --- */
function renderArmGrid(st){let last=0;
 $('#armGrid').innerHTML=ARMT.map((L,i)=>{const lk=!unlocked('k',i),done=(st.stars['k'+L.id]||0)>0,hd=L.step!==last?(last=L.step,`<div class="col-12"><div class="algo-step arm-step"><span>${L.step<5?L.step:'★'}</span>${ARM_STEPS[L.step]}</div></div>`):'';
  return hd+`<div class="col-6 col-md-4 col-xl-3"><div class="glass level-card${lk?' locked':''}" data-k="${i}">${done?'<div class="done-badge"><i class="bi bi-check-lg"></i></div>':''}
  <div class="draw-prev algo-prev" style="--kc:#ea580c">${lk?'<i class="bi bi-lock-fill" style="font-size:2rem;opacity:.5;color:inherit"></i>':`<i class="bi ${['','bi-arrows-move','bi-box-arrow-in-down','bi-arrow-repeat','bi-crosshair','bi-stars'][L.step]}"></i><span class="kit-b">Robot El</span>`}</div>
  <div class="d-flex justify-content-between"><div class="fw-bold mb-1">${L.title}</div><div class="stars small">${L.free?'':starsHTML(st.stars['k'+L.id]||0)}</div></div><div class="d-flex flex-wrap gap-1 align-items-center"><span class="concept ${CC[L.concept]||''}">${L.concept}</span>${L.pts?`<span class="lvl-meta">${L.pts}p</span>`:''}</div></div></div>`;}).join('');
 renderArmLesRow(st);}
$('#armGrid').addEventListener('click',e=>{const c=e.target.closest('.level-card');if(!c)return;const i=+c.dataset.k;if(!unlocked('k',i))return lockedShake(c);sfx.click();openGame('arm',i);});
function renderArmLesRow(st){const ks=Object.keys(LESSON).filter(k=>LESSON[k]&&LESSON[k].arm);
 $('#armLesRow').innerHTML=ks.map((k,j)=>{const D=LESSON[k],done=st.lessons&&st.lessons[k];return `<button class="les-chip${done?' done':''}" data-ak="${k}" style="--ac:#ea580c"><span class="lc-n">${done?'<i class="bi bi-check-lg"></i>':j+1}</span><i class="bi ${D.ic}"></i> ${D.title}</button>`;}).join('');}
$('#armLesRow').addEventListener('click',e=>{const b=e.target.closest('[data-ak]');if(!b)return;if(!S()){openProfiles();return;}sfx.click();const k=b.dataset.ak,i=ARMT.findIndex(t=>t.id===LESSON[k].task);openGame('arm',i);setTimeout(()=>startLesson(k),600);});
$('#btnArmLesson').onclick=()=>{const k=Object.keys(LESSON).find(k=>LESSON[k]&&LESSON[k].arm&&LESSON[k].task===AT().id)||'arm_eklem';sfx.click();if(LESSON[k].task!==AT().id){openGame('arm',ARMT.findIndex(t=>t.id===LESSON[k].task));setTimeout(()=>startLesson(k),600);}else startLesson(k);};
const AC=(t,x,p)=>({...x,why:t});
Object.assign(LESSON,{
 arm_eklem:{arm:true,task:'uzan',title:'Eklemleri tanı',ic:'bi-arrows-move',pal:ARMB1,card:{plus:['Her eklem bir motorla (servo) döner ve açısı derece ile verilir.','Taban kolu sağa-sola, omuz öne-arkaya, dirsek ön kolu, bilek kıskacı çevirir.'],minus:['Her eklemin bir sınırı vardır (örneğin omuz 15°–165°).','Kol masaya çarpmasın diye açıları küçük adımlarla değiştir.'],where:'Fabrikalardaki robot kollar da aynı fikirle çalışır: her eklemin açısı ayarlanarak uç istenen yere götürülür.',pl:'Öğrendiklerin',ml:'Dikkat'},
  intro:[['Robot kol nasıl hareket eder?','Bu robot kolun 6 motoru (servosu) var: <b>taban, omuz, dirsek, bilek, bilek dönüşü</b> ve <b>kıskaç</b>. Her birine bir <b>açı</b> vererek kolu hareket ettiririz.'],
   ['İki görünüm','Solda kolu <b>üstten</b>, sağda <b>yandan</b> görüyorsun. Yandan görünümde her eklemin açısı yazıyor. Başlangıçta hepsi 90°: omuz dik, ön kol ileri, kıskaç aşağı bakıyor.']],
  prog:[AC('<b>Omuz</b> kolun tamamını öne doğru yatırır. 90° dik, daha küçük açı öne eğik demek. Omuzu 60° yapıyoruz.',xj('omuz',UZT.omuz)),AC('<b>Dirsek</b> ön kolu büker. 180° tamamen düz, 90° dik açı; açı küçüldükçe ön kol aşağı bükülür. Dirseği 120° yapıyoruz.',xj('dirsek',UZT.dirsek)),AC('<b>Bilek</b> kıskacı aşağı-yukarı çevirir. 180° düz, 90° dik açı (aşağı bakar). Bileği 150° yapıp ucu yıldıza değdiriyoruz.',xj('bilek',UZT.bilek))],
  run:'Çalıştıralım ve yandan görünümde açıların nasıl değiştiğini izle.',after:'Uç yıldıza değdi! Üç eklemin açıları birlikte ucun yerini belirledi.',
  quiz:{q:'Omuz açısını 90°’den 60°’ye indirirsek kol ne olur?',o:['Daha dik durur','Öne doğru eğilir'],a:1,e:'90° dik demektir; açı küçüldükçe kol öne doğru yatar.'}},
 arm_al:{arm:true,task:'tasi',title:'Al ve bırak',ic:'bi-box-arrow-in-down',pal:ARMB2,card:{plus:['Al-bırak hareketi bir sıralamadır: in → kapat → kaldır → döndür → aç.','“Kolu kaldır” bloğu kolu güvenle yukarı kaldırır.'],minus:['Kıskaç kapalıyken küpün üstüne inersen küpe çarparsın.','Küpü kaldırmadan döndürürsen engellere çarpabilir.'],where:'Depolardaki robotlar paketleri aynı sırayla alıp rafa koyar.',pl:'Öğrendiklerin',ml:'Dikkat'},
  intro:[['Al ve bırak','Robot kolların en sık yaptığı iş bir nesneyi alıp başka yere bırakmaktır. Bunun için hareketleri <b>doğru sırayla</b> yazmamız gerekir.']],
  prog:[AC('Önce <b>dirseği</b> büküyoruz, ön kol aşağı baksın.',xj('dirsek',P20.dirsek)),AC('<b>Bileği</b> çevirip kıskacı aşağı doğru ayarlıyoruz.',xj('bilek',P20.bilek)),AC('<b>Omuzla</b> öne eğilip kıskacın ucunu küpün ortasına indiriyoruz.',xj('omuz',P20.omuz)),AC('Kıskaç küpün etrafında: <b>kapatıyoruz</b>. Küp artık kıskaçta!',xg(1)),AC('Küpü hiçbir yere çarptırmamak için <b>kolu kaldırıyoruz</b> (uç 20 cm yükseğe çıkar).',xh()),AC('<b>Tabanı 150°’ye</b> döndürüp kutunun üstüne geliyoruz.',xj('taban',150)),AC('<b>Kıskacı açıyoruz</b>: küp kutuya düşer.',xg(0))],
  run:'Şimdi çalıştıralım. Her adımın sırasına dikkat et!',after:'Küp kutuya girdi! Al-bırak hareketi 7 adımlık bir sıralamaydı.',
  quiz:{q:'Küpü tuttuktan sonra neden önce kolu kaldırıyoruz?',o:['Daha çok puan için','Küp dönerken bir yere çarpmasın diye'],a:1,e:'Küp yüksekteyken döndürürsek masaya ya da engellere çarpmaz.'}},
 arm_bant:{arm:true,task:'bant',title:'Döngüyle tekrar',ic:'bi-arrow-repeat',pal:ARMB3,card:{plus:['Aynı hareketi tekrar tekrar yazmak yerine döngü kullanırız.','Her turun sonunda kol başladığı yere dönmelidir.'],minus:['Turun sonunda taban 90°’ye dönmezse sonraki küpü bulamaz.'],where:'Üretim bantlarındaki robotlar aynı hareketi binlerce kez tekrarlar.',pl:'Öğrendiklerin',ml:'Dikkat'},
  intro:[['Bant robotu','Banttan sırayla 4 küp geliyor. Her küp için hareketler aynı! Bu yüzden bir küpü taşıyan programı bir kez yazıp <b>4 kez tekrarlayacağız</b>.']],
  prog:[{t:'repeat',n:4,why:'Önce <b>4 kez tekrarla</b> bloğunu koyuyoruz. İçine yazdıklarımız 4 kez çalışacak.',body:[AC('Küpe inmek için dirsek…',xj('dirsek',P20.dirsek)),AC('…bilek…',xj('bilek',P20.bilek)),AC('…ve omuz.',xj('omuz',P20.omuz)),AC('Kapat: küp kıskaçta.',xg(1)),AC('Kolu kaldır: küp güvenle yükselir.',xh()),AC('Tabanı 30°’ye çevir: kutunun üstü.',xj('taban',30)),AC('Aç: küp kutuya düşer.',xg(0)),AC('Çok önemli: <b>tabanı 90°’ye geri çevir</b> ki bir sonraki turda banttaki küpü bulalım.',xj('taban',90))]}],
  run:'Çalıştıralım ve küplerin birer birer kutuya gidişini izle.',after:'4 küpün hepsi kutuda! 8 bloğu 4 kez yazmak yerine 1 döngü kullandık.',
  quiz:{q:'Döngünün sonundaki “Taban 90°” bloğunu silersek ne olur?',o:['Hiçbir şey değişmez','İkinci turda kol banttaki küpü bulamaz'],a:1,e:'Kol 30°’de kalır ve aşağı indiğinde bandın üstünde değil, kutunun üstünde olur.'}},
 arm_renk:{arm:true,task:'renk',title:'Renk sensörü',ic:'bi-palette',pal:ARMB3,card:{plus:['Kıskaçtaki renk sensörü tutulan küpün rengini okur.','“Eğer … ise” bloğuyla renge göre farklı yere bırakırız.'],minus:['Sensör sadece kıskaçtaki küpü görür: önce küpü tutmalısın.'],where:'Fabrikalarda kameralı robotlar ürünleri rengine ya da kusuruna göre ayırır.',pl:'Öğrendiklerin',ml:'Dikkat'},
  intro:[['Renk ayıklama','Bu kez küpler <b>kırmızı ya da mavi</b> ve sırası her seferinde değişiyor. Robot rengi görmeli ve ona göre karar vermeli.']],
  prog:[{t:'repeat',n:4,why:'Yine <b>4 kez tekrarla</b>: 4 küp gelecek.',body:[AC('Küpe in: dirsek…',xj('dirsek',P20.dirsek)),AC('…bilek…',xj('bilek',P20.bilek)),AC('…omuz.',xj('omuz',P20.omuz)),AC('Kapat. Şimdi renk sensörü küpü görüyor.',xg(1)),AC('Kolu kaldır.',xh()),{t:'aif',c:'kirmizi',why:'Karar anı: <b>Eğer kıskaçtaki küp kırmızı ise</b>…',body:[AC('…tabanı 150°’ye (kırmızı kutu) çevir.',xj('taban',150))],else:[AC('Değilse (mavi) tabanı 30°’ye (mavi kutu) çevir.',xj('taban',30))]},AC('Aç: küp doğru kutuya düşer.',xg(0)),AC('Tabanı 90°’ye geri getir.',xj('taban',90))]}],
  run:'Çalıştıralım. Altta kıskaçtaki rengin nasıl değiştiğine bak.',after:'Kırmızılar kırmızı, maviler mavi kutuda! Sensör + koşul = akıllı robot.',
  quiz:{q:'Renk sensörüne bakan “Eğer” bloğu neden küpü tuttuktan SONRA gelir?',o:['Sensör sadece kıskaçtaki küpü görebildiği için','Daha hızlı olduğu için'],a:0,e:'Renk sensörü kıskacın içinde; küp kıskaçta değilken renk okunamaz.'}},
 arm_ik:{arm:true,task:'koordinat',title:'Koordinatla kontrol',ic:'bi-crosshair',pal:ARMB4,card:{plus:['“Uca git” bloğu açıları kendisi hesaplar: buna <b>ters kinematik</b> denir.','Koordinat (x, y, z) ile düşünmek açılarla uğraşmaktan çok daha kolaydır.'],minus:['Kolun yetişemediği uzak ya da arkadaki noktalara gidilemez.'],where:'Gerçek endüstriyel robotlar, 3B yazıcılar ve CNC makineleri koordinatla programlanır.',pl:'Öğrendiklerin',ml:'Dikkat'},
  intro:[['Açı yerine koordinat','Şimdiye kadar her eklemin açısını tek tek verdik. Peki sadece “ucu şu noktaya götür” desek? Robot açıları kendisi hesaplar. Buna <b>ters kinematik</b> denir.'],
   ['Koordinatlar','<b>x</b>: sağ (+) / sol (−), <b>y</b>: ileri, <b>z</b>: yükseklik. Hepsi santimetre. Masadaki her hedefin yanında koordinatı yazıyor.']],
  prog:[AC('Birinci hedef (−12, 18, 6): sol tarafta. Tek blokla gidiyoruz!',xgA(-12,18,6)),AC('İkinci hedef (0, 26, 10): tam karşıda, biraz yüksekte.',xgA(0,26,10)),AC('Üçüncü hedef (14, 16, 4): sağda, alçakta.',xgA(14,16,4))],
  run:'Çalıştıralım. Robotun bütün eklemleri aynı anda hareket edecek!',after:'Üç hedefe de dokunduk. Açıları hiç hesaplamadık; robot hesapladı.',
  quiz:{q:'“Uca git (0, 26, 10)” bloğunda 10 neyi gösterir?',o:['Sağa-sola uzaklığı','İleri uzaklığı','Masadan yüksekliği'],a:2,e:'z koordinatı yüksekliktir: uç masadan 10 cm yukarıda olacak.'}}});

function armPadClose(){armPadOn=false;const p=$('#armPad');if(p)p.classList.add('d-none');}

/* ================= Init ================= */
applyPanel();applyTheme();applyScale();applyVol();refreshWho();if(S())checkBadges(true);renderHome();window.__blokkodReady=true;
const hasLab=openLabFromHash();
if(!S())setTimeout(openProfiles,300);
addEventListener('hashchange',()=>openLabFromHash());
})();
