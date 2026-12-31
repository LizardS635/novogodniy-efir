'use strict';

const $=s=>document.querySelector(s);
const h=(tag,cls,html)=>{const d=document.createElement(tag);if(cls)d.className=cls;if(html!=null)d.innerHTML=html;return d;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const icon=(n,cls)=>`<svg class="ic ${cls||''}"><use href="#i-${n}"/></svg>`;
const fig=(n,color,cls)=>`<svg class="fig ${cls||''}" style="color:${color}"><use href="#i-${n}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LETTERS=['А','Б','В','Г'];
const IS_HOST=new URLSearchParams(location.search).get('mode')==='host';
const SAVE_KEY='ny_efir_save_v2';

/* ---------------- звук ---------------- */
const SFX={
  ctx:null,master:null,mediaEl:null,
  ensure(){ try{ if(!this.ctx){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return false;
      this.ctx=new AC(); this.master=this.ctx.createGain(); this.master.gain.value=.5; this.master.connect(this.ctx.destination); }
    if(this.ctx.state==='suspended')this.ctx.resume(); return true; }catch(e){ return false; } },
  tone(f,dur,type='sine',vol=.2,delay=0,fEnd){ if(!this.ensure())return; const t=this.ctx.currentTime+delay;
    const o=this.ctx.createOscillator(),g=this.ctx.createGain(); o.type=type; o.frequency.setValueAtTime(f,t);
    if(fEnd)o.frequency.exponentialRampToValueAtTime(fEnd,t+dur);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.012); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t+dur+.05); },
  noise(dur,vol=.15,delay=0,fc=1200){ if(!this.ensure())return; const t=this.ctx.currentTime+delay;
    const n=Math.floor(this.ctx.sampleRate*dur),buf=this.ctx.createBuffer(1,n,this.ctx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
    const s=this.ctx.createBufferSource(),g=this.ctx.createGain(),f=this.ctx.createBiquadFilter();
    f.type='lowpass'; f.frequency.value=fc; s.buffer=buf; g.gain.value=vol; s.connect(f); f.connect(g); g.connect(this.master); s.start(t); },
  play(name){ if(state.muted)return;
    switch(name){
      case 'click': this.tone(880,.06,'triangle',.12); break;
      case 'static': this.noise(.22,.12,0,3000); break;
      case 'whoosh': this.noise(.35,.1,0,900); this.tone(220,.3,'sine',.06,0,90); break;
      case 'reveal': this.tone(659,.18,'triangle',.16); this.tone(880,.3,'triangle',.16,.12); break;
      case 'correct': [523,659,784,1047].forEach((f,i)=>this.tone(f,.22,'triangle',.15,i*.09)); break;
      case 'wrong': this.tone(150,.14,'square',.1); this.tone(120,.18,'square',.1,.14); break;
      case 'tick': this.tone(1100,.04,'square',.08); break;
      case 'key': this.tone(1240,.14,'triangle',.16); this.tone(1860,.2,'sine',.1,.06); break;
      case 'trap': this.tone(90,.25,'sawtooth',.14); this.noise(.2,.12,0,500); break;
      case 'lock': this.tone(523,.14,'triangle',.15); this.tone(784,.26,'triangle',.15,.1); break;
      case 'bell': this.tone(440,1.3,'sine',.22); this.tone(880,1.1,'sine',.09); this.tone(1320,.8,'sine',.05); break;
      case 'fanfare': [392,523,659,784].forEach((f,i)=>this.tone(f,.34,'triangle',.16,i*.13)); [784,1047].forEach((f,i)=>this.tone(f,.6,'triangle',.14,.55+i*.16)); break;
      case 'restore': [523,659,880].forEach((f,i)=>this.tone(f,.3,'sine',.15,i*.11)); this.tone(1175,.5,'sine',.12,.34); break;
      case 'door': this.noise(.9,.14,0,300); [262,330,392,523].forEach((f,i)=>this.tone(f,.5,'triangle',.13,.4+i*.14)); break;
      case 'glitch': this.tone(200,.1,'sawtooth',.1,0,60); this.noise(.12,.1,0,2500); break;
      case 'pop': this.tone(660,.08,'triangle',.12,0,990); break;
    } },
  setMedia(el){ this.mediaEl=el; if(el)el.muted=state.muted; },
  applyMute(){ if(this.mediaEl)this.mediaEl.muted=state.muted; }
};

/* ---------------- шина ---------------- */
const Bus={
  bc:null,seen:new Set(),onMsg:null,
  init(onMsg){ this.onMsg=onMsg;
    try{ this.bc=new BroadcastChannel('ny-efir-31'); this.bc.onmessage=e=>this.recv(e.data); }catch(e){}
    window.addEventListener('storage',e=>{ if(e.key==='ny-efir-bus'&&e.newValue){ try{this.recv(JSON.parse(e.newValue));}catch(_){}} });
  },
  send(msg){ msg._id=Math.random().toString(36).slice(2)+Date.now().toString(36);
    if(this.bc){ try{this.bc.postMessage(msg);}catch(e){} }
    try{ localStorage.setItem('ny-efir-bus',JSON.stringify(msg)); }catch(e){} },
  recv(msg){ if(!msg||!msg._id||this.seen.has(msg._id))return; this.seen.add(msg._id);
    if(this.seen.size>400)this.seen.clear(); this.onMsg&&this.onMsg(msg); }
};

/* ---------------- данные ---------------- */
const ASSETS=['melody_antonov.mp3','reverse_novogodnyaya.mp3','translation_yagoda_malinka.txt','antonyms_five_minutes.txt','five_minutes_original.mp3','bureaucratic_three_horses.txt','three_white_horses.mp3','tv_world_animals.mp4','tv_big_races.mp3','tv_gorodok.jpg','tv_valentina_leontyeva.jpg','tv_treasures_emperor.jpg','chkg_questions.txt','big_screen_chkg.txt','mystery_object_1.png','mystery_object_2.png','mystery_object_3.png','mystery_object_4.png','mystery_object_5.png','f1_mercedes.jpg','f1_audi.jpg','f1_alpine.jpg','young_mironov.jpg','young_bilan.jpg','young_vysotsky.jpg'];
const fileStatus={}; ASSETS.forEach(a=>fileStatus[a]='pending');
const textCache={};

const BLUE_ROAD=`Летом 2002 года, когда внимание миллионов людей приковано к крупнейшему футбольному турниру, начинается расследование серии жестоких убийств. Преступник словно превращает места преступлений в собственные мрачные произведения: тела жертв обнаруживают в неестественных позах, а рядом оставляют послания, содержание которых заставляет следователей искать связь между событиями.

Но у этой истории есть ещё одна странность. В одном случае послание написано на языке, который не должен был оказаться в материалах местного расследования. В другом повторяется та же закономерность, только языки меняются местами.

В дело оказываются втянуты два детектива. Один не привык доверять коллегам и предпочитает действовать самостоятельно. Другой пытается разобраться в происходящем, несмотря на чужое вмешательство и сопротивление официальных структур. Их методы не совпадают, а расследование постепенно выходит далеко за пределы одного преступления и даже одной страны.

Вопрос: гражданами каких двух государств являются главные герои этой истории?`;
const LILY=`Кувшинка каждый день удваивает площадь, которую занимает на поверхности озера. За 48 дней она полностью покрыла всё озеро. На какой день кувшинка покрывала ровно половину озера?`;
const CHGK_DESC=`«Там сидят несколько взрослых людей за круглым столом. Им дают коробки с бумажками, а они должны за минуту понять, что какой-то другой человек хотел сказать. Ещё там есть специальная крутящаяся тарелка, которая сама решает, кому сегодня будет стыдно за неправильный ответ. Иногда все долго думают, потом говорят что-то очень умное, а иногда просто смотрят друг на друга».`;
const EVEREST=`На вершине Эвереста вода закипает при температуре примерно 70 °C, а не при привычных 100 °C. Почему вода начинает кипеть значительно раньше, чем на уровне моря?`;

const OBJECTS=[
  {file:'mystery_object_1.png',name:'Смартфон',desc:'«Гладкий чёрный леденец, который знает все ваши секреты. Люди гладят его пальцем сотни раз в день, а он в ответ показывает им кошек. Иногда требует поесть электричества через хвост».'},
  {file:'mystery_object_2.png',name:'Робот-пылесос',desc:'«Послушный блин на колёсах. Сам ездит по квартире, ест пыль, разговаривает писком и периодически сдаётся перед носком. Кот считает его личным транспортом».'},
  {file:'mystery_object_3.png',name:'Зонт',desc:'«Переносной купол от небесной воды. Распускается как цветок наоборот, живёт в прихожей и исчезает именно в дождь. Ветер считает его парусом».'},
  {file:'mystery_object_4.png',name:'Советская ручная механическая мясорубка',desc:'«Чугунная улитка с ручкой. Прикручивается к столу, как железный ёж, и превращает ужин в фарш, если крутить её с решимостью. Электричество не нужно — только энтузиазм».'},
  {file:'mystery_object_5.png',name:'Советский дисковый телефон',desc:'«Тяжёлый колокольчик с циферблатом-каруселью. Чтобы позвонить, нужно десять раз покрутить его палец. Провод держит его на привязи, как домашнего дракона. Умеет громко кричать по ночам».'}
];

const MAZE_MAP=[
'#############',
'#S....#....K#',
'#.##..#.##..#',
'#.#...T..#..#',
'#.#.#.#.##.##',
'#...#K..T..##',
'##.####.#..##',
'#K....T..#DX#',
'#############'];
const MAZE_KEYS=[{x:11,y:1,id:0},{x:5,y:5,id:1},{x:1,y:7,id:2}];
const VAULT_CODE='3112';
const FRAG_DIGITS=['3','1','1','2'];
const REACT_R1=['snow','tree','star','gift','bell','star','moon','tree','star','snow','gift','star','bell','tree','snow','star','gift','moon','star','tree','snow','gift','star','bell'];
const REACT_R2=['snow','tree','gift','bell','snow','tree','gift','bell','snow','tree','gift','bell','snow','heart','tree','gift','bell','snow','tree','gift'];
const REACT_R3=['circle','tri','star','gstar','square','snow','gstar','tree','gift','gstar','bell','moon','gstar','tri','gstar','snow'];
const SYM_COLOR={star:'#ffd76a',gstar:'#ffd76a',snow:'#bfe3ff',tree:'#3fae6a',gift:'#e06060',bell:'#d9a05a',moon:'#f6ead2',heart:'#ff6b8a',circle:'#5aa7d6',tri:'#e8a13c',square:'#a06ad6'};
const WORDS_TARGET=['ДОРОГИЕ','МАМА','И','БАБУЛЯ,','С','НОВЫМ','ГОДОМ!'];
const WORDS_BOARD=['С','ПОМЕХА','ГОДОМ!','МАМА','404','ДОРОГИЕ','НОВЫМ','СБОЙ','И','БАБУЛЯ,'];
const DIALS=[
  {label:'ЧАСТОТА МУЗЫКИ',target:5,icon:'note',hint:'Сколько минут обещала главная песня из музыкального архива?'},
  {label:'ЧАСТОТА ИЗОБРАЖЕНИЯ',target:47,icon:'lily',hint:'На какой день кувшинка покрыла ровно половину озера?'},
  {label:'ЧАСТОТА КУРАНТОВ',target:12,icon:'clock',hint:'Сколько ударов курантов провожает старый год?'}
];
const CUBE_CELLS=[];
[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2]].forEach(p=>CUBE_CELLS.push({x:p[0],y:0,z:p[1],c:'green'}));
[[1,0],[0,1],[2,1],[1,2]].forEach(p=>CUBE_CELLS.push({x:p[0],y:1,z:p[1],c:'red'}));
CUBE_CELLS.push({x:1,y:1,z:1,c:'gold'});
const CUBE_FACE={green:['#2a8a58','#1d6b45','#175538','#12452c','#37a56b','#0d3320'],red:['#c94f4f','#b03a3a','#93302f','#7c2827','#d96a5a','#5f1d1d'],gold:['#ffd76a','#e8b64c','#cf9c3a','#b98a2e','#ffe9a0','#8a6420']};

const STAGES=[
 {id:'music',title:'Музыкальный архив',part:'Музыка',icon:'disc',flavor:'Из эфира пропала вся музыка. Архивные плёнки повреждены — восстановите звучание праздника.',tasks:[
   {type:'audio',visual:'vinyl',title:'Пластинка №1',prompt:'Прозвучит фрагмент песни. <b>Назовите исполнителя.</b>',media:'melody_antonov.mp3',answer:'Юрий Антонов',expl:'Это Юрий Антонов и его песня «Мечта сбывается».'},
   {type:'audio',visual:'cassette',badge:'РЕВЕРС',title:'Кассета №2',prompt:'Песня звучит <b>задом наперёд</b>. Узнайте композицию.',media:'reverse_novogodnyaya.mp3',answer:'«Новогодняя» — Дискотека Авария',expl:'В оригинале — «Новогодняя» группы «Дискотека Авария». Перевёрнутая плёнка — любимый приём нашего архива.'},
   {type:'doc',doc:'translation_yagoda_malinka.txt',style:'telegram',stamp:'МАШИННЫЙ ПЕРЕВОД',title:'Шифровка №3',prompt:'Машинный перевод песни. <b>Узнайте песню и исполнителя.</b>',answer:'«Ягода малинка» — ХАБИБ',expl:'Так машинный перевод мог бы изложить «Ягоду малинку» ХАБИБА.'},
   {type:'doc',doc:'antonyms_five_minutes.txt',style:'antonyms',stamp:'ОТДЕЛ АНТОНИМОВ',title:'Дело об антонимах',prompt:'В припеве все слова заменены на <b>противоположные</b>. Узнайте песню.',answer:'«Пять минут» — Людмила Гурченко',expl:'Оригинал — «Пять минут» из фильма «Карнавальная ночь», поёт Людмила Гурченко. Послушайте, как должно было звучать.',postMedia:'five_minutes_original.mp3'},
   {type:'doc',doc:'bureaucratic_three_horses.txt',style:'bureau',stamp:'СПРАВКА №31-К',title:'Канцелярская справка',prompt:'Песня, пересказанная <b>канцелярским языком</b>. Узнайте композицию.',answer:'«Три белых коня» — из фильма «Чародеи»',expl:'«Три белых коня» — песня из фильма «Чародеи». А теперь — оригинал, без печатей и подписей.',postMedia:'three_white_horses.mp3'}
 ]},
 {id:'tv',title:'Телевизионная редакция',part:'Передачи',icon:'tv',flavor:'Пульт потерял любимые передачи. Опознайте заставки и верните их в сетку вещания.',tasks:[
   {type:'video',title:'Заставка №1',prompt:'Посмотрите заставку и <b>узнайте передачу</b>.',media:'tv_world_animals.mp4',answer:'«В мире животных»',expl:'Легендарная заставка передачи «В мире животных».'},
   {type:'audio',visual:'radio',title:'Аудиозаставка №2',prompt:'Звучит заставка. <b>Узнайте передачу.</b>',media:'tv_big_races.mp3',answer:'«Большие гонки»',expl:'Это музыкальная заставка шоу «Большие гонки».'},
   {type:'image',title:'Кадр №3',prompt:'Узнайте передачу <b>по кадру</b>.',media:'tv_gorodok.jpg',answer:'«Городок»',expl:'Юрий Стоянов и Илья Олейников — тот самый дуэт из «Городка».'},
   {type:'image',title:'Кадр №4',prompt:'С какой передачей связана <b>Валентина Леонтьева</b>?',media:'tv_valentina_leontyeva.jpg',answer:'«От всей души»',expl:'Валентина Леонтьева — ведущая программы «От всей души».'},
   {type:'image',title:'Кадр №5',prompt:'Узнайте <b>современное реалити-шоу</b> по кадру.',media:'tv_treasures_emperor.jpg',answer:'«Сокровища императора»',expl:'Это реалити-шоу «Сокровища императора».'}
 ]},
 {id:'chgk',title:'Архив неразгаданных историй',part:'Истории',icon:'folder',flavor:'Папки с историями рассыпались. Разгадайте шесть дел из архива в стиле «Что? Где? Когда?».',tasks:
   Array.from({length:6},(_,i)=>({type:'chgk',title:'Дело №'+(i+1),idx:i}))},
 {id:'bureau',title:'Бюро странных находок',part:'Находки',icon:'spark',flavor:'Нейросеть изобразила привычные предметы по запутанным описаниям. Опознайте находки — и верните зрителям радость узнавания.',tasks:
   OBJECTS.map((o,i)=>({type:'object',title:'Находка №'+(i+1),prompt:'Что за предмет спрятан на витрине? <b>Рассмотрите и назовите.</b>',media:o.file,name:o.name,desc:o.desc}))},
 {id:'lab',title:'Испытательный центр',part:'Испытания',icon:'flask',flavor:'Испытательный центр обесточен. Пройдите шесть испытаний, добудьте четыре части кода и откройте хранилище.',tasks:[
   {type:'camp',title:'Лагерь под наблюдением'},
   {type:'pat',title:'Сломай систему'},
   {type:'cube',title:'Посмотри с другой стороны'},
   {type:'react',title:'Реакция титанов'},
   {type:'maze',title:'Охота за сокровищами'},
   {type:'vault',title:'Последний рубеж'}
 ]},
 {id:'screen',title:'Большой экран',part:'Экран',icon:'film',flavor:'Большой экран погас. Верните кино, спорт и науку в праздничный эфир.',tasks:[
   {type:'doc',inline:BLUE_ROAD,style:'dossier',stamp:'ДЕЛО №2002',title:'Сериал The Blue Road',prompt:'Прочитайте досье и ответьте на вопрос в конце.',answer:'Южная Корея и Япония',expl:'Главные герои сериала The Blue Road — детективы из Южной Кореи и Японии.'},
   {type:'grid',title:'Формула-1',prompt:'Три болида — <b>три команды</b>. Назовите каждую по порядку.',photos:[['f1_mercedes.jpg','Mercedes'],['f1_audi.jpg','Audi'],['f1_alpine.jpg','Alpine']],answer:'1 — Mercedes, 2 — Audi, 3 — Alpine',expl:'Серебристая машина — Mercedes, вторая — Audi, сине-розовая — Alpine.'},
   {type:'grid',title:'Когда они ещё не были знамениты',prompt:'Три фотографии знаменитостей <b>в молодости</b>. Узнайте каждого.',photos:[['young_mironov.jpg','Андрей Миронов'],['young_bilan.jpg','Дима Билан'],['young_vysotsky.jpg','Владимир Высоцкий']],answer:'1 — Андрей Миронов, 2 — Дима Билан, 3 — Владимир Высоцкий',expl:'Андрей Миронов, Дима Билан и Владимир Высоцкий — в самом начале пути.'},
   {type:'doc',inline:LILY,style:'dossier',stamp:'ЗАДАЧА НА ЛОГИКУ',title:'Математика против интуиции',prompt:'Не спешите с первым ответом, который приходит в голову.',answer:'На 47-й день',expl:'Площадь удваивается каждый день. Если на 48-й день озеро покрыто целиком, то накануне — на 47-й день — была покрыта ровно половина.'},
   {type:'doc',doc:'big_screen_chkg.txt',inline:CHGK_DESC,style:'dossier',stamp:'НЕУКЛЮЖЕЕ ОПИСАНИЕ',title:'Кадр решает всё',prompt:'Узнайте телевизионную игру по описанию.',answer:'«Что? Где? Когда?»',expl:'Круглый стол, минута на обсуждение, знатоки и крутящийся волчок — конечно, это «Что? Где? Когда?».'},
   {type:'doc',inline:EVEREST,style:'dossier',stamp:'ФИЗИКА В КИНО',title:'Физика большого экрана',prompt:'Объясните, почему так происходит.',answer:'Из-за низкого атмосферного давления',expl:'Кипение начинается, когда давление пара внутри пузырьков сравнивается с внешним давлением. На высоте атмосферное давление ниже — поэтому вода закипает при меньшей температуре.',fact:'<b>Интересный факт:</b> на Эвересте из-за низкой температуры кипения воды приготовить обычное яйцо вкрутую значительно сложнее.'}
 ]},
 {id:'finale',title:'Восстановление новогоднего эфира',part:'Поздравление',icon:'bell',flavor:'Все блоки на месте. Осталось настроить пульт, собрать поздравление и запустить куранты.',tasks:[{type:'fin',title:'Пульт главного эфира'}]}
];
const TICKERS=[
 'Сигнал нестабилен… Из праздничного эфира исчезла музыка. Восстановите музыкальный архив.',
 'Музыка вернулась! Но пульт потерял любимые передачи. Опознайте заставки.',
 'Передачи в сетке. Архив историй рассыпан — разгадайте дела.',
 'Истории рассказаны. В бюро находок — странные предметы. Опознайте их.',
 'Находки опознаны. Испытательный центр обесточен — добудьте код хранилища.',
 'Хранилище открыто! Остался Большой экран: кино, спорт и наука.',
 'Все блоки на месте. Настройте пульт и запустите новогодний эфир!',
 'ПРАЗДНИЧНЫЙ ЭФИР ВОССТАНОВЛЕН • С НОВЫМ ГОДОМ, ДОРОГИЕ ЗРИТЕЛИ!'
];

/* ---------------- состояние ---------------- */
let state={started:false,stage:0,task:-1,revealed:false,restored:[false,false,false,false,false,false,false],frags:[null,null,null,null],seal:false,muted:false,snow:1,td:{}};
try{ const s=JSON.parse(localStorage.getItem(SAVE_KEY)); if(s&&typeof s==='object')state=Object.assign(state,s); }catch(e){}
let saveT=null;
function save(){ clearTimeout(saveT); saveT=setTimeout(()=>{ try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){} },150); }
const tkey=()=>state.stage+':'+state.task;
function td(){ const k=tkey(); if(!state.td[k])state.td[k]={}; return state.td[k]; }
const restoredCount=()=>state.restored.filter(Boolean).length;

/* ---------------- цикл / снег / эффекты ---------------- */
const Loop={ups:new Set(),last:0};
function loop(t){ const dt=Math.min(.05,(t-Loop.last)/1000||0); Loop.last=t; Snow.draw(dt); FX.draw(dt); Loop.ups.forEach(f=>{try{f(dt);}catch(e){}}); requestAnimationFrame(loop); }
const Snow={cv:null,ctx:null,flakes:[],surge:1,
  init(){ this.cv=$('#snow'); this.ctx=this.cv.getContext('2d'); this.resize(); window.addEventListener('resize',()=>this.resize()); this.seed(); },
  resize(){ const d=Math.min(1.5,devicePixelRatio||1); this.cv.width=innerWidth*d; this.cv.height=innerHeight*d; this.ctx.setTransform(d,0,0,d,0,0); },
  seed(){ this.flakes=Array.from({length:130},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:1+Math.random()*2.6,s:.4+Math.random()*.9,ph:Math.random()*6.28,a:.25+Math.random()*.5})); },
  draw(dt){ const c=this.ctx; c.clearRect(0,0,innerWidth,innerHeight); if(!state.snow)return;
    const mult=(state.snow===2?1.8:1)*this.surge; c.fillStyle='#fff';
    for(const f of this.flakes){ f.y+=f.s*60*dt*mult; f.ph+=dt; f.x+=Math.sin(f.ph)*.4;
      if(f.y>innerHeight+6){f.y=-6;f.x=Math.random()*innerWidth;}
      c.globalAlpha=f.a; c.beginPath(); c.arc(f.x,f.y,f.r,0,6.28); c.fill(); }
    c.globalAlpha=1; }
};
const FX={cv:null,ctx:null,parts:[],rockets:[],fw:false,fwT:0,
  init(){ this.cv=$('#fx'); this.ctx=this.cv.getContext('2d'); this.resize(); window.addEventListener('resize',()=>this.resize()); },
  resize(){ const d=Math.min(1.5,devicePixelRatio||1); this.cv.width=innerWidth*d; this.cv.height=innerHeight*d; this.ctx.setTransform(d,0,0,d,0,0); },
  confetti(x,y,n=90){ const cols=['#ffd76a','#d64545','#3fae6a','#f6ead2','#5aa7d6','#e8a13c'];
    for(let i=0;i<n;i++){ const a=Math.random()*6.28,v=3+Math.random()*7;
      this.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,g:.16,life:1,dec:.008+Math.random()*.01,w:4+Math.random()*5,h:3+Math.random()*4,rot:Math.random()*6.28,vr:(Math.random()-.5)*.3,col:cols[i%6],shape:'rect'}); } },
  burst(x,y,col){ for(let i=0;i<64;i++){ const a=Math.random()*6.28,v=1.5+Math.random()*5.5;
      this.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.045,life:1,dec:.011+Math.random()*.012,r:1.4+Math.random()*2,col,shape:'dot'}); } },
  rocket(){ const cols=['#ffd76a','#ff6b6b','#6be09a','#8ec9ff','#ffb0e0'];
    this.rockets.push({x:innerWidth*(.15+Math.random()*.7),y:innerHeight+10,vy:-(9+Math.random()*4),ty:innerHeight*(.18+Math.random()*.35),col:cols[Math.floor(Math.random()*5)]}); },
  volley(){ for(let i=0;i<5;i++)setTimeout(()=>this.rocket(),i*160); },
  draw(dt){ const c=this.ctx; c.clearRect(0,0,innerWidth,innerHeight);
    if(this.fw){ this.fwT-=dt; if(this.fwT<=0){ this.fwT=.55+Math.random()*.5; this.rocket(); } }
    c.globalCompositeOperation='lighter';
    this.rockets=this.rockets.filter(r=>{ r.y+=r.vy; c.fillStyle=r.col; c.fillRect(r.x-1.5,r.y,3,10);
      if(r.y<=r.ty){ this.burst(r.x,r.y,r.col); SFX.play('pop'); return false; } return true; });
    this.parts=this.parts.filter(p=>{ p.life-=p.dec; if(p.life<=0)return false;
      p.x+=p.vx; p.y+=p.vy; p.vy+=p.g; p.vx*=.99;
      c.globalAlpha=Math.max(0,p.life); c.fillStyle=p.col;
      if(p.shape==='rect'){ p.rot+=p.vr; c.save(); c.translate(p.x,p.y); c.rotate(p.rot); c.fillRect(-p.w/2,-p.h/2,p.w,p.h); c.restore(); }
      else { c.beginPath(); c.arc(p.x,p.y,p.r,0,6.28); c.fill(); }
      return p.y<innerHeight+40; });
    c.globalAlpha=1; c.globalCompositeOperation='source-over'; }
};

/* ---------------- таймер ---------------- */
const Timer={int:null,left:0,total:0,running:false,onEnd:null,onTick:null,
  start(sec,onEnd,onTick){ this.stop(); this.total=sec; this.left=sec; this.running=true; this.onEnd=onEnd; this.onTick=onTick;
    this.int=setInterval(()=>{ this.left=Math.max(0,this.left-.1); this.onTick&&this.onTick(this.left,this.total);
      if(this.left<=0){ this.stop(); this.onEnd&&this.onEnd(); } },100); this.onTick&&this.onTick(this.left,this.total); },
  stop(){ clearInterval(this.int); this.int=null; this.running=false; },
  toggle(){ if(this.running)this.stop(); else if(this.left>0){ const l=this.left; this.start(l,this.onEnd,this.onTick); } },
  reset(){ this.stop(); this.left=0; }
};
function timerRing(){ const d=h('div','timer-ring',`<svg viewBox="0 0 110 110" width="110" height="110"><circle class="tr-bg" cx="55" cy="55" r="48"/><circle class="tr-fg" cx="55" cy="55" r="48" stroke-dasharray="301.6" stroke-dashoffset="0"/></svg><div class="tr-num">0</div>`);
  d.update=(left,total)=>{ const fg=d.querySelector('.tr-fg'),num=d.querySelector('.tr-num');
    fg.style.strokeDashoffset=(301.6*(1-left/total)).toFixed(1); num.textContent=Math.ceil(left); d.classList.toggle('low',left<=5); };
  return d; }

/* ---------------- студия ---------------- */
function buildStudio(){
  const bars=$('#bars'); for(let i=0;i<7;i++){ const b=h('i'); b.style.height=(6+i*2.2)+'px'; bars.appendChild(b); }
  const parts=$('#parts'); ['Музыка','Передачи','Истории','Находки','Испытания','Экран','Финал'].forEach(n=>parts.appendChild(h('div','part',`<span class="dot"></span><span>${n}</span>`)));
  const g=$('#garland'); let bulbs=''; const cols=['#ffd76a','#ff6b6b','#6be09a','#8ec9ff','#ffb0e0'];
  for(let i=0;i<21;i++){ const x=30+i*57, y=14+Math.sin(i*.62)*14+14;
    bulbs+=`<circle class="bulb off" data-i="${i}" cx="${x}" cy="${y}" r="7" fill="${cols[i%5]}" style="animation-delay:${(i*.37)%2.4}s"/>`; }
  g.innerHTML=`<path class="wire" d="M0 8 Q300 52 600 20 T1200 12"/>${bulbs}`;
  const t=$('#tree'); let orn=''; const oc=['#ffd76a','#ff6b6b','#8ec9ff','#6be09a','#ffb0e0','#e8a13c','#f6ead2'];
  [[100,52],[76,96],[126,92],[60,150],[140,146],[92,180],[120,214]].forEach((p,i)=>orn+=`<circle class="orn" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="9" fill="${oc[i]}" stroke="#00000044" stroke-width="2"/>`);
  let lights=''; for(let i=0;i<14;i++){ const y=46+i*15, w=14+i*6; lights+=`<circle class="tl orn" data-l="1" cx="${100+(i%2?w:-w)*.8}" cy="${y}" r="3.4" fill="#ffd76a" style="animation-delay:${i*.2}s"/>`; }
  t.innerHTML=`<path d="M100 18 132 70h-14l26 46h-16l30 52H42l30-52H56l26-46H68Z" fill="#0e3b2e" stroke="#1d6b45" stroke-width="3"/>
    <path d="M100 18 132 70h-14l26 46h-16l30 52H100Z" fill="#0a2a21"/>
    <rect x="90" y="220" width="20" height="26" rx="4" fill="#5a3a1a"/>
    <path d="M100 2l7 16 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2Z" fill="#ffd76a" class="tl" style="filter:drop-shadow(0 0 8px #ffd76a)"/>${orn}${lights}`;
}
function updateStudio(){
  const n=restoredCount(), launched=state.td['6:0']&&state.td['6:0'].launched;
  document.querySelectorAll('#parts .part').forEach((p,i)=>p.classList.toggle('on',state.restored[i]));
  document.querySelectorAll('#bars i').forEach((b,i)=>b.classList.toggle('on',i<n));
  $('#signalPct').textContent=(launched?100:12+n*12)+'%';
  const oa=$('#onair'); oa.className='onair'+(launched?' gold':n>0?' live':'');
  $('#onairTx').textContent=launched?'В ЭФИРЕ':n>0?'ВОССТАНОВЛЕНИЕ':'ЭФИР ПОВРЕЖДЁН';
  $('#clock').textContent=launched?'1 января • 00:00':'31 декабря • 23:'+String(31+n*4).padStart(2,'0');
  document.querySelectorAll('#garland .bulb').forEach((b,i)=>{ const on=i<3+n*3; b.classList.toggle('on',on); b.classList.toggle('off',!on); });
  document.querySelectorAll('#tree .orn').forEach(o=>{ if(o.dataset.l)o.classList.toggle('on',n>0||launched); else o.classList.toggle('on',state.restored[+o.dataset.i]); });
  const tk=TICKERS[launched?7:state.stage]; if($('#ticker').dataset.tx!==tk){ $('#ticker').dataset.tx=tk; $('#ticker').textContent=tk+'  ✦  '+tk+'  ✦  '+tk; }
  $('#muteBtn').innerHTML=icon(state.muted?'mute':'vol');
  Snow.surge=launched?2.4:1;
}
let toastT=null;
function toast(msg){ const t=$('#toast'); t.innerHTML=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),3800); }

/* ---------------- файлы ---------------- */
async function loadText(name){ if(textCache[name]!=null)return textCache[name];
  try{ const r=await fetch('assets/'+name); if(!r.ok)throw 0; const t=await r.text(); textCache[name]=t; fileStatus[name]='ok'; return t; }
  catch(e){ fileStatus[name]='bad'; return null; } }
async function preflight(){ for(const a of ASSETS){ try{ const r=await fetch('assets/'+a,{method:'HEAD'}); fileStatus[a]=r.ok?'ok':'bad'; }catch(e){ fileStatus[a]='unknown'; } } renderPanel(); sendSnapshot(); }
function missingCard(name){ return h('div','missing fade-up',`${icon('doc')}<h3>Запись не найдена в архиве</h3><p>Ведущая проверит папку assets — файл должен лежать там без переименования.</p><code>assets/${esc(name)}</code>`); }

/* ---------------- парсер chkg (markdown + plain) ---------------- */
function parseChGK(raw){
  const text=raw.replace(/\r/g,'').trim(); const items=[]; let cur=null,mode=null;
  const mdHead=/^#{1,6}\s*вопрос\s*(\d+)\s*[.:]?\s*(.*)$/i;
  const qRe=/^\s*вопрос\s*\d*\s*[:.\-–]?\s*(.*)$/i;
  const aMd=/^\*\*\s*ответ\s*:?\s*\*\*\s*[:.\-–]?\s*(.*)$/i;
  const aRe=/^\s*ответ\s*[:.\-–]?\s*(.*)$/i;
  const cMd=/^\*\*\s*(?:комментарий|пояснение)\s*:?\s*\*\*\s*[:.\-–]?\s*(.*)$/i;
  const cRe=/^\s*(?:комментарий|пояснение)\s*[:.\-–]?\s*(.*)$/i;
  const zRe=/^\s*зач[её]т\s*[:.\-–]?\s*(.*)$/i;
  const sRe=/^\s*(?:источники?|ист)\s*[:.\-–]?\s*(.*)$/i;
  const skipRe=/^\s*(?:автор|тур|редактор|дата)\s*[:.\-–]/i;
  const nRe=/^\s*\d+[.)]\s+(.*)$/;
  const push=(q,title)=>{cur={q:q||'',a:'',c:'',title:title||''};items.push(cur);mode='q';};
  const app=(m,s)=>{if(cur)cur[m]+=(cur[m]?'\n':'')+s;};
  for(const line of text.split('\n')){
    const t=line.trim();
    const mh=t.match(mdHead);
    if(mh){ push('',mh[2].trim()); continue; }
    if(/^#{1,6}\s/.test(t))continue;
    if(skipRe.test(t)){mode=null;continue;}
    const am=t.match(aMd)||t.match(aRe);
    if(am&&cur){ cur.a=am[1]||''; mode='a'; continue; }
    const cm=t.match(cMd)||t.match(cRe);
    if(cm&&cur){ cur.c=cm[1]||''; mode='c'; continue; }
    const q=t.match(qRe),z=t.match(zRe),s=t.match(sRe),n=t.match(nRe);
    if(q){push(q[1]);}
    else if(z&&cur){cur.a=cur.a?cur.a+' (зачёт: '+z[1]+')':z[1];mode='a';}
    else if(s&&cur){if(s[1])cur.c+=(cur.c?'\n':'')+'Источник: '+s[1];mode=null;}
    else if(n&&(!cur||cur.a)){push(n[1]);}
    else if(t&&cur&&mode){app(mode,t);}
    else if(!t&&cur&&mode){app(mode,'');}
  }
  if(!items.length){
    text.split(/\n\s*\n/).forEach(b=>{b=b.trim();if(!b)return;
      const m=b.match(/ответ\s*[:.\-–]\s*([\s\S]*)$/i);
      items.push({q:m?b.slice(0,m.index).trim():b,a:m?m[1].trim():'',c:'',title:''});});
  }
  return items.map(it=>({title:it.title,q:it.q.replace(/^\s*вопрос\s*\d*\s*[:.\-–]?\s*/i,'').trim(),a:it.a.trim(),c:it.c.trim()})).filter(it=>it.q||it.a);
}
let chgkItems=null,chgkRaw=null;

/* ---------------- активный контроллер ---------------- */
let active={actions:{},onKey:null,onNext:null,privateAnswer:'',timer:null};
let cleanups=[];
const clean=f=>cleanups.push(f);
function runCleanups(){ cleanups.forEach(f=>{try{f();}catch(e){}}); cleanups=[]; }
function resetActive(){ active={actions:{},onKey:null,onNext:null,privateAnswer:'',timer:null}; }
function setAction(id,label,fn,kind){ active.actions[id]={label,fn,kind}; }

/* ---------------- вопрос → ответ ---------------- */
function questionView(cfg){
  const d=td(); const wrap=h('div','screen');
  wrap.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
  wrap.appendChild(h('div','kicker fade-up',`<span class="chip">${cfg.kicker}</span><span class="cnt">${cfg.count||''}</span>`));
  wrap.appendChild(h('h1','q-title fade-up d1',cfg.title));
  if(cfg.prompt)wrap.appendChild(h('div','q-prompt fade-up d1',cfg.prompt));
  const body=h('div','q-body fade-up d2'); wrap.appendChild(body);
  if(cfg.body)body.appendChild(cfg.body);
  if(cfg.mediaNode)body.appendChild(cfg.mediaNode);
  let optEls=[];
  if(cfg.options){
    const og=h('div','opts'); body.appendChild(og);
    cfg.options.forEach((o,i)=>{
      const b=h('button','opt'); b.type='button';
      b.innerHTML=`<span class="letter">${LETTERS[i]}</span>`+(o.node?o.node:`<span>${o.label}</span>`);
      if(d[cfg.selKey||'sel']===i)b.classList.add('chosen');
      b.onclick=()=>{ if(state.revealed)return; d[cfg.selKey||'sel']=i; SFX.play('click');
        optEls.forEach((e,j)=>e.classList.toggle('chosen',j===i)); save(); sendSnapshot(); };
      og.appendChild(b); optEls.push(b);
    });
    setAction('opt1','Вариант А',()=>optEls[0].click());
    setAction('opt2','Вариант Б',()=>optEls[1].click());
    setAction('opt3','Вариант В',()=>optEls[2].click());
    setAction('opt4','Вариант Г',()=>optEls[3].click());
  }
  const answerBox=h('div'); body.appendChild(answerBox);
  function showAnswer(animate){
    answerBox.innerHTML='';
    const a=h('div','answer',`<div class="a-label">${icon('check')} ОТВЕТ</div><div class="a-main">${cfg.answer}</div>${cfg.expl?`<div class="a-expl">${cfg.expl}</div>`:''}${cfg.fact?`<div class="fact">${cfg.fact}</div>`:''}`);
    if(!animate)a.style.animation='none';
    answerBox.appendChild(a);
    if(cfg.options){ optEls.forEach((e,j)=>{ e.classList.toggle('correct',j===cfg.correct); e.classList.toggle('dim',j!==cfg.correct&&j!==d[cfg.selKey||'sel']); }); }
    if(cfg.onReveal)cfg.onReveal(answerBox);
  }
  if(state.revealed)showAnswer(false);
  else setAction('reveal','Показать ответ',()=>{ state.revealed=true; delete active.actions.reveal; SFX.play('reveal'); showAnswer(true);
    if(cfg.postMedia)playMediaFile(cfg.postMedia,'audio'); renderPanel(); sendSnapshot(); save(); },'gold');
  active.privateAnswer=`<b>${cfg.answer}</b>${cfg.expl?'<br>'+cfg.expl:''}`;
  return wrap;
}

/* ---------------- медиа ---------------- */
function playMediaFile(name,kind){
  const el=kind==='video'?document.createElement('video'):new Audio();
  let disposed=false;
  el.src='assets/'+name; SFX.setMedia(el);
  el.play().catch(()=>{});
  el.addEventListener('error',()=>{ if(disposed)return; fileStatus[name]='bad'; toast('Файл не найден: assets/'+name); renderPanel(); });
  clean(()=>{ disposed=true; try{el.pause();}catch(e){} });
  return el;
}
function audioVisual(task){
  const zone=h('div','media-zone'); const player=h('div','player');
  if(task.visual==='vinyl')player.innerHTML=`<div class="tonearm"></div><div class="vinyl"></div>`;
  else if(task.visual==='cassette')player.innerHTML=`${task.badge?`<span class="badge-rev">${task.badge}</span>`:''}<div class="cassette"><div class="label">АРХИВНАЯ КАССЕТА • ${task.badge?'REVERSE':'STEREO'}</div><div class="reels"><div class="reel ${task.badge?'rev':''}"></div><div class="reel ${task.badge?'rev':''}"></div></div></div>`;
  else player.innerHTML=`<div class="radio"><div class="dial"><div class="needle"></div></div><div class="grill"></div></div>`;
  player.appendChild(h('div','eq','<i></i>'.repeat(14)));
  player.appendChild(h('div','nowplaying','● ЗВУЧИТ В ЭФИРЕ'));
  zone.appendChild(player);
  const btn=h('button','playbtn',icon('play')+' СЛУШАТЬ'); zone.appendChild(btn);
  let el=null,disposed=false;
  function stop(){ if(el){try{el.pause();}catch(e){}} zone.classList.remove('playing'); btn.innerHTML=icon('play')+' СЛУШАТЬ'; }
  function play(){ if(!el||el.ended){ el=new Audio('assets/'+task.media); SFX.setMedia(el);
      el.addEventListener('error',()=>{ if(disposed)return; fileStatus[task.media]='bad'; zone.innerHTML=''; zone.appendChild(missingCard(task.media)); renderPanel(); });
      el.addEventListener('ended',stop); }
    el.play().then(()=>{ zone.classList.add('playing'); btn.innerHTML=icon('pause')+' ПАУЗА'; }).catch(()=>{}); }
  btn.onclick=()=>{ if(el&&!el.paused){ el.pause(); stop(); } else play(); };
  clean(()=>{disposed=true;stop();});
  setAction('play','▶ Воспроизвести',()=>{ if(el&&!el.paused){el.pause();stop();}else play(); },'primary');
  setAction('replay','⟳ Заново',()=>{ if(el){el.currentTime=0;} play(); });
  return zone;
}
function videoVisual(task){
  const zone=h('div','media-zone'); const frame=h('div','video-frame');
  const v=document.createElement('video'); v.src='assets/'+task.media; v.playsInline=true; v.preload='metadata';
  const ov=h('button','video-play',`<span>${icon('play')}</span>`);
  frame.appendChild(v); frame.appendChild(ov); zone.appendChild(frame);
  let disposed=false;
  v.addEventListener('error',()=>{ if(disposed)return; fileStatus[task.media]='bad'; zone.innerHTML=''; zone.appendChild(missingCard(task.media)); renderPanel(); });
  v.addEventListener('play',()=>frame.classList.add('playing'));
  v.addEventListener('pause',()=>frame.classList.remove('playing'));
  v.addEventListener('ended',()=>frame.classList.remove('playing'));
  ov.onclick=()=>{ SFX.setMedia(v); v.play().catch(()=>{}); };
  v.onclick=()=>{ if(v.paused){SFX.setMedia(v);v.play().catch(()=>{});}else v.pause(); };
  clean(()=>{disposed=true;try{v.pause();}catch(e){}});
  setAction('play','▶ / ⏸ Видео',()=>{ if(v.paused){SFX.setMedia(v);v.play().catch(()=>{});}else v.pause(); },'primary');
  setAction('replay','⟳ Заново',()=>{ v.currentTime=0; SFX.setMedia(v); v.play().catch(()=>{}); });
  return zone;
}
function imageVisual(task){ const z=h('div','media-zone'); const f=h('div','photo-frame');
  const img=h('img'); img.src='assets/'+task.media; img.alt='Кадр задания';
  img.onerror=()=>{ fileStatus[task.media]='bad'; z.innerHTML=''; z.appendChild(missingCard(task.media)); renderPanel(); };
  f.appendChild(img); z.appendChild(f); return z; }

/* ---------------- монтирование ---------------- */
function mountTask(el){
  const st=STAGES[state.stage],task=st.tasks[state.task];
  const kick=`ЭТАП ${state.stage+1} • ${st.title.toUpperCase()}`;
  const cnt=st.tasks.length>1?`ЗАДАНИЕ ${state.task+1} / ${st.tasks.length}`:'';
  const base={kicker:kick,count:cnt};
  switch(task.type){
  case 'audio': el.appendChild(questionView({...base,title:task.title,prompt:task.prompt,mediaNode:audioVisual(task),answer:task.answer,expl:task.expl})); break;
  case 'video': el.appendChild(questionView({...base,title:task.title,prompt:task.prompt,mediaNode:videoVisual(task),answer:task.answer,expl:task.expl})); break;
  case 'image': el.appendChild(questionView({...base,title:task.title,prompt:task.prompt,mediaNode:imageVisual(task),answer:task.answer,expl:task.expl})); break;
  case 'doc':{
    const body=h('div'); el.appendChild(questionView({...base,title:task.title,prompt:task.prompt,body,answer:task.answer,expl:task.expl,fact:task.fact,postMedia:task.postMedia}));
    const doc=h('div','doc '+task.style);
    doc.innerHTML=`<div class="doc-head"><span>${task.stamp||'АРХИВ ЭФИРА'}</span><span class="stamp">${task.stamp||'СЕКРЕТНО'}</span></div><div class="doc-body">…</div><div class="seal-wax">${icon('seal')}</div>`;
    body.appendChild(doc);
    const db=doc.querySelector('.doc-body');
    if(task.doc){ loadText(task.doc).then(t=>{ if(t!=null)db.textContent=t; else if(task.inline)db.textContent=task.inline; else {db.innerHTML='';db.appendChild(missingCard(task.doc));} }); }
    else db.textContent=task.inline||'';
    break; }
  case 'grid':{
    const body=h('div','photo-grid');
    task.photos.forEach((p,i)=>{ const card=h('div','photo-card');
      const ph=h('div','ph',`<span class="num">${i+1}</span>`); const img=h('img'); img.src='assets/'+p[0]; img.alt='Фото '+(i+1);
      img.onerror=()=>{ fileStatus[p[0]]='bad'; ph.innerHTML=''; ph.appendChild(missingCard(p[0])); };
      ph.appendChild(img); card.appendChild(ph);
      card.appendChild(h('div','cap'+(state.revealed?'':' hidden-cap'),p[1]));
      body.appendChild(card); });
    el.appendChild(questionView({...base,title:task.title,prompt:task.prompt,body,answer:task.answer,expl:task.expl,
      onReveal:()=>{ body.querySelectorAll('.cap').forEach((c,i)=>{ c.classList.remove('hidden-cap'); c.style.animationDelay=(i*.15)+'s'; }); }}));
    break; }
  case 'chgk': mountChgk(el,task,base); break;
  case 'object':{
    const body=h('div'); const sc=h('div','showcase',`<span class="tag">НАХОДКА №${state.task+1}</span>`);
    const img=h('img'); img.src='assets/'+task.media; img.alt='Странная находка';
    img.onerror=()=>{ fileStatus[task.media]='bad'; sc.innerHTML=''; sc.appendChild(missingCard(task.media)); renderPanel(); };
    sc.appendChild(img); body.appendChild(sc);
    el.appendChild(questionView({...base,title:task.title,prompt:task.prompt,body,answer:task.name,expl:'Исходное описание нейросети:',
      onReveal:box=>{ box.querySelector('.answer').appendChild(h('div','obj-desc',task.desc)); }}));
    active.privateAnswer=`<b>${task.name}</b><br>${task.desc}`;
    break; }
  case 'camp': mountCamp(el,base); break;
  case 'pat': mountPat(el,base); break;
  case 'cube': mountCube(el,base); break;
  case 'react': mountReact(el,base); break;
  case 'maze': mountMaze(el,base); break;
  case 'vault': mountVault(el,base); break;
  case 'fin': mountFin(el,base); break;
  }
}

/* ---------------- ЧГК ---------------- */
function mountChgk(el,task,base){
  const d=td(); const holder=h('div'); el.appendChild(holder);
  function build(){
    runCleanups(); holder.innerHTML=''; active.actions={}; active.onNext=null; active.privateAnswer='';
    const items=chgkItems||[]; const it=items[task.idx];
    if(!it||(!it.q&&!it.a)){
      const doc=h('div','doc dossier',`<div class="doc-head"><span>АРХИВ РАССЛЕДОВАНИЙ</span><span class="stamp">ДЕЛО №${task.idx+1}</span></div><div class="doc-body">Материалы дела ещё не переданы в архив.\n\nВедущая добавит вопрос и ответ в файл assets/chkg_questions.txt — место зарезервировано.</div><div class="seal-wax">${icon('seal')}</div>`);
      holder.appendChild(questionView({...base,title:task.title,prompt:'Папка пуста — вопрос появится после заполнения файла.',body:doc,answer:'Ответ ещё не добавлен',expl:'Место для ответа ведущей.'}));
      return;
    }
    const caseTitle=it.title||task.title;
    if(!d.opened){
      const env=h('div','envelope',`<div class="env-body"></div><div class="env-case">ДЕЛО №${task.idx+1}</div><div class="env-flap"></div><div class="env-seal">${icon('seal')}</div><div class="env-hint">НАЖМИТЕ, ЧТОБЫ ВСКРЫТЬ КОНВЕРТ</div>`);
      const wrap=h('div','screen'); wrap.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
      wrap.appendChild(h('div','kicker fade-up',`<span class="chip">${base.kicker}</span><span class="cnt">${base.count}</span>`));
      wrap.appendChild(h('h1','q-title fade-up d1',caseTitle));
      wrap.appendChild(h('div','q-prompt fade-up d1','В архиве хранится неразгаданная история. Вскройте конверт и обсудите вопрос.'));
      const bz=h('div','q-body fade-up d2'); bz.appendChild(env); wrap.appendChild(bz); holder.appendChild(wrap);
      const open=()=>{ d.opened=true; env.classList.add('open'); SFX.play('whoosh'); setTimeout(()=>{build();renderPanel();sendSnapshot();},750); save(); };
      env.onclick=open; setAction('reveal','Вскрыть конверт',open,'gold');
      active.privateAnswer=`<b>${esc(it.a||'—')}</b>${it.c?'<br>'+esc(it.c):''}`;
    } else {
      const doc=h('div','doc dossier',`<div class="doc-head"><span>АРХИВ РАССЛЕДОВАНИЙ</span><span class="stamp">ДЕЛО №${task.idx+1}</span></div><div class="seal-wax">${icon('seal')}</div>`);
      const db=h('div','doc-body'); db.textContent=it.q||'(Текст вопроса в файле не найден)'; doc.appendChild(db);
      holder.appendChild(questionView({...base,title:caseTitle,prompt:'Обсудите вопрос и дайте свой ответ.',body:doc,
        answer:esc(it.a||'Ответ в файле не заполнен'),expl:it.c?esc(it.c):''}));
    }
  }
  if(chgkItems==null){ holder.appendChild(h('div','q-prompt','Читаем архивный файл…'));
    loadText('chkg_questions.txt').then(t=>{ chgkRaw=t; chgkItems=t?parseChGK(t):[]; build(); renderPanel(); sendSnapshot(); }); }
  else build();
}

/* ---------------- лагерь ---------------- */
const CAMP_Q=[
 {q:'Какого цвета была палатка?',opts:['Зелёная','Оранжевая','Синяя','Красная'],c:1},
 {q:'Сколько поленьев лежало у костра?',opts:['Два','Три','Четыре','Пять'],c:1},
 {q:'Что висело на ветке ели справа?',opts:['Котелок','Гитара','Фонарь','Шапка'],c:2},
 {q:'Какого цвета кружка стояла у рюкзака?',opts:['Красная','Жёлтая','Белая','Зелёная'],c:0}
];
function campSceneSVG(){
  return `<svg viewBox="0 0 1000 540" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1226"/><stop offset="1" stop-color="#1c2a4d"/></linearGradient>
  <radialGradient id="cglow"><stop offset="0" stop-color="#ffd76a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs>
  <rect width="1000" height="540" fill="url(#csky)"/>
  <circle cx="830" cy="80" r="34" fill="#f6ead2"/><circle cx="818" cy="72" r="30" fill="#0e1830" opacity=".9"/>
  ${[[90,60],[200,40],[320,90],[460,50],[560,30],[660,80],[760,120],[940,60],[140,130],[400,130]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.4" fill="#f6ead2" opacity=".8"/>`).join('')}
  <path d="M0 380 Q250 340 500 372 T1000 366 V540 H0 Z" fill="#e8e4f0"/>
  <path d="M0 400 Q300 372 620 398 T1000 392 V540 H0 Z" fill="#d5d2e4"/>
  <g fill="#0a2a21"><path d="M60 380 100 250l40 130Z"/><path d="M70 330 100 230l30 100Z"/><path d="M900 380 950 220l50 160Z"/><path d="M915 320 950 200l35 120Z"/></g>
  <g><path d="M700 400 760 210l60 190Z" fill="#0e3b2e"/><path d="M715 340 760 190l45 150Z" fill="#14532d"/><path d="M730 285 760 175l30 110Z" fill="#1d6b45"/><rect x="752" y="398" width="16" height="26" fill="#5a3a1a"/>
    <path d="M760 250 q40 6 66 26" stroke="#5a3a1a" stroke-width="7" fill="none"/>
    <line x1="822" y1="276" x2="822" y2="300" stroke="#3a2c33" stroke-width="4"/>
    <circle class="lantern-glow" cx="822" cy="316" r="26" fill="url(#cglow)"/>
    <rect x="810" y="300" width="24" height="32" rx="6" fill="#e8b64c" stroke="#7a5a30" stroke-width="3"/><rect x="816" y="306" width="12" height="20" rx="3" fill="#fff3d6"/></g>
  <g><path d="M250 420 380 250l130 170Z" fill="#e07b2a"/><path d="M380 250 510 420h-60Z" fill="#c9661d"/><path d="M355 420 380 330l25 90Z" fill="#7a3a10"/><path d="M250 420 380 250" stroke="#ffd76a" stroke-width="4"/><path d="M380 250 510 420" stroke="#ffd76a" stroke-width="4"/></g>
  <g><ellipse cx="600" cy="452" rx="90" ry="20" fill="#b9b4cc"/><circle cx="600" cy="430" r="52" fill="url(#cglow)"/>
    <rect x="560" y="440" width="80" height="13" rx="6" fill="#7a4a20" transform="rotate(-8 600 446)"/>
    <rect x="562" y="448" width="80" height="13" rx="6" fill="#8a5a2a" transform="rotate(6 600 454)"/>
    <rect x="566" y="456" width="76" height="13" rx="6" fill="#6b3a16" transform="rotate(-3 600 462)"/>
    <path class="flame" d="M600 380c14 18 22 30 22 44a22 22 0 0 1-44 0c0-14 8-26 22-44Z" fill="#ff9d3a"/>
    <path class="flame f2" d="M600 402c8 11 13 18 13 27a13 13 0 0 1-26 0c0-9 5-16 13-27Z" fill="#ffd76a"/></g>
  <g><rect x="150" y="380" width="66" height="80" rx="14" fill="#2a5aa0"/><rect x="162" y="368" width="42" height="24" rx="10" fill="#1d4480"/><rect x="166" y="404" width="34" height="26" rx="8" fill="#1d4480"/><path d="M150 400h66" stroke="#ffd76a" stroke-width="4"/>
    <rect x="236" y="432" width="30" height="26" rx="5" fill="#d64545"/><path d="M266 438q14 4 0 16" stroke="#d64545" stroke-width="6" fill="none"/></g>
  <g transform="rotate(14 480 440)"><rect x="470" y="360" width="16" height="90" rx="7" fill="#8a5a2a"/><ellipse cx="478" cy="452" rx="26" ry="32" fill="#b98a2e"/><ellipse cx="478" cy="452" rx="9" ry="11" fill="#3a2410"/></g>
  <ellipse cx="380" cy="470" rx="180" ry="14" fill="#c9c4da" opacity=".6"/>
  </svg>`;
}
function mountCamp(el,base){
  const d=td(); if(!d.phase)d.phase='brief';
  const holder=h('div'); el.appendChild(holder);
  function build(){
    runCleanups(); holder.innerHTML=''; active.actions={}; active.onNext=null; active.privateAnswer='';
    if(d.phase==='brief'){
      const w=h('div','screen'); w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
      w.appendChild(h('div','kicker fade-up',`<span class="chip">${base.kicker}</span><span class="cnt">ИСПЫТАНИЕ 1 / 6</span>`));
      w.appendChild(h('h1','q-title fade-up d1','Лагерь под наблюдением'));
      w.appendChild(h('div','q-prompt fade-up d1','Сейчас появится сцена зимнего лагеря. У вас <b>25 секунд</b>, чтобы рассмотреть её как можно внимательнее. Потом сцена исчезнет — и последуют четыре вопроса по памяти. Обсуждайте вслух, что запомнили!'));
      const row=h('div','btn-row fade-up d2'); const b=h('button','btn big gold',icon('eye')+' НАЧАТЬ ПРОСМОТР • 25 С');
      b.onclick=startObserve; row.appendChild(b); w.appendChild(row); holder.appendChild(w);
      setAction('start','▶ Начать просмотр',startObserve,'primary');
      active.privateAnswer='Палатка оранжевая; поленьев 3; на ветке фонарь; кружка красная.';
    }
    else if(d.phase==='observe'){
      const w=h('div','screen'); w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
      w.appendChild(h('div','kicker',`<span class="chip">НАБЛЮДЕНИЕ</span><span class="cnt">ЗАПОМИНАЙТЕ ДЕТАЛИ</span>`));
      const row=h('div','timer-row'); const ring=timerRing();
      row.appendChild(ring); row.appendChild(h('div','timer-note','Рассматривайте сцену: цвета, количества, расположение предметов.'));
      w.appendChild(row); w.appendChild(h('div','camp-scene fade-up',campSceneSVG())); holder.appendChild(w);
      const toQ=()=>{ Timer.stop(); d.phase='q'; d.qi=0; state.revealed=false; SFX.play('static'); build(); renderPanel(); sendSnapshot(); save(); };
      ring.update(25,25); Timer.start(25,toQ,(l,t)=>ring.update(l,t)); clean(()=>Timer.stop()); active.timer=Timer;
      setAction('finish','⏭ Завершить досрочно',toQ,'gold');
      active.privateAnswer='Оранжевая палатка, 3 полена, фонарь на ветке, красная кружка у синего рюкзака.';
    }
    else if(d.phase==='q'){
      const q=CAMP_Q[d.qi];
      holder.appendChild(questionView({...base,count:`ВОПРОС ${d.qi+1} / 4 • ПО ПАМЯТИ`,title:'Лагерь под наблюдением',prompt:q.q,
        options:q.opts.map(o=>({label:o})),correct:q.c,selKey:'sel'+d.qi,answer:q.opts[q.c],expl:'Именно так было на сцене.'}));
      active.onNext=()=>{ state.revealed=false;
        if(d.qi<3){ d.qi++; build(); renderPanel(); sendSnapshot(); save(); return true; }
        d.phase='reward'; build(); renderPanel(); sendSnapshot(); save(); return true; };
      setAction('back','◀ Шаг назад',()=>{ if(d.qi>0){d.qi--;state.revealed=false;build();renderPanel();sendSnapshot();save();} });
    }
    else if(d.phase==='reward'){ awardFragment(0); holder.appendChild(rewardCard('I','За наблюдательность — первая часть кода хранилища.')); active.onNext=null; }
  }
  function startObserve(){ d.phase='observe'; SFX.play('whoosh'); build(); renderPanel(); sendSnapshot(); save(); }
  build();
}
function awardFragment(i){ if(state.frags[i]==null){ state.frags[i]=FRAG_DIGITS[i]; save(); } }
function rewardCard(rn,text){ const i={I:0,II:1,III:2,IV:3}[rn];
  return h('div','reward-card',`<div class="frag-label">ЧАСТЬ КОДА ${rn}</div><div class="frag">${FRAG_DIGITS[i]}</div><p>${text}</p>`); }

/* ---------------- закономерности ---------------- */
function arrowFig(deg,color,size){ return `<svg class="fig" style="color:${color};width:${size||64}px;height:${size||64}px;transform:rotate(${deg}deg)"><use href="#i-arrow"/></svg>`; }
function dotsFig(shape,count,color){
  let dots=''; const pos=[[50,50],[32,38],[68,38],[32,64],[68,64]];
  for(let i=0;i<count;i++)dots+=`<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="7" fill="#160b10"/>`;
  const body=shape==='circle'?`<circle cx="50" cy="50" r="40" fill="${color}"/>`:`<rect x="12" y="12" width="76" height="76" rx="10" fill="${color}"/>`;
  return `<svg class="fig" viewBox="0 0 100 100">${body}${dots}</svg>`;
}
const PAT_LEVELS=[
 {title:'Уровень 1 • Разминка',seq:[fig('circle','#d64545'),fig('tri','#3fae6a'),fig('square','#e8b64c'),fig('circle','#d64545'),fig('tri','#3fae6a')],
  opts:[{node:fig('circle','#d64545'),label:'Круг'},{node:fig('square','#e8b64c'),label:'Квадрат'},{node:fig('tri','#3fae6a'),label:'Треугольник'},{node:fig('square','#3fae6a'),label:'Квадрат'}],c:1,
  answer:'Золотой квадрат',expl:'Ряд повторяется по кругу: круг → треугольник → квадрат. После треугольника снова идёт золотой квадрат.'},
 {title:'Уровень 2 • Поворот',seq:[0,45,90,135,180].map(d=>arrowFig(d,'#5aa7d6')),
  opts:[{node:arrowFig(225,'#5aa7d6')},{node:arrowFig(270,'#5aa7d6')},{node:arrowFig(315,'#5aa7d6')},{node:arrowFig(180,'#5aa7d6')}],c:0,
  answer:'Стрелка, повёрнутая на 225° (влево-вниз)',expl:'Каждый шаг стрелка поворачивается на 45° по часовой стрелке: 0° → 45° → 90° → 135° → 180° → 225°.'},
 {title:'Уровень 3 • Двойное правило',seq:[dotsFig('circle',1,'#d64545'),dotsFig('square',2,'#3fae6a'),dotsFig('circle',3,'#e8b64c'),dotsFig('square',4,'#d64545')],
  opts:[{node:dotsFig('circle',5,'#3fae6a')},{node:dotsFig('square',5,'#3fae6a')},{node:dotsFig('circle',4,'#3fae6a')},{node:dotsFig('circle',5,'#d64545')}],c:0,
  answer:'Зелёный круг с пятью точками',expl:'Форма чередуется круг/квадрат, точек каждый раз на одну больше (1-2-3-4-5), цвет идёт по циклу красный → зелёный → золотой.'}
];
function mountPat(el,base){
  const d=td(); if(d.level==null)d.level=0;
  const holder=h('div'); el.appendChild(holder);
  function build(){
    runCleanups(); holder.innerHTML=''; active.actions={}; active.onNext=null; Timer.stop();
    if(d.level>2){ awardFragment(1); holder.appendChild(rewardCard('II','Система сломана — вторая часть кода ваша.')); return; }
    const L=PAT_LEVELS[d.level];
    const strip=h('div','seq-strip'); strip.innerHTML=`<span class="gears">${icon('gear')}</span>`;
    L.seq.forEach((s,i)=>{ strip.appendChild(h('div','seq-cell',s)); if(i<L.seq.length-1)strip.appendChild(h('span','seq-arrow-sep','→')); });
    strip.appendChild(h('span','seq-arrow-sep','→')); strip.appendChild(h('div','seq-cell q','?'));
    const body=h('div'); body.appendChild(strip);
    const trow=h('div','timer-row'); const ring=timerRing(); ring.update(30,30);
    const note=h('div','timer-note','На размышление — 30 секунд. Ведущая запускает таймер.');
    trow.appendChild(ring); trow.appendChild(note); body.appendChild(trow);
    holder.appendChild(questionView({...base,count:`УРОВЕНЬ ${d.level+1} / 3`,title:L.title,prompt:'Какая фигура должна стоять на месте вопроса?',body,
      options:L.opts,correct:L.c,selKey:'sel'+d.level,answer:L.answer,expl:L.expl}));
    if(d.timeup&&!state.revealed)note.innerHTML='<span class="timeup">ВРЕМЯ ВЫШЛО — ОБСУЖДАЙТЕ БЕЗ ТАЙМЕРА</span>';
    setAction('timer','⏱ Таймер 30 с',()=>{ if(Timer.running){Timer.stop();note.textContent='Таймер остановлен.';}
      else Timer.start(30,()=>{ d.timeup=true; note.innerHTML='<span class="timeup">ВРЕМЯ ВЫШЛО — ОБСУЖДАЙТЕ БЕЗ ТАЙМЕРА</span>'; SFX.play('wrong'); save(); },(l,t)=>ring.update(l,t)); },'primary');
    active.timer=Timer; clean(()=>Timer.stop());
    active.onNext=()=>{ state.revealed=false; d.level++; d.timeup=false; build(); renderPanel(); sendSnapshot(); save(); return true; };
    setAction('back','◀ Уровень назад',()=>{ if(d.level>0){d.level--;state.revealed=false;build();renderPanel();sendSnapshot();save();} });
  }
  build();
}

/* ---------------- кубики ---------------- */
function topGridSVG(cells){ let r=''; for(let y=0;y<3;y++)for(let x=0;x<3;x++){ const c=cells[y][x];
  r+=`<rect x="${x*30+2}" y="${y*30+2}" width="26" height="26" rx="4" fill="${c||'#17101c'}" stroke="#e8b64c55"/>`; }
  return `<svg class="figsvg" viewBox="0 0 92 92">${r}</svg>`; }
const G='#1d6b45',R='#b03a3a',Au='#e8b64c';
const CUBE_Q=[
 {q:'Сколько всего кубиков в конструкции?',opts:['11','12','13','14'].map(o=>({label:o})),c:2,answer:'13 кубиков',expl:'Нижний слой — кольцо из 8 кубиков, второй слой — 4 кубика по сторонам света и 1 золотой в центре. 8 + 4 + 1 = 13.'},
 {q:'Как конструкция выглядит сверху?',opts:[
    {node:topGridSVG([[R,G,R],[G,Au,G],[R,G,R]])},
    {node:topGridSVG([[G,R,G],[R,Au,R],[G,R,G]])},
    {node:topGridSVG([[G,G,G],[G,Au,G],[G,G,G]])},
    {node:topGridSVG([[G,R,G],[R,null,R],[G,R,G]])}],c:1,
  answer:'Углы — зелёные, стороны — красные, центр — золотой',expl:'Сверху видны углы нижнего кольца (зелёные), кубики второго слоя по сторонам (красные) и золотой кубик в центре.'},
 {q:'Где спрятан золотой кубик?',opts:['На самом верху конструкции','В центре, на втором уровне','В углу нижнего слоя','Под конструкцией'].map(o=>({label:o})),c:1,
  answer:'В центре, на втором уровне',expl:'Золотой кубик стоит в середине второго слоя — его видно через промежутки между красными кубиками, если смотреть по диагонали.'}
];
function mountCube(el,base){
  const d=td(); if(d.qi==null)d.qi=0; if(d.yaw==null)d.yaw=35; if(d.pitch==null)d.pitch=-24;
  const holder=h('div'); el.appendChild(holder);
  let yaw=d.yaw,pitch=d.pitch,speed=18,paused=false,drag=null,explode=0,explodeT=0;
  function build(){
    runCleanups(); holder.innerHTML=''; active.actions={}; active.onNext=null;
    if(d.qi>2){ awardFragment(2); holder.appendChild(rewardCard('III','Конструкция разобрана — третья часть кода ваша.')); return; }
    const Q=CUBE_Q[d.qi];
    const layout=h('div','cube-layout');
    const scene=h('div','cube-scene'); scene.innerHTML=`<div class="cube-shadow"></div><div class="cube-persp"><div class="cube-world"></div></div><div class="cube-hint">ПЕРЕТАСКИВАЙТЕ МЫШЬЮ, ЧТОБЫ ВРАЩАТЬ</div>`;
    const world=scene.querySelector('.cube-world'); const S=62,H=S/2; const cubeEls=[];
    CUBE_CELLS.forEach(c=>{ const cu=h('div','cube'+(c.c==='gold'?' goldpulse':'')); const cols=CUBE_FACE[c.c];
      const tr=[`translateZ(${H}px)`,`rotateY(180deg) translateZ(${H}px)`,`rotateY(90deg) translateZ(${H}px)`,`rotateY(-90deg) translateZ(${H}px)`,`rotateX(90deg) translateZ(${H}px)`,`rotateX(-90deg) translateZ(${H}px)`];
      cu.innerHTML=tr.map((t,i)=>`<div class="f" style="transform:${t};background:${cols[i]}"></div>`).join('');
      world.appendChild(cu); cubeEls.push({el:cu,c}); });
    function place(){ cubeEls.forEach(({el,c})=>{ const ex=explode*c.y*52;
      el.style.transform=`translate3d(${(c.x-1)*S}px,${-c.y*S+S/2-ex}px,${(c.z-1)*S}px)`; }); }
    const up=dt=>{ if(!paused&&!drag)yaw+=speed*dt; if(explodeT>0){ explodeT-=dt; explode=clamp(explode+dt*1.6,0,1); }
      world.style.transform=`rotateX(${pitch}deg) rotateY(${yaw}deg)`; place(); };
    Loop.ups.add(up); clean(()=>{Loop.ups.delete(up); d.yaw=yaw; d.pitch=pitch; save();});
    scene.addEventListener('pointerdown',e=>{ drag={x:e.clientX,y:e.clientY}; scene.setPointerCapture(e.pointerId); });
    scene.addEventListener('pointermove',e=>{ if(!drag)return; yaw+=(e.clientX-drag.x)*.45; pitch=clamp(pitch+(e.clientY-drag.y)*.3,-72,-4); drag={x:e.clientX,y:e.clientY}; });
    scene.addEventListener('pointerup',()=>drag=null);
    layout.appendChild(scene); layout.appendChild(h('div'));
    const body=h('div'); body.appendChild(layout);
    holder.appendChild(questionView({...base,count:`ВОПРОС ${d.qi+1} / 3`,title:'Посмотри с другой стороны',prompt:Q.q,body,
      options:Q.opts,correct:Q.c,selKey:'sel'+d.qi,answer:Q.answer,expl:Q.expl,onReveal:()=>{ if(d.qi===2)explodeT=1; }}));
    setAction('pause','⏸ / ▶ Вращение',()=>{paused=!paused;},'primary');
    setAction('slower','Медленнее',()=>speed=Math.max(4,speed-8));
    setAction('faster','Быстрее',()=>speed=Math.min(70,speed+8));
    active.onNext=()=>{ state.revealed=false; d.qi++; build(); renderPanel(); sendSnapshot(); save(); return true; };
    setAction('back','◀ Вопрос назад',()=>{ if(d.qi>0){d.qi--;state.revealed=false;build();renderPanel();sendSnapshot();save();} });
  }
  build();
}

/* ---------------- реакция ---------------- */
function symNode(name,big){ const gold=name==='gstar';
  return `<svg class="react-sym ${big?'pop':''}" style="color:${SYM_COLOR[name]};${gold?'filter:drop-shadow(0 0 30px #ffd76a)':''}"><use href="#i-${gold?'star':name}"/></svg>`; }
function mountReact(el,base){
  const d=td(); if(d.round==null)d.round=0; if(!d.phase)d.phase='intro';
  const holder=h('div'); el.appendChild(holder);
  const ROUNDS=[
   {name:'Счёт звёзд',seq:REACT_R1,ms:750,brief:'Сейчас символы будут быстро сменять друг друга. <b>Считайте вслух только золотые звёзды</b> — остальное игнорируйте. В конце спросим, сколько их было.',
    q:'Сколько золотых звёзд появилось?',opts:['Шесть','Семь','Восемь','Девять'].map(o=>({label:o})),c:1,answer:'Семь звёзд',expl:'Звёзды появлялись на 3-й, 6-й, 9-й, 12-й, 16-й, 19-й и 23-й позициях — всего семь.'},
   {name:'Редкий гость',seq:REACT_R2,ms:700,brief:'Среди привычных символов <b>один раз</b> мелькнёт редкий гость. Заметите его — запомните, кто это.',
    q:'Какой редкий символ мелькнул в потоке?',opts:['Звезда','Снежинка','Сердце','Колокольчик'].map(o=>({label:o})),c:2,answer:'Сердце',expl:'Единственное сердце появилось в середине потока — среди снежинок, ёлок, подарков и колокольчиков.'},
   {name:'Молния',seq:REACT_R3,ms:850,brief:'Финальный раунд на реакцию! Ловите <b>только золотую звезду</b>: как только участницы её видят — ведущая жмёт кнопку «ПОЙМАТЬ!» (или пробел). Белые звёзды — обманки!',catch:true}
  ];
  function build(){
    runCleanups(); holder.innerHTML=''; active.actions={}; active.onNext=null; active.onKey=null;
    if(d.round>2){ awardFragment(3); holder.appendChild(rewardCard('IV','Реакция титанов — четвёртая часть кода ваша. Код почти собран!')); return; }
    const R=ROUNDS[d.round];
    if(d.phase==='intro'){
      const w=h('div','screen'); w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
      w.appendChild(h('div','kicker fade-up',`<span class="chip">${base.kicker}</span><span class="cnt">РАУНД ${d.round+1} / 3</span>`));
      w.appendChild(h('h1','q-title fade-up d1',R.name));
      w.appendChild(h('div','q-prompt fade-up d1',R.brief));
      const row=h('div','btn-row fade-up d2'); const b=h('button','btn big gold',icon('play')+' ЗАПУСТИТЬ РАУНД');
      b.onclick=startRun; row.appendChild(b); w.appendChild(row); holder.appendChild(w);
      setAction('start','▶ Запустить раунд',startRun,'primary');
      active.privateAnswer=R.answer?`<b>${R.answer}</b>`:'Ловите золотые звёзды: позиции 4, 7, 10, 13, 15. Всего 5.';
    }
    else if(d.phase==='run'){
      const w=h('div','screen'); w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
      w.appendChild(h('div','kicker',`<span class="chip">РАУНД ${d.round+1} • ${R.name.toUpperCase()}</span><span class="cnt">НЕ МОРГАЙТЕ!</span>`));
      const arena=h('div','react-arena'); const flash=h('div','catch-flash'); arena.appendChild(flash);
      const symBox=h('div'); arena.appendChild(symBox); w.appendChild(arena);
      const prog=h('div','react-progress'); R.seq.forEach(()=>prog.appendChild(h('i'))); w.appendChild(prog);
      let cnt=null;
      if(R.catch){ cnt=h('div','react-count','ПОЙМАНО: 0 / 5'); cnt.style.textAlign='center'; cnt.style.marginTop='12px'; w.appendChild(cnt);
        const cb=h('button','catch-btn',icon('star')+' ПОЙМАТЬ!'); cb.onclick=doCatch; w.appendChild(cb); }
      holder.appendChild(w);
      let idx=-1,caught=0,caughtThis=false,t=null;
      function step(){ idx++;
        if(idx>=R.seq.length){ finish(); return; }
        caughtThis=false; symBox.innerHTML=symNode(R.seq[idx],true);
        prog.querySelectorAll('i').forEach((p,i)=>{ p.className=i<idx?'done':i===idx?'now':''; });
        t=setTimeout(step,R.ms); }
      function doCatch(){ if(idx<0||idx>=R.seq.length)return;
        if(R.seq[idx]==='gstar'&&!caughtThis){ caughtThis=true; caught++; cnt.textContent='ПОЙМАНО: '+caught+' / 5';
          flash.className='catch-flash good'; SFX.play('correct'); FX.confetti(innerWidth/2,innerHeight/2,26); }
        else { flash.className='catch-flash bad'; SFX.play('wrong'); }
        void flash.offsetWidth; }
      function finish(){ clearTimeout(t); d.phase=R.catch?'result':'q'; d.caught=caught; build(); renderPanel(); sendSnapshot(); save(); }
      setAction('replay','⟳ Повторить показ',()=>{ clearTimeout(t); idx=-1; caught=0; if(cnt)cnt.textContent='ПОЙМАНО: 0 / 5'; step(); });
      if(R.catch){ setAction('catch','★ ПОЙМАТЬ!',doCatch,'primary'); active.onKey=e=>{ if(e.code==='Space'){e.preventDefault();doCatch();return true;} return false; }; }
      clean(()=>clearTimeout(t));
      step();
      active.privateAnswer=R.answer?`<b>${R.answer}</b>`:'5 золотых звёзд на позициях 4, 7, 10, 13, 15.';
    }
    else if(d.phase==='q'){
      holder.appendChild(questionView({...base,count:`РАУНД ${d.round+1} / 3`,title:R.name,prompt:R.q,
        options:R.opts,correct:R.c,selKey:'sel'+d.round,answer:R.answer,expl:R.expl}));
      active.onNext=()=>{ state.revealed=false; d.round++; d.phase='intro'; build(); renderPanel(); sendSnapshot(); save(); return true; };
    }
    else if(d.phase==='result'){
      const n=d.caught||0;
      const w=h('div','screen'); w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
      w.appendChild(h('div','kicker',`<span class="chip">РАУНД 3 • ИТОГ</span>`));
      w.appendChild(h('h1','q-title','Реакция титанов'));
      w.appendChild(h('div','q-prompt',`Поймано золотых звёзд: <b>${n} из 5</b>. ${n>=4?'Молниеносно! Титаны аплодируют стоя.':n>=2?'Отличная охота — редкие звёзды не ушли!':'Звёзды оказались хитрыми — но эфир всё равно восстановлен!'}`));
      holder.appendChild(w);
      active.onNext=()=>{ d.round=3; d.phase='intro'; build(); renderPanel(); sendSnapshot(); save(); return true; };
      active.privateAnswer='Всего было 5 золотых звёзд.';
    }
  }
  function startRun(){ d.phase='run'; SFX.play('whoosh'); build(); renderPanel(); sendSnapshot(); save(); }
  build();
}

/* ---------------- лабиринт ---------------- */
function mountMaze(el,base){
  const d=td(); if(!d.phase)d.phase='brief';
  if(!d.pos)d.pos={x:1,y:1}; if(!d.keys)d.keys=[]; if(!d.traps)d.traps=[];
  const holder=h('div'); el.appendChild(holder); const T=56;
  const cell=(x,y)=>(MAZE_MAP[y]||'')[x]||'#';
  function build(){
    runCleanups(); holder.innerHTML=''; active.actions={}; active.onNext=null; active.onKey=null;
    if(d.phase==='brief'){
      const w=h('div','screen'); w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
      w.appendChild(h('div','kicker fade-up',`<span class="chip">${base.kicker}</span><span class="cnt">ИСПЫТАНИЕ 5 / 6</span>`));
      w.appendChild(h('h1','q-title fade-up d1','Охота за сокровищами'));
      w.appendChild(h('div','q-prompt fade-up d1','Перед вами карта древнего храма. Правила экспедиции:<br>• Найдите <b>три золотых ключа</b> в разных залах.<br>• Плиты с трещинами — <b>ловушки</b>: наступивший возвращается ко входу (ключи сохраняются).<br>• Дверь сокровищницы откроется только с тремя ключами.<br>Управление: стрелки или WASD на ноутбуке, можно кликать по соседней плитке.'));
      const row=h('div','btn-row fade-up d2'); const b=h('button','btn big gold',icon('map')+' НАЧАТЬ ЭКСПЕДИЦИЮ');
      b.onclick=()=>{d.phase='map';SFX.play('whoosh');build();renderPanel();sendSnapshot();save();};
      row.appendChild(b); w.appendChild(row); holder.appendChild(w);
      setAction('start','▶ Начать экспедицию',()=>{d.phase='map';build();renderPanel();sendSnapshot();save();},'primary');
      active.privateAnswer='Ключи: правый верхний зал, центральный зал, левый нижний зал. Ловушки обходятся через центральный коридор. Дверь — справа внизу.';
    }
    else {
      const w=h('div','screen'); w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
      w.appendChild(h('div','kicker',`<span class="chip">${base.kicker}</span><span class="cnt">ИСПЫТАНИЕ 5 / 6</span>`));
      w.appendChild(h('h1','q-title','Охота за сокровищами'));
      const mz=h('div','maze-wrap'); const hud=h('div','maze-hud','КЛЮЧИ:');
      for(let i=0;i<3;i++)hud.appendChild(h('div','keyslot'+(d.keys.includes(i)?' got':''),icon('key')));
      mz.appendChild(hud);
      let svg=`<svg class="maze-svg" viewBox="0 0 ${13*T} ${9*T}">`;
      for(let y=0;y<9;y++)for(let x=0;x<13;x++){ const c=cell(x,y),px=x*T,py=y*T;
        if(c==='#'){ svg+=`<rect x="${px}" y="${py}" width="${T}" height="${T}" fill="#232733" stroke="#3a4157" stroke-width="2"/><rect x="${px+4}" y="${py+4}" width="${T-8}" height="8" rx="3" fill="#3a4157" opacity=".6"/>`; }
        else { svg+=`<rect x="${px}" y="${py}" width="${T}" height="${T}" fill="#4d4237" stroke="#00000033" stroke-width="2" data-x="${x}" data-y="${y}" class="mz-floor" style="cursor:pointer"/>`; }
        if(c==='T'){ const hit=d.traps.includes(x+','+y);
          svg+=`<path class="trap-crack${hit?' hit':''}" d="M${px+12} ${py+10}l12 14-8 10 14 12M${px+34} ${py+8}l-6 16 12 10-6 14" stroke="${hit?'#d64545':'#1f1a14'}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
        if(c==='S')svg+=`<text x="${px+T/2}" y="${py+T-8}" text-anchor="middle" font-size="12" fill="#d9c9a3" font-family="Oswald">ВХОД</text>`;
        if(c==='K'){ const k=MAZE_KEYS.find(k=>k.x===x&&k.y===y);
          if(!d.keys.includes(k.id))svg+=`<g class="key-glow" style="color:#ffd76a"><use href="#i-key" x="${px+10}" y="${py+10}" width="36" height="36"/></g>`; }
        if(c==='D'){ svg+=`<g class="gate${d.open?' open':''}"><rect x="${px+4}" y="${py+2}" width="${T-8}" height="${T-4}" rx="6" fill="#8a5f1c" stroke="#e8b64c" stroke-width="3"/>${[0,1,2].map(i=>`<circle cx="${px+16+i*12}" cy="${py+T/2}" r="5" fill="#160b10"/>`).join('')}</g>`; }
        if(c==='X'){ svg+=`<g opacity="${d.open?1:.35}"><rect x="${px+10}" y="${py+22}" width="36" height="24" rx="4" fill="#b98a2e" stroke="#ffd76a" stroke-width="2"/><rect x="${px+10}" y="${py+14}" width="36" height="12" rx="6" fill="#e8b64c"/><circle cx="${px+28}" cy="${py+30}" r="4" fill="#160b10"/>${d.open?`<circle cx="${px+28}" cy="${py+26}" r="24" fill="#ffd76a" opacity=".25"/>`:''}</g>`; }
      }
      svg+=`<g class="maze-token" style="transform:translate(${d.pos.x*T+T/2}px,${d.pos.y*T+T/2}px)"><circle r="17" fill="#ffd76a" opacity=".28"/><circle r="12" fill="#f6ead2" stroke="#e8b64c" stroke-width="3"/><circle r="4" fill="#7a1f2b"/></g></svg>`;
      const sv=h('div','',svg); mz.appendChild(sv);
      const msg=h('div','maze-msg',d.phase==='won'?'Сокровище найдено! Печать хранителя — ваша.':'Найдите три ключа и откройте дверь сокровищницы.');
      if(d.phase==='won')msg.classList.add('good');
      mz.appendChild(msg); w.appendChild(mz); holder.appendChild(w);
      const svgEl=sv.querySelector('svg'),token=sv.querySelector('.maze-token');
      const say=(t,cls)=>{ msg.textContent=t; msg.className='maze-msg '+(cls||''); };
      function move(dx,dy){ if(d.phase==='won')return;
        const nx=d.pos.x+dx,ny=d.pos.y+dy,c=cell(nx,ny);
        if(c==='#'){ svgEl.classList.remove('shake'); void svgEl.offsetWidth; svgEl.classList.add('shake'); SFX.play('click'); return; }
        if(c==='D'&&!d.open){ if(d.keys.length<3){ say('Дверь заперта. Нужно три ключа — найдено: '+d.keys.length+'.','bad'); SFX.play('wrong'); }
          else { d.open=true; SFX.play('door'); say('Дверь открыта! Сокровище ждёт за ней.','good'); build(); renderPanel(); sendSnapshot(); save(); } return; }
        d.pos={x:nx,y:ny}; token.style.transform=`translate(${nx*T+T/2}px,${ny*T+T/2}px)`;
        if(c==='T'){ const id=nx+','+ny; if(!d.traps.includes(id))d.traps.push(id);
          SFX.play('trap'); say('Ловушка! Экспедиция возвращается ко входу. Ключи сохранены.','bad');
          svgEl.classList.add('shake'); setTimeout(()=>{ d.pos={x:1,y:1}; build(); renderPanel(); sendSnapshot(); save(); },550); }
        else if(c==='K'){ const k=MAZE_KEYS.find(k=>k.x===nx&&k.y===ny);
          if(k&&!d.keys.includes(k.id)){ d.keys.push(k.id); SFX.play('key'); say('Ключ найден! '+d.keys.length+' из 3.','good');
            setTimeout(()=>{build();renderPanel();sendSnapshot();},350); } }
        else if(c==='X'&&d.open){ d.phase='won'; state.seal=true; SFX.play('fanfare'); FX.confetti(innerWidth/2,innerHeight*.4,140);
          say('Сокровище найдено! Печать хранителя активирована.','good');
          setTimeout(()=>{build();renderPanel();sendSnapshot();},600); }
        save(); sendSnapshot(); }
      svgEl.addEventListener('pointerdown',e=>{ const r=e.target.closest('.mz-floor'); if(!r)return;
        const x=+r.dataset.x,y=+r.dataset.y,dx=x-d.pos.x,dy=y-d.pos.y;
        if(Math.abs(dx)+Math.abs(dy)===1)move(dx,dy); });
      active.onKey=e=>{ const m={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[e.code];
        if(m){ e.preventDefault(); move(m[0],m[1]); return true; } return false; };
      setAction('up','↑',()=>move(0,-1)); setAction('down','↓',()=>move(0,1));
      setAction('left','←',()=>move(-1,0)); setAction('right','→',()=>move(1,0));
      setAction('resetmap','⟳ Сбросить карту',()=>{ state.td[tkey()]={phase:'map'}; build(); renderPanel(); sendSnapshot(); save(); });
      if(d.phase==='won'){ active.onNext=null; setAction('next2','Далее →',()=>cmd({cmd:'next'}),'primary'); }
      active.privateAnswer='Ключи: (11,1), (5,5), (1,7). Безопасный путь через центральный коридор; дверь справа внизу.';
    }
  }
  build();
}

