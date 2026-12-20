// The 3D hall is heavy to build, so it loads after the movie screen has painted.
let room=null
// HALL=false: the 3D seat hall is not drawn; the seat step shows a grey placeholder box
// instead (used while tuning the showtime → seats morph).
const HALL=true
const display=(v,...a)=>HALL||v!=='hall'||browsing?room?.display(v,...a):undefined,pick=e=>room?.pick(e),skip=()=>room?.skip(),setTitle=(...a)=>room?.setTitle(...a)
import {animate,stagger} from 'motion'
import thumbs from './thumbnails.js'
const modelOf=[0,1,3,2]  // menu order -> thumbnails.js / snacks.js order (see seatfood.js)
const $=s=>document.querySelector(s),html=(s,v)=>$(s).innerHTML=v,num=n=>n.toLocaleString('fa-IR'),price=n=>num(n*1000)+' تومان',dialog=$('dialog')
/*! UI icons from IconMCP (https://iconmcp.com), MIT licence: outline set on a 16-unit grid. */
const glyphs={
arrow:'<g transform="rotate(180 8 8)"><line x1="2.75" y1="8" x2="13.25" y2="8"/><path d="M8.5 3.25 L13.25 8 L8.5 12.75"/></g>',
back:'<line x1="2.75" y1="8" x2="13.25" y2="8"/><path d="M8.5 3.25 L13.25 8 L8.5 12.75"/>',
close:'<line x1="3.75" y1="3.75" x2="12.25" y2="12.25"/><line x1="12.25" y1="3.75" x2="3.75" y2="12.25"/>',
down:'<g transform="rotate(90 8 8)"><path d="M5.875 3.75 L10.125 8 L5.875 12.25"/></g>',
lock:'<path d="M5.25 7 V5 A2.75 2.75 0 0 1 10.75 5 V7"/><rect x="3" y="7" width="10" height="7" rx="2"/><line x1="8" y1="9.75" x2="8" y2="11.25"/>',
tick:'<path d="M2.75 8.5 L6.25 12 L13.25 4.5"/>',
plus:'<line x1="8" y1="3" x2="8" y2="13"/><line x1="3" y1="8" x2="13" y2="8"/>',
trash:'<path d="M2.75 4.25 H13.25"/><path d="M6.25 4.25 V2.75 H9.75 V4.25"/><path d="M4 4.25 L4.75 13.25 H11.25 L12 4.25"/><line x1="6.75" y1="7" x2="6.75" y2="10.75"/><line x1="9.25" y1="7" x2="9.25" y2="10.75"/>',
edit:'<path d="M10.5 2.75 L13.25 5.5 L5.75 13 H3 V10.25 Z"/><line x1="9" y1="4.25" x2="11.75" y2="7"/>',
// Menu: popcorn bucket, soda with straw, cake slice, burger.
popcorn:'<path d="M3.5 6.25 L4.75 14 H11.25 L12.5 6.25 Z"/><line x1="7" y1="6.25" x2="7.4" y2="14"/><line x1="9" y1="6.25" x2="8.6" y2="14"/><path d="M3.75 6.25 A1.6 1.6 0 0 1 5.5 3.9 A1.8 1.8 0 0 1 8.6 3 A1.7 1.7 0 0 1 11.4 4.4 A1.5 1.5 0 0 1 12.25 6.25"/>',
soda:'<path d="M4.25 5.75 L5.25 14.25 H10.75 L11.75 5.75"/><path d="M3.75 4.25 H12.25 V5.75 H3.75 Z"/><path d="M8.5 4.25 L9.25 1.75 H11"/><line x1="4.7" y1="9.5" x2="11.3" y2="9.5"/>',
cake:'<path d="M2.5 13.25 H13.5 V8.5 L2.5 5.75 Z"/><path d="M2.5 9.4 L13.5 11"/><path d="M10.4 7.7 C10.4 6.1 12.2 5.6 12.2 4.1"/><circle cx="12.2" cy="3.4" r=".55"/>',
burger:'<path d="M2.75 7.25 C2.75 3.6 13.25 3.6 13.25 7.25 Z"/><path d="M2.25 9.25 H13.75"/><path d="M3 11 C5 10 6.5 12 8 11 C9.5 10 11 12 13 11"/><path d="M3 12.5 H13 V13.5 A1 1 0 0 1 12 14.5 H4 A1 1 0 0 1 3 13.5 Z"/>'}
// Menu pictures: renders of the redesigned dishes (thumbnails.js, in snacks.js model order).
const dishPic=i=>'<img alt="" src="'+thumbs[modelOf[i]]+'">'
let icon=n=>'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.17" stroke-linecap="round" stroke-linejoin="round">'+glyphs[n]+'</svg>'
// Titles, cover art, ratings, lengths and directors from filimo.com (cover art is
// loaded from Filimo's CDN at runtime). Summaries are our own one-liners.
const F='https://static.cdn.asset.filimo.com/flmt/mov_cvr_filimo_ver_'
const movies=[
{t:'من در نقش راکی',en:'I Play Rocky',g:'بیوگرافی، کمدی',d:125,age:'+۱۸',r:8.2,dir:'پیتر فارلی',img:F+'195384_227.jpg?width=960&quality=80&sharpen=50&secret=k3zirPlI45zpVwWGg4lKGw',times:['۱۶:۳۰','۱۹:۰۰','۲۱:۴۵'],s:'سیلوستر استالونهٔ جوان و گمنام، فیلمنامهٔ «راکی» را نوشته و حاضر نیست نقش اصلی را به هیچ ستاره‌ای بسپارد.'},
{t:'گاو',en:'The Cow',g:'درام، خانوادگی',d:105,age:'+۱۵',r:7.8,dir:'داریوش مهرجویی',img:F+'114_976.jpg?width=960&quality=80&sharpen=50&secret=Moco3-x5w6lZP2OEFw9mtw',times:['۱۵:۰۰','۱۸:۰۰'],s:'دلبستگی مشهدی حسن به گاوش آن‌قدر عمیق است که مرگ ناگهانی حیوان، همهٔ روستا را به هراس می‌اندازد.'},
{t:'کلی فیس',en:'Clayface',g:'وحشت، علمی‌تخیلی',d:101,age:'+۱۸',r:7.3,dir:'جیمز واتکینز',img:F+'179469_800.jpg?width=960&quality=80&sharpen=50&secret=06LzoPz9zpDwCtKLOF9gGg',times:['۲۰:۳۰','۲۳:۰۰'],s:'بازیگری که چهره‌اش آسیب دیده، تن به آزمایشی می‌دهد که او را به موجودی از گِل و خشم بدل می‌کند.'},
{t:'بدون تاریخ بدون امضا',en:'No Date, No Signature',g:'درام، معمایی',d:103,age:'+۱۸',r:7.2,dir:'وحید جلیلوند',img:F+'25549_802.jpg?width=960&quality=80&sharpen=50&secret=2Rtz-0YugmXyekMPAOhgAQ',times:['۱۷:۰۰','۱۹:۳۰','۲۲:۰۰'],s:'یک تصادف کوچک شبانه، پزشکی قانونی را با پرسشی اخلاقی روبه‌رو می‌کند که راه گریزی از آن ندارد.'},
{t:'پسر خوب',en:'Heel',g:'جنایی، درام',d:105,age:'+۱۸',r:6.8,dir:'یان کوماسا',img:F+'203988_903.jpg?width=960&quality=80&sharpen=50&secret=cJ2m-IMj0iuHpDOHv6G3ng',times:['۱۸:۴۵','۲۱:۱۵'],s:'جوانی سرکش ربوده می‌شود تا خانواده‌ای عجیب، به روش خشن خودشان او را «اصلاح» کنند.'},
{t:'تو نمی‌تونی بری',en:"You Can't Leave",g:'اکشن، وحشت',d:97,age:'+۱۸',r:6.5,dir:'اسکات واین هاوسر',img:F+'203723_202.jpg?width=960&quality=80&sharpen=50&secret=tkiNq2mBHc6m6PKok7vkjg',times:['۲۱:۰۰','۲۳:۳۰'],s:'جست‌وجوی یک دوست گمشده در جنگلی تاریک، گروهی از دوستان را به کلبه‌ای نفرین‌شده می‌کشاند.'},
{t:'چطور از بانک سرقت کنید',en:'How to Rob a Bank',g:'اکشن، جنایی',d:121,age:'+۱۸',r:6.3,dir:'دیوید لیچ',img:F+'202768_862.jpg?width=960&quality=80&sharpen=50&secret=WTBwWqPtRni9FBvF18ujKQ',times:['۱۶:۰۰','۱۹:۱۵','۲۲:۳۰'],s:'سارقانی که سرقت‌هایشان را در شبکه‌های اجتماعی پخش می‌کنند، حالا پلیس را درست پشت سر خود دارند.'}]
// Each day gets its own programme: today uses the film's listed times, later days draw a
// repeatable 2 slots from the cinema's grid (same film + day always gives the same times).
// At most two showtimes per day.
const grid=['۱۱:۳۰','۱۳:۰۰','۱۴:۱۵','۱۵:۰۰','۱۶:۰۰','۱۶:۳۰','۱۷:۱۵','۱۸:۰۰','۱۸:۴۵','۱۹:۳۰','۲۰:۱۵','۲۱:۰۰','۲۱:۴۵','۲۲:۳۰','۲۳:۱۵']
// Halls and their ticket prices (thousand toman). Each showtime gets one, fixed per movie,
// day and slot; the two times of a day always land in different halls.
const halls=[['سالن VIP',450],['سالن IMAX',390],['سالن ۱',280],['سالن ۲',250]]
function hallFor(mi,d,s){const h=((mi+1)*31+d*17)%halls.length;return halls[(h+s*(1+(mi+d)%3))%halls.length]}
const hall=()=>hallFor(movie,day,slot)
function timesFor(mi,d){
 if(!d)return movies[mi].times.slice(-2)
 let seed=(mi+1)*7919+d*104729
 const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 const n=2,pick=new Set()
 while(pick.size<n)pick.add(Math.floor(rnd()*grid.length))
 return [...pick].sort((a,b)=>a-b).map(k=>grid[k])
}
let browsing=true,movie=0,pm=0,ps=-1,bd=0
const menu=[['پاپ‌کورن کره‌ای',95,'popcorn'],['لیموناد',55,'soda'],['کیک شکلاتی',125,'cake'],['مینی‌برگر مخصوص',260,'burger']]
let dates=Array.from({length:5},(_,i)=>{let d=new Date();d.setDate(d.getDate()+i);return [i<2?['امروز','فردا'][i]:d.toLocaleDateString('fa-IR',{weekday:'long'}),d.toLocaleDateString('fa-IR',{day:'numeric',month:'long'})]})
let askBack=false,quietDraw=false,pending='',times=timesFor(0,0),day=0,slot=1,selected=[],cart={},step=0,ret=0,active='',view='hall',rows=[6,6,5].map((n,j)=>Array.from({length:n},(_,i)=>'ABC'[j]+(i+1))),all=rows.flat()
const unavailable=()=>['A2','B5','C1'].map(id=>all[(all.indexOf(id)+day*2+slot*3+movie*5+14)%17])
const counts=()=>menu.map((_,i)=>selected.reduce((sum,id)=>sum+cart[id][i],0)),subtotal=()=>counts().reduce((s,n,i)=>s+n*menu[i][1],0),total=()=>selected.length*hall()[1]+subtotal()
let btn=(k,label,c='',attr='')=>'<button type="button" class="'+c+'" data-act="'+k+'" '+attr+'>'+label+'</button>'
function modal(title,body){html('dialog h3',title);html('dialog section',body);if(!dialog.open)dialog.showModal()}
const text=['انتخاب صندلی','پذیرایی','بررسی رزرو'],film=()=>movies[movie]
html('.close',icon('close'));$('.close').onclick=()=>dialog.close()
function draw(anim=-1){
const food=step===1
document.body.className=['','food','review'][step]
if(browsing)return drawBrowse()
html('header',btn(step===1?'step'+ret:step?'step0':'back2',icon('back'),'','aria-label="بازگشت"')+'<h1 class="sr">'+text[step]+'</h1>')
$('#progress i').style.width=(step+2)*100/4+'%'
{const im=$('.film img');if(im.getAttribute('src')!==film().img)im.src=film().img}html('.film h2',film().t)
html('.film small',dates[day].join('، ')+' · سانس '+times[slot])
html('#slot','<b><bdi>'+hall()[0]+'</bdi></b><small>سینما لُژ</small>')
$('.legend').hidden=!!step||!HALL;$('.screen').hidden=!!step;$('article').classList.toggle('ph',!HALL&&!step)
html('#spots',step||!HALL?'':all.map(id=>{
let taken=unavailable().includes(id),sel=selected.includes(id)
return btn('seat'+id,'<span>'+(taken?icon('lock'):sel?icon('tick'):id)+'</span>',sel?'sel':'','id="s'+id+'" aria-label="صندلی '+id+(taken?' رزرو شده':'')+'" aria-pressed="'+sel+'" '+(taken?'disabled':''))}).join(''))
let chips='<div class="chips">'+selected.map(id=>btn('chip'+id,id+(food?'':icon('close')),'chip '+(active===id?'selected':''),'aria-label="'+(food?'سفارش برای ':'حذف ')+id+'"')).join('')+'</div>'
let summary
// Seat step: no row here. The per-seat price, ticket count and total are in the footer;
// seats are un-picked by tapping them in the hall.
if(!step)summary=''
// Food panel: the seat, a quiet remove action, then hairline rows with a square toggle.
if(food&&confirming){
 // What goes with the seat: its ticket and each ordered food, then what comes off the total.
 let got=menu.map((m,i)=>cart[active][i]?i:-1).filter(i=>i>=0),off=hall()[1]+got.reduce((t,i)=>t+menu[i][1],0)
 summary='<div class="ask"><div class="askhead">'+btn('keep',icon('back'),'sheetback','aria-label="بازگشت"')+'<div class="stitle"><b>حذف صندلی <bdi>'+active+'</bdi>؟</b></div></div>'
  +'<div class="askrow">'+(room?.seatThumb?.()?'<span class="dish"><img alt="" src="'+room.seatThumb()+'"></span>':'<span class="code"><bdi>'+active+'</bdi></span>')+'<span class="txt">بلیط صندلی<small>ردیف <bdi>'+active[0]+'</bdi> · شماره '+num(+active.slice(1))+' · '+hall()[0]+'</small></span><span>'+price(hall()[1])+'</span></div>'
  +(got.length?'<div class="askrow"><span class="thumbs">'+got.map(dishPic).join('')+'</span><span class="txt">پذیرایی<small>'+got.map(i=>menu[i][0]).join('، ')+'</small></span><span>'+price(off-hall()[1])+'</span></div>':'')
  +'<div class="askoff">کسر از جمع کل<b>−'+price(off)+'</b></div></div>'
}
else if(food)summary='<div class="fhead">'+btn('step'+ret,icon('back'),'sheetback','aria-label="بازگشت"')+'<div class="stitle"><b>پذیرایی صندلی <bdi>'+active+'</bdi></b></div>'+(pending===active?'':btn('del'+active,icon('trash')+'حذف صندلی','ghostbtn','aria-label="حذف صندلی '+active+'"'))+'</div><div class="menu">'+menu.map(([n,v],i)=>{
let on=cart[active][i]
return btn((on?'sub':'add')+i,'<span class="dish">'+dishPic(i)+'</span><span class="txt"><b>'+n+'</b><small>'+price(v)+'</small></span><span class="tog">'+icon(on?'tick':'plus')+'</span>','dish-row'+(on?' on':''),'aria-pressed="'+!!on+'" aria-label="'+(on?'حذف ':'افزودن ')+n+'"')}).join('')+'</div>'
// Review: one compact row per seat (seat, its food, its own subtotal, edit/remove), then
// the payment breakdown.
if(step===2){
let rowsHtml=selected.map(id=>{
 let got=menu.map((m,i)=>cart[id][i]?i:-1).filter(i=>i>=0),f=got.reduce((t,i)=>t+menu[i][1],0)
 // One card per seat. Top: the seat, edit / remove. Bottom: its food as small 3D tiles and
 // the seat's own total (ticket + food).
 const tiles=got.length?got.map(i=>'<span class="ft" title="'+menu[i][0]+'">'+dishPic(i)+'<small>'+menu[i][0]+'</small></span>').join(''):'<em>بدون پذیرایی</em>'
 const sum='<div class="stot"><small class="sbreak">بلیط '+price(hall()[1])+(f?' · پذیرایی '+price(f):'')+'</small><span class="ssum">'+price(hall()[1]+f)+'</span></div>'
 // Compact grid cards: seat + edit/remove, the food tiles, the seat's total. Deleting keeps
 // the card's size: red title, the total line becomes cancel / delete.
 if(confirming===id)return '<div class="scard asking" data-row="'+id+'"><div class="shead"><b>حذف <bdi>'+id+'</bdi>؟</b></div>'
  +'<div class="sfoot"><span class="foods">'+tiles+'</span></div>'
  +'<div class="sbtns">'+btn('keep','انصراف','ghostbtn')+btn('drop'+id,'حذف','danger mini')+'</div></div>'
 return '<div class="scard" data-row="'+id+'"><div class="shead"><b><bdi>'+id+'</bdi></b><small class="srow">ردیف <bdi>'+id[0]+'</bdi> · شماره '+num(+id.slice(1))+'</small>'
  +'<span class="acts">'+btn('chip'+id,icon('edit'),'sq','aria-label="ویرایش پذیرایی '+id+'"')+btn('del'+id,icon('trash'),'sq','aria-label="حذف صندلی '+id+'"')+'</span></div>'
  +'<div class="sfoot"><span class="foods">'+tiles+'</span></div>'+sum+'</div>'}).join('')
summary='<div class="sect"><b>بررسی نهایی</b>'+btn('step0',icon('plus')+'افزودن','ghostbtn')+'</div><div class="sgrid">'+rowsHtml+'</div><div class="sect pay"><b>جزئیات پرداخت</b></div><div class="line">بلیط × '+num(selected.length)+'<span>'+price(hall()[1]*selected.length)+'</span></div><div class="line">پذیرایی<span>'+(subtotal()?price(subtotal()):'—')+'</span></div>'
}
let sx=$('.chips')?.scrollLeft||0
html('#summary',summary)
if($('.chips')){$('.chips').scrollLeft=sx;if(food&&anim<0)$('.selected')?.scrollIntoView({block:'nearest',inline:'nearest'})}
const each=!step&&!selected.length
html('footer>div>small',each?'هر صندلی':'جمع کل'+(!step?' · '+num(selected.length)+' بلیط':''))
html('#total',num((each?hall()[1]:total())*1000)+' <small>تومان</small>')
const deleting=!!confirming&&step===1
html('#next',deleting?icon('trash')+'حذف صندلی '+active:['بررسی رزرو',ret?'ذخیره':'تأیید صندلی '+active,'پرداخت'][step]+icon('arrow'))
$('#next').classList.toggle('del',deleting);$('footer').classList.toggle('deleting',deleting)
$('#next').disabled=!selected.length
// A seat on hold (not confirmed yet) keeps its free colour in the 3D hall: no white flash.
if(quietDraw)return  // panel-only update (delete question): the 3D scene keeps going untouched
display(view,pending?selected.filter(v=>v!==pending):selected,unavailable(),active,cart[active]||[],anim,undefined,cart);screenInfo()}
// The 3D screen's film card: title, hall, showtime and seats (redrawn only when they change).
let screenKey=''
function screenInfo(){if(!room?.show)return;const i={img:film().img,name:film().t,en:film().en,info:hall()[0]+' · سانس '+times[slot],seats:selected.length?'صندلی '+selected.join(' · '):''},k=JSON.stringify(i);if(k!==screenKey){screenKey=k;room.show(i)}}
// Brand: a screen arc over a row of three recliners, beside the wordmark.
const mark='<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#fff"/><path d="M7 11.2Q16 6.6 25 11.2" stroke="#000" stroke-width="2.3" fill="none" stroke-linecap="round"/><rect x="7" y="16" width="5.2" height="9" rx="1.8"/><rect x="13.4" y="16" width="5.2" height="9" rx="1.8"/><rect x="19.8" y="16" width="5.2" height="9" rx="1.8"/></svg>'
const logo='<div class="brand">'+mark+'<div><b>لُژ</b><small>LOGE CINEMA</small></div></div>'
// Showtime helpers: Persian "HH:MM" <-> minutes.
const mins=t=>{let [h,m]=t.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).split(':');return h*60+ +m}
const clock=n=>[Math.floor(n/60)%24,n%60].map(v=>v.toLocaleString('fa-IR',{minimumIntegerDigits:2,useGrouping:false})).join(':')
const past=(d,t)=>{if(d)return false;let n=new Date();return mins(t)<=n.getHours()*60+n.getMinutes()+15}
// ===== Step 1: home. A flat cover flow of real posters over an ambient blur of the
// centred one. Picking it morphs that poster and title into an in-page showtime view.
let sub=0,leaving=false,built=false,busy=false,pos=0,glide=null,drag=null,dragged=false
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const springy={type:'spring',stiffness:260,damping:30,mass:.9}
function drawBrowse(){
 document.body.className='browse'+(sub?' planning':'')+(leaving?' leaving':'')
 html('header',sub?btn('unplan',icon('back'),'','aria-label="بازگشت به فیلم‌ها"')+'<h1 class="sr">انتخاب سانس</h1>':'<h1 class="sr">انتخاب فیلم</h1>')
 if(!built)buildBrowse()
 footer()
 display('hall',[],[],'',[],-1)
}
function buildBrowse(){
 built=true
 html('#movies','<div class="ambient" aria-hidden="true"></div>'
 +'<div class="hello"><div><small>سینما لُژ</small><h2><b>روی پرده</b></h2></div><span>'+num(movies.length)+' فیلم</span></div>'
 +'<div class="flow" role="listbox" aria-label="فیلم‌های در حال اکران">'+movies.map((v,i)=>'<button type="button" class="card" data-act="mv'+i+'" role="option" aria-label="'+v.t+'"><img alt="" src="'+v.img+'" draggable="false" decoding="async"></button>').join('')+'</div>'
 +'<div class="dots">'+movies.map(()=>'<i></i>').join('')+'</div><div class="detail" aria-live="polite"></div>')
 if(!$('.plan'))$('main').insertAdjacentHTML('beforeend','<section class="plan" aria-label="انتخاب روز و سانس" hidden></section>')
 // fit() measures the details' height, so fill them first.
pos=pm;detail(false);fit();layout();dots();ambient()
 const f=$('.flow')
 f.onpointerdown=e=>{glide?.stop();drag={x:e.clientX,p:pos,lx:e.clientX,lt:e.timeStamp,v:0,moved:false,id:e.pointerId};dragged=false}
 f.onpointermove=e=>{
  if(!drag)return
  const dx=e.clientX-drag.x
  if(!drag.moved){if(Math.abs(dx)<6)return;drag.moved=true;f.setPointerCapture(drag.id)}
  // RTL: later movies sit to the left, so dragging right reveals them.
  let p=drag.p+dx/step_(),max=movies.length-1
  if(p<0)p*=.35;if(p>max)p=max+(p-max)*.35
  const dt=Math.max(e.timeStamp-drag.lt,1);drag.v=.7*drag.v+.3*(e.clientX-drag.lx)/dt;drag.lx=e.clientX;drag.lt=e.timeStamp
  pos=p;layout()
 }
 f.onpointerup=f.onpointercancel=()=>{
  if(!drag)return
  const d=drag;drag=null
  if(!d.moved)return
  dragged=true
  const v=d.v*1000/step_(),target=Math.max(0,Math.min(movies.length-1,Math.round(pos+Math.max(-1,Math.min(1,v*.12)))))
  glideTo(target,Math.max(-8,Math.min(8,v)))
 }
}
const step_=()=>($('.card')?.offsetWidth||240)*.8
// Every frame: neighbours step back in depth, slide out to the edges and fall into shadow.
function layout(){
 const S=step_()
 document.querySelectorAll('.card').forEach((c,i)=>{
  const d=i-pos,a=Math.abs(d),sg=Math.sign(d)
  const x=-sg*(Math.min(a,1)*S+Math.max(a-1,0)*S*.35)
  c.style.transform='perspective(1200px) translate3d(calc(-50% + '+x.toFixed(2)+'px),0,'+(-Math.min(a,2.5)*150).toFixed(1)+'px)'
  c.style.setProperty('--vis',a>2.6?0:1);c.style.zIndex=100-Math.round(a*10)
  c.style.setProperty('--shade',(Math.min(a,1.5)*.5).toFixed(3))
  c.tabIndex=a<.5?0:-1
 })
 const n=Math.max(0,Math.min(movies.length-1,Math.round(pos)))
 if(n!==pm){pm=n;ps=-1;footer();dots()
  // Title and background follow once the carousel rests on a film, not every film it passes.
  clearTimeout(restT);restT=setTimeout(rest,140)}
}
function glideTo(i,velocity=0){
 glide?.stop()
 if(reduce()){pos=i;layout();return}
 gTarget=i;glide=animate(pos,i,{...springy,velocity,restDelta:.0005,onUpdate:v=>{pos=v;layout()}})
}
// One bottom button for step 1: «انتخاب سانس» on the carousel, then in the showtime view it
// confirms the chosen day and time (disabled until a time is picked).
function footer(){
 const b=$('#next'),inPlan=sub&&!leaving,ok=inPlan&&ps>=0&&!past(bd,timesFor(pm,bd)[ps])
 const label=!inPlan?'انتخاب سانس':ok?'تأیید سانس '+timesFor(pm,bd)[ps]+' · '+dates[bd][0]:'یک سانس انتخاب کنید'
 if(b.textContent!==label){b.innerHTML=inPlan&&!ok?'<span class="sheen">'+label+'</span>':label+icon('arrow');if(!reduce()&&built)animate(b.children,{opacity:[0,1]},{duration:.3,ease:'easeOut'})}
 b.disabled=!!inPlan&&!ok
}
// Ambient light: the centred poster, blurred huge behind everything, cross-fading on change.
// Ambient light: each film's poster is painted once into a tiny canvas (32×40) and stretched
// to fill the screen, which reads as a soft blur without any live CSS blur. Changing film
// fades the new layer in on top while the old one stays fully lit underneath, so the
// background never dips or goes blank. This keeps iOS from dropping heavy layers mid-swipe.
const glows=[]
function glowOf(i){
 if(glows[i])return glows[i]
 const c=document.createElement('canvas');c.width=64;c.height=80
 const im=new Image()
 im.onload=()=>{
  // Shrink hard, then grow back in steps: smoothing averages it into a soft, even blur.
  // 3×4 keeps only the film's main colours (top, middle, bottom), so changing film reads as
  // a colour change, not light patches sliding around.
  const t=document.createElement('canvas');t.width=3;t.height=4;t.getContext('2d').drawImage(im,0,0,3,4)
  const m=document.createElement('canvas');m.width=12;m.height=16;const mg=m.getContext('2d');mg.imageSmoothingQuality='high';mg.drawImage(t,0,0,12,16)
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(m,0,0,64,80)
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,64,80)
 }
 im.src=movies[i].img
 return glows[i]=c
}
function ambient(){
 const box=$('.ambient');if(!box)return
 if(!box.children.length)movies.forEach((_,i)=>box.append(glowOf(i)))
 ;[...box.children].forEach((c,i)=>{
  if(i===pm){if(!c.classList.contains('on')){c.classList.remove('was');c.classList.add('on')}}
  else if(c.classList.contains('on')){c.classList.remove('on');c.classList.add('was')}
  else c.classList.remove('was')
 })
}
// Age rating as coloured outline text (no fill), coloured by how restrictive it is.
// Shown at the end of the director line, coloured by how restrictive it is.
const age=m=>{const n=+m.age.replace(/[^۰-۹0-9]/g,'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
 return '<b class="age a'+(n>=18?18:n>=15?15:n>=12?12:0)+'" aria-label="رده سنی '+m.age+'"><bdi>'+m.age+'</bdi></b>'}
function detail(anim){
 const m=movies[pm],d=$('.detail');if(!d)return
 d.innerHTML='<small class="en">'+m.en+'</small><h2><span>'+m.t+'</span></h2><div class="meta"><span class="imdb"><b>IMDb</b>'+num(m.r)+'</span><span class="g">'+m.g+'</span><i></i><span>'+num(m.d)+' دقیقه</span></div><p>'+m.s+'</p><small class="dir">کارگردان: '+m.dir+'<i class="sep"></i>رده سنی '+age(m)+'</small>'
}
// ----- in-page showtime view. The centred poster and its title are shared elements:
// they fly from the carousel into the view's header (FLIP), everything else makes way.
const dayChips=()=>dates.map(([w,x],i)=>{
 const n=timesFor(pm,i).filter(t=>!past(i,t)).length,[dn,mo]=x.split(' ')
 return btn('bday'+i,'<small>'+w+'</small><b>'+dn+'</b><span>'+mo+'</span>',i===bd?'on':'',(n?'':'disabled ')+'aria-pressed="'+(i===bd)+'"')}).join('')
const timeCards=()=>timesFor(pm,bd).map((t,s)=>{
 const gone=past(bd,t)
 return btn('show'+s,'<b>'+t+'</b><small>'+(gone?'پایان فروش':'تا '+clock(mins(t)+movies[pm].d))+'</small><span dir="rtl"><bdi>'+hallFor(pm,bd,s)[0]+'</bdi> · <bdi>'+price(hallFor(pm,bd,s)[1])+'</bdi></span><i>'+icon('tick')+'</i>',ps===s&&!gone?'on':'',(gone?'disabled ':'')+'aria-label="سانس '+t+'"')}).join('')
function fillPlan(){
 const m=movies[pm]
 $('.plan').innerHTML='<div class="plan-hero"><img class="plan-poster" alt="" src="'+m.img+'"><div class="plan-title"><small class="en">'+m.en+'</small><h2><span>'+m.t+'</span></h2>'
  +'<div class="meta"><span class="imdb"><b>IMDb</b>'+num(m.r)+'</span><span>'+num(m.d)+' دقیقه</span></div><small class="dir">'+m.g+'<i class="sep"></i>رده سنی '+age(m)+'</small></div></div>'
  +'<h3 class="plan-label">روز</h3><div class="days">'+dayChips()+'</div>'
  +'<h3 class="plan-label">سانس</h3><div class="timegrid">'+timeCards()+'</div>'
}
const planRows=()=>document.querySelectorAll('.plan-title .en,.plan-title .meta,.plan-title .dir,.plan-label,.days>*,.timegrid>*')
// Home elements that make way are hidden by body classes (.planning / .leaving) in CSS, so
// nothing that runs later (carousel layout, a resize, a detail fade) can bring them back.
const homeBits=()=>[...document.querySelectorAll('.hello,.dots,.detail>*,footer')]
const ease=[.2,.75,.2,1],fly={type:'spring',stiffness:230,damping:29,mass:.9}
function settle(){
 // Finish any carousel glide first so the centred card and its title are final.
 const to=glide&&gTarget!=null?gTarget:Math.round(pos)
 glide?.stop();glide=null;gTarget=null;drag=null
 if(Math.abs(pos-to)>.001){pos=Math.max(0,Math.min(movies.length-1,to));layout()}
 rest()
 // Leave CSS transitions alone (e.g. the footer's colour fade between steps).
 homeBits().forEach(e=>{e.getAnimations().forEach(a=>a instanceof CSSTransition||a.cancel());e.style.opacity='';e.style.transform=''})
 document.querySelectorAll('.card').forEach(c=>{c.getAnimations().forEach(a=>a.cancel());c.style.removeProperty('opacity')})
}
let unlock=0,gTarget=null,restT=0
const rest=()=>{clearTimeout(restT);detail(true);ambient()}
const dots=()=>document.querySelectorAll('.dots i').forEach((e,i)=>e.className=i===pm?'on':'')
const lock=()=>{busy=true;clearTimeout(unlock);unlock=setTimeout(()=>busy=false,1200)}
const release=()=>{busy=false;clearTimeout(unlock)}
// FLIP one element from a source rect to where it is now.
// rad: the element's own corner radius. Scaled by k it would grow, so it is counter-scaled
// to stay visually constant and match the carousel card at both ends.
function flipFrom(el,r,origin,rad){
 const t=el.getBoundingClientRect(),k=r.width/t.width
 el.style.transformOrigin=origin
 const ox=origin.startsWith('right')?r.right-t.right:r.left-t.left
 if(rad)animate(el,{borderRadius:[rad/k+'px',rad+'px']},fly)
 return animate(el,{x:[ox,0],y:[r.top-t.top,0],scale:[k,1]},fly)
}
function flipTo(el,r,origin,rad){
 const t=el.getBoundingClientRect(),k=r.width/t.width
 el.style.transformOrigin=origin
 const ox=origin.startsWith('right')?r.right-t.right:r.left-t.left
 if(rad)animate(el,{borderRadius:rad/k+'px'},back)
 return animate(el,{x:ox,y:r.top-t.top,scale:k},back)
}
const back={type:'spring',stiffness:210,damping:28,mass:.9}
function openPlan(morph=true){
 if(busy||sub)return
 settle()
 if(timesFor(pm,bd).filter(t=>!past(bd,t)).length===0)bd=dates.findIndex((_,i)=>timesFor(pm,i).some(t=>!past(i,t)))
 const plan=$('.plan'),card=document.querySelectorAll('.card')[pm],title=$('.detail h2 span')
 const cr=card.getBoundingClientRect(),tr=title.getBoundingClientRect()
 sub=1;leaving=false;card.classList.add('hero');drawBrowse()
 fillPlan();plan.hidden=false;plan.scrollTop=0
 if(reduce())return
 if(!morph)return void (hide0(planRows()),animate(planRows(),{opacity:[0,1],y:[14,0]},{duration:.4,delay:stagger(.03),ease}))
 lock()
 flipFrom($('.plan-poster'),cr,'left top',10).then(release,release)
 flipFrom($('.plan-title h2 span'),tr,'right top')
 hide0(planRows());animate(planRows(),{opacity:[0,1],y:[18,0]},{duration:.45,delay:stagger(.035,{startDelay:.18}),ease})
}
function closePlan(){
 const plan=$('.plan');if(!plan||plan.hidden||busy||!sub)return
 const card=document.querySelectorAll('.card')[pm],title=$('.detail h2 span')
 const done=()=>{plan.hidden=true;plan.innerHTML='';plan.classList.remove('out');card.classList.remove('hero');sub=0;leaving=false;drawBrowse();release()}
 if(reduce())return done()
 lock();leaving=true;drawBrowse()
 plan.scrollTop=0
 const cr=card.getBoundingClientRect(),tr=title.getBoundingClientRect()
 plan.classList.add('out')
 // Exit in reverse order: showtimes first, then days, then the labels and meta.
 animate([...planRows()].reverse(),{opacity:0,y:12},{duration:.14,delay:stagger(.008),ease:[.4,0,1,1]})
 flipTo($('.plan-title h2 span'),tr,'right top')
 flipTo($('.plan-poster'),cr,'left top',10).then(done,done)
}
// Leaving for the seat step: drop the view without animating back.
function hidePlan(){const plan=$('.plan');if(plan){plan.hidden=true;plan.innerHTML=''}document.querySelectorAll('.card.hero').forEach(c=>c.classList.remove('hero'));sub=0;leaving=false;release()}
// Day change: swap the showtimes in place.
// Picking a time only selects it; the bottom button confirms.
function pickTime(i,el){
 ps=i
 document.querySelectorAll('.plan .timegrid button').forEach((b,j)=>b.classList.toggle('on',j===i))
 if(!reduce())animate(el,{scale:[.96,1]},{type:'spring',stiffness:500,damping:18})
 footer()
 if(!reduce())animate('#next',{scale:[.97,1]},{type:'spring',stiffness:500,damping:20})
}
function pickDay(i,el){
 if(bd===i)return
 if(bd!==i)ps=-1;bd=i;footer()
 document.querySelectorAll('.days button').forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-pressed',j===i)})
 if(!reduce())animate(el,{scale:[.94,1]},{type:'spring',stiffness:500,damping:18})
 const g=$('.plan .timegrid');g.innerHTML=timeCards()
 if(!reduce())animate(g.children,{opacity:[0,1],y:[10,0]},{duration:.35,delay:stagger(.04),ease})
}
// Tap feedback, then advance once the highlight has registered.
function choose(el,next,wait){
 if(busy)return;busy=true
 el.parentNode.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));el.classList.add('on')
 if(!reduce())animate(el,{scale:[.96,1]},{type:'spring',stiffness:500,damping:18})
 setTimeout(()=>{busy=false;next()},reduce()?0:wait)
}
function browse(n=1){pm=movie;ps=slot;bd=day;browsing=true;sub=0;built=false;draw();if(n)openPlan(false)}
// Poster size = whatever height is left once the heading, dots, details and button are
// placed, so every phone (and the home-screen app, where iOS misreports 100dvh) gets the
// biggest poster that fits without cutting the summary.
function fit(){
 const m=$('#movies'),f=$('.flow');if(!m||!f)return
 const used=[...m.children].reduce((h,c)=>c===f||getComputedStyle(c).position==='absolute'?h:h+c.offsetHeight,0)
 const pad=parseFloat(getComputedStyle(m).paddingTop)+parseFloat(getComputedStyle(f).marginTop)
 const avail=m.clientHeight-pad-used-36-8
 const cw=Math.max(170,Math.min(innerWidth*.7,300,avail/1.25))
 document.documentElement.style.setProperty('--fit',cw.toFixed(1)+'px')
}
addEventListener('resize',()=>{if(browsing&&built){fit();layout()}})
document.fonts?.ready.then(()=>{if(browsing&&built){fit();layout()}})
addEventListener('keydown',e=>{if(!browsing)return
 if(e.key==='Escape'&&sub)closePlan()
 if(!sub&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){const t=Math.max(0,Math.min(movies.length-1,pm+(e.key==='ArrowLeft'?1:-1)));glideTo(t)}})

