(()=>{
 const d=document.querySelector('#portfolio-view'),buttons=d.querySelectorAll('button'),ar=document.documentElement.lang==='ar'
 const all=[...document.querySelectorAll('.journal20 .journal-photo')]
 let i=0,trigger,list=all
 const number=n=>n.toLocaleString(ar?"ar-EG-u-nu-latn":"en")
 const caption=d.querySelector('p'),counter=document.createElement('span');
 counter.className='archive-view-count';
 counter.setAttribute('aria-label',ar?'رقم الصورة':'Image number');
 caption.after(counter);
 function show(n){
  if(!list.length)return;
  i=(n+list.length)%list.length;
  const entry=list[i],img=entry.querySelector('img');
  d.querySelector('img').src=img.dataset.full;d.querySelector('img').alt=img.alt;
  caption.textContent=img.alt
  if(!navigator.connection?.saveData&&matchMedia('(prefers-reduced-motion:no-preference)').matches){
   d.querySelector('img').animate?.([{opacity:.72,transform:'scale(.987)'},{opacity:1,transform:'none'}],{duration:165,easing:'ease-out'})
  }
  counter.textContent=number(i+1)+' / '+number(list.length)
 }
 list.forEach(b=>{
  b.onclick=()=>{trigger=b;show(all.indexOf(b));d.showModal();buttons[1].focus()}
 })
 buttons[0].onclick=()=>show(i-1);buttons[1].onclick=()=>d.close();buttons[2].onclick=()=>show(i+1)
 d.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')show(i+((e.key==='ArrowRight')!==ar?1:-1))}
 d.onclose=()=>trigger?.focus()
})()