/* ---------------- хранилище ---------------- */
function mountVault(el,base){
  const d=td(); if(!d.input)d.input='';
  const holder=h('div'); el.appendChild(holder);
  function build(){
    runCleanups(); holder.innerHTML=''; active.actions={}; active.onKey=null;
    const w=h('div','screen'); w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
    w.appendChild(h('div','kicker fade-up',`<span class="chip">${base.kicker}</span><span class="cnt">ИСПЫТАНИЕ 6 / 6</span>`));
    w.appendChild(h('h1','q-title fade-up d1','Последний рубеж'));
    w.appendChild(h('div','q-prompt fade-up d1',d.open?'Хранилище открыто! Внутри — <b>Сердце эфира</b>.':'Дверь хранилища заперта на четырёхзначный код. Части кода вы добыли в предыдущих испытаниях. Введите код на панели.'));
    const layout=h('div','vault-layout fade-up d2');
    const door=h('div','vault-door'+(d.open?' open':''));
    door.innerHTML=`<div class="vault-light">${icon('star')}</div>
      <svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="192" fill="#2b2018" stroke="#e8b64c" stroke-width="6"/>
      <g class="vault-disc"><circle cx="200" cy="200" r="168" fill="#3a2c33" stroke="#b98a2e" stroke-width="4"/>
      ${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return `<circle cx="${200+Math.cos(a)*140}" cy="${200+Math.sin(a)*140}" r="12" fill="#8a5f1c" stroke="#e8b64c" stroke-width="3"/>`;}).join('')}
      <circle cx="200" cy="200" r="96" fill="#241a26" stroke="#e8b64c" stroke-width="4"/>
      <g class="vault-handle"><circle cx="200" cy="200" r="52" fill="none" stroke="#ffd76a" stroke-width="12"/>
      ${[0,1,2].map(i=>{const a=i*Math.PI*2/3;return `<line x1="200" y1="200" x2="${200+Math.cos(a)*88}" y2="${200+Math.sin(a)*88}" stroke="#ffd76a" stroke-width="12" stroke-linecap="round"/>`;}).join('')}
      <circle cx="200" cy="200" r="18" fill="#e8b64c"/></g></g></svg>`;
    layout.appendChild(door);
    const panel=h('div','vault-panel'); const slots=h('div','code-slots');
    ['I','II','III','IV'].forEach((rn,i)=>{ const got=state.frags[i]!=null;
      slots.appendChild(h('div','code-slot'+(got?'':' empty'),`<span class="rn">ЧАСТЬ ${rn}</span><span class="dg">${got?state.frags[i]:'?'}</span>`)); });
    panel.appendChild(slots);
    if(!d.open){
      const inp=h('div','code-input');
      for(let i=0;i<4;i++)inp.appendChild(h('span',d.input[i]?'filled':'',d.input[i]||'·'));
      panel.appendChild(inp);
      const kp=h('div','keypad');
      ['1','2','3','4','5','6','7','8','9','⌫','0','ВВОД'].forEach(k=>{ const b=h('button',k.length>1?'fn':'',k); b.onclick=()=>press(k); kp.appendChild(b); });
      panel.appendChild(kp);
    } else {
      panel.appendChild(h('div','answer',`<div class="a-label">${icon('check')} КОД ПРИНЯТ</div><div class="a-main">3112 — это 31 декабря</div><div class="a-expl">Дата, ради которой всё затевалось. Части кода: 3 • 1 • 1 • 2. Испытательный центр снова в эфире!</div>`));
    }
    panel.appendChild(h('div','seal-line'+(state.seal?' ok':''),icon('seal')+(state.seal?' ПЕЧАТЬ ХРАНИТЕЛЯ АКТИВНА':' ПЕЧАТЬ ХРАНИТЕЛЯ НЕ НАЙДЕНА (можно ввести код и без неё)')));
    layout.appendChild(panel); w.appendChild(layout); holder.appendChild(w);
    function press(k){ if(d.open)return;
      if(k==='⌫'){ d.input=d.input.slice(0,-1); SFX.play('click'); }
      else if(k==='ВВОД'){ submit(); return; }
      else if(d.input.length<4){ d.input+=k; SFX.play('tick'); }
      build(); renderPanel(); sendSnapshot(); save(); }
    function submit(){
      if(d.input===VAULT_CODE){ d.open=true; SFX.play('door'); setTimeout(()=>SFX.play('fanfare'),900);
        FX.confetti(innerWidth/2,innerHeight*.45,160); build(); renderPanel(); sendSnapshot(); save(); }
      else { SFX.play('wrong'); const p=holder.querySelector('.vault-panel'); p.classList.add('shake');
        setTimeout(()=>{ d.input=''; build(); renderPanel(); sendSnapshot(); save(); },450); } }
    active.onKey=e=>{ if(d.open)return false;
      if(/^Digit\d$/.test(e.code)||/^Numpad\d$/.test(e.code)){ press(e.code.slice(-1)); return true; }
      if(e.code==='Backspace'){ press('⌫'); return true; }
      if(e.code==='Enter'){ submit(); return true; } return false; };
    setAction('hint','Подсказка (ведущей)',()=>toast('Подсказка ведущей: код — день и месяц главного зимнего праздника.'));
    active.privateAnswer=d.open?'<b>3112</b> — 31 декабря.':'<b>Код: 3112</b> (31 декабря). Части: I=3, II=1, III=1, IV=2.';
  }
  build();
}

