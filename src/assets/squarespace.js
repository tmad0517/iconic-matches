/* Draws the ICONIC FC site on iconicmagazine.net. Pages it does not know (such as password pages) and the Squarespace editor are left alone. */
(()=>{
const HOST=new URL(document.currentScript.src).origin,BASE='__BASE__',AT=HOST+BASE,html=document.documentElement;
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
