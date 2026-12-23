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