/* ---------------- финал ---------------- */
function mountFin(el,base){
  const d=td(); if(d.step==null)d.step=0;
  if(!d.dials)d.dials=[0,0,0]; if(!d.placed)d.placed=[];
  const holder=h('div'); el.appendChild(holder);
  function build(){
    runCleanups(); holder.innerHTML=''; active.actions={}; active.onNext=null; active.onKey=null;
    const w=h('div','screen'); w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>`;
    holder.appendChild(w);
    const head=(k,t,p)=>{ w.appendChild(h('div','kicker fade-up',`<span class="chip">${k}</span>`));
      w.appendChild(h('h1','q-title fade-up d1',t)); if(p)w.appendChild(h('div','q-prompt fade-up d1',p)); };
    if(d.step===0){
      head('ФИНАЛ • ПУЛЬТ ГЛАВНОГО ЭФИРА','Восстановление новогоднего эфира','Шесть блоков вещания вернулись в эфир благодаря вам. Остался последний — <b>праздничное поздравление</b>. Пульт повреждён, поэтому собирать его будем вручную: три шага до курантов.');
      const list=h('div','checklist fade-up d2');
      ['Музыкальный архив','Телевизионная редакция','Архив историй','Бюро находок','Испытательный центр','Большой экран'].forEach((n,i)=>
        list.appendChild(h('div','check-item ok',icon('check')+n+' — восстановлен'+(i===4?'о':'а'))));
      list.appendChild(h('div','check-item',icon('bell')+'Поздравление — ожидает сборки'));
      w.appendChild(list);
      const row=h('div','btn-row'); const b=h('button','btn big gold',icon('next')+' К НАСТРОЙКЕ ПУЛЬТА');
      b.onclick=()=>adv(1); row.appendChild(b); w.appendChild(row);
      setAction('start','▶ К шагу 1',()=>adv(1),'primary');
      active.privateAnswer='Шаг 1: частоты 5 / 47 / 12. Шаг 2: «ДОРОГИЕ МАМА И БАБУЛЯ, С НОВЫМ ГОДОМ!» (лишние: ПОМЕХА, 404, СБОЙ). Шаг 3: запуск.';
    }
    else if(d.step===1){
      head('ШАГ 1 / 3 • НАСТРОЙКА ЧАСТОТ','Поймайте три частоты','Каждый блок вещания звучит на своей частоте. Подсказки — в том, что вы уже узнали за этот вечер. Крутите настройку: когда частота верна, экран сам зафиксируется.');
      const con=h('div','console fade-up d2');
      DIALS.forEach((D,i)=>{
        const locked=d.dials[i]===D.target;
        const t=h('div','tuner'+(locked?' locked':''));
        t.innerHTML=`<span class="locklamp"></span><div class="mini-crt"><div class="static"></div>${locked?icon(D.icon):''}</div>
          <h3>${D.label}</h3><div class="freq">${d.dials[i]}</div><div class="hint">${D.hint}</div>
          <div class="dial-row"><button class="step" data-d="-1">−</button><input type="range" min="0" max="60" value="${d.dials[i]}" ${locked?'disabled':''}><button class="step" data-d="1">+</button></div>`;
        const set=v=>{ if(d.dials[i]===D.target)return; d.dials[i]=clamp(v,0,60);
          if(d.dials[i]===D.target){ SFX.play('lock'); toast('Частота поймана: '+D.label.toLowerCase()+' — '+D.target); }
          else SFX.play('tick');
          build(); renderPanel(); sendSnapshot(); save(); };
        t.querySelectorAll('.step').forEach(b=>b.onclick=()=>set(d.dials[i]+ +b.dataset.d));
        t.querySelector('input').addEventListener('input',e=>set(+e.target.value));
        con.appendChild(t);
      });
      w.appendChild(con);
      if(DIALS.every((D,i)=>d.dials[i]===D.target)){
        w.appendChild(h('div','answer',`<div class="a-label">${icon('check')} ВСЕ ЧАСТОТЫ ПОЙМАНЫ</div><div class="a-expl">Музыка — 5, изображение — 47, куранты — 12. Пульт ожил. Переходим к поздравлению.</div>`));
        const row=h('div','btn-row'); const b=h('button','btn big gold',icon('next')+' К СБОРКЕ ПОЗДРАВЛЕНИЯ'); b.onclick=()=>adv(2); row.appendChild(b); w.appendChild(row);
        setAction('next2','▶ К шагу 2',()=>adv(2),'primary'); }
      active.privateAnswer='Правильные частоты: <b>5</b> (пять минут), <b>47</b> (половина озера), <b>12</b> (ударов курантов).';
    }
    else if(d.step===2){
      head('ШАГ 2 / 3 • СБОРКА ПОЗДРАВЛЕНИЯ','Соберите главную фразу эфира','Поздравление рассыпалось на слова, а в канал попали слова-помехи. Нажимайте слова <b>в правильном порядке</b> — фраза соберётся на нижней строке. Лишние слова вызовут помехи.');
      const line=h('div','phrase-line'+(d.placed.length===WORDS_TARGET.length?' done':''));
      if(!d.placed.length)line.appendChild(h('span','phrase-placeholder','ЗДЕСЬ СОБЕРЁТСЯ ПОЗДРАВЛЕНИЕ…'));
      d.placed.forEach(wi=>line.appendChild(h('span','pw',WORDS_BOARD[wi])));
      w.appendChild(line);
      const board=h('div','words-board fade-up d2');
      WORDS_BOARD.forEach((word,wi)=>{ const b=h('button','word-tile'+(d.placed.includes(wi)?' used':''),word);
        b.onclick=()=>{ if(d.placed.includes(wi))return;
          const expect=WORDS_TARGET[d.placed.length];
          if(word===expect){ d.placed.push(wi); SFX.play('pop');
            if(d.placed.length===WORDS_TARGET.length){ SFX.play('fanfare'); FX.confetti(innerWidth/2,innerHeight*.4,90); } }
          else { SFX.play('glitch'); b.classList.add('glitch'); setTimeout(()=>b.classList.remove('glitch'),450); }
          build(); renderPanel(); sendSnapshot(); save(); };
        board.appendChild(b); });
      w.appendChild(board);
      const row=h('div','btn-row');
      const undo=h('button','btn ghost',icon('back')+' Убрать последнее слово');
      undo.onclick=()=>{ d.placed.pop(); SFX.play('click'); build(); renderPanel(); sendSnapshot(); save(); };
      row.appendChild(undo);
      if(d.placed.length===WORDS_TARGET.length){ const b=h('button','btn big gold',icon('bell')+' К ЗАПУСКУ КУРАНТОВ'); b.onclick=()=>adv(3); row.appendChild(b);
        setAction('next2','▶ К шагу 3',()=>adv(3),'primary'); }
      w.appendChild(row);
      setAction('undo','⌫ Убрать слово',()=>{ d.placed.pop(); build(); renderPanel(); sendSnapshot(); save(); });
      active.privateAnswer='Порядок: ДОРОГИЕ → МАМА → И → БАБУЛЯ, → С → НОВЫМ → ГОДОМ! Помехи: ПОМЕХА, 404, СБОЙ.';
    }
    else if(d.step===3){
      head('ШАГ 3 / 3 • ЗАПУСК','Всё готово к эфиру','Проверка систем завершена. Одна кнопка отделяет нас от Нового года.');
      const list=h('div','checklist');
      ['Музыка','Передачи','Истории','Находки','Испытания','Большой экран','Поздравление'].forEach((n,i)=>{ const it=h('div','check-item',icon('check')+n);
        list.appendChild(it); const t=setTimeout(()=>{ it.classList.add('ok'); SFX.play('tick'); },400+i*320); clean(()=>clearTimeout(t)); });
      w.appendChild(list);
      const zone=h('div','launch-zone'); const b=h('button','launch-btn',icon('bell')+' ЗАПУСТИТЬ НОВОГОДНИЙ ЭФИР');
      b.onclick=launch; zone.appendChild(b); w.appendChild(zone);
      setAction('launch','★ ЗАПУСТИТЬ ЭФИР',launch,'primary');
      active.onKey=e=>{ if(e.code==='Enter'||e.code==='Space'){ e.preventDefault(); launch(); return true; } return false; };
      active.privateAnswer='Нажмите запуск: пойдёт отсчёт 10→1, затем куранты и салют.';
    }
    else if(d.step===4){ mountCelebration(w); }
  }
  function adv(s){ d.step=s; SFX.play('whoosh'); build(); renderPanel(); sendSnapshot(); save(); }
  function launch(){
    if(d.launched)return adv(4);
    const cd=h('div','countdown',`<div class="count-num">10</div><div class="count-label">ДО НОВОГО ГОДА</div>`);
    document.body.appendChild(cd); Snow.surge=3;
    let n=10; const num=cd.querySelector('.count-num');
    const iv=setInterval(()=>{ n--;
      if(n>0){ num.textContent=n; num.style.animation='none'; void num.offsetWidth; num.style.animation=''; SFX.play('tick'); }
      else { clearInterval(iv); cd.remove(); d.launched=true; d.step=4; state.restored[6]=true;
        SFX.play('fanfare'); FX.fw=true; FX.volley();
        let bells=0; const bi=setInterval(()=>{ SFX.play('bell'); if(++bells>=12)clearInterval(bi); },950);
        clean(()=>clearInterval(bi));
        build(); updateStudio(); renderPanel(); sendSnapshot(); save();
        toast('ЭФИР ВОССТАНОВЛЕН • С НОВЫМ ГОДОМ!'); }
    },1000);
    clean(()=>{clearInterval(iv);cd.remove();});
    SFX.play('tick');
  }
  function mountCelebration(w){
    w.classList.add('celebrate');
    w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>
      <div class="grand">С НОВЫМ<br>ГОДОМ!</div>
      <div class="personal">Дорогие мама и бабуля!<br>Праздничный эфир восстановлен — благодаря вам.</div>
      <div class="sign">Пусть новый год будет тёплым, светлым и полным любимых историй.<br>Ваша ведущая — Лизавета.</div>
      <div class="restored-row">${['Музыка','Передачи','Истории','Находки','Испытания','Экран','Поздравление'].map(n=>`<span>${icon('check')}${n}</span>`).join('')}</div>`;
    FX.fw=true; clean(()=>{FX.fw=false;});
    setAction('volley','★ Ещё салют',()=>{FX.volley();SFX.play('fanfare');},'primary');
    setAction('credits','Титры',showCredits);
    active.privateAnswer='Финал завершён. Можно запустить салют ещё раз или показать титры.';
  }
  function showCredits(){
    const c=h('div','credits',`<button class="iconbtn">${icon('x')}</button><div class="credits-roll"><div class="credits-in">
      <h2>Новогодний эфир</h2><p>операция «31 декабря»</p>
      <div class="role">В ГЛАВНЫХ РОЛЯХ</div><p>Мама и Бабуля</p>
      <div class="role">ВЕДУЩАЯ</div><p>Лизавета</p>
      <div class="role">ВОССТАНОВЛЕНО В ЭФИРЕ</div><p>Музыкальный архив • Телевизионная редакция<br>Архив историй • Бюро находок<br>Испытательный центр • Большой экран<br>Праздничное поздравление</p>
      <div class="role">ОСОБАЯ БЛАГОДАРНОСТЬ</div><p>Зрителям, которые не моргали,<br>считали звёзды и не попались в ловушки</p>
      <h2>С Новым годом!</h2><p>Эфир завершён. Обнимитесь.</p>
    </div></div>`);
    document.body.appendChild(c);
    c.querySelector('.iconbtn').onclick=()=>c.remove();
    clean(()=>c.remove());
  }
  build();
}

