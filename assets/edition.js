;(()=>{
 const hero=document.querySelector('.hero__field'),story=document.querySelector('.commission'),plates=document.querySelector('#sequence')
 if(!hero&&!story&&!plates)return
 const ar=document.documentElement.lang==='ar',t=(e,a)=>ar?a:e
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const corporate=story&&!hero
 if(story){
   const real=story.querySelector('figure'),concept=story.querySelector('figure:last-child')
   const frame=document.createElement('div');frame.className='commission-photo'
   real.prepend(frame);frame.append(real.querySelector('picture,img'))
   const small=document.createElement('div');small.className='concept-frame'
   concept.prepend(small);small.append(concept.querySelector('img'))
   if(corporate){
    const closed=new Image();closed.src='/assets/proof-ramadan-0.webp';closed.alt='';closed.loading='lazy';closed.className='tin-closed';small.append(closed)
    const swap=document.createElement('button');swap.type='button';swap.textContent=t('See closed tin','شاهد العلبة مغلقة')
    concept.append(swap)
    let open=true
    swap.onclick=()=>{open=!open;closed.style.opacity=1;closed.style.transform=open?'translateY(-101%)':'none';closed.dataset.manual='1';swap.textContent=open?t('See closed tin','شاهد العلبة مغلقة'):t('See inside','شاهد العلبة من الداخل')}
   }
   story.classList.add('signature')
 }
   // The hinge follows normal scroll until the visitor takes control.
   const scene=document.querySelector('.desk-scene')
   if(scene)mountStudy(scene)
   else if(document.querySelector('.workbench'))document.addEventListener('show-paper-desk',event=>mountStudy(event.target),{once:true})
   function mountStudy(scene){
     const unit=scene.closest('.desk-story'),button=unit.querySelector('.study-toggle')
     const box=scene.querySelector('.desk-case'),shadow=scene.querySelector('.case-shadow'),lid=scene.querySelector('.case-lid')
     const items=[...scene.querySelectorAll('.case-insert > div')]
     const state={value:1},side=ar?1:-1
     let manual=false,expanded,inspect
     const tools=unit.querySelector('.desk-tools')
     const glance={x:0,y:0}
     const depth={value:0}
     if(tools){
       const dyes=document.createElement('div'),readout=document.createElement('span')
       const link=unit.querySelector('.desk-actions a')
       const palette=[
        ['claret','#761d37',t('Burgundy','نبيتي')],['pine','#204e44',t('Forest','أخضر غامق')],
        ['navy','#263752',t('Navy','كحلي')],['ivory','#efe1c8',t('Ivory','عاجي')],['black','#252329',t('Black','أسود')]]
       dyes.className='dyes';dyes.setAttribute('role','group')
       dyes.setAttribute('aria-label',t('Set colour','لون الطقم'))
       readout.className='dye-name';readout.setAttribute('aria-live','polite')
       for(const [key,hex,name] of palette){
         const swatch=document.createElement('button')
         swatch.type='button';swatch.title=name
         swatch.setAttribute('aria-label',name)
         swatch.style.setProperty('--swatch',hex)
         swatch.onclick=event=>{
          const url=new URL(link.href)
          url.searchParams.set('finish',key);url.searchParams.set('kit','executive');url.searchParams.set('edge','gold');link.href=url.href
          scene.style.setProperty('--cloth',hex)
          readout.textContent=t('Set colour · ','لون الطقم · ')+name
          for(const el of dyes.children)el.setAttribute('aria-pressed',String(el===swatch))
          if(event?.isTrusted&&window.gsap&&!reduced.matches&&!navigator.connection?.saveData)
            gsap.fromTo(swatch,{scale:.9},{scale:1,duration:.28,ease:'power3.out',overwrite:true})
         }
         dyes.append(swatch)
       }
       inspect=document.createElement('button')
       inspect.type='button';inspect.className='lift-pieces'
       inspect.setAttribute('aria-pressed','false')
       inspect.textContent=t('Lift out the pieces','ارفع القطع من العلبة')
       inspect.onclick=()=>{
         manual=true
         const lift=inspect.getAttribute('aria-pressed')!=='true'
         setLift(lift)
       }
       tools.append(readout,dyes);tools.hidden=false
       unit.querySelector('.desk-actions').after(inspect)
       dyes.firstElementChild.click()
     }
     function setLift(lift){
       inspect.setAttribute('aria-pressed',String(lift))
       inspect.textContent=lift?t('Return the pieces','رجّع القطع للعلبة'):t('Lift out the pieces','ارفع القطع من العلبة')
       if(reduced.matches||navigator.connection?.saveData||!window.gsap){
        depth.value=Number(lift);pose(1);return
       }
       gsap.killTweensOf([state,depth])
       gsap.to(state,{value:1,duration:(1-state.value)*.55,ease:'power2.out',onUpdate:()=>pose(state.value)})
       gsap.to(depth,{value:Number(lift),delay:(1-state.value)*.33,duration:.62,ease:'power2.inOut',onUpdate:()=>pose(state.value)})
     }
     function pose(p){
       state.value=p
       const ease=x=>{const value=Math.max(0,Math.min(1,x));return value*value*(3-2*value)}
       const fraction=ease((p-.14)/.76),tilt=ease(p)
       const plane='translate3d(0,'+(32*fraction-2*(1-fraction))+'%,0) rotateX('+(42-12*tilt+glance.y)+'deg) rotateZ('+(side*(16-13*tilt)+glance.x)+'deg)'
       shadow.style.transform=box.style.transform=plane
       lid.style.transform='translateZ(.4cqw) rotateX('+(fraction*109)+'deg)'
       for(let i=0;i<items.length;i++){
        const raise=ease((p-.6-i*.04)/.3)
        // Spread the inserts between opening and settling. The hand control takes over immediately.
       const reveal=manual||p>=1?0:Math.sin(Math.PI*Math.min(1,Math.max(0,(p-.65)/.35)))
       const lifted=(depth.value+reveal*.88)*raise
        const bias=i-1
        items[i].style.transform='translateZ('+(1.6*raise)+'cqw)'+(lifted?
         ' translate3d('+(bias*6.8*lifted)+'cqw,'+(-5.5*lifted)+'cqw,'+((12+3*i)*lifted)+'cqw) rotateX('+(-20*lifted)+'deg) rotateZ('+(bias*9*lifted)+'deg) scale('+(1+.13*lifted)+')':'')
       }
       if(expanded!==(p>.5)){
        expanded=p>.5
        button.setAttribute('aria-pressed',String(expanded))
        button.textContent=expanded?t('Close box','أغلق العلبة'):t('Open box','افتح العلبة')
       }
     }
     if(scene.addEventListener){
       const view=(x,y)=>{
         if(!window.gsap||reduced.matches||navigator.connection?.saveData)return
         gsap.to(glance,{x,y,duration:.6,ease:'power3.out',overwrite:true,onUpdate:()=>pose(state.value)})
       }
       scene.addEventListener('pointermove',e=>{
         if(e.pointerType!=='mouse')return
         const r=scene.getBoundingClientRect()
         view(18*((e.clientX-r.left)/r.width-.5),12*((e.clientY-r.top)/r.height-.5))
       },{passive:true})
       scene.addEventListener('pointerleave',()=>view(0,0))
       scene.addEventListener('click',()=>button.click())
     }
     button.hidden=false
     pose(1)
     button.onclick=()=>{
       manual=true
       const to=Number(!expanded)
       if(inspect){
         window.gsap?.killTweensOf(depth);depth.value=0
         inspect.setAttribute('aria-pressed','false');inspect.textContent=t('Lift out the pieces','ارفع القطع من العلبة')
       }
       if(!window.gsap||reduced.matches||navigator.connection?.saveData)return pose(to)
       gsap.to(state,{value:to,duration:.66,ease:'power1.inOut',overwrite:true,onUpdate:()=>pose(state.value)})
     }
     unit.addEventListener('papillon-scroll-ready',()=>{
       gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
         const trigger=ScrollTrigger.create({trigger:scene,start:'top 96%',end:'center 42%',
           onUpdate:self=>{if(!manual)pose(self.progress)}})
         if(!manual)pose(trigger.progress)
         return ()=>{trigger.kill();gsap.killTweensOf([state,depth]);depth.value=0;pose(manual?Number(expanded):1)}
       })
     },{once:true})
   }
 if(navigator.connection?.saveData)return
 let startSatin;
 let visible=true,halt=false,readyForSatin=false
   if(hero && !document.getElementById?.('vitrine')){
    const dock=document.querySelector('.footer-motion-dock')
    const toggle=document.createElement('button');toggle.type='button';toggle.className='silk-switch'
    const flight=foldFlight(hero,toggle,reduced,()=>{if(!ended){ended=halt=true;sync()}})
    const sync=()=>{
      hero.classList.toggle('silk-active',readyForSatin&&!reduced.matches)
      hero.classList.toggle('silk-paused',halt||!visible||document.hidden)
      toggle.hidden=reduced.matches;
      toggle.textContent=ended?t('Replay motion','إعادة الحركة'):halt?t('Resume motion','استئناف الحركة'):t('Pause motion','إيقاف الحركة مؤقتًا')
      toggle.setAttribute('aria-label',toggle.textContent)
      flight?.(readyForSatin&&!reduced.matches,halt||!visible||document.hidden,ended)
    }
    let ended=false;
    startSatin=()=>{readyForSatin=true;sync()}
    hero.addEventListener('animationend',e=>{if(!flight&&e.animationName==='light21'&&!ended){ended=halt=true;sync()}})
    toggle.onclick=()=>{if(ended){ended=false;hero.classList.remove('silk-active');requestAnimationFrame(()=>requestAnimationFrame(()=>{halt=false;sync()}));return}halt=!halt;sync()}
    dock?.append(toggle)
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe(hero.parentElement)
    document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);sync()
   }
 function begin(){
   startSatin?.();
   function bind(){
    const g=window.gsap,st=window.ScrollTrigger
    if(!g||!st)return
    g.registerPlugin(st)
    if(hero){
     const frame=document.querySelector('.tin-window'),plate=document.querySelector('.home-split__plate img')
     g.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
       if(plate){
        // The parent mask stays fixed. Individual scale preserves RTL mirroring.
        const scale={v:1},air=plate.parentElement.querySelector('.flight-lens')
        const tween=g.to(scale,{v:1.086,ease:'none',scrollTrigger:{trigger:plate.parentElement,start:'top 12%',end:'bottom top',scrub:true},
          onUpdate:()=>{
            plate.style.scale=String(scale.v)
            if(air&&!halt)air.style.translate='0 '+((scale.v-1)*-140).toFixed(2)+'%'
          }})
        return ()=>{tween.kill();plate.style.removeProperty('scale');air?.style.removeProperty('translate')}
       }
     })
     if(frame)g.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
      g.fromTo(frame,{yPercent:6,rotationY:ar?8:-8,rotationZ:ar?-1.8:1.8,scale:.93,transformPerspective:1250},
       {rotationY:0,rotationZ:0,scale:1,yPercent:0,ease:'none',scrollTrigger:{trigger:frame.parentElement.parentElement,start:'top 96%',end:'top 32%',scrub:true}})
     })
    }
    for(const panel of document.querySelectorAll('.desk-story,.workbench'))panel.dispatchEvent(new Event('papillon-scroll-ready'))
    document.dispatchEvent(new Event('papillon:depth'))
    g.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
      if(hero && document.querySelector('.unbox21 .stage21')){
        const scene=document.querySelector('.unbox21'),stage=scene.querySelector('.stage21')
        const photo=stage.querySelector('img'),canvas=document.createElement('div'),strip=new Image()
        canvas.className='silk21';strip.alt='';canvas.append(strip);stage.querySelector('canvas').replaceWith(canvas)
        const button=scene.querySelector('button'),caption=scene.querySelector('figcaption span')
        let alive=true,manual=false,last=-1,trigger,replay,atPhoto=false
        const reset=()=>{canvas.style.opacity=0;photo.style.opacity=1;caption.textContent=t('Photographed commission','تنفيذ فعلي')}
        const draw=p=>{
          const index=Math.min(35,Math.round(35*p/.73))
          if(last!==index){strip.style.transform='translate3d('+(-(index%6)*100/6)+'%,'+(-Math.floor(index/6)*100/6)+'%,0)';last=index}
          const proof=p>=.83?1:0
          atPhoto=!!proof
          const action=atPhoto?t('Replay opening','شوف الفتح تاني'):t('Open box','افتح العلبة')
          if(button.textContent!==action)button.textContent=action
          canvas.style.opacity=1-proof;photo.style.opacity=1
          const text=proof>.5?t('Photographed commission','تنفيذ فعلي'):t('Illustrative model','نموذج توضيحي')
          if(caption.textContent!==text)caption.textContent=text
        }
        const near=new IntersectionObserver(async ([entry])=>{
          if(!entry.isIntersecting)return
          near.disconnect()
          try{
            await photo.decode()
            strip.src='/assets/fold21.webp'
            await strip.decode()
            if(!alive)return
            trigger=st.create({trigger:stage,start:'top 96%',end:'center 44%',onUpdate:self=>{if(manual){replay?.kill();manual=false}draw(self.progress)}})
            draw(trigger.progress)
            button.hidden=false
            button.onclick=()=>{
              replay?.kill()
              manual=true
              if(!atPhoto){draw(1);return}
              const play={p:0}
              draw(0)
              replay=g.to(play,{p:1,duration:2.65,ease:'none',onUpdate:()=>draw(play.p)})

            }
          }catch{alive=false;reset()}
        },{rootMargin:'460px'})
        near.observe(stage)
        return ()=>{alive=false;canvas.replaceWith(document.createElement('canvas'));near.disconnect();trigger?.kill();replay?.kill();button.onclick=null;reset();button.hidden=true}
      }
      if(story){
        const f=story.querySelector('.commission-photo')
        const tl=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:f,start:'top bottom',end:'bottom 16%',scrub:true}})
        tl.fromTo(f,{rotationY:ar?4:-4,transformPerspective:1150},{rotationY:0,duration:.55},0)
        tl.fromTo(f,{y:22},{y:0,duration:.55},0)
        const lid=story.querySelector('.tin-closed')
        if(lid){
          lid.style.opacity='1'
          const state={opacity:1}
          g.to(state,{opacity:0,ease:'none',scrollTrigger:{trigger:lid.parentElement,start:'top 86%',end:'center 56%',scrub:true},onUpdate:()=>{if(!lid.dataset.manual)lid.style.transform='translateY('+((state.opacity-1)*105)+'%)'}})
        }
      }
      // Two different planes, never pin, mask or hide shopping controls.
      const small=matchMedia('(max-width:760px)').matches
      const sign=ar?-1:1
      for(const [i,frame] of [...document.querySelectorAll('.celebration-details figure>div,.details20 .pair20 figure>div')].entries()){
        const side=(i%2?-1:1)*sign
        const spread=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:frame.parentElement,start:'top 98%',end:'center 48%',scrub:true}})
        spread.fromTo(frame,{y:small?18:i%2?42:24,rotationY:side*(small?4:8),rotationZ:side*1.15,transformPerspective:1000,transformOrigin:side>0?'left center':'right center'},
          {y:0,rotationY:0,rotationZ:0,duration:1},0)
        const image=frame.querySelector('img')
        if(plates&&i>0&&image&&!frame.classList.contains("photo-inspection"))spread.fromTo(image,{scale:1.09},{scale:1,duration:1},0)
      }
      if(hero){
        const doors=[...document.querySelectorAll('#doors .ed-cap')].map(cap=>cap.closest('a'))
        for(const [i,door] of doors.entries()){
         const frame=door?.querySelector('.ed-image')
         if(!frame)continue
         g.fromTo(frame,{rotationY:(i?1:-1)*sign*6,transformPerspective:1050,y:small?16:28},
          {rotationY:0,y:0,ease:'none',scrollTrigger:{trigger:door,start:'top 96%',end:'center 57%',scrub:true}})
        }
      }
    })
   }
   function load(name,done){const s=document.createElement('script');s.src='/assets/'+name+'.js';s.onload=done;document.head.append(s)}
   const ready=()=>{if(!reduced.matches)load('scroll-trigger',bind)}
   if(window.gsap)ready();else if(!reduced.matches)load('gsap',ready)
 }
 const html=document.documentElement
 if(html.classList.contains('entrance-pending')){
  const watch=new MutationObserver(()=>{if(!html.classList.contains('entrance-pending')){watch.disconnect();setTimeout(begin,90)}})
  watch.observe(html,{attributes:true,attributeFilter:['class']})
 }else begin()
})()
;(()=>{
 const controls=document.querySelector('.choose-sample')
 if(!controls)return
 const ar=document.documentElement.lang==='ar'
 const figure=document.querySelector('.sample-box'),photo=figure.querySelector('img'),toggle=figure.querySelector('button'),link=document.querySelector('.sample-action')
 const labels={executive:ar?'الطقم التنفيذي':'Executive set',ramadan:ar?'علبة رمضان':'Ramadan tin',chocolate:ar?'علبة الشوكولاتة':'Chocolate box'}
 let product='executive',open=true
 function render(){
   for(const btn of controls.children)btn.setAttribute('aria-pressed',btn.dataset.sample===product)
   photo.src='/assets/proof-'+product+'-'+Number(open)+'.webp'
   photo.alt=labels[product]+' · '+(open?(ar?'مفتوحة':'Open'):(ar?'مغلقة':'Closed'))
   link.href='inquiry/?gift='+product+'#proofs'
   toggle.textContent=open?(ar?'اقفل العلبة':'Close box'):(ar?'افتح العلبة':'Open box')
   toggle.setAttribute('aria-pressed',String(open))
 }
 controls.hidden=toggle.hidden=false
 controls.onclick=e=>{if(e.target.dataset.sample){product=e.target.dataset.sample;render()}}
 toggle.onclick=()=>{open=!open;render()}
})()

