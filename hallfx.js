// Photoreal "cozy" hall, used by the booking app's seat step and the free-camera page
// (hall.html). Textures: ambientCG, CC0 (see licenses/ambientCG-CC0.txt).
//
// Look targets (real VIP-hall photos): coral-red leather recliners with a soft satin shine,
// quilted caramel-gold wall panels between back-lit amber onyx pillars and LED strips, a
// charcoal carpet with white zig-zag lines, a warm wood ceiling with round downlights, warm
// even light, and a filmic finish (tone mapping, AO, bloom, light grain).
import {hallPage} from './room.js'
import {seatFood,modelOf} from './seatfood.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js'
import {FXAAShader} from 'three/addons/shaders/FXAAShader.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

let composer,finish,bloom,ao,aa
// While the scene animates, skip ambient occlusion (a second full pass over ~0.8M
// triangles); fade it back in over ~0.35 s once the scene is still.
let aoMix=1,lastDraw=0
// Close-up chair materials and how far the camera is from it (see syncSeats).
const heroDye=[];let heroFocus=1
// Delete hatching (هاشور) on the close-up chair: thin red lines drifting over the dimmed
// chair with a red rim; faded in and out by 'amount'.
let seatMenu=null,onFood=()=>{},heroClear=0
// The close-up recliner rendered once to a small transparent picture (delete panel).
let seatPicUrl=null
function seatPic(){
 if(seatPicUrl||!hatchMat)return seatPicUrl
 const {T,R}=H,size=192,rt=new T.WebGLRenderTarget(size,size,{samples:4,colorSpace:T.SRGBColorSpace})
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.05,30),g=new T.Group()
 for(const o of H.hero.children)if(o.isMesh&&o.visible&&o.material!==hatchMat&&o!==H.badge){const c=o.clone();c.matrixAutoUpdate=o.matrixAutoUpdate;g.add(c)}
 sc.add(g,new T.HemisphereLight(0xfff4e8,0x40261c,1.6))
 const k=new T.DirectionalLight(0xfff0dc,2.8);k.position.set(1.6,3,3);sc.add(k)
 const r=new T.DirectionalLight(0xffc8a0,1.3);r.position.set(-2,1.5,-2);sc.add(r)
 g.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),e=box.getSize(new T.Vector3())
 const d=Math.max(e.x,e.y,e.z)/(2*Math.tan(13*Math.PI/180))*1.05
 cam.position.set(c.x+d*.5,c.y+d*.32,c.z+d*.8);cam.lookAt(c)
 const prev=R.getRenderTarget(),alpha=R.getClearAlpha(),col=R.getClearColor(new T.Color())
 R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(sc,cam)
 const px=new Uint8Array(size*size*4);R.readRenderTargetPixels(rt,0,0,size,size,px)
 R.setRenderTarget(prev);R.setClearColor(col,alpha);rt.dispose()
 const cv=document.createElement('canvas');cv.width=cv.height=size
 const x=cv.getContext('2d'),img=x.createImageData(size,size)
 for(let y=0;y<size;y++)img.data.set(px.subarray((size-1-y)*size*4,(size-y)*size*4),y*size*4)
 x.putImageData(img,0,0);seatPicUrl=cv.toDataURL('image/png');H.redraw()
 return seatPicUrl
}
const hatchParts=[];let hatchMat=null,hatchSeat=null,hallHatchGroup=null  // made in the close-up block (needs T from the hall)
let hatchOn=false,hatchT=0,hatchGoal=0,hatchFrom=0,hatchAt=0
function hatchFrame(dt){
 if(!hatchMat)return false
 const u=hatchMat.uniforms,target=hatchOn?1:0
 if(u.amount.value===target&&!hatchOn)return false
 // Time-based eased fade (not per-frame steps, which jump when frames are sparse).
 if(hatchGoal!==target){hatchGoal=target;hatchFrom=u.amount.value;hatchAt=performance.now()}
 const t=Math.min(1,(performance.now()-hatchAt)/(target?700:420)),e=t*t*(3-2*t)
 u.amount.value=hatchFrom+(target-hatchFrom)*e
 u.time.value+=dt
 const show=u.amount.value>0
 if(hatchSeat){hallHatchGroup.matrix.copy(hatchSeat.matrix);hallHatchGroup.updateMatrixWorld(true)}
 const host=hatchSeat?hallHatchGroup:hatchParts[0]?.parent;if(host)u.heroInv.value.copy(host.matrixWorld).invert()
 hallHatchGroup.visible=show&&!!hatchSeat;u.far.value=hatchSeat?1:0
 for(const h of hatchParts)h.visible=show&&!hatchSeat
 return true
}
function draw(moving){
 syncSeats()
 const now=performance.now(),dt=Math.min(.1,(now-lastDraw)/1000);lastDraw=now
 // The stripes keep the ambient shading on (dropping it at once would pop the whole view).
 if(hatchFrame(dt))H.again()
 if(seatMenu?.frame(now)){H.redraw();moving=true}
 if(tagFrame())H.redraw()
 if(!composer)return H.R.render(H.S,H.C)
 aoMix=moving?0:Math.min(1,aoMix+dt/.35)
 if(!moving&&aoMix<1)H.again()
 const allowed=aoAllowed
 ao.enabled=allowed&&aoMix>0;ao.blendIntensity=aoBase*aoMix
 composer.render()
}
let aoAllowed=true,aoBase=.55
const H=hallPage({after,draw,hatch:(on,id)=>{hatchOn=on;if(on)hatchSeat=id?seats.find(c=>c.userData.id===id)||null:null;H.again()},food:s=>onFood(s),seatPic:()=>seatPic()})
const {T,S,R,C,room}=H

// ---------- textures ----------
const src=k=>typeof hallMaps==='undefined'?'textures/'+k+'.jpg':hallMaps[k]
const loader=new T.TextureLoader(),maxAniso=R.capabilities.getMaxAnisotropy()
function load(name,{color=false,grey=false}={}){
 const t=loader.load(src(name),tex=>{
  // Retain the scan luminance independently of the dye.
  if(grey){const i=tex.image,c=document.createElement('canvas');c.width=i.width;c.height=i.height
   const x=c.getContext('2d');x.filter='grayscale(1)';x.drawImage(i,0,0);tex.image=c;tex.needsUpdate=true}
  H.redraw()})
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,maxAniso)
 if(color)t.colorSpace=T.SRGBColorSpace
 return t
}
const tx={
 leather:load('leather_color',{color:true,grey:true}),leatherN:load('leather_normal'),leatherR:load('leather_rough'),
 carpetN:load('carpet_normal'),carpetR:load('carpet_rough'),
 wall:load('wall_color',{color:true,grey:true}),wallN:load('wall_normal'),
 onyx:load('onyx_color',{color:true}),
}
// Carpet: the CC0 carpet's fibres in grey, with the photos' white zig-zag line pattern on top.
tx.carpet=loader.load(src('carpet_color'),t=>{
 const n=1024,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d')
 x.filter='grayscale(1) brightness(.76) contrast(1.12)';x.drawImage(t.image,0,0,n,n);x.filter='none'
 // Columns of parallel diagonals, flipping direction each column (herringbone).
 const cols=4,cw=n/cols,gap=n/10
 x.lineWidth=4;x.lineCap='square'
 for(let k=0;k<cols;k++){x.save();x.beginPath();x.rect(k*cw,0,cw,n);x.clip()
  const d=k%2?1:-1
  for(let y=-n;y<2*n;y+=gap){const a=.37+.21*((y/gap*7+k*3)%5)/5
   x.strokeStyle='rgba(235,238,240,'+a+')';x.beginPath();x.moveTo(k*cw,y);x.lineTo(k*cw+cw,y+d*cw);x.stroke()}
  x.restore()}
 // Fibre noise back over the lines so they read as woven, not painted.
 const img=x.getImageData(0,0,n,n),p=img.data
 for(let i=0;i<p.length;i+=4){const r=(Math.random()-.5)*38;p[i]+=r;p[i+1]+=r;p[i+2]+=r}
 x.putImageData(img,0,0);t.image=c;t.needsUpdate=true;H.redraw()
})
tx.carpet.wrapS=tx.carpet.wrapT=T.RepeatWrapping;tx.carpet.colorSpace=T.SRGBColorSpace;tx.carpet.anisotropy=Math.min(8,maxAniso)
// Set repeat on the loader texture itself so its onload updates the GPU upload.
const tiled=(t,x,y)=>{t.repeat.set(x,y);return t}