/* ---------------- заставки ---------------- */
function mountBrief(el){
  const st=STAGES[state.stage];
  const w=h('div','screen brief');
  w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>
    ${icon(st.icon,'big-ic')}
    <div class="stage-num">ЭТАП ${state.stage+1} ИЗ 7</div>
    <h1>${st.title}</h1>
    <div class="flavor">${st.flavor}</div>
    <div class="restore-tag">${icon('spark')} ВОССТАНАВЛИВАЕМ БЛОК: ${st.part.toUpperCase()}</div>`;
  el.appendChild(w);
  active.privateAnswer='Заставка этапа. Нажмите «Далее», чтобы начать.';
}
function mountIntro(el){
  const w=h('div','screen brief');
  w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>
    <div class="intro-title">НОВОГОДНИЙ ЭФИР</div>
    <div class="intro-sub">операция «31 декабря»</div>
    <div class="intro-plot">До Нового года — считанные минуты, но праздничный телевизионный эфир повреждён: из него исчезли музыка, любимые передачи, истории, развлечения и даже финальное поздравление.<br><br>Двум хранительницам эфира предстоит пройти семь этапов, восстановить каждый блок вещания и запустить куранты. Студия будет оживать вместе с вами.</div>
    <div class="intro-rules"><span>Играем вместе</span><span>Без очков и штрафов</span><span>Обсуждаем вслух</span><span>Ведущая управляет эфиром</span></div>`;
  const row=h('div','btn-row'); row.style.justifyContent='center';
  const b=h('button','btn big gold',icon('play')+' НАЧАТЬ ЭФИР'); b.onclick=()=>cmd({cmd:'start'}); row.appendChild(b);
  const f=h('button','btn ghost',icon('expand')+' Во весь экран'); f.onclick=toggleFullscreen; row.appendChild(f);
  w.appendChild(row);
  w.appendChild(h('div','intro-credits','Ведущая — Лизавета • В главных ролях — мама и бабуля'));
  el.appendChild(w);
  active.privateAnswer='Нажмите «Начать эфир». Полноэкранный режим — кнопка F.';
}

