/* Avatar 2D modular. Cada articulación es un grupo [data-joint] que gira sobre su propio eje:
   Avatar.pose(svg,{armLU:-90,armLL:-20,legRU:40,torso:10,y:12})
   Articulaciones: torso, head, armLU, armLL, armRU, armRL, legLU, legLL, legRU, legRL. "y" baja el cuerpo.
   L = izquierda del personaje (a la derecha de la pantalla). */
const Avatar=(()=>{
const SKIN=['#ffdcc2','#f1c7a5','#d9a58a','#b9805f','#8a5a41','#5e3d2e'];
const HAIR_C=['#1d1a22','#4a2f20','#8a5a2b','#d9a441','#b8412f','#9aa0ad','#6d4fe0','#1f9a9a'];
const CLOTH=['#6d4fe0','#1f8a8a','#c0392b','#d4891f','#2e8b57','#c2417c','#2b2f45','#e9e6f5'];
const BODY=[['mujer','Femenino'],['hombre','Masculino'],['neutro','Neutro']],BUILD=[['delgado','Delgado'],['medio','Medio'],['grande','Grande']];
const HAIR=[['rapado','Rapado'],['corto','Corto'],['largo','Largo'],['cola','Cola'],['mono','Moño'],['rizado','Rizado']];
const FACE=[['feliz','Feliz'],['enfocado','Enfocado'],['guino','Guiño'],['sorpresa','Sorpresa']];
const TOP=[['polera','Polera'],['musculosa','Musculosa'],['top','Top']],BOTTOM=[['short','Short'],['calza','Calza'],['buzo','Buzo']];
/* id, nombre, monedas, nivel mínimo */
const ITEMS=[['band','Banda',20,1],['weights','Pesas',40,1],['cape','Capa',60,2],['shield','Escudo',100,3],['aura','Aura de energía',120,4],['crown','Corona',150,3]];
const limb=(len,w,c,from=0)=>`<line x1="0" y1="${from}" x2="0" y2="${len}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const joint=(name,x,y,inner,rest=0)=>`<g transform="translate(${x} ${y})"><g data-joint="${name}" data-rest="${rest}" transform="rotate(${rest})">${inner}</g></g>`;
function parts(l){
  const k={delgado:.85,medio:1,grande:1.22}[l.build]||1,b={mujer:[22,13,22],hombre:[29,19,18],neutro:[25,16,20]}[l.body]||[25,16,20];
  const sw=b[0]*(k*.5+.5),ww=b[1]*k*(k>1?1.1:1),hw=b[2]*(k*.6+.4);return{k,sw,ww,hw,arm:12*k,thigh:17*k}}
function hairBack(l){const c=l.hairC;return{largo:`<path d="M-27 -30Q-32 14 -22 26Q0 34 22 26Q32 14 27 -30Z" fill="${c}"/>`,cola:`<path d="M16 -42Q46 -36 32 14Q26 -8 14 -22Z" fill="${c}"/>`}[l.hair]||''}
function hairFront(l){const c=l.hairC,cap=`<path d="M-24 -26Q-27 -55 0 -54Q27 -55 24 -26Q16 -42 -2 -41Q-16 -34 -24 -26Z" fill="${c}"/>`;
  if(l.hair==='rapado')return`<path d="M-23 -34Q-17 -52 0 -51Q17 -52 23 -34Q0 -46 -23 -34Z" fill="${c}" opacity=".65"/>`;
  if(l.hair==='mono')return cap+`<circle cx="0" cy="-57" r="11" fill="${c}"/>`;
  if(l.hair==='rizado')return[[-20,-36],[-14,-48],[-3,-53],[9,-52],[19,-44],[23,-32],[-23,-24]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9.5" fill="${c}"/>`).join('');
  return cap}
function face(l){const eye=x=>`<ellipse class="blink" cx="${x}" cy="-24" rx="3" ry="4" fill="#221a2e"/>`,arc=d=>`<path d="${d}" fill="none" stroke="#221a2e" stroke-width="2.6" stroke-linecap="round"/>`;
  return{feliz:eye(-8)+eye(8)+arc('M-8 -13Q0 -6 8 -13'),enfocado:eye(-8)+eye(8)+arc('M-13 -32L-4 -29M13 -32L4 -29M-6 -11L6 -11'),guino:eye(-8)+arc('M4 -24Q8 -28 12 -24M-8 -13Q0 -5 8 -13'),sorpresa:eye(-8)+eye(8)+'<circle cx="0" cy="-10" r="4" fill="#221a2e"/>'}[l.face]||''}
