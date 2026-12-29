/* Juego 100% gratis: XP y monedas solo se ganan cumpliendo hábitos. */
let drawer=false,sheet=false,toast='',hName='',hIcon='💊';
const dkey=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const ago=n=>{const x=new Date();x.setDate(x.getDate()-n);return dkey(x)};
const weekKeys=()=>{const wd=(new Date().getDay()+6)%7;return[0,1,2,3,4,5,6].map(i=>ago(wd-i))};
const SCENES=[['noche','Noche violeta',0],['fogata','Fogata',40],['aurora','Aurora',80]];
/* apariencia guardada por perfil; convierte lo comprado en la versión anterior */
function look(u=U()){const i=Math.max(0,S.users.indexOf(u)),l=Object.assign({body:['mujer','hombre','neutro'][i%3],build:'medio',skin:Avatar.SKIN[2],hair:'corto',hairC:Avatar.HAIR_C[1],face:'feliz',top:'polera',shirt:Avatar.CLOTH[i%6],bottom:'calza',pants:'#2b2f45',shoes:'#e9e6f5',acc:[],scene:'noche'},u.look);
 if(!Array.isArray(l.acc))l.acc=l.acc&&l.acc!=='none'?[l.acc]:[];return l}
const look3d=u=>{const l=look(u);return{skin:l.skin,shirt:l.shirt,pants:l.pants,shoes:l.shoes,acc:['crown','cape','band'].find(x=>l.acc.includes(x))||'none'}};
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
const stage=(u,cls='')=>`<div class="stage ${look(u).scene} ${cls}">${Avatar.svg(look(u),{label:'Personaje de '+esc(u.name)})}</div>`;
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
 const pick=(k,t,list)=>`<label>${t}</label><div class="opts">${list.map(([id,name])=>`<button data-a="paintc" data-k="${k}" data-n="${id}" class="${l[k]===id?'on':''}">${name}</button>`).join('')}</div>`;
 const item=(k,id,name,price,min)=>{const used=k==='acc'?l.acc.includes(id):l.scene===id,mine=!price||own.includes(id),lock=!mine&&lv<min;
  return`<button data-a="item" data-k="${k}" data-n="${id}" class="${used?'on':''}">${name}<br><small>${used?(k==='acc'?'En uso · quitar':'En uso'):mine?'Usar':lock?'🔒 Nivel '+min:price+' 🪙'}</small></button>`};
 return`<div class="card hero preview"><div class="row"><span class="badge fix">Nv. ${lv}</span><b class="hname">${esc(u.name)}</b><span class="chip fix">🪙 ${u.coins||0}</span></div>${stage(u,'big')}</div>
 <h2>Cuerpo</h2><div class="card">${pick('body','Tipo',Avatar.BODY)}${pick('build','Contextura',Avatar.BUILD)}${colors('skin','Tono de piel',Avatar.SKIN)}${pick('face','Expresión',Avatar.FACE)}</div>
 <h2>Cabello</h2><div class="card">${pick('hair','Estilo',Avatar.HAIR)}${colors('hairC','Color',Avatar.HAIR_C)}</div>
 <h2>Ropa deportiva</h2><div class="card">${pick('top','Parte de arriba',Avatar.TOP)}${colors('shirt','Color',Avatar.CLOTH)}${pick('bottom','Parte de abajo',Avatar.BOTTOM)}${colors('pants','Color',Avatar.CLOTH)}${colors('shoes','Zapatillas',Avatar.CLOTH)}</div>
 <h2>Tienda de accesorios</h2><p class="mut">Todo se consigue con monedas y niveles que ganas con tus hábitos. Nada se paga con dinero.</p><div class="grid">${Avatar.ITEMS.map(x=>item('acc',...x)).join('')}</div>
 <h2>Escenarios</h2><div class="grid">${SCENES.map(x=>item('scene',...x,1)).join('')}</div>`}
function drawerHtml(){return`<div class="who"><b>Casa en Forma</b><button data-a="closemenu" aria-label="Cerrar">✕</button></div><div class="tag">FAMILIA</div>${S.users.map((u,i)=>{const mine=i===S.u&&!locked;
 return`<button class="prof ${i===S.u?'on':''}" data-a="user" data-i="${i}"><span class="ph0">${Avatar.svg(look(u),{portrait:true,label:''})}</span><span><b>${esc(u.name)}</b><small>${mine||!u.pin?'Nv. '+level(u.xp).l:'🔒 Privado'}</small></span></button>`}).join('')}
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
 else if(a==='item'){const item=(k==='acc'?Avatar.ITEMS:SCENES).find(x=>x[0]===n),[id,,price,min=1]=item,l=look(u);u.own=u.own||[];
  if(price&&!u.own.includes(id)){const why=level(u.xp).l<min?`Se desbloquea en el nivel ${min}`:(u.coins||0)<price?`Te faltan ${price-(u.coins||0)} 🪙`:'';if(why){say(why);render();return true}u.coins-=price;u.own.push(id)}
  if(k==='acc')l.acc=l.acc.includes(id)?l.acc.filter(x=>x!==id):[...l.acc,id];else l.scene=id;u.look=l}
 else if(a==='daily'){S.remindSupp=S.remindSupp===S.u?null:S.u;remindDaily();msg=S.remindSupp===null?'Recordatorio diario apagado.':'Recordatorio diario activado.';scrollTo(0,0)}
 else return false;
 render();return true}
function say(t){toast=t;clearTimeout(give.t);give.t=setTimeout(()=>{toast='';$('toast').hidden=true},3000)}
function syncDaily(){if(!window.App||S.remindSupp==null)return;const d=S.users[S.remindSupp].days[today()];App.dailyDone(d?.supp?today():'')}
function remindDaily(){if(!window.App)return;if(S.remindSupp==null)return App.dailyOff();const u=S.users[S.remindSupp];App.daily(u.name,+(u.suppHour??9));syncDaily()}
const dailyCard=u=>`<h2>Suplementos</h2><div class="card">${inp('suppHour','Hora del aviso diario (0 a 23)',u.suppHour??9)}<button class="wide ${S.remindSupp===S.u?'on':''}" data-a="daily">${S.remindSupp===S.u?'🔔 Aviso diario activado (tocar para apagar)':'🔕 Activar aviso diario'}</button><p class="mut">Solo te recuerda marcarlos. Qué tomar y cuánto lo define un profesional de salud.</p></div>`;
