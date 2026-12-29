/* Maniquí 3D: three.js (MIT). Personaje X Bot de Mixamo, incluido en los ejemplos de three.js. */
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import glb from '../model/Xbot.glb';
const V=(x,y,z=0)=>new T.Vector3(x,y,z).normalize();
let R,scene,cam,root,body,bells=[],band,floor,mixer,head,cape,crown,act,dressed='',ready=false;const B={},rest=[],cache={},meshes=[],faces={};
const PART=n=>/Head|Neck|Eye|Hand|ForeArm/.test(n)?'skin':/Foot|Toe/.test(n)?'shoes':/Hips|UpLeg|Leg/.test(n)?'pants':'shirt';
/* pinta la ropa según el hueso que más pesa en cada vértice */
function dress(look){const key=JSON.stringify(look);if(key===dressed)return;dressed=key;const col={};for(const k of['skin','shirt','pants','shoes'])col[k]=new T.Color(look[k]);
  for(const o of meshes){const g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;let c=g.attributes.color;if(!c){c=new T.BufferAttribute(new Float32Array(si.count*3),3);g.setAttribute('color',c)}
    for(let v=0;v<si.count;v++){let best=0;for(let j=1;j<4;j++)if(sw.getComponent(v,j)>sw.getComponent(v,best))best=j;const x=col[PART(o.skeleton.bones[si.getComponent(v,best)].name)],m=o.name.includes('Joints')?.6:1;c.setXYZ(v,x.r*m,x.g*m,x.b*m)}c.needsUpdate=true}}
function wear(acc){head.visible=acc==='band';crown.visible=acc==='crown';cape.visible=acc==='cape';if(!acc||acc==='none')return;
  const h=wp('Head'),up=wp('HeadTop_End').sub(h).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),up);
  head.position.copy(h).addScaledVector(up,.13);head.quaternion.copy(q);crown.position.copy(h).addScaledVector(up,.21);crown.quaternion.copy(q);
  const n=wp('Neck'),spine=n.clone().sub(wp('Hips')).normalize(),side=wp('LeftArm').sub(wp('RightArm')).normalize(),front=new T.Vector3().crossVectors(side,spine).normalize();
  cape.position.copy(n).addScaledVector(front,-.13);cape.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side,spine,front))}
const reset=()=>{for(const[o,q,p]of rest){o.quaternion.copy(q);o.position.copy(p)}};
export function init(){
  R=new T.WebGLRenderer({antialias:true,alpha:true});R.setSize(480,480,false);
  scene=new T.Scene();cam=new T.PerspectiveCamera(30,1,.1,50);
  scene.add(new T.HemisphereLight(0xffffff,0x556077,2.2));const l=new T.DirectionalLight(0xffffff,1.6);l.position.set(2,4,3);scene.add(l);
  return new Promise((ok,no)=>new GLTFLoader().parse(glb.slice().buffer,'',g=>{
    body=g.scene;root=new T.Group();root.add(body);scene.add(root);
    body.traverse(o=>{if(o.isBone){B[o.name.replace(/^mixamorig:?/,'')]=o;rest.push([o,o.quaternion.clone(),o.position.clone()])}if(o.isMesh){o.frustumCulled=false;o.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.65});meshes.push(o)}});
    const m=new T.MeshStandardMaterial({color:0x2b2f45});
    for(let i=0;i<2;i++){const d=new T.Group(),bar=new T.Mesh(new T.CylinderGeometry(.018,.018,.2),m);d.add(bar);for(const y of[-.11,.11]){const w=new T.Mesh(new T.CylinderGeometry(.065,.065,.05),m);w.position.y=y;d.add(w)}scene.add(d);bells.push(d)}
    band=new T.Mesh(new T.CylinderGeometry(.012,.012,1),new T.MeshStandardMaterial({color:0xe2574c}));scene.add(band);
    floor=new T.Mesh(new T.CircleGeometry(1.15,48),new T.MeshBasicMaterial({color:0x8890b5,transparent:true,opacity:.18}));floor.rotation.x=-Math.PI/2;scene.add(floor);
    const gold=new T.MeshStandardMaterial({color:0xf2b63d,metalness:.6,roughness:.35});
    head=new T.Mesh(new T.TorusGeometry(.116,.017,10,32),new T.MeshStandardMaterial({color:0xe2483d}));head.geometry.rotateX(Math.PI/2);scene.add(head);
    crown=new T.Group();const ring=new T.Mesh(new T.CylinderGeometry(.085,.085,.05,24,1,true),gold);gold.side=T.DoubleSide;crown.add(ring);for(let i=0;i<6;i++){const c=new T.Mesh(new T.ConeGeometry(.022,.07,8),gold),a=i*Math.PI/3;c.position.set(Math.cos(a)*.083,.055,Math.sin(a)*.083);crown.add(c)}scene.add(crown);
    const cg=new T.PlaneGeometry(.46,.85,1,8);cg.translate(0,-.42,0);const pos=cg.attributes.position;for(let i=0;i<pos.count;i++){const y=-pos.getY(i);pos.setZ(i,-.16*y*y);pos.setX(i,pos.getX(i)*(.75+y*.45))}cg.computeVertexNormals();
    cape=new T.Mesh(cg,new T.MeshStandardMaterial({color:0x9b1f2e,side:T.DoubleSide,roughness:.8}));scene.add(cape);
    mixer=new T.AnimationMixer(body);const idle=g.animations.find(a=>a.name==='idle');if(idle)act=mixer.clipAction(idle);
    head.visible=crown.visible=cape.visible=false;ready=true;ok()},no));
}
const wp=n=>B[n].getWorldPosition(new T.Vector3());
function aim(n,child,dir){const b=B[n],c=B[child];if(!b||!c)return;root.updateMatrixWorld(true);
  const cur=wp(child).sub(wp(n)).normalize(),q=new T.Quaternion().setFromUnitVectors(cur,dir);
  const world=q.multiply(b.getWorldQuaternion(new T.Quaternion()));b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world));b.updateMatrixWorld(true)}
