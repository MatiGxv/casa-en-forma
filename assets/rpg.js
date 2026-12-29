/* Juego 100% gratis: XP y monedas solo se ganan cumpliendo hábitos. */
let drawer=false,sheet=false,toast='',hName='',hIcon='💊';
const dkey=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const ago=n=>{const x=new Date();x.setDate(x.getDate()-n);return dkey(x)};
const weekKeys=()=>{const wd=(new Date().getDay()+6)%7;return[0,1,2,3,4,5,6].map(i=>ago(wd-i))};
const SKIN=['#f1c7a5','#d9a58a','#b9805f','#8a5a41','#5e3d2e'],CLOTH=['#6d4fe0','#1f8a8a','#c0392b','#d4891f','#2e8b57','#c2417c','#2b2f45','#e9e6f5'];
const ACC=[['none','Sin accesorio',0],['band','Cintillo',20],['cape','Capa',60],['crown','Corona',150]];
const SCENES=[['noche','Noche violeta',0],['fogata','Fogata',40],['aurora','Aurora',80]];
const look=(u=U())=>Object.assign({skin:SKIN[1],shirt:CLOTH[S.users.indexOf(u)%6]||CLOTH[0],pants:'#2b2f45',shoes:'#e9e6f5',acc:'none',scene:'noche'},u.look);
function level(xp=0){let l=1,need=100;while(xp>=need){xp-=need;l++;need+=50}return{l,have:xp,need}}
const routines=u=>[0,1].flatMap(e=>u['plan'+e]||[{items:defaults(!!e)}]);
const routineDone=(u,d)=>routines(u).some(p=>p.items.every(i=>d.done.includes(i.id)));
function habits(u){return[
 {k:'water',icon:'💧',title:'Vaso de agua',xp:5,c:2,done:d=>(d.water||0)>=200,a:'data-a="water" data-n="200"'},
 {k:'goal',icon:'🍶',title:'Botella',xp:20,c:10,done:d=>(d.water||0)>=waterGoal(u),a:'data-a="water" data-n="500"'},
 {k:'food',icon:'📷',title:'Registrar comida',xp:10,c:5,done:d=>d.food.length>0,a:'data-a="camera"'},
 {k:'gym',icon:'💪',title:'Rutina del día',xp:40,c:20,done:d=>routineDone(u,d),a:'data-a="go" data-n="Ejercicio"'},
 {k:'tip',icon:'🔮',title:'Consejo IA',xp:5,c:2,done:d=>!!d.tip,a:'data-a="coach"'},
 {k:'supp',icon:'💊',title:'Suplementos',xp:10,c:5,done:d=>!!d.supp,a:'data-a="supp"'},
 ...(u.habits||[]).map(h=>({k:h.id,icon:h.icon,title:h.name,xp:10,c:5,done:d=>!!d.h?.[h.id],a:`data-a="habit" data-n="${esc(h.id)}"`}))]}
const was=(h,d)=>!!d&&(!!d.paid?.[h.k]||h.done(d));
function streak(u,h){let n=0,i=was(h,u.days[today()])?0:1;while(was(h,u.days[ago(i)])){n++;i++}return n}
function give(u,d,xp,c){const before=level(u.xp).l;u.xp=(u.xp||0)+xp;u.coins=(u.coins||0)+c;d.xp=(d.xp||0)+xp;toast=level(u.xp).l>before?`🎉 ¡Subiste al nivel ${level(u.xp).l}!`:`+${xp} XP · +${c} 🪙`;clearTimeout(give.t);give.t=setTimeout(()=>{toast='';$('toast').hidden=true},3000)}
function award(){const u=U(),d=D(u);d.paid=d.paid||{};for(const h of habits(u))if(!d.paid[h.k]&&h.done(d)){d.paid[h.k]=1;give(u,d,h.xp,h.c)}}
const MISSIONS=[['gym','Completa tu rutina de hoy','Ir a entrenar','data-a="go" data-n="Ejercicio"'],['food','Registra tus comidas de hoy','Registrar comida','data-a="camera"'],['goal','Llega a tu meta de agua','Tomar un vaso','data-a="water" data-n="200"']];
function mission(u,d){const m=MISSIONS.find(x=>!d.claim?.[x[0]]);if(!m)return`<div class="card mission"><div class="tag">◎ MISIÓN</div><h3>¡Misiones de hoy completas!</h3><p class="mut">Mañana habrá nuevas. Descansar también cuenta.</p></div>`;
 const ok=habits(u).find(h=>h.k===m[0]).done(d);return`<div class="card mission"><div class="tag">◎ MISIÓN DEL DÍA</div><h3>${m[1]}</h3><button class="gold wide" ${ok?`data-a="claim" data-n="${m[0]}"`:m[3]}>${ok?'🎁 Reclamar':m[2]} · +30 XP · 15 🪙</button></div>`}