/* ---------------- рендер / навигация (защищённая) ---------------- */
let busy=false,busyWatch=null;
function render(){
  runCleanups(); Timer.stop(); resetActive();
  const el=$('#stage'); el.innerHTML='';
  try{
    if(!state.started)mountIntro(el);
    else if(state.task===-1)mountBrief(el);
    else mountTask(el);
  }catch(err){
    console.error('Сцена не собралась:',err);
    el.innerHTML='';
    el.appendChild(h('div','screen brief',`<h1>Сцена восстанавливается…</h1><div class="flavor">Ведущая: нажмите «Далее» (→), чтобы продолжить эфир. Прогресс сохранён.</div>`));
  }
  updateStudio(); renderPanel(); sendSnapshot(); save();
}
function transition(mut){
  if(busy)return; busy=true;
  clearTimeout(busyWatch); busyWatch=setTimeout(()=>{busy=false;},1600);
  SFX.play('static');
  const w=$('#wipe'),st=$('#stage');
  w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); st.classList.add('out');
  setTimeout(()=>{
    try{ mut(); }catch(e){ console.error(e); }
    render();
    st.classList.remove('out'); st.classList.add('in');
    setTimeout(()=>{ w.classList.remove('on'); st.classList.remove('in'); busy=false; clearTimeout(busyWatch); },280);
  },240);
}
function next(){
  const st=STAGES[state.stage];
  if(state.task===-1){ state.task=0; state.revealed=false; return; }
  if(state.task<st.tasks.length-1){ state.task++; state.revealed=false; return; }
  const wasNew=!state.restored[state.stage];
  state.restored[state.stage]=true;
  if(state.stage<6){ state.stage++; state.task=-1; state.revealed=false;
    if(wasNew){ SFX.play('restore'); setTimeout(()=>toast(`Блок «${st.part}» восстановлен • сигнал ${12+restoredCount()*12}%`),450); } }
}
function prev(){
  if(state.task>-1){ state.task--; }
  else if(state.stage>0){ state.stage--; state.task=STAGES[state.stage].tasks.length-1; }
  state.revealed=false;
}
function cmd(c){
  try{ SFX.ensure(); }catch(e){}
  switch(c.cmd){
    case 'start': transition(()=>{ state.started=true; state.stage=0; state.task=-1; state.revealed=false; }); break;
    case 'next': if(active.onNext&&active.onNext())break; transition(next); break;
    case 'prev': transition(prev); break;
    case 'jump': transition(()=>{ state.stage=c.s; state.task=-1; state.revealed=false; }); break;
    case 'reveal': if(active.actions.reveal)active.actions.reveal.fn(); break;
    case 'action': if(active.actions[c.id])active.actions[c.id].fn(); break;
    case 'timer': if(active.timer){ active.timer.toggle(); renderPanel(); sendSnapshot(); } break;
    case 'mute': state.muted=!state.muted; SFX.applyMute(); updateStudio(); renderPanel(); sendSnapshot(); save(); break;
    case 'snow': state.snow=(state.snow+1)%3; renderPanel(); sendSnapshot(); save(); break;
    case 'fullscreen': toggleFullscreen(); break;
    case 'resetTask': transition(()=>{ delete state.td[tkey()]; state.revealed=false; }); break;
    case 'resetAll':
      if(confirm('Сбросить весь прогресс и начать эфир заново?')){
        try{localStorage.removeItem(SAVE_KEY);}catch(e){}
        state={started:false,stage:0,task:-1,revealed:false,restored:[false,false,false,false,false,false,false],frags:[null,null,null,null],seal:false,muted:state.muted,snow:state.snow,td:{}};
        FX.fw=false; transition(()=>{}); }
      break;
  }
}
function toggleFullscreen(){ if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else document.documentElement.requestFullscreen().catch(()=>{}); }

