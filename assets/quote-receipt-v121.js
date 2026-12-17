;(()=>{
 window.createQuoteReceipt=({reference,privateCode,lang='en'})=>{
  const ar=lang==='ar',t=(en,arabic)=>ar?arabic:en
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
  const panel=el('section','quote-receipt')
  panel.setAttribute('aria-labelledby','quote-receipt-title')
  const title=el('h1','',t('Request sent','تم استلام طلبك'))
  title.id='quote-receipt-title';title.tabIndex=-1
  const refLabel=el('p','quote-receipt__label',t('Quote request reference','رقم طلب عرض السعر'))
  const ref=el('p','quote-receipt__reference',reference);ref.dir='ltr'
  const referenceBand=el('div','quote-receipt__reference-band');referenceBand.append(refLabel,ref);panel.append(title,referenceBand)
  const next=el('div','quote-receipt__next')
  next.append(
   el('h2','',t('What happens next','ماذا يحدث بعد ذلك؟')),
   el('p','',t('Papillon reviews your quote request, then shares a quote or asks for any details it needs.','ستراجع بابيون طلبك، ثم سترسل عرض السعر أو تطلب أي تفاصيل إضافية.')),
   el('p','',t('Check My quote requests for replies. Keep your reference handy if you ask for help.','تابع الردود في صفحة طلبات عروض الأسعار. احتفظ برقم الطلب إذا احتجت إلى المساعدة.'))
  )
  panel.append(next)
  if(privateCode){
   const box=el('div','quote-receipt__private')
   const label=el('p','quote-receipt__label',t('Private tracking code','رمز المتابعة الخاص بك'));label.id='receipt-code-label'
   const note=el('p','',t('Save this private code before you close this page so you can follow your request.','احتفظ برمز المتابعة لتتمكن من متابعة طلب عرض السعر'))
   const key=el('code','quote-receipt__code');key.dir='ltr';key.setAttribute('aria-labelledby',label.id)
   for(const group of privateCode.match(/.{1,8}/g)||[])key.append(el('span','',group))
   const copy=el('button','ui button-secondary quote-receipt__copy',t('Copy private code','نسخ رمز المتابعة'));copy.type='button'
   const status=el('p','quote-receipt__copy-status');status.setAttribute('role','status')
   copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(privateCode);status.textContent=t('Private code copied.','تم نسخ رمز المتابعة.')}
    catch{
     const range=document.createRange();range.selectNodeContents(key);const selection=window.getSelection()
     selection?.removeAllRanges();selection?.addRange(range)
     status.textContent=t('Copy the selected code manually.','انسخ رمز المتابعة المحدد يدويًا.')
    }
   }
   box.append(label,note,key,copy,status);panel.append(box)
  }
  const track=el('a','ui button-primary quote-receipt__track',t('Track my quote request','تابع طلب عرض السعر'))
  track.href=(ar?'/ar':'')+'/orders/'+(privateCode?'#guest-tracking':'')
  panel.append(track)
  // Open a mail draft only at the buyer's request. The reference is public
  // to the buyer. Their private tracking key must never enter a URI.
  const office=document.querySelector('footer a[href^="mailto:"]')?.getAttribute('href')
  if(office&&/^[A-F0-9]{8}$/.test(reference)){
   const enquire=el('a','quote-receipt__enquire',t('Email the atelier about this request','راسل الأتيليه بخصوص طلبك'))
   enquire.href=office+'?subject='+encodeURIComponent(t('Papillon quote request ','طلب عرض سعر بابيون ')+reference)+
    '&body='+encodeURIComponent(t('Please follow up on my quote request ','أرجو متابعة طلب عرض السعر رقم ')+reference+'.')
   panel.append(enquire)
  }
  return {panel,title}
 }
})()