const ARMS={press:[[V(0,-.35,1),V(0,1,0)],[V(0,1,.3),V(0,1,-.12)]],band:[[V(1,0,.12),V(1,0,0)],[V(.1,0,1),V(0,0,1)]]};
function pose(id,e,t){
  reset();
  const mix=(k)=>e[5].map((a,i)=>[a[0]+(e[6][i][0]-a[0])*k,a[1]+(e[6][i][1]-a[1])*k]);
  const p=mix(t),alt=id==='march'?mix(1-t):p;
  const d=(q,a,b,z=0)=>V(q[b][0]-q[a][0],-(q[b][1]-q[a][1]),0).setZ(z).normalize();
  const up=d(p,4,1),s=(id==='push'||id==='plank')?-1:1,fwd=new T.Vector3(up.y*s,-up.x*s,0);
  root.position.set(0,0,0);root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(up,fwd),up,fwd));
  for(const[side,k,a,b,z]of[['Right',5,p,6,.07],['Left',7,p,8,-.07]]){
    aim(side+'UpLeg',side+'Leg',d(a,4,k,z));aim(side+'Leg',side+'Foot',d(a,k,b));
    if(id!=='push'&&id!=='plank')aim(side+'Foot',side+'ToeBase',V(1,-.42,0));
    const sg=side==='Right'?1:-1,q=side==='Left'?alt:p;let u=d(q,1,2,.14*sg),f=d(q,2,3,.04*sg);
    if(ARMS[id]){const[a0,a1]=ARMS[id],m=(i)=>a0[i].clone().lerp(a1[i],t).normalize();u=m(0);f=m(1);u.z*=sg;f.z*=sg}
    aim(side+'Arm',side+'ForeArm',u);aim(side+'ForeArm',side+'Hand',f)}
  root.updateMatrixWorld(true);const box=new T.Box3();for(const[o]of rest)box.expandByPoint(o.getWorldPosition(new T.Vector3()));
  root.position.y=-box.min.y+.05;root.updateMatrixWorld(true);return box.translate(new T.Vector3(0,root.position.y,0))}
function frame(id,e){if(cache[id])return cache[id];const a=pose(id,e,0).clone().union(pose(id,e,1));a.min.y=0;const s=a.getSize(new T.Vector3());
  return cache[id]={c:a.getCenter(new T.Vector3()),r:Math.max(s.x,s.y+.2,s.z)/2+.16}}
export function draw(canvas,id,e,t,time,look){
  if(!ready)return;dress(look);const f=frame(id,e);pose(id,e,t);
  const equip=e[1]&&id!=='band',hands=['RightHand','LeftHand'].map(n=>wp(n));
  bells.forEach((b,i)=>{b.visible=!!equip&&!(id==='goblet'&&i);b.position.copy(hands[i]);b.rotation.set(Math.PI/2,0,0);if(id==='goblet'){b.position.lerp(hands[1],.5);b.rotation.set(0,0,0)}});
  band.visible=id==='band';if(band.visible){const v=hands[1].clone().sub(hands[0]);band.position.copy(hands[0]).addScaledVector(v,.5);band.scale.y=v.length();band.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())}
  const yaw=(id==='band'||id==='press'?1.05:.45)+Math.sin(time/3000)*.3,dist=f.r/Math.tan(15*Math.PI/180)*1.05;
  cam.position.set(f.c.x+Math.sin(yaw)*dist,f.c.y+dist*.2,f.c.z+Math.cos(yaw)*dist);cam.lookAt(f.c);
  wear(look.acc);floor.visible=true;floor.position.set(f.c.x,0,f.c.z);floor.scale.setScalar(f.r*.9);R.render(scene,cam);const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(R.domElement,0,0,canvas.width,canvas.height)}

function stand(look,time){dress(look);reset();root.position.set(0,0,0);root.quaternion.identity();if(act){act.stop();act.play();mixer.setTime(time/1000)}root.updateMatrixWorld(true);wear(look.acc);bells.forEach(b=>b.visible=false);band.visible=false}
function shot(canvas){R.render(scene,cam);const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(R.domElement,0,0,canvas.width,canvas.height)}
export function idle(canvas,look,time){if(!ready)return;stand(look,time);floor.visible=true;floor.position.set(0,0,0);floor.scale.setScalar(.5);
  cam.position.set(Math.sin(.35)*4,1.25,Math.cos(.35)*4);cam.lookAt(0,.95,0);shot(canvas)}
export function face(look){if(!ready)return'';const k=JSON.stringify(look);if(faces[k])return faces[k];stand(look,0);floor.visible=false;cam.position.set(.35,1.65,1.45);cam.lookAt(0,1.57,0);const c=document.createElement('canvas');c.width=c.height=128;shot(c);return faces[k]=c.toDataURL()}