// The hero stays editorial. Account shortcuts sit below it and never cache a buyer's name.
// Keep the photograph and direct design links until a working renderer is ready.
;(()=>{
 const section=document.querySelector('.workbench')
 if(!section)return
 const target=section.querySelector('.ed-image'),ar=document.documentElement.lang==='ar',t=(e,a)=>ar?a:e
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const viewButton=document.createElement('button')
 viewButton.type='button';viewButton.className='enter-model'
 viewButton.textContent=t('Open the desk set in 3D','افتح طقم المكتب في ٣ أبعاد')
 const actions=section.querySelector('.ed-actions')
 if(!actions)return
 actions.prepend(viewButton)
 viewButton.onclick=async()=>{
   viewButton.disabled=true
   viewButton.textContent=t('Preparing 3D…','جارٍ تجهيز المجسّم…')
   try{await start()}catch{fallback()}
   viewButton.remove()
   const first=section.querySelector('.object-menu button,.desk-tools button')
   if(first)first.focus({preventScroll:true})
 }
 function fallback(initial='claret'){
   const template=document.getElementById('paper-desk')
   const row=section.querySelector('.ed-swatches'),actions=section.querySelector('.ed-actions')
   if(!template||!row||!actions||section.classList.contains('desk-story'))return
   const scene=template.content.firstElementChild.cloneNode(true)
   const tools=document.createElement('div'),move=document.createElement('button')
   move.className='study-toggle';move.type='button'
   tools.className='desk-tools'
   section.classList.add('desk-story')
   target.after(scene);target.hidden=true
   row.hidden=true;row.before(tools)
   actions.classList.add('desk-actions')
   actions.append(move)
   const note=section.querySelector('.ed-guide')
   if(note)note.textContent=t('Desk set · Design concept','طقم المكتب · تصوّر تصميمي')
   scene.dispatchEvent(new Event('show-paper-desk',{bubbles:true}))
   const index=['claret','pine','navy','ivory','black'].indexOf(initial)
   if(index>0)tools.querySelectorAll('button')[index]?.click()
   if(window.gsap&&window.ScrollTrigger&&!navigator.connection?.saveData)section.dispatchEvent(new Event('papillon-scroll-ready'))
 }
 async function start(){
   const {create}=await import('/assets/objects.js?study=3')
   const stage=document.createElement('div'),surface=document.createElement('div')
   stage.className='unbox';surface.className='unbox-surface';stage.append(surface)
   const models=[
     ['box','executive',t('Desk set','طقم المكتب')],
     ['ramadan-box','ramadan',t('Ramadan','رمضان')],
     ['tote','bag',t('Tote','حقيبة')],['award','award',t('Award','درع')],['boxed-pens','pen',t('Pen','قلم')],['notebook','book',t('Notebook','دفتر')],['corporate-chocolate-grid','chocs',t('Chocolate','شوكولاتة')]]
   const palette={claret:'#761d37',pine:'#204e44',navy:'#263752',ivory:'#efe1c8',black:'#252329',snow:'#ffffff'}
   const designer=section.querySelector('.ed-actions a[href*="#studio"]'),nav=document.createElement('div'),tools=document.createElement('div')
   nav.className='object-menu';tools.className='object-tools'
   const app=create(surface)
   const state={turn:-.34,lift:0,exploded:0}
   let model=0,colour='claret',moved=false
   const gaze={yaw:0}
   const draw=()=>app.move(state.turn+gaze.yaw,state.lift,state.exploded)
   const look=yaw=>{
     if(!window.gsap||reduce.matches||stage.hidden)return
     gsap.to(gaze,{yaw,duration:.55,ease:'power3.out',overwrite:true,onUpdate:draw})
   }
   surface.addEventListener('pointermove',e=>{
     if(e.pointerType!=='mouse'||e.buttons||surface.hasPointerCapture(e.pointerId))return
     const r=surface.getBoundingClientRect()
     look(.68*((e.clientX-r.left)/r.width-.5))
   },{passive:true})
   surface.addEventListener('pointerleave',()=>look(0))
   surface.addEventListener('pointerdown',()=>look(0))
   function animate(turn,lift,exploded=0){
     if(window.gsap&&!reduce.matches)gsap.to(state,{turn,lift,exploded,duration:.53,ease:'power2.inOut',overwrite:true,onUpdate:draw})
     else {Object.assign(state,{turn,lift,exploded});draw()}
   }
   const button=(text,fn)=>{
     const b=document.createElement('button')
     b.type='button';b.textContent=text;b.onclick=()=>{moved=true;fn()};return b
   }
   function update(){
     const [id,kit,label]=models[model]
     const edge=colour==='snow'?'plain':'gold'
     separate.hidden=id!=='box'
     toggle.hidden=!['box','tote','ramadan-box','corporate-chocolate-grid'].includes(id)
     app.show(id,palette[colour],null,92,{edge,study:true,insideLidPrint:id==='box',parts:{}})
     const url=new URL(designer.href)
     url.search=new URLSearchParams({track:'corporate',kit,finish:colour,edge})
     designer.href=url.href
     ;[...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===model)))
     surface.setAttribute('role','img')
     surface.setAttribute('aria-label',label+' · '+t('3D concept','تصوّر ثلاثي الأبعاد'))
     draw()
   }
   let open=false
   function lid(on){
     setSpread(false);open=on;toggle.textContent=on?t('Close','إغلاق'):t('Open','افتح')
     toggle.setAttribute('aria-expanded',String(on))
     animate(ar?.3:-.3,Number(on))
   }
   const toggle=button(t('Open','فتح'),()=>lid(!open))
   toggle.setAttribute('aria-expanded','false')
   let lifted=false
   function setSpread(value){
    lifted=value
    separate.setAttribute('aria-pressed',String(lifted))
    separate.textContent=lifted?t('Repack','رجّع القطع'):t('Lift pieces','ارفع القطع')
   }
   const separate=button('',()=>{
    setSpread(!lifted);open=true
    toggle.textContent=t('Close','إغلاق');toggle.setAttribute('aria-expanded','true')
    animate(ar?.14:-.14,1,Number(lifted))
   })
   setSpread(false)
   const rotate=button(t('Rotate','تدوير'),()=>animate(state.turn+(ar?-.85:.85),Number(open),Number(lifted)))
   tools.append(rotate,toggle,separate)
   models.forEach((m,i)=>nav.append(button(m[2],()=>{
     if(i===model)return
     window.gsap?.killTweensOf(state)
     model=i;state.turn=ar?.92:-.92;state.lift=0;state.exploded=0;update()
     lid(!toggle.hidden&&!reduce.matches)
   })))
   const samples=[...section.querySelectorAll('.ed-swatches > span')]
   const paintSamples=[]
   samples.forEach((sample,i)=>{
    const key=Object.keys(palette)[i]
    if(!key)return
    const control=button('',()=>{
     colour=key;update()
     for(const swatch of paintSamples)swatch.setAttribute('aria-pressed',String(swatch===control))
     animate(state.turn+.12,Number(open),Number(lifted))
    })
    control.className='colour-study'
    control.title=sample.title
    control.setAttribute('aria-label',sample.getAttribute('aria-label'))
    control.setAttribute('aria-pressed',String(key===colour))
    control.style.setProperty('--sample',palette[key])
    paintSamples.push(control)
    sample.replaceWith(control)
   })
   const tag=document.createElement('span');tag.textContent=t('3D · Design concept','تصوّر ثلاثي الأبعاد')
   stage.append(nav,tools,tag)
   update()
   target.after(stage);target.hidden=true
   let scrolling,previous=-1
   function followScroll(){
     if(!window.ScrollTrigger||!window.gsap||navigator.connection?.saveData||moved||scrolling)return
     scrolling=gsap.matchMedia()
     scrolling.add('(prefers-reduced-motion:no-preference)',()=>{
       const apply=progress=>{
         if(moved||Math.abs(progress-previous)<.002&&progress!==0&&progress!==1)return
         previous=progress
         const f=Math.min(1,Math.max(0,(progress-.12)/.55))
         state.turn=(ar?1:-1)*(.88-.67*progress)
         state.lift=f*f*(3-2*f)
         state.exploded=Math.max(0,(progress-.64)/.36)
         if(lifted!==(state.exploded>.52))setSpread(state.exploded>.52)
         if(open!==(state.lift>.5)){
          open=state.lift>.5;toggle.setAttribute('aria-expanded',String(open))
          toggle.textContent=open?t('Close','إغلاق'):t('Open','فتح')
         }
         draw()
       }
       const scrub=ScrollTrigger.create({trigger:surface,start:'top 97%',end:'center 44%',onUpdate:s=>apply(s.progress)})
       apply(scrub.progress)
       return ()=>{scrub.kill();previous=-1}
     })
   }
   followScroll()
   if(!scrolling)section.addEventListener('papillon-scroll-ready',followScroll,{once:true})
   surface.tabIndex=0
   surface.onkeydown=e=>{
     if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
     e.preventDefault();moved=true
     animate(state.turn+(e.key==='ArrowLeft'?-.52:.52),Number(open),Number(lifted))
   }
   let startX,base
   surface.onpointerdown=e=>{startX=e.clientX;base=state.turn;surface.setPointerCapture(e.pointerId)}
   surface.onpointermove=e=>{if(surface.hasPointerCapture(e.pointerId)&&Math.abs(e.clientX-startX)>4){moved=true;window.gsap?.killTweensOf(state);state.turn=base+(e.clientX-startX)*.012;draw()}}
   surface.querySelector('canvas').addEventListener('webglcontextlost',event=>{event.preventDefault();moved=true;scrolling?.revert();window.gsap?.killTweensOf([gaze,state]);stage.hidden=true;paintSamples.forEach((b,i)=>b.replaceWith(samples[i]));fallback(colour)})
 }
})()