// Box faces map 0..1 across their full size. Rescale every face's UVs to metres so one
// tiling fits boxes of any size (top/bottom: x,z; sides: z,y; front/back: x,y).
function metreUVs(mesh,tile){
 const g=mesh.geometry.clone(),p=g.parameters||{},uv=g.attributes.uv,n=g.attributes.normal
 const w=(p.width||1)/tile,h=(p.height||1)/tile,d=(p.depth||1)/tile
 for(let i=0;i<uv.count;i++){
  const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i))
  const [su,sv]=ay>.5?[w,d]:ax>.5?[d,h]:[w,h]
  uv.setXY(i,uv.getX(i)*su,uv.getY(i)*sv)
 }
 mesh.geometry=g
}

// ---------- floor: dark carpet, tiled in metres ----------
const floor=H.floor
Object.assign(floor,{map:tiled(tx.carpet,1,1),normalMap:tiled(tx.carpetN,1,1),roughnessMap:tiled(tx.carpetR,1,1),bumpMap:null,roughness:1})
floor.color.set(0xc8bcb2);floor.normalScale.set(.47,.47);floor.needsUpdate=true
room.traverse(o=>{if(o.isMesh&&o.material===floor)metreUVs(o,2.4)})

// ---------- walls: quilted caramel panels, onyx pillars ----------
// Quilting: a diamond tuft pattern drawn as a normal map (puffed cushions, pinched buttons).
const quilt=(()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),img=x.createImageData(n,n)
 const hgt=(u,v)=>{const a=Math.abs(Math.sin(Math.PI*(u+v)*2)),b=Math.abs(Math.sin(Math.PI*(u-v)*2));return Math.pow(a*b,.35)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,e=1/n
  const dx=(hgt(u+e,v)-hgt(u-e,v))*18,dy=(hgt(u,v+e)-hgt(u,v-e))*18,l=Math.hypot(dx,dy,1),k=4*(j*n+i)
  img.data[k]=(-dx/l*.5+.5)*255;img.data[k+1]=(dy/l*.5+.5)*255;img.data[k+2]=(1/l*.5+.5)*255;img.data[k+3]=255}
 x.putImageData(img,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t})()
