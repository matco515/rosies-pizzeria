const fs=require('fs'),assert=require('assert')
const {document,window}=require('linkedom').parseHTML(fs.readFileSync('site/index.html','utf8'))
const formEl=document.querySelector('form');formEl.elements=Object.fromEntries(['guests','date','time'].map(n=>[n,document.querySelector('[name='+n+']')]))
for(let el of document.querySelectorAll('select')){el.add=o=>el.append(o);Object.defineProperty(el,'value',{writable:true})}
function Option(t,v){let el=document.createElement('option');el.textContent=t;el.value=v||t;return el}
for(let d of document.querySelectorAll('dialog')){d.showModal=()=>d.setAttribute('open','');d.close=()=>d.removeAttribute('open')}
const gsap={fromTo(){}},scrollY=0,innerHeight=720,addEventListener=()=>{},requestAnimationFrame=()=>{},matchMedia=()=>({matches:true,addEventListener(){}}),Image=window.Image,IntersectionObserver=class{observe(){}},stage=()=>({draw(){}}),scrollTo=()=>{}
eval(fs.readFileSync('app.js','utf8').replace(/^import .*$/gm,'')+`
for(let id of ['#home','#kitchen']){$(id).offsetHeight=2448;$(id).firstElementChild.offsetHeight=720;$(id).offsetTop=id==='#home'?0:2448}
paint();assert.equal(rooms.length,3);assert.equal(dots.length,3);assert.equal(where().i,0);assert.equal(all('[data-pick]').length,7);assert.equal(all('.special').length,4);assert.equal(all('#choices button').length,3);assert.equal($('#tops').children.length,3);assert.equal($('#dish1 h2').getAttribute('aria-label'),'Baked Rigatoni');assert.equal($('#dish1 h2 em').textContent,'Rigatoni');assert.equal(all('a[href="tel:+13305550184"]').length,2);assert.match($('footer address').textContent,/412 West Federal Street/)
for(const b of all('[data-pick]')){openDialog('#menu');b.onclick();assert(!$('dialog[open]'))}
$('[data-book]').onclick();assert($('#booking').hasAttribute('open'))
const sample=new Date('2026-12-17T12:00:00Z')
assert.equal(slots('2026-12-21',sample).length,0);assert.equal(slots('2026-12-18',sample).at(-1),'9:00 pm');assert.equal(slots('2026-12-20',sample)[0],'12:00 pm')
assert.equal(slots('2026-12-17',new Date('2026-12-18T01:01:00Z')).length,0)
console.log('Menu links, hours, form opening and scene setup passed')
`)
