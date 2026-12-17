(()=>{
 const key='papillon.device-code',tabKey='papillon-guest-tracker'
 const valid=code=>typeof code==='string'&&/^[a-f0-9]{64}$/.test(code)
 const reference=id=>typeof id==='string'&&/^[A-F0-9]{8}$/.test(id)
 const team=new URLSearchParams(location.search).getAll('team').includes('1')
 function read(){
  try{
   const raw=localStorage.getItem(key)
   if(raw===null)return {kind:'empty'}
   let saved
   try{saved=JSON.parse(raw)}catch{return {kind:'invalid'}}
   if(!valid(saved?.code)||!reference(saved?.reference)||!Number.isFinite(saved?.savedAt))return {kind:'invalid'}
   return {kind:'saved',code:saved.code,reference:saved.reference,savedAt:saved.savedAt}
  }catch{return {kind:'unavailable'}}
 }
 function same(saved){const current=read();return current.kind==='saved'&&current.code===saved.code&&current.savedAt===saved.savedAt&&current.reference===saved.reference}
 function forget(expected){
  if(expected&&!same(expected))return false
  try{localStorage.removeItem(key);return localStorage.getItem(key)===null}catch{return false}
 }
 function save(code,ref){
  if(!valid(code)||!reference(ref))return false
  try{localStorage.setItem(key,JSON.stringify({code,reference:ref,savedAt:Date.now()}));return true}catch{return false}
 }
 function forgetTab(){try{sessionStorage.removeItem(tabKey)}catch{}}
 async function lookup(code,signal){
  if(team||!valid(code))return {kind:'rejected'}
  const r=await fetch('/api/guest-inquiries',{method:'POST',headers:{'X-Papillon':'1','X-Guest-Receipt':code},cache:'no-store',redirect:'error',credentials:'same-origin',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(12000)]):AbortSignal.timeout(12000)})
  if(r.status===429)return {kind:'limited'}
  if(r.status===410)return {kind:'closed',reason:(await r.json()).tracking==='revoked'?'revoked':'expired'}
  if([400,401,403,404].includes(r.status))return {kind:'rejected'}
  if(!r.ok)throw Error('Lookup unavailable')
  const {orders}=await r.json()
  if(!Array.isArray(orders))throw Error('Lookup unavailable')
  return orders.length?{kind:'found',orders}:{kind:'rejected'}
 }
 if(!team)window.papillonDevice=Object.freeze({key,read,same,forget,save,forgetTab,lookup})
})()
