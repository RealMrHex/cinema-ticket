import * as T from 'three'

// What the cinema screen shows, drawn in a shader from two text cards and the film's poster:
//  0 - 4.6 s a welcome card ("welcome to Loge") over a breathing warm glow, with a light sweep
//  4.2 s -   the picked film: its poster blurred to fill the screen, the sharp poster on the
//            right and the title card (title, hall, showtime, seats) on the left.
// Without a poster (offline file: the CDN allows no WebGL use) the title card sits centred.
export function projector(){
 const blank=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);blank.needsUpdate=true
 const uniforms={time:{value:0},gain:{value:0},poster:{value:blank},posterAspect:{value:.8},hasPoster:{value:0},
  welcome:{value:blank},card:{value:blank}}
 const material=new T.ShaderMaterial({uniforms,vertexShader:`
 varying vec2 uv0;
 void main(){uv0=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec2 uv0;
 uniform float time,gain,posterAspect,hasPoster;
 uniform sampler2D poster,welcome,card;
 const float screenAspect=1.777778;
 void main(){
  vec2 uv=uv0;
  vec2 c=(uv-.5)*vec2(screenAspect,1.);
  // Welcome: warm glow that breathes, the card, and a light band sweeping across it.
  float glow=exp(-dot(c-vec2(0.,.1),c-vec2(0.,.1))*3.2)*(.75+.25*sin(time*1.3));
  vec3 intro=vec3(.03,.012,.008)+vec3(.42,.16,.06)*glow;
  vec4 w=texture2D(welcome,uv);
  float sweep=exp(-pow((uv.x-(1.25-(time-.4)*.55))*7.,2.));
  intro=mix(intro,w.rgb*(1.+1.4*sweep),w.a*smoothstep(.25,1.1,time));
  // Film: blurred poster filling the screen, drifting slowly.
  float drift=1.08-.035*sin(time*.11);
  vec2 pu=(uv-.5)*vec2(1.,1./(posterAspect*screenAspect))/drift+.5;
  vec3 bg=texture2D(poster,pu,6.5).rgb*.27*hasPoster;
  bg+=vec3(.05,.025,.02)*(1.-hasPoster)+vec3(.24,.09,.04)*exp(-dot(c,c)*2.4)*(1.-hasPoster);
  bg*=1.-.55*dot(c,c);
  // Sharp poster panel, right of centre and high: from a seat the row in front hides the
  // screen's lower third, and a phone frame crops its far edges.
  float ph=.64,pw=ph*posterAspect/screenAspect;
  float k=smoothstep(4.5,5.8,time);
  vec2 centre=vec2(.635,.6),hs=vec2(pw,ph)*.5*(.96+.04*k);
  vec2 q=(uv-centre)/hs;
  float inside=step(abs(q.x),1.)*step(abs(q.y),1.);
  vec3 sharp=texture2D(poster,q*.5+.5).rgb;
  vec2 o=max(abs(q)-1.,0.)*hs/vec2(.02);
  float shade=exp(-dot(o,o))*(1.-inside);
  vec3 film=bg*(1.-.6*shade*hasPoster);
  film=mix(film,sharp,inside*hasPoster*k);
  vec4 t=texture2D(card,uv);
  film=mix(film,t.rgb,t.a*smoothstep(4.9,6.2,time));
  vec3 col=mix(intro,film,smoothstep(4.2,5.,time));
  col*=1.-.4*smoothstep(.25,1.,length(c*vec2(.6,1.)));
  gl_FragColor=vec4(mix(vec3(.055,.043,.039),col,gain),1.);
  #include <colorspace_fragment>
 }`})
 return {material,uniforms}
}

// The two text cards, drawn once per film/booking on 16:9 canvases.
const W=2048,H=1152
function canvas(){const c=document.createElement('canvas');c.width=W;c.height=H;return c}
function texture(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const spaced=s=>s.toUpperCase().split('').join('\u200a')
export function welcomeCard(){
 const c=canvas(),x=c.getContext('2d')
 x.textAlign='center';x.direction='rtl';x.fillStyle='#fff3e2'
 x.font='800 124px Pinar,Ravi';x.fillText('به سینما لُژ خوش آمدید',W/2,H*.4)
 x.font='600 38px Ravi';x.fillStyle='#ffe6c8cc';x.direction='ltr';x.fillText(spaced('Loge Cinema'),W/2,H*.48)
 x.fillStyle='#ffe6c8';x.fillRect(W/2-60,H*.52,120,3)
 x.direction='rtl';x.font='500 40px Ravi';x.fillStyle='#ffffff99';x.fillText('لطفاً تلفن همراه خود را بی‌صدا کنید',W/2,H*.6)
 return texture(c)
}
export function filmCard(tex,{name,en,info,seats},withPoster){
 const c=tex?.image||canvas(),x=c.getContext('2d')
 x.clearRect(0,0,W,H)
 x.textAlign='center';x.direction='rtl';x.shadowColor='#000c';x.shadowBlur=30
 const line=[info,seats].filter(Boolean).join('  ·  ')
 if(withPoster){
  // Beside the poster, kept above the lower third (hidden by the row in front).
  const cx=W*.315
  x.fillStyle='#ffffffb3';x.font='600 34px Ravi';x.fillText('اکنون در سالن',cx,H*.33)
  x.fillStyle='#fff6ea';x.font='800 '+(name.length>12?72:88)+'px Pinar,Ravi';x.fillText(name,cx,H*.43)
  if(en){x.direction='ltr';x.font='600 30px Ravi';x.fillStyle='#ffffffcc';x.fillText(spaced(en),cx,H*.49);x.direction='rtl'}
  x.shadowBlur=0;x.fillStyle='#ffffff55';x.fillRect(cx-60,H*.53,120,3)
  x.fillStyle='#ffffffe6';x.font='600 34px Ravi';if(info)x.fillText(info,cx,H*.6);if(seats)x.fillText(seats,cx,H*.66)
 }else{
  x.fillStyle='#ffffffb3';x.font='600 38px Ravi';x.fillText('اکنون در سالن',W/2,H*.36)
  x.fillStyle='#fff6ea';x.font='800 '+(name.length>14?104:128)+'px Pinar,Ravi';x.fillText(name,W/2,H*.49)
  if(en){x.direction='ltr';x.font='600 36px Ravi';x.fillStyle='#ffffffcc';x.fillText(spaced(en),W/2,H*.565);x.direction='rtl'}
  x.shadowBlur=0;x.fillStyle='#ffffff55';x.fillRect(W/2-70,H*.61,140,3)
  x.fillStyle='#ffffffe6';x.font='600 40px Ravi';x.fillText(line,W/2,H*.69)
 }
 if(tex){tex.needsUpdate=true;return tex}
 return texture(c)
}
