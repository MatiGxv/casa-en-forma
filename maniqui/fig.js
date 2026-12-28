/* Maniquí 3D: three.js (MIT). Personaje X Bot de Mixamo, incluido en los ejemplos de three.js. */
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import glb from '../model/Xbot.glb';
const V=(x,y,z=0)=>new T.Vector3(x,y,z).normalize();
let R,scene,cam,root,body,bells=[],band,floor,ready=false;const B={},rest=[],cache={};
export function init(){
  R=new T.WebGLRenderer({antialias:true,alpha:true});R.setSize(480,480,false);
  scene=new T.Scene();cam=new T.PerspectiveCamera(30,1,.1,50);
  scene.add(new T.HemisphereLight(0xffffff,0x556077,2.2));const l=new T.DirectionalLight(0xffffff,1.6);l.position.set(2,4,3);scene.add(l);
  return new Promise((ok,no)=>new GLTFLoader().parse(glb.slice().buffer,'',g=>{
    body=g.scene;root=new T.Group();root.add(body);scene.add(root);
    body.traverse(o=>{if(o.isBone){B[o.name.replace(/^mixamorig:?/,'')]=o;rest.push([o,o.quaternion.clone()])}if(o.isMesh){o.frustumCulled=false;o.material=new T.MeshStandardMaterial({color:o.name.includes('Joints')?0x333a5c:0xd9a58a,roughness:.65})}});
    const m=new T.MeshStandardMaterial({color:0x2b2f45});
    for(let i=0;i<2;i++){const d=new T.Group(),bar=new T.Mesh(new T.CylinderGeometry(.018,.018,.2),m);d.add(bar);for(const y of[-.11,.11]){const w=new T.Mesh(new T.CylinderGeometry(.065,.065,.05),m);w.position.y=y;d.add(w)}scene.add(d);bells.push(d)}
    band=new T.Mesh(new T.CylinderGeometry(.012,.012,1),new T.MeshStandardMaterial({color:0xe2574c}));scene.add(band);
    floor=new T.Mesh(new T.CircleGeometry(1.15,48),new T.MeshBasicMaterial({color:0x8890b5,transparent:true,opacity:.18}));floor.rotation.x=-Math.PI/2;scene.add(floor);
    ready=true;ok()},no));
}
const wp=n=>B[n].getWorldPosition(new T.Vector3());
function aim(n,child,dir){const b=B[n],c=B[child];if(!b||!c)return;root.updateMatrixWorld(true);
  const cur=wp(child).sub(wp(n)).normalize(),q=new T.Quaternion().setFromUnitVectors(cur,dir);
  const world=q.multiply(b.getWorldQuaternion(new T.Quaternion()));b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world));b.updateMatrixWorld(true)}
const ARMS={press:[[V(0,-.35,1),V(0,1,0)],[V(0,1,.3),V(0,1,-.12)]],band:[[V(1,0,.12),V(1,0,0)],[V(.1,0,1),V(0,0,1)]]};
function pose(id,e,t){
  for(const[o,q]of rest)o.quaternion.copy(q);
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
export function draw(canvas,id,e,t,time){
  if(!ready)return;const f=frame(id,e);pose(id,e,t);
  const equip=e[1]&&id!=='band',hands=['RightHand','LeftHand'].map(n=>wp(n));
  bells.forEach((b,i)=>{b.visible=!!equip&&!(id==='goblet'&&i);b.position.copy(hands[i]);b.rotation.set(Math.PI/2,0,0);if(id==='goblet'){b.position.lerp(hands[1],.5);b.rotation.set(0,0,0)}});
  band.visible=id==='band';if(band.visible){const v=hands[1].clone().sub(hands[0]);band.position.copy(hands[0]).addScaledVector(v,.5);band.scale.y=v.length();band.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())}
  const yaw=(id==='band'||id==='press'?1.05:.45)+Math.sin(time/3000)*.3,dist=f.r/Math.tan(15*Math.PI/180)*1.05;
  cam.position.set(f.c.x+Math.sin(yaw)*dist,f.c.y+dist*.2,f.c.z+Math.cos(yaw)*dist);cam.lookAt(f.c);
  floor.position.set(f.c.x,0,f.c.z);floor.scale.setScalar(f.r*.9);R.render(scene,cam);const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(R.domElement,0,0,canvas.width,canvas.height)}
