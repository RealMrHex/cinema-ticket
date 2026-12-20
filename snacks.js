import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

const pi=Math.PI,tau=2*pi
const vec=(...a)=>new T.Vector3(...a)
const mat=(color,roughness=.55,opts={})=>new T.MeshStandardMaterial({color,roughness,...opts})
let seed=31415
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function canvasMap(draw,w=512,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const x=c.getContext('2d');draw(x,w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const speckle=canvasMap((x,n)=>{
 const img=x.createImageData(n,n)
 for(let i=0;i<img.data.length;i+=4){
 const v=255*random();img.data.set([v,v,v,255],i)
 }
 x.putImageData(img,0,0)
},256)
speckle.colorSpace=T.NoColorSpace
function piece(parent,geo,m,x=0,y=0,z=0){
 const o=new T.Mesh(geo,m);parent.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o
}
const cylinder=(p,m,y,r,h,top=r)=>piece(p,new T.CylinderGeometry(top,r,h,64),m,0,y,0)
const ring=(p,m,y,r,t)=>{const a=piece(p,new T.TorusGeometry(r,t,8,64),m,0,y,0);a.rotation.x=pi/2;return a}
const porcelain=mat(0xffefd7,.29),gilt=mat(0xe4b365,.31,{metalness:.59})
function plate(p,r){
 const path=[[0,.001],[.82,.001],[.98,.009],[1,.018],[.99,.022],[.94,.022],[.8,.012],[0,.012]]
 piece(p,new T.LatheGeometry(path.map(([x,y])=>new T.Vector2(x*r,y)),64),porcelain)
 ring(p,gilt,.022,r*.948,.0018)
}
function printCup(kind){
 const corn=kind==='corn'
 const map=canvasMap((x,w,h)=>{
 x.fillStyle=corn?'#fff5d5':'#123f33';x.fillRect(0,0,w,h)
 if(corn){
 x.fillStyle='#b91621'
 for(let i=0;i<24;i+=2)x.fillRect(i*w/24,0,w/24,h)
 }else{
 for(let i=0;i<140;i++){
 const a=random()*w,b=random()*h
 x.strokeStyle=i%2?'#285740':'#21654f';x.lineWidth=3
 x.beginPath();x.arc(a,b,24+random()*43,0,tau);x.stroke()
 }
 }
 for(const x0 of [w/4,3*w/4]){
 x.save();x.translate(x0,h*.53)
 x.fillStyle=corn?'#870f19':'#102f28';x.strokeStyle='#ffda8b';x.lineWidth=6
 x.beginPath();x.ellipse(0,0,155,108,0,0,tau);x.fill();x.stroke()
 x.textAlign='center';x.fillStyle='#fff4c9';x.font='bold 72px Georgia';x.fillText('LOGE',0,10)
 x.font='bold 22px Arial';x.fillText(corn?'P O P C O R N':'L E M O N',0,55)
 x.restore()
 }
 },1536,512)
 return mat(0xffffff,.48,{map,bumpMap:speckle,bumpScale:.0003})
}
function popcorn(){
 const food=new T.Group()
 piece(food,new T.CylinderGeometry(.194,.134,.313,96,1,true),printCup('corn'),0,.158,0).rotation.y=-1.38
 ring(food,porcelain,.315,.194,.006);ring(food,porcelain,.007,.135,.004)
 cylinder(food,mat(0xbe712b),.287,.181,.009)
 // Three lobes and a toasted centre per kernel. Batch all kernels into one draw.
 const lumps=[]
 for(const [x,y,z,s] of [[-.35,0,0,.71],[.31,.1,-.28,.72],[.13,.14,.42,.64],[0,-.35,.1,.51]]){
 const geo=new T.IcosahedronGeometry(s,1),v=geo.attributes.position
 const col=[]
 for(let i=0;i<v.count;i++){
 let a=v.getX(i),b=v.getY(i),c=v.getZ(i),k=1+.18*Math.cos(8*a)*Math.sin(7*c+2*b)
 v.setXYZ(i,x+a*k,y+b*k,z+c*k)
 let t=Math.max(0,Math.min(1,.5+.25*b+.27*k+.21*Math.sin(a*8+c)))
 col.push(.74+.26*t,.24+.69*t,.047+.62*t*t)
 }
 geo.deleteAttribute('normal');geo.deleteAttribute('uv');geo.setAttribute('color',new T.Float32BufferAttribute(col,3));lumps.push(geo)
 }
 const kernel=mergeVertices(mergeGeometries(lumps),.001);kernel.computeVertexNormals()
 const kernels=new T.InstancedMesh(kernel,mat(0xffffff,.78,{vertexColors:true}),105)
 const poses=[]
 for(let i=0;i<105;i++){
 const a=i*2.39996,r=.171*Math.sqrt((i%38+.5)/38),layer=Math.floor(i/38)
 const o=new T.Object3D()
 o.position.set(Math.sin(a)*r,.299+layer*.049+.065*(1-r/.18)+.017*random(),Math.cos(a)*r)
 o.rotation.set(random()*6,random()*6,random()*6);o.scale.setScalar(.028+random()*.011);o.updateMatrix()
 kernels.setColorAt(i,new T.Color().setRGB(1,.79+random()*.21,.55+random()*.45).multiplyScalar(.64+layer*.19))
 poses.push({o,y:o.position.y,s:o.scale.x,rx:o.rotation.x,delay:.18+.0054*i+random()*.18})
 kernels.setMatrixAt(i,o.matrix)
 }
 kernels.castShadow=kernels.receiveShadow=true;kernels.frustumCulled=false;food.add(kernels)
 return {food,kernels,poses}
}
function lemonade(){
 const food=new T.Group()
 piece(food,new T.CylinderGeometry(.129,.074,.356,80,1,true),printCup('lemon'),0,.181,0).rotation.y=-1.38
 ring(food,porcelain,.352,.129,.004);ring(food,gilt,.332,.126,.002)
 const top=mat(0xf9eed5,.33)
 cylinder(food,top,.365,.139,.022,.14);cylinder(food,top,.383,.132,.02,.119)
 ring(food,porcelain,.392,.11,.004)
 ring(food,mat(0x291e15),.395,.018,.002)
 const straw=new T.CatmullRomCurve3([vec(0,.393,0),vec(0,.51,0),vec(.01,.535,0),vec(.1,.575,.025)])
 piece(food,new T.TubeGeometry(straw,36,.0115,16,false),mat(0xeab047,.44))
 for(let i=0;i<6;i++)ring(food,porcelain,.461+.007*i,.0115,.0017)
 const hole=piece(food,new T.CircleGeometry(.009,16),mat(0x291508),.1,.575,.025)
 hole.quaternion.setFromUnitVectors(vec(0,0,1),straw.getTangent(1))
 const lemon=mat(0xffffff,.41,{map:canvasMap((x,n)=>{
 x.translate(n/2,n/2);x.fillStyle='#fff4ae';x.fillRect(-n/2,-n/2,n,n)
 for(let i=0;i<10;i++){
 x.rotate(tau/10);x.fillStyle=i%2?'#ffcd2d':'#ffe65b'
 x.beginPath();x.moveTo(12,2);x.arc(0,0,n*.433,.025,.59);x.fill()
 }
 },256)})
 const slice=piece(food,new T.CylinderGeometry(.068,.068,.017,48),[mat(0xffba04),lemon,lemon],-.092,.405,.034)
 slice.rotation.set(1.11,-.15,-.5)
 return food
}
function burger(){
 const food=new T.Group();plate(food,.217)
 const tint=mat(0xffffff,.6,{vertexColors:true,bumpMap:speckle,bumpScale:.0026})
 const meat=mat(0x582418,.61,{bumpMap:speckle,bumpScale:.009})
 function layer(m,y,r,h,ripple=0,bun=false,cap=false){
 const geo=new T.SphereGeometry(1,72,32),p=geo.attributes.position,cols=[]
 for(let j=0;j<p.count;j++){
 let x=p.getX(j),z=p.getZ(j),v=p.getY(j),a=Math.atan2(z,x)
 const noise=.42*Math.sin(13*a+3*v)+.38*Math.cos(17*a-5*v)+.32*Math.sin(37*a+10*v)
 const b=Math.hypot(x,z),d=r+ripple*noise
 const height=cap&&v<0?.12*h:h
 p.setXYZ(j,x*d,Math.sign(v)*height*Math.abs(v)**(cap&&v>0?.89:.43)+b*ripple*noise,z*d)
 if(bun){
 const k=Math.max(0,Math.min(1,.15+.84*(cap?v:-v)+.15*noise))
 const c=new T.Color(0xffbb60).lerp(new T.Color(0x9c390d),k).multiplyScalar(.79+.19*random())
 cols.push(c.r,c.g,c.b)
 }
 }
 if(bun)geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 geo.computeVertexNormals();return piece(food,geo,m,0,y,0)
 }
 layer(tint,.054,.179,.039,.004,true)
 layer(mat(0xf3c28b),.093,.167,.008,.003)
 for(let i=0;i<3;i++)layer(mat([0x66931f,0x82ac2e,0x4e851c][i],.46),.107+i*.007,.174,.008,.026).rotation.y=i*.72
 layer(meat,.152,.181,.038,.011)
 const cheese=new T.PlaneGeometry(.315,.308,24,24),a=cheese.attributes.position
 for(let j=0;j<a.count;j++){
 let u=a.getX(j),w=a.getY(j)
 a.setZ(j,-.036*Math.pow(Math.max(0,Math.hypot(u,w)-.164)/.058,1.63)+.004*Math.sin(31*u+7*w))
 }
 piece(food,cheese,mat(0xffb52b,.35,{side:T.DoubleSide}),0,.195,0).rotation.set(-pi/2,0,.48)
 layer(mat(0xd52b15,.31),.204,.166,.017,.005)
 for(let i=0;i<3;i++){
 const onion=ring(food,mat(0xeebed0,.43),.221+i*.004,.088,.009)
 onion.position.x=.062*Math.cos(tau*i/3);onion.position.z=.062*Math.sin(tau*i/3)
 }
 layer(tint,.246,.184,.104,.0011,true,true)
 const seeds=[]
 for(let i=0;i<86;i++){
 const r=Math.sqrt(random())*.171,a=random()*tau
 const y=.246+.104*(1-(r/.184)**2)**.445
 const seed=new T.SphereGeometry(.0057,7,5)
 seed.scale(.56,.39,1.2);seed.rotateY(random()*pi);seed.rotateZ(-.62*r/.17);seed.translate(r,y+.0008,0);seed.rotateY(a);seeds.push(seed)
 }
 piece(food,mergeGeometries(seeds),mat(0xffe6ab,.69))
 return food
}
// A single cut from a 36-degree sector, facing the guest.
function cakeSlice(){
 const food=new T.Group();plate(food,.203)
 const slice=new T.Group();food.add(slice);slice.rotation.y=-.35
 const crumb=canvasMap((x,n)=>{
   x.fillStyle='#65301e';x.fillRect(0,0,n,n)
   for(let i=0;i<11500;i++){
     x.fillStyle=['#311014','#481811','#a96838','#97502c','#411910'][i%5]
     x.beginPath();x.arc(random()*n,random()*n,random()*2.2,0,tau);x.fill()
   }
 },256)
 crumb.wrapS=crumb.wrapT=T.RepeatWrapping;crumb.repeat.set(5,5)
 const sponge=mat(0xffffff,.82,{map:crumb,bumpMap:crumb,bumpScale:.0018})
 const cream=mat(0xffe6c6,.64,{bumpMap:speckle,bumpScale:.0004})
 const ganache=mat(0x44160d,.29)
 const shape=new T.Shape()
 shape.moveTo(-.175,0);shape.lineTo(-.175+.329*Math.cos(pi/10),-.329*Math.sin(pi/10));shape.absarc(-.175,0,.329,-pi/10,pi/10,false);shape.closePath()
 function slab(y,h,r=.0013){
   const geo=new T.ExtrudeGeometry(shape,{depth:h-2*r,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:12})
   geo.rotateX(-pi/2);geo.translate(0,y+r,0)
   return geo
 }
 const layers=[],filling=[]
 for(let i=0;i<3;i++){
   layers.push(slab(.012+.054*i,.038))
   if(i<2)filling.push(slab(.050+.054*i,.016))
 }
 piece(slice,mergeGeometries(layers),sponge)
 piece(slice,mergeGeometries(filling),cream)
 piece(slice,slab(.158,.018,.004),ganache)
 // Fluted chantilly rosette and a fresh berry, with seeds on the skin.
 const swirl=new T.SphereGeometry(1,56,22),v=swirl.attributes.position
 for(let j=0;j<v.count;j++){
   let x=v.getX(j),y=v.getY(j),z=v.getZ(j)
   const r=.056*(1-.29*y)*(1+.13*Math.cos(8*Math.atan2(z,x)+4*y))
   v.setXYZ(j,x*r,.036*y,z*r)
 }
 swirl.computeVertexNormals()
 piece(slice,swirl,cream,.079,.194,0)
 const berry=new T.Group();slice.add(berry)
 berry.rotation.z=.84;berry.position.set(.079,.247,0)
 const skin=new T.SphereGeometry(1,48,32),p=skin.attributes.position
 for(let j=0;j<p.count;j++){
   const y=p.getY(j),r=.041*(1+.35*y)
   p.setXYZ(j,p.getX(j)*r,y*.055,p.getZ(j)*r)
 }
 skin.computeVertexNormals()
 piece(berry,skin,mat(0xd41414,.34,{bumpMap:speckle,bumpScale:.00075}))
 const seeds=[],greens=[]
 for(let j=0;j<80;j++){
   const y=(j+.5)/40-1,r=.041*(1+.35*y)*Math.sqrt(1-y*y)
   const g=new T.SphereGeometry(.0017,5,4);g.scale(.6,1.3,.77)
   g.translate(r,y*.055,0);g.rotateY(2.39996*j);seeds.push(g)
 }
 piece(berry,mergeGeometries(seeds),mat(0xfac25c,.66))
 for(let i=0;i<7;i++){
   const g=new T.SphereGeometry(.025,9,6)
   g.scale(1,.08,.32);g.rotateZ(-.43);g.translate(.016,.049,0);g.rotateY(i*tau/7);greens.push(g)
 }
 piece(berry,mergeGeometries(greens),mat(0x43812c))
 const flakes=[]
 for(let i=0;i<34;i++){
   const x=random()*.255-.133,z=(random()-.5)*(x+.158)*.48
   const g=new T.BoxGeometry(.012,.002,.006);g.rotateY(random()*pi);g.rotateX(random()*.8)
   g.translate(x,.178,z);flakes.push(g)
 }
 piece(slice,mergeGeometries(flakes),mat(0xd6974a,.39,{metalness:.27}))
 return food
}
export function createSnacks(){
 const {food:pop,kernels,poses}=popcorn()
 return {models:[pop,lemonade(),burger(),cakeSlice()],kernels,poses}
}