const stage=(u,cls='')=>`<div class="stage ${look(u).scene} ${cls}"><canvas width="480" height="480" data-hero role="img" aria-label="Personaje de ${esc(u.name)}"></canvas></div>`;
function hoy(u,d){const lv=level(u.xp),t=kcal(d),week=weekKeys().reduce((a,k)=>a+(u.days[k]?.xp||0),0),keys=weekKeys(),ml=d.water||0;
 return`<div class="card hero"><div class="row"><span class="badge fix">Nv. ${lv.l}</span><b class="hname">${esc(u.name)}</b><span class="chip fix">🪙 ${u.coins||0}</span></div>${stage(u)}
 <div class="meter gm"><i style="width:${lv.have/lv.need*100}%"></i></div><div class="split"><span>${lv.have} / ${lv.need} XP</span><span>Hoy +${d.xp||0} · Semana +${week}</span></div>
 <div class="split kc"><span>🔥 Calorías</span><b>${t} / ${u.goal} kcal</b></div><div class="meter"><i style="width:${Math.min(100,t/u.goal*100)}%"></i></div></div>
 ${mission(u,d)}${d.tip?`<div class="card"><div class="tag">🔮 CONSEJO DE HOY</div><p class="pre">${esc(d.tip)}</p></div>`:''}
 <h2>Hábitos y acciones</h2><div class="tiles">${habits(u).map(h=>{const ok=h.done(d),sub=h.k==='water'?`+200 ml · ${ml}`:h.k==='goal'?`${ml}/${waterGoal(u)} ml`:h.k==='tip'&&busy?'Pensando…':`+${h.xp} XP · ${h.c}🪙`;
 return`<button class="tile ${ok?'ok':''}" ${h.a}><span class="fire">🔥 ${streak(u,h)}</span>${ok?'<span class="check">✓</span>':''}<span class="ico">${h.icon}</span><span class="tt">${esc(h.title)}</span><span class="rw">${sub}</span><span class="dots7">${keys.map(k=>`<i class="${was(h,u.days[k])?'f':''}${k===today()?' t':''}"></i>`).join('')}</span></button>`}).join('')}</div>
 ${ml?'<button class="link" data-a="water" data-n="-200">Corregir agua: − 200 ml</button>':''}<div style="height:70px"></div><button class="fab" data-a="sheet" aria-label="Agregar hábito">+</button>`}
function sheetHtml(u){return`<div class="shade" data-a="sheetoff"></div><div class="sheet card"><h2>Mis hábitos</h2><label>Nombre<input id="hName" maxlength="24" value="${esc(hName)}" placeholder="Ej: Caminar 20 minutos"></label><div class="sw">${['💊','🚶','📖','🧘','😴','🥗','🦷','☀️'].map(i=>`<button data-a="icon" data-n="${i}" class="${i===hIcon?'sel':''}">${i}</button>`).join('')}</div><button class="pri wide" data-a="addhabit">Agregar hábito</button>
 ${(u.habits||[]).map(h=>`<div class="row" style="margin-top:8px"><span>${h.icon} ${esc(h.name)}</span><button class="fix" data-a="delhabit" data-n="${esc(h.id)}">Quitar</button></div>`).join('')}<button class="wide" data-a="sheetoff">Cerrar</button></div>`}
function editor(u){const l=look(u),lv=level(u.xp).l,own=u.own||[];
 const colors=(k,t,list)=>`<label>${t}</label><div class="sw">${list.map(c=>`<button data-a="paintc" data-k="${k}" data-n="${c}" style="background:${c}" class="${l[k]===c?'sel':''}" aria-label="${t} ${c}"></button>`).join('')}</div>`;
 const shop=(k,list)=>`<div class="grid">${list.map(([id,name,price])=>`<button data-a="item" data-k="${k}" data-n="${id}" class="${l[k]===id?'on':''}">${name}<br><small>${!price||own.includes(id)?(l[k]===id?'En uso':'Usar'):price+' 🪙'}</small></button>`).join('')}</div>`;
 return`<div class="card hero"><div class="row"><span class="badge fix">Nv. ${lv}</span><b class="hname">${esc(u.name)}</b><span class="chip fix">🪙 ${u.coins||0}</span></div>${stage(u,'big')}</div>
 <div class="card">${colors('skin','Piel',SKIN)}${colors('shirt','Polera',CLOTH)}${colors('pants','Pantalón',CLOTH)}${colors('shoes','Zapatillas',CLOTH)}</div>
 <h2>Accesorios</h2>${shop('acc',ACC)}<h2>Escenarios</h2>${shop('scene',SCENES)}<p class="mut">Las monedas se ganan cumpliendo hábitos. No hay nada de pago.</p>`}
