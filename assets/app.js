const $=id=>document.getElementById(id),KEY='cef2';
let S={u:0,tab:'Hoy',eq:false,key:'',model:'',models:[],pantry:'',recipes:[],users:[1,2,3,4].map(n=>({name:'Persona '+n,goal:2000,days:{}}))};
try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.users)S=Object.assign(S,x)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const U=()=>S.users[S.u],D=(u=U())=>u.days[today()]||(u.days[today()]={food:[],done:[],w:''});
const kcal=d=>d.food.reduce((a,f)=>a+f.k,0);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let busy=false,msg='',photo='',draft={n:'',k:''},meal='';
/* puntos: cabeza, hombro, codo, mano, cadera, rodilla, pie, rodilla2, pie2 */
const P=s=>s.split(' ').map(p=>p.split(',').map(Number));
const stand=P('100,30 100,55 105,85 108,112 100,115 102,150 102,188 96,150 94,188');
const EX={
sq:['Sentadillas',0,12,0,'Pies al ancho de caderas, lleva la cadera atrás y baja con la espalda recta.',stand,P('118,62 108,85 132,100 160,100 78,135 116,150 102,188 108,152 94,188')],
push:['Flexiones con rodillas',0,8,0,'Cuerpo alineado de cabeza a rodillas. Baja el pecho controlado.',P('42,88 62,108 62,140 62,175 116,135 148,172 178,152 144,174 174,156'),P('42,135 62,148 92,145 62,175 116,160 148,175 178,155 144,177 174,159')],
bridge:['Puente de glúteos',0,15,0,'Boca arriba, empuja con los talones y aprieta los glúteos al subir.',P('35,165 58,172 85,176 108,178 108,172 140,135 145,178 134,138 138,178'),P('35,165 58,170 85,176 108,178 108,132 142,128 145,178 136,132 138,178')],
plank:['Plancha',0,0,20,'Apoya antebrazos y puntas de pies. Abdomen firme y sigue respirando.',P('42,128 62,140 62,175 88,175 112,150 145,162 176,175 143,165 172,178'),P('42,125 62,137 62,175 88,175 112,147 145,160 176,175 143,163 172,178')],
march:['Marcha en el lugar',0,0,45,'Sube las rodillas de forma alternada y mueve los brazos.',P('100,30 100,55 118,78 132,62 100,115 135,115 132,155 98,150 96,188'),P('100,30 100,55 82,80 76,108 100,115 102,150 102,188 130,118 126,158')],
lunge:['Zancadas',0,10,0,'Da un paso largo y baja en vertical. La rodilla de adelante sigue la punta del pie.',P('100,30 100,55 104,85 106,112 100,115 120,150 135,188 82,150 65,188'),P('100,62 100,87 104,117 106,142 100,145 138,150 135,188 82,182 55,185')],
crunch:['Abdominales cortos',0,12,0,'Despega solo los hombros. No tires del cuello.',P('35,170 58,175 70,155 52,162 110,178 138,135 158,178 132,138 150,178'),P('52,135 70,150 85,135 62,128 110,178 138,135 158,178 132,138 150,178')],
goblet:['Sentadilla con mancuerna',1,10,0,'Sostén la mancuerna junto al pecho y baja con la espalda recta.',P('100,30 100,55 112,85 122,65 100,115 102,150 102,188 96,150 94,188'),P('112,62 106,85 122,115 130,95 78,135 116,150 102,188 108,152 94,188')],
row:['Remo con mancuerna',1,10,0,'Inclina el torso con la espalda recta y lleva el codo hacia atrás.',P('150,70 128,80 130,112 132,145 80,115 100,150 90,188 92,150 80,188'),P('150,70 128,80 98,80 112,108 80,115 100,150 90,188 92,150 80,188')],
press:['Press de hombros',1,10,0,'Empuja hacia arriba sin arquear la espalda.',P('100,30 100,55 122,75 118,50 100,115 102,150 102,188 96,150 94,188'),P('100,30 100,55 112,30 108,5 100,115 102,150 102,188 96,150 94,188')],
dead:['Peso muerto',1,10,0,'Rodillas apenas flexionadas, cadera atrás y mancuernas cerca de las piernas.',stand,P('150,82 128,90 130,120 132,150 80,112 105,148 102,188 98,148 94,188')],
curl:['Curl de bíceps',1,12,0,'Codos pegados al cuerpo. Sube y baja lento.',stand,P('100,30 100,55 105,85 125,65 100,115 102,150 102,188 96,150 94,188')],
band:['Aperturas con banda',1,12,0,'Brazos al frente y sepáralos juntando los omóplatos.',P('100,30 100,55 125,62 150,62 100,115 102,150 102,188 96,150 94,188'),P('100,30 100,55 82,66 60,62 100,115 102,150 102,188 96,150 94,188')]};
const fig=id=>`<canvas class="fig" width="480" height="480" data-fig="${id}" role="img" aria-label="Maniquí 3D haciendo ${EX[id][0]}"></canvas>`;
let figOk=false,lastSmall=0;
if(window.Fig)Fig.init().then(()=>{figOk=true;render()}).catch(()=>{msg='No se pudo cargar el maniquí 3D.';render()});
setInterval(()=>{if(!figOk||document.hidden)return;const now=Date.now(),t=(1-Math.cos(now/700))/2,small=now-lastSmall>160;if(small)lastSmall=now;
const paintFig=c=>{const r=c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)c.dataset.fig?Fig.draw(c,c.dataset.fig,EX[c.dataset.fig],t,now,look(W?S.users[W.u]:U())):Fig.idle(c,look(),now)};
if(W)document.querySelectorAll('#player [data-fig]').forEach(paintFig);else if(small)document.querySelectorAll('#app canvas').forEach(paintFig)},40);
const yt=id=>'https://www.youtube.com/results?search_query='+encodeURIComponent('cómo hacer '+EX[id][0]+' técnica correcta');
const target=it=>EX[it.id][3]?`${it.sets} × ${it.secs} s`:`${it.sets} × ${it.reps} repeticiones`;
const defaults=eq=>Object.keys(EX).filter(k=>!!EX[k][1]===eq).slice(0,6).map(k=>({id:k,sets:3,reps:EX[k][2],secs:EX[k][3],rest:45}));
/* ---- Gemini ---- */
const API='https://generativelanguage.googleapis.com/v1beta/';
async function api(path,body){const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),40000);let r;try{r=await fetch(API+path,{signal:ctl.signal,method:body?'POST':'GET',headers:{'x-goog-api-key':S.key,'Content-Type':'application/json'},body:body&&JSON.stringify(body)})}catch(x){if(x.name!=='AbortError')throw x;const e=new Error('Gemini tardó demasiado. Intenta otra vez.');e.status=503;throw e}finally{clearTimeout(timer)}const j=await r.json().catch(()=>({}));if(!r.ok){const why={429:'Se acabó el cupo de Gemini por ahora.',503:'Gemini está saturado. Intenta en unos minutos.',500:'Gemini falló. Intenta otra vez.',403:'La clave no tiene permiso. Revísala en AI Studio.'}[r.status]||'Gemini rechazó la solicitud.';const e=new Error(`${why} (error ${r.status}: ${String(j.error?.message||'sin detalle').slice(0,200)})`);e.status=r.status;throw e}return j}
/* si un modelo está saturado o sin cupo, prueba con otros */
async function generate(body){const v=n=>parseFloat((n.match(/gemini-([\d.]+)/)||[0,0])[1]);const other=S.models.filter(n=>/^gemini-[\d.]+-flash(-lite)?$/.test(n)).sort((a,b)=>(b.endsWith('lite')-a.endsWith('lite'))||v(b)-v(a));let err;
for(const m of [...new Set([S.model,...other])].slice(0,4)){try{return await api(`models/${m}:generateContent`,body)}catch(e){if(![404,429,500,503].includes(e.status))throw e;err=e}}throw err}
async function loadModels(){const j=await api('models?pageSize=200');const all=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace('models/','')).filter(n=>n.startsWith('gemini')&&!/image|tts|audio|live|embed|robot|computer/.test(n));
if(!all.length)throw new Error('Tu clave no muestra modelos disponibles.');const ver=n=>parseFloat((n.match(/gemini-([\d.]+)/)||[0,0])[1]);
const stable=all.filter(n=>/^gemini-[\d.]+-flash$/.test(n)).sort((a,b)=>ver(b)-ver(a));S.models=all;const lite=all.includes('gemini-flash-lite-latest')?'gemini-flash-lite-latest':all.filter(n=>/^gemini-[\d.]+-flash-lite$/.test(n)).sort((a,b)=>ver(b)-ver(a))[0];S.model=lite||(all.includes('gemini-flash-latest')?'gemini-flash-latest':stable[0]||all.find(n=>n.includes('flash'))||all[0])}
async function gemini(prompt,image){if(!S.model)await loadModels();const parts=[{text:prompt+'\nEres un asistente de bienestar para un adulto. No propongas dietas extremas ni ayunos. Responde en español de Chile, solo con el JSON pedido.'}];
if(image)parts.push({inline_data:{mime_type:'image/jpeg',data:image.split(',')[1]}});
const j=await generate({contents:[{parts}],generationConfig:{responseMimeType:'application/json'}});
const t=(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');if(!t)throw new Error('Gemini no entregó respuesta.');return JSON.parse(t)}
let since=0;setInterval(()=>{if(busy)document.querySelectorAll('[data-busy]').forEach(b=>b.textContent=`Pensando… ${Math.round((Date.now()-since)/1000)} s`)},500);
async function run(fn){if(busy)return;since=Date.now();if(!S.key){S.tab='Ajustes';msg='Primero pega tu clave de Gemini.';return render()}busy=true;msg='';render();try{await fn()}catch(e){msg=e instanceof SyntaxError?'La respuesta llegó incompleta. Intenta otra vez.':e instanceof TypeError?'No se pudo completar. Revisa tu internet e intenta otra vez.':e.message}busy=false;save();render()}
const profile=u=>`Edad ${u.age||'?'}, sexo ${u.sex||'?'}, estatura ${u.height||'?'} cm, peso ${u.weight||'?'} kg, actividad ${u.act||'Baja'}, objetivo ${u.obj||'Mantener peso'}, meta ${u.goal} kcal.`;
function goalCalc(u){const a=+u.age,h=+u.height,w=+u.weight;if(!(a>=18&&a<=100&&h>=120&&h<=230&&w>=35&&w<=250))return null;const man=u.sex==='Hombre',bmr=10*w+6.25*h-5*a+(man?5:-161);let g=bmr*({Baja:1.3,Media:1.5,Alta:1.7}[u.act||'Baja']),note='';
if(u.obj==='Bajar de peso'){if(w/(h/100)**2<20)note='Con tu peso y estatura no conviene bajar. La meta es para mantener.';else g=Math.max(g-300,bmr,man?1500:1200)}if(u.obj==='Ganar músculo')g+=250;return{kcal:Math.round(g/10)*10,note}}
/* ---- actualizaciones ---- */
const VERSION=5,REPO='https://raw.githubusercontent.com/MatiGxv/casa-en-forma/main/';let update=null,upMsg='';
async function checkUpdate(){upMsg='Buscando…';render();try{const r=await fetch(REPO+'version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const v=await r.json();update=v.code>VERSION?v:null;upMsg=update?'Hay una versión nueva: '+v.name:'Ya tienes la última versión.'}catch(e){upMsg='No pude revisar. Comprueba tu internet.'}render()}
/* ---- privacidad ---- */
const hash=(pin,salt)=>{let h=2166136261;for(let r=0;r<2000;r++)for(const c of salt+pin){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0).toString(16)};
let locked=!!U().pin,typed='',pinErr='',forget=false,hiddenAt=0,pinNew='';
const clearTemp=()=>{sheet=false;hName='';toast='';photo='';draft={n:'',k:''};meal='';msg='';typed='';pinErr='';forget=false;pinNew=''};
document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else if(U().pin&&hiddenAt&&Date.now()-hiddenAt>60000){if(W)close_();clearTemp();locked=true;render()}});
const lockView=()=>`<div class="card" style="text-align:center"><h2>🔒 Perfil de ${esc(U().name)}</h2><div class="dots">${'●'.repeat(typed.length)}${'○'.repeat(4-typed.length)}</div><p role="alert">${esc(pinErr)}</p><div class="pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(n=>n===''?'<span></span>':`<button data-a="digit" data-n="${n}">${n}</button>`).join('')}</div><button class="wide" data-a="forget">${forget?'Sí, borrar este perfil y sus datos':'Olvidé mi PIN'}</button></div>`;
/* ---- colores ---- */
const HUES=[248,210,170,130,35,12,335,285];
function theme(){const u=U(),h=u.hue??248,mode=u.mode||'Oscuro',dark=mode==='Oscuro'||(mode==='Automático'&&!!(window.App?App.isDark():matchMedia('(prefers-color-scheme:dark)').matches));
const l=h>35&&h<200?32:52,v=dark?{bg:`hsl(${h},30%,6%)`,card:`hsl(${h},28%,12%)`,fg:'#eef0ff',mut:`hsl(${h},15%,70%)`,line:`hsl(${h},35%,26%)`}:{bg:`hsl(${h},35%,97%)`,card:'#ffffff',fg:'#14162b',mut:`hsl(${h},12%,44%)`,line:`hsl(${h},28%,91%)`};
v.a=`hsl(${h},68%,${l}%)`;v.b=`hsl(${(h+45)%360},68%,${(h+45)%360>35&&(h+45)%360<200?33:50}%)`;v.ink=dark?`hsl(${h},85%,76%)`:v.a;
const st=document.documentElement.style;for(const k in v)st.setProperty('--'+k,v[k]);st.colorScheme=dark?'dark':'light';
if(window.App){const c=document.createElement('canvas').getContext('2d');c.fillStyle=v.bg;App.bars(c.fillStyle,dark)}}
window.theme=theme;
/* ---- agua: ingesta de líquidos derivada de EFSA ---- */
const waterGoal=u=>u.waterGoal||(u.sex==='Hombre'?2000:1600);
function syncWater(){if(!window.App||S.remind==null)return;const u=S.users[S.remind],d=u.days[today()];App.waterDone(d&&(d.water||0)>=waterGoal(u)?today():'')}
function remind(){if(!window.App)return;if(S.remind==null)return App.waterOff();const u=S.users[S.remind];App.water(u.name,+u.every||2,+(u.from??9),+(u.to??21));syncWater()}
const waterCard=(u,d)=>{const g=waterGoal(u),ml=d.water||0;return `<h2>Agua</h2><div class="card"><b class="big">${ml} ml</b><span class="mut"> de ${g} ml</span><div class="meter"><i style="width:${Math.min(100,ml/g*100)}%"></i></div>
<div class="row"><button data-a="water" data-n="200">+ Vaso 200</button><button data-a="water" data-n="500">+ Botella 500</button><button class="fix" data-a="water" data-n="-200">− 200</button></div>
<div class="grid" style="margin-top:8px">${inp('waterGoal','Meta de agua (ml)',g)}${sel('every','Avisar cada (horas)',String(u.every||2),['1','2','3','4'])}${inp('from','Desde (hora)',u.from??9)}${inp('to','Hasta (hora)',u.to??21)}</div>
<button class="wide ${S.remind===S.u?'on':''}" data-a="remind">${S.remind===S.u?'🔔 Recordatorio activado (tocar para apagar)':'🔕 Activar recordatorio en este celular'}</button>
<p class="mut">Referencia de líquidos al día: 2.000 ml hombres y 1.600 ml mujeres (EFSA, sin contar el agua de la comida). La guía chilena pide al menos 6 a 8 vasos. Toma más con calor o ejercicio. Si tienes enfermedad renal o del corazón, sigue lo que indique tu médico. Las referencias oficiales no usan peso ni talla.</p></div>`};
const lookCard=u=>`<h2>Mi estilo</h2><div class="card">${sel('mode','Tema',u.mode||'Oscuro',['Automático','Claro','Oscuro'])}<div class="sw">${HUES.map(h=>`<button data-a="hue" data-n="${h}" aria-label="Color ${h}" style="background:hsl(${h},68%,45%)" class="${(u.hue??248)===h?'sel':''}"></button>`).join('')}</div><label>Otro color<input id="hue" class="hue" type="range" min="0" max="359" value="${u.hue??248}"></label></div>
<h2>Privacidad</h2><div class="card"><label>${u.pin?'Cambiar PIN':'Crear PIN de 4 números'}<input id="pinNew" type="password" inputmode="numeric" maxlength="4" value="${esc(pinNew)}"></label><button class="wide" data-a="setpin">Guardar PIN</button>${u.pin?'<button class="wide" data-a="lock">Bloquear ahora</button>':''}<p class="mut">El PIN evita que otra persona vea tu perfil en este celular.</p></div>`;
/* ---- pantallas ---- */
const ai=(a,t)=>`<button class="pri wide" data-a="${a}" ${busy?'disabled data-busy':''}>${busy?'Pensando…':'✨ '+t}</button>`;
const sel=(id,l,v,o)=>`<label>${l}<select id="${id}">${o.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select></label>`;
const inp=(id,l,v,type='number')=>`<label>${l}<input id="${id}" type="${type}" value="${esc(v)}"></label>`;
function view(){const u=U(),d=D(),t=kcal(d);
if(S.tab==='Hoy')return hoy(u,d);
if(S.tab==='Personaje')return editor(u);
if(S.tab==='Comida')return `<div class="card"><label>Foto del plato<input id="ph" type="file" accept="image/*"></label>${photo?`<img class="ph" src="${photo}" alt="Tu plato">${ai('scan','Analizar foto')}`:''}
<label>O describe lo que comiste<input id="meal" value="${esc(meal)}" placeholder="Ej: 2 huevos y una marraqueta"></label>${ai('text','Estimar calorías')}</div>
<div class="card"><div class="row"><input id="fn" placeholder="Plato" value="${esc(draft.n)}"><input id="fk" type="number" placeholder="kcal" value="${esc(draft.k)}"></div><button class="wide" data-a="add">Guardar</button><p class="mut">Las calorías estimadas pueden fallar, sobre todo en porciones. Revísalas.</p></div>
<h2>Comidas de hoy</h2>${d.food.map((f,i)=>`<div class="card row"><span>${esc(f.n)}<div class="mut">${f.k} kcal</div></span><button class="fix" data-a="del" data-i="${i}">Borrar</button></div>`).join('')||'<p class="mut">Todavía no anotas nada.</p>'}`;
if(S.tab==='Recetas')return `<div class="card"><label>¿Qué hay en casa?<textarea id="pantry" placeholder="Ej: huevos, arroz, tomate, atún">${esc(S.pantry)}</textarea></label>${ai('cook','Sugerir recetas')}</div>${S.recipes.map((r,i)=>`<div class="card"><b>${esc(r.name)}</b><div class="mut">${+r.kcal||0} kcal por porción · ${esc(r.time)}${r.missing?' · Falta: '+esc(r.missing):''}</div><ol>${[].concat(r.steps||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ol><button data-a="eat" data-i="${i}">Anotar en mi día</button></div>`).join('')}`;
if(S.tab==='Ejercicio'){const list=u['plan'+ +S.eq]||[{name:'Rutina base',items:defaults(S.eq)}];
return `<div class="row"><button data-a="eq" data-i="0" class="${S.eq?'':'on'}">Sin equipo</button><button data-a="eq" data-i="1" class="${S.eq?'on':''}">Con equipo</button></div>
<div class="card"><div class="grid">${sel('level','Nivel',u.level||'Principiante',['Principiante','Intermedio','Avanzado'])}${sel('freq','Días por semana',u.freq||'3',['2','3','4','5'])}</div><label>Lesiones o molestias<input id="limits" value="${esc(u.limits||'')}"></label>${ai('plan','Crear mi plan')}</div>
${list.map((p,j)=>`<h2>${esc(p.name)}</h2><button class="pri wide" data-a="start" data-i="${j}">▶ Comenzar rutina</button>${p.items.map((it,k)=>`<div class="card ex">${fig(it.id)}<div style="flex:1"><b>${EX[it.id][0]}</b><div class="mut">${target(it)} · descanso ${it.rest} s</div>${d.done.includes(it.id)?'<div>✅ Hecho hoy</div>':''}<a href="${yt(it.id)}">Ver video</a></div><button data-a="one" data-i="${j}" data-k="${k}">▶</button></div>`).join('')}`).join('')}<p class="mut">Detente si sientes dolor, mareo o falta de aire fuera de lo normal.</p>`}
if(S.tab==='Progreso'){const days=Object.keys(u.days).sort().reverse().slice(0,7);return `<div class="card">${inp('wt','Peso de hoy (kg)',d.w)}${ai('week','Analizar mi semana')}<p class="pre">${esc(u.review||'')}</p></div>${days.map(k=>{const x=u.days[k];return `<div class="card"><b>${k}</b><div class="mut">${kcal(x)} kcal · ${x.done.length} ejercicios · ${Math.round((x.secs||0)/60)} min${x.w?' · '+esc(x.w)+' kg':''}</div></div>`}).join('')}`}
return `<h2>Mis datos</h2><div class="card"><div class="grid">${inp('name','Nombre',u.name,'text')}${inp('age','Edad',u.age)}${sel('sex','Sexo',u.sex||'Mujer',['Mujer','Hombre'])}${inp('height','Estatura (cm)',u.height)}${inp('weight','Peso (kg)',u.weight)}${sel('act','Actividad',u.act||'Baja',['Baja','Media','Alta'])}${sel('obj','Objetivo',u.obj||'Mantener peso',['Mantener peso','Bajar de peso','Ganar músculo'])}${inp('goal','Meta (kcal)',u.goal)}</div><button class="wide" data-a="goal">Calcular meta</button><p class="mut">${esc(u.note||'Es una estimación. Con una enfermedad, embarazo o lactancia, consulta antes a un profesional.')}</p></div>
${waterCard(u,d)}${dailyCard(u)}${lookCard(u)}<h2>Inteligencia artificial</h2><div class="card"><label>Clave de API de Gemini<input id="key" type="password" autocomplete="off" value="${esc(S.key)}"></label>${ai('connect','Conectar y probar')}${S.models.length?sel('model','Modelo',S.model,S.models):''}<p class="mut">Se crea en <a href="https://aistudio.google.com/apikey">aistudio.google.com/apikey</a>. Queda guardada solo en este celular. No la compartas fuera de tu familia.</p></div><div class="card">Versión instalada: 1.4<button class="wide" data-a="check">Buscar actualización</button><p>${esc(upMsg)}</p>${update?`<a href="${REPO}CasaEnForma.apk">Descargar versión ${esc(update.name)}</a>`:''}</div>`}
function render(){theme();if(!locked){award();syncWater();syncDaily()}if(!locked&&!U().pin&&S.tab==='Hoy'&&!msg&&!U().xp)msg='Protege tu perfil: crea un PIN en ☰ Ajustes.';
const title={Hoy:'Casa en Forma',Personaje:'Editor de Personaje'}[S.tab]||S.tab;
$('app').innerHTML=`<header><button class="burger" data-a="menu" aria-label="Menú">☰</button><h1>${locked?'Casa en Forma':title}</h1></header>${locked?lockView():(msg?`<div class="card" role="alert">${esc(msg)}</div>`:'')+view()}`;
$('nav').hidden=locked;$('nav').innerHTML=[['Hoy','🏠'],['Comida','🍽️'],['Recetas','👩‍🍳'],['Ejercicio','💪'],['Progreso','📈']].map(([n,i])=>`<button data-a="tab" data-n="${n}" class="${n===S.tab?'on':''}"><span>${i}</span>${n}</button>`).join('');
$('drawer').classList.toggle('open',drawer);$('panel').innerHTML=drawer?drawerHtml():$('panel').innerHTML;
$('sheet').hidden=!sheet||locked;$('sheet').innerHTML=sheet&&!locked?sheetHtml(U()):'';
$('toast').hidden=!toast;$('toast').textContent=toast;save()}
/* ---- temporizador ---- */
let W=null,ac;
function beep(){try{navigator.vibrate?.(300);ac=ac||new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain();g.gain.value=.2;o.connect(g);g.connect(ac.destination);o.frequency.value=880;o.start();o.stop(ac.currentTime+.25)}catch(e){}}
function start(items){W={items,i:0,set:1,u:S.u,t0:Date.now(),pause:0};beep();phase('ready',5)}
function phase(ph,secs){W.ph=ph;W.end=secs?Date.now()+secs*1000:0;W.left=secs;W.pause=0;paint()}
const work=()=>{const it=W.items[W.i];phase('work',EX[it.id][3]?it.secs:0)};
function next(){const it=W.items[W.i];beep();
if(W.ph==='ready'||W.ph==='rest')return work();
if(W.set<it.sets){W.set++;return phase('rest',it.rest)}
const d=D(S.users[W.u]);if(!d.done.includes(it.id))d.done.push(it.id);save();
if(W.i<W.items.length-1){W.i++;W.set=1;return phase('rest',it.rest)}phase('end',0)}
function paint(){const it=W.items[W.i],p=$('player');p.hidden=false;
if(W.ph==='end')return p.innerHTML=`<h1>¡Rutina terminada! 🎉</h1><p>Tiempo total: ${Math.round((Date.now()-W.t0)/60000)} min</p><button class="pri wide" data-a="close">Volver</button>`;
p.innerHTML=`<p class="mut">Ejercicio ${W.i+1} de ${W.items.length} · Serie ${W.set} de ${it.sets}</p><h1>${{ready:'Prepárate',rest:'Descanso',work:EX[it.id][0]}[W.ph]}</h1>${W.ph!=='work'?`<p>Sigue: ${EX[it.id][0]}</p>`:''}${fig(it.id)}<div class="clock" id="clock">${W.end?Math.ceil(W.left):'× '+it.reps}</div><p>${EX[it.id][4]}</p>
${W.ph==='work'&&!W.end?'<button class="pri wide" data-a="skip">Serie terminada</button>':`<button class="wide" data-a="pause">${W.pause?'Continuar':'Pausar'}</button><button class="wide" data-a="skip">Saltar</button>`}<button class="wide" data-a="close">Salir</button>`}
function close_(){if(!W)return;const d=D(S.users[W.u]);d.secs=(d.secs||0)+Math.round((Date.now()-W.t0)/1000);W=null;$('player').hidden=true;render()}
setInterval(()=>{if(!W||!W.end||W.pause)return;W.left=Math.max(0,(W.end-Date.now())/1000);const c=$('clock');if(c)c.textContent=Math.ceil(W.left);if(!W.left)next()},200);
window.back=()=>{if(drawer||sheet){drawer=sheet=false;render();return true}if(locked)return false;if(W){close_();return true}if(S.tab!=='Hoy'){S.tab='Hoy';render();return true}return false};
/* ---- eventos ---- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const{a,i,n,k}=b.dataset,u=U(),d=D();
if(rpgClick(a,n,k))return;if(a==='user'){S.u=+i;clearTemp();locked=!!U().pin;return render()}
if(a==='digit'){forget=false;pinErr='';if(n==='⌫')typed=typed.slice(0,-1);else if(typed.length<4)typed+=n;
if(typed.length===4){const wait=(u.until||0)-Date.now();if(wait>0){pinErr=`Espera ${Math.ceil(wait/1000)} s`}else if(hash(typed,u.salt)===u.pin){locked=false;u.fails=0}else{u.fails=(u.fails||0)+1;if(u.fails>=5){u.until=Date.now()+30000;u.fails=0}pinErr='PIN incorrecto'}typed=''}return render()}
if(a==='forget'){if(!forget){forget=true;return render()}S.users[S.u]={name:u.name,goal:2000,days:{}};if(S.remindSupp===S.u){S.remindSupp=null;remindDaily()}if(S.remind===S.u){S.remind=null;remind()}locked=false;clearTemp();return render()}
if(locked&&a!=='check')return;
if(a==='check')return checkUpdate();if(a==='skip')return next();if(a==='close')return close_();if(a==='pause'){if(W.pause){W.end=Date.now()+W.left*1000;W.pause=0}else W.pause=1;return paint()}
const list=()=>(u['plan'+ +S.eq]||[{items:defaults(S.eq)}])[+i].items;
if(a==='start')return start(list());if(a==='one')return start([list()[+k]]);
if(a==='water'){d.water=Math.max(0,(d.water||0)+ +n);syncWater()}
if(a==='hue')u.hue=+n;
if(a==='setpin'){if(!/^\d{4}$/.test(pinNew))msg='El PIN debe tener 4 números.';else{u.salt=Math.random().toString(36).slice(2);u.pin=hash(pinNew,u.salt);pinNew='';msg='PIN guardado.'}scrollTo(0,0)}
if(a==='lock'){clearTemp();locked=true}
if(a==='remind'){S.remind=S.remind===S.u?null:S.u;remind();msg=S.remind===null?'Recordatorio apagado.':'Recordatorio activado. Si Android pide permiso de notificaciones, acéptalo.';scrollTo(0,0)}
if(a==='tab'){sheet=false;S.tab=n;msg='';scrollTo(0,0)}if(a==='eq')S.eq=i==='1';if(a==='del')d.food.splice(+i,1);
if(a==='add'){const kc=Math.round(+draft.k);if(!draft.n.trim()||!(kc>0))msg='Escribe el plato y las calorías.';else{d.food.push({n:draft.n.trim(),k:kc});draft={n:'',k:''};photo='';meal='';msg='Guardado.'}}
if(a==='eat'){const r=S.recipes[+i];d.food.push({n:r.name,k:Math.round(+r.kcal)||0});msg='Anotado.'}
if(a==='goal'){const g=goalCalc(u);if(g){u.goal=g.kcal;u.note=g.note||'Meta estimada con tus datos.'}else u.note='Completa edad (18 o más), estatura en cm y peso en kg.'}
if(a==='connect')return run(async()=>{await loadModels();await gemini('Devuelve {"ok":true}');msg='Gemini conectado.'});
const food=async(p,img)=>{const who=S.u;const r=await gemini(p+' Devuelve {"n":"nombre corto con porción","k":calorías totales}. Si no hay comida: {"n":"","k":0}.',img);if(who!==S.u)return;if(r.n&&r.k>0){draft={n:String(r.n),k:Math.round(r.k)};msg='Revisa la estimación y toca Guardar.'}else msg='No reconocí comida.'};
if(a==='scan')return run(()=>food('Estima las calorías del plato de la imagen.',photo));
if(a==='text'){if(!meal.trim())msg='Describe lo que comiste.';else return run(()=>food('Estima las calorías de esta comida: '+meal+'.'))}
if(a==='cook'){if(!S.pantry.trim())msg='Escribe qué hay en casa.';else return run(async()=>{const r=await gemini(`Ingredientes: ${S.pantry}. ${profile(u)} Propón 3 recetas caseras equilibradas. Sal, aceite y agua se asumen. Devuelve [{"name":"","kcal":0,"time":"20 min","missing":"","steps":[""]}].`);S.recipes=[].concat(r).slice(0,3)})}
if(a==='coach')return run(async()=>{d.tip=String((await gemini(`${profile(u)} Hoy comió: ${d.food.map(f=>f.n+' '+f.k+' kcal').join(', ')||'nada anotado'}. Ejercicios hechos: ${d.done.length}. Da un consejo breve y amable. Devuelve {"t":""}.`)).t)});
if(a==='week')return run(async()=>{const w=Object.keys(u.days).sort().slice(-7).map(x=>`${x}: ${kcal(u.days[x])} kcal, ${u.days[x].done.length} ejercicios, peso ${u.days[x].w||'-'}`).join('; ');u.review=String((await gemini(`${profile(u)} Últimos días: ${w}. Los días pueden estar incompletos. Resume el avance en máximo 5 líneas y sugiere un paso. Devuelve {"t":""}.`)).t)});
if(a==='plan'){const eq=S.eq;return run(async()=>{const ids=Object.keys(EX).filter(x=>!!EX[x][1]===eq||(eq&&!EX[x][1])).map(x=>x+'='+EX[x][0]+(EX[x][3]?' (por tiempo)':'')).join(', ');
const r=await gemini(`${profile(u)} Nivel ${u.level||'Principiante'}. Lesiones o molestias: ${u.limits||'ninguna'}. Crea un plan de ${u.freq||3} días usando SOLO estos ids: ${ids}. Evita lo que agrave molestias. Devuelve [{"name":"Día 1: ...","items":[{"id":"sq","sets":3,"reps":10,"secs":0,"rest":45}]}].`);
const num=(v,min,max,def)=>Math.min(max,Math.max(min,Math.round(+v)||def));
const plan=[].concat(r).map(p=>({name:String(p.name),items:[].concat(p.items||[]).filter(x=>EX[x.id]&&(eq||!EX[x.id][1])).map(x=>({id:x.id,sets:num(x.sets,1,5,3),reps:num(x.reps,1,30,EX[x.id][2]||10),secs:EX[x.id][3]?num(x.secs,10,90,EX[x.id][3]):0,rest:num(x.rest,20,120,45)}))})).filter(p=>p.items.length);
if(!plan.length)throw new Error('El plan vino vacío. Intenta otra vez.');u['plan'+ +eq]=plan})}
render()});
document.addEventListener('input',e=>{const{id,value:v}=e.target,u=U();
if(['age','sex','height','weight','act','obj','level','freq','limits'].includes(id))u[id]=v;else if(id==='name'){if(v.trim())u.name=v.trim()}else if(id==='goal'){if(+v>0)u.goal=Math.round(+v)}else if(id==='pinNew'){pinNew=v;return}else if(id==='hue'){u.hue=+v;theme()}else if(id==='mode'){u.mode=v;theme()}else if(id==='waterGoal'){if(+v>=500&&+v<=5000)u.waterGoal=+v}else if(['every','from','to'].includes(id)){if(v!==''&&+v>=0&&+v<=23)u[id]=+v;if(S.remind===S.u)remind()}else if(id==='hName'){hName=v;return}else if(id==='suppHour'){if(v!==''&&+v>=0&&+v<=23){u.suppHour=+v;if(S.remindSupp===S.u)remindDaily()}}else if(id==='wt')D().w=v;else if(id==='pantry')S.pantry=v;else if(id==='fn')draft.n=v;else if(id==='fk')draft.k=v;else if(id==='meal')meal=v;else if(id==='key'){S.key=v.trim();S.model='';S.models=[]}else if(id==='model')S.model=v;else return;save()});
document.addEventListener('change',e=>{const f=e.target.files?.[0];if(e.target.id!=='ph'||!f)return;const img=new Image();img.onload=()=>{const s=Math.min(1,896/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.8);URL.revokeObjectURL(img.src);render()};img.onerror=()=>{msg='No pude abrir esa foto.';render()};img.src=URL.createObjectURL(f)});
if(!S.v13){S.v13=1;S.model='';S.models=[]}
render();remind();remindDaily();