// A pair of folded foil wings, cut from the header mark. Keep all of the
// animation in the photograph's plane, behind the live navigation and copy.
function foldFlight(field,control,reduce,onFinish){
 const hero=field.parentElement,plate=hero.querySelector?.('.home-split__plate')
 if(!plate||!plate.animate||typeof CSS==='undefined'||!CSS.supports('mask-image','url("/assets/mark.png")'))return
 const rtl=document.dir==='rtl',photo=plate.querySelector('img')
 const make=(parent,style)=>{
   const el=document.createElement('div');el.className=style;el.setAttribute('aria-hidden','true');parent.append(el);return el
 }
 const lens=make(plate,'flight-lens'),viewport=make(lens,'foil-sky'),cast=make(viewport,'foil-shadow')
 const track=make(viewport,'foil-turn'),fold=make(track,'foil-fold')
 const left=make(fold,'foil-wing left'),right=make(fold,'foil-wing right')
 // Keep the pause button out of the negatively stacked photographic layer.
 const play=document.createElement('button')
 play.type='button';play.className='flight-switch';play.hidden=true
 play.onclick=()=>control.click()
 hero.append(play)
 const media=matchMedia('(min-width:1025px)')
 let runs=[],live=false,stopped=false,ended=false
 function cancel(){
   runs.forEach(a=>a.cancel());runs=[]
   lens.hidden=true
 }
 function run(){
   cancel()
   lens.hidden=false
   const desktop=media.matches,sign=desktop&&rtl?-1:1
   // Percent translations reference the complete photograph, independently
   // of its responsive crop. The shadow trails the flight as the wings lift.
   const path=[
    [0,45,4,-30,0,.4],[.15,24,-9,-19,1,.75],[.32,6,-13,-6,1,.88],
    [.48,-8,-10,14,1,.8],[.62,-9,-3,24,1,.75],[.75,0,-4,12,1,.82],
    [.86,6,-9,-7,1,.77],[1,8,-12,-14,1,.68]]
   const travel=(depth)=>path.map(([offset,x,y,z,opacity,s])=>({
    offset,opacity:opacity*(depth?.26:1),
    transform:'translate3d('+((x+(depth?3:0))*sign)+'%,'+(y+(depth?5:0))+'%,0) rotate('+z*sign+'deg) scale('+(depth?s*.88:s)+')',
    easing:'cubic-bezier(.29,.13,.46,.98)'
   }))
   const animate=(target,keyframes)=>runs.push(target.animate(keyframes,{duration:7200,fill:'both'}))
   animate(track,travel(false));animate(cast,travel(true))
   const folds=[9,58,11,46,8,51,9,35,6,16,6]
   for(const [side,wing] of [[1,left],[-1,right]]){
    animate(wing,folds.map(a=>({transform:'rotateY('+side*a+'deg)',easing:'ease-in-out'})))
    animate(wing,folds.map(a=>({opacity:1-a*.0038,easing:'ease-in-out'})))
   }
   animate(fold,[{transform:'rotateX(18deg) rotateY(-16deg)'},{transform:'rotateX(42deg) rotateY(26deg)'},{transform:'rotateX(12deg) rotateY(0deg)'}])
   // Individual scale is reserved for ScrollTrigger. The lens pull therefore
   // composes with a scrub without overwriting the RTL photograph's mirror.
   const view=(k,x,y)=>'translate3d('+(sign*x)+'%,'+y+'%,0) scale('+k+') scaleX('+sign+')'
   animate(photo,[{transform:view(1,0,0),easing:'cubic-bezier(.18,.42,.22,1)'},
    {transform:view(1.115,-1.4,2.4),offset:.56,easing:'ease-in-out'},{transform:view(1.032,.55,-.35)}])
   runs[0].onfinish=()=>{if(!ended&&live)onFinish()}
 }
 function update(enabled,pause,complete){
   const again=ended&&!complete
   ended=complete;stopped=pause
   if(!enabled){live=false;play.hidden=true;cancel();return}
   if(!live||again)run()
   live=true
   for(const a of runs){
     if(complete&&a.playState!=='finished')a.finish()
     else if(!complete&&stopped&&a.playState!=='paused')a.pause()
     else if(!stopped&&a.playState==='paused')a.play()
   }
   play.hidden=false;play.dataset.state=complete?'again':stopped?'play':'pause'
   play.setAttribute('aria-label',control.textContent);play.title=control.textContent
 }
 media.addEventListener('change',()=>{if(live){run();update(true,stopped,ended)}})
 // A mouse sets a small viewing angle. Scrolling and touch are never captured.
 const pointer=matchMedia('(hover:hover) and (pointer:fine)')
 const angle=(x,y)=>{
   if(!window.gsap||!pointer.matches||reduce.matches||!live||(stopped&&!ended))return
   gsap.to(viewport,{xPercent:5*x,yPercent:5*y,rotationY:14*x,rotationX:-12*y,transformPerspective:920,duration:.85,ease:'power3.out',overwrite:true})
 }
 hero.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||(stopped&&!ended)||!live)return
   const bounds=hero.getBoundingClientRect()
   angle((e.clientX-bounds.left)/bounds.width-.5,(e.clientY-bounds.top)/bounds.height-.5)
 },{passive:true})
 hero.addEventListener('pointerleave',()=>angle(0,0))
 return update
}

