(()=>{
 const root=document.querySelector('#sample-account');if(!root)return
 const ar=document.documentElement.lang==='ar',t=(en,arabic)=>ar?arabic:en
 const catalogue=new Map([...papillon.items,...papillon.sets].map(item=>[item.id,item]))
 const tracks={
  office:{name:t('Nour Studio · Corporate','استوديو نور · شركات'),orders:[
   {id:'DEMO-C104',item:'set-ramadan',qty:120,dates:['2026-12-04','2026-12-06'],status:'quoted'},
   {id:'DEMO-C092',item:'set-office',qty:50,dates:['2026-11-02','2026-11-03','2026-11-04','2026-11-07','2026-11-10','2026-11-11','2026-11-24'],status:'complete'}
  ]},
  occasion:{name:t('Mariam · Celebrations','مريم · مناسبات'),orders:[
   {id:'DEMO-O083',item:'printed-chocolate-glass-box',qty:80,dates:['2026-12-01','2026-12-02','2026-12-03','2026-12-05'],status:'proof'},
   {id:'DEMO-O071',item:'silver-tray-roses',qty:2,dates:['2026-11-03','2026-11-05','2026-11-06','2026-11-08','2026-11-10','2026-11-12','2026-11-27'],status:'complete'}
  ]}
 }
 const recs={
  'set-office':['power-bank','set-welcome','set-executive'],
  'silver-tray-roses':['satin-bow-tulle-favour','printed-chocolate-glass-box','full-table']
 }
 const phases=[t('Quote request received','الطلب وصل'),t('Quote shared','عرض السعر جاهز'),t('Quote accepted','تم قبول العرض'),t('Artwork shared','التصميم جاهز'),t('Artwork approved','التصميم معتمد'),t('In production','تحت التنفيذ'),t('Order completed','الطلب اكتمل')]
 const status={quoted:t('Quote ready','عرض السعر جاهز'),proof:t('Artwork ready','التصميم جاهز'),complete:t('Completed order','طلب مكتمل')}
 const hints={
  quoted:t('In a real account, the buyer would check quantities, price and the estimated delivery date here.','في الحساب الفعلي، العميل هنا بيراجع الكمية والسعر والميعاد المتوقع.'),
  proof:t('In a real account, the buyer could approve the current artwork or ask for changes.','في الحساب الفعلي، العميل هنا يقدر يعتمد التصميم الحالي أو يطلب تعديل.'),
  complete:t('This completed sample order is used to suggest related catalogue pieces below.','الطلب التجريبي المكتمل ده أساس اقتراحات الكتالوج تحت.')
 }
 const date=s=>new Intl.DateTimeFormat(ar?'ar-EG-u-nu-latn':'en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(s+'T12:00:00Z'))
 const num=n=>new Intl.NumberFormat(ar?'ar-EG-u-nu-latn':'en-GB').format(n)
 const orderSummary=o=>num(o.qty)+t(' pieces, ',' قطعة، ')+(o.status==='complete'?t('completed ','اكتمل في ')+date(o.dates.at(-1)):status[o.status].toLowerCase());
 const add=(p,tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;p.append(n);return n}
 const state=new URLSearchParams(location.search)
 const account=add(root,'label',t('Choose a sample profile','اختار حساب تجريبي'),'sample-select')
 account.htmlFor='sample-profile'
 const select=add(account,'select');select.id='sample-profile';select.name='sample-profile'
 for(const [k,v] of Object.entries(tracks))select.add(new Option(v.name,k))
 select.value=Object.hasOwn(tracks,state.get('profile'))?state.get('profile'):'office'
 const grid=add(root,'div','','sample-layout')
 const historyBox=add(grid,'section','','sample-history'),panel=add(grid,'section','','sample-progress')
 const suggestions=add(root,'section','','sample-suggestions')
 historyBox.setAttribute('aria-label',t('Sample quote request history','سجل طلبات عروض الأسعار التجريبي'))
 panel.setAttribute('aria-label',t('Sample order progress','متابعة الطلب التجريبي'))
 let active=0
 function stamp(host,value){
  const node=add(host,'time',date(value));node.dateTime=value;return node
 }
 function show(){
  const profile=tracks[select.value]
  const order=profile.orders[active],chosen=catalogue.get(order.item)
  historyBox.replaceChildren();panel.replaceChildren();suggestions.replaceChildren()
  add(historyBox,'h2',t('Quote request history','سجل طلبات عروض الأسعار'))
  for(const [i,o] of profile.orders.entries()){
   const b=add(historyBox,'button','','sample-order');b.type='button';b.dataset.index=i;b.setAttribute('aria-pressed',String(i===active))
   add(b,'strong',catalogue.get(o.item).name);add(b,'span',orderSummary(o));stamp(b,o.dates[0])
   b.onclick=()=>{active=i;show();historyBox.querySelector('[data-index="'+i+'"]').focus({preventScroll:true})}
  }
  add(panel,'p',t('Sample reference: ','الرقم المرجعي التجريبي: ')+order.id,'sample-order-ref')
  add(panel,'h2',chosen.name,'display-subordinate')
  add(panel,'p',orderSummary(order),'sample-current')
  const steps=add(panel,'ol','','sample-steps')
  phases.forEach((caption,i)=>{
   const li=add(steps,'li')
   if(i===order.dates.length-1)li.setAttribute('aria-current','step')
   add(li,'span',caption);if(order.dates[i])stamp(li,order.dates[i]);else add(li,'small',t('Not reached','لسه'))
  })
  add(panel,'p',hints[order.status],'sample-hint')
  const purchases=profile.orders.filter(o=>o.status==='complete')
  const alreadyRequested=new Set(profile.orders.map(o=>o.item)),last=purchases[0]
  add(suggestions,'h2',t('You might also like','ممكن يعجبك كمان'))
  if(!last){add(suggestions,'p',t('No completed sample orders yet.','لسه مفيش طلبات تجريبية مكتملة.'));return}
  add(suggestions,'p',t('Based on this profile’s completed sample order: ','الاقتراحات بناءً على الطلب التجريبي المكتمل: ')+catalogue.get(last.item).name)
  const cards=add(suggestions,'div','','sample-cards')
  for(const id of [...new Set(purchases.flatMap(p=>recs[p.item]||[]))].filter(id=>!alreadyRequested.has(id)&&catalogue.has(id)).slice(0,3)){
   const item=catalogue.get(id),set=id.startsWith('set-'),photo=item.pic||({'set-welcome':'tote','set-executive':'desk'}[id])
   const a=add(cards,'a');a.href='../catalogue/#item-'+id
   if(photo){const img=add(a,'img');img.src=['notebook','pen','cable','award','lamp','detail23','folio'].includes(photo)?'/assets/concept-'+item.id+'-400.webp':'/assets/'+photo+'-480.webp';img.alt='';img.loading='lazy';img.width=288;img.height=200}
   add(a,'strong',item.name);add(a,'span',set?t('Explore set','شوف الطقم'):id==='full-table'?t('Explore table styling','شوف تنسيق الطاولة'):t('View in catalogue','شوف في الكتالوج'))
  }
 }
 select.addEventListener('change',()=>{
  active=0;const u=new URL(location.href);u.searchParams.set('profile',select.value);history.replaceState(null,'',u);show()
 })
 show()
})()