const quilted=new T.MeshPhysicalMaterial({color:0xf3be79,roughness:.78,map:tiled(tx.wall,1,1),normalMap:quilt,normalScale:new T.Vector2( .65,.65),sheen:.25,sheenColor:new T.Color(0xffc070),sheenRoughness:.45})
const plain=new T.MeshStandardMaterial({color:0x2a1d14,roughness:.9,map:tiled(tx.wall,1,1),normalMap:tiled(tx.wallN,1,1)})
const onyx=new T.MeshStandardMaterial({color:0x5a3010,roughness:.25,map:tx.onyx,emissive:0xff8a2a,emissiveMap:tx.onyx,emissiveIntensity:2.7})
quilted.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 panelPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n panelPosition=position;')
 shader.fragmentShader='varying vec3 panelPosition;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  vec2 grid=vec2(vMapUv.x+vMapUv.y,vMapUv.x-vMapUv.y)*6.283185;
  vec2 folds=abs(sin(grid));
  diffuseColor.rgb*=.39+.74*pow(folds.x*folds.y,.16)-.29*exp(-dot(folds,folds)*21.);
  float edge=smoothstep(.12,.77,abs(panelPosition.z));
  float bounce=.49+edge*2.38;
  totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.53,.17)*bounce*(.77+.23*normal.y);
 `)
}
const pillars=[]
room.traverse(o=>{
 if(!o.isMesh)return
 const p=o.geometry.parameters||{}
 if(o.material===H.silk||o.material===H.bark){o.material=quilted;metreUVs(o,.85)}
 else if(o.material===H.dark&&p.height>=8){o.material=plain;metreUVs(o,1.2)}
 // Side-wall gold strips (between panels) become wide back-lit onyx pillars.
 else if(o.material===H.gold&&p.height===7)pillars.push(o)
})
for(const o of pillars){o.material=onyx;o.scale.set(.6,1,2.6);o.position.x+=Math.sign(o.position.x)*.04}
// Ceiling: warm wood.
const wood=new T.MeshStandardMaterial({color:0x6b3a1a,roughness:.5,map:tiled(tx.onyx,3,3)})
H.ceiling.material=wood

// ---------- recliners, rebuilt after the photos ----------
// Boxy VIP recliner: padded square arms, split back (lumbar + upper pad), a wide headrest
// pillow on top, closed footrest, a swivel tray, a cupholder with a blue ring and a lit
// touch panel on the arm. The booking app's own chairs are hidden here (not removed).
// Local axes: x across, y up from the floor, z toward the screen.
// The same hides are cut in metre-scale UVs across the pads. Keep the dye independent
// of the scan, with brighter edges at grazing angles and broad satin highlights.
const leather=new T.MeshPhysicalMaterial({
 color:0xffffff,map:tx.leather,normalMap:tx.leatherN,roughnessMap:tx.leatherR,
 normalScale:new T.Vector2(.61,.61),roughness:.84,vertexColors:true,
 sheen:.155,sheenColor:new T.Color(0xfa7768),sheenRoughness:.64,clearcoat:.073,clearcoatRoughness:.43
})
leather.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader
 .replace('#include <map_fragment>',`
  vec3 hide=texture2D(map,vMapUv).rgb;
  float natural=dot(hide,vec3(.2126,.7152,.0722));
  diffuseColor.rgb*=clamp(.15+natural*3.55,.46,1.48);`)
 .replace('#include <roughnessmap_fragment>',`
  float roughnessFactor=clamp(.234+texture2D(roughnessMap,vRoughnessMapUv).g*.57,.32,.74);`)
}
const seam=new T.MeshStandardMaterial({color:0xffffff,roughness:.58})
const thread=new T.MeshStandardMaterial({color:0xffffff,roughness:.79})
// Seat states in the booking app (free / taken / picked), per leather material. They
// ride on the instance colour; the materials themselves stay white.
const dye=new Map([
 [leather,{free:0xa61815,taken:0x26222b,chosen:0xe7e1d8,muted:0x4a474d}],
 [seam,{free:0x781614,taken:0x18161c,chosen:0xb9b1a6,muted:0x323035}],
 [thread,{free:0xcc5940,taken:0x3a3640,chosen:0xd8cfc3,muted:0x5f5b63}],
].map(([m,c])=>[m,Object.fromEntries(Object.entries(c).map(([k,v])=>[k,new T.Color(v)]))]))
const alloy=new T.MeshStandardMaterial({color:0x8c8173,roughness:.32,metalness:.76})
const plastic=new T.MeshStandardMaterial({color:0x141318,roughness:.48,metalness:.16})
const tray=new T.MeshStandardMaterial({color:0x0d0a0c,roughness:.48,metalness:.45})
const ledBlue=new T.MeshBasicMaterial({color:new T.Color(0x334bf6).multiplyScalar(.85)})
// Touch panel: dark glass with blue icons (recline up/down, footrest, reading light).
const panelTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=192;const x=c.getContext('2d')
 x.fillStyle='#07090c';x.fillRect(0,0,128,192)
 x.strokeStyle=x.fillStyle='#3aa8ff';x.lineWidth=7;x.lineCap=x.lineJoin='round'
 const chevron=(y,d)=>{x.beginPath();x.moveTo(40,y+12*d);x.lineTo(64,y-12*d);x.lineTo(88,y+12*d);x.stroke()}
 chevron(36,1);chevron(78,-1)
 x.beginPath();x.moveTo(38,108);x.lineTo(38,140);x.lineTo(90,140);x.lineTo(90,130);x.stroke()  // footrest
 x.beginPath();x.arc(64,168,9,0,7);x.fill()                                                  // light
 x.globalAlpha=.35;x.fillRect(22,96,84,3);x.fillRect(22,152,84,3)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})()
const panel=new T.MeshStandardMaterial({color:0x111318,roughness:.18,map:panelTex,emissive:0xffffff,emissiveMap:panelTex,emissiveIntensity:.9})
const rb=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,4,r)
const M=(x,y,z,rx=0,ry=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,0)),new T.Vector3(1,1,1))
const parts=[]
const V=(x,y,z)=>new T.Vector3(x,y,z),pi=Math.PI
const clamp=x=>Math.max(0,Math.min(1,x))
const gauss=t=>Math.exp(-t*t)
// Subdivide the flat parts as well as the corners to retain the convex cushions
// and the shallow channels at the edges when the light moves across them.
function pad(w,h,d,r,at,kind,amount=.022){
 const ext=[w,h,d],seg=ext.map(v=>Math.max(8,Math.ceil(v*13)))
 const g=new T.BoxGeometry(w,h,d,...seg),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv
 const ao=[],half=V(w/2,h/2,d/2),inner=half.clone().subScalar(r),neg=inner.clone().negate()
 const point=(x,y,z)=>{
  const cube=V(x,y,z),a=cube.clone().clamp(neg,inner),normal=cube.sub(a).normalize()
  a.addScaledVector(normal,r)
  let u=a.x/half.x,v=a.y/half.y,t=a.z/half.z
  const side=(1-v*v)*(1-t*t),face=(1-u*u)*(1-v*v),top=(1-u*u)*(1-t*t)
  a.x+=amount*.44*u*side
  a.y+=amount*v*top*(kind==='seat'?1.1:.51)
  a.z+=amount*t*face
  if(kind==='lumbar'){
   a.x*=1+.035*v
   a.z+=.028*u*u*(1-v*v)*Math.max(t,0)
  }
  if(kind==='seat')a.y+=.038*u*u*(1-t*t)*Math.max(v,0)-.034*top*Math.max(v,0)
  if(kind==='head')a.z+=.015*u*u*(1-v*v)
  return a
 }
 const axes=['x','y','z']
 for(let i=0;i<p.count;i++){
  const src=V().fromBufferAttribute(p,i),a=point(...src),normal=V().fromBufferAttribute(n,i)
  const k=normal.x?0:normal.y?1:2
  const tangent=axis=>{
   const q=src.clone(),key=axes[axis]
   q[key]+=.0004;let b=point(...q);q[key]-=.0008
   return b.sub(point(...q)).normalize()
  }
  const nn=tangent((k+1)%3).cross(tangent((k+2)%3)).normalize().multiplyScalar(normal.getComponent(k))
  n.setXYZ(i,nn.x,nn.y,nn.z)
  p.setXYZ(i,a.x,a.y,a.z)
  const su=k===0?d:w,sv=k===1?d:h
  uv.setXY(i,uv.getX(i)*su/.84,uv.getY(i)*sv/.84)
  let u=Math.abs(a.x/half.x),v=a.y/half.y,z=a.z/half.z
  let value=1
  if(kind==="arm")value*=1-.53*gauss((z-.23)/.44)*clamp(v)
  if(kind==='seat')value*=1-.78*gauss((z+.92)/.59)-.44*gauss((u-.97)/.19)
  if(kind==='lumbar')value*=.87-.42*gauss((v+1)/.45)-.19*gauss((v-1)/.23)
  if(kind==='foot'||kind==='arm')value*=.34+.66*clamp((v+1)*.84)-.21*gauss((v-.97)/.24)
  if(kind==='base')value=.23
  value=Math.max(.16,value)
  ao.push(value,value,value)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(ao,3))
 parts.push([g,leather,at])
}
function welt(w,h,r,z,transform,side=false){
 let points=[]
 for(let i=0;i<4;i++)for(let j=0;j<=7;j++){
  const angle=(i+j/7)*pi/2,x=(i===0||i===3?1:-1)*(w/2-r)+r*Math.cos(angle),y=(i<2?1:-1)*(h/2-r)+r*Math.sin(angle)
  points.push(side?V(x,z,y):V(x,y,z))
 }
 const path=new T.CatmullRomCurve3(points,true)
 parts.push([new T.TubeGeometry(path,96,.0038,6,true),seam,transform])
 const count=Math.floor(path.getLength()/.022),verts=[],idx=[]
 for(let k=0;k<count;k++){
  const t=k/count,center=path.getPointAt(t),axis=path.getTangentAt(t),normal=side?V(0,1,0):V(0,0,Math.sign(z))
  center.addScaledVector(normal,.0038)
  const width=axis.clone().cross(normal)
  for(const a of [-1,1])for(const b of [-1,1])verts.push(...center.clone().addScaledVector(axis,a*.0065).addScaledVector(width,b*.0012))
  const i=k*4;idx.push(i,i+1,i+2,i+1,i+3,i+2)
 }
 const stitch=new T.BufferGeometry();stitch.setAttribute('position',new T.Float32BufferAttribute(verts,3));stitch.setIndex(idx);stitch.computeVertexNormals()
 thread.side=T.DoubleSide;parts.push([stitch,thread,transform])
}
// Sweep horizontal rings around the one-piece backrest. The shoulders extend
// past the narrow lower shell just above the armrest, then taper in at the crown.
const soft=t=>{t=clamp(t);return t*t*(3-2*t)}
function profile(y){
 const s=soft((y-1.11)/.245),t=clamp((y-1.35)/.78)
 const w=.518+.180*s-.089*Math.pow(t,1.52)
 const z=-.437-.185*(y-1.05)
 const d=.191+.045*s+.026*gauss((y-1.38)/.3)
 return {w,z,d}
}
function shellPoint(y,u,side,bevel=0){
 const {w,z,d}=profile(y),r=.091
 let x=u*(w-bevel)
 const a=clamp((Math.abs(x)-(w-r))/(r-bevel))
 let curve=(1-Math.sqrt(Math.max(0,1-a*a)))*(r-bevel)
 let b=d-bevel-curve
 if(side>0)b+=.039*(1-u*u)*gauss((y-1.53)/.42)-.016*gauss((y-1.19)/.1)
 else b+=.019*(1-u*u)-.007*gauss(x/.013)
 return V(x,y,z+side*b)
}
function backrest(){
 const points=[],indices=[],colors=[],uvs=[],cols=40
 const rings=[]
 for(let i=0;i<6;i++)rings.push([.078-.074*Math.cos(i*pi/12),.074*(1-Math.sin(i*pi/12))])
 for(let i=0;i<=42;i++)rings.push([.078+1.97*i/42,0])
 for(let i=1;i<=7;i++)rings.push([2.048+.082*Math.sin(i*pi/14),.082*(1-Math.cos(i*pi/14))])
 const size=2*(cols+1)+14
 for(const [j,[y,b]] of rings.entries()){
  const {w,z,d}=profile(y)
  const add=(p,k)=>{
   const idx=points.length/3,xx=Math.abs(p.x)/w
   points.push(...p);uvs.push(k/size*3.67,y*1.22)
   const occ=1-.59*gauss((y-.71)/.51)-.46*gauss((y-1.14)/.155)*xx**4
   const shade=p.z>z?occ-.6*gauss((p.z-z-d)/.11)*gauss((y-1.92)/.21)*gauss((xx/.71)**8):occ
   colors.push(shade,shade,shade)
   const next=k===size-1?j*size:idx+1
   if(j)indices.push(idx-size,next-size,idx,idx,next-size,next)
  }
  let k=0
  for(const s of [1,-1]){
   for(let i=0;i<=cols;i++){
    const u=-Math.cos(i*pi/cols)*s
    add(shellPoint(y,u,s,b),k++)
   }
   for(let i=1;i<8;i++){
    const p=shellPoint(y,s,s,b).lerp(shellPoint(y,s,-s,b),i/8)
    p.x+=s*.007*Math.sin(i*pi/8);add(p,k++)
   }
  }
 }
 for(const j of [0,rings.length-1]){
  const mid=points.length/3
  points.push(0,rings[j][0],profile(rings[j][0]).z);colors.push(1,1,1);uvs.push(.5,.5)
  for(let i=0;i<size;i++){
   const k=j*size+i,l=j*size+(i+1)%size
   indices.push(...(j?[mid,k,l]:[mid,l,k]))
  }
 }
 let g=new T.BufferGeometry()
 for(const [k,v] of [['position',points],['color',colors],['uv',uvs]])g.setAttribute(k,new T.Float32BufferAttribute(v,k==='uv'?2:3))
 g.setIndex(indices);g.computeVertexNormals()
 parts.push([g,leather,M(0,0,0)])
}
backrest()
function piping(ps,thickness=.0045,material=seam){
 const path=new T.CatmullRomCurve3(ps)
 parts.push([new T.TubeGeometry(path,ps.length*2,thickness,6,false),material,M(0,0,0)])
}
piping(Array.from({length:36},(_,j)=>shellPoint(.08+j*.056,0,-1)),.007)
for(let q of [-1,1]){
 const ps=[]
 for(let i=0;i<=46;i++)ps.push(shellPoint(.09+1.957*i/46,q*.965,-1))
 for(let i=1;i<=6;i++)ps.push(shellPoint(2.047+.082*Math.sin(pi*i/12),q*(.965-.064*i/6),-1,.073*(1-Math.cos(i*pi/12))))
 piping(ps,.004)
 piping(ps.map(p=>p.clone().add(V(-q*.009,0,-.008))),.0017,thread)
}
const head=M(0,1.993,-.386,-.168)
pad(.93,.36,1.134,.043,M(0,.224,.059),'base')
pad(.93,.492,.202,.047,M(0,.275,.594),'foot',.017)
pad(.92,.246,1.04,.086,M(0,.61,.194,.014),'seat',.034)
pad(.815,.484,.154,.075,M(0,.943,-.278,-.158),'lumbar',.029)
pad(.739,.366,.197,.062,head,'head',.021)
pad(.736,.132,.426,.061,M(0,2.139,-.573,-.044),'cap',.007)
welt(.719,.407,.049,.043,M(0,2.139,-.573,-.044),true)
welt(.72,.344,.065,.064,head)
welt(.9,.454,.042,.086,M(0,.275,.594))
// Keep the aisle and seat pitch fixed. Leave clearance for the leather bulge.
const armWidth=.35,armX=.807-armWidth/2
// One split arm where adjacent chairs meet. A tray on one side, cup and control on the other.
for(let q of [-1,1]){
 pad(armWidth,1.037,1.383,.055,M(armX*q,.539,.022),'arm',.009)
 if(q<0)parts.push([new T.CylinderGeometry(.062,.062,.015,32),plastic,M(q*armX,.846,.722,pi/2)],
 [new T.TorusGeometry(.051,.0024,6,36),alloy,M(q*armX,.846,.731)])
}
parts.push([rb(1.58,.061,1.34,.026),plastic,M(0,.033,.014)],
 [new T.CylinderGeometry(.031,.035,.116,24),alloy,M(armX,1.12,.154)],
 [rb(.563,.039,.461,.019),plastic,M(armX-.068,1.177,.154)],
 [rb(.548,.013,.446,.006),tray,M(armX-.068,1.201,.154)],
 [new T.CylinderGeometry(.132,.128,.017,48),new T.MeshStandardMaterial({color:0x040209,roughness:.91}),M(-armX,1.068,.457)],
 [new T.TorusGeometry(.124,.0045,8,56),alloy,M(-armX,1.079,.457,pi/2)],
 [new T.TorusGeometry(.116,.0038,8,56),ledBlue,M(-armX,1.079,.457,pi/2)],
 [new T.CircleGeometry(.111,48),new T.MeshBasicMaterial({color:0x0b0813}),M(-armX,1.079,.457,-pi/2)],
 [rb(.137,.015,.186,.007),plastic,M(-armX,1.069,.234)],
 [new T.PlaneGeometry(.123,.172),panel,M(-armX,1.078,.234,-pi/2)])
for(const b of H.batches.values())b.mesh.visible=false
room.updateMatrixWorld(true)
const seats=H.chairs.filter(c=>c.parent===room)
const dyed=[]
for(const [g,m,local] of parts){
 const im=new T.InstancedMesh(g,m,seats.length)
 if(dye.has(m)){seats.forEach((c,i)=>im.setColorAt(i,dye.get(m).free));dyed.push(im)}
 im.userData.local=local
 im.castShadow=m!==ledBlue&&m!==panel&&m!==thread&&m!==seam;im.receiveShadow=true
 seats.forEach((c,i)=>im.setMatrixAt(i,new T.Matrix4().multiplyMatrices(c.matrix,local)))
 room.add(im)
}

// ---------- the close-up chair (food, review and ticket steps) ----------
// Same recliner, as plain meshes in the app's spinning close-up group. The old model's
// parts are hidden; the badge, lap tray and food are moved onto the new arms.
{
 const hero=H.hero,keep=new Set([H.badge,H.snackTray,H.smallPlate,...H.treats])
 for(const o of hero.children)if(o.isMesh&&!keep.has(o)&&!o.material.transparent)o.visible=false
 const solid=new Map()
 const own=m=>{
  if(!dye.has(m))return m
  if(!solid.has(m)){const c=m.clone();c.color.copy(dye.get(m).free);c.onBeforeCompile=m.onBeforeCompile;solid.set(m,c);heroDye.push([c,dye.get(m)])}
  return solid.get(m)
 }
 // Thin red lines wrapped on the chair (in the close-up group's space, so they turn with
 // the chair and follow its shape instead of lying flat on the screen), a light dark veil
 // that dims the leather, and a red rim light on the silhouette that breathes.
 hallHatchGroup=new T.Group();hallHatchGroup.matrixAutoUpdate=false;hallHatchGroup.visible=false;room.add(hallHatchGroup)
 hatchMat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
 uniforms:{time:{value:0},amount:{value:0},heroInv:{value:new T.Matrix4()},far:{value:0}},
 vertexShader:`uniform mat4 heroInv;varying vec3 vP,vN,vV;
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);vP=(heroInv*w).xyz
  ;vN=normalize(normalMatrix*normal);vec4 m=viewMatrix*w;vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform float time,amount,far;varying vec3 vP,vN,vV;
 void main(){
  float d=(vP.x*.7+vP.y+vP.z*.35)*mix(11.,4.2,far)-time*mix(.55,.4,far);
  float w=max(fwidth(d),1e-4),f=fract(d);
  float lw=mix(.13,.36,far),line=smoothstep(0.,w*1.5,f)*(1.-smoothstep(lw,lw+w*1.5,f));
  float rim=pow(clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.),2.6)*(.8+.2*sin(time*3.2));
  float veil=mix(.3,.42,far),la=mix(.42,.78,far)*line,ra=.75*rim,a=veil+la+ra;
  vec3 red=vec3(1.,.27,.22),col=(mix(vec3(.05,.01,.015),vec3(.55,.05,.05),far)*veil+red*(la+ra))/a;
  gl_FragColor=vec4(clamp(col,0.,1.),clamp(amount*min(a,.92),0.,1.));
  #include <colorspace_fragment>
 }`})
 for(const [g,m,local] of parts){
  const o=new T.Mesh(g,own(m));o.matrixAutoUpdate=false;o.matrix.copy(local)
  o.castShadow=m!==ledBlue&&m!==panel&&m!==thread&&m!==seam;o.receiveShadow=true
  hero.add(o)
  // Delete hatching: the same part again, drawn over itself with moving red stripes.
  const h=new T.Mesh(g,hatchMat);h.matrixAutoUpdate=false;h.matrix.copy(local);h.visible=false;h.renderOrder=3
  hero.add(h);hatchParts.push(h)
  // The same overlay for a hall chair (review step), moved onto that chair when needed.
  const k=new T.Mesh(g,hatchMat);k.matrixAutoUpdate=false;k.matrix.copy(local);k.renderOrder=3;hallHatchGroup.add(k)
 }
 // Seat number on the front of the headrest, right side.
 H.badge.position.copy(V(.245,.07,.142).applyMatrix4(head));H.badge.rotation.set(-.168,0,0)
 // Food: popcorn on the swivel tray (right arm); the drink sunk 15 cm into the left
 // cupholder (its rim meets the cup where the cup is ~11 cm across); cake and burger on
 // the lap tray. The lap tray rests on the inner edges of both arms, over the knees,
 // clear of the cupholder and in front of the swivel tray.
 const armTop=1.058,place=(g,x,y,z)=>{g.position.set(x,y,z);g.userData.h=y}
 const [pop,drink,cake,burger]=H.treats
 place(pop,armX-.068,1.215,.154)
 // (The app's drop-in animation ends .195 below the drink's resting height.)
 place(drink,-armX,1.077-.15+.195,.457)
 const inner=armX-armWidth/2,lap=.5,trayY=armTop+.004+.0195
 H.snackTray.scale.x=(2*inner+.05)/.91
 H.snackTray.position.set(0,trayY,lap)
 H.smallPlate.position.set(.2,trayY+.029,lap)
 place(cake,.2,trayY+.037,lap)
 place(burger,-.2,trayY+.035,lap)
 // Plaque on the arm front, like every chair in the hall, with this seat's number.
 const plaque=new T.Mesh(new T.CircleGeometry(.051,32),H.badge.material)
 plaque.position.set(-armX,.846,.733);hero.add(plaque)
}
// Food: the redesigned dishes (seatfood.js) replace the app's old ones (detached here, so the
// app's own food animation no longer draws anything).
for(const o of [H.snackTray,H.smallPlate,...H.treats])o.removeFromParent()
seatMenu=seatFood(armX)
const heroOrder=seatMenu.order(H.hero),chairOrders=new Map(seats.map(c=>[c.userData.id,seatMenu.order(c)]))
const dishes=a=>a?[0,1,2,3].filter(i=>a[i]).map(i=>modelOf[i]):[]
// Review step: a small seat-code tag floating over each picked seat.
const tags=new Map()
let tagGoal=0,tagFrom=0,tagAt=0,tagNow=0
function tag(c){
 if(tags.has(c))return tags.get(c)
 // A crisp solid label (white, black code) on a thin stem that ends in a dot on the headrest,
 // so it clearly floats over its seat instead of overlapping it.
 const W=240,Hh=200,cv=document.createElement('canvas');cv.width=W;cv.height=Hh
 const x=cv.getContext('2d')
 x.fillStyle='#f2f2f4';x.beginPath();x.roundRect(36,6,168,92,12);x.fill()
 x.fillRect(W/2-2,98,4,78)
 x.beginPath();x.arc(W/2,182,10,0,Math.PI*2);x.fill()
 x.fillStyle='#0b0b0c';x.font='800 52px Ravi, sans-serif';x.textAlign='center';x.textBaseline='middle'
 x.fillText(c.userData.id,W/2,55)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,opacity:0,toneMapped:false}))
 s.center.set(.5,.04);s.scale.set(.66,.55,1);s.position.set(0,2.2,-.386)  // over the headrest's centre;s.renderOrder=10;s.visible=false
 c.add(s);tags.set(c,s);return s
}
function tagFrame(){
 const t=Math.min(1,(performance.now()-tagAt)/450),e=t*t*(3-2*t)
 tagNow=tagFrom+(tagGoal-tagFrom)*e
 for(const [c,s] of tags){s.material.opacity=s.userData.on?tagNow:0;s.visible=s.material.opacity>.01}
 return t<1
}
onFood=({type,from,selected,items,cart,review})=>{
 const goal=review?1:0
 if(goal!==tagGoal){tagFrom=tagNow;tagGoal=goal;tagAt=performance.now()}
 for(const c of seats){const on=review&&selected.includes(c.userData.id);if(on||tags.has(c))tag(c).userData.on=on}

 // Close-up chair: dishes are served (animated) while you choose; opening a seat from the
 // hall shows what it already has, at rest, since the hall chair showed it the same way.
 seatMenu.set(heroOrder,dishes(items),type!=='hall'&&from!=='hall'&&type!=='final')
 // Ending: the camera comes down into this seat; its own dishes would sit huge in the
 // bottom of the frame, so they are cleared off (animated) as it descends.
 clearTimeout(heroClear)
 if(type==='final')heroClear=setTimeout(()=>{seatMenu.set(heroOrder,[],true);H.redraw()},2100)
 for(const [id,o] of chairOrders)seatMenu.set(o,selected.includes(id)?dishes(cart?.[id]):[],false)
 H.redraw()
}

// Follow the booking app's seats: it fades each chair's tint between its own free, taken
// and picked colours, and hides a chair while it is shown up close. Map that tint onto
// the dyes above (nearest pair, same progress) and copy visibility.
const app=H.seatColors,states=['free','taken','chosen','muted']
const nearest=c=>states.reduce((a,k)=>distance(c,app[k])<distance(c,app[a])?k:a,'free')
const distance=(a,b)=>Math.abs(a.r-b.r)+Math.abs(a.g-b.g)+Math.abs(a.b-b.b)
const tmp=new T.Color(),hidden=new T.Matrix4().makeScale(0,0,0),place=new T.Matrix4()
function syncSeats(){
 seats.forEach((c,i)=>{
  const d=c.userData,t=d.tint
  const a=nearest(d.before||t),b=nearest(d.after||t)
  const span=distance(app[a],app[b]),k=span?Math.min(1,distance(t,app[a])/span):1
  for(const im of dyed){const p=dye.get(im.material);im.setColorAt(i,tmp.copy(p[a]).lerp(p[b],k))}
  // The close-up chair takes on this seat's own colour as the camera returns to the hall,
  // so the hand-over to the hall chair doesn't pop (e.g. red close-up -> white picked seat).
  if(c===H.active())for(const [m,p] of heroDye)m.color.copy(p.free).lerp(tmp.copy(p[a]).lerp(p[b],k),1-Math.min(1,heroFocus*3))
 })
 for(const im of dyed)im.instanceColor.needsUpdate=true
 // Chairs sink, rise and hide around the close-up, so follow them on every drawn frame.
 // (Their culling bounds would go stale as they move, so these meshes are never culled.)
 for(const c of seats)c.updateMatrix()
 for(const im of room.children)if(im.isInstancedMesh&&im.userData.local){
  seats.forEach((c,i)=>im.setMatrixAt(i,c.visible?place.multiplyMatrices(c.matrix,im.userData.local):hidden))
  im.frustumCulled=false
  im.instanceMatrix.needsUpdate=true
 }
}

// One numbered disc per chair. The same number order is used on every row.
const plates=new Map()
for(const chair of seats){
 const n=(chair.userData.id[0]==='C'?6:7)-Number(chair.userData.id.slice(1))
 if(!plates.has(n)){
  const c=document.createElement('canvas');c.width=c.height=160
  const x=c.getContext('2d');x.fillStyle='#161519';x.fillRect(0,0,160,160)
  x.strokeStyle='#baa186';x.lineWidth=4;x.beginPath();x.arc(80,80,72,0,pi*2);x.stroke()
  x.fillStyle='#fff5dc';x.textAlign='center';x.font='bold 86px Arial';x.fillText(n,80,106)
  x.fillRect(65,118,30,3)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  plates.set(n,new T.MeshStandardMaterial({map,roughness:.37,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.31}))
 }
 const disc=new T.Mesh(new T.CircleGeometry(.051,32),plates.get(n))
 // Child of the chair: it sinks and hides with it in the close-up views.
 disc.position.set(-armX,.846,.733)
 chair.add(disc)
}

// ---------- wall speakers, angled down toward the seats ----------
const grille=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d')
 x.fillStyle='#1b1c20';x.fillRect(0,0,128,128);x.fillStyle='#050506'
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){x.beginPath();x.arc(4+i*8+(j%2)*4,4+j*8,2.2,0,7);x.fill()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,5);t.anisotropy=8;return t})()
const cabinet=new T.MeshStandardMaterial({color:0x111113,roughness:.55})
const mesh=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,map:grille})
// The booking renderer updates visibility on its original wall objects each
// frame. Detach superseded geometry once instead of toggling visibility.
const newSpeakers=[],mounts=[]
const near=(a,b)=>Math.abs(a-b)<.0001
for(const o of room.children.slice()){
 const {x,y,z}=o.position
 const speaker=o.isMesh&&o.material===H.black&&near(Math.abs(x),6.11)&&near(y,3.04)
 const marker=near(Math.abs(x),6.114)&&near(o.geometry?.parameters?.height,.034)
 const oldExit=near(Math.abs(x),5.68)&&z>7.7&&z<8.05
 if(speaker&&z<6)mounts.push([Math.sign(x),z])
 if(speaker||marker||oldExit)room.remove(o)
}
function solid(root,material,x,y,z,w,h,d,r=0){
 const m=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),material)
 m.position.set(x,y,z);m.receiveShadow=true;root.add(m);return m
}
function rod(root,mat,a,b,r){
 const v=b.clone().sub(a)
 const m=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),20),mat)
 m.position.copy(a).lerp(b,.5)
 m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
 root.add(m);return m
}
const satin=new T.MeshStandardMaterial({color:0x343338,roughness:.43,metalness:.48})
for(const [q,z] of mounts){
 const mount=new T.Group()
 mount.position.set(q*6.29,3.12,z);mount.rotation.y=-q*pi/2
 room.add(mount);newSpeakers.push(mount)
 solid(mount,satin,0,0,.026,.222,.327,.061,.018)
 rod(mount,cabinet,V(0,0,.045),V(0,0,.226),.043)
 const sp=new T.Group();mount.add(sp)
 sp.position.z=.342
 sp.rotation.order='YXZ'
 sp.rotation.y=Math.atan2(q*z*.54,5.94)
 sp.rotation.x=.246
 const body=solid(sp,cabinet,0,0,0,.443,.734,.321,.043)
 body.castShadow=true
 solid(sp,satin,0,0,.155,.411,.698,.028,.014)
 solid(sp,mesh,0,0,.171,.392,.679,.019,.009)
 solid(sp,plastic,0,-.294,.183,.076,.026,.006,.003)
 solid(sp,alloy,0,-.294,.187,.041,.004,.002)
 for(const x of [-.164,.164])for(const y of [-.308,.308])
  rod(sp,cabinet,V(x,y,.179),V(x,y,.185),.008)
}
H.redraw()
// Fixed architectural lighting. Keep separate light sources for the screen,
// ceiling wash, amber edge lights and soft focus on the front row.
RectAreaLightUniformsLib.init()
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.01
R.shadowMap.type=T.PCFShadowMap;H.key.shadow.radius=4
function area(color,power,w,h,x,y,z,tx,ty,tz){
 const light=new T.RectAreaLight(color,power,w,h)
 light.position.set(x,y,z);light.lookAt(tx,ty,tz);room.add(light);return light
}
const screen=area(0xffefdf,1.02,9.85,5.55,0,3.54,7.93,0,1.6,0)
for(const q of [-1,1])area(0xffc98e,1.52,10.8,3.86,6.03*q,3.62,1.18,0,1.68,1.18)
area(0xffeddb,1.05,7.98,2.86,-1,6.55,1.41,.2,1,-1.2)
area(0xffc882,1.34,8.7,1.24,0,5.86,-4.18,0,1,1.3)
area(0x93bdff,6.9,4.67,.67,-1.7,4.4,-3.85,-.35,1.48,1.43)
const lensMat=new T.MeshBasicMaterial({color:new T.Color(0xffe6c1).multiplyScalar(5.2)})
const rimMat=new T.MeshStandardMaterial({color:0x28201b,roughness:.43,metalness:.59})
const downlights=[]
function lens(x,z){
 const rim=new T.Mesh(new T.CylinderGeometry(.144,.144,.059,32),rimMat)
 rim.position.set(x,7.078,z);H.roof.add(rim)
 const light=new T.Mesh(new T.CircleGeometry(.098,32),lensMat)
 light.rotation.x=pi/2;light.position.set(x,7.044,z);H.roof.add(light)
}
for(const q of [-1,1]){
 for(const z of [-3.35,-.3,2.79,5.96])lens(q*4.86,z)
 lens(q*1.41,-3.35);lens(q*1.41,5.96)
}
function spot(x,z,targetX,targetY,targetZ,power,angle){
 const s=new T.SpotLight(0xffdbbb,power,11,angle,.89,2)
 s.position.set(x,6.87,z);s.target.position.set(targetX,targetY,targetZ);room.add(s,s.target);downlights.push(s)
}
spot(1.41,5.96,.81,1.36,2.29,258,.29)
spot(-1.41,-3.35,-.814,1.81,-.1,51,.42)
const lightCore=new T.MeshBasicMaterial({color:new T.Color(0xffdfa9).multiplyScalar(3.64)})
const coldCore=new T.MeshBasicMaterial({color:new T.Color(0xc1ddff).multiplyScalar(7.2)})
const rear=new T.Group();room.add(rear)
const port=new T.Mesh(rb(1.19,.695,.18,.04),plastic)
port.position.set(0,4.59,-4.32);rear.add(port)
for(let i=0;i<3;i++){
 const lens=new T.Mesh(new T.CylinderGeometry([.228,.163,.098][i],[.228,.163,.098][i],.075,40),[alloy,tray,coldCore][i])
 lens.rotation.x=pi/2;lens.position.set(0,4.59,-4.217+i*.054);rear.add(lens)
}
// The projection wall has flat warm acoustic panels, a dark plinth and
// flush service doors. The recessed portal faces the lens axis.

const rearWall=new T.MeshStandardMaterial({color:0x87512c,roughness:.89,normalMap:tx.wallN,normalScale:new T.Vector2(.27,.27)})

const border=new T.MeshStandardMaterial({color:0x211c1c,roughness:.57})
function rearPart(m,x,y,z,w,h,d,r=0){
 const o=new T.Mesh(r?rb(w,h,d,r):new T.BoxGeometry(w,h,d),m)
 o.position.set(x,y,z);o.receiveShadow=true;rear.add(o);return o
}
for(const o of room.children.slice()){
 if(o.material===floor&&o.position.z>6)o.position.y=-.3
 if(o.isMesh&&o.position.z<-4.4&&(o.material===quilted||o.material===H.warm))room.remove(o)
}

for(let i=-5;i<=5;i++)rearPart(rearWall,i*1.16,4.14,-4.58,1.16,4.0,.13,.006)
rearPart(border,0,1.54,-4.56,12.88,1.21,.2)
rearPart(border,0,6.6,-4.56,12.88,.97,.2)
rearPart(alloy,0,2.148,-4.455,12.7,.019,.016)
for(const q of [-1,1]){
 for(const i of [1,3]){
  rearPart(plastic,i*q,4.05,-4.315,.452,.784,.377,.045).rotation.x=.13
  rearPart(mesh,i*q,4.05,-4.116,.389,.706,.031,.013).rotation.x=.13
  rearPart(rimMat,i*q*1.39,6.47,-4.431,1.89,.205,.076)
  for(let l=-2;l<=2;l++)rearPart(alloy,i*q*1.39,6.47+l*.033,-4.385,1.82,.012,.014)
 }
}
// Both exits are on the raised landing behind row C.
const oak=(()=>{
 const c=document.createElement('canvas');c.width=512;c.height=1024
 const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height)
 let seed=3819
 const rand=()=>((seed= Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const fibre=Array.from({length:530},()=>rand()-.5)
 for(let y=0;y<1024;y++)for(let x=0;x<512;x++){
  const t=x+6+2*Math.sin(.006*y+.023*x)+1.4*Math.cos(y*.014-x*.011)
  const n=1+.13*fibre[Math.floor(t)]+.075*Math.sin(.21*t+Math.sin(.053*t)*3)+.043*Math.sin(.043*t)+.07*(rand()-.5)
  const i=4*(y*512+x)
  img.data[i]=117*n;img.data[i+1]=65*n;img.data[i+2]=43*n;img.data[i+3]=255
 }
 ctx.putImageData(img,0,0)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0018,roughness:.54})
})()
const bronze=new T.MeshStandardMaterial({color:0xb68b53,metalness:.66,roughness:.34})
const plate=new T.MeshStandardMaterial({color:0x514339,metalness:.55,roughness:.46})
const signMap=(()=>{
 const c=document.createElement('canvas');c.width=768;c.height=240
 const ctx=c.getContext('2d')
 ctx.fillStyle='#00704c';ctx.fillRect(0,0,768,240)
 ctx.fillStyle=ctx.strokeStyle='#e7fff0';ctx.lineWidth=7
 ctx.strokeRect(10,10,748,220)
 ctx.font='bold 171px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText('EXIT',448,129)
 ctx.lineWidth=19;ctx.lineCap='square';ctx.lineJoin='miter'
 ctx.beginPath();ctx.moveTo(115,63);ctx.lineTo(115,174);ctx.moveTo(66,128);ctx.lineTo(115,177);ctx.lineTo(164,128);ctx.stroke()
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
})()
const signFace=new T.MeshBasicMaterial({map:signMap,color:new T.Color().setRGB(1.38,1.56,1.4)})
function rearExit(x,y,z,w,h){
 const root=new T.Group();rear.add(root)
 root.name='Rear exit'
 root.position.set(x,y,z)
 const hinge=Math.sign(x)
 const add=(m,x,y,z,a,b,c,r=0)=>solid(root,m,x,y,z,a,b,c,r)
 const leaf=w-.133
 add(plastic,0,h*.5,.014,w,h,.064,.008)
 for(const side of [-1,1]){
  add(border,side*(w/2-.029),h/2,.055,.058,h,.106,.007)
  add(bronze,side*(w/2-.051),h/2,.11,.008,h-.02,.005)
 }
 add(border,0,h-.031,.055,w,.062,.106,.007)
 add(bronze,0,h-.054,.11,w-.095,.007,.006)
 add(alloy,0,.012,.09,w,.024,.185,.006)
 add(oak,0,(h-.044)*.5,.054,leaf,h-.096,.07,.009)
 add(plate,0,.167,.091,leaf-.043,.219,.009,.003)
 for(const dy of [.106,.224])for(const dx of [-1,1])
  rod(root,alloy,V(dx*(leaf/2-.051),dy,.095),V(dx*(leaf/2-.051),dy,.098),.005)
 for(const f of [.124,.523,.878]){
  const X=hinge*(leaf/2+.004)
  rod(root,bronze,V(X,h*f-.06,.106),V(X,h*f+.06,.106),.012)
 }
 const span=leaf*.81
 add(plate,0,1.102,.109,span,.122,.043,.009)
 for(const d of [-1,1])add(satin,d*(span/2-.027),1.102,.144,.071,.128,.097,.012)
 add(bronze,0,1.102,.165,span-.075,.086,.061,.016)
 add(plate,hinge*leaf*.205,h-.179,.119,leaf*.42,.084,.056,.008)
 rod(root,satin,V(hinge*leaf*.32,h-.142,.143),V(hinge*leaf*.034,h-.055,.149),.01)
 const sw=Math.min(.854,w*.82),sh=sw/3.2
 const sy=h+.119+sh/2
 add(satin,0,sy,.06,sw+.056,sh+.056,.106,.014)
 const face=new T.Mesh(new T.PlaneGeometry(sw,sh),signFace)
 face.name='EXIT';face.position.set(0,sy,.114);root.add(face)
}
for(const q of [-1,1]){
 rearExit(4.82*q,1.04,-4.424,1.325,2.682)
}

const flareCanvas=document.createElement('canvas');flareCanvas.width=flareCanvas.height=128
const flareCtx=flareCanvas.getContext('2d'),gl=flareCtx.createRadialGradient(64,64,0,64,64,64)
for(const [v,a] of [[0,1],[.09,.53],[.2,.22],[.42,.074],[1,0]])gl.addColorStop(v,'rgba(197,218,255,'+a+')')
flareCtx.fillStyle=gl;flareCtx.fillRect(0,0,128,128)
const flare=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(flareCanvas),transparent:true,opacity:.61,blending:T.AdditiveBlending,depthWrite:false}))
flare.position.set(0,4.59,-4.014);flare.scale.set(2.34,1.78,1);rear.add(flare)


const wallTrim=[]
for(const o of room.children.slice()){
 if(!o.isMesh||o.material!==H.warm)continue
 if(o.geometry.parameters.height===7){
  o.material=lightCore;o.scale.set(.64,1,.49);o.position.z-=.154
  const side=o.clone();side.position.z+=.308;room.add(side);wallTrim.push(side)
 }
}

for(const o of pillars){
 o.scale.set(1.1,1,1.5)
 o.position.x=Math.sign(o.position.x)*6.238
 metreUVs(o,1.63)
}
const reel=H.roof.children[8]
reel.material=new T.MeshStandardMaterial({color:0xcf986e,roughness:.61,metalness:.12})
const ring=(r,w,y,m)=>{
 const trim=new T.Mesh(new T.TorusGeometry(r,w,8,128),m)
 trim.rotation.x=pi/2;trim.position.set(0,y,1.2);H.roof.add(trim)
}
ring(3.149,.028,6.793,alloy);ring(.816,.011,6.77,plastic);ring(3.245,.033,6.93,lightCore)
for(let i=0;i<8;i++){
 const a=i*pi/4,pt=H.roof.children[i]
 const torus=new T.Mesh(new T.TorusGeometry(.515,.016,8,48),alloy)
 torus.position.copy(pt.position);torus.rotation.x=pi/2;H.roof.add(torus)
 const strut=new T.Mesh(rb(.05,.022,2.07,.01),alloy)
 strut.rotation.y=a+pi/8;strut.position.set(1.94*Math.sin(a+pi/8),6.775,1.2+1.94*Math.cos(a+pi/8));H.roof.add(strut)
}
let fixed=null
function after(now,appLight={focus:0,night:0,projection:0}){
 heroFocus=appLight.focus
 const t=now*.001
 // 0 in the seat step (cozy hall), 1 when the app isolates a seat (food) or plays the film.
 const w=Math.min(1,Math.max(appLight.focus,appLight.night))
 const app={key:H.key.intensity,hemi:H.hemi.intensity,env:S.environmentIntensity,fog:S.fog.density,
  warm:H.warm.color.clone(),gain:H.projectorFX.uniforms.gain.value,film:H.projectorFX.uniforms.time.value,
  house:H.house.map(l=>l.intensity),screenLight:H.screenLight.intensity}
 for(const a of H.glows)a.visible=false
 rear.visible=C.position.z>-4.18
 H.roof.visible=H.ceiling.visible=C.position.y<8.6&&C.position.z<7.6
 H.key.intensity=.39;H.key.color.set(0xffefe3)
 H.hemi.intensity=.143;H.hemi.color.set(0xfde5dd);H.hemi.groundColor.set(0x653a2c)
 S.environmentIntensity=.12
 for(const l of H.house)l.intensity=0
 H.warm.color.setRGB(1.5,.57,.126)
 H.screenLight.intensity=0
 H.projectorFX.uniforms.gain.value=1;H.projectorFX.uniforms.time.value=8+t*.5  // the film card, not the welcome
 screen.intensity=.595+.038*Math.sin(t*1.74)+.022*Math.sin(t*4.1)
 S.fog.density=.011;S.fog.color.set(0x170e0e)
 for(let o of [...wallTrim,...newSpeakers])o.visible=C.position.x*Math.sign(o.position.x)<5.91
 if(finish)finish.uniforms.time.value=t
 // The cozy hall's own fixed lights (area washes and spots) fade out as the app takes over.
 if(!fixed){fixed=[];room.traverse(o=>{if((o.isRectAreaLight||o.isSpotLight)&&o!==screen)fixed.push([o,o.intensity])})}
 for(const [l,base] of fixed)l.intensity=base*(1-w)
 if(w>0){
  const mix=(a,b)=>a+(b-a)*w
  H.key.intensity=mix(H.key.intensity,app.key);H.hemi.intensity=mix(H.hemi.intensity,app.hemi)
  S.environmentIntensity=mix(S.environmentIntensity,app.env);S.fog.density=mix(S.fog.density,app.fog)
  H.warm.color.lerp(app.warm,w);H.house.forEach((l,i)=>l.intensity=mix(0,app.house[i]))
  H.screenLight.intensity=mix(0,app.screenLight)
  screen.intensity*=1-w
  // The film itself belongs to the app (ticket step); the cozy still frame only in the hall.
  if(appLight.night>0){H.projectorFX.uniforms.gain.value=app.gain;H.projectorFX.uniforms.time.value=app.film}
 }
}
// ---------- post: AO, bloom, filmic grain + vignette ----------
const view=()=>{const e=R.domElement;return [e.clientWidth||innerWidth,e.clientHeight||innerHeight]}
function buildPost(){
 const [w,h]=view()
 composer=new EffectComposer(R)
 composer.addPass(new RenderPass(S,C))
 ao=new GTAOPass(S,C,w,h);ao.output=GTAOPass.OUTPUT.Default
 // Seat tags (sprites) must not reach the AO depth/normal pass: their whole quad would be
 // shaded there and show as a dim box behind each tag.
 {const run=ao.render.bind(ao);ao.render=(...a)=>{const on=[];for(const t of tags.values())if(t.visible){t.visible=false;on.push(t)};try{run(...a)}finally{for(const t of on)t.visible=true}}}
 ao.updateGtaoMaterial({radius:.3,distanceExponent:1.4,thickness:1.2,scale:1.1,samples:8})
 ao.blendIntensity=aoBase
 // Transparent flare cards must not deposit solid rectangles in the depth buffer.
 const cards=[]
 S.traverse(o=>{if(o.isSprite||o.material?.transparent)cards.push(o)})
 const drawAO=ao.render.bind(ao)
 ao.render=(...args)=>{
  const shown=cards.filter(o=>o.visible)
  for(const o of shown)o.visible=false
  try{drawAO(...args)}finally{for(const o of shown)o.visible=true}
 }
 composer.addPass(ao)
 bloom=new UnrealBloomPass(new T.Vector2(w,h),.19,.33,.96);composer.addPass(bloom)
 composer.addPass(new OutputPass())
 aa=new ShaderPass(FXAAShader);composer.addPass(aa)
 finish=new ShaderPass({
  uniforms:{tDiffuse:{value:null},time:{value:0},res:{value:new T.Vector2(w,h)}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time;uniform vec2 res;varying vec2 vUv;
   float h(vec2 p){
    vec3 n=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z);
   }
   void main(){
    vec3 c=texture2D(tDiffuse,vUv).rgb;
    float l=dot(c,vec3(.22,.69,.09));
    vec2 uv=vUv-.5;
    float corner=smoothstep(.062,.515,dot(uv,uv));
    c*=1.-.255*corner;
    c+=vec3(.017,.014,.021)*pow(1.-l,3.);
    vec2 pixel=gl_FragCoord.xy;
    vec2 tick=vec2(mod(floor(time*16.),247.),0.);
    float g=(h(pixel)+h(pixel.yx+19.2)-1.)*.82+(h(pixel+tick)-.5)*.49;
    float envelope=.46+.64*smoothstep(.01,.33,l)-.83*smoothstep(.56,1.,l);
    c+=g*.046*envelope;
    gl_FragColor=vec4(c,1.);}`,
 })
 composer.addPass(finish)
 size()
}
function size(){
 if(!composer||!finish)return
 const [w,h]=view()
 composer.setPixelRatio(Math.min(devicePixelRatio,quality.ratio));composer.setSize(w,h)
 const dpr=Math.min(devicePixelRatio,quality.ratio)
 aa.uniforms.resolution.value.set(1/(w*dpr),1/(h*dpr));aa.enabled=dpr<1.6
 finish.uniforms.res.value.set(w*dpr,h*dpr)
 H.redraw()
}
// Auto quality: start sharp, then step down while frames run slow (phones): lower
// resolution first, then drop ambient occlusion. Checked every 2 s, never steps back up.
const quality={ratio:2,steps:[()=>{quality.ratio=1.65},()=>{aoAllowed=false},()=>{quality.ratio=1.25}]}
// Skip the first 4 s (shader compiles, texture uploads) and step down only after two
// slow readings in a row, so one load spike doesn't blur the hall for good.
let frames=0,since=0,slow=0
const warm=performance.now()+4000
function watch(now){
 if(document.hidden||now<warm){since=frames=0;requestAnimationFrame(watch);return}
 frames++;if(!since)since=now
 if(now-since>2000){const fps=frames*1000/(now-since);frames=0;since=now
  slow=fps<31?slow+1:0
  if(slow>=2&&quality.steps.length){slow=0;quality.steps.shift()();size()}}
 if(quality.steps.length)requestAnimationFrame(watch)
}
requestAnimationFrame(watch)
addEventListener('resize',size)
new ResizeObserver(size).observe(R.domElement)
buildPost()
// Compile every shader now, including the close-up chair and food that stay hidden until
// the food step, so the first camera move into them doesn't stall on shader compiles.
{
 const hidden=[]
 for(const o of [H.hero])if(!o.visible){o.visible=true;hidden.push(o)}
 const sample=seatMenu.sampler();H.hero.add(sample)
 const done=()=>{for(const o of hidden)o.visible=false;sample.removeFromParent();H.redraw()}
 R.compileAsync?R.compileAsync(S,C).then(done,done):(R.compile(S,C),done())
}
// Console handle for tuning: hallFX.bloom.strength, hallFX.ao.blendIntensity, …
window.hallFX={get composer(){return composer},newSpeakers,rear,room,quality,leather,seats,bloom,ao,finish,downlights,screen,floor,quilted,onyx,wood,R}
