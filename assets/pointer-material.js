(()=>{
 const main=document.querySelector('#main');
 if(!main)return;
 const allowed=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
 const photoSelector='#gallery .piece .plate__photo';
 const heroSelector='.hero.dark,.catalogue-feature.dark,.business20.dark,.page-hero.dark';
 const clamp=(value,limit)=>Math.max(-limit,Math.min(limit,value));
 let queued=null,active=null,frame=0,pressed=false,listeners=null;
 const lightWidth=192,lightHeight=148,sessionKey='papillon-material-budget-v3';
 let budget='unmeasured',trial=null;
 try{
  const saved=sessionStorage.getItem(sessionKey);
  if(saved==='ready'||saved==='blocked')budget=saved;
 }catch{}
 function decide(result){
  budget=result;trial=null;
  try{sessionStorage.setItem(sessionKey,result)}catch{}
 }
 function retire(){
  if(!active)return;
  if(active.photo){
   active.surface.style.removeProperty('translate');
   active.surface.style.removeProperty('--look-x');active.surface.style.removeProperty('--look-y');
   active.surface.classList.remove('material-pointer-photo');
  }else active.surface.classList.remove('is-lit');
  active=null;
 }
 function stop(){
  if(frame)cancelAnimationFrame(frame);
  queued=null;frame=0;trial=null;retire();
 }
 function paint(now){
  frame=0;
  const move=queued;queued=null;
  if(!move||!allowed.matches||pressed||document.hidden){retire();return;}
  const {target,x,y}=move;
  const photo=target.closest(photoSelector),box=photo||target.closest(heroSelector);
  if(!box){retire();return;}
  if(active?.box!==box){
   // Only measure on entry. All subsequent frames are transform-only writes.
   const container=photo?box:(box.querySelector('.hero__field')||box);
   const rect=container.getBoundingClientRect();
   let surface=photo?box.querySelector('img'):container.querySelector(':scope > .material-pointer-plane > .material-pointer-light');
   retire();
   if(!rect.width||!rect.height)return;
   if(photo){
    if(!surface?.complete||!surface.naturalWidth)return;
    surface.classList.add('material-pointer-photo');
   }else if(!surface)return;
   active={box,rect,surface,photo};
  }
  const {rect,surface}=active;
  if(photo){
   const tx=clamp((x-rect.left-rect.width/2)/rect.width*6,3);
   const ty=clamp((y-rect.top-rect.height/2)/rect.height*4,2);
   surface.style.setProperty('--look-x',(-ty*2).toFixed(1)+'deg')
   surface.style.setProperty('--look-y',(tx*2).toFixed(1)+'deg')
  }else{
   surface.style.transform='translate3d('+Math.round(x-rect.left-lightWidth/2)+'px,'+Math.round(y-rect.top-lightHeight/2)+'px,0)';
   if(!surface.classList.contains('is-lit'))surface.classList.add('is-lit');
  }
 }
 function prepare(){
  const hero=main.querySelector(heroSelector),container=hero?.querySelector('.hero__field')||hero;
  const existing=container?.querySelector(':scope > .material-pointer-plane')
  if(container&&!existing){
   // A single small layer, prepared before the first pointer sample.
   const plane=document.createElement('div');plane.className='material-pointer-plane';plane.setAttribute('aria-hidden','true');
   const light=document.createElement('div');light.className='material-pointer-light';
   plane.append(light);container.append(plane);
  }
 }
 const median=values=>{
  const sorted=[...values].sort((a,b)=>a-b),i=Math.floor(sorted.length/2);
  return sorted.length%2?sorted[i]:(sorted[i-1]+sorted[i])/2;
 };
 function reactive(target){return target.closest(photoSelector)||target.closest(heroSelector);}
 function qualify(){
  trial={started:null,previous:null,baseline:[],motion:[],drawing:false,entering:null};
  function measure(now){
   frame=0;
   if(!trial||!queued||!allowed.matches||pressed||document.hidden||!reactive(queued.target)){stop();return;}
   const run=trial;
   if(run.started===null)run.started=now;
   const elapsed=now-run.started,delta=run.previous===null?0:now-run.previous;
   run.previous=now;
   if(run.drawing){
    if(delta>0)run.motion.push(delta);
    const sample=queued;paint();queued=sample;
    if(elapsed>=1600&&run.baseline.length>=6&&run.motion.length>=12){
     const baseline=median(run.baseline),active=median(run.motion);
     decide(active<=baseline+Math.max(1,baseline*.10)?'ready':'blocked');
     if(budget==='blocked')stop();else queued=null;
     return
    }
   }else if(elapsed>=400&&run.baseline.length>=6){
    prepare();run.drawing=true;
    // Count only intervals completed with the layer drawing, not the baseline transition.
    const sample=queued;paint();queued=sample;
   }else if(delta>0){
    run.baseline.push(delta);
   }
   if(elapsed>=2200){decide('blocked');stop();return;}
   frame=requestAnimationFrame(measure);
  }
  frame=requestAnimationFrame(measure);
 }
 function enable(){
  if(!allowed.matches){
   listeners?.abort();listeners=null;pressed=false;stop();return;
  }
  if(listeners||budget==='blocked')return;
  if(budget==='ready')prepare();
  listeners=new AbortController();
  const signal=listeners.signal,passive={signal,passive:true};
  main.addEventListener('pointermove',event=>{
   if(event.pointerType!=='mouse'||event.buttons||pressed||document.hidden){
    if(active||frame)stop();return;
   }
   if(budget==='blocked')return;
   queued={target:event.target,x:event.clientX,y:event.clientY};
   if(!frame){
    if(budget==='unmeasured'&&reactive(queued.target))qualify();
    else if(budget==='ready')frame=requestAnimationFrame(paint);
   }
  },passive);
  main.addEventListener('pointerleave',stop,passive);
  window.addEventListener('pointerdown',()=>{pressed=true;stop();},{...passive,capture:true});
  window.addEventListener('pointerup',()=>{pressed=false;},{...passive,capture:true});
  window.addEventListener('pointercancel',()=>{pressed=false;stop();},{...passive,capture:true});
  window.addEventListener('blur',()=>{pressed=false;stop();},{signal});
  window.addEventListener('scroll',stop,{...passive,capture:true});
  window.addEventListener('resize',stop,passive);
  window.addEventListener('dragstart',stop,{signal,capture:true});
  document.addEventListener('visibilitychange',stop,{signal});
 }
 allowed.addEventListener('change',enable);
 enable();
})()
