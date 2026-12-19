import Lenis from 'lenis'
import {gsap} from 'gsap'
import {stage} from './model.js'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)),reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const media=window.assets||{},src=f=>media[f]||f
const pies=[['The Pepperoni',18,'Cup-and-char pepperoni, whole-milk mozzarella and crushed tomatoes.',['Cup-and-char pepperoni','Whole-milk mozzarella','Crushed tomatoes']],['Margherita',16,'Fresh mozzarella, tomato, torn basil and olive oil.',['Fresh mozzarella','Tomato','Torn basil','Olive oil']],['Half & Half',19,'Pepperoni on one side, Margherita on the other.',['Pepperoni half','Margherita half','Shared tomato sauce']]]
const food=[['Sunday Meatballs',12,'Three beef and pork meatballs, slow-simmered marinara, fresh basil and a snowfall of Parmesan.'],['Baked Rigatoni',21,'Ridged pasta, Sunday sauce and pockets of ricotta under a golden lid of mozzarella.'],['Garlic Knots',8,'Twists of pizza dough tossed in garlic butter and parsley. Warm marinara for dipping.'],['Rosie’s Tiramisu',9,'Espresso-soaked ladyfingers, whipped mascarpone and a thick dusting of cocoa.']]
const ico=n=>`<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`
const dishIco=['bowl-food','cooking-pot','pizza','cookie']
$('#specials').innerHTML=[0,1,3,2].map((j,i)=>`<section class="special" id="dish${j}"><div class="copy"><small>${ico(dishIco[j])}<span>0${i+2} · House favorite</span></small><h2 data-type="${10+j*2}">${food[j][0]}</h2><p>${food[j][2]}</p><span class="price">$${food[j][1]}</span><button data-menu class="link"><span>Dinner menu</span>${ico('arrow-up-right')}</button></div><div class="plate"><img src="${src('dish'+j+'.webp')}" alt="${food[j][0]}"></div></section>`).join('')
const heads={0:['A slice of','home.'],4:['Your favorite','booth.'],8:['Into the','oven.'],10:['Sunday','meatballs'],12:['Baked','Rigatoni'],14:['Garlic','knots'],16:['Rosie’s','tiramisu'],18:['Pull up','a chair.']}
function lettering(el,n,label){
 const pair=heads[n]||[label,'']
 el.className='art';el.setAttribute('aria-label',label);el.innerHTML='<span>'+pair[0]+'</span><em>'+pair[1]+'</em>'
}
all('[data-type]').forEach(e=>lettering(e,+e.dataset.type,e.textContent))
const item=(d,n)=>`<button data-pick="${n}"><strong>${d[0]}<i></i>$${d[1]}</strong><em>${d[2]}</em></button>`
$('#columns').innerHTML='<div><h3>'+ico('fork-knife')+'For the table</h3>'+item(food[2],2)+item(food[0],0)+'<h3>'+ico('oven')+'From the oven</h3>'+item(food[1],1)+'</div><div><h3>'+ico('pizza')+'Hand-stretched pies</h3>'+pies.map((d,i)=>item(d,10+i)).join('')+'<h3>'+ico('cookie')+'Dolci</h3>'+item(food[3],3)+'</div>'
// ── The walk ───────────────────────────────────────────────────────────────
// One continuous route through Rosie’s, scrubbed by scroll. Each stop rests on
// a sharp still. Each leg between two stops scrubs a clip. A leg with no clip
// yet crossfades its two stills.
// To drop in a finished 1080p leg, replace its entry with {clip:'leg3.mp4'}.
// The clip must start on the previous stop’s still and end on the next one’s.
// Add clipMobile / stillMobile for the 9:16 phone chain.
const stops=[
 {label:'Outside',still:'stop-outside.jpg',alt:'Rosie’s storefront at dusk',small:'Youngstown, Ohio',head:'A slice of home.',type:0,dwell:.4},
 {label:'Dining room',still:'stop-dining.jpg',alt:'The dining room, with red booths and the open kitchen at the back',small:'The dining room',head:'Your favorite booth.',type:4,dwell:.4},
 {label:'Your table',still:'stop-table.jpg',alt:'Your menu at the table',dwell:.6}
]
// clipMobile is a lighter 720p encode of the same 16:9 clip. Replace it with a true 9:16 render when one exists.
const legs=[{clip:'leg1.mp4',clipMobile:'leg1-m.mp4'},{clip:'leg2.mp4',clipMobile:'leg2-m.mp4'}]
// The standalone HTML file embeds the stills but not the clips, so its legs crossfade.
if(window.assets)legs.forEach((leg,i)=>{if(!(leg.clip in media))legs[i]=null})
const TRAVEL=.8,TABLE=2,phone=matchMedia('(max-aspect-ratio:4/5)').matches
let span=0;stops.forEach((s,i)=>{s.at=span;span+=s.dwell+(i<stops.length-1?TRAVEL:0)})
let lenis,active=-1,selected=0,model,step=0,dirty=true
const home=$('#home'),lobby=$('#lobby'),kitchen=$('#kitchen'),still=all('#still img')
home.style.height=(span+1)*100+'svh'
$('#rooms').innerHTML=stops.map(s=>`<img src="${src(phone&&s.stillMobile||s.still)}" alt="${s.alt}">`).join('')
function setup(){lenis?.destroy();lenis=reduce.matches?null:new Lenis({autoRaf:false,lerp:.145,wheelMultiplier:.92});dirty=true}
setup();reduce.addEventListener('change',setup)
function go(top,instant=false){if(lenis)lenis.scrollTo(top,{immediate:instant||Math.abs(scrollY-top)>innerHeight*1.8,duration:.82,easing:smooth});else scrollTo(0,top)}
const range=e=>e.offsetHeight-e.firstElementChild.offsetHeight,spot=u=>home.offsetTop+range(home)*u/span
const move=k=>go(spot(k===0?0:stops[k].at+stops[k].dwell/2)),cook=t=>go(kitchen.offsetTop+t*range(kitchen))
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();go($(a.hash).offsetTop)})
// Clips load as blobs so every frame is seekable, whatever the server supports.
const reel=new Map()
function film(leg){
 const file=phone&&leg.clipMobile||leg.clip;let f=reel.get(file)
 if(!f){
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.setAttribute('aria-hidden','true')
 f={v,ready:false};reel.set(file,f);$('#reel').append(v)
 v.onseeked=v.onloadeddata=()=>{f.ready=v.readyState>1;dirty=true}
 const url=src(file);fetch(url).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>v.src=URL.createObjectURL(b)).catch(()=>v.src=url)
 }
 return f
}
// Where the scroll is: resting at stop i (d = progress through its dwell) or t of the way along leg i.
function where(){
 const u=clamp(scrollY/range(home))*span,last=stops.length-1
 for(let i=0;i<last;i++){const end=stops[i].at+stops[i].dwell;if(u<=end)return {i,d:clamp((u-stops[i].at)/stops[i].dwell),t:0};if(u<end+TRAVEL)return {i,d:1,t:(u-end)/TRAVEL}}
 return {i:last,d:clamp((u-stops[last].at)/stops[last].dwell),t:0}
}
$('#stops').innerHTML=stops.map(s=>`<button aria-label="${s.label}"></button>`).join('')
const rooms=all('#rooms img'),dots=all('#stops button')
dots.forEach((b,i)=>b.onclick=()=>move(i))
$('#walk').onclick=()=>active===TABLE?cook(0):move(active+1)
$('#skip').onclick=()=>cook(.94)
function openDialog(id){$('dialog[open]')?.close();$(id).showModal();$(id).scrollTop=0}
all('[data-menu]').forEach(b=>b.onclick=()=>openDialog('#menu'))
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}})
$('#story').onclick=()=>openDialog('#about')
$('#choices').innerHTML=pies.map((d,i)=>`<button type="button" data-pie="${i}" aria-pressed="false"><span><strong>${d[0]}</strong><em>${d[3].join(' · ')}</em></span><b>$${d[1]}</b></button>`).join('')
function showTops(){$('#tops').innerHTML=pies[selected][3].map(t=>`<li>${t}</li>`).join('')}
function choose(i,preview=false){selected=i;dirty=true;step=-1;all('#choices button').forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)});showTops();if(preview)cook(.94)}
all('#choices button').forEach((b,i)=>b.onclick=()=>choose(i,true))
all('[data-pick]').forEach(b=>b.onclick=()=>{let n=+b.dataset.pick;$('#menu').close();if(n>=10){choose(n-10,true)}else go($('#dish'+n).offsetTop)})
$('#step').onclick=()=>step<3?cook([.32,.61,.94][step]):go($('#oven').offsetTop)
all('#steps button').forEach(b=>b.onclick=()=>{const n=+b.dataset.cook;n<3?cook([.02,.32,.61][n]):cook(.94)})
choose(0)
let cups=[0,1,2].map(i=>{let im=new Image();im.src=src('cup'+i+'.webp');return im})
try{model=stage($('#pie'),still,cups)}catch{}
if(!model)$('#turn').hidden=true
$('#import').onclick=()=>$('input[type=file]').click()
$('input[type=file]').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{await model.load(f);$('#reset').hidden=false;cook(.97)}catch{alert('Choose an uncompressed GLB with embedded textures.')}e.target.value=''}
$('#reset').onclick=()=>{model.load(null);$('#reset').hidden=true}
function show(el,o){el.style.opacity=o;el.style.visibility=o>.01?'visible':'hidden';el.style.pointerEvents=o>.6?'':'none'}
function paint(){
 const {i,t}=where(),a=i+t,n=Math.round(a),flat=reduce.matches,near=k=>smooth(1-Math.abs(a-k)*2.4)
 let shown=null
 if(!flat){
 legs.forEach((leg,j)=>{if(leg&&a>j-1.2&&a<j+2.2)film(leg)})
 const leg=t>0&&legs[i]
 if(leg){
 const f=film(leg),v=f.v,from=leg.from||0,to=leg.to??v.duration
 if(v.readyState>0&&!v.seeking&&to){const target=Math.round((from+(to-from)*t)*24)/24;if(Math.abs(v.currentTime-target)>.019)v.currentTime=target}
 if(f.ready)shown=f
 }
 }
 // The clip covers the stills while travelling, then hands over to the next stop’s sharp still.
 reel.forEach(f=>f.v.style.opacity=f===shown?smooth(t/.04)*(1-smooth((t-.92)/.08)):0)
 rooms.forEach((img,k)=>{const p=clamp(a-k+1);img.style.opacity=k===0?1:flat?+(n>=k):shown&&k===i+1?smooth((p-.88)/.06):smooth((p-.25)/.5)})
 if(n!==active){
 active=n;lobby.classList.toggle('table',n===TABLE);dots.forEach((b,k)=>b.classList.toggle('on',n===k))
 if(stops[n].head){$('.lead small span').textContent=stops[n].small;lettering($('h1'),stops[n].type,stops[n].head)}
 $('.lead button span').textContent=n===TABLE?'Open the menu':'Explore the menu'
 $('#walk span').textContent=n===TABLE?'Into the kitchen':n===0?'Scroll inside':'Keep walking'
 }
 show($('.lead'),near(n))
 $('header').classList.toggle('light',scrollY>home.offsetHeight-55)
 let k=clamp((scrollY-kitchen.offsetTop)/range(kitchen)),q=Math.round(k*3),v=flat?4+q:4+Math.min(3,k*3.28)
 if(q!==step){
 step=q
 // PLACEHOLDER: confirm flour mill, tomato supplier, and cheese producer before publishing.
 const copy=['Our dough rests overnight. We stretch it by hand and leave a little extra around the rim.','A ladle of crushed tomatoes and a slow spiral from the center out.',pies[selected][2],pies[selected][0]+'  ·  $'+pies[selected][1]+'  —  '+pies[selected][2]]
 const source=['High-protein flour. Overnight rest.','Crushed tomatoes, salted and cooked down.','Whole-milk mozzarella, then the chosen toppings.','Watch the rim. The pie is ready when the edges curl.']
 $('#recipe').textContent=copy[q]
 $('#source').textContent=source[q]
 $('#step span').textContent=['Add sauce','Layer the toppings','Bake the pie','Peek inside the oven'][q]
 all('#steps button').forEach((b,i)=>b.classList.toggle('on',i===q))
 if(!flat)gsap.fromTo('#recipe',{opacity:.25},{opacity:1,duration:.32})
 }
 still[1].style.opacity=smooth(v-4);still[2].style.opacity=selected===1?0:smooth(v-6);still[3].style.opacity=selected===0?0:smooth(v-6);still[3].style.clipPath=selected===2?'inset(0 0 0 50%)':'none'
 if(kitchen.getBoundingClientRect().top<innerHeight&&kitchen.getBoundingClientRect().bottom>0)model?.draw(v,selected)
}
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting&&!reduce.matches){gsap.fromTo(target.querySelector('.plate'),{rotation:-6,y:14},{rotation:0,y:0,duration:1.1,ease:'power2.out'});gsap.fromTo(target.querySelector('.copy'),{opacity:.2,y:14},{opacity:1,y:0,duration:.7});observer.unobserve(target)}}),{threshold:.2})
all('.special').forEach(s=>observer.observe(s))
let prev=-1;addEventListener('resize',()=>dirty=true)
function tick(t){lenis?.raf(t);if(prev!==scrollY||dirty){dirty=false;paint();prev=scrollY}requestAnimationFrame(tick)}
requestAnimationFrame(tick)
const form=$('form'),{guests,date,time}=form.elements,note=$('#note')
const dayStamp=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)
function slots(day,now){
 const wk=new Date(day+'T12:00:00Z').getUTCDay()
 if(!day||Number.isNaN(wk)||wk===1||day<dayStamp(now))return []
 const mins=new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit'}).format(now).split(':').map(Number)
 let result=[]
 for(let i=wk===0?720:960;i<=([1200,0,1260,1260,1260,1320,1320][wk]-60);i+=30){
 if(day===dayStamp(now)&&i<=60*mins[0]+mins[1])continue
 result.push((Math.floor(i/60)%12||12)+':'+(i%60?'30':'00')+' pm')
 }
 return result
}
for(let i=1;i<=8;i++)guests.add(new Option(i+(i===1?' guest':' guests'),i))
guests.value=2
function refresh(){
 const options=slots(date.value,new Date());time.replaceChildren(...options.map(t=>new Option(t,t)))
 time.disabled=!options.length;form.querySelector('button').disabled=!options.length
 note.textContent=options.length?'':new Date(date.value+'T12:00Z').getUTCDay()===1?'Closed Mondays. Choose another day.':'Choose a future date with dining hours.'
}
date.onchange=refresh;guests.onchange=time.onchange=()=>{if(!time.disabled)note.textContent=''}
let saved
all('[data-book]').forEach(b=>b.onclick=()=>{
 date.min=dayStamp(new Date())
 try{saved=JSON.parse(localStorage.getItem('rosies-plan'))||saved}catch{}
 if(saved&&slots(saved.date,new Date()).includes(saved.time)){
 date.value=saved.date;guests.value=saved.guests;refresh();time.value=saved.time;note.textContent='Showing your saved visit plan.'
 }else{
 let d=new Date();while(!slots(dayStamp(d),new Date()).length)d.setUTCDate(d.getUTCDate()+1)
 date.value=dayStamp(d);refresh()
 }
 openDialog('#booking')
})
form.onsubmit=e=>{
 e.preventDefault();if(!slots(date.value,new Date()).includes(time.value)){refresh();return}
 saved={guests:guests.value,date:date.value,time:time.value}
 let where='on this device';try{localStorage.setItem('rosies-plan',JSON.stringify(saved))}catch{where='for this session'}
 note.textContent='Plan saved '+where+' for '+guests.selectedOptions[0].text+' on '+date.value+' at '+time.value+'. No reservation was sent.'
}
