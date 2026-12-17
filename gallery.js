const gallery=document.querySelector('.gallery');
const slides=gallery.querySelector('.slides');
const viewer=document.querySelector('dialog');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const [previous,play,next]=gallery.querySelectorAll('.controls button');
let index=0, playing=!motion.matches, timer;
const projects=[...document.querySelectorAll('article')].map(card=>{
  const name=card.querySelector('h3').textContent;
  const preview=card.querySelector('.preview');
  const slide=preview.cloneNode(true);
  slides.append(slide);
  slide.onclick=preview.onclick=()=>{
    viewer.querySelector('strong').textContent=name;
    viewer.querySelector('figure').innerHTML=preview.innerHTML;
    viewer.showModal();
    viewer.scrollTop=0;
    schedule();
  };
  return {name,slide};
});
function schedule(){
  clearTimeout(timer);
  if(playing&&!document.hidden&&!viewer.open&&!slides.matches(':hover,:focus-within')){
    timer=setTimeout(()=>show(index+1),6000);
  }
}
function show(n){
  index=(n+projects.length)%projects.length;
  projects.forEach(({slide},i)=>slide.inert=i!==index);
  gallery.querySelector('strong').textContent=projects[index].name;
  gallery.querySelector('.counter').textContent='0'+(index+1)+' / 0'+projects.length;
  schedule();
}
function autoplay(value){
  playing=value;
  play.textContent=value?'Ⅱ':'▶';
  play.setAttribute('aria-label',value?'Pause slideshow':'Play slideshow');
  autoplayLabel();
  schedule();
}
function autoplayLabel(){
  gallery.querySelector('strong').setAttribute('aria-live',playing?'off':'polite');
}
previous.onclick=()=>show(index-1);
next.onclick=()=>show(index+1);
play.onclick=()=>autoplay(!playing);
motion.onchange=()=>autoplay(!motion.matches);
document.addEventListener('visibilitychange',schedule);
slides.onmouseenter=slides.onfocusin=()=>clearTimeout(timer);
slides.onmouseleave=slides.onfocusout=()=>requestAnimationFrame(schedule);
const zoom=viewer.querySelector('.zoom');
function setZoom(active){
  viewer.querySelector('figure').classList.toggle('large',active);
  zoom.textContent=active?'−':'+';
  zoom.setAttribute('aria-label',active?'Zoom out':'Zoom in');
}
zoom.onclick=()=>setZoom(!viewer.querySelector('figure').classList.contains('large'));
viewer.querySelector('button:last-child').onclick=()=>viewer.close();
viewer.onclose=()=>{setZoom(false);schedule()};
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
show(0);
autoplay(playing);

const sparkle=document.querySelector('.spark');
let last=0;
function trail(e){
  if(e.timeStamp-last<25)return;
  last=e.timeStamp;
  const star=document.createElement('span');
  star.className='dust';
  star.setAttribute('aria-hidden','true');
  star.textContent='✦';
  Object.assign(star.style,{top:e.clientY+'px',left:e.clientX+'px',
    fontSize:10+Math.random()*14+'px',color:['#854dfb','#ff9e34','#eb63b6'][Math.floor(Math.random()*3)]});
  document.body.append(star);
  const dx=40*Math.random()-20;
  star.animate([{transform:'translate(-50%,-50%)'},{transform:'translate('+dx+'px,28px) scale(.15) rotate(135deg)',opacity:0}],{duration:610}).onfinish=()=>star.remove();
}
sparkle.onclick=()=>{
  const enabled=sparkle.getAttribute('aria-pressed')==='false';
  sparkle.setAttribute('aria-pressed',enabled);
  if(enabled)document.addEventListener('pointermove',trail);
  else{
    document.removeEventListener('pointermove',trail);
    document.querySelectorAll('.dust').forEach(s=>s.remove());
  }
};
