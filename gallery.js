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
const comet=document.createElement('canvas');
comet.className='comet';
comet.setAttribute('aria-hidden','true');
const pen=comet.getContext('2d');
let path=[],glints=[],frame=0,travel=0;
function sizeComet(){
  const scale=Math.min(devicePixelRatio,2);
  comet.width=innerWidth*scale;
  comet.height=innerHeight*scale;
  pen.scale(scale,scale);
  pen.lineCap='round';
}
function paint(){
  const now=performance.now();
  pen.clearRect(0,0,innerWidth,innerHeight);
  path=path.filter(p=>now-p.t<310);
  glints=glints.filter(p=>now-p.t<420);
  const head=path.at(-1);
  if(head){
    let distance=0;
    for(let i=path.length-1;i>0;i--){
      const a=path[i],b=path[i-1];
      distance+=Math.hypot(a.x-b.x,a.y-b.y);
      const strength=(1-distance/185)*(1-(now-a.t)/310);
      if(distance>=185)break;
      pen.beginPath();
      pen.moveTo(a.x,a.y);
      pen.lineTo(b.x,b.y);
      pen.lineWidth=5*strength;
      pen.strokeStyle='rgba(135,80,255,'+strength*.72+')';
      pen.stroke();
    }
    const {x,y,t}=head;
    pen.globalAlpha=1-(now-t)/310;
    const glow=pen.createRadialGradient(x,y,0,x,y,14);
    glow.addColorStop(0,'white');
    glow.addColorStop(.15,'#fffaff');
    glow.addColorStop(.34,'#b682ff');
    glow.addColorStop(1,'#803aff00');
    pen.fillStyle=glow;
    pen.fillRect(x-14,y-14,28,28);
  }
  for(const {x,y,t} of glints){
    const life=1-(now-t)/420;
    pen.globalAlpha=life;
    pen.fillStyle='#9856ff';
    pen.font=(8+life*8)+'px serif';
    pen.fillText('✦',x-5,y+12*(1-life));
  }
  pen.globalAlpha=1;
  frame=path.length||glints.length?requestAnimationFrame(paint):0;
}
function trail(e){
  if(e.pointerType==='touch'||viewer.open)return;
  const x=e.clientX,y=e.clientY,t=performance.now();
  const last=path.at(-1);
  if(last&&t-last.t<90){
    const d=Math.hypot(x-last.x,y-last.y);
    const steps=Math.min(60,Math.ceil(d/5));
    for(let i=1;i<steps;i++){
      const f=i/steps;
      path.push({x:last.x+(x-last.x)*f,y:last.y+(y-last.y)*f,t:last.t+(t-last.t)*f});
    }
    travel+=d;
    if(travel>85&&t-(glints.at(-1)?.t??-Infinity)>95){
      glints.push({x,y:y+Math.random()*14-7,t});
      travel=0;
    }
  }else path=[];
  path.push({x,y,t});
  if(!frame)frame=requestAnimationFrame(paint);
}
function setSparkles(enabled){
  sparkle.setAttribute('aria-pressed',enabled);
  if(enabled){
    document.body.append(comet);
    sizeComet();
    window.addEventListener('resize',sizeComet);
    document.addEventListener('pointermove',trail);
  }else{
    document.removeEventListener('pointermove',trail);
    window.removeEventListener('resize',sizeComet);
    cancelAnimationFrame(frame);
    frame=travel=0;
    path=[];glints=[];
    comet.remove();
  }
}
sparkle.onclick=()=>setSparkles(sparkle.getAttribute('aria-pressed')==='false');
motion.addEventListener('change',()=>setSparkles(!motion.matches));
setSparkles(!motion.matches);
