const filters=document.querySelectorAll('.filters button');
filters.forEach(button=>button.onclick=()=>{
  filters.forEach(item=>item.setAttribute('aria-pressed',item===button));
  document.querySelectorAll('article').forEach(card=>{
    card.hidden=button.textContent!=='All' && card.dataset.tags!==button.textContent;
  });
});

const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
let mode=0;
function draw(){
  let seed=847;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const H=220,W=Math.round(H*canvas.clientWidth/canvas.clientHeight);
  canvas.width=W; canvas.height=H;
  const mobile=innerWidth<=700;
  const sun=Math.floor(W*(mobile?.58:.754));
  function box(x,y,w,h,color){
    ctx.fillStyle=color;
    ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));
  }
  function gradient(y,h,colors){
    let g=ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    box(0,y,W,h,g);
  }
  function disc(x,y,r,color){
    for(let n=-r;n<=r;n++){
      let d=Math.round(Math.sqrt(r*r-n*n));
      box(x-d,y+n,2*d+1,1,color);
    }
  }
  const night=mode===1,day=mode===2;
  const palette=[
    ['#9990ed','#d2aff8','#ffb9c1','#ffda98','#fff5bd'],
    ['#191949','#393383','#715bbb','#c489dc','#ffb5c3'],
    ['#60baf5','#92dcff','#bef2ff','#fff7d6','#fff1ae']
  ][mode];
  gradient(0,156,palette);
  let y=night?59:83;
  for(let r=64;r>19;r-=8)disc(sun,y,r,'#fff6b511');
  disc(sun,y,20,night?'#fffaeb':'#fffacd');
  for(let n=0;n<(night?145:39);n++){
    let x=random()*W,t=random()*81;
    box(x,t,1,1,'#fffef0');
    if(n%7===0){box(x-1,t,3,1,'white');box(x,t-2,1,5,'white')}
  }
  for(let n=0;n<24;n++){
    const x=random()*W,t=22+random()*97;
    let cloud=night?'#b995ec55':day?'#ffffffbf':'#ffe2d3ac';
    for(let k=0;k<7;k++){
      let w=random()*38+8;
      box(x-w/2+random()*28,t-k, w*(1-k/9),1,cloud);
    }
    box(x-17,t+3,28,1,cloud);
  }
  // Birds over the pass
  for(const [x,t] of [[-54,73],[-46,67],[-38,76],[44,57],[51,54]]){
    for(let i=-3;i<=3;i++)box(sun+x+i,t-Math.sqrt(Math.abs(i)),1,1,'#443365');
  }
  function pine(x,y,h,c){
    box(x,y-h,1,h,c);
    for(let j=2;j<h*.94;j++){
      let a=Math.floor((.55+random()*.45)*j*.24*(.58+(j%(h/6))/(h/6)*.6));
      box(x-a,y-h+j,2*a+1,1,c);
      if(random()<.4)box(x-a-1,y-h+j+1,2*a+2,1,c);
    }
  }
  const shades=night?['#7464b2','#514592','#383478','#252559','#161638','#0c0e27']:
    day?['#9ebde0','#799fc8','#547da9','#345f84','#184362','#102940']:
    ['#c58dd0','#a17ac6','#7858ac','#533f91','#37296b','#201942'];
  function ridge(layer,base,slope,trees){
    let jitter=0;
    for(let x=0;x<W;x++){
      let d=x-sun;
      jitter=jitter*.94+random()*2-1;
      let t=base-Math.min(140,Math.abs(d))*slope+Math.sin(x*.074+layer)*6+Math.sin(x*.16)*2+jitter;
      if(!mobile)t+=Math.max(0,W*.61-x)*.45;
      box(x,t,1,220,shades[layer]);
      if(trees && random()<.44)pine(x,t+2,3+random()*trees,shades[layer]);
    }
  }
  ridge(0,130,.53,0);ridge(1,138,.39,0);ridge(2,151,.32,10);ridge(3,164,.3,17);
  gradient(155,65,[palette[3],shades[1],shades[3]]);
  for(let i=0;i<800;i++){
    let t=random()*65;
    box(random()*W,155+t,random()*16,1,i%2?'#ffffff38':'#58389230');
    if(i%10===0)box(sun+(random()-.5)*(t*.55+9)-5,155+t,random()*12,1,'#fff4b5af');
  }
  for(let x=0;x<W;x++){
    const d=Math.abs(x-sun),edge=Math.min(x,W-x);
    let t=210-Math.max(0,81-edge)*.43+Math.sin(x*.046)*6+random()*3;
    if(x<sun)t=Math.min(t,221-d*.29+(mobile?0:Math.max(0,d-142)*.45));
    if(d<53)continue;
    box(x,t,1,220,shades[4]);
    if(random()<.38)pine(x,t+3,random()*24+4,shades[4]);
  }
  for(let x=0;x<W;x++){
    let edge=Math.min(x,W-x);
    let t=212-Math.max(0,80-edge)*.42+Math.sin(x*.07)*3+random()*3;
    box(x,t,1,220,shades[5]);
    if(random()<.12)pine(x,t+3,4+random()*Math.max(6,70-edge),shades[5]);
  }
  [0,1].forEach(side=>[91,66,45,32].forEach((height,i)=>{
    pine(side?W-7-i*14:5+i*14,188+i*7,height,shades[5]);
  }));
}
document.querySelectorAll('.scene button').forEach((button,i)=>button.onclick=()=>{
  mode=(mode+(i?1:2))%3;
  document.querySelector('output').textContent=['Sunset','Night','Day'][mode];
  draw();
});
new ResizeObserver(draw).observe(canvas);
