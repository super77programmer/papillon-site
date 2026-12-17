// Turn only the Studio’s preset thumbnail when it is chosen.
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
 },{once:true})
})()

// Frame the specific details on the same photograph in each language.
;(()=>{
 const ar=document.documentElement.lang==='ar',t=(a,b)=>ar?b:a
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const stories=[
 ['.tin-window',[
  [t('Whole tin','العلبة'),1,50,50],[t('Cup print','طباعة الفنجان'),2.05,30,57],[t('Lid pattern','نقشة الغطا'),2.1,74,75]]],
 ['#tray-whole-photo',[
  [t('Whole tray','الصينية'),1,50,50],[t('Initials','الحروف'),2.12,29,66],[t('Ivory roses','الورد'),2.2,64,24]]],
 ['#tray-foil-photo',[
  [t('Tray detail','تفصيل من الصينية'),1,50,50],[t('Gold foil','غلاف ذهبي'),1.7,43,50]]],
 ['.details20 .stamp20 > div',[
  [t('Whole set','الطقم'),1,50,50],[t('Cover print','طباعة الغلاف'),2.05,35,58],[t('Binding','التقفيل'),2.12,51,68]], '#cover-study-tote']
 ]
 for(const [selector,views,companion] of stories){
  const frame=document.querySelector(selector)
  if(!frame)continue
  const image=frame.querySelector('img'),home=frame.classList.contains('tin-window')
  const second=companion?document.querySelector(companion):null
  const trayPanel=selector.startsWith('#tray-')?frame.closest('.tray-panel'):null
  const trayControls=trayPanel?.querySelector('.tray-switch')
  const mount=trayControls|| (home?frame.closest('.home-example').querySelector('.home-example-links'):second?frame.closest('.pair20'):frame.parentElement)
  if(!image||!mount)continue
  frame.classList.add('photo-inspection')
  second?.classList.add('photo-inspection')
  const rail=document.createElement('span')
  rail.className='focus-rail';rail.setAttribute('role','group')
  if(second)rail.setAttribute('aria-labelledby','cover-study-heading')
  else if(trayControls)rail.setAttribute('aria-labelledby',trayPanel.querySelector('figcaption').id)
  else rail.setAttribute('aria-label',t('Inspect the photograph','تفاصيل الصورة'))
  for(const [index,[label,scale,x,y]] of views.entries()){
    const button=document.createElement('button')
    button.type='button';button.textContent=label;button.setAttribute('aria-pressed',String(scale===1))
    if(second)button.setAttribute('aria-controls',frame.id+' '+second.id)
    else if(trayControls)button.setAttribute('aria-controls',frame.id)
    button.onclick=()=>{
      for(const item of rail.children)item.setAttribute('aria-pressed',String(button===item))
      const move=(img,zoom,px,py)=>{
        // Clamp the pan to the image, including at the tightest view.
        const limit=50*(zoom-1)
        const shift=n=>Math.max(-limit,Math.min(limit,(50-n)*zoom))
        const tx=shift(px),ty=shift(py)
        if(window.gsap)gsap.to(img,{scale:zoom,xPercent:tx,yPercent:ty,ease:'power3.inOut',duration:reduce.matches||navigator.connection?.saveData?0:.62,overwrite:true})
        else img.style.transform='translate3d('+tx+'%,'+ty+'%,0) scale('+zoom+')'
      }
      move(image,scale,x,y)
      // Match the cover mark with the embroidery, and the binding with the canvas edge.
      if(second)move(second.querySelector('img'),...[[1,50,50],[2,50,52],[2,68,67]][index])
    }
    rail.append(button)
  }
  if(home||second)mount.before(rail)
  else mount.append(rail)
 }
})()
