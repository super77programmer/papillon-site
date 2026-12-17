(()=>{
 const host=document.getElementById('guest-tracking');if(!host)return
 if(new URLSearchParams(location.search).getAll('team').includes('1')){host.hidden=true;return}
 const ar=document.documentElement.lang==='ar',t=(en,a)=>ar?a:en,$=s=>host.querySelector(s)
 const form=$('form'),input=$('input'),feedback=$('[role=status]'),results=$('.guest-orders'),saved=$('[data-saved-receipt]')
 const loading=document.createElement('div');loading.className='guest-skeleton';loading.hidden=true;loading.setAttribute('aria-hidden','true');
 for(let n=0;n<3;n++){
  const row=document.createElement('div');row.className='guest-skeleton-row';
  const a=document.createElement('span'),b=document.createElement('span');row.append(a,b);loading.append(row)
 }
 results.before(loading)
 function looking(active){
  loading.hidden=!active;results.setAttribute('aria-busy',String(active));
 }

 const date=s=>new Intl.DateTimeFormat(ar?'ar-EG':'en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(s))
 const names=new Map(papillon.items.map(i=>[i.id,i]))
 const states={new:t('Received','وصل الطلب'),review:t('In review','قيد المراجعة'),question:t('Details needed','محتاجين تفاصيل'),response:t('Reply received','الرد وصل'),quoted:t('Quote ready','عرض السعر جاهز'),accepted:t('Quote accepted','تم قبول العرض'),proof:t('Artwork ready','التصميم جاهز'),approved:t('Artwork approved','التصميم معتمد'),production:t('In production','تحت التنفيذ'),complete:t('Complete','مكتمل')}
 const add=(p,tag,caption='',cls='')=>{const n=document.createElement(tag);n.textContent=caption;n.className=cls;p.append(n);return n}
 let local=null
 try{local=sessionStorage.getItem('papillon-guest-tracker')}catch{}
 saved.hidden=!/^[a-f0-9]{64}$/.test(local||'')
 function quoteCards(parent,o,code,signal,changed,reload){
  if(!o.proposals?.length||!code)return
  const wrap=add(parent,'div','','proposal-list')
  const drawProposals=()=>{
   wrap.replaceChildren()
   for(const p of [...o.proposals].reverse()){
    const box=add(wrap,'section','','proposal-card')
    add(box,'h3',t('Quote proposal','عرض السعر'))
    const ref=add(box,'bdi',p.reference);ref.dir='ltr'
    add(box,'p',({available:t('Open for acceptance','متاح للقبول'),superseded:t('A newer quote replaced this one.','في عرض أحدث بدل العرض ده.'),expired:t('This quote has expired.','صلاحية العرض ده انتهت.'),accepted:t('Accepted','تم القبول')})[p.state]||'')
    add(box,'p',t('Valid through ','صالح لغاية ')+date(p.validThrough+'T12:00:00Z')+t(' (Cairo time)',' بتوقيت القاهرة'))
    for(const g of p.groups){
     add(box,'h4',(g.name||t('Individual pieces','قطع منفردة'))+' · '+g.quantity+(g.name?t(' sets',' طقم'):t(' packs',' عبوة')))
     const lines=add(box,'ul')
     for(const line of g.lines)add(lines,'li',(names.get(line.id)?.name||t('Custom request','طلب خاص'))+' × '+line.units+t(' per set or pack',' لكل طقم أو عبوة'))
    }
    const total=add(box,'p',t('Quoted total: ','إجمالي عرض السعر: '));add(total,'bdi',p.amount+' EGP').dir='ltr'
    if(p.terms)add(box,'p',p.terms,'proposal-terms')
    const status=add(box,'p');status.setAttribute('role','status')
    if(p.acceptance){add(box,'p',t('Acceptance recorded on ','تم تسجيل القبول يوم ')+date(p.acceptance.at));continue}
    if(p.renewedAt){add(box,'p',t('You asked for a new quote on ','طلبت عرض سعر جديد يوم ')+date(p.renewedAt));continue}
    const accept=p.state==='available'
    if(accept)add(box,'p',t('Accepting records your decision. It does not take a payment.','القبول بيسجّل قرارك من غير أي دفع.'))
    const action=add(box,'button',accept?t('Accept this quote','اقبل عرض السعر ده'):t('Ask for a new quote','اطلب عرض سعر جديد'))
    action.type='button'
    action.onclick=async()=>{
     if(accept&&!confirm(t('Accept quote ','تقبل عرض السعر ')+p.reference+'?'))return
     action.disabled=true
     status.textContent=t('Saving your decision…','بنسجّل قرارك…')
     const stopWait=window.papillonWait?.(status,t('Saving your decision','بنسجّل قرارك'))||(()=>{})
     try{
      const res=await fetch('/api/guest-proposal',{method:'POST',headers:{'X-Papillon':'1','X-Guest-Receipt':code,'X-Papillon-Request':o.reference,'Content-Type':'application/json'},body:JSON.stringify({action:accept?'accept':'renew',quote:p.reference}),cache:'no-store',redirect:'error',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(12000)]):AbortSignal.timeout(12000)})
      if(signal?.aborted)return
      if(res.status===410){reload?.();return}
      if(res.status===401||res.status===403){reload?.();return}
      if(res.status===429){status.textContent=t('Too many attempts. Try again in ten minutes.','محاولات كتير. جرّب بعد عشر دقايق.');return}
      if(res.status===409){
       status.textContent=t('This quote changed or expired. Check the latest quote before trying again.','العرض اتغيّر أو انتهى. شوف آخر عرض قبل ما تحاول تاني.')
       const again=add(status,'button',t('Check latest quote','شوف آخر عرض'));again.type='button';again.onclick=reload
       return
      }
      if(!res.ok)throw Error()
      Object.assign(p,(await res.json()).proposal)
      if(p.acceptance){o.acceptedAt=p.acceptance.at;if(o.status==='quoted')o.status='accepted';changed()}
      drawProposals()
      wrap.setAttribute('tabindex','-1');wrap.focus({preventScroll:true})
     }catch{if(!signal?.aborted)status.textContent=t('We could not confirm your action. Try again; it will not be recorded twice.','مقدرناش نأكد الإجراء. جرّب تاني، ومش هيتسجل مرتين.')}
     finally{stopWait();action.disabled=false}
    }
   }
  }
  drawProposals()
 }
 function draw(orders,code,signal,reload){
   for(const o of orders){
    const panel=add(results,'details','','desk-panel')
    const summary=add(panel,'summary')
    if(o.proposals?.length)panel.open=true
    let lines
    const progress=()=>{
     summary.textContent=o.reference+' · '+(states[o.status]||'')+' · '+date(o.created)
     if(!lines)return
     lines.replaceChildren()
     for(const [caption,at] of [[t('Received','وصل الطلب'),o.created],[t('Quote shared','عرض السعر جاهز'),o.quoteAt],[t('Quote accepted','تم قبول العرض'),o.acceptedAt],[t('Artwork shared','التصميم جاهز'),o.proofAt],[t('Artwork approved','التصميم معتمد'),o.approvedAt],[t('Production started','التصنيع بدأ'),o.productionAt],[t('Completed','مكتمل'),o.completeAt]]){
      if(!at)continue
      const line=add(lines,'li');add(line,'span',caption);const time=add(line,'time',date(at));time.dateTime=new Date(at).toISOString()
     }
    }
    quoteCards(panel,o,code,signal,progress,reload)
    add(panel,'h3',t('Recorded progress','تقدّم الطلب'))
    lines=add(panel,'ol','','sample-steps')
    progress()
    if(o.status==='complete'&&Array.isArray(o.reorder)&&o.reorder.length){
     const area=add(panel,'section','','proposal-card')
     add(area,'h3',t('Start a fresh request','ابدأ طلب جديد'))
     add(area,'p',t('Start with the same pieces and quantities. Previous prices, artwork and dates do not carry over. Papillon will prepare a new quote.','ابدأ بنفس القطع والكميات. الأسعار القديمة والتصميمات والمواعيد مش هتتنقل. بابيون هتجهّز عرض سعر جديد.'))
     const status=add(area,'p');status.setAttribute('role','status')
     const again=add(area,'button',t('Repeat from this order','ابدأ طلب من نفس الطلب ده'));again.type='button';
     again.onclick=()=>{
      try{
       const draft=crypto.randomUUID()
       sessionStorage.setItem('papillon-repeat-seed:'+draft,JSON.stringify({groups:o.reorder,track:o.track}))
       location.assign((ar?'/ar':'')+'/inquiry/?repeat='+draft)
      }catch{status.textContent=t('This browser could not start a repeat draft. Start a new request from the catalogue instead.','المتصفح مقدرش يبدأ مسودة من الطلب ده. ابدأ طلب جديد من الكتالوج.')}
     }
    }
    if(o.eta)add(panel,'p',t('Estimated delivery · ','موعد التسليم المتوقع · ')+date(o.eta+'T12:00:00Z'))
   }
   if(window.papillonDevice)return; // The staged device flow does not personalise recommendations.
   const past=new Set(orders.filter(o=>o.status==='complete').flatMap(o=>o.items))
   const relevant=[...past].map(id=>names.get(id)).filter(Boolean)
   const suggestions=[...names.values()].filter(i=>!past.has(i.id)&&relevant.some(p=>p.track===i.track&&p.product===i.product)).slice(0,3)
   if(suggestions.length){
    add(results,'h3',t('Related pieces from your completed requests','قطع قريبة من طلباتك المكتملة'))
    const list=add(results,'ul')
    for(const i of suggestions)add(add(list,'li'),'a',i.name).href='../catalogue/#item-'+i.id
   }
 }
 if(feedback.id)input.setAttribute('aria-describedby',feedback.id);
 input.addEventListener('input',()=>input.removeAttribute('aria-invalid'));
 if(window.papillonDevice){
  const device=window.papillonDevice,choice=$('#device-choice'),region=$('#device-result-heading'),heading=$('#device-title')
  const remember=$('[data-remember-device]'),different=$('[data-switch-device]'),forget=$('[data-forget-device]')
  const recovery=add(host,'div','','tracking-recovery')
  feedback.after(recovery)
  const recover=(text,run)=>{
   const button=add(recovery,'button',text);button.type='button';button.onclick=run
  }
  const requestCode=()=>{
   const link=add(recovery,'a',t('Ask for a new tracking code','اطلب رمز متابعة جديد'))
   link.href=(ar?'/ar':'')+'/inquiry/?custom=1'
   add(recovery,'p',t('Share your receipt number, not your private code.','اكتب رقم الإيصال، مش رمز المتابعة الخاص.'))
  }
  const stale=t('That saved code is no longer valid. Enter your private code again.','الرمز المحفوظ ده مش صالح خلاص. اكتب رمز المتابعة تاني.')
  const limited=t('Too many attempts. Try again in ten minutes.','محاولات كتير. جرّب بعد عشر دقايق.')
  const unavailable=t('We couldn’t load the requests. Try again here.','مقدرناش نعرض الطلبات. جرّب تاني من هنا.')
  let current=null,verified=null
  function reset(){
   current?.abort();input.disabled=false;input.removeAttribute('aria-invalid');looking(false);current=null;verified=null
   feedback.textContent='';recovery.replaceChildren();results.replaceChildren();choice.hidden=true;region.hidden=true;heading.hidden=true;form.hidden=false
   for(const b of form.querySelectorAll('button'))b.disabled=false
  }
  function refresh({resumeTab=false}={}){
   reset()
   const state=device.read()
   if(state.kind==='invalid'){device.forget();device.forgetTab();local=null;saved.hidden=true;feedback.textContent=stale;return}
   if(state.kind==='saved'){runDevice(state.code,state);return}
   if(resumeTab&&!saved.hidden)runDevice(local)
  }
  function clearDevice(){
   reset();device.forgetTab();local=null;saved.hidden=true;input.value=''
   if(!device.forget())feedback.textContent=t('This browser did not clear the saved code. Clear the site data to forget this device.','المتصفح ممسحش الرمز المحفوظ. امسح بيانات الموقع عشان تنسى الجهاز ده.')
   input.focus()
  }
  async function runDevice(code,stored=null){
   reset()
   if(!/^[a-f0-9]{64}$/.test(code||'')){input.setAttribute('aria-invalid','true');feedback.textContent=t('Paste the full private code you saved after sending your request.','الصق رمز المتابعة الخاص كامل زي ما حفظته بعد إرسال الطلب.');input.focus();return}
   // A stored lookup is cancellable from the empty screen; the form's unrelated links stay live.
   if(stored){region.hidden=false;form.hidden=true}
   const req=new AbortController();current=req
   feedback.textContent=t('Looking up your requests…','بندور على طلباتك…')
   looking(true)
   input.disabled=true;
   const buttons=[...form.querySelectorAll('button')]
   buttons.forEach(b=>b.disabled=true)
   try{
    const outcome=await device.lookup(code,req.signal)
    if(req!==current||(stored&&!device.same(stored)))return
    if(outcome.kind==='limited'){feedback.textContent=limited;return}
    if(outcome.kind==='closed'){
     if(stored)device.forget(stored)
     device.forgetTab();local=null;saved.hidden=true;input.value='';region.hidden=true;form.hidden=false
     feedback.textContent=outcome.reason==='revoked'?t('This tracking code was revoked.','رمز المتابعة ده اتلغى.'):t('This tracking code expired.','صلاحية رمز المتابعة ده انتهت.')
     requestCode();return
    }
    if(outcome.kind==='rejected'){
     if(stored){device.forget(stored);device.forgetTab();local=null;saved.hidden=true;region.hidden=true;form.hidden=false;feedback.textContent=stale}
     else feedback.textContent=t('No guest requests found for this code.','مفيش طلبات ضيف بالرمز ده.')
     input.value='';input.setAttribute('aria-invalid','true');requestCode();return
    }
    draw(outcome.orders,code,req.signal,()=>runDevice(code,stored))
    input.value=''
    if(stored){heading.hidden=false;feedback.textContent=''}
    else{
     feedback.textContent=t('Guest requests found.','لقينا طلبات الضيف.')
     verified={code,reference:outcome.orders[0].reference}
     choice.hidden=false
    }
   }catch{
    if(req===current){
     feedback.textContent=unavailable
     // Keep the saved code on network and server failures. A page refresh can retry.
     if(!stored)form.hidden=false
     recover(t('Retry lookup','جرّب البحث تاني'),()=>runDevice(code,stored))
    }
   }finally{if(req===current){input.disabled=false;looking(false);buttons.forEach(b=>b.disabled=false)}}
  }
  form.onsubmit=e=>{e.preventDefault();runDevice(input.value.trim().toLowerCase())}
  saved.onclick=()=>runDevice(local)
  different.onclick=clearDevice
  forget.onclick=clearDevice
  remember.onclick=()=>{
   if(!verified)return
   if(!device.save(verified.code,verified.reference)){feedback.textContent=t('This browser could not remember the code. Your requests are still visible here.','المتصفح مقدرش يحفظ الرمز. لسه تقدر تشوف طلباتك هنا.');return}
   verified=null;choice.hidden=true;region.hidden=false;heading.hidden=false;form.hidden=true;feedback.textContent=''
   heading.focus()
  }
  addEventListener('storage',e=>{if(e.key===device.key||e.key===null)refresh()})
  addEventListener('pagehide',()=>{reset();input.value=''})
  addEventListener('pageshow',e=>{if(e.persisted)refresh()})
  refresh({resumeTab:location.hash==='#guest-tracking'})
  return
 }
 async function run(code){
  if(!loading.hidden)return
  input.removeAttribute('aria-invalid')
  results.replaceChildren();feedback.textContent=''
  if(!/^[a-f0-9]{64}$/.test(code)){input.setAttribute('aria-invalid','true');feedback.textContent=t('Paste the full private code you saved after sending your request.','الصق رمز المتابعة الخاص كامل زي ما حفظته بعد إرسال الطلب.');input.focus();return}
  looking(true)
  feedback.textContent=t('Looking up your request…','جارٍ البحث عن طلبك…')
  const actions=[...form.querySelectorAll('button')];actions.forEach(b=>b.disabled=true)
  try{
   const r=await fetch('/api/guest-inquiries',{method:'POST',headers:{'X-Papillon':'1','X-Guest-Receipt':code},cache:'no-store'})
   if(r.status===429){feedback.textContent=t('Too many attempts. Try again in ten minutes.','محاولات كتير. جرّب بعد عشر دقايق.');return}
   if(!r.ok)throw Error()
   const {orders}=await r.json()
   feedback.textContent=orders.length?t('Guest requests found.','لقينا طلبات الضيف.'):t('No guest requests found for this code.','مفيش طلبات ضيف بالرمز ده.')
   if(!orders.length){
    feedback.textContent=t('No request matches this code. Check the code on your receipt and try again.','لم نجد طلبًا بهذا الرمز. راجع الرمز في إيصالك وحاول مرة أخرى.')
    input.setAttribute('aria-invalid','true');input.focus();return
   }
   input.value=''
   draw(orders)
  }catch{feedback.textContent=t('We couldn’t load the requests. Try again here.','مقدرناش نعرض الطلبات. جرّب تاني من هنا.')}
  finally{looking(false);actions.forEach(b=>b.disabled=false)}
 }
 form.onsubmit=e=>{e.preventDefault();run(input.value.trim().toLowerCase())}
 saved.onclick=()=>run(local)
 if(location.hash==='#guest-tracking'&&!saved.hidden)run(local)
})()
