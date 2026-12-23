/* Draws the ICONIC FC site on iconicmagazine.net. Pages it does not know (such as password pages) and the Squarespace editor are left alone. */
(()=>{
const HOST=new URL(document.currentScript.src).origin,BASE='/iconic-matches/',AT=HOST+BASE,html=document.documentElement;
if(window.top!==window.self||/^\/(config|api|account|cart|checkout|commerce)(\/|$)/.test(location.pathname))return;
const cover=document.createElement('style');cover.textContent='html{background:#0d0d0b!important}body{visibility:hidden!important}';html.append(cover);const uncover=()=>cover.remove(),late=setTimeout(uncover,6000);
const ready=new Promise(r=>document.readyState==='loading'?addEventListener('DOMContentLoaded',r):r()),get=(p,k)=>fetch(AT+p).then(r=>{if(!r.ok)throw Error(p);return r[k]()});
(async()=>{
const map=await get('assets/addresses.json','json'),here=decodeURI(location.pathname).replace(/(.)\/$/,'$1'),go=new URLSearchParams(location.search).get('go');
const route=here==='/'&&go&&/^[a-z0-9\/-]+$/.test(go)?go.replace(/\/?$/,'/'):map[here];if(route===undefined)return;
const back={};for(const [a,r] of Object.entries(map))back[r]??=a;
const url=r=>r in back?encodeURI(back[r]):'/?go='+r.replace(/\/$/,'');
const move=h=>h.replaceAll(`href="${BASE}`,'href="@@').replace(/href="@@([^"#?]*)/g,(m,r)=>'href="'+url(r)).replaceAll(`"${BASE}`,`"${AT}`);
const doc=new DOMParser().parseFromString(await get(route+'index.html','text'),'text/html');doc.querySelectorAll('script').forEach(s=>s.remove());
await ready;
document.querySelectorAll('link[rel=stylesheet],style').forEach(x=>x!==cover&&x.remove());
const css=['https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@900&family=Instrument+Sans:wght@400;500;600&display=swap',AT+'assets/site.css'].map(h=>{const l=Object.assign(document.createElement('link'),{rel:'stylesheet',href:h});const p=new Promise(r=>{l.onload=l.onerror=r});document.head.append(l);return p});
const body=document.createElement('body');body.innerHTML=move(doc.body.innerHTML);document.title=doc.title;await css[1];html.removeAttribute('class');html.removeAttribute('style');document.body.replaceWith(body);
window.ICONIC_FULL=(u,i)=>i.src=u;window.ICONIC_INTERNAL=a=>a.origin===location.origin&&!a.hash;window.ICONIC_GO=a=>location.href=a.href;
window.ICONIC_INDEX=async()=>({ms:await get('assets/index.json','json'),card:m=>move(m.h)});
pageInit();
})().catch(e=>console.warn('ICONIC FC:',e)).finally(()=>{clearTimeout(late);uncover()});
})();

/* Dot-matrix LED boards. <canvas class="led" data-led='[["CROATIA","#5ec8c1"],["2-1","#f2efe8"]]' data-max="8">
   Text that fits stands still, centred; text that doesn't scrolls. */
window.ledInit=(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,FONT='900 19px "Big Shoulders Display",Impact,sans-serif';
const board=c=>{
  const parts=JSON.parse(c.dataset.led),max=+c.dataset.max||8,min=+c.dataset.min||2.6,g=c.getContext('2d');
  const tall=/[^\x00-\x7f]/.test(parts.map(p=>p[0].normalize('NFD')).join('')),rows=tall?23:18,base=tall?20:16;
  const t=document.createElement('canvas'),k=t.getContext('2d',{willReadFrequently:true});k.font=FONT;k.letterSpacing="1px";
  const xs=[];let cols=0;for(const [s] of parts){xs.push(cols);cols+=Math.ceil(k.measureText(s.toUpperCase()).width)+7}
  t.width=cols;t.height=rows;k.font=FONT;k.letterSpacing="1px";k.fillStyle='#fff';parts.forEach(([s],i)=>k.fillText(s.toUpperCase(),xs[i],base));
  const d=k.getImageData(0,0,cols,rows).data,ink=x=>{let i=xs.length-1;while(xs[i]>x)i--;return parts[i][1]};
  const lit=(x,y)=>d[(y*cols+x)*4+3]>175,wide=cols+26;let off=0,run=false,last=0,scroll=false;
  const draw=()=>{
    const r=Math.min(devicePixelRatio||1,2),w=c.clientWidth;let s=Math.min(max,w/(cols+10));scroll=s<min&&!still;if(scroll)s=Math.min(max,Math.max(min,3.6));
    const n=Math.ceil(w/s),h=Math.round(rows*s),W=Math.round(w*r),H=Math.round(h*r);if(c.height!==H||c.width!==W){c.width=W;c.height=H;c.style.height=h+'px'}
    g.setTransform(r,0,0,r,0,0);g.fillStyle='#050505';g.fillRect(0,0,w,h);const pad=Math.floor((n-cols+7)/2),on={};
    g.fillStyle='#1b1b19';g.beginPath();
    for(let x=0;x<n;x++){const q=scroll?(x+off)%wide:x-pad;for(let y=0;y<rows;y++){const X=x*s+s/2,Y=y*s+s/2;if(q>=0&&q<cols&&lit(q,y)){(on[ink(q)]??=[]).push(X,Y)}else{g.moveTo(X+s*.26,Y);g.arc(X,Y,s*.26,0,7)}}}g.fill();
    for(const col in on){g.fillStyle=col;g.beginPath();const a=on[col];for(let i=0;i<a.length;i+=2){g.moveTo(a[i]+s*.43,a[i+1]);g.arc(a[i],a[i+1],s*.43,0,7)}g.fill()}
  };
  const loop=z=>{if(!run)return;if(scroll&&z-last>38){last=z;off=(off+1)%wide;draw()}requestAnimationFrame(loop)};
  draw();let lw=c.clientWidth;new ResizeObserver(()=>{if(c.clientWidth!==lw){lw=c.clientWidth;draw()}}).observe(c);
  if(!still)new IntersectionObserver(([e])=>{const w=run;run=e.isIntersecting;if(run&&!w)requestAnimationFrame(loop)}).observe(c);
};
return root=>{const all=[...root.querySelectorAll('canvas.led')];
const need=all.map(c=>c.dataset.led).join('');
document.fonts.load('900 19px "Big Shoulders Display"',need+'ABC').catch(()=>{}).then(()=>all.forEach(board));
}})();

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