// Celebrations. The photographs are always present. This additional, explicitly
// illustrative study reuses the same geometry and colour keys as the Studio.
;(()=>{
 const ribbon=document.querySelector('.tray20 .celebration-details')
 if(!ribbon||navigator.connection?.saveData||!window.IntersectionObserver)return
 const rtl=document.documentElement.lang==='ar',t=(a,b)=>rtl?b:a,sign=rtl?-1:1
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const note=document.createElement('div')
 note.className='silver-study'
 note.innerHTML='<div class="silver-light"><div class="tray-surface"></div></div><div class="silver-copy"><p class="tray-credit">'+
   t('3D study · Illustrative design','تصوّر ثلاثي الأبعاد')+'</p><h3>'+t('A ribbon for every place.','شريط لكل ضيف.')+'</h3><p class="ribbon-choice" aria-live="polite"></p>'+
   '<div class="tray-dyes"></div><div class="silver-controls"><button type="button"></button><button type="button"></button></div><a class="tray-to-studio">'+t('Design your tray','صمّم صينيّتك')+' <span aria-hidden="true">'+(rtl?'←':'→')+'</span></a></div>'
 const panel=note.querySelector('.tray-surface'),choice=note.querySelector('.ribbon-choice'),buttons=note.querySelector('.tray-dyes')
 const [turn,lift]=note.querySelectorAll('.silver-controls button')
 const link=note.querySelector('.tray-to-studio')
 const palette=[['claret','#761d37','Burgundy','نبيتي'],['sage','#a8b6a1','Sage','أخضر فاتح'],['pine','#204e44','Forest','أخضر غامق'],['navy','#263752','Navy','كحلي'],['ivory','#efe1c8','Ivory','عاجي']]
 let app,observer,scroll,manual=false,high=false,cancelled=false
 let state={spin:-.15,height:0}
 const paint=()=>app?.move(state.spin,state.height)
 const flag=value=>{
   high=value
   lift.textContent=high?t('Settle the pieces','رجّع القطع'):t('Lift the pieces','ارفع القطع')
   lift.setAttribute('aria-pressed',String(high))
 }
 function animate(spin,height){
   manual=true;flag(height>.5)
   window.gsap?.killTweensOf(state)
   if(window.gsap&&!reduce.matches){
     gsap.to(state,{spin,height,onUpdate:paint,duration:.72,ease:'power3.inOut'})
   }else{Object.assign(state,{spin,height});paint()}
 }
 function finish(key){
   const [,hex,en,ar]=palette.find(row=>row[0]===key)
   choice.textContent=t('Ribbon · ','لون الشريط · ')+t(en,ar)
   for(const el of buttons.children)el.setAttribute('aria-pressed',String(el.dataset.dye===key))
   link.href=(rtl?'/ar/':'/')+'inquiry/?kit=table&track=celebrations&finish='+key+'#studio'
   app.show('tray',hex,null,90,{study:true,edge:'plain'})
   paint()
 }
 function discard(){
   cancelled=true
   observer?.disconnect();scroll?.revert()
   window.gsap?.killTweensOf(state)
   app?.destroy();app=null;note.remove()
 }
 function scrub(){
   if(!window.ScrollTrigger||!window.gsap||manual||cancelled||scroll)return
   scroll=gsap.matchMedia()
   scroll.add('(prefers-reduced-motion:no-preference)',()=>{
     const apply=p=>{
       if(manual||cancelled)return
       state.spin=sign*(-1.15+p*1.4)
       state.height=1-p*p*(3-2*p)
       if(high!==(state.height>.5))flag(state.height>.5)
       paint()
     }
     const driver=ScrollTrigger.create({trigger:panel,start:'top 97%',end:'center 46%',onUpdate:x=>apply(x.progress)})
     apply(driver.progress)
     return ()=>{driver.kill();if(!manual&&!cancelled){state.height=0;state.spin=-.15;flag(false);paint()}}
   })
 }
 async function mount(){
   const {create}=await import('/assets/objects.js?study=3')
   if(cancelled)return
   ribbon.after(note)
   app=create(panel)
   panel.setAttribute('role','img')
   panel.setAttribute('aria-label',t('Wrapped chocolates and ribbon on a silver tray','شوكولاتة مغلّفة بشرائط على صينية فضية'))
   panel.querySelector('canvas').addEventListener('webglcontextlost',discard,{once:true})
   for(const [key,hex,en,ar] of palette){
     const dye=document.createElement('button');dye.type='button';dye.dataset.dye=key
     dye.style.setProperty('--ribbon',hex);dye.setAttribute('aria-label',t(en,ar));dye.title=t(en,ar)
     dye.onclick=()=>{if(dye.getAttribute('aria-pressed')!=='true'){finish(key);animate(state.spin+.26*sign,Number(high))}}
     buttons.append(dye)
   }
   finish('sage');flag(false)
   turn.textContent=t('Rotate','تدوير');turn.onclick=()=>animate(state.spin+.79*sign,Number(high))
   lift.onclick=()=>animate(state.spin+.2*sign,Number(!high))
   let startX=0,initial=0,drag=false
   panel.onpointerdown=e=>{startX=e.clientX;initial=state.spin;drag=false;panel.setPointerCapture(e.pointerId)}
   panel.onpointermove=e=>{
     if(!panel.hasPointerCapture(e.pointerId)||Math.abs(e.clientX-startX)<6)return
     drag=manual=true;window.gsap?.killTweensOf(state);state.spin=initial+(e.clientX-startX)*.015;paint()
   }
   panel.onpointerup=()=>{if(!drag)turn.click()}
   scrub()
   if(!scroll)document.addEventListener('papillon:depth',scrub,{once:true})
   window.ScrollTrigger?.refresh()
 }
 const tryTray=document.createElement('button')
 tryTray.className='enter-model silver-enter';tryTray.type='button';tryTray.textContent=t('Explore the tray in 3D','شاهد الصينية في ٣ أبعاد')
 ribbon.after(tryTray)
 tryTray.onclick=async()=>{
   tryTray.disabled=true
   tryTray.textContent=t('Preparing 3D…','جارٍ تجهيز المجسّم…')
   try{
     await mount();tryTray.remove();turn.focus({preventScroll:true})
     note.scrollIntoView({block:'nearest',behavior:'instant'})
   }catch{
     discard();tryTray.textContent=t('3D unavailable on this device','المجسّم غير متاح على الجهاز ده')
   }
 }
})()