/* ---------------- панель ---------------- */
let drawerOpen=false, privateShown=false, privateT=null;
function snapshot(){
  const st=STAGES[state.stage],task=state.task>=0?st.tasks[state.task]:null;
  return {type:'snapshot',to:'host',started:state.started,stage:state.stage,task:state.task,
    stageTitle:st.title,taskTitle:state.task===-1?'Заставка этапа':(task?task.title:''),
    pos:state.task===-1?'заставка':`${state.task+1} / ${st.tasks.length}`,
    actions:Object.entries(active.actions).map(([id,a])=>({id,label:a.label,kind:a.kind})),
    canReveal:!!active.actions.reveal,revealed:state.revealed,
    timer:active.timer?{left:active.timer.left,total:active.timer.total,running:active.timer.running}:null,
    restored:state.restored,frags:state.frags,seal:state.seal,muted:state.muted,snow:state.snow,
    answer:active.privateAnswer,files:ASSETS.map(a=>({name:a,status:fileStatus[a]})),
    maze:state.stage===4&&task&&task.type==='maze'};
}
function sendSnapshot(){ if(IS_HOST)return; Bus.send(snapshot()); }
function dispatch(c){ if(IS_HOST)Bus.send({to:'main',...c}); else cmd(c); }
function panelHTML(s){
  const acts=s.actions.filter(a=>!['opt1','opt2','opt3','opt4','up','down','left','right'].includes(a.id));
  const filesOk=s.files.filter(f=>f.status==='ok').length, filesBad=s.files.filter(f=>f.status==='bad').length;
  return `
  <div class="panel">
    <h2>${icon('gear')} ПУЛЬТ ВЕДУЩЕЙ</h2>
    ${IS_HOST?`<div class="conn ${remoteOnline?'ok':''}"><span class="dot"></span>${remoteOnline?'Экран участниц на связи':'Экран участниц не найден'}</div>`:''}
    <div class="p-sec"><div class="p-label">СЕЙЧАС В ЭФИРЕ</div>
      <div class="p-now">${s.started?`<b>Этап ${s.stage+1} • ${esc(s.stageTitle)}</b><br>${esc(s.taskTitle)} <span style="color:#8d7f8a">(${s.pos})</span>`:'Заставка. Нажмите «Начать эфир».'}</div>
    </div>
    <div class="p-sec"><div class="p-label">УПРАВЛЕНИЕ</div>
      <div class="p-grid">
        ${!s.started?`<button class="p-btn gold wide" data-cmd="start">▶ Начать эфир</button>`:`
        <button class="p-btn" data-cmd="prev">${icon('back')} Назад</button>
        <button class="p-btn primary" data-cmd="next">Далее ${icon('next')}</button>
        ${s.canReveal?`<button class="p-btn gold wide" data-cmd="reveal">${icon('eye')} Показать ответ</button>`:''}
        ${s.timer?`<button class="p-btn wide" data-cmd="timer">${icon('timer')} Таймер: ${s.timer.running?'стоп':'старт'} <span class="tval">${Math.ceil(s.timer.left)}с</span></button>`:''}
        ${acts.map(a=>`<button class="p-btn ${a.kind==='primary'?'primary':a.kind==='gold'?'gold':''} ${a.id==='launch'||a.id==='catch'?'wide':''}" data-act="${a.id}">${esc(a.label)}</button>`).join('')}
        ${s.maze?`<div style="grid-column:1/-1"><div class="dpad">
          <span></span><button data-act="up">↑</button><span></span>
          <button data-act="left">←</button><button data-act="down">↓</button><button data-act="right">→</button></div></div>`:''}
        <button class="p-btn wide" data-cmd="resetTask">${icon('replay')} Повторить задание сначала</button>`}
      </div>
    </div>
    <div class="p-sec"><div class="p-label">ЭТАПЫ</div>
      <div class="stage-chips">${STAGES.map((st,i)=>`<button class="stage-chip ${i===s.stage&&s.started?'cur':''} ${s.restored[i]?'done':''}" data-jump="${i}" title="${esc(st.title)}">${i+1}</button>`).join('')}</div>
      <div class="p-now" style="margin-top:8px;font-size:13px">Код: ${s.frags.map(f=>f==null?'?':f).join(' • ')} ${s.seal?'• печать ✓':''}</div>
    </div>
    <div class="p-sec"><div class="p-label">СЕКРЕТНО • ТОЛЬКО ВЕДУЩЕЙ</div>
      <div class="private">
        <button class="p-btn wide" id="pvToggle">${icon('eye')} ${privateShown?'Скрыть ответ':'Подглядеть ответ'}</button>
        <div class="pv-tx" id="pvTx" style="display:${privateShown?'block':'none'}">${s.answer||'—'}</div>
      </div>
    </div>
    <div class="p-sec"><div class="p-label">НАСТРОЙКИ</div>
      <div class="p-grid">
        <button class="p-btn" data-cmd="mute">${icon(s.muted?'mute':'vol')} ${s.muted?'Включить звук':'Выключить звук'}</button>
        <button class="p-btn" data-cmd="snow">${icon('snow')} Снег: ${['выкл','слабый','сильный'][s.snow]}</button>
        ${IS_HOST?`<button class="p-btn wide" id="openScreen">${icon('tv')} Открыть экран участниц</button>`:`
        <button class="p-btn" data-cmd="fullscreen">${icon('expand')} Полный экран</button>
        <button class="p-btn" id="openRemote">${icon('gear')} Пульт в окне</button>`}
        <button class="p-btn red wide" data-cmd="resetAll">${icon('x')} Сбросить весь прогресс</button>
      </div>
    </div>
    <div class="p-sec"><details><summary>ПРОВЕРКА ФАЙЛОВ (${filesOk} ✓ / ${filesBad} ✗ / ${s.files.length})</summary>
      <div class="files-list">${s.files.map(f=>`<div class="fl ${f.status==='ok'?'ok':f.status==='bad'?'bad':''}">${f.status==='ok'?'✓':f.status==='bad'?'✗':'…'} <code>assets/${f.name}</code></div>`).join('')}</div>
      ${chgkRaw?`<details style="margin-top:8px"><summary>ИСХОДНЫЙ ТЕКСТ chkg_questions.txt</summary><pre style="white-space:pre-wrap;font-size:12px;color:#d9c9a3">${esc(chgkRaw)}</pre></details>`:''}
    </details></div>
    <div class="p-sec"><div class="p-label">ГОРЯЧИЕ КЛАВИШИ</div>
      <div class="keys-help"><kbd>→</kbd> далее • <kbd>←</kbd> назад • <kbd>A</kbd> ответ • <kbd>T</kbd> таймер • <kbd>1–4</kbd> варианты • <kbd>Space</kbd> главное действие • <kbd>F</kbd> полный экран • <kbd>M</kbd> звук • <kbd>H</kbd> пульт<br>Лабиринт: <kbd>WASD</kbd>/стрелки • Код: цифры + <kbd>Enter</kbd></div>
    </div>
  </div>`;
}
function bindPanel(root){
  root.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>{ SFX.play('click'); dispatch({cmd:b.dataset.cmd}); });
  root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{ dispatch({cmd:'action',id:b.dataset.act}); });
  root.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{ SFX.play('click'); dispatch({cmd:'jump',s:+b.dataset.jump}); });
  const pv=root.querySelector('#pvToggle');
  if(pv)pv.onclick=()=>{ privateShown=!privateShown; clearTimeout(privateT);
    if(privateShown&&!IS_HOST)privateT=setTimeout(()=>{ privateShown=false; renderPanel(); },5000);
    renderPanel(); };
  const or=root.querySelector('#openRemote'); if(or)or.onclick=()=>window.open(location.pathname+'?mode=host','ny-host','width=900,height=900');
  const os=root.querySelector('#openScreen'); if(os)os.onclick=()=>window.open(location.pathname,'ny-screen');
}
function renderPanel(){
  if(IS_HOST){ renderRemote(); return; }
  const root=$('#drawerIn'); root.innerHTML=panelHTML(snapshot()); bindPanel(root);
}