// ===== Slide to confirm: only for the final purchase on the review step.
let knobX=0
function slider(){
 $('footer').insertAdjacentHTML('beforeend','<div class="slide" role="button" tabindex="0" aria-label="ثبت نهایی رزرو"><span class="fill"></span><span class="hint">برای پرداخت و ثبت بکشید</span><span class="knob">'+icon('arrow')+'</span><span class="done" aria-hidden="true">'+icon('tick')+'پرداخت شد</span></div>')
 const t=$('.slide'),k=t.querySelector('.knob'),max=()=>t.clientWidth-k.offsetWidth-6
 const set=x=>{knobX=x;k.style.transform='translateX('+(-x)+'px)';t.style.setProperty('--p',(x/max()).toFixed(3))}
 const fire=()=>{if(step!==2||t.classList.contains('ok'))return;const m=max();(reduce()?Promise.resolve(set(m)):animate(knobX,m,{type:'spring',stiffness:400,damping:34,onUpdate:set})).then(()=>{
  // Confirmed: the track turns green with a tick, then the ticket sequence starts.
  // Paid: the whole track fills green, the knob melts away and «✓ پرداخت شد» settles in.
  t.classList.add('ok');t.setAttribute('aria-label','پرداخت شد')
  setTimeout(()=>{reserve();setTimeout(()=>{set(0);t.classList.remove('ok');t.setAttribute('aria-label','ثبت نهایی رزرو')},900)},900)})}
 let d=null
 k.onpointerdown=e=>{d={x:e.clientX,x0:knobX,moved:false};k.setPointerCapture(e.pointerId)}
 k.onpointermove=e=>{if(!d)return;const dx=d.x-e.clientX;if(Math.abs(dx)>4)d.moved=true;set(Math.max(0,Math.min(max(),d.x0+dx)))}
 k.onpointerup=k.onpointercancel=()=>{if(!d)return;d=null
  if(knobX>max()*.8)return fire()
  animate(knobX,0,{type:'spring',stiffness:420,damping:28,onUpdate:set})
  if(!reduce())animate(t,{x:[0,-6,5,-3,0]},{duration:.35})}
 t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fire()}}
}
slider()
function confirmShow(){
 // Shared-element hand-off to the seat step: the poster, title and chosen showtime card
 // are lifted out as ghosts, the seat step renders underneath, then each ghost flies into
 // its new home (film thumbnail, film title, day/showtime selector).
 const src=!reduce()&&{poster:$('.plan-poster'),title:$('.plan-title h2 span')}
 const ghosts=src&&src.poster&&src.title?lift(src):null
 browsing=false;hidePlan()
 if(pm!==movie||ps!==slot||bd!==day){selected=[];active='';cart={}}
 movie=pm;slot=ps;day=bd;times=timesFor(movie,day)

 // .handoff turns off the seat step's CSS entrance so the ghosts' targets stay put.
 setTitle(film().t,film().en);step=0;view='hall';go(0)
 if(ghosts){document.body.dataset.handoff='1';land(ghosts)}
}
// Clone an element into a fixed overlay at its current place. wrapCls recreates the
// ancestor classes its CSS depends on (e.g. .timegrid for the showtime card).
function ghost(el,wrapCls,inner){
 const r=el.getBoundingClientRect(),w=document.createElement('div')
 w.className='ghost '+(wrapCls||'')
 w.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'
 const c=el.cloneNode(true);c.style.cssText='';c.removeAttribute('data-act')
 if(inner){const h=document.createElement(inner);h.append(c);w.append(h)}else w.append(c)
 document.body.append(w);return {w,c,r}
}
function lift(src){
 const g={poster:ghost(src.poster,'g-poster'),title:ghost(src.title,'plan-title g-title','h2')}
 g.next=liftBtn()
 g.title.c.style.whiteSpace='nowrap'
 return g
}
// The bottom button (#next) is one element whose size, colour and label change between
// steps: a plain copy of its old look reshapes into the new one, the old label fading out
// early and the real label fading in once the box matches exactly.
const tween={duration:.5,ease:[.32,.72,0,1]}
// Motion applies a fade's first keyframe on its next frame. iOS Safari can paint once before
// that, flashing the element fully visible. Set the start opacity right away.
const hide0=els=>[].concat(els&&els.length!==undefined&&!els.tagName?[...els]:els).forEach(e=>e&&(e.style.opacity='0'))
// Colour and glow change evenly across the morph (an ease-out jumps dark→white in ~0.1s,
// which reads as a flash).
const tone={duration:.5,ease:[.45,0,.25,1]}
// A label for the button copy that renders exactly like the real button's content:
// same icon size, gap, padding and type, so nothing resizes when the real one takes over.
function btnLabel(b){
 const cs=getComputedStyle(b),sp=document.createElement('span'),svg=b.querySelector('svg')
 sp.innerHTML=b.innerHTML
 sp.style.cssText='color:'+cs.color+';gap:'+cs.gap+';padding:0 '+cs.paddingRight+' 0 '+cs.paddingLeft+';font:'+cs.font+';letter-spacing:'+cs.letterSpacing
 const s2=sp.querySelector('svg')
 if(svg&&s2){const r=svg.getBoundingClientRect();s2.style.cssText='width:'+r.width+'px;height:'+r.height+'px;flex:none'}
 return sp
}
// Button shadows: an outer glow when enabled, an inset 1px border when disabled. Give both
// states both shadows (missing one transparent) so they interpolate instead of jumping.
function shadows(v){
 const parts=(v&&v!=='none'?v.split(/,(?![^(]*\))/):[]).map(x=>x.trim())
 const out=parts.find(x=>!x.includes('inset'))||'rgba(0, 0, 0, 0) 0px 10px 30px -14px'
 const ins=parts.find(x=>x.includes('inset'))||'rgba(0, 0, 0, 0) 0px 0px 0px 1px inset'
 return out+', '+ins
}
function liftBtn(){
 const b=$('#next'),r=b.getBoundingClientRect(),cs=getComputedStyle(b),w=document.createElement('div')
 w.className='ghost g-next';const sp=btnLabel(b);sp.style.width=r.width+'px';w.append(sp)
 w.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;background:'+cs.backgroundColor+';border-radius:'+cs.borderRadius+';box-shadow:'+shadows(cs.boxShadow)+';font:'+cs.font
 document.body.append(w);return {w,c:w,r}
}
function flyBtn(g){
 const nb=$('#next'),nr=nb.getBoundingClientRect(),ns=getComputedStyle(nb)
 nb.style.visibility='hidden'
 // Each label keeps the width of its own button, so it stays put while the box reshapes.
 const old=g.w.firstChild,nu=btnLabel(nb)
 nu.style.opacity=0;nu.style.width=nr.width+'px';g.w.append(nu)
 animate(old,{opacity:0},{duration:.18,ease:'easeOut'})
 animate(nu,{opacity:[0,1]},{duration:.3,delay:.16,ease:'easeOut'})
 const end=()=>{nb.style.visibility='';animate(g.w,{opacity:0},{duration:.1}).then(()=>g.w.remove())}
 return animate(g.w,{left:nr.left+'px',top:nr.top+'px',width:nr.width+'px',height:nr.height+'px',backgroundColor:ns.backgroundColor,borderRadius:ns.borderRadius,boxShadow:shadows(ns.boxShadow)},{...tween,backgroundColor:tone,boxShadow:tone}).then(end,end)
}
// The footer's total sits beside the button only in the seat step.
function totalIn(){const t=$('footer>div');if(t)hide0(t),animate(t,{opacity:[0,1],x:[-14,0]},{...tween,delay:.12})}
function totalOut(){
 const t=$('footer>div');if(!t||!t.offsetWidth)return
 const g=ghost(t);animate(g.w,{opacity:0,x:-14},{duration:.2,ease:'easeIn'}).then(()=>g.w.remove())
}
// Seats → showtime view (back button or the date/showtime selector): the reverse hand-off.
function textRect(el){const r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect()}
function backToPlan(){
 if(busy)return
 if(reduce())return browse(1)
 // The bar title's box is wider than its text: measure the text itself.
 const fp=$('.film img').getBoundingClientRect(),ft=textRect($('.film h2'))
 const slotG=ghost($('.film small')),hallG=ghost($('#slot')),btnG=liftBtn()
 // Copy of the small bar title, with its look copied (its CSS depends on .film).
 const fh=$('.film h2'),fcs=getComputedStyle(fh),titleG=ghost(fh)
 titleG.c.style.cssText='margin:0;white-space:nowrap;font:'+fcs.font+';color:'+fcs.color+';letter-spacing:'+fcs.letterSpacing
 titleG.w.style.cssText='left:'+ft.left+'px;top:'+ft.top+'px;width:auto;height:auto'
 totalOut();animate(hallG.w,{opacity:0},{duration:.18}).then(()=>hallG.w.remove())
 // The home screen is rebuilt underneath; .instant stops its parts from fading out
 // (they'd flash through behind the morph) — they start hidden.
 document.documentElement.classList.add('instant')
 pm=movie;ps=slot;bd=day;browsing=true;sub=0;built=false;draw()
 openPlan(false)
 requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('instant')))
 lock()
 flipFrom($('.plan-poster'),fp,'left top',4)
 // Title: the big title flies in from the bar title's place and fades in, while a copy of
 // the bar title rides the same path and fades out — no instant swap on the first frame.
 const pt=$('.plan-title h2 span'),pr2=pt.getBoundingClientRect()
 flipFrom(pt,ft,'right top')
 hide0(pt);animate(pt,{opacity:[0,1]},{duration:.22,ease:'easeOut'})
 titleG.w.style.transformOrigin='right top'
 animate(titleG.w,{x:pr2.right-ft.right,y:pr2.top-ft.top,scale:pr2.width/ft.width,opacity:[1,0]},{...fly,opacity:{duration:.22,ease:'easeOut'}}).then(()=>titleG.w.remove(),()=>titleG.w.remove())
 // Selector → chosen showtime card: the selector drifts toward the card and fades out,
 // the card grows and fades in at its place.
 const card=$('.plan .timegrid .on')
 if(card){
  const cr=card.getBoundingClientRect(),sr=slotG.r
  const mx=(cr.left+cr.width/2)-(sr.left+sr.width/2),my=(cr.top+cr.height/2)-(sr.top+sr.height/2)
  animate(slotG.w,{x:[0,mx*.6],y:[0,my*.6],opacity:[1,0]},{...fly,opacity:{duration:.24,ease:'easeOut'}})
  hide0(card)
  animate(card,{x:[-mx*.25,0],y:[-my*.25,0],scale:[.7,1],opacity:[0,1]},{...fly,opacity:{duration:.3,delay:.1,ease:'easeOut'}})
 }else animate(slotG.w,{opacity:0},{duration:.2})
 const end=()=>{slotG.w.remove();release()}
 flyBtn(btnG).then(end,end)
}
// Native (compositor) animations: they keep running even while the 3D hall's first heavy
// frames block the main thread, which Motion's script-driven x/y/left/top could not.
const flyEase='cubic-bezier(.2,.8,.2,1)',flyMs=620
function land(g){
 lock()
 room?.hold?.(flyMs+80)
 const tgt={poster:$('.film img'),title:$('.film h2')}
 tgt.poster.style.visibility='hidden'
 const rest=[...document.querySelectorAll('.film small,#slot,article,#summary')]
 rest.forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:450,delay:220+i*50,easing:flyEase,fill:'backwards'}))
 totalIn()
 // Poster: one uniform scale onto the thumbnail (the 4:5 cover lands on the 35x48 thumb).
 const pr=tgt.poster.getBoundingClientRect(),sr=g.poster.r,k=pr.height/sr.height
 const px=pr.left+pr.width/2-(sr.left+sr.width*k/2),py=pr.top-sr.top
 g.poster.w.style.transformOrigin='0 0'
 const done=g.poster.w.animate([{transform:'none'},{transform:'translate('+px+'px,'+py+'px) scale('+k+')'}],{duration:flyMs,easing:flyEase,fill:'forwards'}).finished
 // Title: the big title flies and fades out early, the bar title flies the same path in.
 const tr=tgt.title.getBoundingClientRect(),tk=parseFloat(getComputedStyle(tgt.title).fontSize)/parseFloat(getComputedStyle(g.title.c).fontSize)
 const dx=g.title.r.right-tr.right,dy=g.title.r.top-tr.top
 g.title.w.style.transformOrigin=tgt.title.style.transformOrigin='right top'
 g.title.w.animate([{transform:'none',opacity:1},{opacity:0,offset:.36},{transform:'translate('+-dx+'px,'+-dy+'px) scale('+tk+')',opacity:0}],{duration:flyMs,easing:flyEase,fill:'forwards'})
 tgt.title.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+1/tk+')',opacity:0},{opacity:1,offset:.36},{transform:'none',opacity:1}],{duration:flyMs,easing:flyEase,fill:'backwards'})
 // Button: the white confirm button reshapes into the seat step's button.
 flyBtn(g.next)
 const end=()=>{tgt.poster.style.visibility='';tgt.title.style.transformOrigin='';Object.entries(g).forEach(([k,x])=>k!=='next'&&x.w.remove());release()}
 done.then(end,end)
}
function go(n){
if(pending&&n!==1){const id=pending;pending='';selected=selected.filter(v=>v!==id);delete cart[id]
 if(active===id){active='';go(n);active=selected.at(-1)||'';return}}
if(confirming)room?.hatch?.(false)
askBack=false;confirming='';$('#summary').style.minHeight='';$('#summary').style.height='';$('footer').style.height=''
document.body.dataset.handoff=''
const rect=$('article').getBoundingClientRect()
if(n===2&&!cart[active]?.some(Boolean))active=selected.find(id=>cart[id].some(Boolean))||active
step=n;view=['hall','food','review'][step];draw();window.scrollTo(0,0)
const article=$('article'),r=article.getBoundingClientRect()
if(HALL&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
const dy=rect.top-r.top+(rect.height-r.height)/2
for(const el of [$('#stage'),$('#spots')])el.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],{duration:760,easing:'cubic-bezier(.22,.65,.25,1)'})
}
}
function toggle(id){if(step||unavailable().includes(id))return
if(selected.includes(id)){if(cart[id].some(Boolean)){modal('حذف صندلی '+id,'<p>خوراکی‌های این صندلی هم از سفارش حذف می‌شوند.</p>'+btn('remove'+id,'حذف صندلی و خوراکی','primary'));return}
selected=selected.filter(v=>v!==id);delete cart[id];active=selected.at(-1)||''}
else{selected.push(id);cart[id]=menu.map(()=>0);active=id;}
draw()}
// Each seat goes straight to its food menu; confirming there comes back for the next seat.
// A new seat is only on hold while its menu is open; it is reserved when you confirm it, and
// released again if you go back.
function openSeat(id){if(step||unavailable().includes(id))return
if(!selected.includes(id)){selected.push(id);cart[id]=menu.map(()=>0);pending=id}
active=id;ret=0;go(1)}
function dropSeat(id){selected=selected.filter(v=>v!==id);delete cart[id];active=selected.at(-1)||''
if(step===2&&selected.length)return draw()
// Fly out with no seat active, so the removed seat's food drops away (not the next seat's).
active='';go(selected.length&&step===1&&ret?2:0);active=selected.at(-1)||''}
// Remove: the panel's own content morphs into the question (food step: the whole food
// panel; review: that seat's row), and back again on cancel. No separate sheet.
let confirming=''
const dropText=id=>cart[id]?.some(Boolean)?'این صندلی و پذیرایی آن از سفارش حذف می‌شوند.':'این صندلی از سفارش حذف می‌شود.'
// Fade the old content out (a short stagger), re-render, fade the new content in.
// sheet=true: the box itself grows or shrinks to its new content's height, smoothly, while
// the content cross-fades (the old content fades out at the old height first).
function swap(old,update,fresh,sheet){
 if(reduce()||!old)return update()
 if(sheet){old.style.height=old.offsetHeight+'px';old.style.overflow='hidden'}
 const out=[...old.children].map((k,i)=>k.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-8px)'}],{duration:170,delay:i*28,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).finished)
 Promise.all(out).then(()=>{update();const el=fresh()
 if(sheet){const h0=old.offsetHeight;old.style.height='';const h1=old.offsetHeight;old.style.height=h1+'px'
  document.body.classList.add('sizing')
  const a=old.animate([{height:h0+'px'},{height:h1+'px'}],{duration:360,easing:flyEase});a.onfinish=a.oncancel=()=>{old.style.height='';old.style.overflow='';document.body.classList.remove('sizing');room?.refit?.()}}
if(el)[...el.children].forEach((k,i)=>k.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:340,delay:i*40,easing:flyEase,fill:'backwards'}))})
}
// Food step: the bottom button stretches to full width and turns red ("delete seat"),
// while the panel above turns into the question. Cancel reverses both.
function morphNext(change){
 const b=$('#next'),c0=getComputedStyle(b).backgroundColor,t0=getComputedStyle(b).color
 change()
 if(reduce())return
 const cs=getComputedStyle(b)
 // Only the colour changes (no size change): smooth on the compositor-friendly path.
 b.animate([{backgroundColor:c0,color:t0},{backgroundColor:cs.backgroundColor,color:cs.color}],{duration:320,easing:'ease-out'})
 const slide=[{opacity:0,transform:'translateX(28px)'},{opacity:1,transform:'none'}]
 if(confirming)$('.fcancel').animate(slide,{duration:380,easing:flyEase})
 else $('footer>div').animate(slide,{duration:380,easing:flyEase})
}
function askDrop(id,from){
 if(confirming)return
 // Review: the same delete question as the food step (close-up chair with the stripes, the
 // question sheet, red footer button). Cancel comes back to the review.
 if(step===2){ret=2;active=id;go(1);confirming=id;askBack=true;draw()
  setTimeout(()=>{if(confirming===id)room?.hatch?.(true)},600);return}
 const box=$('#summary')
 // Fixed (to the sub-pixel, offsetHeight rounds): nothing above or below moves.
 for(const el of [box,$('footer')])el.style.height=el.getBoundingClientRect().height+'px'
 setTimeout(()=>{if(confirming===id)room?.hatch?.(true)},420)  // after the panel swap, not during it
 morphNext(()=>{confirming=id;html('#next',icon('trash')+'حذف صندلی '+id);$('#next').classList.add('del');$('footer').classList.add('deleting')})
 swap(box,()=>{quietDraw=true;try{draw()}finally{quietDraw=false}},()=>box)
}
function cancelDrop(){
 const id=confirming;if(!id)return
 if(askBack)return go(2)
 if(step===2){room?.hatch?.(false);return swap($('[data-row="'+id+'"]'),()=>{confirming='';draw()},()=>$('[data-row="'+id+'"]'))}
 const box=$('#summary')
 setTimeout(()=>{if(!confirming)room?.hatch?.(false)},420)
 morphNext(()=>{confirming='';html('#next','تأیید صندلی '+active+icon('arrow'));$('#next').classList.remove('del');$('footer').classList.remove('deleting')})
 swap(box,()=>{quietDraw=true;try{draw()}finally{quietDraw=false}},()=>box)
}
function confirmDrop(id){
 confirming='';room?.hatch?.(false)
 const row=step===2&&$('[data-row="'+id+'"]')
 if(row&&!reduce()&&selected.length>1){
  // The row folds away, then the list closes up.
  row.style.overflow='hidden'
  return row.animate([{height:row.offsetHeight+'px',opacity:1},{height:'0px',opacity:0,paddingBlock:'0px'}],{duration:280,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).finished.then(()=>dropSeat(id))
 }
 $('#summary').style.minHeight='';dropSeat(id)
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&confirming)cancelDrop()})
let D,T
function schedule(){
modal('تغییر سانس','<div>روز نمایش</div><div class="dates">'+dates.map(([d,x],i)=>btn('day'+i,d+'<small>'+x+'</small>',i===D?'on':'')).join('')+'</div><div>ساعت نمایش</div><div class="dates">'+timesFor(movie,D).map((s,i)=>btn('time'+i,s,i===T?'on':'')).join('')+'</div>'+(selected.length?'<p>با تغییر سانس، انتخاب صندلی و پذیرایی پاک می‌شود.</p>':'')+btn('apply','تأیید سانس','primary'))}
function clearOrder(){selected=[];active='';cart={};go(0)}
// Code 39, numeric payload and start/stop sentinel. Ten-module quiet zones.
function barcode(code){
 const patterns=['nnnwwnwnn','wnnwnnnnw','nnwwnnnnw','wnwwnnnnn','nnnwwnnnw','wnnwwnnnn','nnwwwnnnn','nnnwnnwnw','wnnwnnwnn','nnwwnnwnn']
 let x=10,bars=''
 for(let digit of '*'+code+'*'){
 const pattern=digit==='*'?'nwnnwnwnn':patterns[+digit]
 for(let j=0;j<9;j++){
 const width=pattern[j]==='w'?3:1
 if(j%2===0)bars+='<rect x="'+x+'" width="'+width+'" height="32"/>'
 x+=width
 }
 x++
 }
 return '<svg class="code" role="img" aria-label="'+code+'" viewBox="0 0 '+(x+9)+' 32" preserveAspectRatio="none">'+bars+'</svg>'
}
function reserve(){
 const code=String(10000000+Math.floor(Math.random()*90000000))
 step=3;view='final'
 let previous=$('article').getBoundingClientRect()
 document.body.className='final'
 html('header','<h1 class="sr">'+film().t+'</h1>'+btn('skip','رد کردن','pill'))
 html('#summary','<div class="waiting"><div></div>در حال آماده‌سازی بلیط</div>')
 const id=cart[active].some(Boolean)?active:selected.find(s=>cart[s].some(Boolean))||active
 window.scrollTo(0,0)
 let r=$('article').getBoundingClientRect()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('#stage').animate([{translate:'0 '+(previous.top-r.top+(previous.height-r.height)/2)+'px'},{translate:'0 0'}],{duration:740,easing:'ease-in-out'})
 display(view,selected,unavailable(),id,cart[id],-1,()=>{
 document.body.classList.add('issued')
 html('header','<h1 class="ftitle">بلیط شما</h1>'+btn('again',icon('plus')+'رزرو جدید','pill'))
 html('#summary','<div class="pass"><div class="line"><strong>'+film().t+'</strong><small>سینما لُژ · <bdi>'+hall()[0]+'</bdi></small></div><div class="line"><span>'+dates[day][1]+'</span><b>'+times[slot]+'</b></div><div class="line">صندلی‌ها<bdi>'+selected.join(' · ')+'</bdi></div>'+barcode(code)+'<div class="number">'+code+'</div></div>')
 },cart)
}
$('#next').onclick=()=>{if(browsing){if(!sub)openPlan();else if(!busy&&ps>=0)confirmShow();return}if(!selected.length||step===3)return;if(confirming&&step===1)return confirmDrop(active);if(step===0)return go(2);if(step===1){pending='';return go(ret)}reserve()}
document.onclick=e=>{let k=e.target.closest('[data-act]')?.dataset.act;if(!k)return;let i=+k.slice(-1),id=k.slice(-2)
if(k==='skip')return skip()
if(k==='back2')return backToPlan()
if(k==='unplan')return closePlan()
if(k.startsWith('bday'))return pickDay(i,e.target.closest('button'))
if(k.startsWith('mv')){if(dragged){dragged=false;return}let n=+k.slice(2);if(n!==pm||Math.abs(pos-n)>.05)return glideTo(n);return openPlan()}
if(k.startsWith('show'))return pickTime(i,e.target.closest('button'))
if(k.startsWith('seat'))return openSeat(id)
if(k.startsWith('drop'))return confirmDrop(id)
if(k.startsWith('del'))return askDrop(id,e.target.closest('button'))
if(k==='keep')return cancelDrop()
if(k.startsWith('chip')){if(!step)return toggle(id);if(step===2){active=id;ret=2;return go(1)}active=id;draw();return}
if(k.startsWith('remove')){dialog.close();cart[id]=menu.map(()=>0);return toggle(id)}
if(k.startsWith('step'))return go(i)
if(k==='slot')return backToPlan()
if(k.startsWith('day')){D=i;T=Math.min(T,timesFor(movie,D).length-1);return schedule()}
if(k.startsWith('time')){T=i;return schedule()}
if(k==='apply'){dialog.close();if(D!==day||T!==slot){day=D;slot=T;times=timesFor(movie,day);clearOrder()}return}
if(k==='again'){clearOrder();return browse(0)}
if(k.startsWith('add')||k.startsWith('sub')){let more=k.startsWith('add');cart[active][i]=more?1:0;draw(more?i:-1)}}

