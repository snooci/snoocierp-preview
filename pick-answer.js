'use strict';
const pair=document.querySelector('.pick176');
if(pair) pair.addEventListener('change',e=>{
 if(e.target.name==='pick-med'){
  const med=e.target.value==='yes';
  pair.querySelector('[role=status]').textContent=med?'82 audit documents, including one medication procedure and one medication form. Both need clinical review.':'80 audit documents. The two medication drafts are excluded.';
 }
});