function svg(l,opt={}){
  const{k,sw,ww,hw,arm,thigh}=parts(l),has=x=>l.acc.includes(x),skin=l.skin,top=l.shirt,bot=l.pants;
  const leg=s=>{const sl=s==='L',x=(sl?1:-1)*hw*.55,len=l.bottom==='short'?28:50;
    return joint(`leg${s}U`,x,0,limb(50,thigh,skin)+limb(len,thigh+(l.bottom==='buzo'?3:1),bot)+joint(`leg${s}L`,0,50,
      limb(50,thigh*.8,skin)+(l.bottom==='calza'?limb(36,thigh*.8+1,bot):l.bottom==='buzo'?limb(46,thigh+1,bot):'')+
      `<path d="M-9 45h18q7 4 7 12h-32q0-8 7-12z" transform="translate(${sl?4:-4} 0)" fill="${l.shoes}" stroke="#00000055"/>`),sl?-3:3)};
  const armG=s=>{const sl=s==='L',hand=`<circle cx="0" cy="37" r="${arm*.6}" fill="${skin}"/>`;
    const weight=has('weights')?`<g transform="translate(0 38)"><rect x="-13" y="-3" width="26" height="6" fill="#8d93a8"/><rect x="-18" y="-9" width="8" height="18" rx="2" fill="#2b2f45"/><rect x="10" y="-9" width="8" height="18" rx="2" fill="#2b2f45"/></g>`:'';
    const shield=has('shield')&&sl?`<path d="M-2 12q14 6 24 0q2 26 -12 36q-14-10-12-36z" fill="#3d5fb8" stroke="#f2b63d" stroke-width="3"/><path d="M10 22v18M3 29h14" stroke="#f2b63d" stroke-width="3"/>`:'';
    return joint(`arm${s}U`,(sl?1:-1)*(sw-2),-58,limb(36,arm,skin)+(l.top==='polera'?limb(18,arm+3,top):'')+joint(`arm${s}L`,0,36,limb(34,arm*.85,skin)+weight+hand+shield),sl?-14:14)};
  const torsoD=`M${-sw} -62Q0 -74 ${sw} -62Q${sw-2} -34 ${ww} -16L${hw} 4L${-hw} 4L${-ww} -16Q${-sw+2} -34 ${-sw} -62Z`;
  const shirt=l.top==='top'?`<path d="M${-sw} -62Q0 -74 ${sw} -62Q${sw-2} -44 ${sw*.78} -34L${-sw*.78} -34Q${-sw+2} -44 ${-sw} -62Z" fill="${top}"/>`:
    l.top==='musculosa'?`<path d="M${-sw*.6} -66L${-sw*.3} -66Q0 -50 ${sw*.3} -66L${sw*.6} -66Q${sw*.7} -40 ${ww} -12L${-ww} -12Q${-sw*.7} -40 ${-sw*.6} -66Z" fill="${top}"/>`:
    `<path d="M${-sw} -62Q0 -74 ${sw} -62Q${sw-2} -34 ${ww} -12L${-ww} -12Q${-sw+2} -34 ${-sw} -62Z" fill="${top}"/>`;
  const headG=joint('head',0,-70,`<circle cx="-23" cy="-23" r="5" fill="${skin}"/><circle cx="23" cy="-23" r="5" fill="${skin}"/><ellipse cx="0" cy="-26" rx="23" ry="26" fill="${skin}"/><g data-part="expresion">${face(l)}</g><g data-part="cabello">${hairFront(l)}</g>`+
    (has('band')?'<path d="M-24 -38Q0 -47 24 -38" fill="none" stroke="#e2483d" stroke-width="7" stroke-linecap="round"/>':'')+(has('crown')?'<path d="M-17 -48L-19 -68L-8 -58L0 -72L8 -58L19 -68L17 -48Z" fill="#f2b63d" stroke="#a9741a" stroke-width="2"/>':''));
  /* capas traseras que siguen al torso y la cabeza */
  const behind=joint('torso',0,0,`<g class="breathe">${has('cape')?`<path d="M${-sw} -64L${sw} -64Q${sw+14} 20 ${sw+22} 78Q0 66 ${-sw-22} 78Q${-sw-14} 20 ${-sw} -64Z" fill="#9b1f2e"/>`:''}${joint('head',0,-70,hairBack(l))}</g>`);
  const aura=has('aura')?'<g class="aura"><ellipse cx="100" cy="160" rx="88" ry="132" fill="#ffd35a" opacity=".13"/><ellipse cx="100" cy="166" rx="66" ry="116" fill="#ffb02e" opacity=".17"/></g>':'';
  return`<svg class="avatar" viewBox="${opt.portrait?'62 32 76 76':'0 0 200 300'}" role="img" aria-label="${opt.label||'Personaje'}">${opt.portrait?'':aura+'<ellipse cx="100" cy="283" rx="56" ry="8" fill="#000" opacity=".28"/>'}
  <g data-joint="root" transform="translate(100 170)">${behind}${leg('R')}${leg('L')}${joint('torso',0,0,`<g class="breathe"><rect x="-7" y="-78" width="14" height="16" fill="${skin}"/><path d="${torsoD}" fill="${skin}"/>${shirt}<path d="M${-ww-1} -12L${ww+1} -12L${hw+2} 8Q0 16 ${-hw-2} 8Z" fill="${bot}"/>${armG('R')}${armG('L')}${headG}</g>`)}</g></svg>`}
function pose(el,angles={}){el.querySelectorAll('[data-joint]').forEach(g=>{const n=g.dataset.joint;
  if(n==='root')g.setAttribute('transform',`translate(100 ${170+(angles.y||0)})`);else g.setAttribute('transform',`rotate(${angles[n]??g.dataset.rest})`)})}
return{svg,pose,SKIN,HAIR_C,CLOTH,BODY,BUILD,HAIR,FACE,TOP,BOTTOM,ITEMS}})();
