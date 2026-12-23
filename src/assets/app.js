/* Everything that happens when you click. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let clean=[];
window.pageInit=()=>{clean.forEach(f=>f());clean=[];const every=(f,ms)=>{const t=setInterval(f,ms);clean.push(()=>clearInterval(t));return t};
ledInit(document);
/* menus and dialogs */
const sheet=$('#sheet'),box=$('#box');$('#menu').onclick=()=>sheet.showModal();$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
/* photo viewer */
const shots=$$('[data-full]');if(shots.length){let at=0;const open=i=>{at=(i+shots.length)%shots.length;const b=shots[at],m=$('img',b);const big=$('#big');big.removeAttribute('src');ICONIC_FULL(b.dataset.full,big);big.alt=m.alt;$('#cap').textContent=m.alt;$('#count').textContent=`${at+1}/${shots.length}`;if(!box.open)box.showModal()};
shots.forEach((b,i)=>b.onclick=()=>open(i));$('#prev').onclick=()=>open(at-1);$('#next').onclick=()=>open(at+1);box.onkeydown=e=>{if(e.key==='ArrowLeft')open(at-1);if(e.key==='ArrowRight')open(at+1)}}
$$('[data-jump]').forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById(a.dataset.jump).scrollIntoView({behavior:still?'auto':'smooth'})});
/* home: pick a spot */
const pins=$$('#pitch button');if(pins.length){const v=$$('.view');let at=0;const go=i=>{if(i===at)return;at=i;const set=()=>{v.forEach((x,k)=>x.classList.toggle('on',k===i));pins.forEach((p,k)=>p.setAttribute('aria-pressed',k===i));$('#spot').textContent=pins[i].dataset.t;$('#spotcap').textContent=pins[i].dataset.c};const s=$('#snap');if(still)return set();s.classList.remove('go');void s.offsetWidth;s.classList.add('go');setTimeout(set,150)};
const t=still?0:every(()=>{if(!document.hidden&&scrollY<innerHeight*.6)go((at+1)%pins.length)},6500);pins.forEach((p,i)=>p.onclick=()=>{clearInterval(t);go(i)})}
/* home: faces */
const f=$$('#faces img');if(f.length){const r=$$('#feat a');let k=0,seen=false;const face=i=>{k=i;f.forEach((x,j)=>x.classList.toggle('on',j===i));r.forEach((x,j)=>x.classList.toggle('on',j===i));$('#by').textContent=f[i].dataset.by};r.forEach((a,i)=>{a.onpointerenter=e=>{if(e.pointerType==='mouse')face(i)};a.onfocus=()=>face(i)});face(0);
if(!still&&matchMedia('(hover:none)').matches){const o=new IntersectionObserver(([e])=>seen=e.isIntersecting,{threshold:.4});o.observe($('#faces'));clean.push(()=>o.disconnect());every(()=>seen&&!document.hidden&&face((k+1)%f.length),3200)}}
/* home: loupe */
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&$('[data-loupe]')){const L=$('#loupe')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'loupe'}));$$('.roll').forEach(r=>{r.onpointermove=e=>{const i=e.target.closest('img');if(!i){L.style.opacity=0;return}const b=i.getBoundingClientRect(),z=2.3,x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;L.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;opacity:1;background-image:url("${i.currentSrc||i.src}");background-size:${b.width*z}px ${b.height*z}px;background-position:${105-x*b.width*z}px ${105-y*b.height*z}px`};r.onpointerleave=()=>L.style.opacity=0});onscroll=()=>L.style.opacity=0;clean.push(()=>L.style.opacity=0)}
/* moments: search */
const q=$('#q');if(q)ICONIC_INDEX().then(({ms,card})=>{const res=$('#results'),more=$('#more'),who=$('#who');let hit=ms,n=24;const plain=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const hay=ms.map(m=>plain([m.t,m.y,(m.clubs||[]).join(' '),(m.ph||[]).join(' '),m.head||'',m.x||''].join(' ')));
const draw=add=>{const part=add?hit.slice(n-24,n):hit.slice(0,n);const h=part.map(card).join('');add?res.insertAdjacentHTML('beforeend',h):res.innerHTML=h;const left=hit.length-n;more.hidden=left<=0;$('.b',more).textContent='+'+Math.min(24,left);window.imgInit&&imgInit()};
const run=()=>{const w=plain(q.value).split(/\s+/).filter(Boolean),p=who.value;hit=ms.filter((m,i)=>w.every(x=>hay[i].includes(x))&&(!p||(m.ph||[]).includes(p)));n=24;$('#hits').textContent=q.value||p?(hit.length?`${hit.length} match${hit.length>1?'es':''} found`:'Nothing on the table for that. Try a club name, a player or a year.'):'';draw()};
let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(run,140)};who.onchange=run;$('#find').onsubmit=e=>e.preventDefault();$('#find').onreset=()=>setTimeout(run);more.onclick=()=>{n+=24;draw(1)};if(q.value||who.value)run()});
window.imgInit&&imgInit()};
/* the shutter between pages */
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;if(!ICONIC_INTERNAL(a))return;e.preventDefault();const s=document.getElementById('shut');s.classList.add('on');setTimeout(()=>ICONIC_GO(a),still?0:180)});
addEventListener('pageshow',()=>document.getElementById('shut')?.classList.remove('on'));
})();
