{
const $=i=>document.getElementById(i),shots=[...document.querySelectorAll('#gal button')];let at=0;
const open=i=>{at=(i+shots.length)%shots.length;const b=shots[at],c=b.querySelector('img').alt;$('big').src=b.dataset.full;$('big').alt=c;$('cap').textContent=c;if(!$('box').open)$('box').showModal()};
shots.forEach((b,i)=>b.onclick=()=>open(i));
$('prev').onclick=()=>open(at-1);$('next').onclick=()=>open(at+1);$('shut').onclick=()=>$('box').close();
$('box').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')open(at-1);if(e.key==='ArrowRight')open(at+1)});
}
