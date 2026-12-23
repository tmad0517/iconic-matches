/* Build the whole ICONIC FC site into this folder: node build.js
   Older matches come from src/data/site.json. New ones come from matches/*.json, with photos in photos/<slug>/. */
const fs=require('fs'),path=require('path');process.chdir(__dirname);
const T=require('./src/templates.js'),home=require('./src/home.js'),read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const D=read('src/data/site.json'),IM=read('src/data/images.json'),{base,preview}=read('src/settings.json');
const MON='January February March April May June July August September October November December'.split(' ');
const fresh=fs.readdirSync('matches').filter(f=>f.endsWith('.json')).map(f=>read('matches/'+f)).sort((a,b)=>a.date.localeCompare(b.date)||a.slug.localeCompare(b.slug));
for(const n of fresh){const [y,m,d]=n.date.split('-').map(Number),Y=String(y);let u=T.slug(`${n.home} x ${n.away}`);
  const at=D.matches.findIndex(x=>x.y===Y&&x.u===u&&(x.date||'').startsWith(`${MON[m-1]} ${d},`));if(at<0&&D.matches.some(x=>x.y===Y&&x.u===u))u+='-'+n.date.slice(5);
  let s=D.sec.findIndex(x=>x.y===Y);if(s<0){D.sec.push({y:Y,l:'All of '+Y,old:''});s=D.sec.length-1}
  const id=p=>`new/${n.slug}/${p.file}`;for(const p of n.photos)for(const z of ['','-s'])if(!fs.existsSync(`photos/${n.slug}/${p.file}${z}.jpg`))throw Error(`missing photo ${n.slug}/${p.file}${z}.jpg`);
  const was=at<0?{}:D.matches.splice(at,1)[0],l=n.photos[0];
  D.matches.unshift({...was,y:Y,s,u,t:was.t||`${n.home} x ${n.away}`,sides:[n.home,n.away],comp:was.comp||n.competition||'',clubs:[n.home.toLowerCase(),n.away.toLowerCase()],head:n.headline,sub:n.subtitle,date:`${MON[m-1]} ${d}, ${y} | ${n.competition||''} | ${n.venue||''}`,body:n.body.map(t=>['p',t]),ph:n.photographer.split(/\s*(?:&|,| and )\s*/),credit:'Photography by '+n.photographer,hero:[id(l),l.w,l.h],cover:was.cover||id(l),pos:n.lead_position,gal:n.photos.map(p=>[id(p),p.w,p.h,p.caption]),goals:n.goals&&n.goals.length?n.goals:undefined,score:n.score,old:was.old||''});
}
const W={card:'500w',grid:'750w',hero:'1500w'},own=k=>k.startsWith('new/');
const ctx={home,link:p=>base+p,full:k=>own(k)?`${base}photos/${k.slice(4)}.jpg`:IM[k]?IM[k]+'?format=1500w':'',
  img:(k,z)=>z==='local'?`src="${base}img/${k}.jpg"`:own(k)?`src="${base}photos/${k.slice(4)}${z==='hero'?'':'-s'}.jpg"`:`src="${IM[k]}?format=${W[z]}"`};
const S=T.make(D,ctx),css=['base','home','theme'].map(f=>fs.readFileSync(`src/assets/${f}.css`,'utf8')).join('\n');
for(const d of ['moments','from-the-icons','collective','editions','about','contact','assets','img'])fs.rmSync(d,{recursive:true,force:true});
fs.mkdirSync('assets');fs.cpSync('src/img','img',{recursive:true});fs.writeFileSync('assets/site.css',css);
const rt=f=>fs.readFileSync('src/assets/'+f,'utf8');
fs.writeFileSync('assets/site.js',rt('led.js')+`\nwindow.ICONIC_FULL=(u,i)=>i.src=u;window.ICONIC_INTERNAL=a=>a.origin===location.origin&&!a.hash;window.ICONIC_GO=a=>location.href=a.href;\nwindow.ICONIC_INDEX=async()=>({ms:await fetch('${base}assets/index.json').then(r=>r.json()),card:m=>m.h});\n`+rt('app.js')+'\npageInit();');
fs.writeFileSync('assets/index.json',JSON.stringify(S.M.map(m=>({t:m.t,y:m.y,clubs:m.clubs,ph:m.ph,head:m.head,x:m.body.map(b=>b[1]).join(' ').slice(0,900),h:S.card(m)}))));
/* which page of the new site belongs at each address of the Squarespace site */
const old={'/':''};D.sec.forEach(s=>s.old&&(old['/'+s.old]=`moments/${s.y}/`));S.M.forEach(m=>m.old&&(old[m.old]=m.p));D.icons.forEach(p=>old[p.old]=`from-the-icons/${p.u}/`);D.cities.forEach(c=>old[c.old]=`collective/cities/${c.u}/`);D.editions.forEach(x=>old[x.old]=`editions/${x.n}/`);
Object.assign(old,{'/home':'','/from-the-icons-1':'from-the-icons/','/creatorcollective':'collective/cities/','/other-editions':'editions/','/store':'editions/','/ABOUT':'about/','/about':'about/','/contact':'contact/','/2025-moments':'moments/2025/','/store/p/edition5':'editions/5/','/store/p/edition4print':'editions/4/'});
fs.writeFileSync('assets/addresses.json',JSON.stringify(old));
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');let n=0;
for(const[p,f]of Object.entries(S.routes)){const r=f(),file=p==='404/'?'404.html':path.join(p,'index.html');fs.mkdirSync(path.dirname(file),{recursive:true});
fs.writeFileSync(file,`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(r.t)}</title><meta name="description" content="${esc(r.desc)}">${preview?'<meta name="robots" content="noindex">':''}<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@900&family=Instrument+Sans:wght@400;500;600&display=swap"><link rel="stylesheet" href="${base}assets/site.css"></head><body>${r.html}<script src="${base}assets/site.js"></script></body></html>`);n++}
/* the same site drawn at the Squarespace addresses: one <script src=".../assets/squarespace.js"> in Squarespace's header code */
fs.writeFileSync('assets/squarespace.js',rt('squarespace.js').replace('__BASE__',base)+`\n`+rt('led.js')+`\n`+rt('app.js'));
/* the match pages' first address */
for(const m of fresh){const x=S.M.find(q=>q.hero&&q.hero[0]===`new/${m.slug}/${m.photos[0].file}`);fs.mkdirSync(m.slug,{recursive:true});fs.writeFileSync(m.slug+'/index.html',`<!DOCTYPE html><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${base}${x.p}"><a href="${base}${x.p}">This page has moved</a>`)}
fs.writeFileSync('.nojekyll','');console.log(`Built ${n} pages, ${S.M.length} matches. Newest: ${base}${S.M[0].p}`);
