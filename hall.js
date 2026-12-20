// Free-fly view of the cinema hall (hall.html). Reuses the hall from room.js and
// takes over its camera: drag to look, WASD/arrows to move, Space/E up, Q/C down,
// Shift for speed, wheel to dolly. On touch: joystick to move, ▲▼ to rise/sink,
// drag anywhere else to look.
import {display,freeCamera} from './room.js'
import './hallfx.js'

// Reset returns to the booking overview: 19 units out from (0, 1.2, .34), tilted .81 rad down.
const HOME={x:0,y:1.2+19*Math.sin(.81),z:.34+19*Math.cos(.81),yaw:0,pitch:-.81}
const cam=innerWidth>innerHeight?{x:-4.13,y:2.135,z:7.18,yaw:-.519,pitch:-.107}:{x:.813,y:1.84,z:6.66,yaw:0,pitch:-.121}
// Live camera state, readable from the console (hallCam) when tuning the hall.
window.hallCam=cam
const keys=new Set()
let look=null,move={x:0,y:0},lift=0,last=0,dolly=0

display('hall',[],[],'',[],-1)
freeCamera((C,now)=>{
 const dt=Math.min(.05,last?(now-last)/1000:0);last=now
 const fast=keys.has('ShiftLeft')||keys.has('ShiftRight')?3:1,speed=4*fast
 // Keyboard axes, merged with the touch joystick.
 let f=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-move.y
 let r=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+move.x
 let u=(keys.has('Space')||keys.has('KeyE')?1:0)-(keys.has('KeyQ')||keys.has('KeyC')?1:0)+lift
 // Move along where the camera looks (including up/down), strafe flat.
 const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch)
 const step=speed*dt
 cam.x+=(-sy*cp*f+cy*r)*step
 cam.y+=(sp*f+u)*step
 cam.z+=(-cy*cp*f-sy*r)*step
 // Wheel: eased dolly forward/back.
 if(Math.abs(dolly)>.001){const d=dolly*.2;dolly-=d;cam.x+=-sy*cp*d;cam.y+=sp*d;cam.z+=-cy*cp*d}
 const overview=Math.min(1,Math.max(0,(cam.y-7)/6))
 C.fov=60+overview*(2*Math.atan(12.95/(38*Math.min(1,C.aspect)))*180/Math.PI-60)
 C.position.set(cam.x,cam.y,cam.z)
 C.rotation.order='YXZ';C.rotation.set(cam.pitch,cam.yaw,0)
})

// Look: drag on the view (mouse or one finger).
const stage=document.querySelector('#stage')
stage.addEventListener('pointerdown',e=>{look={id:e.pointerId,x:e.clientX,y:e.clientY};grab(stage,e)})
stage.addEventListener('pointermove',e=>{
 if(!look||e.pointerId!==look.id)return
 const k=e.pointerType==='touch'?.006:.004
 cam.yaw-=(e.clientX-look.x)*k
 cam.pitch=Math.max(-1.5,Math.min(1.5,cam.pitch-(e.clientY-look.y)*k))
 look.x=e.clientX;look.y=e.clientY
})
for(const t of ['pointerup','pointercancel'])stage.addEventListener(t,e=>{if(look&&e.pointerId===look.id)look=null})
stage.addEventListener('wheel',e=>{e.preventDefault();dolly+=-e.deltaY*.01},{passive:false})

addEventListener('keydown',e=>{keys.add(e.code);if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>keys.clear())

// Touch joystick: the knob follows the finger up to the pad's edge; its offset is the move axis.
const pad=document.querySelector('#pad'),knob=pad.querySelector('i')
let padId=null
// Capture a pointer if the browser allows it (it refuses ones that are already gone).
const grab=(el,e)=>{try{el.setPointerCapture(e.pointerId)}catch{}}
const setKnob=(x,y)=>{knob.style.transform='translate('+x+'px,'+y+'px)'}
pad.addEventListener('pointerdown',e=>{padId=e.pointerId;padMove(e);grab(pad,e)})
pad.addEventListener('pointermove',e=>{if(e.pointerId===padId)padMove(e)})
for(const t of ['pointerup','pointercancel'])pad.addEventListener(t,e=>{if(e.pointerId!==padId)return;padId=null;move={x:0,y:0};setKnob(0,0)})
function padMove(e){
 const b=pad.getBoundingClientRect(),R=b.width/2
 let x=e.clientX-b.left-R,y=e.clientY-b.top-R
 const d=Math.hypot(x,y),max=R-25
 if(d>max){x*=max/d;y*=max/d}
 setKnob(x,y);move={x:x/max,y:y/max}
}
// Rise/sink buttons: held down.
for(const [id,v] of [['up',1],['down',-1]]){
 const b=document.getElementById(id)
 b.addEventListener('pointerdown',e=>{lift=v;grab(b,e)})
 for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{if(lift===v)lift=0})
}

document.querySelector('#reset').onclick=()=>{Object.assign(cam,HOME);dolly=0}