function drawerHtml(){return`<div class="who"><b>Casa en Forma</b><button data-a="closemenu" aria-label="Cerrar">✕</button></div><div class="tag">FAMILIA</div>${S.users.map((u,i)=>{const mine=i===S.u&&!locked,face=figOk?Fig.face(look(u)):'';
 return`<button class="prof ${i===S.u?'on':''}" data-a="user" data-i="${i}">${face?`<img src="${face}" alt="">`:'<span class="ph0">🙂</span>'}<span><b>${esc(u.name)}</b><small>${mine||!u.pin?'Nv. '+level(u.xp).l:'🔒 Privado'}</small></span></button>`}).join('')}
 ${locked?'':`${S.users.length<8?'<button class="wide" data-a="newuser">＋ Agregar perfil</button>':''}<button class="wide" data-a="go" data-n="Ajustes">✏️ Editar mi perfil</button><hr><button class="wide" data-a="go" data-n="Personaje">🧝 Editor de Personaje</button><button class="wide" data-a="go" data-n="Ajustes">⚙️ Ajustes</button>`}`}
/* acciones propias del juego; devuelve true si ya quedó resuelta */
function rpgClick(a,n,k){
 if(a==='menu'){drawer=true;render();return true}if(a==='closemenu'){drawer=false;render();return true}
 if(a==='user'){drawer=false;return false}
 if(locked)return false;const u=U(),d=D();
 if(a==='go'){S.tab=n;msg='';drawer=false;scrollTo(0,0)}
 else if(a==='camera'){S.tab='Comida';msg='';render();scrollTo(0,0);$('ph').click();return true}
 else if(a==='newuser'){S.users.push({name:'Persona '+(S.users.length+1),goal:2000,days:{}});S.u=S.users.length-1;clearTemp();drawer=false;S.tab='Ajustes';msg='Perfil creado. Ponle nombre y completa sus datos.'}
 else if(a==='sheet')sheet=true;else if(a==='sheetoff')sheet=false;else if(a==='icon')hIcon=n;
 else if(a==='addhabit'){u.habits=u.habits||[];if(!hName.trim())return true;if(u.habits.length>=6){toast='Máximo 6 hábitos propios.'}else{u.habits.push({id:'h'+Date.now(),name:hName.trim(),icon:hIcon});hName='';sheet=false}}
 else if(a==='delhabit')u.habits=u.habits.filter(h=>h.id!==n);
 else if(a==='habit'){d.h=d.h||{};d.h[n]=!d.h[n]}
 else if(a==='supp'){d.supp=!d.supp;syncDaily()}
 else if(a==='claim'){d.claim=d.claim||{};if(!d.claim[n]&&habits(u).find(h=>h.k===n).done(d)){d.claim[n]=1;give(u,d,30,15)}}
 else if(a==='paintc')u.look={...look(u),[k]:n};
 else if(a==='item'){const[id,,price]=(k==='acc'?ACC:SCENES).find(x=>x[0]===n);u.own=u.own||[];if(price&&!u.own.includes(id)){if((u.coins||0)<price){toast=`Te faltan ${price-(u.coins||0)} 🪙`;clearTimeout(give.t);give.t=setTimeout(()=>{toast='';$('toast').hidden=true},3000);render();return true}u.coins-=price;u.own.push(id)}u.look={...look(u),[k]:id}}
 else if(a==='daily'){S.remindSupp=S.remindSupp===S.u?null:S.u;remindDaily();msg=S.remindSupp===null?'Recordatorio diario apagado.':'Recordatorio diario activado.';scrollTo(0,0)}
 else return false;
 render();return true}
function syncDaily(){if(!window.App||S.remindSupp==null)return;const d=S.users[S.remindSupp].days[today()];App.dailyDone(d?.supp?today():'')}
function remindDaily(){if(!window.App)return;if(S.remindSupp==null)return App.dailyOff();const u=S.users[S.remindSupp];App.daily(u.name,+(u.suppHour??9));syncDaily()}
const dailyCard=u=>`<h2>Suplementos</h2><div class="card">${inp('suppHour','Hora del aviso diario (0 a 23)',u.suppHour??9)}<button class="wide ${S.remindSupp===S.u?'on':''}" data-a="daily">${S.remindSupp===S.u?'🔔 Aviso diario activado (tocar para apagar)':'🔕 Activar aviso diario'}</button><p class="mut">Solo te recuerda marcarlos. Qué tomar y cuánto lo define un profesional de salud.</p></div>`;
