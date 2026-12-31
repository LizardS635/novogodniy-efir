'use strict';
/* ================= НОВОГОДНИЙ ЭФИР • контент занимает экран ================= */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const d=document.createElement(t);if(c)d.className=c;if(x!=null)d.innerHTML=x;return d;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const icon=(n,c)=>`<svg class="ic ${c||''}"><use href="#i-${n}"/></svg>`;
const fig=(n,col)=>`<svg class="fig" style="color:${col}"><use href="#i-${n}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LET=['А','Б','В','Г'];
const SAVE='ny_efir_v6';

/* ---------------- звук ---------------- */
const SFX={ctx:null,media:null,
 ensure(){try{if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;this.ctx=new A();this.g=this.ctx.createGain();this.g.gain.value=.5;this.g.connect(this.ctx.destination);}if(this.ctx.state==='suspended')this.ctx.resume();return true;}catch(e){return false;}},
 tone(f,d,t='sine',v=.2,dl=0,fe){if(!this.ensure())return;const s=this.ctx.currentTime+dl,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=t;o.frequency.setValueAtTime(f,s);if(fe)o.frequency.exponentialRampToValueAtTime(fe,s+d);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.012);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(this.g);o.start(s);o.stop(s+d+.05);},
 noise(d,v=.15,dl=0,fc=1200){if(!this.ensure())return;const s=this.ctx.currentTime+dl,n=Math.floor(this.ctx.sampleRate*d),b=this.ctx.createBuffer(1,n,this.ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const src=this.ctx.createBufferSource(),g=this.ctx.createGain(),f=this.ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=fc;src.buffer=b;g.gain.value=v;src.connect(f);f.connect(g);g.connect(this.g);src.start(s);},
 play(n){if(S.muted)return;switch(n){
  case 'click':this.tone(880,.06,'triangle',.12);break;
  case 'static':this.noise(.22,.12,0,3000);break;
  case 'whoosh':this.noise(.35,.1,0,900);this.tone(220,.3,'sine',.06,0,90);break;
  case 'reveal':this.tone(659,.18,'triangle',.16);this.tone(880,.3,'triangle',.16,.12);break;
  case 'correct':[523,659,784,1047].forEach((f,i)=>this.tone(f,.22,'triangle',.15,i*.09));break;
  case 'wrong':this.tone(150,.14,'square',.1);this.tone(120,.18,'square',.1,.14);break;
  case 'tick':this.tone(1100,.04,'square',.08);break;
  case 'key':this.tone(1240,.14,'triangle',.16);this.tone(1860,.2,'sine',.1,.06);break;
  case 'trap':this.tone(90,.25,'sawtooth',.14);this.noise(.2,.12,0,500);break;
  case 'lock':this.tone(523,.14,'triangle',.15);this.tone(784,.26,'triangle',.15,.1);break;
  case 'bell':this.tone(440,1.3,'sine',.22);this.tone(880,1.1,'sine',.09);break;
  case 'fanfare':[392,523,659,784].forEach((f,i)=>this.tone(f,.34,'triangle',.16,i*.13));[784,1047].forEach((f,i)=>this.tone(f,.6,'triangle',.14,.55+i*.16));break;
  case 'restore':[523,659,880].forEach((f,i)=>this.tone(f,.3,'sine',.15,i*.11));break;
  case 'door':this.noise(.9,.14,0,300);[262,330,392,523].forEach((f,i)=>this.tone(f,.5,'triangle',.13,.4+i*.14));break;
  case 'glitch':this.tone(200,.1,'sawtooth',.1,0,60);break;
  case 'pop':this.tone(660,.08,'triangle',.12,0,990);break;}},
 setMedia(el){this.media=el;if(el)el.muted=S.muted;},
 mute(){if(this.media)this.media.muted=S.muted;}};

/* ---------------- содержимое ---------------- */
const TXT={
 yagoda:'«Небольшой плод постоянно находится в движении. Девушка вращает головой, приобретает известность, выглядит печальной и равнодушной, а её глаза перемещаются в разные стороны».',
 antonyms:'Я вам молчание оставлю про бесконечность.\nЭто молчание моё пусть никто не повторяет.\nПусть оно исчезнет в одном месте.\nЯ забираю у вас это молчание.\nЭто молчание про бесконечность.\nБесконечность, бесконечность,\nТишина часов наступила давно.\nБесконечность, бесконечность,\nПосоритесь ещё сильнее те, кто в мире.',
 bureau:'В рамках осуществления мероприятий по обеспечению сезонного перемещения трёх представителей семейства лошадиных установлено следующее:\nУказанные субъекты осуществляют согласованное передвижение по территории, характеризующейся пониженным температурным режимом.\nВ процессе перемещения фиксируется изменение календарного периода, а также существенное снижение температуры окружающей среды.\nПо предварительным данным, деятельность указанных субъектов оказывает непосредственное влияние на наступление зимнего периода.',
 chgk_desc:'«Там сидят несколько взрослых людей за круглым столом. Им дают коробки с бумажками, а они должны за минуту понять, что какой-то другой человек хотел сказать. Ещё там есть специальная крутящаяся тарелка, которая сама решает, кому сегодня будет стыдно за неправильный ответ. Иногда все долго думают, потом говорят что-то очень умное, а иногда просто смотрят друг на друга».',
 blue:'Летом 2002 года, когда внимание миллионов людей приковано к крупнейшему футбольному турниру, начинается расследование серии жестоких убийств. Преступник словно превращает места преступлений в собственные мрачные произведения: тела жертв обнаруживают в неестественных позах, а рядом оставляют послания, содержание которых заставляет следователей искать связь между событиями.\n\nНо у этой истории есть ещё одна странность. В одном случае послание написано на языке, который не должен был оказаться в материалах местного расследования. В другом повторяется та же закономерность, только языки меняются местами.\n\nВ дело оказываются втянуты два детектива. Один не привык доверять коллегам и предпочитает действовать самостоятельно. Другой пытается разобраться в происходящем, несмотря на чужое вмешательство и сопротивление официальных структур. Их методы не совпадают, а расследование постепенно выходит далеко за пределы одного преступления и даже одной страны.\n\nВопрос: гражданами каких двух государств являются главные герои этой истории?',
 lily:'Кувшинка каждый день удваивает площадь, которую занимает на поверхности озера. За 48 дней она полностью покрыла всё озеро. На какой день кувшинка покрывала ровно половину озера?',
 everest:'На вершине Эвереста вода закипает при температуре примерно 70 °C, а не при привычных 100 °C. Почему вода начинает кипеть значительно раньше, чем на уровне моря?'};
const CHGK=[
 {t:'Новогодняя почта',q:'В XIX веке в некоторых европейских городах накануне Нового года почтальоны получали необычно много писем. Но адресованы они были не родственникам, друзьям или знакомым. На конвертах могли указывать имена людей, которых отправитель никогда не встречал, а иногда и вовсе не существовало. Кому предназначались такие письма и почему их отправляли именно в конце декабря?',a:'Деду Морозу и другим рождественским или новогодним волшебным персонажам. Дети писали им письма с пожеланиями и просьбами о подарках.'},
 {t:'Пётр I и выражение «ходить под ель»',q:'Пётр I своим указом от 1699 года повелел праздновать Новый год 1 января и украшать дома веточками сосны, ели и можжевельника. Однако после смерти царя эта традиция прижилась далеко не везде, за исключением одного типа заведений, где хвойные деревья стояли на крышах круглый год. Из-за этого в русском языке появилось выражение «ходить под ель». О каких заведениях речь?',a:'Питейные заведения, трактиры.'},
 {t:'Лондонские будильщики',q:'В XIX веке в бедных районах Лондона существовала необычная профессия: люди за небольшую плату ходили рано утром по улицам и стреляли из трубочек сухим горохом по окнам верхних этажей. Иногда они использовали длинные палки, чтобы постучать в окно. Какую функцию выполняли эти люди?',a:'Будили рабочих к началу рабочего дня. Их называли knocker-ups.'},
 {t:'Исландский книжный потоп',q:'В Исландии перед Рождеством происходит необычное ежегодное событие, название которого можно перевести как «рождественский книжный потоп». Осенью издательства выпускают множество новых книг, специальный каталог помогает выбрать подарки, а в канун Рождества книги оказываются под ёлками во многих домах. Но на этом традиция не заканчивается: получив подарки, люди нередко проводят остаток праздничного вечера именно за тем занятием, ради которого эти подарки и выбирали. Что принято делать?',a:'Дарить друг другу книги накануне Рождества, а затем проводить вечер за чтением подаренных книг. Традиция называется Jólabókaflóð.'},
 {t:'Япония и 108 ударов колокола',q:'В новогоднюю ночь во многих буддийских храмах Японии звучит колокол. Его удары разносятся над окрестностями, и счёт здесь имеет особое значение: колокол ударяют ровно 108 раз. Считается, что каждый удар помогает человеку избавиться от одной из причин, мешающих ему обрести душевное спокойствие. С чем связано именно такое число ударов?',a:'Согласно буддийской традиции, 108 ударов символизируют очищение от 108 земных страстей, желаний или заблуждений, которые связывают человека и мешают ему достичь освобождения.'},
 {t:'Датский прыжок в Новый год',q:'В Дании существует новогодняя традиция, которая со стороны может показаться довольно странной. Незадолго до полуночи люди забираются на стулья или диваны и ждут боя часов. Когда наступает Новый год, они совершают короткое движение, которое символически помогает им перейти из старого года в новый. Считается, что если этого не сделать, можно навлечь на себя неудачу. Что именно делают датчане?',a:'В полночь они спрыгивают со стула или дивана, символически «прыгая» в новый год. По поверью, это приносит удачу.'}];
const OBJ=[
 {f:'mystery_object_1.png',n:'Смартфон',d:'«Гладкий чёрный леденец, который знает все ваши секреты. Люди гладят его пальцем сотни раз в день, а он в ответ показывает им кошек. Иногда требует поесть электричества через хвост».'},
 {f:'mystery_object_2.png',n:'Робот-пылесос',d:'«Послушный блин на колёсах. Сам ездит по квартире, ест пыль, разговаривает писком и периодически сдаётся перед носком. Кот считает его личным транспортом».'},
 {f:'mystery_object_3.png',n:'Зонт',d:'«Переносной купол от небесной воды. Распускается как цветок наоборот, живёт в прихожей и исчезает именно в дождь. Ветер считает его парусом».'},
 {f:'mystery_object_4.png',n:'Советская ручная механическая мясорубка',d:'«Чугунная улитка с ручкой. Прикручивается к столу, как железный ёж, и превращает ужин в фарш, если крутить её с решимостью. Электричество не нужно — только энтузиазм».'},
 {f:'mystery_object_5.png',n:'Советский дисковый телефон',d:'«Тяжёлый колокольчик с циферблатом-каруселью. Чтобы позвонить, нужно десять раз покрутить его палец. Провод держит его на привязи, как домашнего дракона. Умеет громко кричать по ночам».'}];
const MAZE=['#############','#S....#....K#','#.##..#.##..#','#.#...T..#..#','#.#.#.#.##.##','#...#K..T..##','##.####.#..##','#K....T..#DX#','#############'];
const MKEYS=[{x:11,y:1,id:0},{x:5,y:5,id:1},{x:1,y:7,id:2}];
const FRAG=['3','1','1','2'];
const R1=['snow','tree','star','gift','bell','star','moon','tree','star','snow','gift','star','bell','tree','snow','star','gift','moon','star','tree','snow','gift','star','bell'];
const R2=['snow','tree','gift','bell','snow','tree','gift','bell','snow','tree','gift','bell','snow','heart','tree','gift','bell','snow','tree','gift'];
const R3=['circle','tri','star','gstar','square','snow','gstar','tree','gift','gstar','bell','moon','gstar','tri','gstar','snow'];
const SYMC={star:'#ffd76a',gstar:'#ffd76a',snow:'#bfe3ff',tree:'#46c67d',gift:'#e2564f',bell:'#eda93f',moon:'#f8eed8',heart:'#d9569c',circle:'#57a9dd',tri:'#eda93f',square:'#a06ad6'};
const WT=['ДОРОГИЕ','МАМА','И','БАБУЛЯ,','С','НОВЫМ','ГОДОМ!'];
const WB=['С','ПОМЕХА','ГОДОМ!','МАМА','404','ДОРОГИЕ','НОВЫМ','СБОЙ','И','БАБУЛЯ,'];
const DIALS=[{l:'ЧАСТОТА МУЗЫКИ',t:5,i:'note',h:'Сколько минут обещала главная песня из музыкального архива?'},{l:'ЧАСТОТА ИЗОБРАЖЕНИЯ',t:47,i:'lily',h:'На какой день кувшинка покрыла ровно половину озера?'},{l:'ЧАСТОТА КУРАНТОВ',t:12,i:'clock',h:'Сколько ударов курантов провожает старый год?'}];
const CUBES=[];[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2]].forEach(p=>CUBES.push({x:p[0],y:0,z:p[1],c:'g'}));
[[1,0],[0,1],[2,1],[1,2]].forEach(p=>CUBES.push({x:p[0],y:1,z:p[1],c:'r'}));CUBES.push({x:1,y:1,z:1,c:'a'});
const CF={g:['#2f9160','#1f7049','#18583a','#12452c','#3fae72','#0d3320'],r:['#d05a55','#b03a3a','#93302f','#7c2827','#e0705f','#5f1d1d'],a:['#ffd76a','#e8b64c','#cf9c3a','#b0801f','#ffe9a0','#8a6420']};

const STAGES=[
 {id:'music',title:'Музыкальный архив',part:'Музыка',tasks:[
  {type:'audio',vis:'vinyl',title:'Пластинка №1',instr:'Назовите <b>исполнителя</b> песни.',media:'melody_antonov.mp3',answer:'Юрий Антонов',expl:'Это Юрий Антонов и его песня «Мечта сбывается».'},
  {type:'audio',vis:'cassette',badge:'РЕВЕРС',title:'Кассета №2',instr:'Песня звучит задом наперёд. Узнайте <b>композицию</b>.',media:'reverse_novogodnyaya.mp3',answer:'«Новогодняя» — Дискотека Авария',expl:'В оригинале — «Новогодняя» группы «Дискотека Авария».'},
  {type:'doc',text:TXT.yagoda,style:'telegram',stamp:'МАШИННЫЙ ПЕРЕВОД',title:'Шифровка №3',instr:'Узнайте <b>песню и исполнителя</b>.',answer:'«Ягода малинка» — ХАБИБ',expl:'Так машинный перевод мог бы изложить «Ягоду малинку» ХАБИБА.'},
  {type:'doc',text:TXT.antonyms,style:'antonyms',stamp:'ОТДЕЛ АНТОНИМОВ',title:'Дело об антонимах',instr:'Слова припева заменены на противоположные. Узнайте <b>песню</b>.',answer:'«Пять минут» — Людмила Гурченко',expl:'Оригинал — «Пять минут» из фильма «Карнавальная ночь». Послушайте, как должно было звучать.',post:'five_minutes_original.mp3'},
  {type:'doc',text:TXT.bureau,style:'bureau',stamp:'СПРАВКА №31-К',title:'Канцелярская справка',instr:'Песня пересказана канцелярским языком. Узнайте <b>композицию</b>.',answer:'«Три белых коня» — из фильма «Чародеи»',expl:'«Три белых коня» — песня из фильма «Чародеи». А теперь — оригинал.',post:'three_white_horses.mp3'}]},
 {id:'tv',title:'Телевизионная редакция',part:'Передачи',tasks:[
  {type:'video',title:'Заставка №1',instr:'Узнайте <b>передачу</b> по заставке.',media:'tv_world_animals.mp4',answer:'«В мире животных»',expl:'Легендарная заставка передачи «В мире животных».'},
  {type:'audio',vis:'radio',title:'Аудиозаставка №2',instr:'Узнайте <b>передачу</b> по музыкальной заставке.',media:'tv_big_races.mp3',answer:'«Большие гонки»',expl:'Это музыкальная заставка шоу «Большие гонки».'},
  {type:'image',title:'Кадр №3',instr:'Узнайте <b>передачу</b> по кадру.',media:'tv_gorodok.jpg',answer:'«Городок»',expl:'Юрий Стоянов и Илья Олейников — дуэт из «Городка».'},
  {type:'image',title:'Кадр №4',instr:'С какой передачей связана <b>Валентина Леонтьева</b>?',media:'tv_valentina_leontyeva.jpg',answer:'«От всей души»',expl:'Валентина Леонтьева — ведущая программы «От всей души».'},
  {type:'image',title:'Кадр №5',instr:'Узнайте <b>современное реалити-шоу</b>.',media:'tv_treasures_emperor.jpg',answer:'«Сокровища императора»',expl:'Это реалити-шоу «Сокровища императора».'}]},
 {id:'chgk',title:'Архив неразгаданных историй',part:'Истории',tasks:CHGK.map((c,i)=>({type:'chgk',idx:i,title:'Дело №'+(i+1)}))},
 {id:'bureau',title:'Бюро странных находок',part:'Находки',tasks:OBJ.map((o,i)=>({type:'object',oi:i,title:'Находка №'+(i+1),instr:'Что за предмет на витрине? <b>Назовите его.</b>'}))},
 {id:'lab',title:'Испытательный центр',part:'Испытания',tasks:[
  {type:'camp',title:'Лагерь под наблюдением'},{type:'pat',title:'Сломай систему'},{type:'cube',title:'Посмотри с другой стороны'},
  {type:'react',title:'Реакция титанов'},{type:'maze',title:'Охота за сокровищами'},{type:'vault',title:'Последний рубеж'}]},
 {id:'screen',title:'Большой экран',part:'Экран',tasks:[
  {type:'doc',text:TXT.blue,style:'dossier',stamp:'ДЕЛО №2002',title:'Таинственный сериал',instr:'Догадайтесь, что за сериал, и ответьте на <b>вопрос в конце текста</b>.',answer:'Южная Корея и Япония',expl:'Это сериал The Blue Road. Его главные герои — детективы из Южной Кореи и Японии.'},
  {type:'grid',title:'Формула-1',instr:'Назовите <b>три команды</b> по порядку.',photos:[['f1_mercedes.jpg','Mercedes'],['f1_audi.jpg','Audi'],['f1_alpine.jpg','Alpine']],answer:'1 — Mercedes, 2 — Audi, 3 — Alpine',expl:'Серебристая машина — Mercedes, вторая — Audi, сине-розовая — Alpine.'},
  {type:'grid',title:'Когда они ещё не были знамениты',instr:'Узнайте <b>каждого</b> на фото в молодости.',photos:[['young_mironov.jpg','Андрей Миронов'],['young_bilan.jpg','Дима Билан'],['young_vysotsky.jpg','Владимир Высоцкий']],answer:'1 — Андрей Миронов, 2 — Дима Билан, 3 — Владимир Высоцкий',expl:'Андрей Миронов, Дима Билан и Владимир Высоцкий — в начале пути.'},
  {type:'doc',text:TXT.lily,style:'dossier',stamp:'ЗАДАЧА НА ЛОГИКУ',title:'Математика против интуиции',instr:'Ответьте на вопрос задачи. Не спешите с первым ответом.',answer:'На 47-й день',expl:'Площадь удваивается каждый день. Если на 48-й день озеро покрыто целиком, то накануне — на 47-й день — была покрыта ровно половина.'},
  {type:'doc',text:TXT.chgk_desc,style:'dossier',stamp:'НЕУКЛЮЖЕЕ ОПИСАНИЕ',title:'Кадр решает всё',instr:'Узнайте <b>телевизионную игру</b> по описанию.',answer:'«Что? Где? Когда?»',expl:'Круглый стол, минута на обсуждение, знатоки и крутящийся волчок — это «Что? Где? Когда?».'},
  {type:'doc',text:TXT.everest,style:'dossier',stamp:'ФИЗИКА В КИНО',title:'Физика большого экрана',instr:'Объясните, <b>почему</b> так происходит.',answer:'Из-за низкого атмосферного давления',expl:'Кипение начинается, когда давление пара внутри пузырьков сравнивается с внешним. На высоте давление ниже — вода закипает при меньшей температуре.',fact:'<b>Интересный факт:</b> на Эвересте из-за низкой температуры кипения приготовить обычное яйцо вкрутую значительно сложнее.'}]},
 {id:'finale',title:'Восстановление эфира',part:'Поздравление',tasks:[{type:'fin',title:'Пульт главного эфира'}]}];
const TICK=['Сигнал нестабилен… Из эфира исчезла музыка. Восстановите музыкальный архив.','Музыка вернулась! Опознайте заставки любимых передач.','Передачи в сетке. Разгадайте дела из архива историй.','Истории рассказаны. Опознайте странные находки.','Находки опознаны. Пройдите испытания и добудьте код хранилища.','Хранилище открыто! Верните Большой экран: кино, спорт и науку.','Все блоки на месте. Настройте пульт и запустите куранты!','ПРАЗДНИЧНЫЙ ЭФИР ВОССТАНОВЛЕН • С НОВЫМ ГОДОМ!'];

/* ---------------- состояние ---------------- */
let S={started:false,stage:0,task:0,revealed:false,restored:[0,0,0,0,0,0,0],frags:[null,null,null,null],muted:false,snow:1,td:{}};
try{const s=JSON.parse(localStorage.getItem(SAVE));if(s&&typeof s==='object')S=Object.assign(S,s);}catch(e){}
let svT=null;
function save(){clearTimeout(svT);svT=setTimeout(()=>{try{localStorage.setItem(SAVE,JSON.stringify(S));}catch(e){}},120);}
const tk=()=>S.stage+':'+S.task;
function td(){const k=tk();if(!S.td[k])S.td[k]={};return S.td[k];}
const rc=()=>S.restored.filter(Boolean).length;
const finLaunched=()=>!!(S.td['6:0']&&S.td['6:0'].launched);
function signalPct(){
 const tot=STAGES.reduce((a,s)=>a+s.tasks.length,0);let done=0;
 STAGES.forEach((s,i)=>{if(S.restored[i]&&i!==S.stage)done+=s.tasks.length;});
 if(S.started){const i=S.stage,n=STAGES[i].tasks.length;let p=Math.min(S.task,n);
  const t=STAGES[i].tasks[S.task],d=S.td[i+':'+S.task]||{};
  if(t){if(t.type==='fin')p+=d.launched?1:clamp((d.step||0)/4,0,1);
   else if(S.revealed)p+=1;
   else if((t.type==='camp'&&d.phase==='reward')||(t.type==='pat'&&d.level>2)||(t.type==='cube'&&d.qi>2)||(t.type==='react'&&d.round>2)||(t.type==='maze'&&d.phase==='won')||(t.type==='vault'&&d.open))p+=1;}
  if(S.restored[i])p=n;done+=p;}
 return Math.round(12+88*clamp(done/tot,0,1));}

/* ---------------- эффекты ---------------- */
const Loop={ups:new Set(),last:0};
function loop(t){const dt=Math.min(.05,(t-Loop.last)/1000||0);Loop.last=t;Snow.draw(dt);FX.draw(dt);Loop.ups.forEach(f=>{try{f(dt);}catch(e){}});requestAnimationFrame(loop);}
const Snow={fl:[],surge:1,init(){this.cv=$('#snow');this.c=this.cv.getContext('2d');this.rs();addEventListener('resize',()=>this.rs());this.fl=Array.from({length:120},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:1+Math.random()*2.5,s:.4+Math.random()*.9,p:Math.random()*6.28,a:.25+Math.random()*.5}));},
 rs(){const d=Math.min(1.5,devicePixelRatio||1);this.cv.width=innerWidth*d;this.cv.height=innerHeight*d;this.c.setTransform(d,0,0,d,0,0);},
 draw(dt){const c=this.c;c.clearRect(0,0,innerWidth,innerHeight);if(!S.snow)return;const m=(S.snow===2?1.8:1)*this.surge;c.fillStyle='#fff';for(const f of this.fl){f.y+=f.s*60*dt*m;f.p+=dt;f.x+=Math.sin(f.p)*.4;if(f.y>innerHeight+6){f.y=-6;f.x=Math.random()*innerWidth;}c.globalAlpha=f.a;c.beginPath();c.arc(f.x,f.y,f.r,0,6.28);c.fill();}c.globalAlpha=1;}};
const FX={p:[],rk:[],fw:false,ft:0,init(){this.cv=$('#fx');this.c=this.cv.getContext('2d');this.rs();addEventListener('resize',()=>this.rs());},
 rs(){const d=Math.min(1.5,devicePixelRatio||1);this.cv.width=innerWidth*d;this.cv.height=innerHeight*d;this.c.setTransform(d,0,0,d,0,0);},
 conf(x,y,n=80){const C=['#ffd76a','#e2564f','#46c67d','#f8eed8','#57a9dd','#eda93f','#d9569c'];for(let i=0;i<n;i++){const a=Math.random()*6.28,v=3+Math.random()*7;this.p.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,g:.16,l:1,d:.008+Math.random()*.01,w:4+Math.random()*5,h:3+Math.random()*4,r:Math.random()*6.28,vr:(Math.random()-.5)*.3,c:C[i%7],s:'r'});}},
 burst(x,y,c){for(let i=0;i<60;i++){const a=Math.random()*6.28,v=1.5+Math.random()*5.5;this.p.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.045,l:1,d:.011+Math.random()*.012,r:1.4+Math.random()*2,c,s:'d'});}},
 rocket(){const C=['#ffd76a','#ff6b6b','#6be09a','#8ec9ff','#ffb0e0'];this.rk.push({x:innerWidth*(.15+Math.random()*.7),y:innerHeight+10,vy:-(9+Math.random()*4),ty:innerHeight*(.18+Math.random()*.35),c:C[Math.floor(Math.random()*5)]});},
 volley(){for(let i=0;i<5;i++)setTimeout(()=>this.rocket(),i*160);},
 draw(dt){const c=this.c;c.clearRect(0,0,innerWidth,innerHeight);if(this.fw){this.ft-=dt;if(this.ft<=0){this.ft=.55+Math.random()*.5;this.rocket();}}
  c.globalCompositeOperation='lighter';
  this.rk=this.rk.filter(r=>{r.y+=r.vy;c.fillStyle=r.c;c.fillRect(r.x-1.5,r.y,3,10);if(r.y<=r.ty){this.burst(r.x,r.y,r.c);SFX.play('pop');return false;}return true;});
  this.p=this.p.filter(p=>{p.l-=p.d;if(p.l<=0)return false;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.99;c.globalAlpha=Math.max(0,p.l);c.fillStyle=p.c;if(p.s==='r'){p.r+=p.vr;c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillRect(-p.w/2,-p.h/2,p.w,p.h);c.restore();}else{c.beginPath();c.arc(p.x,p.y,p.r,0,6.28);c.fill();}return p.y<innerHeight+40;});
  c.globalAlpha=1;c.globalCompositeOperation='source-over';}};

/* ---------------- таймер ---------------- */
const Timer={int:null,left:0,total:0,running:false,onEnd:null,onTick:null,
 start(s,e,t){this.stop();this.total=s;this.left=s;this.running=true;this.onEnd=e;this.onTick=t;this.int=setInterval(()=>{this.left=Math.max(0,this.left-.1);this.onTick&&this.onTick(this.left,this.total);if(this.left<=0){this.stop();this.onEnd&&this.onEnd();}},100);this.onTick&&this.onTick(this.left,this.total);},
 stop(){clearInterval(this.int);this.int=null;this.running=false;}};
function ring(){const d=h('div','timer-ring',`<svg viewBox="0 0 110 110" width="104" height="104"><circle class="tr-bg" cx="55" cy="55" r="48"/><circle class="tr-fg" cx="55" cy="55" r="48" stroke-dasharray="301.6"/></svg><div class="tr-num">0</div>`);
 d.up=(l,t)=>{d.querySelector('.tr-fg').style.strokeDashoffset=(301.6*(1-l/t)).toFixed(1);d.querySelector('.tr-num').textContent=Math.ceil(l);d.classList.toggle('low',l<=5);};return d;}

/* ---------------- студия ---------------- */
function buildStudio(){
 const b=$('#bars');for(let i=0;i<7;i++){const x=h('i');x.style.height=(5+i*2.3)+'px';b.appendChild(x);}
 const p=$('#parts');['Музыка','Передачи','Истории','Находки','Испытания','Экран','Финал'].forEach(n=>p.appendChild(h('div','part',`<span class="dot"></span><span>${n}</span>`)));
 const g=$('#garland');let bu='';const C=['#ffd76a','#ff6b6b','#6be09a','#8ec9ff','#ffb0e0'];
 for(let i=0;i<25;i++){const x=24+i*48,y=18+Math.sin(i*.6)*9;bu+=`<circle class="bulb off" cx="${x}" cy="${y}" r="6" fill="${C[i%5]}" style="animation-delay:${(i*.37)%2.4}s"/>`;}
 g.innerHTML=`<path class="wire" d="M0 6 Q300 34 600 14 T1200 8"/>${bu}`;
 const t=$('#tree');let o='';const OC=['#ffd76a','#ff6b6b','#8ec9ff','#6be09a','#ffb0e0','#eda93f','#f8eed8'];
 [[100,52],[76,96],[126,92],[60,150],[140,146],[92,180],[120,214]].forEach((p,i)=>o+=`<circle class="orn" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="9" fill="${OC[i]}"/>`);
 let li='';for(let i=0;i<14;i++){const y=46+i*15,w=14+i*6;li+=`<circle class="tl orn" data-l="1" cx="${100+(i%2?w:-w)*.8}" cy="${y}" r="3.4" fill="#ffd76a" style="animation-delay:${i*.2}s"/>`;}
 t.innerHTML=`<path d="M100 18 132 70h-14l26 46h-16l30 52H42l30-52H56l26-46H68Z" fill="#0e3b2e" stroke="#1f7049" stroke-width="3"/><path d="M100 18 132 70h-14l26 46h-16l30 52H100Z" fill="#092620"/><rect x="90" y="220" width="20" height="26" rx="4" fill="#5a3a1a"/><path d="M100 2l7 16 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2Z" fill="#ffd76a" class="tl"/>${o}${li}`;}
function updateTop(){
 const n=rc(),launched=finLaunched(),pct=signalPct();
 document.querySelectorAll('#parts .part').forEach((p,i)=>p.classList.toggle('on',!!S.restored[i]));
 document.querySelectorAll('#bars i').forEach((b,i)=>b.classList.toggle('on',i<Math.round(pct/100*7)));
 $('#signalPct').textContent=pct+'%';
 const oa=$('#onair');oa.className='onair'+(launched?' gold':n>0?' live':'');
 $('#onairTx').textContent=launched?'В ЭФИРЕ':n>0?'ВОССТАНОВЛЕНИЕ':'ЭФИР ПОВРЕЖДЁН';
 document.querySelectorAll('#garland .bulb').forEach((b,i)=>{const on=i<3+Math.round(pct/100*22);b.classList.toggle('on',on);b.classList.toggle('off',!on);});
 document.querySelectorAll('#tree .orn').forEach(x=>{if(x.dataset.l)x.classList.toggle('on',n>0||launched);else x.classList.toggle('on',!!S.restored[+x.dataset.i]);});
 const tx=TICK[launched?7:S.stage];if($('#ticker').dataset.t!==tx){$('#ticker').dataset.t=tx;$('#ticker').textContent=tx+'  ✦  '+tx+'  ✦  '+tx;}
 $('#muteBtn').innerHTML=icon(S.muted?'mute':'vol');
 Snow.surge=launched?2.4:1;}
function tickClock(){const d=new Date();$('#clock').textContent=d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})+' • '+d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'});}
let toT=null;
function toast(m){const t=$('#toast');t.innerHTML=m;t.classList.add('show');clearTimeout(toT);toT=setTimeout(()=>t.classList.remove('show'),3600);}

/* ---------------- подгонка контента под экран ---------------- */
let fitFns=[];
const setFit=f=>fitFns.push(f);
function fitAll(){fitFns.forEach(f=>{try{f();}catch(e){}});}
const fitSoon=()=>requestAnimationFrame(()=>requestAnimationFrame(fitAll));
function fitScale(el,box,min=.35,max=2.6){
 el.style.transform='scale(1)';
 const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h||!box.w||!box.h)return;
 el.style.transform='scale('+clamp(Math.min(box.w/w,box.h/h)*.97,min,max).toFixed(3)+')';}
function fitDoc(doc,box){
 if(!box.w||!box.h)return;
 const cfg=[[1,40],[1,52],[1,66],[1,82],[2,104],[2,132]];const base=20;let best=null;
 for(const[c,cpl]of cfg){
  doc.style.columnCount=c;doc.style.width=cpl+'ch';doc.style.fontSize=base+'px';
  const w=doc.offsetWidth,h=doc.offsetHeight;if(!w||!h)continue;
  const fs=base*Math.min(box.w/w,box.h/h);
  if(!best||fs>best.fs)best={fs,c,cpl};}
 if(!best)return;
 let fs=clamp(best.fs*.97,13,96);
 doc.style.columnCount=best.c;doc.style.width=best.cpl+'ch';doc.style.fontSize=fs.toFixed(1)+'px';
 let g=0;while((doc.offsetHeight>box.h||doc.offsetWidth>box.w)&&g++<9){fs*=.94;doc.style.fontSize=fs.toFixed(1)+'px';}}
function fitBig(el,box,min=20,max=88){
 if(!box.h)return;let lo=min,hi=max;
 el.style.fontSize=hi+'px';
 if(el.scrollHeight<=box.h&&el.scrollWidth<=box.w+1)return;
 for(let i=0;i<9;i++){const mid=(lo+hi)/2;el.style.fontSize=mid.toFixed(1)+'px';
  if(el.scrollHeight<=box.h&&el.scrollWidth<=box.w+1)lo=mid;else hi=mid;}
 el.style.fontSize=lo.toFixed(1)+'px';}
function fitRail(railIn,ans){
 if(!railIn.clientHeight)return;
 const ok=()=>railIn.scrollHeight<=railIn.clientHeight+1;
 let lo=13,hi=30;ans.style.fontSize=hi+'px';if(ok())return;
 for(let i=0;i<8;i++){const mid=(lo+hi)/2;ans.style.fontSize=mid.toFixed(1)+'px';if(ok())lo=mid;else hi=mid;}
 ans.style.fontSize=lo.toFixed(1)+'px';}
const boxOf=el=>({w:el.clientWidth,h:el.clientHeight});
addEventListener('resize',fitSoon);
addEventListener('load',fitSoon);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitSoon);

/* ---------------- медиа ---------------- */
function mediaEl(name,kind){const el=kind==='video'?document.createElement('video'):new Audio();let tried=false;
 el.src=name;el.addEventListener('error',()=>{if(!tried){tried=true;el.src='assets/'+name;if(el.load)el.load();}});return el;}
function imgEl(name,alt,onFail){const im=h('img');im.alt=alt||'';let tried=false;im.src=name;
 im.onerror=()=>{if(!tried){tried=true;im.src='assets/'+name;}else if(onFail)onFail();};return im;}
function missing(name){return h('div','missing',`${icon('doc')}<h3>Запись не найдена в архиве</h3><p>Файл должен лежать рядом с index.html.</p><code>${esc(name)}</code>`);}
function playPost(name){const el=mediaEl(name,'audio');SFX.setMedia(el);el.play().catch(()=>{});clean(()=>{try{el.pause();}catch(e){}});}

/* ---------------- каркас экрана ---------------- */
let acts=[],nextHook=null,onKeyHook=null,nextGate=null,gateMsg='Сначала ответьте на вопрос или откройте ответ',cleanups=[];
const clean=f=>cleanups.push(f);
function runClean(){cleanups.forEach(f=>{try{f();}catch(e){}});cleanups=[];}
function act(id,label,fn,cls){acts.push({id,label,fn,cls});}
function shell(w,o){
 w.className='screen';
 w.innerHTML='<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>';
 const meta=h('div','meta');
 meta.appendChild(h('span','m-chip',o.kick));
 if(o.cnt)meta.appendChild(h('span','m-num',o.cnt));
 if(o.title)meta.appendChild(h('span','m-title',o.title));
 if(o.instr)meta.appendChild(h('span','m-instr',icon('spark')+`<span>${o.instr}</span>`));
 const seal=h('button','m-seal'+(o.noSeal?' hide':''),icon('seal')+'<span>ОТВЕТ ЗАПЕЧАТАН</span>');
 meta.appendChild(seal);
 const hero=h('div','hero'),content=h('div','content'),rail=h('div','rail'),railIn=h('div','rail-in');
 rail.appendChild(railIn);hero.append(content,rail);w.append(meta,hero);
 return {screen:w,content,rail:railIn,seal};}
function answerBox(main,expl,fact){return h('div','answer',`<div class="a-label">${icon('check')} ОТВЕТ</div><div class="a-main">${main}</div>${expl?`<div class="a-expl">${expl}</div>`:''}${fact?`<div class="a-fact">${fact}</div>`:''}`);}
function openAnswer(ctx,make,post){
 const show=live=>{
  ctx.screen.classList.add('revealed');
  ctx.seal.classList.add('open');ctx.seal.innerHTML=icon('check')+'<span>ОТВЕТ ОТКРЫТ</span>';ctx.seal.onclick=null;
  ctx.rail.innerHTML='';const a=make();ctx.rail.appendChild(a);
  setFit(()=>fitRail(ctx.rail,a));
  if(live){SFX.play('reveal');if(post)playPost(post);}
  fitSoon();setTimeout(fitAll,470);};
 if(S.revealed){show(false);return;}
 const doIt=()=>{if(S.revealed)return;S.revealed=true;acts=acts.filter(a=>a.id!=='reveal');show(true);renderDock();updateTop();save();};
 ctx.seal.onclick=doIt;
 act('reveal','Показать ответ',doIt,'gold');}
function mcq(ctx,opts,correct,expl,key){
 ctx.screen.classList.add('mcq');
 const d=td(),dk='mcq_'+key;
 const og=h('div','opts'),verdict=h('div','verdict'),holder=h('div');
 ctx.rail.append(og,verdict,holder);
 const els=[];let done=!!d[dk];
 const paint=live=>{
  els.forEach((e,j)=>{e.classList.toggle('correct',j===correct);e.classList.toggle('dim',j!==correct);});
  verdict.className='verdict ok';verdict.innerHTML=icon('check')+(live?' ВЕРНО!':' ПРАВИЛЬНЫЙ ОТВЕТ');
  holder.innerHTML='';const a=answerBox(opts[correct].label||'Верный вариант выделен',expl);
  holder.appendChild(a);setFit(()=>fitRail(ctx.rail,a));fitSoon();};
 const finish=live=>{if(done)return;done=true;d[dk]=true;acts=acts.filter(a=>a.id!=='reveal');
  ctx.seal.classList.add('open');ctx.seal.innerHTML=icon('check')+'<span>ОТВЕТ ОТКРЫТ</span>';ctx.seal.onclick=null;
  paint(live);SFX.play(live?'correct':'reveal');if(live)FX.conf(innerWidth/2,innerHeight*.45,60);
  renderDock();updateTop();save();};
 opts.forEach((o,i)=>{const b=h('button','opt');b.type='button';
  b.innerHTML=`<span class="letter">${LET[i]}</span>`+(o.node?o.node:`<span>${o.label}</span>`);
  b.onclick=()=>{if(done)return;
   if(i===correct)finish(true);
   else{b.classList.add('wrong');verdict.className='verdict no';verdict.innerHTML=icon('x')+' Пока не то — попробуйте ещё раз';SFX.play('wrong');setTimeout(()=>b.classList.remove('wrong'),900);}};
  og.appendChild(b);els.push(b);});
 if(done){ctx.seal.classList.add('open');ctx.seal.innerHTML=icon('check')+'<span>ОТВЕТ ОТКРЫТ</span>';paint(false);}
 else{ctx.seal.onclick=()=>finish(false);act('reveal','Показать ответ',()=>finish(false),'gold');}
 nextGate=()=>done;}

/* ---------------- навигация ---------------- */
let busy=false,busyW=null;
function render(){
 runClean();Timer.stop();acts=[];nextHook=null;onKeyHook=null;nextGate=null;fitFns=[];
 gateMsg='Сначала ответьте на вопрос или откройте ответ';
 const el=$('#stage');el.innerHTML='';
 try{if(!S.started)mountIntro(el);else mountTask(el);}
 catch(err){console.error(err);el.innerHTML='';el.appendChild(h('div','screen brief',`<div class="intro-sub">Сцена восстанавливается…</div><div class="intro-plot">Нажмите «Далее», чтобы продолжить. Прогресс сохранён.</div>`));}
 updateTop();renderDock();save();fitSoon();setTimeout(fitAll,340);}
function transition(mut){if(busy)return;busy=true;clearTimeout(busyW);busyW=setTimeout(()=>busy=false,1600);SFX.play('static');
 const w=$('#wipe'),st=$('#stage');w.classList.remove('on');void w.offsetWidth;w.classList.add('on');st.classList.add('out');
 setTimeout(()=>{try{mut();}catch(e){console.error(e);}render();st.classList.remove('out');st.classList.add('in');
  setTimeout(()=>{w.classList.remove('on');st.classList.remove('in');busy=false;clearTimeout(busyW);},280);},240);}
function next(){if(S.stage===6)return;const st=STAGES[S.stage];
 if(S.task<st.tasks.length-1){S.task++;S.revealed=false;return;}
 const wasNew=!S.restored[S.stage];S.restored[S.stage]=1;S.stage++;S.task=0;S.revealed=false;
 if(wasNew){SFX.play('restore');setTimeout(()=>toast(`Блок «${st.part}» восстановлен • сигнал ${signalPct()}%`),450);}}
function prev(){if(S.task>0)S.task--;else if(S.stage>0){S.stage--;S.task=STAGES[S.stage].tasks.length-1;}S.revealed=false;}
function tryNext(){if(nextGate&&!nextGate()){toast(gateMsg);return;}if(nextHook&&nextHook())return;transition(next);}
function startGame(){transition(()=>{S.started=true;S.stage=0;S.task=0;S.revealed=false;});}
function resetAll(){if(!confirm('Сбросить весь прогресс и начать эфир заново?'))return;
 try{localStorage.removeItem(SAVE);}catch(e){}
 S={started:false,stage:0,task:0,revealed:false,restored:[0,0,0,0,0,0,0],frags:[null,null,null,null],muted:S.muted,snow:S.snow,td:{}};
 FX.fw=false;transition(()=>{});}
function renderDock(){
 const d=$('#dock');d.innerHTML='';
 if(!S.started){const b=h('button','dbtn gold',icon('play')+' НАЧАТЬ ЭФИР');b.onclick=startGame;d.appendChild(b);
  const f=h('button','dbtn ghost',icon('expand')+' ВЕСЬ ЭКРАН');f.onclick=toggleFS;d.appendChild(f);return;}
 const back=h('button','dbtn ghost small',icon('back')+' НАЗАД');back.onclick=()=>transition(prev);d.appendChild(back);
 const rs=h('button','dbtn ghost small',icon('replay')+' СНАЧАЛА');rs.title='Повторить задание сначала';
 rs.onclick=()=>transition(()=>{delete S.td[tk()];S.revealed=false;});d.appendChild(rs);
 const ra=h('button','dbtn ghost small','⟲ ВСЁ СНАЧАЛА');ra.title='Сбросить весь прогресс';ra.onclick=resetAll;d.appendChild(ra);
 const st=STAGES[S.stage];
 d.appendChild(h('span','dhint',`ЭТАП ${S.stage+1} • ЗАДАНИЕ ${S.task+1}/${st.tasks.length}`));
 const sel=h('select','stageSel');sel.title='Перейти к этапу';
 STAGES.forEach((s,i)=>{const o=h('option','',`${i+1} • ${s.title}`);o.value=i;if(i===S.stage)o.selected=true;sel.appendChild(o);});
 sel.onchange=()=>{const v=+sel.value;transition(()=>{S.stage=v;S.task=0;S.revealed=false;});};
 d.appendChild(sel);d.appendChild(h('div','sp'));
 acts.forEach(a=>{const b=h('button','dbtn '+(a.cls||''),a.label);b.onclick=a.fn;d.appendChild(b);});
 if(S.stage!==6){const locked=nextGate&&!nextGate();
  const nx=h('button','dbtn primary'+(locked?' locked':''),'ДАЛЕЕ '+icon('next'));
  nx.title=locked?gateMsg:'Следующее задание';nx.onclick=tryNext;d.appendChild(nx);}}
function toggleFS(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 else{const p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();if(p&&p.catch)p.catch(()=>toast('Полноэкранный режим недоступен в этом браузере'));}}
document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement,b=$('#fsBtn');b.classList.toggle('active',on);b.querySelector('span').textContent=on?'ВЫЙТИ':'ВЕСЬ ЭКРАН';fitSoon();setTimeout(fitAll,320);});

/* ---------------- задания ---------------- */
function mountTask(el){
 const st=STAGES[S.stage],task=st.tasks[S.task];
 const kick=`ЭТАП ${S.stage+1} • ${st.title}`;
 const cnt=st.tasks.length>1?`${S.task+1} / ${st.tasks.length}`:'';
 const w=h('div','screen');el.appendChild(w);
 const base={kick,cnt,title:task.title,instr:task.instr};
 switch(task.type){
  case 'audio':{const c=shell(w,base);c.content.appendChild(audioVis(task,c.content));openAnswer(c,()=>answerBox(task.answer,task.expl));break;}
  case 'video':{const c=shell(w,base);c.content.appendChild(videoVis(task));openAnswer(c,()=>answerBox(task.answer,task.expl));break;}
  case 'image':{const c=shell(w,base);const f=h('div','frame');
   const im=imgEl(task.media,'Кадр',()=>{c.content.innerHTML='';c.content.appendChild(missing(task.media));});
   f.appendChild(im);c.content.appendChild(f);openAnswer(c,()=>answerBox(task.answer,task.expl));break;}
  case 'doc':{const c=shell(w,base);const doc=h('div','doc '+task.style);
   doc.innerHTML=`<div class="doc-head"><span>${task.stamp}</span><span class="stamp">${task.stamp}</span></div><div class="seal-wax">${icon('seal')}</div>`;
   const db=h('div','doc-body');db.textContent=task.text;doc.appendChild(db);
   c.content.appendChild(doc);
   setFit(()=>fitDoc(doc,boxOf(c.content)));
   openAnswer(c,()=>answerBox(task.answer,task.expl,task.fact),task.post);break;}
  case 'grid':{const c=shell(w,base);const g=h('div','photo-grid');
   task.photos.forEach((p,i)=>{const card=h('div','photo-card');const ph=h('div','ph',`<span class="num">${i+1}</span>`);
    const im=imgEl(p[0],'Фото '+(i+1),()=>{ph.innerHTML='';ph.appendChild(missing(p[0]));});
    ph.appendChild(im);card.appendChild(ph);card.appendChild(h('div','cap'+(S.revealed?'':' hid'),p[1]));g.appendChild(card);});
   c.content.appendChild(g);
   openAnswer(c,()=>{g.querySelectorAll('.cap').forEach((x,i)=>{x.classList.remove('hid');x.style.animationDelay=(i*.15)+'s';});
    return answerBox(task.answer,task.expl);});break;}
  case 'chgk':mountChgk(w,task,base);break;
  case 'object':{const c=shell(w,base);const o=OBJ[task.oi];
   const z=h('div','showcase',`<span class="tag">НАХОДКА №${S.task+1}</span>`);
   const im=imgEl(o.f,'Находка',()=>{z.innerHTML='';z.appendChild(missing(o.f));});z.appendChild(im);
   c.content.appendChild(z);
   openAnswer(c,()=>{const a=answerBox(o.n,'Исходное описание нейросети:');a.appendChild(h('div','a-obj',o.d));return a;});break;}
  case 'camp':mountCamp(w,base);break;
  case 'pat':mountPat(w,base);break;
  case 'cube':mountCube(w,base);break;
  case 'react':mountReact(w,base);break;
  case 'maze':mountMaze(w,base);break;
  case 'vault':mountVault(w,base);break;
  case 'fin':mountFin(w);break;}}
function audioVis(task,box){
 const deck=h('div','deck');const p=h('div','player');
 if(task.vis==='vinyl')p.innerHTML=`<div class="tonearm"></div><div class="vinyl"></div>`;
 else if(task.vis==='cassette')p.innerHTML=`${task.badge?`<span class="badge-rev">${task.badge}</span>`:''}<div class="cassette"><div class="label">АРХИВНАЯ КАССЕТА • ${task.badge?'REVERSE':'STEREO'}</div><div class="reels"><div class="reel ${task.badge?'rev':''}"></div><div class="reel ${task.badge?'rev':''}"></div></div></div>`;
 else p.innerHTML=`<div class="radio"><div class="dial"><div class="needle"></div></div><div class="grill"></div></div>`;
 p.appendChild(h('div','eq','<i></i>'.repeat(16)));deck.appendChild(p);
 const btn=h('button','playbtn',icon('play')+' СЛУШАТЬ');deck.appendChild(btn);
 let el=null;
 const stop=()=>{if(el){try{el.pause();}catch(e){}}deck.classList.remove('playing');btn.innerHTML=icon('play')+' СЛУШАТЬ';};
 const play=()=>{if(!el||el.ended){el=mediaEl(task.media,'audio');SFX.setMedia(el);el.addEventListener('ended',stop);
   el.addEventListener('error',()=>{if(el.src.includes('assets/')){box.innerHTML='';box.appendChild(missing(task.media));}});}
  el.play().then(()=>{deck.classList.add('playing');btn.innerHTML=icon('pause')+' ПАУЗА';}).catch(()=>{});};
 btn.onclick=()=>{if(el&&!el.paused){el.pause();stop();}else play();};
 clean(stop);
 act('play','▶ Воспроизвести',()=>{if(el&&!el.paused){el.pause();stop();}else play();},'primary');
 act('replay','⟳ Заново',()=>{if(el)el.currentTime=0;play();});
 setFit(()=>fitScale(deck,boxOf(box)));
 return deck;}
function videoVis(task){
 const m=h('div','monitor');const v=mediaEl(task.media,'video');v.playsInline=true;v.preload='metadata';
 const ov=h('button','video-play',`<span>${icon('play')}</span>`);
 m.appendChild(v);m.appendChild(ov);
 v.addEventListener('play',()=>m.classList.add('playing'));
 v.addEventListener('pause',()=>m.classList.remove('playing'));
 v.addEventListener('ended',()=>m.classList.remove('playing'));
 ov.onclick=()=>{SFX.setMedia(v);v.play().catch(()=>{});};
 v.onclick=()=>{if(v.paused){SFX.setMedia(v);v.play().catch(()=>{});}else v.pause();};
 clean(()=>{try{v.pause();}catch(e){}});
 act('play','▶ / ⏸ Видео',()=>{if(v.paused){SFX.setMedia(v);v.play().catch(()=>{});}else v.pause();},'primary');
 act('replay','⟳ Заново',()=>{v.currentTime=0;SFX.setMedia(v);v.play().catch(()=>{});});
 return m;}
function mountChgk(w,task,base){
 const d=td(),it=CHGK[task.idx];
 if(!d.opened){
  const c=shell(w,{...base,instr:'Вскройте конверт и обсудите вопрос.',noSeal:true});
  const env=h('div','envelope',`<div class="env-body"></div><div class="env-case">ДЕЛО №${task.idx+1}</div><div class="env-flap"></div><div class="env-seal">${icon('seal')}</div><div class="env-hint">НАЖМИТЕ, ЧТОБЫ ВСКРЫТЬ</div>`);
  c.content.appendChild(env);
  setFit(()=>fitScale(env,boxOf(c.content),.4,1.9));
  const open=()=>{if(d.opened)return;d.opened=true;env.classList.add('open');SFX.play('whoosh');save();setTimeout(render,720);};
  env.onclick=open;act('open','Вскрыть конверт',open,'gold');
  nextGate=()=>false;gateMsg='Сначала вскройте конверт';
 }else{
  const c=shell(w,{...base,title:it.t,instr:'Обсудите вопрос и дайте свой ответ.'});
  const doc=h('div','doc dossier',`<div class="doc-head"><span>АРХИВ РАССЛЕДОВАНИЙ</span><span class="stamp">ДЕЛО №${task.idx+1}</span></div><div class="seal-wax">${icon('seal')}</div>`);
  const db=h('div','doc-body');db.textContent=it.q;doc.appendChild(db);
  c.content.appendChild(doc);
  setFit(()=>fitDoc(doc,boxOf(c.content)));
  openAnswer(c,()=>answerBox(esc(it.a)));}}

/* ---------------- испытание 1: лагерь ---------------- */
const CAMPQ=[
 {q:'Какого цвета была палатка?',o:['Зелёная','Оранжевая','Синяя','Красная'],c:1},
 {q:'Сколько поленьев лежало у костра?',o:['Два','Три','Четыре','Пять'],c:1},
 {q:'Что висело на ветке ели справа?',o:['Котелок','Гитара','Фонарь','Шапка'],c:2},
 {q:'Какого цвета кружка стояла у рюкзака?',o:['Красная','Жёлтая','Белая','Зелёная'],c:0}];
function campSVG(){return `<svg viewBox="0 0 1000 540" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1024"/><stop offset="1" stop-color="#1e2c52"/></linearGradient><radialGradient id="cg"><stop offset="0" stop-color="#ffd76a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs>
<rect width="1000" height="540" fill="url(#cs)"/><circle cx="830" cy="80" r="34" fill="#f8eed8"/><circle cx="818" cy="72" r="30" fill="#0e1830" opacity=".9"/>
${[[90,60],[200,40],[320,90],[460,50],[560,30],[660,80],[760,120],[940,60],[140,130],[400,130]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#f8eed8" opacity=".85"/>`).join('')}
<path d="M0 380 Q250 340 500 372 T1000 366 V540 H0 Z" fill="#eae6f2"/><path d="M0 400 Q300 372 620 398 T1000 392 V540 H0 Z" fill="#d6d3e6"/>
<g fill="#092620"><path d="M60 380 100 250l40 130Z"/><path d="M70 330 100 230l30 100Z"/><path d="M900 380 950 220l50 160Z"/><path d="M915 320 950 200l35 120Z"/></g>
<g><path d="M700 400 760 210l60 190Z" fill="#0e3b2e"/><path d="M715 340 760 190l45 150Z" fill="#15543a"/><path d="M730 285 760 175l30 110Z" fill="#1f7049"/><rect x="752" y="398" width="16" height="26" fill="#5a3a1a"/>
<path d="M760 250 q40 6 66 26" stroke="#5a3a1a" stroke-width="7" fill="none"/><line x1="822" y1="276" x2="822" y2="300" stroke="#3a2c33" stroke-width="4"/>
<circle cx="822" cy="316" r="30" fill="url(#cg)"/><rect x="808" y="300" width="28" height="36" rx="7" fill="#e8b64c" stroke="#7a5a30" stroke-width="3"/><rect x="815" y="307" width="14" height="22" rx="3" fill="#fff5dd"/></g>
<g><path d="M250 420 380 250l130 170Z" fill="#e07b2a"/><path d="M380 250 510 420h-60Z" fill="#c9661d"/><path d="M355 420 380 330l25 90Z" fill="#7a3a10"/><path d="M250 420 380 250" stroke="#ffd76a" stroke-width="4"/><path d="M380 250 510 420" stroke="#ffd76a" stroke-width="4"/></g>
<g><ellipse cx="600" cy="452" rx="92" ry="21" fill="#b9b4cc"/><circle cx="600" cy="430" r="56" fill="url(#cg)"/>
<rect x="558" y="438" width="84" height="14" rx="7" fill="#7a4a20" transform="rotate(-8 600 445)"/><rect x="560" y="447" width="84" height="14" rx="7" fill="#8a5a2a" transform="rotate(6 600 454)"/><rect x="564" y="456" width="80" height="14" rx="7" fill="#6b3a16" transform="rotate(-3 600 463)"/>
<path class="flame" d="M600 378c15 19 23 32 23 46a23 23 0 0 1-46 0c0-14 8-27 23-46Z" fill="#ff9d3a"/><path class="flame f2" d="M600 402c8 11 13 18 13 27a13 13 0 0 1-26 0c0-9 5-16 13-27Z" fill="#ffd76a"/></g>
<g><rect x="148" y="378" width="70" height="84" rx="15" fill="#2a5aa0"/><rect x="160" y="366" width="46" height="26" rx="11" fill="#1d4480"/><rect x="164" y="404" width="38" height="28" rx="9" fill="#1d4480"/><path d="M148 400h70" stroke="#ffd76a" stroke-width="4"/>
<rect x="238" y="430" width="34" height="30" rx="6" fill="#e2564f"/><path d="M272 437q16 5 0 18" stroke="#e2564f" stroke-width="7" fill="none"/></g>
<g transform="rotate(14 480 440)"><rect x="470" y="358" width="17" height="94" rx="8" fill="#8a5a2a"/><ellipse cx="478" cy="452" rx="27" ry="33" fill="#b0801f"/><ellipse cx="478" cy="452" rx="9" ry="11" fill="#3a2410"/></g>
<ellipse cx="380" cy="472" rx="184" ry="15" fill="#c9c4da" opacity=".6"/></svg>`;}
function mountCamp(w,base){
 const d=td();if(!d.phase)d.phase='brief';if(d.qi==null)d.qi=0;
 if(d.phase==='brief'){
  const c=shell(w,{...base,instr:'Испытание на наблюдательность. Прочитайте правила.',noSeal:true});
  const box=h('div','rules');
  box.innerHTML=`<div class="rl">${icon('eye')}<span>Сейчас появится сцена зимнего лагеря. У вас <b>25 секунд</b>, чтобы рассмотреть её.</span></div>
  <div class="rl">${icon('check')}<span>Потом сцена исчезнет, и вы ответите на <b>4 вопроса по памяти</b> — каждый отдельно. Верный ответ сразу подсветится зелёным.</span></div>
  <div class="rl">${icon('key')}<span>За испытание вы получите <b>первую часть кода</b> хранилища.</span></div>`;
  const wrap=h('div','fin-wrap');wrap.appendChild(box);
  const row=h('div','btn-row');const b=h('button','btn big gold',icon('eye')+' НАЧАТЬ ПРОСМОТР • 25 С');
  b.onclick=()=>{d.phase='observe';SFX.play('whoosh');render();};row.appendChild(b);wrap.appendChild(row);
  c.content.appendChild(wrap);
  act('start','▶ Начать просмотр',()=>{d.phase='observe';render();},'primary');
  nextGate=()=>false;gateMsg='Начните просмотр';
 }else if(d.phase==='observe'){
  const c=shell(w,{...base,kick:'НАБЛЮДЕНИЕ',instr:'Запоминайте цвета, количества и расположение предметов.',noSeal:true});
  c.content.appendChild(h('div','scene',campSVG()));
  const ot=h('div','overlay-timer');const r=ring();ot.appendChild(r);
  ot.appendChild(h('div','ot-tx','Сцену можно закрыть досрочно кнопкой внизу'));
  c.content.appendChild(ot);
  const toQ=()=>{Timer.stop();d.phase='q';d.qi=0;SFX.play('static');render();};
  r.up(25,25);Timer.start(25,toQ,(l,t)=>r.up(l,t));clean(()=>Timer.stop());
  act('finish','⏭ Завершить досрочно',toQ,'gold');
  nextGate=()=>false;gateMsg='Дождитесь конца просмотра или завершите досрочно';
 }else if(d.phase==='q'){
  const q=CAMPQ[d.qi];
  const c=shell(w,{...base,cnt:`ВОПРОС ${d.qi+1} / 4`,instr:'Ответьте по памяти — варианты справа.'});
  const big=h('div','q-big',q.q);c.content.appendChild(big);
  setFit(()=>fitBig(big,boxOf(c.content),24,86));
  mcq(c,q.o.map(o=>({label:o})),q.c,'Именно так было на сцене.','q'+d.qi);
  nextHook=()=>{if(d.qi<3){d.qi++;render();return true;}d.phase='reward';render();return true;};
 }else{award(0);const c=shell(w,{...base,instr:'Испытание пройдено.',noSeal:true});
  c.content.appendChild(reward('I','За наблюдательность — первая часть кода хранилища.'));}}
function award(i){if(S.frags[i]==null){S.frags[i]=FRAG[i];save();}}
function reward(rn,txt){const i={I:0,II:1,III:2,IV:3}[rn];
 return h('div','reward-card',`<div class="frag-label">ЧАСТЬ КОДА ${rn}</div><div class="frag">${FRAG[i]}</div><p>${txt}</p>`);}

/* ---------------- испытание 2: закономерности ---------------- */
function arrow(deg,col){return `<svg class="fig" style="color:${col};transform:rotate(${deg}deg)"><use href="#i-arrow"/></svg>`;}
function dots(shape,n,col){const P=[[50,50],[32,38],[68,38],[32,64],[68,64]];let dd='';for(let i=0;i<n;i++)dd+=`<circle cx="${P[i][0]}" cy="${P[i][1]}" r="7" fill="#150a10"/>`;
 const body=shape==='c'?`<circle cx="50" cy="50" r="40" fill="${col}"/>`:`<rect x="12" y="12" width="76" height="76" rx="10" fill="${col}"/>`;
 return `<svg class="fig" viewBox="0 0 100 100">${body}${dd}</svg>`;}
const PAT=[
 {t:'Уровень 1 • Разминка',rule:'Фигуры повторяются по кругу: круг → треугольник → квадрат. Какая следующая?',
  seq:[fig('circle','#e2564f'),fig('tri','#46c67d'),fig('square','#e8b64c'),fig('circle','#e2564f'),fig('tri','#46c67d')],
  opts:[{node:fig('circle','#e2564f'),label:'Красный круг'},{node:fig('square','#e8b64c'),label:'Золотой квадрат'},{node:fig('tri','#46c67d'),label:'Зелёный треугольник'},{node:fig('square','#46c67d'),label:'Зелёный квадрат'}],c:1,
  e:'После треугольника снова идёт золотой квадрат.'},
 {t:'Уровень 2 • Поворот',rule:'Стрелка каждый раз поворачивается на 45° по часовой стрелке. Куда она повернётся дальше?',
  seq:[0,45,90,135,180].map(d=>arrow(d,'#57a9dd')),
  opts:[{node:arrow(225,'#57a9dd'),label:'Влево-вниз (225°)'},{node:arrow(270,'#57a9dd'),label:'Влево (270°)'},{node:arrow(315,'#57a9dd'),label:'Влево-вверх (315°)'},{node:arrow(180,'#57a9dd'),label:'Вниз (180°)'}],c:0,
  e:'0° → 45° → 90° → 135° → 180° → 225°.'},
 {t:'Уровень 3 • Три правила',rule:'Форма чередуется круг/квадрат, точек каждый раз на одну больше, цвет идёт по циклу красный → зелёный → золотой. Что дальше?',
  seq:[dots('c',1,'#e2564f'),dots('s',2,'#46c67d'),dots('c',3,'#e8b64c'),dots('s',4,'#e2564f')],
  opts:[{node:dots('c',5,'#46c67d'),label:'Зелёный круг, 5 точек'},{node:dots('s',5,'#46c67d'),label:'Зелёный квадрат, 5 точек'},{node:dots('c',4,'#46c67d'),label:'Зелёный круг, 4 точки'},{node:dots('c',5,'#e2564f'),label:'Красный круг, 5 точек'}],c:0,
  e:'Круг после квадрата, 5 точек после 4, зелёный после красного.'}];
function mountPat(w,base){
 const d=td();if(d.level==null)d.level=0;
 if(d.level>2){award(1);const c=shell(w,{...base,instr:'Испытание пройдено.',noSeal:true});
  c.content.appendChild(reward('II','Все три закономерности разгаданы — вторая часть кода ваша.'));return;}
 const L=PAT[d.level];
 const c=shell(w,{...base,cnt:`УРОВЕНЬ ${d.level+1} / 3`,title:L.t,instr:L.rule});
 const strip=h('div','seq-strip');
 L.seq.forEach((s,i)=>{strip.appendChild(h('div','seq-cell',s));if(i<L.seq.length-1)strip.appendChild(h('span','seq-sep','→'));});
 strip.appendChild(h('span','seq-sep','→'));strip.appendChild(h('div','seq-cell q','?'));
 c.content.appendChild(strip);
 setFit(()=>fitScale(strip,boxOf(c.content),.4,1.9));
 const ot=h('div','overlay-timer');const r=ring();r.up(30,30);ot.appendChild(r);
 const note=h('div','ot-tx','30 секунд на размышление');ot.appendChild(note);c.content.appendChild(ot);
 mcq(c,L.opts,L.c,L.e,'l'+d.level);
 act('timer','⏱ Таймер 30 с',()=>{if(Timer.running){Timer.stop();note.textContent='Таймер остановлен';}
  else Timer.start(30,()=>{note.innerHTML='<span class="timeup">ВРЕМЯ ВЫШЛО</span>';SFX.play('wrong');},(l,t)=>r.up(l,t));},'primary');
 clean(()=>Timer.stop());
 nextHook=()=>{d.level++;render();return true;};}

/* ---------------- испытание 3: кубики ---------------- */
function topGrid(cells){let r='';for(let y=0;y<3;y++)for(let x=0;x<3;x++){const c=cells[y][x];
 r+=`<rect x="${x*30+2}" y="${y*30+2}" width="26" height="26" rx="4" fill="${c||'#17101c'}" stroke="#e8b64c55"/>`;}
 return `<svg class="figsvg" viewBox="0 0 92 92">${r}</svg>`;}
const G='#1f7049',R='#b03a3a',A='#e8b64c';
const CQ=[
 {q:'Сколько всего кубиков в конструкции? Вращайте её и считайте.',o:['11','12','13','14'].map(x=>({label:x})),c:2,
  e:'Нижний слой — кольцо из 8 кубиков, второй слой — 4 кубика по сторонам и 1 золотой в центре. 8 + 4 + 1 = 13.'},
 {q:'Как конструкция выглядит сверху?',
  o:[{node:topGrid([[R,G,R],[G,A,G],[R,G,R]]),label:'Углы красные, стороны зелёные'},{node:topGrid([[G,R,G],[R,A,R],[G,R,G]]),label:'Углы зелёные, стороны красные'},{node:topGrid([[G,G,G],[G,A,G],[G,G,G]]),label:'Всё зелёное'},{node:topGrid([[G,R,G],[R,null,R],[G,R,G]]),label:'Пустой центр'}],c:1,
  e:'Сверху видны углы нижнего кольца (зелёные), кубики второго слоя по сторонам (красные) и золотой в центре.'},
 {q:'Где спрятан золотой кубик?',o:['На самом верху','В центре, на втором уровне','В углу нижнего слоя','Под конструкцией'].map(x=>({label:x})),c:1,
  e:'Золотой кубик стоит в середине второго слоя — его видно через промежутки между красными кубиками.'}];
function mountCube(w,base){
 const d=td();if(d.qi==null)d.qi=0;if(d.yaw==null)d.yaw=35;if(d.pitch==null)d.pitch=-24;
 if(d.qi>2){award(2);const c=shell(w,{...base,instr:'Испытание пройдено.',noSeal:true});
  c.content.appendChild(reward('III','Конструкция разобрана — третья часть кода ваша.'));return;}
 const Q=CQ[d.qi];
 const c=shell(w,{...base,cnt:`ВОПРОС ${d.qi+1} / 3`,instr:Q.q});
 const scene=h('div','cube-scene');
 scene.innerHTML=`<div class="cube-shadow"></div><div class="cube-persp"><div class="cube-world"></div></div><div class="cube-hint">ПЕРЕТАСКИВАЙТЕ МЫШЬЮ, ЧТОБЫ ВРАЩАТЬ</div>`;
 c.content.appendChild(scene);
 const world=scene.querySelector('.cube-world');const Sz=64,H=32;
 let yaw=d.yaw,pitch=d.pitch,paused=false,drag=null,ex=0,exT=0;
 const els=[];
 CUBES.forEach(cb=>{const cu=h('div','cube'+(cb.c==='a'?' goldpulse':''));const col=CF[cb.c];
  const tr=[`translateZ(${H}px)`,`rotateY(180deg) translateZ(${H}px)`,`rotateY(90deg) translateZ(${H}px)`,`rotateY(-90deg) translateZ(${H}px)`,`rotateX(90deg) translateZ(${H}px)`,`rotateX(-90deg) translateZ(${H}px)`];
  cu.innerHTML=tr.map((t,i)=>`<div class="f" style="transform:${t};background:${col[i]}"></div>`).join('');
  world.appendChild(cu);els.push({el:cu,c:cb});});
 const up=dt=>{if(!paused&&!drag)yaw+=18*dt;if(exT>0){exT-=dt;ex=clamp(ex+dt*1.6,0,1);}
  const k=clamp(Math.min(scene.clientWidth/560,scene.clientHeight/420),.55,1.5);
  world.style.transform=`scale(${k.toFixed(2)}) rotateX(${pitch}deg) rotateY(${yaw}deg)`;
  els.forEach(({el,c:cb})=>{el.style.transform=`translate3d(${(cb.x-1)*Sz}px,${-cb.y*Sz+Sz/2-ex*cb.y*54}px,${(cb.z-1)*Sz}px)`;});};
 Loop.ups.add(up);clean(()=>{Loop.ups.delete(up);d.yaw=yaw;d.pitch=pitch;save();});
 scene.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};scene.setPointerCapture(e.pointerId);});
 scene.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.45;pitch=clamp(pitch+(e.clientY-drag.y)*.3,-74,-4);drag={x:e.clientX,y:e.clientY};});
 scene.addEventListener('pointerup',()=>drag=null);
 scene.addEventListener('pointercancel',()=>drag=null);
 mcq(c,Q.o,Q.c,Q.e,'q'+d.qi);
 act('pause','⏸ / ▶ Вращение',()=>{paused=!paused;},'primary');
 nextHook=()=>{if(d.qi===2)exT=1;d.qi++;render();return true;};}

/* ---------------- испытание 4: реакция ---------------- */
function sym(n){const g=n==='gstar';
 return `<svg class="react-sym pop" style="color:${SYMC[n]};${g?'filter:drop-shadow(0 0 34px #ffd76a)':''}"><use href="#i-${g?'star':n}"/></svg>`;}
function mountReact(w,base){
 const d=td();if(d.round==null)d.round=0;if(!d.phase)d.phase='intro';
 const ROUNDS=[
  {name:'Счёт звёзд',seq:R1,ms:800,brief:'Символы будут быстро сменять друг друга. <b>Считайте вслух только золотые звёзды</b> — остальное игнорируйте. В конце спросим, сколько их было.',
   q:'Сколько золотых звёзд появилось?',o:['Шесть','Семь','Восемь','Девять'],c:1,e:'Звёзды появлялись на 3-й, 6-й, 9-й, 12-й, 16-й, 19-й и 23-й позициях — всего семь.'},
  {name:'Редкий гость',seq:R2,ms:750,brief:'Среди привычных символов <b>один раз</b> мелькнёт редкий гость. Заметите его — запомните, кто это.',
   q:'Какой редкий символ мелькнул в потоке?',o:['Звезда','Снежинка','Сердце','Колокольчик'],c:2,e:'Единственное сердце появилось в середине потока.'},
  {name:'Молния',seq:R3,ms:900,brief:'Ловите <b>только золотую звезду</b>: как только участницы её видят — ведущая жмёт большую кнопку «ПОЙМАТЬ!». Белые звёзды — обманки.',catch:true}];
 if(d.round>2){award(3);const c=shell(w,{...base,instr:'Испытание пройдено.',noSeal:true});
  c.content.appendChild(reward('IV','Реакция титанов — четвёртая часть кода ваша.'));return;}
 const R=ROUNDS[d.round];
 if(d.phase==='intro'){
  const c=shell(w,{...base,cnt:`РАУНД ${d.round+1} / 3`,title:R.name,instr:'Прочитайте правило раунда.',noSeal:true});
  const wrap=h('div','fin-wrap');
  const rules=h('div','rules',`<div class="rl">${icon('eye')}<span>${R.brief}</span></div>`);
  wrap.appendChild(rules);
  const row=h('div','btn-row');const b=h('button','btn big gold',icon('play')+' ЗАПУСТИТЬ РАУНД');
  b.onclick=()=>{d.phase='run';SFX.play('whoosh');render();};row.appendChild(b);wrap.appendChild(row);
  c.content.appendChild(wrap);
  act('start','▶ Запустить раунд',()=>{d.phase='run';render();},'primary');
  nextGate=()=>false;gateMsg='Запустите раунд';
 }else if(d.phase==='run'){
  const c=shell(w,{...base,kick:`РАУНД ${d.round+1} • ${R.name.toUpperCase()}`,instr:'Не моргайте!',noSeal:true});
  const wrap=h('div','react-wrap');
  const arena=h('div','react-arena');const flash=h('div','catch-flash');const sb=h('div');
  arena.append(flash,sb);wrap.appendChild(arena);
  const prog=h('div','react-progress');R.seq.forEach(()=>prog.appendChild(h('i')));wrap.appendChild(prog);
  let cnt=null;
  if(R.catch){const bar=h('div','react-bar');cnt=h('div','react-count','ПОЙМАНО: 0 / 5');
   const cb=h('button','catch-btn',icon('star')+' ПОЙМАТЬ!');cb.onclick=()=>doCatch();
   bar.append(cnt,cb);wrap.appendChild(bar);}
  c.content.appendChild(wrap);
  let idx=-1,caught=0,caughtThis=false,t=null;
  function step(){idx++;if(idx>=R.seq.length){finish();return;}
   caughtThis=false;sb.innerHTML=sym(R.seq[idx]);
   prog.querySelectorAll('i').forEach((p,i)=>{p.className=i<idx?'done':i===idx?'now':'';});
   t=setTimeout(step,R.ms);}
  function doCatch(){if(idx<0||idx>=R.seq.length)return;
   if(R.seq[idx]==='gstar'&&!caughtThis){caughtThis=true;caught++;cnt.textContent='ПОЙМАНО: '+caught+' / 5';
    flash.className='catch-flash good';SFX.play('correct');FX.conf(innerWidth/2,innerHeight/2,26);}
   else{flash.className='catch-flash bad';SFX.play('wrong');}
   void flash.offsetWidth;}
  function finish(){clearTimeout(t);d.phase=R.catch?'result':'q';d.caught=caught;render();}
  act('replay','⟳ Повторить показ',()=>{clearTimeout(t);idx=-1;caught=0;if(cnt)cnt.textContent='ПОЙМАНО: 0 / 5';step();});
  if(R.catch){act('catch','★ ПОЙМАТЬ!',doCatch,'primary');
   onKeyHook=e=>{if(e.code==='Space'){e.preventDefault();doCatch();return true;}return false;};}
  clean(()=>clearTimeout(t));step();
  nextGate=()=>false;gateMsg='Дождитесь конца раунда';
 }else if(d.phase==='q'){
  const c=shell(w,{...base,cnt:`РАУНД ${d.round+1} / 3`,title:R.name,instr:'Выберите ответ справа.'});
  const big=h('div','q-big',R.q);c.content.appendChild(big);
  setFit(()=>fitBig(big,boxOf(c.content),24,80));
  mcq(c,R.o.map(o=>({label:o})),R.c,R.e,'r'+d.round);
  nextHook=()=>{d.round++;d.phase='intro';render();return true;};
 }else{
  const n=d.caught||0;
  const c=shell(w,{...base,kick:'РАУНД 3 • ИТОГ',instr:'Раунд завершён.',noSeal:true});
  const big=h('div','q-big',`Поймано золотых звёзд: <b>${n} из 5</b><br>${n>=4?'Молниеносно!':n>=2?'Отличная охота!':'Звёзды оказались хитрыми — но эфир всё равно восстановлен!'}`);
  c.content.appendChild(big);setFit(()=>fitBig(big,boxOf(c.content),22,62));
  nextHook=()=>{d.round=3;d.phase='intro';render();return true;};}}

/* ---------------- испытание 5: лабиринт ---------------- */
function mountMaze(w,base){
 const d=td();if(!d.phase)d.phase='brief';if(!d.pos)d.pos={x:1,y:1};if(!d.keys)d.keys=[];if(!d.traps)d.traps=[];
 const T=56,cell=(x,y)=>(MAZE[y]||'')[x]||'#';
 if(d.phase==='brief'){
  const c=shell(w,{...base,instr:'Прочитайте правила экспедиции.',noSeal:true});
  const wrap=h('div','fin-wrap');
  wrap.appendChild(h('div','rules',`<div class="rl">${icon('key')}<span>Найдите <b>три золотых ключа</b> в разных залах храма.</span></div>
   <div class="rl">${icon('x')}<span>Плиты с трещинами — <b>ловушки</b>: наступивший возвращается ко входу, ключи сохраняются.</span></div>
   <div class="rl">${icon('check')}<span>Дверь сокровищницы откроется только с <b>тремя ключами</b>.</span></div>
   <div class="rl">${icon('map')}<span>Управление: стрелки или WASD, кнопки под картой, клик по соседней плитке.</span></div>`));
  const row=h('div','btn-row');const b=h('button','btn big gold',icon('map')+' НАЧАТЬ ЭКСПЕДИЦИЮ');
  b.onclick=()=>{d.phase='map';SFX.play('whoosh');render();};row.appendChild(b);wrap.appendChild(row);
  c.content.appendChild(wrap);
  act('start','▶ Начать экспедицию',()=>{d.phase='map';render();},'primary');
  nextGate=()=>false;gateMsg='Начните экспедицию';return;}
 const c=shell(w,{...base,instr:'Соберите три ключа и откройте сокровищницу.',noSeal:true});
 const mz=h('div','maze-wrap');
 const hud=h('div','maze-hud','КЛЮЧИ:');
 for(let i=0;i<3;i++)hud.appendChild(h('div','keyslot'+(d.keys.includes(i)?' got':''),icon('key')));
 mz.appendChild(hud);
 let svg=`<svg class="maze-svg" viewBox="0 0 ${13*T} ${9*T}" preserveAspectRatio="xMidYMid meet">`;
 for(let y=0;y<9;y++)for(let x=0;x<13;x++){const ch=cell(x,y),px=x*T,py=y*T;
  if(ch==='#')svg+=`<rect x="${px}" y="${py}" width="${T}" height="${T}" fill="#242838" stroke="#3b4258" stroke-width="2"/><rect x="${px+4}" y="${py+4}" width="${T-8}" height="8" rx="3" fill="#3b4258" opacity=".6"/>`;
  else svg+=`<rect x="${px}" y="${py}" width="${T}" height="${T}" fill="#4f4438" stroke="#00000033" stroke-width="2" data-x="${x}" data-y="${y}" class="mz-floor" style="cursor:pointer"/>`;
  if(ch==='T'){const hit=d.traps.includes(x+','+y);
   svg+=`<path class="trap-crack${hit?' hit':''}" d="M${px+12} ${py+10}l12 14-8 10 14 12M${px+34} ${py+8}l-6 16 12 10-6 14" stroke="${hit?'#e2564f':'#1f1a14'}" stroke-width="4" fill="none" stroke-linecap="round"/>`;}
  if(ch==='S')svg+=`<text x="${px+T/2}" y="${py+T-8}" text-anchor="middle" font-size="13" fill="#d8c8a4" font-family="Oswald">ВХОД</text>`;
  if(ch==='K'){const k=MKEYS.find(k=>k.x===x&&k.y===y);
   if(k&&!d.keys.includes(k.id))svg+=`<g class="key-glow" style="color:#ffd76a"><use href="#i-key" x="${px+10}" y="${py+10}" width="36" height="36"/></g>`;}
  if(ch==='D')svg+=`<g class="gate${d.open?' open':''}"><rect x="${px+4}" y="${py+2}" width="${T-8}" height="${T-4}" rx="6" fill="#8f631d" stroke="#e8b64c" stroke-width="3"/>${[0,1,2].map(i=>`<circle cx="${px+16+i*12}" cy="${py+T/2}" r="5" fill="#150a10"/>`).join('')}</g>`;
  if(ch==='X')svg+=`<g opacity="${d.open?1:.35}"><rect x="${px+10}" y="${py+22}" width="36" height="24" rx="4" fill="#b0801f" stroke="#ffd76a" stroke-width="2"/><rect x="${px+10}" y="${py+14}" width="36" height="12" rx="6" fill="#e8b64c"/><circle cx="${px+28}" cy="${py+30}" r="4" fill="#150a10"/>${d.open?`<circle cx="${px+28}" cy="${py+26}" r="26" fill="#ffd76a" opacity=".25"/>`:''}</g>`;}
 svg+=`<g class="maze-token" style="transform:translate(${d.pos.x*T+T/2}px,${d.pos.y*T+T/2}px)"><circle r="18" fill="#ffd76a" opacity=".3"/><circle r="12" fill="#f8eed8" stroke="#e8b64c" stroke-width="3"/><circle r="4" fill="#7d1f2c"/></g></svg>`;
 const sv=h('div','',svg);sv.style.display='contents';mz.appendChild(sv);
 const bottom=h('div','maze-bottom');
 const msg=h('div','maze-msg',d.phase==='won'?'Сокровище найдено! Печать хранителя — ваша.':'Найдите три ключа и откройте дверь сокровищницы.');
 if(d.phase==='won')msg.classList.add('good');
 const dp=h('div','dpad');
 dp.innerHTML=`<span></span><button data-m="0,-1">↑</button><span></span><button data-m="-1,0">←</button><button data-m="0,1">↓</button><button data-m="1,0">→</button>`;
 bottom.append(msg,dp);mz.appendChild(bottom);
 c.content.appendChild(mz);
 const svgEl=mz.querySelector('svg'),token=mz.querySelector('.maze-token');
 const say=(t,cl)=>{msg.textContent=t;msg.className='maze-msg '+(cl||'');};
 function move(dx,dy){if(d.phase==='won')return;
  const nx=d.pos.x+dx,ny=d.pos.y+dy,ch=cell(nx,ny);
  if(ch==='#'){svgEl.classList.remove('shake');void svgEl.offsetWidth;svgEl.classList.add('shake');SFX.play('click');return;}
  if(ch==='D'&&!d.open){
   if(d.keys.length<3){say('Дверь заперта. Нужно три ключа — найдено: '+d.keys.length+'.','bad');SFX.play('wrong');}
   else{d.open=true;SFX.play('door');say('Дверь открыта! Сокровище ждёт за ней.','good');render();}return;}
  d.pos={x:nx,y:ny};token.style.transform=`translate(${nx*T+T/2}px,${ny*T+T/2}px)`;
  if(ch==='T'){const id=nx+','+ny;if(!d.traps.includes(id))d.traps.push(id);
   SFX.play('trap');say('Ловушка! Экспедиция возвращается ко входу. Ключи сохранены.','bad');svgEl.classList.add('shake');
   setTimeout(()=>{d.pos={x:1,y:1};render();},560);}
  else if(ch==='K'){const k=MKEYS.find(k=>k.x===nx&&k.y===ny);
   if(k&&!d.keys.includes(k.id)){d.keys.push(k.id);SFX.play('key');say('Ключ найден! '+d.keys.length+' из 3.','good');setTimeout(render,340);}}
  else if(ch==='X'&&d.open){d.phase='won';SFX.play('fanfare');FX.conf(innerWidth/2,innerHeight*.4,140);
   say('Сокровище найдено! Печать хранителя активирована.','good');setTimeout(render,620);}
  save();updateTop();}
 dp.querySelectorAll('button').forEach(b=>{const m=b.dataset.m.split(',').map(Number);b.onclick=()=>move(m[0],m[1]);});
 svgEl.addEventListener('pointerdown',e=>{const r=e.target.closest('.mz-floor');if(!r)return;
  const x=+r.dataset.x,y=+r.dataset.y,dx=x-d.pos.x,dy=y-d.pos.y;
  if(Math.abs(dx)+Math.abs(dy)===1)move(dx,dy);});
 onKeyHook=e=>{const m={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[e.code];
  if(m){e.preventDefault();move(m[0],m[1]);return true;}return false;};
 act('resetmap','⟳ Сбросить карту',()=>{S.td[tk()]={phase:'map'};render();});
 nextGate=()=>d.phase==='won';gateMsg='Найдите сокровище, чтобы продолжить';}

/* ---------------- испытание 6: хранилище ---------------- */
function mountVault(w,base){
 const d=td();if(!d.input)d.input='';
 const c=shell(w,{...base,instr:d.open?'Хранилище открыто — Сердце эфира ваше.':'Введите четырёхзначный код из добытых частей.',noSeal:true});
 const lay=h('div','vault-layout');
 const door=h('div','vault-door'+(d.open?' open':''));
 door.innerHTML=`<div class="vault-light">${icon('star')}</div><svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="192" fill="#2c2119" stroke="#e8b64c" stroke-width="6"/><g class="vault-disc"><circle cx="200" cy="200" r="168" fill="#3a2c33" stroke="#b0801f" stroke-width="4"/>${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return `<circle cx="${200+Math.cos(a)*140}" cy="${200+Math.sin(a)*140}" r="12" fill="#8f631d" stroke="#e8b64c" stroke-width="3"/>`;}).join('')}<circle cx="200" cy="200" r="96" fill="#251b28" stroke="#e8b64c" stroke-width="4"/><g class="vault-handle"><circle cx="200" cy="200" r="52" fill="none" stroke="#ffd76a" stroke-width="12"/>${[0,1,2].map(i=>{const a=i*Math.PI*2/3;return `<line x1="200" y1="200" x2="${200+Math.cos(a)*88}" y2="${200+Math.sin(a)*88}" stroke="#ffd76a" stroke-width="12" stroke-linecap="round"/>`;}).join('')}<circle cx="200" cy="200" r="18" fill="#e8b64c"/></g></g></svg>`;
 lay.appendChild(door);
 const panel=h('div','vault-panel');
 const slots=h('div','code-slots');
 ['I','II','III','IV'].forEach((rn,i)=>{const got=S.frags[i]!=null;
  slots.appendChild(h('div','code-slot'+(got?'':' empty'),`<span class="rn">ЧАСТЬ ${rn}</span><span class="dg">${got?S.frags[i]:'?'}</span>`));});
 panel.appendChild(slots);
 if(!d.open){
  const inp=h('div','code-input');
  for(let i=0;i<4;i++)inp.appendChild(h('span',d.input[i]?'filled':'',d.input[i]||'·'));
  panel.appendChild(inp);
  const kp=h('div','keypad');
  ['1','2','3','4','5','6','7','8','9','⌫','0','ВВОД'].forEach(k=>{const b=h('button',k.length>1?'fn':'',k);b.onclick=()=>press(k);kp.appendChild(b);});
  panel.appendChild(kp);
  panel.appendChild(h('div','vault-hint','Код — день и месяц главного зимнего праздника'));
 }else panel.appendChild(answerBox('3112 — это 31 декабря','Части кода: 3 • 1 • 1 • 2. Испытательный центр снова в эфире!'));
 lay.appendChild(panel);c.content.appendChild(lay);
 function press(k){if(d.open)return;
  if(k==='⌫'){d.input=d.input.slice(0,-1);SFX.play('click');}
  else if(k==='ВВОД'){submit();return;}
  else if(d.input.length<4){d.input+=k;SFX.play('tick');}
  render();}
 function submit(){
  if(d.input==='3112'){d.open=true;SFX.play('door');setTimeout(()=>SFX.play('fanfare'),900);FX.conf(innerWidth/2,innerHeight*.45,160);render();}
  else{SFX.play('wrong');const p=c.content.querySelector('.vault-panel');if(p)p.classList.add('shake');
   setTimeout(()=>{d.input='';render();},460);}}
 onKeyHook=e=>{if(d.open)return false;
  if(/^Digit\d$/.test(e.code)||/^Numpad\d$/.test(e.code)){press(e.code.slice(-1));return true;}
  if(e.code==='Backspace'){press('⌫');return true;}
  if(e.code==='Enter'){submit();return true;}return false;};
 nextGate=()=>!!d.open;gateMsg='Введите код и откройте хранилище';}

/* ---------------- финал ---------------- */
function mountFin(w){
 const d=td();if(d.step==null)d.step=0;if(!d.dials)d.dials=[0,0,0];if(!d.placed)d.placed=[];
 let lastTick=0;
 const mk=(step,instr)=>shell(w,{kick:'ФИНАЛ • ВОССТАНОВЛЕНИЕ ЭФИРА',cnt:`ШАГ ${step} / 3`,instr,noSeal:true});
 const adv=s=>{d.step=s;SFX.play('whoosh');render();};
 if(d.step===0){
  const c=shell(w,{kick:'ФИНАЛ',instr:'Шесть блоков эфира восстановлены. Осталось собрать поздравление.',noSeal:true});
  const wrap=h('div','fin-wrap');
  const list=h('div','checklist');
  [['Музыкальный архив','восстановлен'],['Телевизионная редакция','восстановлена'],['Архив историй','восстановлен'],['Бюро находок','восстановлено'],['Испытательный центр','восстановлен'],['Большой экран','восстановлен']].forEach(x=>
   list.appendChild(h('div','check-item ok',icon('check')+x[0]+' — '+x[1])));
  list.appendChild(h('div','check-item',icon('bell')+'Поздравление — ожидает сборки'));
  wrap.appendChild(list);
  const row=h('div','btn-row');const b=h('button','btn big gold',icon('next')+' К НАСТРОЙКЕ ПУЛЬТА');
  b.onclick=()=>adv(1);row.appendChild(b);wrap.appendChild(row);
  c.content.appendChild(wrap);
  act('start','▶ К шагу 1',()=>adv(1),'primary');
 }else if(d.step===1){
  const c=mk(1,'Крутите настройку: верная частота зафиксируется сама.');
  const wrap=h('div','fin-wrap');const con=h('div','console');
  DIALS.forEach((D,i)=>{
   const locked=d.dials[i]===D.t;
   const t=h('div','tuner'+(locked?' locked':''));
   t.innerHTML=`<span class="locklamp"></span><div class="mini-crt"><div class="static"></div>${locked?icon(D.i):''}</div><h3>${D.l}</h3><div class="freq">${d.dials[i]}</div><div class="hint">${D.h}</div><div class="dial-row"><button class="step" data-d="-1">−</button><input type="range" min="0" max="60" value="${d.dials[i]}" ${locked?'disabled':''}><button class="step" data-d="1">+</button></div>`;
   const set=v=>{if(d.dials[i]===D.t)return;const nv=clamp(v,0,60);if(nv===d.dials[i])return;
    d.dials[i]=nv;t.querySelector('.freq').textContent=nv;
    const inp=t.querySelector('input');if(+inp.value!==nv)inp.value=nv;
    if(nv===D.t){SFX.play('lock');toast('Частота поймана: '+D.l.toLowerCase()+' — '+D.t);render();}
    else{const now=performance.now();if(now-lastTick>70){lastTick=now;SFX.play('tick');}updateTop();save();}};
   t.querySelectorAll('.step').forEach(b=>b.onclick=()=>set(d.dials[i]+ +b.dataset.d));
   t.querySelector('input').addEventListener('input',e=>set(+e.target.value));
   con.appendChild(t);});
  wrap.appendChild(con);
  if(DIALS.every((D,i)=>d.dials[i]===D.t)){
   const row=h('div','btn-row');const b=h('button','btn big gold',icon('next')+' К СБОРКЕ ПОЗДРАВЛЕНИЯ');
   b.onclick=()=>adv(2);row.appendChild(b);wrap.appendChild(row);
   act('next2','▶ К шагу 2',()=>adv(2),'primary');}
  c.content.appendChild(wrap);
 }else if(d.step===2){
  const c=mk(2,'Нажимайте слова в правильном порядке. Лишние слова вызовут помехи.');
  const wrap=h('div','fin-wrap');
  const line=h('div','phrase-line'+(d.placed.length===WT.length?' done':''));
  if(!d.placed.length)line.appendChild(h('span','phrase-ph','ЗДЕСЬ СОБЕРЁТСЯ ПОЗДРАВЛЕНИЕ…'));
  d.placed.forEach(wi=>line.appendChild(h('span','pw',WB[wi])));
  wrap.appendChild(line);
  const board=h('div','words-board');
  WB.forEach((word,wi)=>{const b=h('button','word-tile'+(d.placed.includes(wi)?' used':''),word);
   b.onclick=()=>{if(d.placed.includes(wi))return;
    if(word===WT[d.placed.length]){d.placed.push(wi);SFX.play('pop');
     if(d.placed.length===WT.length){SFX.play('fanfare');FX.conf(innerWidth/2,innerHeight*.4,90);}}
    else{SFX.play('glitch');b.classList.add('glitch');setTimeout(()=>b.classList.remove('glitch'),450);}
    render();};
   board.appendChild(b);});
  wrap.appendChild(board);
  const row=h('div','btn-row');
  const undo=h('button','btn ghost',icon('back')+' Убрать слово');
  undo.onclick=()=>{d.placed.pop();SFX.play('click');render();};row.appendChild(undo);
  if(d.placed.length===WT.length){const b=h('button','btn big gold',icon('bell')+' К ЗАПУСКУ КУРАНТОВ');
   b.onclick=()=>adv(3);row.appendChild(b);act('next2','▶ К шагу 3',()=>adv(3),'primary');}
  wrap.appendChild(row);c.content.appendChild(wrap);
 }else if(d.step===3){
  const c=mk(3,'Проверка систем завершена. Одна кнопка отделяет нас от Нового года.');
  const wrap=h('div','fin-wrap');const list=h('div','checklist');
  ['Музыка','Передачи','Истории','Находки','Испытания','Большой экран','Поздравление'].forEach((n,i)=>{
   const it=h('div','check-item',icon('check')+n);list.appendChild(it);
   const t=setTimeout(()=>{it.classList.add('ok');SFX.play('tick');},400+i*300);clean(()=>clearTimeout(t));});
  wrap.appendChild(list);
  const zone=h('div','launch-zone');const b=h('button','launch-btn',icon('bell')+' ЗАПУСТИТЬ НОВОГОДНИЙ ЭФИР');
  b.onclick=launch;zone.appendChild(b);wrap.appendChild(zone);
  c.content.appendChild(wrap);
  act('launch','★ ЗАПУСТИТЬ ЭФИР',launch,'primary');
  onKeyHook=e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();launch();return true;}return false;};
 }else mountCelebrate(w);
 function launch(){
  if(d.launched)return adv(4);
  const cd=h('div','countdown',`<div class="count-num">10</div><div class="count-label">ДО НОВОГО ГОДА</div>`);
  document.body.appendChild(cd);Snow.surge=3;
  let n=10;const num=cd.querySelector('.count-num');
  const iv=setInterval(()=>{n--;
   if(n>0){num.textContent=n;num.style.animation='none';void num.offsetWidth;num.style.animation='';SFX.play('tick');}
   else{clearInterval(iv);cd.remove();d.launched=true;d.step=4;S.restored[6]=1;
    SFX.play('fanfare');FX.fw=true;FX.volley();
    let bells=0;const bi=setInterval(()=>{SFX.play('bell');if(++bells>=12)clearInterval(bi);},950);
    clean(()=>clearInterval(bi));
    render();toast('ЭФИР ВОССТАНОВЛЕН • С НОВЫМ ГОДОМ!');}},1000);
  clean(()=>{clearInterval(iv);if(cd.parentNode)cd.remove();});
  SFX.play('tick');}}
function mountCelebrate(w){
 const c=shell(w,{kick:'ЭФИР ВОССТАНОВЛЕН',instr:'Праздничное вещание идёт в прямом эфире.',noSeal:true});
 const box=h('div','celebrate',`<div class="grand">С НОВЫМ<br>ГОДОМ!</div>
  <div class="personal">Дорогие мама и бабуля!<br>Праздничный эфир восстановлен — благодаря вам.</div>
  <div class="sign">Пусть новый год будет тёплым, светлым и полным любимых историй.<br>Ваша ведущая — Лизавета.</div>`);
 c.content.appendChild(box);
 FX.fw=true;clean(()=>{FX.fw=false;});
 act('volley','★ Ещё салют',()=>{FX.volley();SFX.play('fanfare');},'primary');}

/* ---------------- интро ---------------- */
function mountIntro(el){
 const w=h('div','screen brief');
 w.innerHTML=`<span class="screw tl"></span><span class="screw tr"></span><span class="screw bl"></span><span class="screw br"></span>
 <div class="intro-title">НОВОГОДНИЙ ЭФИР</div><div class="intro-sub">операция «31 декабря»</div>
 <div class="intro-plot">До Нового года — считанные минуты, но праздничный телевизионный эфир повреждён: из него исчезли музыка, любимые передачи, истории, развлечения и даже финальное поздравление.<br><br>Двум хранительницам эфира предстоит пройти семь этапов, восстановить каждый блок вещания и запустить куранты. Студия будет оживать вместе с вами.</div>
 <div class="intro-rules"><span>Играем вместе</span><span>Без очков и штрафов</span><span>Обсуждаем вслух</span><span>Ответы — по щелчку</span></div>`;
 el.appendChild(w);}

/* ---------------- клавиатура ---------------- */
document.addEventListener('keydown',e=>{
 const tag=e.target.tagName;
 if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return;
 if(!S.started){
  if(e.code==='Space'||e.code==='Enter'){e.preventDefault();startGame();}
  else if(e.code==='KeyF')toggleFS();
  else if(e.code==='KeyM'){S.muted=!S.muted;SFX.mute();updateTop();save();}
  return;}
 if(onKeyHook&&onKeyHook(e))return;
 if(e.code==='ArrowRight'||e.code==='PageDown'){e.preventDefault();tryNext();}
 else if(e.code==='ArrowLeft'||e.code==='PageUp'){e.preventDefault();transition(prev);}
 else if(e.code==='KeyA'||e.code==='KeyR'){const a=acts.find(x=>x.id==='reveal');if(a)a.fn();}
 else if(e.code==='KeyF')toggleFS();
 else if(e.code==='KeyM'){S.muted=!S.muted;SFX.mute();updateTop();save();}
 else if(e.code==='Space'){e.preventDefault();
  const p=acts.find(x=>x.cls==='primary');if(p)p.fn();
  else{const r=acts.find(x=>x.id==='reveal');if(r)r.fn();}}});

/* ---------------- запуск ---------------- */
buildStudio();Snow.init();FX.init();requestAnimationFrame(loop);
tickClock();setInterval(tickClock,1000);
$('#fsBtn').onclick=toggleFS;
$('#muteBtn').onclick=()=>{S.muted=!S.muted;SFX.mute();updateTop();save();};
addEventListener('beforeunload',()=>{try{localStorage.setItem(SAVE,JSON.stringify(S));}catch(e){}});
render();
if(S.started)toast('Эфир продолжается с сохранённого места • сигнал '+signalPct()+'%');
