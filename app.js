import Lenis from 'lenis'
import {gsap} from 'gsap'
import {stage} from './model.js'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)),reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const media=window.assets||{},src=f=>media[f]||f
const pies=[['The Pepperoni',18,'Cup-and-char pepperoni, whole-milk mozzarella and crushed tomatoes.'],['Margherita',16,'Fresh mozzarella, tomato, torn basil and olive oil.'],['Half & Half',19,'Pepperoni on one side, Margherita on the other.']]
const food=[['Sunday Meatballs',12,'Three beef and pork meatballs, slow-simmered marinara, fresh basil and a snowfall of Parmesan.'],['Baked Rigatoni',21,'Ridged pasta, Sunday sauce and pockets of ricotta under a golden lid of mozzarella.'],['Garlic Knots',8,'Twists of pizza dough tossed in garlic butter and parsley. Warm marinara for dipping.'],['Rosie’s Tiramisu',9,'Espresso-soaked ladyfingers, whipped mascarpone and a thick dusting of cocoa.']]
$('#specials').innerHTML=[0,1,3,2].map((j,i)=>`<section class="special" id="dish${j}"><div class="copy"><small>House favorites &nbsp; / &nbsp; 0${i+2}</small><h2 data-type="${10+j*2}">${food[j][0]}</h2><p>${food[j][2]}</p><span class="price">$${food[j][1]}</span><button data-menu class="link">Dinner menu ↗</button></div><div class="plate"><img src="${src('dish'+j+'.webp')}" alt="${food[j][0]}"></div></section>`).join('')
function lettering(el,n,label){
 el.className='art';el.setAttribute('aria-label',label);el.innerHTML=[n,n+1].map(i=>'<img alt="" src="'+src('letter'+i+'.webp')+'">').join('')
}
all('[data-type]').forEach(e=>lettering(e,+e.dataset.type,e.textContent))
const item=(d,n)=>`<button data-pick="${n}"><strong>${d[0]}<i></i>$${d[1]}</strong><em>${d[2]}</em></button>`
$('#columns').innerHTML='<div><h3>For the table</h3>'+item(food[2],2)+item(food[0],0)+'<h3>From the oven</h3>'+item(food[1],1)+'</div><div><h3>Hand-stretched pies</h3>'+pies.map((d,i)=>item(d,10+i)).join('')+'<h3>Dolci</h3>'+item(food[3],3)+'</div>'
let filmMode=false,lenis,active=-1,selected=0,model,step=0,playing=false,dirty=true
const tour=$('#tour'),home=$('#home'),kitchen=$('#kitchen'),still=all('#still img'),play=$('#play')
function setup(){lenis?.destroy();lenis=reduce.matches?null:new Lenis({autoRaf:false,lerp:.145,wheelMultiplier:.92});dirty=true}
setup();reduce.addEventListener('change',()=>{stop();setup()})
function stop(){playing=false;tour.pause();tour.classList.remove('active');play.textContent='▷  Play tour';dirty=true}
function go(top,instant=false){stop();if(lenis)lenis.scrollTo(top,{immediate:instant||Math.abs(scrollY-top)>innerHeight*1.8,duration:.82,easing:smooth});else scrollTo(0,top)}
const range=e=>e.offsetHeight-e.firstElementChild.offsetHeight,move=n=>go(range(home)*n/3),cook=t=>go(kitchen.offsetTop+t*range(kitchen))
all('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();go($(a.hash).offsetTop)})
play.onclick=async()=>{if(playing){stop();return}playing=true;tour.currentTime=0;tour.classList.add('active');play.textContent='Ⅱ  Stop tour';dirty=true;try{await tour.play()}catch{stop();move(1)}}
tour.onended=()=>{if(playing)go(range(home),true)}
function syncFilm(){
 if(!filmMode||playing||reduce.matches||tour.error||tour.readyState<1||tour.seeking)return
 const target=Math.round(288*clamp(scrollY/range(home)))/24
 if(Math.abs(tour.currentTime-target)>.019)tour.currentTime=target
 tour.classList.add('active')
}
tour.onseeked=tour.onloadedmetadata=syncFilm
$('#mode').onclick=()=>{stop();filmMode=!filmMode;$('#mode').setAttribute('aria-pressed',filmMode);$('#mode').textContent=filmMode?'Still scenes':'Scroll film';syncFilm()}
for(const ev of ['wheel','touchmove','keydown'])addEventListener(ev,()=>{if(playing)stop()},{passive:true})
const stops=['Outside','Entryway','Dining room','Your table']
stops.forEach((label,i)=>{const b=document.createElement('button');b.ariaLabel=label;b.onclick=()=>move(i);$('#stops').append(b)})
$('#walk').onclick=()=>active===3?cook(0):move(active+1)
function openDialog(id){stop();$('dialog[open]')?.close();$(id).showModal();$(id).scrollTop=0}
all('[data-menu]').forEach(b=>b.onclick=()=>openDialog('#menu'))
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}})
$('#story').onclick=()=>openDialog('#about')
function choose(i){selected=i;dirty=true;step=-1;all('#choices button').forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)})}
all('#choices button').forEach((b,i)=>b.onclick=()=>choose(i))
all('[data-pick]').forEach(b=>b.onclick=()=>{let n=+b.dataset.pick;$('#menu').close();if(n>=10){choose(n-10);cook(.96)}else go($('#dish'+n).offsetTop)})
$('#step').onclick=()=>step<3?cook([.32,.61,.94][step]):go($('#oven').offsetTop)
choose(0)
let cups=[0,1,2].map(i=>{let im=new Image();im.src=src('cup'+i+'.webp');return im})
try{model=stage($('#pie'),still,cups)}catch{}
if(!model)$('#turn').hidden=true
$('#import').onclick=()=>$('input[type=file]').click()
$('input[type=file]').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{await model.load(f);$('#reset').hidden=false;cook(.97)}catch{alert('Choose an uncompressed GLB with embedded textures.')}e.target.value=''}
$('#reset').onclick=()=>{model.load(null);$('#reset').hidden=true}
const rooms=all('#rooms img'),dots=all('#stops button')
const headlines=['A slice of home.','Come on in.','Your favorite booth.','Your table']
function paint(){
 syncFilm()
 let a=playing?Math.min(3,tour.currentTime/4):3*clamp(scrollY/range(home)),n=Math.round(a)
 rooms.forEach((img,i)=>img.style.opacity=i===0?1:reduce.matches?+(n>=i):smooth((a-i+.68)/.36))
 if(n!==active){
 active=n;$('#lobby').classList.toggle('table',n===3);dots.forEach((b,i)=>b.classList.toggle('on',n===i))
 $('.lead small').textContent=['Youngstown, Ohio','Welcome to Rosie’s','The dining room','Your table'][n];if(n!==3)lettering($('h1'),n*2,headlines[n])
 $('.lead button').textContent=n===3?'Open the menu ↗':'Explore the menu ↗'
 $('#walk').textContent=n===3?'House favorites ↓':'Scroll inside ↓'
 if(!reduce.matches)gsap.fromTo('.lead',{opacity:.2,marginTop:10},{opacity:1,marginTop:0,duration:.42,overwrite:true})
 }
 $('.lead').style.visibility=playing?'hidden':'visible'
 $('header').classList.toggle('light',scrollY>home.offsetHeight-55)
 let t=clamp((scrollY-kitchen.offsetTop)/range(kitchen)),q=Math.round(t*3),v=reduce.matches?4+q:4+Math.min(3,t*3.28)
 if(q!==step){
 step=q;$('#recipe').textContent=['Our dough rests overnight. We stretch it by hand and leave a little extra around the rim.','A ladle of crushed tomatoes and a slow spiral from the center out.',pies[selected][2],pies[selected][0]+'  ·  $'+pies[selected][1]+'  —  '+pies[selected][2]][q]
 $('#step').textContent=['Add sauce ↓','Layer the toppings ↓','Bake the pie ↓','Peek inside the oven ↓'][q]
 if(!reduce.matches)gsap.fromTo('#recipe',{opacity:.25},{opacity:1,duration:.32})
 }
 still[1].style.opacity=smooth(v-4);still[2].style.opacity=selected===1?0:smooth(v-6);still[3].style.opacity=selected===0?0:smooth(v-6);still[3].style.clipPath=selected===2?'inset(0 0 0 50%)':'none'
 if(kitchen.getBoundingClientRect().top<innerHeight&&kitchen.getBoundingClientRect().bottom>0)model?.draw(v,selected)
}
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting&&!reduce.matches){gsap.fromTo(target.querySelector('.plate'),{rotation:-6,y:14},{rotation:0,y:0,duration:1.1,ease:'power2.out'});gsap.fromTo(target.querySelector('.copy'),{opacity:.2,y:14},{opacity:1,y:0,duration:.7});observer.unobserve(target)}}),{threshold:.2})
all('.special').forEach(s=>observer.observe(s))
let prev=-1;addEventListener('resize',()=>dirty=true)
function tick(t){lenis?.raf(t);if(prev!==scrollY||playing||dirty){paint();prev=scrollY;dirty=false}requestAnimationFrame(tick)}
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
