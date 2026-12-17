;(()=>{
 const ar=document.documentElement.lang==='ar'
 // Catalogue and studio handle their own state. Reading pages share topic anchors.
 const keepTopic=()=>{
  const topic=document.getElementById(location.hash.slice(1))
  if(!document.querySelector('.answers'))return
  for(const a of document.querySelectorAll('a[data-locale]')){
   a.hash=topic?.classList.contains('faq-group')?location.hash:''
  }
 }
 keepTopic()
 addEventListener('hashchange',keepTopic)
 const search=document.getElementById('ask')
 if(search){
  const fold=value=>value.toLowerCase().normalize('NFKD').replace(/[\p{M}ـ]/gu,'').replace(/[ى]/g,'ي').trim()
  const topics=[...document.querySelectorAll('.faq-group')].map(el=>({
   el,link:document.querySelector('.answers nav a[href="#'+el.id+'"]'),
   questions:[...el.querySelectorAll('details')].map(item=>({item,text:fold(item.textContent)}))
  }))
  search.oninput=()=>{
   let count=0
   const words=fold(search.value).split(/\s+/)
   for(const {el,link,questions} of topics){
    for(const {item,text} of questions){
     item.hidden=!words.every(w=>text.includes(w))
     if(!item.hidden)count++
    }
    el.hidden=link.hidden=questions.every(q=>q.item.hidden)
   }
   document.getElementById('answer-count').textContent=!search.value?'':!count?
    (ar?'لم نجد نتيجة. جرّب كلمة أخرى أو تواصل معنا.':'No results. Try another word or contact us.'):
    (ar?'عدد النتائج '+count:count+(count===1?' result':' results'))
  }
 }
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 if(navigator.connection?.saveData||calm.matches)return
 // Keep a single copy of GSAP and ScrollTrigger for the exhibition and the desk.
 document.addEventListener('papillon:depth',()=>{
  const g=window.gsap
  if(!g||!window.ScrollTrigger)return
  g.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
   const mobile=matchMedia('(max-width:760px)').matches
   const hero=document.getElementById('vitrine')
   const dir=ar?-1:1
   if(hero){
    const tl=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:.38}})
    tl.to('.edge-silk',{yPercent:-26,xPercent:-dir*3,rotation:dir*-2},0)
      .to('.silk-back',{yPercent:10,scale:1.05},0)
    if(!mobile)tl.to('.case-frame',{rotationZ:dir*3,yPercent:5,scale:.96,transformPerspective:1300},0)
    for(const [i,photo] of [...document.querySelectorAll('.folio-photo')].entries()){
     const side=i===1?-dir:dir
     g.fromTo(photo,{rotationY:side*(mobile?9:19),transformOrigin:side===1?'0% 50%':'100% 50%',transformPerspective:1200,yPercent:i===1?7:3},
      {rotationY:0,yPercent:0,ease:'none',scrollTrigger:{trigger:photo.parentElement,start:'top 99%',end:'center 72%',scrub:.35}})
    }
   }
   for(const plate of document.querySelectorAll('.shared-collection-hero figure,.seal-invite img,.how21 img')){
    g.fromTo(plate,{transformPerspective:1500,rotationY:0},{rotationY:dir*(mobile?3:8),yPercent:-4,ease:'none',
     scrollTrigger:{trigger:plate.parentElement,start:'center center',end:'bottom top',scrub:.4}})
   }
  })
 },{once:true})
})()
