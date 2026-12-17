document.addEventListener('DOMContentLoaded',()=>{
 const motion=matchMedia('(prefers-reduced-motion:no-preference)')
 if(!motion.matches)return
 const reveal=(el)=>{if(el&&window.gsap)gsap.fromTo(el,{y:8,opacity:.75},{y:0,opacity:1,duration:.28,overwrite:true})}
 document.querySelector('#designer')?.addEventListener('click',e=>{if(e.target.closest('.compose-tabs button'))reveal(document.querySelector('#designer .work-options > section:not([hidden])'))})
})
