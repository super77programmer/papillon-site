(()=>{
 const scope=document.querySelector('#main');
 if(!scope)return;
 const selector='.hero__links > a.ui,.catalogue-controls .browse-modes > button,.catalogue-controls .refine20,.catalogue-controls .control-search,.control-clear,.catalogue-sort select';
 const presses=new Map();
 const rememberPointer=event=>{
  const kind=event.pointerType;
  if(kind&&document.documentElement.dataset.controlPointer!==kind)document.documentElement.dataset.controlPointer=kind;
 };
 for(const event of ['pointerover','pointerdown','pointermove'])window.addEventListener(event,rememberPointer,{capture:true,passive:true});
 scope.addEventListener('click',event=>{
  const el=event.target.closest(selector);
  if(el?.matches(':disabled,[aria-disabled=true],:has(input:disabled)')){
   event.preventDefault();event.stopImmediatePropagation()
  }
 },true);
 function release(event,linger){
  const el=presses.get(event.pointerId);if(!el)return;
  presses.delete(event.pointerId);
  const t=el._releaseControl;
  if(t)clearTimeout(t);
  el._releaseControl=setTimeout(()=>el.removeAttribute('data-touch-pressed'),linger);
 }
 scope.addEventListener('pointerdown',event=>{
  if(!['touch','pen'].includes(event.pointerType)||event.button!==0)return;
  const el=event.target.closest(selector);if(!el||el.matches(':disabled,[aria-disabled=true],:has(input:disabled)'))return;
  clearTimeout(el._releaseControl);presses.set(event.pointerId,el);el.setAttribute('data-touch-pressed','');
 },{passive:true});
 window.addEventListener('pointerup',event=>release(event,100),{passive:true});
 window.addEventListener('pointercancel',event=>release(event,0),{passive:true});
 window.addEventListener('blur',()=>{for(const [pointerId] of presses)release({pointerId},0)});
})()