/* ---------------- пульт-окно ---------------- */
let remoteOnline=false,remoteSnap=null,remoteLast=0;
function renderRemote(){
  const root=$('#remoteRoot'); if(!root)return;
  if(!remoteSnap||!remoteOnline){
    root.innerHTML=`<div class="remote-card"><div class="remote-off"><h2>${icon('gear')} ПУЛЬТ ВЕДУЩЕЙ</h2>
      <p>Экран участниц не найден. Откройте его в окне на телевизоре — пульт подключится автоматически.</p>
      <button class="btn big gold" id="openScreen2">${icon('tv')} ОТКРЫТЬ ЭКРАН УЧАСТНИЦ</button></div></div>`;
    const b=root.querySelector('#openScreen2'); if(b)b.onclick=()=>window.open(location.pathname,'ny-screen');
    return;
  }
  root.innerHTML=`<div class="remote-card">${panelHTML(remoteSnap)}</div>`; bindPanel(root);
}
function initRemote(){
  document.body.classList.add('remote-body');
  document.querySelectorAll('.studio,#snow,#fx,.grain,.vignette,.aurora,.host-toggle,.drawer,.ticker').forEach(e=>e.remove());
  const sc=h('div','remote-scroll'); const root=h('div'); root.id='remoteRoot'; root.style.width='100%'; root.style.display='flex'; root.style.justifyContent='center';
  sc.appendChild(root); document.body.appendChild(sc);
  Bus.init(msg=>{ if(msg.type==='snapshot'){ remoteSnap=msg; remoteOnline=true; remoteLast=Date.now(); renderRemote(); } });
  Bus.send({type:'hello',to:'main'});
  setInterval(()=>{ if(Date.now()-remoteLast>4000&&remoteOnline){ remoteOnline=false; renderRemote(); } Bus.send({type:'hello',to:'main'}); },2000);
  document.addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT')return;
    const map={ArrowRight:'next',ArrowLeft:'prev',KeyA:'reveal',KeyR:'reveal',KeyT:'timer',KeyM:'mute'};
    if(map[e.code]){ e.preventDefault(); dispatch({cmd:map[e.code]}); }
    if(/^Digit[1-4]$/.test(e.code))dispatch({cmd:'action',id:'opt'+e.code.slice(-1)});
    if(e.code==='Space'){ e.preventDefault(); const p=remoteSnap&&remoteSnap.actions.find(a=>a.kind==='primary'); if(p)dispatch({cmd:'action',id:p.id}); }
  });
  renderRemote();
}

