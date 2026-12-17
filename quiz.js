// Adapted from the first three questions in cq_prologue.rpy.
const exam=[
  ['Someone secretly changes your grade from an A to an F. Which principle did they violate?',1,'The record was changed without permission.'],
  ['A store’s website goes offline during a sale because of a DDoS attack. Which principle is affected?',2,'Customers can no longer reach the store.'],
  ['Someone reads private hospital records without permission. Which principle did they violate?',0,'Only authorized people should see patient records.']
];
const principles=['Confidentiality','Integrity','Availability'];
const panel=document.querySelector('.quiz div');
let step=0,score=0;
function question(focus){
  const [text,answer,why]=exam[step];
  panel.innerHTML='<small>QUESTION '+(step+1)+' / '+exam.length+'</small><h4 tabindex="-1">'+text+'</h4>';
  principles.forEach((choice,i)=>{
    const button=document.createElement('button');
    button.textContent=choice;
    button.onclick=()=>{
      if(i===answer)score++;
      panel.querySelectorAll('button').forEach((option,j)=>{
        option.disabled=true;
        if(j===answer)option.className='correct';
      });
      const result=document.createElement('div');
      const end=step===exam.length-1;
      result.textContent=(i===answer?'Correct! ':'Answer: '+principles[answer]+'. ')+why+(end?' Score: '+score+' / '+exam.length:'');
      const next=document.createElement('button');
      next.textContent=end?'Play again':'Next question →';
      next.onclick=()=>{
        if(end){score=0;step=0}else step++;
        question(true);
      };
      panel.append(result,next);
      next.focus({preventScroll:true});
    };
    panel.append(button);
  });
  if(focus)panel.querySelector('h4').focus();
}
question(false);
