/* A baked camera orbit and 108° hinge. One draw per changed frame.
   The open plate and both journeys are usable without this controller. */
;(()=>{
 const section=document.getElementById('vitrine')
 if(!section)return
 const root=document.documentElement, ar=root.lang==='ar'
 const poster=section.querySelector('.case-print'), canvas=section.querySelector('canvas')
 const control=section.querySelector('.case-control'), label=control.querySelector('span')
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 const save=navigator.connection?.saveData
 const openText=poster.alt,closedText=ar?'علبة مكتب نبيتي مغلقة بختم بابيون':'Closed burgundy desk set with the Papillon mark'
 const openURL=poster.src, closedURL='/assets/vitrine-closed.webp'
 const size=matchMedia('(max-width:760px)').matches?448:704
 const plates=[],last=56
 let context, ready=false, current=1, target=1, painted=-1
 let manual=false, visible=true, scheduled=0, scrolling=false
 let lift, deadline, from=1, started=0, duration=0
 const pending=()=>root.classList.contains('entrance-pending')
 const clamp=x=>Math.max(0,Math.min(x,1))
 const still=()=>calm.matches||save||!ready
 const y=()=>Math.max(0,window.scrollY)
 let range=Math.min(350,innerHeight*.235), lastScroll=y()
 const setLabel=open=>{
   label.textContent=ar?(open?'أغلق العلبة':'افتح العلبة'):(open?'Close box':'Open box')
   poster.alt=open?openText:closedText
   control.dataset.state=open?'open':'closed'
 }
 function paint(value){
   current=value
   const frame=Math.round(last*clamp(value))
   if(frame===painted)return
   painted=frame
   if(frame===last||still()){
     if(frame===last){if(poster.src!==openURL)poster.src=openURL}
     else poster.src=closedURL
     canvas.hidden=true
     poster.style.opacity=''
     canvas.parentElement.classList.remove('wrapped')
   }else{
     const tile=plates[Math.floor(frame/8)]
     context.drawImage(tile,(frame%4)*size,(Math.floor(frame/4)%2)*size,size,size,0,0,size,size)
     canvas.hidden=false
     canvas.parentElement.classList.remove('wrapped')
     poster.style.opacity='0'
   }
   if(!duration&&(control.dataset.state==='open')!==(frame>=last/2))setLabel(frame>=last/2)
 }
 function stop(){
   clearTimeout(lift)
   if(scheduled)cancelAnimationFrame(scheduled)
   scheduled=0;duration=0
 }
 function tick(now){
   scheduled=0
   if(!visible||document.hidden)return
   if(duration){
     const t=clamp((now-started)/duration)
     const eased=t*t*(3-2*t)
     if(t===1)duration=0
     paint(from+(target-from)*eased)
   }else{
     const diff=target-current
     paint(Math.abs(diff)<.004?target:current+diff*.29)
   }
   if(duration||Math.abs(current-target)>.001)queue()
   else setLabel(target>=.5)
 }
 function queue(){
   if(!scheduled&&visible&&!document.hidden)scheduled=requestAnimationFrame(tick)
 }
 function go(to,ms){
   stop()
   from=current;target=to
   setLabel(to===1)
   if(still())return paint(to)
   duration=Math.max(220,ms*Math.abs(to-from))
   started=performance.now()
   queue()
 }
 function scroll(){
   const next=y(),dy=next-lastScroll
   if(!dy)return
   lastScroll=next
   if(still()||manual||pending()||next>range+innerHeight)return
   // Take over from the auto-open where it is, without jumping to a different pose.
   if(!scrolling&&dy<0&&next>range)return
   stop()
   scrolling=true
   target=dy>0?Math.max(current,clamp(next/range)):clamp(next/range)
   queue()
 }
 control.addEventListener('click',()=>{
   manual=true
   go(control.dataset.state==='open'?0:1,1220)
 })
 function fallback(){
   clearTimeout(deadline);stop();ready=false;plates.length=0
   target=current=1;painted=-1;paint(1);control.hidden=false
 }
 poster.addEventListener('error',()=>{
   if(poster.src===openURL){
     stop();canvas.hidden=true;canvas.parentElement.classList.remove('wrapped');poster.style.opacity=''
     poster.src='/assets/desk-720.webp';control.hidden=true;manual=true
   }else fallback()
 })
 if(save||calm.matches||!canvas.getContext||typeof Image.prototype.decode!=='function')return fallback()
 context=canvas.getContext('2d',{alpha:false})
 if(!context)return fallback()
 canvas.width=canvas.height=size
 if(window.IntersectionObserver){
   const eye=new IntersectionObserver(([entry])=>{
     visible=entry.isIntersecting
     if(visible&&ready)queue()
   })
   eye.observe(section)
 }
 addEventListener('scroll',scroll,{passive:true})
 addEventListener('resize',()=>{range=Math.min(350,innerHeight*.235)},{passive:true})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready)queue()})
 calm.addEventListener('change',()=>{if(calm.matches)fallback()})
 const launch=()=>{
   if(!ready||manual||calm.matches)return
   if(!visible||y()>0||root.dataset.entrance==='dismissed'){paint(1);target=1;return}
   if(current===0)lift=setTimeout(()=>go(1,1620),370)
 }
 const bornBehindDoors=pending()&&y()===0
 if(bornBehindDoors){
   // The scene is independent from the intro clock. A slower decode never
   // blocks the doors, and the finished photo remains available on failure.
   target=current=0;setLabel(false);poster.style.opacity='0';canvas.parentElement.classList.add('wrapped')
   deadline=setTimeout(()=>{if(!ready){manual=true;fallback()}},6500)
 }
 const reveal=new MutationObserver(()=>{
   if(!pending()){
     reveal.disconnect()
     launch()
   }
 })
 if(bornBehindDoors)reveal.observe(root,{attributes:true,attributeFilter:['class']})
 ;(async()=>{
   // Decode in pairs. No animated sheets for reduced motion or data saving.
   for(let i=0;i<7;i+=2){
     if(calm.matches||manual)return
     const group=[]
     for(let j=i;j<Math.min(7,i+2);j++){
       const sheet=new Image()
       sheet.decoding='async'
       const base='/assets/vitrine-'+size+'-'+j
       sheet.src=base+(size===448?'.avif':'.webp')
       plates[j]=sheet
       group.push(sheet.decode().catch(error=>{
         if(size!==448)throw error
         sheet.src=base+'.webp'
         return sheet.decode()
       }).then(()=>{
         if(sheet.naturalWidth!==size*4||sheet.naturalHeight!==size*2)throw Error('plate')
       }))
     }
     await Promise.all(group)
   }
   if(calm.matches||manual)return
   clearTimeout(deadline)
   ready=true;control.hidden=false;painted=-1
   paint(current)
   setLabel(current===1)
   if(!pending())launch()
 })().catch(fallback)
})()