/* ---------------- клавиатура ---------------- */
function bindKeys(){
  document.addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;
    if(active.onKey&&active.onKey(e))return;
    const map={ArrowRight:'next',PageDown:'next',ArrowLeft:'prev',PageUp:'prev',KeyA:'reveal',KeyR:'reveal',KeyT:'timer',KeyM:'mute',KeyF:'fullscreen'};
    if(map[e.code]){ e.preventDefault(); cmd({cmd:map[e.code]}); return; }
    if(/^Digit[1-4]$/.test(e.code)&&active.actions['opt'+e.code.slice(-1)]){ active.actions['opt'+e.code.slice(-1)].fn(); return; }
    if(e.code==='KeyH'){ drawerOpen=!drawerOpen; $('#drawer').classList.toggle('open',drawerOpen); return; }
    if(e.code==='Escape'){ drawerOpen=false; $('#drawer').classList.remove('open'); return; }
    if(e.code==='Space'){ e.preventDefault();
      const p=Object.entries(active.actions).find(([id,a])=>a.kind==='primary');
      if(p)p[1].fn(); else if(active.actions.reveal)active.actions.reveal.fn(); }
  });
}

/* ---------------- запуск ---------------- */
function initMain(){
  buildStudio(); Snow.init(); FX.init(); requestAnimationFrame(loop);
  Bus.init(msg=>{ if(msg.to==='main'&&msg.cmd)cmd(msg); if(msg.type==='hello')sendSnapshot(); });
  setInterval(sendSnapshot,1500);
  bindKeys();
  $('#hostToggle').onclick=()=>{ drawerOpen=!drawerOpen; $('#drawer').classList.toggle('open',drawerOpen); };
  $('#muteBtn').onclick=()=>cmd({cmd:'mute'});
  window.addEventListener('beforeunload',()=>{ try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){} });
  render();
  if(state.started)toast('Эфир продолжается с сохранённого места');
  preflight();
}
if(IS_HOST)initRemote(); else initMain();