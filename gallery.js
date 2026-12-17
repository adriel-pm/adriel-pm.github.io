const viewer=document.querySelector('dialog');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const hero=document.querySelector('.gallery');
const galleries=[];
const extras=[
 [],
 [['agreement.png','Model agreement','Prediction agreement across training sets for three anomaly detectors'],
  ['measurements.png','Dataset comparison','The two IoT datasets measure packet counts differently, making direct comparisons unreliable']],
 [['class.png','Exam room','The CyberQuest classroom at sunset'],
  ['train.jpg','Train ride','Empty seats beside the windows of a warmly lit train in CyberQuest']],
 [['cart.jpg','Cart preview','Sample order with item price, tax and delivery fee'],
  ['tracking.jpg','Delivery tracking','Sample Syracuse Eats order showing the driver en route and a virtual receipt']],
 [['crouse-sunset.jpg','Crouse College','Crouse College rises above trees under a cloudy evening sky at Syracuse University'],
  ['link.jpg','Link Hall','Sunlight on Link Hall behind trees at Syracuse University']],
 [['college.jpg','Campus exterior','Brick campus buildings at Collin College'],
  ['fountain.jpg','Campus fountain','A fountain in front of a glass entrance at Collin College']],
];
const labels=['Manga translation','Transfer test','Title screen','Restaurant picker','Hall of Languages','Spring Creek'];
const pairs=[...document.querySelectorAll('article,.schools>div')].map((card,i)=>{
  const name=card.querySelector('h3').textContent;
  const first=card.firstElementChild;
  const items=[{name,label:labels[i],html:i<4?first.innerHTML:first.outerHTML}];
  for(const [file,label,alt] of extras[i]){
    items.push({name,label,html:'<img loading="lazy" src="media/'+file+'" alt="'+alt+'">'});
  }
  const box=hero.cloneNode(true);
  box.className='reel';
  box.setAttribute('aria-label',name+' slideshow');
  first.replaceWith(box);
  carousel(box,items,5300+i*250);
  return items;
});
const work=pairs.slice(0,4);
carousel(hero,[...work.map(pair=>pair[0]),...[1,2].flatMap(i=>work.slice(1).map(pair=>pair[i]))],4500);

function carousel(box,items,delay){
  const slides=box.querySelector('.slides');
  const [previous,play,next]=box.querySelectorAll('.controls button');
  const title=box.querySelector('strong');
  let index=0,playing=!motion.matches,timer,visible=false;
  const buttons=items.map(item=>{
    const button=document.createElement('button');
    button.className='preview';
    button.innerHTML=item.html;
    button.setAttribute('aria-label','Enlarge '+item.name+' · '+item.label);
    button.onclick=()=>{
      viewer.querySelector('strong').textContent=item.name+' · '+item.label;
      viewer.querySelector('figure').innerHTML=item.html;
      viewer.showModal();
      viewer.scrollTop=0;
      galleries.forEach(refresh=>refresh());
    };
    slides.append(button);
    return button;
  });
  if(items.length===1){
    box.setAttribute('aria-label',items[0].name+' preview');
    box.querySelector('.controls').remove();
    return;
  }
  function schedule(){
    clearTimeout(timer);
    if(visible&&playing&&!document.hidden&&!viewer.open&&!slides.matches(':hover,:focus-within')){
      timer=setTimeout(()=>show(index+1),delay);
    }
  }
  function show(n){
    index=(n+items.length)%items.length;
    buttons.forEach((button,i)=>button.inert=i!==index);
    const item=items[index];
    title.textContent=box===hero?item.name:item.label;
    box.querySelector('.counter').textContent=(index+1)+' / '+items.length;
    schedule();
  }
  function autoplay(value){
    playing=value;
    play.textContent=playing?'Ⅱ':'▶';
    play.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow');
    title.setAttribute('aria-live',playing?'off':'polite');
    schedule();
  }
  previous.onclick=()=>show(index-1);
  next.onclick=()=>show(index+1);
  play.onclick=()=>autoplay(!playing);
  motion.addEventListener('change',()=>autoplay(!motion.matches));
  document.addEventListener('visibilitychange',schedule);
  slides.onmouseenter=slides.onfocusin=()=>clearTimeout(timer);
  slides.onmouseleave=slides.onfocusout=()=>requestAnimationFrame(schedule);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    schedule();
  }).observe(box);
  galleries.push(schedule);
  show(0);
  autoplay(playing);
}

const zoom=viewer.querySelector('.zoom');
function setZoom(active){
  viewer.querySelector('figure').classList.toggle('large',active);
  zoom.textContent=active?'−':'+';
  zoom.setAttribute('aria-label',active?'Zoom out':'Zoom in');
}
zoom.onclick=()=>setZoom(!viewer.querySelector('figure').classList.contains('large'));
viewer.querySelector('button:last-child').onclick=()=>viewer.close();
viewer.onclose=()=>{setZoom(false);galleries.forEach(refresh=>refresh())};
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};

const sparkle=document.querySelector('.spark');
let last;
const stars=new Set();
function trail(e){
  if(e.pointerType==='touch'||viewer.open)return;
  const x=e.clientX,y=e.clientY,t=e.timeStamp;
  if(!last||t-last.t>160){last={x,y,t};return}
  const dx=x-last.x,dy=y-last.y,d=Math.hypot(dx,dy);
  if(d<9||t-last.t<12)return;
  const speed=Math.min(3,d/(t-last.t));
  const count=Math.min(9,Math.ceil(d/26+speed*.95));
  for(let i=0;i<count&&stars.size<105;i++){
    const star=document.createElement('span');
    star.className='dust';
    star.setAttribute('aria-hidden','true');
    star.textContent='✦';
    const f=(i+Math.random())/count;
    Object.assign(star.style,{top:last.y+dy*f+'px',left:last.x+dx*f+'px',
      fontSize:17+Math.random()*14+speed*4+'px',color:['#8138ff','#ffac00','#ff38ac','#00b8ff'][Math.floor(Math.random()*4)]});
    stars.add(star);
    document.body.append(star);
    const drift=(Math.random()-.5)*(26+speed*32);
    star.animate([{transform:'translate(-50%,-50%) scale(.55)'},{transform:'translate(-50%,-50%) scale(1)',offset:.18},
      {transform:'translate('+drift+'px,34px) scale(.05) rotate(160deg)',opacity:0}],{duration:570+Math.random()*260}).onfinish=()=>{stars.delete(star);star.remove()};
  }
  last={x,y,t};
}
function setSparkles(enabled){
  sparkle.setAttribute('aria-pressed',enabled);
  last=null;
  if(enabled)document.addEventListener('pointermove',trail);
  else{
    document.removeEventListener('pointermove',trail);
    stars.forEach(star=>star.remove());
    stars.clear();
  }
}
sparkle.onclick=()=>setSparkles(sparkle.getAttribute('aria-pressed')==='false');
motion.addEventListener('change',()=>setSparkles(!motion.matches));
setSparkles(!motion.matches);
