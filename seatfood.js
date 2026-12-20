// Food on the seats, from the "Hall Service" redesign (Codex): procedural snacks (snacks.js)
// served onto the recliner. The first dish sits on the right arm's swivel table; each further
// dish widens a dark, gilt-edged tray across the lap; the lemonade stands in the left
// cupholder. Dishes drop in with a little arc and bounce, the popcorn pours in kernel by kernel.
// Used for the close-up chair (animated) and for every picked hall chair (at rest).
// Positions are in the chair's local frame; the redesign's chair had arms at x=.6695, ours
// are wider (armX passed in), so the right-hand positions shift by the difference.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {createSnacks} from './snacks.js'

// The app's menu order (popcorn, lemon drink, cake, burger) -> snacks.js model order
// (popcorn, lemonade, burger, cake).
export const modelOf=[0,1,3,2]
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x)
const smooth=(a,b,x)=>ease(clamp((x-a)/(b-a)))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const SERVE=710

export function seatFood(armX){
 const {models,poses,kernels}=createSnacks()
 const dx=armX-.6695
 const materials=[new T.MeshStandardMaterial({color:0x151218,roughness:.43}),new T.MeshStandardMaterial({color:0xb8824b,roughness:.32,metalness:.7})]
 const shadow=(()=>{
  const c=document.createElement('canvas');c.width=c.height=64
  const x=c.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,32)
  g.addColorStop(0,'#000c');g.addColorStop(.64,'#0007');g.addColorStop(1,'#0000')
  x.fillStyle=g;x.fillRect(0,0,64,64)
  return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
 })()
 const trayGeometry=new RoundedBoxGeometry(1,.03,.454,2,.014),edgeGeometry=new T.BoxGeometry(1,.004,.004),plane=new T.PlaneGeometry(1,1)
 const orders=[],pin=new T.Object3D()

 function order(parent){
  const root=new T.Group();parent.add(root)
  const leaf=new T.Mesh(trayGeometry,materials[0]),edge=new T.Mesh(edgeGeometry,materials[1])
  leaf.receiveShadow=leaf.castShadow=true;leaf.visible=edge.visible=false
  root.add(leaf,edge)
  const o={root,leaf,edge,slots:[],objects:[],width:0,want:0,from:0,queue:0,settled:true}
  orders.push(o);return o
 }
 function portion(o,i){
  const obj=models[i].clone(true),contact=new T.Mesh(plane,shadow)
  contact.rotation.x=-Math.PI/2;contact.position.y=.002;contact.scale.setScalar([.36,.18,.46,.42][i])
  obj.add(contact);obj.visible=false;o.root.add(obj)
  const p={obj,progress:0,start:-1,from:0,to:0,i,contact,x:0,fromX:0,toX:0,moveAt:0}
  if(i===0)p.corn=obj.children[kernels.parent.children.indexOf(kernels)]
  return p
 }
 function layout(o,now,instant){
  const types=o.slots.filter(i=>i!==1)
  o.want=Math.max(0,(types.length-1)*.441)
  o.start=now;o.from=instant?o.want:o.width;o.settled=false
  for(const i of o.slots){
   const p=o.objects[i]
   p.fromX=instant?null:p.x;p.moveAt=now
   p.toX=i===1?-armX:.6015+dx-.441*types.indexOf(i)
   if(instant||!p.progress)p.x=p.fromX=p.toX
  }
 }
 // Make the order hold exactly these dishes (snacks.js indices). animate=false: at rest now.
 function set(o,want,animate){
  const now=performance.now()
  let changed=false
  for(let i=0;i<4;i++){
   const has=o.slots.includes(i),on=want.includes(i)
   if(has===on)continue
   changed=true
   const p=o.objects[i]??=portion(o,i)
   p.from=animate?p.progress:(on?1:0);p.to=on?1:0
   if(on){o.slots.push(i);p.start=animate?Math.max(now,o.queue):-1e9;if(animate)o.queue=p.start+390;p.pourTime=animate?undefined:p.start}
   else{o.slots.splice(o.slots.indexOf(i),1);p.start=animate?now:-1e9;if(!o.slots.length)o.queue=now}
   if(!animate){p.progress=p.to;if(p.corn)pour(p,9)}
  }
  if(changed)layout(o,now,!animate)
 }
 function pour(p,u){
  const corn=p.corn
  for(let j=0;j<poses.length;j++){
   const {o,y,s,rx,delay}=poses[j],a=clamp((u-delay)/.39)
   pin.position.copy(o.position);pin.rotation.copy(o.rotation);pin.rotation.x=rx+(1-a)*5.5
   pin.position.y=y+.49*(1-a*a)+.027*Math.sin(Math.PI*clamp((u-delay-.39)/.14))
   pin.scale.setScalar(s*smooth(0,.35,a));pin.updateMatrix();corn.setMatrixAt(j,pin.matrix)
  }
  corn.instanceMatrix.needsUpdate=true
 }
 // Advance every order; true while anything is still moving.
 function frame(now){
  let moving=false
  for(const o of orders){
   if(o.settled)continue
   const dt=reduced?10:(now-o.start)/1000
   const f=o.from===o.want?1:smooth(o.want<o.from?.29:0,.56,dt)
   o.width=o.from+(o.want-o.from)*f
   o.leaf.visible=o.edge.visible=o.width>.03
   if(o.leaf.visible){
    o.leaf.scale.x=o.edge.scale.x=Math.max(.001,o.width-.022)
    o.leaf.position.set(.345+dx-o.width/2,1.19,.13)
    o.edge.position.set(o.leaf.position.x,1.188,.358)
   }
   if(f<1)moving=true
   let busy=false
   for(const p of o.objects){
    if(!p)continue
    const sec=reduced?10:(now-p.start)/1000,d=p.to?SERVE/1000:.34
    const t=smooth(0,d,sec)
    p.progress=p.from+(p.to-p.from)*t
    if(t<1)busy=true
    const m=p.obj,u=p.progress
    m.visible=u>0
    if(!m.visible)continue
    p.x=p.fromX===null?p.toX:p.fromX+(p.toX-p.fromX)*smooth(.12,.54,reduced?1:(now-p.moveAt)/1000)
    const rest=p.i===1?1.079-.2:1.208
    const bounce=p.to?.022*Math.sin(Math.PI*clamp((sec-d)/.16)):0
    const fall=(1-u)*(.57+.36*u)+bounce
    m.position.set(p.i===1?p.x:p.x-.085*Math.sin(Math.PI*u),rest+fall,p.i===1?.457:.154+.062*Math.sin(Math.PI*u))
    m.rotation.set(.052*Math.sin(Math.PI*u),-.49*(1-u),.07*Math.sin(2*Math.PI*u))
    m.scale.setScalar(smooth(0,.42,u))
    p.contact.visible=p.i!==1&&fall<.028
    if(p.to&&sec<d+.18)busy=true
    if(p.i===0&&p.to&&p.pourTime!==p.start){
     pour(p,sec-.17)
     if(sec>1.61)p.pourTime=p.start;else busy=true
    }
   }
   if(busy)moving=true
   else if(f>=1)o.settled=true
  }
  return moving
 }
 // One of each dish, for compiling their shaders ahead of the first serve.
 const sampler=()=>{const g=new T.Group();models.forEach(m=>g.add(m.clone(true)));return g}
 return {order,set,frame,sampler}
}
