import {projector,welcomeCard,filmCard} from './film.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const V=(...x)=>new T.Vector3(...x),pi=Math.PI,S=new T.Scene(),C=new T.PerspectiveCamera(42,1,.05,95)
let host=document.querySelector('#stage'),R=new T.WebGLRenderer({antialias:true,alpha:true})
host.append(R.domElement)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false
S.fog=new T.FogExp2(0x03030a,.019)
function group(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
const room=group(S),studio=group(S)
const geo=new Map()
function mesh(p,g,m,x,y,z){let a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;return a}
function box(p,m,x,y,z,w,h,d,r=0){let k=[w,h,d,r].join()
if(!geo.has(k))geo.set(k,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d))
return mesh(p,geo.get(k),m,x,y,z)}
function cyl(p,m,x,y,z,r,h,t=r,N=32){return mesh(p,new T.CylinderGeometry(t,r,h,N),m,x,y,z)}
const mat=(color,roughness=.7,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness}),flat=color=>new T.MeshBasicMaterial({color}),black=mat(0x14101a,.34,.28),gold=mat(0xe4ac61,.3,.57),warm=flat(0xffda86),bark=mat(0x271928),silk=mat(0x55403a),dark=mat(0x120e16),cream=mat(0xffe6c1),red=mat(0xb10f27)
function tex(fn,n=512){let c=document.createElement('canvas');c.width=c.height=n;fn(c.getContext('2d'),n);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
let carpet=tex((c,n)=>{c.fillStyle='#261e2b';c.fillRect(0,0,n,n);c.strokeStyle='#463749';c.lineWidth=2;for(let i=-512;i<=1024;i+=128){c.beginPath();c.moveTo(i,0);c.lineTo(i-256,n);c.moveTo(i,0);c.lineTo(i+256,n);c.stroke()}
for(let i=0;i<80000;i++){c.fillStyle=Math.random()>.5?'#ffffff0d':'#0003';c.fillRect(Math.random()*n,Math.random()*n,2,2)}})
carpet.repeat.set(5,1.3)
let floor=new T.MeshStandardMaterial({map:carpet,roughness:1})
let fade=tex((c,n)=>{let g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'#fff');g.addColorStop(.42,'#ffffff90');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,n,n)},128)
function glow(p,x,y,z,w,h,color,amt){let a=new T.Sprite(new T.SpriteMaterial({map:fade,color,blending:T.AdditiveBlending,opacity:amt,depthWrite:false}));p.add(a);a.position.set(x,y,z);a.scale.set(w,h,1)}
function shade(p,x,y,z,w,h){let a=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:fade,color:0,depthWrite:false,transparent:true}),x,y,z);a.rotation.x=-pi/2;a.castShadow=false}
let grain=tex((c,n)=>{for(let i=0;i<18000;i++){c.fillStyle='hsl(0 0% '+Math.random()*100+'%)';c.fillRect(Math.random()*n,Math.random()*n,1.6,1.6)}},128)
grain.repeat.set(2,2)
floor.bumpMap=grain;floor.bumpScale=.002
const tuft=tex((c,n)=>{
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const d=Math.sin(Math.PI*(x+y)/128)*Math.sin(Math.PI*(x-y)/128)
 let b=Math.floor(48+193*Math.pow(Math.abs(d),.235)+Math.random()*14)
 c.fillStyle='rgb('+b+','+b+','+b+')';c.fillRect(x,y,1,1)}
},256)
tuft.repeat.set(2,7)
silk.map=silk.bumpMap=tuft;silk.bumpScale=.038;silk.color.set(0x98603f)
bark.bumpMap=grain;bark.bumpScale=.004
const [fabric,normal,rough]=clothMaps.map(url=>{
 const m=new T.TextureLoader().load(url,()=>{dirty=true});m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(1.65,1.65);m.anisotropy=6;return m
})
const leather=c=>{
 let m=new T.MeshPhysicalMaterial({color:c,normalMap:normal,normalScale:new T.Vector2(.81,.81),roughnessMap:rough,roughness:.99,clearcoat:.12,clearcoatRoughness:.44,sheen:.23,sheenColor:new T.Color(0xeb686b),sheenRoughness:.67})
 m.onBeforeCompile=sh=>{
  sh.uniforms.weave={value:fabric}
  sh.fragmentShader='uniform sampler2D weave;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float fibers=texture2D(weave,vNormalMapUv*1.).r;
 
float speckle=fract(sin(dot(floor(vNormalMapUv*256.),vec2(12.99,76.32)))*413.18);
diffuseColor.rgb*=clamp(.26+fibers*1.99+.17*speckle,.49,1.46);

 `)
 }
 return m
}
let free=leather(0x9d0923),taken=leather(0x1e1b28),chosen=leather(0xe9e6e1),muted=leather(0x6e6c72),chairs=[]  // muted: the other seats on the review step
taken.sheenColor.set(0x686780);chosen.sheenColor.set(0xffffff)
const stud=mat(0xe9a551,.24,.64),welt=mat(0x550617),thread=mat(0xde6455),trim=mat(0x24212a,.23,.55)
function tube(p,m,points,r,n=32,loop=false){
return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points,loop),n,r,7,loop),m,0,0,0)}
function ring(p,m,x,y,z,r,h){let o=mesh(p,new T.TorusGeometry(r,h,10,64),m,x,y,z);o.rotation.x=pi/2;return o}
function puff(p,m,x,y,z,w,h,d,r,bulge=.022,top=false){
 let g=new RoundedBoxGeometry(w,h,d,5,r),v=g.attributes.position
 for(let i=0;i<v.count;i++){
 let X=v.getX(i),Y=v.getY(i),Z=v.getZ(i),xx=X*2/w,yy=Y*2/h,zz=Z*2/d
 if(top)Y+=bulge*(1-xx*xx)*(1-zz*zz)*yy
 else {Z+=bulge*(1-xx*xx)*(1-yy*yy)*zz;X*=1+.04*yy;Y+=.044*(1-xx*xx)*Math.max(0,yy)}
 v.setXYZ(i,X,Y,Z)}
 
let smooth=g.clone();smooth.deleteAttribute('normal');smooth.deleteAttribute('uv');smooth=mergeVertices(smooth,.00001);smooth.computeVertexNormals()
const norm=smooth.attributes.normal,nn=g.attributes.normal
for(let j=0;j<v.count;j++){let i=smooth.index.getX(j);nn.setXYZ(j,norm.getX(i),norm.getY(i),norm.getZ(i))}
smooth.dispose();return mesh(p,g,m,x,y,z)}
function seam(p,w,h,z,r,m=welt){
 let pts=[]
 for(let i=0;i<4;i++)for(let j=0;j<=7;j++){
 let t=pi/2*(i+j/7),x=(i===0||i===3?1:-1)*(w/2-r)+r*Math.cos(t),y=(i<2?1:-1)*(h/2-r)+r*Math.sin(t)
 pts.push(V(x,y+.035*(1-4*x*x/w/w)*Math.max(0,2*y/h),z))}
 tube(p,m,pts,.0045,128,true)
 const path=new T.CatmullRomCurve3(pts,true),count=Math.round(path.getLength()/.017)
 const stitches=new T.InstancedMesh(new T.CapsuleGeometry(.0011,.007,3,6),thread,count)
 let pin=new T.Object3D()
 for(let j=0;j<count;j++){
 let t=j/count;pin.position.copy(path.getPointAt(t));pin.position.z+=.0043
 pin.quaternion.setFromUnitVectors(V(0,1,0),path.getTangentAt(t))
 pin.updateMatrix();stitches.setMatrixAt(j,pin.matrix)}
 p.add(stitches)}
function chair(p,x,y,z,id){
let a=group(p,x,y,z),parts=[],solo=!id
function pad(...v){let b=box(a,free,...v);parts.push(b);return b}
function cushion(...args){let b=puff(a,free,...args);parts.push(b);return b}
box(a,black,0,.135,0,1.32,.24,1.19,.075)
box(a,trim,0,.08,0,1.26,.08,1.16,.025)
pad(0,.35,.17,1.05,.45,1.03,.095)
let leg=cushion(0,.361,.702,1,.43,.192,.088,.035)
let pillow=cushion(0,.686,.155,1.074,.271,1.3,.13,.057,true);pillow.rotation.x=.043
let back=cushion(0,1.116,-.472,1.27,1.569,.388,.185,.045);back.rotation.x=-.178
let front=cushion(0,1.37,-.326,1.165,1.052,.246,.12,.038);front.rotation.x=-.165
let lumbar=cushion(0,.955,-.159,.864,.294,.209,.1,.036);lumbar.rotation.x=-.23
let head=cushion(0,1.72,-.296,.808,.308,.21,.103,.026);head.rotation.x=-.204
if(solo){
const shaded=free.clone()
shaded.onBeforeCompile=free.onBeforeCompile;shaded.vertexColors=true
function occlude(part,calc){
 let pos=part.geometry.attributes.position,col=[]
 for(let i=0;i<pos.count;i++){
 let k=Math.max(.24,calc(Math.abs(pos.getX(i)),pos.getY(i),pos.getZ(i)))
 col.push(k,k,k)}
 part.geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));part.material=shaded
}
const gauss=t=>Math.exp(-t*t)
occlude(front,(x,y,z)=>1-.58*gauss((y-.31)/.172)*gauss((x/.415)**5)-.66*gauss((y+.44)/.176)-.17*gauss((x-.46)/.034))
occlude(pillow,(x,y,z)=>1-.59*gauss((z+.36)/.27)-.54*gauss((x-.501)/.077))
occlude(lumbar,(x,y,z)=>1-.49*gauss((y+.14)/.065))
occlude(leg,(x,y,z)=>1-.51*gauss((y-.209)/.055))
seam(head,.73,.239,.094,.084)
seam(leg,.922,.35,.086,.07)
seam(back,1.25,1.52,-.088,.18)
for(let q of [-1,1]){
tube(front,welt,[V(q*.458,-.49,.092),V(q*.443,-.33,.128),V(q*.458,-.05,.141),V(q*.476,.31,.112),V(q*.47,.49,.088)],.006)
tube(pillow,welt,[V(q*.519,0,-.394),V(q*.532,.01,.309),V(q*.509,0,.58),V(q*.45,0,.641),V(0,0,.65)],.007)}
}
for(let q of [-1,1]){
pad(q*.648,.559,.092,.259,.96,1.4,.109)
cushion(q*.65,1.003,.108,.303,.192,1.364,.093,.017,true)
cyl(a,black,q*.65,.834,.795,.069,.028).rotation.x=pi/2
cyl(a,stud,q*.65,.834,.812,.035,.01).rotation.x=pi/2
if(solo){
ring(a,trim,q*.65,.834,.812,.059,.006).rotation.x=0
box(a,stud,q*.65,.839,.819,.029,.009,.006)
tube(a,welt,[V(q*.795,1,-.46),V(q*.799,.998,.27),V(q*.779,.998,.72),V(q*.73,.998,.78),V(q*.64,.998,.789)],.006)
box(a,trim,q*.778,.366,.448,.026,.555,.389,.012)
box(a,black,q*.797,.368,.445,.012,.51,.345,.006)
}}
cyl(a,black,.646,1.108,.431,.135,.044)
ring(a,trim,.646,1.134,.431,.121,.014)
ring(a,gold,.646,1.137,.431,.133,.003)
cyl(a,flat(0x090710),.646,1.133,.431,.111,.008)
box(a,black,-.638,1.138,.32,.49,.065,.58,.032)
box(a,trim,-.638,1.172,.32,.45,.009,.54,.004)
box(a,black,-.638,1.177,.32,.426,.005,.516,.002)
shade(a,0,.011,0,2.65,2.58);shade(a,0,.013,.1,2.12,2.14)
a.userData={id,parts,anchor:V(x,y+1.24,z-.08)}
return a}

for(let j=0;j<3;j++){
let n=j===2?5:6,z=2.28-j*2.39,y=j*.52
box(room,floor,0,y-.3,z,14,.6,2.39)
for(let q of [-1,1]){box(room,warm,5.67*q,y-.04,z+1.19,1.25,.04,.031);box(room,gold,q*5.009,y+.009,z,.023,.014,2.37)}
for(let i=0;i<n;i++)chairs.push(chair(room,(i-(n-1)/2)*1.626,y,z,'ABC'[j]+(i+1)))}
box(room,floor,0,-.335,6.45,14,.6,6)
box(room,dark,0,3,-4.78,14,9,.2)
box(room,floor,0,.73,-4.2,14,.6,1.2)
for(let i=-11;i<12;i++){
box(room,bark,i*.58,3.8,-4.58,.5,5,.2,.04)
if(i%4===0){box(room,warm,i*.58,3.8,-4.43,.038,5,.04);glow(room,i*.58,3.68,-4.36,.63,7,0xf98238,.52)}}
for(let q of [-1,1]){
box(room,dark,q*6.58,3,1,.28,10,17)
for(let i=0;i<8;i++){
let z=-4.53+i*1.78
box(room,silk,q*6.38,3,z,.18,7,1.52,.083)
box(room,gold,q*6.26,3,z+.822,.1,7,.21)
box(room,warm,q*6.19,3,z+.822,.078,7,.075)
glow(room,q*6.05,2.8,z+.822,1.48,10,0xff983d,.64)
if(i%2==1)box(room,black,q*6.11,3.04,z,.39,.78,.49,.065)}
}
const projectorFX=projector(),screenWidth=10.16
const frame=box(room,black,0,3.54,8.11,10.48,6.03,.2)
let film=mesh(room,new T.PlaneGeometry(screenWidth,screenWidth*9/16),projectorFX.material,0,3.54,7.99)
film.rotation.y=pi
function paintTitle(c,n,name='مدار آخر',en='LAST ORBIT'){
 c.clearRect(0,0,n,n);c.save()
 c.font='800 78px Pinar,Ravi';c.textAlign='center';c.fillStyle='#ffefda';c.shadowColor='#080514';c.shadowBlur=24;c.fillText(name,n/2,n*.52)
 c.font='500 23px Ravi';c.fillText(en.split('').join(' ').replace(/   /g,'    '),n/2,n*.57)
 c.restore()
}
const titleMap=tex(paintTitle,1024)
export function setTitle(name,en){paintTitle(titleMap.image.getContext('2d'),titleMap.image.width,name,en);titleMap.needsUpdate=true;show({...shown,name,en});dirty=true}
// The screen's content: welcome card, then the picked film (title card + poster).
// Posters come through the dev server (/__poster): the CDN allows no WebGL use directly.
let shown={name:'',en:''},posterFor=''
projectorFX.uniforms.welcome.value=welcomeCard()
const filmTex=filmCard(null,{name:''},false)
projectorFX.uniforms.card.value=filmTex
export function show(info){
 shown={...shown,...info}
 const draw=()=>{filmCard(filmTex,shown,projectorFX.uniforms.hasPoster.value>0);dirty=true}
 if(shown.img&&shown.img!==posterFor&&location.protocol.startsWith('http')){
  posterFor=shown.img
  new T.TextureLoader().load('/__poster?u='+encodeURIComponent(shown.img),t=>{
   if(posterFor!==shown.img)return
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   const u=projectorFX.uniforms;u.poster.value=t;u.posterAspect.value=t.image.width/t.image.height;u.hasPoster.value=1;draw()
  },undefined,()=>{projectorFX.uniforms.hasPoster.value=0;draw()})
  projectorFX.uniforms.hasPoster.value=0
 }
 draw()
}
const title=mesh(film,new T.PlaneGeometry(9.25,9.25),new T.MeshBasicMaterial({map:titleMap,transparent:true,depthWrite:false}),0,-1.23,.012)
title.castShadow=false
const ceiling=box(room,dark,0,7.2,1,16,.21,16)
ceiling.castShadow=frame.castShadow=film.castShadow=false
const roof=group(room)
for(let i=0;i<8;i++){let a=pi*i/4;cyl(roof,black,2.07*Math.sin(a),6.755,1.2+2.07*Math.cos(a),.51,.045)}
cyl(roof,gold,0,6.84,1.2,3.15,.12);cyl(roof,warm,0,6.98,1.2,3.31,.04)
cyl(roof,black,0,6.75,1.2,.71,.07)
roof.children.forEach(o=>o.castShadow=false)
const medallion=roof.children[8]
medallion.material=mat(0x865328,.58,.21)
for(let q of [-1,1]){
 for(let i=0;i<4;i++){
 let x=q*(4.83+.224*i)
 box(room,beacon,x,1.067,-3.56,.102,.018,.039)
 glow(room,x,1.09,-3.56,.25,.13,0xff9534,.54)
 }
}
const beacon=flat(0xffac52),safety=flat(0x43fabb)
for(const q of [-1,1]){
 const x=5.68*q
 box(room,trim,x,1.48,7.93,1.04,2.96,.14)
 box(room,dark,x,1.44,7.84,.93,2.81,.06)
 box(room,stud,x,1.35,7.78,.74,.075,.05)
 const sign=tex((c,n)=>{
 c.fillStyle='#008358';c.fillRect(0,0,n,n);c.fillStyle='#dbffe6';c.font='bold 176px Arial';c.textAlign='center';c.fillText(q>0?'← EXIT':'EXIT →',256,320)
 })
 const exit=mesh(room,new T.PlaneGeometry(1.04,.42),new T.MeshBasicMaterial({map:sign}),x,3.25,7.81)
 exit.rotation.y=pi;exit.castShadow=false
 glow(room,x,3.25,7.75,1.92,.88,0x04ff99,.19)
 for(let j=0;j<3;j++){
 let z=3.48-j*2.39,y=j*.52
 box(room,beacon,q*5.64,y+.01,z-.06,1.25,.025,.043)
 for(let k=0;k<4;k++){
 let a=q*(5.17+.29*k)
 glow(room,a,y+.045,z-.07,.42,.18,0xff8421,.54)
 }
 }
 for(let z=-3;z<8;z+=.55)box(room,safety,6.114*q,1.31-z*.135,z,.028,.034,.105)
 for(let j=0;j<13;j++)box(roof,trim,q*4.74,7.03,-4+j,.065,.09,.96)
}
box(room,dark,0,3.8,8.34,14,9,.2).castShadow=false
const screenLight=new T.PointLight(0xffa66c,0,20,1.8)
screenLight.position.set(0,4.4,6.95);S.add(screenLight)
let key=new T.DirectionalLight(0xffedcd,1.88);key.position.set(-5,9,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.2,far:32});key.shadow.normalBias=.018;key.shadow.bias=-.0002
const hemi=new T.HemisphereLight(0xe5dfff,0x54273a,.57);S.add(key,hemi)
for(let [x,y,z,c,p] of [[6,3,-2,0xff9035,53],[-6,3,-2,0xff8734,52],[0,4,5,0x997dff,29],[1,4,-4,0xffa646,48],[-4,3,3,0xff8039,20],[4,3,3,0xff8039,20]]){
let l=new T.PointLight(c,p,9);l.position.set(x,y,z);room.add(l)}
let hero=chair(studio,0,0,0,'')
const badgeTex=tex((c,n)=>{c.fillStyle='#f2f2f2';c.fillRect(0,0,n,n)},128)
let badge=mesh(hero,new T.CircleGeometry(.058,48),new T.MeshStandardMaterial({map:badgeTex,metalness:.27,roughness:.36}),.492,1.687,-.232)
badge.rotation.x=-.158
function markSeat(id){let c=badgeTex.image.getContext('2d');c.fillStyle='#f2f2f2';c.fillRect(0,0,128,128);c.fillStyle='#b0060f';c.font='bold 73px Ravi';c.textAlign='center';c.fillText(id,64,90);badgeTex.needsUpdate=true}
let env=tex((c,n)=>{
let g=c.createLinearGradient(0,0,0,n);g.addColorStop(0,'#090819');g.addColorStop(.52,'#453047');g.addColorStop(1,'#0e0716');c.fillStyle=g;c.fillRect(0,0,n,n)
for(let [x,w,col] of [[54,30,'#9483fe'],[160,16,'#ffb164'],[348,65,'#ffe9d6'],[396,32,'#ffdebc'],[480,20,'#9284ff']]){
c.fillStyle=col;c.fillRect(x,104,w,152)}})
env.mapping=T.EquirectangularReflectionMapping;S.environment=env;S.environmentIntensity=.29
let snackTray=box(hero,black,.016,1.158,.106,.91,.039,.316,.017)
box(snackTray,trim,-.46,0,.015,.045,.035,.28,.009)
let smallPlate=box(hero,cream,.268,1.181,.11,.395,.018,.235,.009)
const lights=[]
for(let [x,y,z,c,p] of [[-2.4,3.8,2,0xffceac,15],[1.3,1.9,-1.7,0x689fff,27],[2.5,2,2,0xffab7b,3],[-2,2.4,-1.2,0xff7488,11],[.9,.45,-1,0x437fff,2.3]]){
let l=new T.PointLight(c,p,7);l.position.set(x,y,z);studio.add(l);lights.push(l)}

let treats=[]
function treat(i,x,y,z){
let g=group(hero,x,y,z);treats.push(g);g.userData.h=y;g.visible=false;return g}
let pop=treat(0,-.638,1.187,.341)
let stripe=tex(c=>{for(let i=0;i<16;i++){c.fillStyle=i%2?'#fff0d3':'#d11a27';c.fillRect(i*32,0,32,512)}
c.strokeStyle='#ffce6c';c.lineWidth=7;c.strokeRect(0,18,512,456)})
let tub=mat(0xffffff,.48);tub.map=stripe;tub.side=T.DoubleSide
let popcornCup=new T.CylinderGeometry(.225,.151,.353,96,6,true)
let v=popcornCup.attributes.position
for(let i=0;i<v.count;i++){let x=v.getX(i),z=v.getZ(i),t=Math.atan2(x,z)
let f=1-.022*Math.abs(Math.sin(t*8))
v.setXYZ(i,x*f,v.getY(i)+.016*Math.cos(t*16)*(v.getY(i)>.17),z*f)}
popcornCup.computeVertexNormals();mesh(pop,popcornCup,tub,0,.177,0)
cyl(pop,cream,0,.009,0,.152,.014);ring(pop,cream,0,.014,0,.149,.006)
let kernels=[],butters=[0xffe6ad,0xfff1cc,0xffd992,0xf6bd63,0xfff3d9].map(c=>{let m=mat(c,.75);m.bumpMap=grain;m.bumpScale=.002;return m})
const cornGeo=[]
for(let j=0;j<7;j++){
 let g=new T.IcosahedronGeometry(.043,2),a=g.attributes.position
 for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),s=1+.22*Math.sin(99*x+j)*Math.cos(118*y+2*j)+.17*Math.sin(z*115-j)*Math.cos(x*138)
 a.setXYZ(i,x*s,y*s,z*s)}
 g.deleteAttribute("normal");g.deleteAttribute("uv");g=mergeVertices(g,.00001);g.computeVertexNormals();cornGeo.push(g)}
let seed=70,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let i=0;i<104;i++){
 let t=i*2.39996,r=Math.sqrt(i%38/38)*.188
 let y=.315+Math.floor(i/38)*.062+.068*(1-r/.188)+rnd()*.035
 let a=mesh(pop,cornGeo[i%7],butters[i%5],r*Math.sin(t),y,r*Math.cos(t))
 a.rotation.set(rnd()*5,rnd()*4,rnd()*4)
 a.userData={base:y,t,delay:Math.floor(i/38)*.298+rnd()*.44,size:.8+rnd()*.48}
 kernels.push(a)}
const drink=treat(1,.646,1.141,.431)
const amber=mat(0xff9822,.48),lid=mat(0xfff1e8,.3),straw=mat(0xffc545,.4)
let paper=cyl(drink,amber,0,.169,0,.084,.338,.138,64)
for(let y of [.014,.026,.29])ring(drink,cream,0,y,0,.084+y*.16,.003)
cyl(drink,lid,0,.333,0,.146,.028,.146,64);cyl(drink,lid,0,.351,0,.137,.02,.128,64)
ring(drink,lid,0,.361,0,.114,.006)
ring(drink,black,0,.362,0,.017,.002)
let strawG=group(drink)
tube(strawG,straw,[V(0,.35,0),V(0,.48,0),V(.015,.515,0),V(.119,.551,0)],.013)
for(let j=0;j<5;j++)cyl(strawG,cream,0,.452+j*.008,0,.014,.003)
cyl(strawG,black,.12,.551,0,.009,.002).rotation.z=-1.24
const cake=treat(2,.268,1.195,.11)

const gl=extras.cake
for(let b of [...gl.buffers,...gl.images]) b.uri=extras[b.uri.split('/').pop()]
new GLTFLoader().parseAsync(JSON.stringify(gl),'').then(({scene:o})=>{
 o.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
 let bb=new T.Box3().setFromObject(o),size=bb.getSize(V()),c=bb.getCenter(V())
 let scale=Math.min(.375/size.x,.232/size.z,.35/size.y)
 o.scale.multiplyScalar(scale);o.position.set(-c.x*scale,-bb.min.y*scale,-c.z*scale)
 cake.add(o);cake.userData.ready=true;dirty=true
})
new HDRLoader().load(extras.sky,t=>{
 t.mapping=T.EquirectangularReflectionMapping;S.environment=t;S.environmentIntensity=.65;dirty=true
})
let burger=treat(3,-.134,1.193,.38)
box(burger,black,-.029,-.035,0,.529,.055,.55,.027)
cyl(burger,cream,0,.008,0,.26,.016);ring(burger,cream,0,.024,0,.243,.012)
const bun=mat(0xffffff,.65),lettuce=mat(0x83a51e),patty=mat(0x54200f,.71)
bun.map=tex((c,n)=>{let g=c.createLinearGradient(0,0,0,n);g.addColorStop(0,'#b44b12');g.addColorStop(.52,'#dc771d');g.addColorStop(1,'#ffca73');c.fillStyle=g;c.fillRect(0,0,n,n)
for(let i=0;i<18000;i++){c.fillStyle=rnd()>.5?'#5e1c041c':'#ffce821a';c.fillRect(rnd()*n,rnd()*n,4,4)}})
bun.bumpMap=grain;bun.bumpScale=.002;patty.bumpMap=grain;patty.bumpScale=.006
function layer(m,y,r,h,irregular=0){
let g=new T.SphereGeometry(1,64,20),a=g.attributes.position
for(let i=0;i<a.count;i++){let x=a.getX(i),z=a.getZ(i),t=Math.atan2(x,z),d=irregular*Math.sin(t*16)*Math.cos(t*9)
a.setXYZ(i,x*(r+d),h*Math.sign(a.getY(i))*Math.pow(Math.abs(a.getY(i)),.44)+d,z*(r+d))}
g.computeVertexNormals();return mesh(burger,g,m,0,y,0)}
layer(bun,.076,.209,.049)
layer(lettuce,.129,.229,.016,.025)
layer(patty,.167,.214,.042,.006)
let cheese=new T.PlaneGeometry(.361,.361,12,12),cc=cheese.attributes.position
for(let i=0;i<cc.count;i++)cc.setZ(i,-1*Math.max(0,Math.hypot(cc.getX(i),cc.getY(i))-.186)**1.25*2.1)
let cheddar=mat(0xffae12);cheddar.side=T.DoubleSide
mesh(burger,cheese,cheddar,0,.216,0).rotation.x=-pi/2
layer(red,.241,.19,.021,.004);layer(lettuce,.26,.205,.013,.012)
mesh(burger,new T.SphereGeometry(.214,48,24,0,2*pi,0,pi/2),bun,0,.267,0).scale.y=.61
for(let j=0;j<48;j++){
let r=.188*Math.sqrt(j/48),t=j*2.39
let a=mesh(burger,new T.SphereGeometry(.011,8,6),cream,r*Math.sin(t),.267+.131*Math.sqrt(1-(r/.214)**2),r*Math.cos(t));a.scale.set(.42,.27,1);a.rotation.y=t}
for(let g of treats)shade(g,0,.002,0,.46,.41)

// Batch identical recliner parts by mesh. Keep the originals for accurate hit testing.
const batches=new Map(),paint=free.clone()
paint.color.set(0xffffff);paint.onBeforeCompile=free.onBeforeCompile
for(const chair of chairs){
 chair.userData.tint=new T.Color();chair.userData.home=chair.position.clone()
 for(const m of chair.children){
 if(!m.isMesh)continue
 let cushion=chair.userData.parts.includes(m)
 let material=cushion?paint:m.material
 if(!cushion&&material.transparent)continue
 let id=material.uuid+m.geometry.uuid
 if(!batches.has(id))batches.set(id,{material,geometry:m.geometry,parts:[],cushion})
 batches.get(id).parts.push([chair,m])
 m.visible=false
 m.updateMatrix()
 }
}
for(const batch of batches.values()){
 const b=new T.InstancedMesh(batch.geometry,batch.material,batch.parts.length)
 b.castShadow=b.receiveShadow=true;b.frustumCulled=false
 room.add(b);batch.mesh=b
}
const transform=new T.Matrix4(),gone=new T.Matrix4().makeScale(0,0,0)
function syncChairs(){
 for(const o of chairs)o.updateMatrix()
 for(const {mesh,parts,cushion} of batches.values()){
 for(let j=0;j<parts.length;j++){
 const [o,m]=parts[j]
 mesh.setMatrixAt(j,o.visible?transform.multiplyMatrices(o.matrix,m.matrix):gone)
 if(cushion)mesh.setColorAt(j,o.userData.tint)
 }
 mesh.instanceMatrix.needsUpdate=true
 if(cushion)mesh.instanceColor.needsUpdate=true
 }
}

const sat=x=>Math.min(1,Math.max(x,0)),ease=t=>t*t*(3-2*t),step=(a,b,t)=>ease(sat((t-a)/(b-a)))
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let holdUntil=0,holdFirst=false,shadowTick=0,wasGliding=false,initialized=false, tintStart=0,dirty=true,mode='hall',active=null,selectedItems=[],start=0,from=null,current=null,span=1,arrival=0,onTicket,delivered=false,sequence=[],saved=[],shadowDirty=true
let seat=V(),seatFrom=V(),seatTo=V(),seatAngle=.58,lastWidth=0
let stage=host.parentElement
// While a bottom sheet animates its height (body.sizing), the canvas is only cropped by CSS
// (object-fit) and the renderer is resized once at the end (refit), not every frame.
export function refit(){resize()}
function resize(){
 if(document.body.classList.contains('sizing'))return
 let w=host.clientWidth,h=host.clientHeight
 if(!w||!h)return
 R.setPixelRatio(Math.min(location.hash==="#studio"?6:2.4,devicePixelRatio));R.setSize(w,h,false);C.aspect=w/h
 dirty=shadowDirty=true
}
new ResizeObserver(resize).observe(host)
new ResizeObserver(()=>dirty=true).observe(stage)
resize()
function foodMotion(now){
 let lift=0,playing=false
 treats.forEach((g,i)=>{
 if(!reduce&&g.userData.retire>now){
 let v=step(0,380,g.userData.retire-now)
 g.scale.setScalar(v);g.position.y=g.userData.fromY+.28*(1-v)
 playing=true;return
 }
 let age=reduce?9:(now-g.userData.time)/1000
 g.visible=!!selectedItems[i]&&age>=0
 if(!selectedItems[i])return
 if(age<2.1)playing=true
 if(age<0)return
 lift=Math.max(lift,step(0,.54,age)*(1-step(.75,1.58,age)))
 let v=sat(age/(i===0?.73:.64)),fall=(1-v*v)*.81+.12*Math.sin(pi*v)
 let bounce=.052*Math.sin(pi*sat((age-(i===0?.73:.64))/.21))
 g.position.y=g.userData.h+fall+bounce
 g.rotation.z=.085*(1-v)*Math.sin(2*pi*v)
 g.rotation.y=-.37*(1-ease(v))
 g.scale.setScalar(ease(sat(age/.23)))
 if(i===1){
 g.position.y-=.195*step(.59,.79,age)
 strawG.rotation.y=.72+Math.sin(age*15)*.27*(1-v)
 }
 if(i===0)kernels.forEach((a,j)=>{
 let d=a.userData,s=sat((age-.29-d.delay*.75)/.538),flight=1-s*s
 a.scale.setScalar(d.size*step(.28+d.delay*.75,.42+d.delay*.75,age))
 a.position.y=d.base+flight*(.49+.42*Math.sin(d.t)**2)-fall*.65+.09*(1-step(.83,1.13,age-d.delay*.75))*Math.abs(Math.sin(14*Math.max(0,age-.83-d.delay*.75)))
 a.rotation.x=d.t+flight*5
 })
 })
 // The lap tray carries the cake (on its plate) and the burger.
 snackTray.visible=cake.visible||burger.visible;smallPlate.visible=cake.visible
 if(playing){dirty=true;shadowDirty=true}
 return lift
}
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// target xyz, azimuth, elevation, distance, horizontal span, isolation, house dimmer, spin, movie
function framing(t,lift){
 const aspect=host.clientWidth/stage.clientHeight
 // Seat step: a lower, closer three-quarter view aimed past the middle row, so all seats
 // fill the frame edge to edge with little empty floor in front.
 const overview=[0,.6,-1.7,0,.6,17,Math.max(12.5,aspect*8.2),0,0,0,0]
 const focus=[seat.x,seat.y+1.04+.18*lift,seat.z,seatAngle,.421+.07*lift,5.25,Math.max(2.79,aspect*2.88)*(1-.105*lift),1,0,0,0]
 if(mode==='hall')return reviewSeats&&reviewView(aspect)||overview
 if(mode==='food')return focus
 if(mode==='review'){focus[3]=.27;focus[4]=.49;focus[6]*=1.09;return focus}
 if(finalFrom){
  // From the hall: one high arc from the review camera, over the seat, down to eye height
  // behind its headrest, turning from the seats to the screen. No close-up, no spin.
  const f=finalFrom,g=step(0,3.4,t),look=step(.3,3,t)
  const P0=[f[0]+f[5]*Math.cos(f[4])*Math.sin(f[3]),f[1]+f[5]*Math.sin(f[4]),f[2]+f[5]*Math.cos(f[4])*Math.cos(f[3])]
  const eye=[seat.x,seat.y+1.72,seat.z-.12],mid=[seat.x,seat.y+5.2,seat.z-.6],aimAt=[0,3.05,7.99]
  const bez=k=>(1-g)*(1-g)*P0[k]+2*(1-g)*g*mid[k]+g*g*eye[k]
  const P=[bez(0),bez(1),bez(2)]
  const x=f[0]+(aimAt[0]-f[0])*look,y=f[1]+(aimAt[1]-f[1])*look,z=f[2]+(aimAt[2]-f[2])*look
  const ex=P[0]-x,ey=P[1]-y,ez=P[2]-z,radius=Math.max(.05,Math.hypot(ex,ey,ez))
  let yaw=Math.atan2(ex,ez);while(yaw<f[3]-pi)yaw+=2*pi;while(yaw>f[3]+pi)yaw-=2*pi
  const pitch=Math.asin(Math.max(-1,Math.min(1,ey/radius)))
  const fov0=2*Math.atan(f[6]/(2*f[5]*aspect)),fov=fov0+(1.26-fov0)*g
  return [x,y,z,yaw,pitch,radius,2*radius*aspect*Math.tan(fov/2),0,.9*step(2.2,4.8,t),0,step(1.6,3.8,t)]
 }
 const out=t-arrival
 const spin=step(.16,2.1,t)
 focus[9]=spin*2*pi
 focus[1]+=.15*Math.sin(spin*pi)
 focus[3]=.27+.54*step(0,2.6,t)-.25*step(2.5,arrival+.7,t)
 focus[6]+=.45*Math.sin(pi*spin)
 // Ending: the camera rises off the close-up, arcs over the seat and settles into it at
 // eye height, looking at the screen over the rows in front, as if you were sitting there.
 // The path is in camera positions (a curve), turned back into orbit values for blend().
 const g=step(0,4.4,out),look=step(0,3.6,out)
 const P0=[focus[0]+focus[5]*Math.cos(focus[4])*Math.sin(focus[3]),focus[1]+focus[5]*Math.sin(focus[4]),focus[2]+focus[5]*Math.cos(focus[4])*Math.cos(focus[3])]
 const eye=[seat.x,seat.y+1.72,seat.z-.12],mid=[seat.x*.6,seat.y+3.4,seat.z-2.2],aimAt=[0,3.05,7.99]
 const bez=k=>(1-g)*(1-g)*P0[k]+2*(1-g)*g*mid[k]+g*g*eye[k]
 const P=[bez(0),bez(1),bez(2)]
 const x=seat.x+(aimAt[0]-seat.x)*look,y=seat.y+1.04+(aimAt[1]-seat.y-1.04)*look,z=seat.z+(aimAt[2]-seat.z)*look
 const ex=P[0]-x,ey=P[1]-y,ez=P[2]-z,radius=Math.hypot(ex,ey,ez)
 let yaw=Math.atan2(ex,ez);while(yaw<focus[3]-pi)yaw+=2*pi;while(yaw>focus[3]+pi)yaw-=2*pi
 const pitch=Math.asin(ey/radius)
 // Field of view eases to a natural ~72° (a phone frame shows the middle of the screen).
 const fov0=2*Math.atan(focus[6]/(2*focus[5]*aspect)),fov=fov0+(1.26-fov0)*g
 const width=2*radius*aspect*Math.tan(fov/2)
 // A little house light stays on, so the seat backs in front read in the dark.
 const aim=[x,y,z,yaw,pitch,radius,width,1-step(.18,1.98,out),.9*step(3.85,6.58,out),2*pi,step(2.74,4.8,out)]
 if(out<0)return focus
 return blend(focus,aim,step(0,.76,out))
}
const warmBase=warm.color.clone(),keyBase=key.color.clone()
const glows=room.children.filter(o=>o.isSprite&&o.material.color.g<.6&&o.position.y>2)
glows.forEach(o=>o.userData.light=o.material.opacity)
const house=room.children.filter(o=>o.isPointLight)
for(const l of [...house,...lights])l.userData.power=l.intensity
const backWall=room.children.filter(o=>o.position.z<-4.31&&o.position.y>2&&!o.isLight)
const frontWall=room.children.filter(o=>o.position.z>7.72&&o.position.y>1)
const sideWall=room.children.filter(o=>Math.abs(o.position.x)>=6.04)
function lighting(focus,night,projection,filmTime){
 let power=(1-night)*(1-.83*focus)
 warm.color.copy(warmBase).multiplyScalar(power*1.25)
 medallion.material.color.set(0x865328).multiplyScalar(1-.965*night)
 for(let a of glows)a.material.opacity=a.userData.light*power
 for(let l of house)l.intensity=l.userData.power*power*.63
 for(let l of lights)l.intensity=l.userData.power*focus
 key.intensity=(1.46-.61*focus)*(1-night)+.012
 hemi.intensity=(.5-.24*focus)*(1-night)+.033
 S.environmentIntensity=(.4-.26*focus)*(1-night)+.009
 screenLight.intensity=projection*(7+1.3*Math.sin(filmTime*2.2))
 S.fog.density=.013+.014*night
 S.background.setRGB(.012*(1-night),.009*(1-night),.018*(1-night))
 roof.visible=ceiling.visible=C.position.y<8.6&&C.position.z<6.3;roof.position.y=3.6*step(5.35,8.35,C.position.y);ceiling.position.y=7.2+roof.position.y
 for(let o of backWall)o.visible=C.position.z>-4.18
 for(let o of frontWall)o.visible=C.position.z<7.42
 for(let o of sideWall)o.visible=C.position.x*Math.sign(o.position.x)<5.91
 projectorFX.uniforms.gain.value=projection
 projectorFX.uniforms.time.value=filmTime
 title.visible=false
}
// Free camera (hall.html): when set, the page places the camera itself every frame.
let freeCam=null
export function freeCamera(fn){freeCam=fn;dirty=shadowDirty=true}
// Hall page (hall.html) only: `after` runs every frame once the booking app's lighting is set,
// so the page can override it; `draw` replaces the plain render (post-processing).
let hallAfter=null,hallDraw=null
export function hold(ms){holdUntil=performance.now()+ms;holdFirst=true;dirty=true}
// id: hatch that hall chair (review step) instead of the close-up one.
export function hatch(on,id){hallHatch?.(on,id);dirty=true}
let hallHatch=null,hallFood=null,hallSeatPic=null
// A small picture of the recliner (transparent background), like the food pictures.
export function seatThumb(){return hallSeatPic?.()||null}
export function hallPage({after,draw,hatch:onHatch,food,seatPic}={}){
 hallAfter=after;hallDraw=draw;hallHatch=onHatch;hallFood=food;hallSeatPic=seatPic;dirty=shadowDirty=true
 return {T,S,R,C,room,chairs,batches,velvet:paint,floor,silk,bark,dark,black,warm,gold,key,hemi,house,glows,screenLight,projectorFX,film,ceiling,roof,redraw:()=>{dirty=shadowDirty=true},again:()=>{dirty=true},
  mode:()=>mode,active:()=>active,hero,badge,snackTray,smallPlate,treats,seatColors:{free:free.color,taken:taken.color,chosen:chosen.color,muted:muted.color}}
}
function render(now){
 requestAnimationFrame(render)
 if(freeCam)dirty=true
 if(document.hidden||!dirty)return
 // hold(): draw one frame now, then wait (keeping the frame dirty) until the page's morph ends.
 if(now<holdUntil){if(!holdFirst)return;holdFirst=false}
 dirty=false
 let t=reduce?100:Math.max(0,(now-start)/1000),u=step(0,span,t)
 if(u<1)dirty=true
 seat.lerpVectors(seatFrom,seatTo,u)
 studio.position.copy(seat)
 let lift=foodMotion(now);if(hallFood)lift=0
 let target=framing(t,lift)
 current=from?blend(from,target,u):target
 let [x,y,z,a,p,d,w,focus,night,spin,projection]=current
 const end=mode==='final',out=t-arrival
 if(end&&!reduce)dirty=true
 hero.rotation.y=spin;hero.position.y=.23*Math.sin(spin*.5)
 hero.visible=focus>.001||end||mode!=='hall'
 if(freeCam)freeCam(C,now)
 else{
 C.position.set(x+d*Math.cos(p)*Math.sin(a),y+d*Math.sin(p),z+d*Math.cos(p)*Math.cos(a))
 C.fov=Math.atan(w/(2*d*C.aspect))*360/pi
 }
 if(end&&!delivered&&out>=5.2){delivered=true;onTicket?.()}
 const adjust=end&&delivered?Math.max(0,document.querySelector('#summary').offsetHeight-88)*.5*step(5.2,6.18,out):0
 if(adjust)C.setViewOffset(host.clientWidth,host.clientHeight,0,adjust,host.clientWidth,host.clientHeight)
 else C.clearViewOffset()
 C.updateProjectionMatrix();if(!freeCam)C.lookAt(x,y,z);C.updateMatrixWorld()
 lighting(focus,night,projection,Math.max(0,out-2.85))
 if(hallAfter)hallAfter(now,{focus,night,projection})
 for(const o of chairs){
 const {id,btn,anchor}=o.userData
 const ratio=reduce?1:step(0,tintMs,now-tintStart)
 o.userData.tint.lerpColors(o.userData.before,o.userData.after,ratio)
 if(ratio<1)dirty=true
 const beside=o===active&&hero.visible
 let dist=o.userData.home.distanceTo(seat)
 let s=1-step(.13+.029*dist,.75+.024*dist,focus)
 o.visible=!beside&&s>.003
 o.position.y=o.userData.home.y-(1-s)*2.12
 if(btn&&mode==='hall'){
 let pos=anchor.clone().project(C)
 btn.style.left=(pos.x+1)*50+'%';btn.style.top=(1-pos.y)*50+'%'
 }
 }
 if(u<1||shadowDirty||!initialized||now-tintStart<tintMs+80||end&&out<3.6||reduce){
  syncChairs();initialized=true
 }
 if(mode==='hall'){
 spots.style.opacity=String((1-step(.01,.29,focus))*(from?step(.76,1,u):1))
 spots.inert=!!from&&u<.86
 }
 const gliding=u<1||end&&out<4.7
 // The cozy hall's shadow map is heavy: while gliding, refresh it every 4th frame, then
 // once more when the motion settles (the booking hall's light look keeps every frame).
 const shadowNow=shadowDirty||gliding&&(!hallDraw||++shadowTick%4===0)||hallDraw&&wasGliding&&!gliding
 wasGliding=gliding
 if(shadowNow){
 key.target.position.copy(seat).multiplyScalar(focus)
 key.position.copy(key.target.position).add(V(-5,9,5))
 let r=9-6.42*focus
 Object.assign(key.shadow.camera,{left:-r,right:r,top:r+.61*focus,bottom:-r+.61*focus})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.normalBias=.014-.01*focus
 R.shadowMap.needsUpdate=true
 shadowDirty=false
 }
 const h=host.clientHeight
 const limit=Math.min(h,stage.clientHeight+Math.max(0,1-step(.65,.82,t))*340)
 R.setScissorTest(true);R.setScissor(0,(h-limit)/2,host.clientWidth,limit)
 if(hallDraw)hallDraw(dirty&&!freeCam);else R.render(S,C)
}
const spots=document.querySelector('#spots')
S.add(key.target);S.background=new T.Color(0x000000)
requestAnimationFrame(render)
// Review step: the hall again (no close-up), framed on the picked seats, which show their
// picked colour and their food.
let reviewSeats=null,tintMs=345,finalFrom=null
function reviewView(aspect){
 const ps=reviewSeats.map(id=>chairs.find(a=>a.userData.id===id)?.userData.home).filter(Boolean)
 if(!ps.length)return null
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y=0
 for(const p of ps){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);y+=p.y/ps.length}
 // Wide enough for the picked seats plus a seat either side; never tighter than ~2 seats.
 const width=Math.max(4.6,(x1-x0)+3.4,((z1-z0)+3.2)*aspect*1.1)
 return [(x0+x1)/2,y+1.45,(z0+z1)/2,0,.62,11,width*1.06,0,0,0,0]  // headroom for the seat tags
}
export function display(type,selected,unavailable,id,items=[],anim=-1,done,cart){
 let now=performance.now(),next=chairs.find(a=>a.userData.id===id)
 const wasReview=reviewSeats?.join()
 if(type==='review'){type='hall';reviewSeats=selected.slice()}else reviewSeats=null
 // Greying the other seats in or out is a slower, softer fade than a normal pick.
 tintMs=!!wasReview!==!!reviewSeats?900:345
 // Hall <-> review (both 'hall' here): blend the camera to the new framing.
 if(type==='hall'&&mode==='hall'&&wasReview!==reviewSeats?.join()&&current){from=current.slice();start=now;span=1.2}
 // Back to the hall the close-up chair stays where it is (its seat may have just been removed).
 let changed=type!==mode,shift=next&&active!==next&&type!=='hall'
 if(changed||shift&&mode!=='hall'){
 from=current?.slice();start=now;span=type==='hall'||mode==='hall'?1.39:type==='final'?.63:.9
 seatFrom.copy(seat);seatTo.copy((type==='hall'?active:next)?.userData.home||seat)
 if(mode==='hall'&&next)seatFrom.copy(seatTo)
 if(from&&mode==='final'){from[9]=0;from[3]=pi}
 if(type==='hall'&&mode==='final'){span=2.3;from[7]=0}
 }
 if(type!=='hall'&&next){active=next;markSeat(id)}
 if(mode==='hall'&&type==='hall'&&!current)start=now
 for(let a of chairs){
 let d=a.userData;d.btn=document.getElementById('s'+d.id)
 d.before=d.tint.clone()
 // Picked/taken colours hold through the close-up, so going back to the hall doesn't flash them.
 d.after=(type!=='final'?(selected.includes(d.id)?chosen:unavailable.includes(d.id)?taken:reviewSeats?muted:free):free).color
 if(!initialized)d.before.copy(d.after)
 tintStart=now
 }
 for(let i=0;i<4;i++){
 let g=treats[i]
 if(g.visible&&(!items[i]||type==='final'||shift)){
 g.userData.fromY=g.position.y
 g.userData.retire=now+380
 }else if(items[i]&&type!=='final')g.userData.retire=0
 }
 if(type!=='final')finalFrom=null
 if(type==='final'){
 delivered=false;onTicket=done
 // From the review's hall view: no close-up first; glide from here straight into the seat.
 finalFrom=hallFood&&mode==='hall'&&current?current.slice():null
 sequence=[1,3,2,0].filter(i=>items[i])
 arrival=sequence.length?2.16+(sequence.length-1)*1.02+(sequence.at(-1)===0?1.87:1.28):2.43
 for(const [j,i] of sequence.entries())treats[i].userData.time=now+2160+j*1020
 if(!hallFood)for(let a of chairs)if(a!==active)serve(a,cart[a.userData.id])
 if(finalFrom)arrival=0
 }else{
 for(let obj of saved)obj.removeFromParent()
 saved=[]
 // Seat step: the picked seats show the food ordered for them.
 if(type==='hall'&&cart&&!hallFood)for(let a of chairs)if(selected.includes(a.userData.id))serve(a,cart[a.userData.id])
 for(let i=0;i<4;i++)if(items[i]&&(anim===i||shift||!selectedItems[i]))treats[i].userData.time=now+(shift?310:0)
 }
 selectedItems=items.slice()
 // The cozy hall serves its own dishes (seatfood.js) on the close-up and the picked chairs.
 hallFood?.({type,from:mode,selected,id:active?.userData.id,items,cart,review:!!reviewSeats})
 mode=type;dirty=shadowDirty=true
}
// Put a resting copy of each ordered item on a hall chair (same spots as the close-up).
function serve(a,counts){
 if(!counts)return
 for(let i=0;i<4;i++)if(counts[i]){
 let copy=treats[i].clone()
 copy.visible=true;copy.scale.setScalar(1);copy.rotation.set(0,0,0);copy.position.y=treats[i].userData.h-(i===1?.195:0)
 if(i===0)copy.children.forEach(c=>{if(c.userData.size){c.scale.setScalar(c.userData.size);c.position.y=c.userData.base}})
 a.add(copy);saved.push(copy)
 if(i===2||i===3)for(let obj of [snackTray,smallPlate].slice(0,i===2?2:1)){if(saved.some(o=>o.parent===a&&o.userData.from===obj))continue;let tray=obj.clone();tray.visible=true;tray.userData.from=obj;a.add(tray);saved.push(tray)}
 }
}
// Menu pictures: each 3D food rendered once, at rest, into a small transparent image.
// Uses the hall's own renderer through an offscreen target (a second WebGL context is
// slow to create on iPhone), and is warmed in idle time right after the hall loads.
let thumbCache=null
export function foodThumbs(){
 if(thumbCache&&thumbCache.every(Boolean))return thumbCache
 const size=192,rt=new T.WebGLRenderTarget(size,size,{samples:4,colorSpace:T.SRGBColorSpace})
 const pixels=new Uint8Array(size*size*4),out=document.createElement('canvas');out.width=out.height=size
 const ctx=out.getContext('2d'),img=ctx.createImageData(size,size)
 const prev={target:R.getRenderTarget(),scissor:R.getScissorTest(),clear:R.getClearAlpha(),bg:null,exposure:R.toneMappingExposure}
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.01,20)
 const r={render(s,c){R.setRenderTarget(rt);R.setScissorTest(false);R.setClearColor(0,0);R.clear();R.render(s,c)}}
 sc.add(new T.HemisphereLight(0xfff4e8,0x40261c,1.5))
 const keyL=new T.DirectionalLight(0xfff0dc,2.6);keyL.position.set(-1.5,3,2.5);sc.add(keyL)
 const rim=new T.DirectionalLight(0xffc8a0,1.4);rim.position.set(2,1.5,-2);sc.add(rim)
 const box=new T.Box3(),centre=V(),ext=V()
 thumbCache=treats.map((g,i)=>{
  const c=g.clone();c.visible=true;c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.setScalar(1)
  if(i===0)c.children.forEach(k=>{if(k.userData.size){k.scale.setScalar(k.userData.size);k.position.y=k.userData.base}})
  sc.add(c);c.updateMatrixWorld(true)
  // Frame the food itself (the cake's model loads late: no picture until it's there).
  // Frame the food only (not its flat contact-shadow card); the cake model arrives later.
  box.makeEmpty();c.traverse(o=>{if(o.isMesh&&!o.material.transparent)box.expandByObject(o)})
  box.getCenter(centre);box.getSize(ext)
  if(i===2&&!g.userData.ready||box.isEmpty()){sc.remove(c);return thumbCache?.[i]||null}
  if(i===2){const p=smallPlate.clone();p.visible=true;p.position.set(0,-.015,0);c.add(p)}
  const d=Math.max(ext.x,ext.y*1.1,ext.z)/(2*Math.tan(14*pi/180))*1.18
  cam.position.set(centre.x+d*.42,centre.y+d*.42,centre.z+d*.8);cam.lookAt(centre)
  r.render(sc,cam)
  R.readRenderTargetPixels(rt,0,0,size,size,pixels)
  for(let y=0;y<size;y++)img.data.set(pixels.subarray((size-1-y)*size*4,(size-y)*size*4),y*size*4)  // flip
  ctx.putImageData(img,0,0)
  const url=out.toDataURL('image/png')
  sc.remove(c);return url
 })
 R.setRenderTarget(prev.target);R.setScissorTest(prev.scissor);R.setClearColor(0,prev.clear)
 rt.dispose();dirty=true
 return thumbCache
}
export function skip(){if(mode==='final'&&!delivered){start=performance.now()-(arrival+6.6)*1000;for(let g of treats)g.userData.time=-10000;dirty=shadowDirty=true}}
export function pick(e){let b=host.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},C);return ray.intersectObjects(chairs.flatMap(c=>c.userData.parts),false)[0]?.object.parent.userData.id}