$('#stage').onclick=e=>{if(!step&&!browsing){let id=pick(e);if(id)openSeat(id)}}
// Dev server only: keep your place across its full-page reloads. The page is saved on unload
// and restored on the next load in the same tab. The built single file always starts fresh.
const DEV=!!document.querySelector('script[src="/__bundle.js"]')
addEventListener('pagehide',()=>{if(DEV)sessionStorage.setItem('loge-place',JSON.stringify({browsing,sub,pm,bd,ps,movie,day,slot,selected,cart,active,step,ret}))})
function restorePlace(){
 if(!DEV)return false
 let p;try{p=JSON.parse(sessionStorage.getItem('loge-place'))}catch{}
 if(!p||!movies[p.pm]||!movies[p.movie])return false
 ;({pm,bd,ps,movie,day,slot,selected,cart,active,step}=p);ret=p.ret||0;if(step>2)step=2  // the ticket isn't kept: back to the review
 times=timesFor(movie,day)
 if(p.browsing){browsing=true;draw();if(p.sub)openPlan(false)}
 else{browsing=false;view=['hall','food','review'][step]||'hall';draw()}
 return true
}
restorePlace()||draw()
requestAnimationFrame(()=>setTimeout(()=>import('./hallfx.js').then(()=>import('./room.js')).then(m=>{room=m;setTitle(film().t,film().en);draw()}).catch(e=>console.error('3D hall failed to load',e)),80))