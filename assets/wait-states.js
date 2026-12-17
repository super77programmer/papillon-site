(()=>{
 const waits=new WeakMap()
 window.papillonWait=(anchor,label)=>{
  let skeleton=null
  const revision=Symbol()
  waits.set(anchor,revision)
  const id=setTimeout(()=>{
   if(waits.get(anchor)!==revision||!anchor.isConnected||!anchor.getClientRects().length)return
   skeleton=document.createElement('div')
   skeleton.className='papillon-skeleton'
   skeleton.setAttribute('role','group');skeleton.setAttribute('aria-label',label)
   for(let i=0;i<2;i++)skeleton.append(document.createElement('span'))
   anchor.after(skeleton)
  },240)
  return ()=>{clearTimeout(id);skeleton?.remove();if(waits.get(anchor)===revision)waits.delete(anchor)}
 }
})()
