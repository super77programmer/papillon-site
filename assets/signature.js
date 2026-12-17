// Paper turns only on editorial spreads. The image and caption are independent.
(() => {
 const main=document.querySelector('#main')
 if(!main||navigator.connection?.saveData)return
 const direction=document.dir==='rtl'?-1:1
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 document.addEventListener('DOMContentLoaded',()=>{
  const g=window.gsap
  if(!g||reduce.matches)return
  const presets=main.querySelector('.stage-preset-grid')
  if(presets){
   presets.addEventListener('click',event=>{
    const picture=event.target.closest('button')?.querySelector('img')
    if(!picture||reduce.matches)return
    g.fromTo(picture,{rotationY:direction*-11,scale:.96,transformPerspective:700},{rotationY:0,scale:1,duration:.39,overwrite:true,ease:'power3.out',clearProps:'transform'})
   })
  }
  if(!main.querySelector('.journal20'))return
  const start=()=>{
   if(!window.ScrollTrigger)return
   g.registerPlugin(ScrollTrigger)
   g.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
    const views=main.querySelectorAll('.journal20 .pair20 .journal-photo')
    views.forEach((view,i)=>{
     const sign=(i%2===0?1:-1)*direction
     g.fromTo(view,{rotationY:-10*sign,rotationZ:sign*1.5,yPercent:5,transformPerspective:1400,transformOrigin:sign>0?'right center':'left center'},
      {rotationY:0,rotationZ:0,yPercent:0,ease:'none',scrollTrigger:{trigger:view.parentElement,start:'top 96%',end:'center 53%',scrub:true}})
    })
   })
  }
  if(window.ScrollTrigger)start()
  else{const s=document.createElement('script');s.src='/assets/scroll-trigger.js';s.onload=start;document.head.append(s)}
 },{once:true})
})()

// Frame the specific details on the same photograph in each language.
;(()=>{
 const ar=document.documentElement.lang==='ar',t=(a,b)=>ar?b:a
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const stories=[
 ['.tin-window',[
  [t('Whole tin','العلبة'),1,50,50],[t('Cup print','طباعة الفنجان'),2.05,30,57],[t('Lid pattern','نقشة الغطا'),2.1,74,75]]],
 ['.tray20 .celebration-details figure:first-child > div',[
  [t('Whole tray','الصينية'),1,50,50],[t('Initials','الحروف'),2.12,29,66],[t('Ivory roses','الورد'),2.2,64,24]]],
 ['.details20 .stamp20 > div',[
  [t('Whole set','الطقم'),1,50,50],[t('Cover print','طباعة الغلاف'),2.22,56,56],[t('Binding','التقفيل'),2.25,67,76]]]
 ]
 for(const [selector,views] of stories){
  const frame=document.querySelector(selector)
  if(!frame)continue
  const image=frame.querySelector('img'),home=frame.classList.contains('tin-window')
  const mount=home?frame.closest('.home-example').querySelector('.home-example-links'):frame.parentElement
  if(!image||!mount)continue
  frame.classList.add('photo-inspection')
  const rail=document.createElement('span')
  rail.className='focus-rail';rail.setAttribute('role','group')
  rail.setAttribute('aria-label',t('Inspect the photograph','تفاصيل الصورة'))
  for(const [label,scale,x,y] of views){
    const button=document.createElement('button')
    button.type='button';button.textContent=label;button.setAttribute('aria-pressed',String(scale===1))
    button.onclick=()=>{
      for(const item of rail.children)item.setAttribute('aria-pressed',String(button===item))
      // Clamp to the image so even the tightest view leaves no exposed edges.
      const limit=50*(scale-1)
      const shift=n=>Math.max(-limit,Math.min(limit,(50-n)*scale))
      const tx=shift(x),ty=shift(y)
      if(window.gsap)gsap.to(image,{scale,xPercent:tx,yPercent:ty,ease:'power3.inOut',duration:reduce.matches||navigator.connection?.saveData?0:.62,overwrite:true})
      else image.style.transform='translate3d('+tx+'%,'+ty+'%,0) scale('+scale+')'
    }
    rail.append(button)
  }
  if(home)mount.before(rail)
  else mount.append(rail)
 }
})()
