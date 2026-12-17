/* Client-side presentation studies. Coordinates use a 240-unit square.
   x, y, width, height, horizontal angle, vertical skew, dark ground. */
(()=>{
const ar=document.documentElement.lang==='ar',t=(e,a)=>ar?a:e
const bag=[122,178,98,47,0,0,1],band=[120,115,97,34,0,0,0]
const planes={
 ramadan:[[124,110,94,42,7,-24,1],[121,57,87,40,0,0,1],[111,117,74,39,-1,0,0],band,bag],
 chocolate:[[115,100,90,52,-12,29,1],[119,46,84,41,0,0,1],[119,115,94,60,0,0,0],band,bag],
 executive:[[120,104,102,44,13,-35,1],[120,48,102,43,0,0,1],[107,116,98,59,-10,2,0],band,bag],
 single:[[117,98,81,52,-17,0,1],[132,126,94,50,8,0,0],[133,142,86,64,0,0,0],band,bag]
}
const names={ramadan:t('Ramadan tin','علبة رمضان'),chocolate:t('Chocolate box','علبة شوكولاتة'),executive:t('Executive set','طقم تنفيذي'),single:t('One boxed gift','هدية في علبة')}
const basic=k=>[t('The box','العلبة'),k==='single'?t('Message card','بطاقة الإهداء'):t('Inside the box','داخل العلبة'),({executive:t('Notebook','الدفتر'),ramadan:t('Coffee cup','فنجان القهوة'),chocolate:t('Chocolate wrapper','غلاف الشوكولاتة'),single:t('Gift tag','بطاقة الهدية')})[k],t('Paper sleeve','الغلاف الورقي'),t('Gift bag','حقيبة الهدية')]
const crcTable=Array.from({length:256},(_,n)=>{for(let j=0;j<8;j++)n=(n>>>1)^((n&1)?0xedb88320:0);return n>>>0})
// Store already-compressed PNGs in a standard ZIP, entirely on this device.
async function archive(entries){
 const files=[],directory=[];let offset=0,total=0
 for(const [name,blob] of entries){
  const data=new Uint8Array(await blob.arrayBuffer()),key=new TextEncoder().encode(name)
  let crc=-1
  for(const b of data)crc=crcTable[(crc^b)&255]^(crc>>>8)
  const rec=new Uint8Array(30+key.length),h=new DataView(rec.buffer)
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,33,true)
  h.setUint32(14,~crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,key.length,true);rec.set(key,30)
  const dir=new Uint8Array(46+key.length),d=new DataView(dir.buffer)
  d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);dir.set(rec.subarray(4,30),6);d.setUint32(42,offset,true);dir.set(key,46)
  directory.push(dir);files.push(rec,blob);offset+=rec.length+data.length;total+=dir.length
 }
 const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true);end.setUint32(12,total,true);end.setUint32(16,offset,true)
 return new Blob([...files,...directory,end.buffer],{type:'application/zip'})
}
function save(blob,name){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),45000)
}
window.installProofs=(host,design,apply)=>{
 const q=s=>host.querySelector(s),el=(tag,c,text)=>{const a=document.createElement(tag);a.className=c;a.textContent=text||'';return a}
 const source=document.querySelector('#designer'),file=source.querySelector('.file3'),tone=source.querySelector('.tone3'),cut=source.querySelector('.cut3'),size=source.querySelector('.size3')
 let key='executive',index=0,serial=0,ready=false,working=false,images=[],format='natural'
 const num=i=>ar?String(i).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]):String(i).padStart(2,'0')
 const title=t('One logo. Five views.','شعار واحد. خمس لقطات.')
 host.innerHTML='<div class="print-grid"><div class="proof-top"><p class="micro">'+t('Papillon · 3D Studio','بابيون · استوديو 3D')+'</p><h2>'+title+'</h2><p>'+t('Choose a gift and add your logo. See it on the box, the details and the final wrapping.','اختر هدية وأرفق شعارك لترى موضعه على العلبة والتفاصيل والتغليف.')+'</p><label>'+t('Gift','الهدية')+'<select class="proof-choice"></select></label><label class="single-piece">'+t('Inside the box','داخل العلبة')+'<select></select></label></div><div class="proof-gallery"><div class="proof-main"><canvas width="900" height="900" role="img"></canvas><span class="proof-count" dir="ltr"></span></div><div class="proof-track"></div><div class="proof-caption"><strong></strong><span>'+t('Illustrative concept','تصوّر مبدئي')+'</span></div></div><div class="proof-actions"><div class="proof-upload"><button type="button" class="attach primary ui"></button><button type="button" class="remove">'+t('Remove','إزالة')+'</button></div><p class="proof-help">'+t('PNG, JPG or WebP up to 8 MB. Stays on your device until you submit.','PNG أو JPG أو WebP حتى 8 ميغابايت. يبقى الشعار على جهازك حتى ترسل الطلب.')+'</p><div class="print-controls"><label>'+t('Mockup ink','لون المعاينة')+'<select class="proof-ink"></select></label><label>'+t('Background','الخلفية')+'<select class="proof-cut"></select></label><label>'+t('Logo size','حجم الشعار')+'<input class="proof-size" type="range" min="45" max="140"></label></div><div class="print-download"><button type="button" class="all-five">'+t('Download all five · ZIP','نزّل الخمس صور · ZIP')+'</button><button type="button" class="one-png">'+t('Save view · PNG','نزّل اللقطة · PNG')+'</button></div><button type="button" class="pick-proof">'+t('Add this gift to my brief','أضف الهدية لطلبي')+'</button><p class="proof-status" role="status"></p><p class="proof-help">'+t('Sample packaging and colours. We confirm the contents, finish and print placement with you before production.','التغليف والألوان للتوضيح. نراجع معك المحتويات والتشطيب وموضع الطباعة قبل التنفيذ.')+'</p></div></div>'
 const choose=q('.proof-choice'),inside=q('.single-piece select'),hero=q('.proof-main canvas'),status=q('.proof-status'),ink=q('.proof-ink')
 for(const [id,n] of Object.entries(names))choose.add(new Option(n,id))
 for(const id of ['notebook','boxed-pens','power-bank','charging-cable','card-holder'])inside.add(new Option(papillon.items.find(i=>i.id===id).name,id))
 ink.add(new Option(t('Gold & ink','ذهبي وحبر'),'auto'))
 for(const [v,n] of Object.entries(studio.finishes))ink.add(new Option(n,v))
 q('.proof-cut').innerHTML=cut.innerHTML
 const packageNote=el('p','package-note',t('The five views show the packaging. The item inside is listed in your brief.','تعرض اللقطات الخمس التغليف فقط. تظهر القطعة داخل العلبة في تفاصيل طلبك.'))
 q('.single-piece').after(packageNote)
 ink.value='natural';const gallery=q('.proof-gallery'),actions=q('.proof-actions'),downloadRow=q('.print-download')
 const disclaimer=el('p','live-note',t('Illustrative mockup. Contents, finish and print placement are confirmed by Papillon.','معاينة توضيحية. تؤكد بابيون معك المحتويات والتشطيب وموضع الطباعة قبل التنفيذ.'))
 gallery.append(disclaimer)
 const real=el('button','actual-photo')
 real.type='button';real.hidden=true
 real.innerHTML='<img width="60" height="66" alt=""><div><b>'+t('From our atelier','من أعمالنا')+'</b><span></span></div><i aria-hidden="true"></i>'
 actions.append(real)
 const zoom=el('dialog','print-zoom'),zoombtn=el('button','zoom-button'),close=el('button','close-photo',t('Close','إغلاق')),large=new Image()
 close.type=zoombtn.type='button';zoombtn.setAttribute('aria-label',t('Enlarge mockup','كبّر المعاينة'))
 zoom.append(large,close);host.append(zoom);q('.proof-main').append(zoombtn)
 close.onclick=()=>zoom.close()
 zoom.onclick=e=>{if(e.target===zoom)zoom.close()}
 function enlarge(src,alt){large.alt=alt;large.src=src;zoom.setAttribute('aria-label',alt);zoom.showModal();close.focus()}
 real.onclick=()=>enlarge(real.querySelector('img').src.replace('480.webp','1200.webp'),real.textContent)
 zoombtn.onclick=()=>enlarge(hero.toDataURL(),hero.getAttribute('aria-label'))
 downloadRow.prepend(q('.one-png'))
 q('.all-five').textContent=t('All 5 views · ~10 MB','كل اللقطات الخمسة · حوالي 10 ميغابايت')
 q('.all-five').title=t('Download ZIP','نزّل ملف ZIP')
 // Render a single, shareable collection sheet from the same five logo planes.
 const sheetButton=el('button','sheet-open',t('See all five on one page','اعرض الخمس لقطات في صفحة واحدة'))
 sheetButton.type='button'
 downloadRow.after(sheetButton)
 const sheet=el('dialog','presentation'),bar=el('div','sheet-head'),sheetImage=new Image()
 const exit=el('button','sheet-close','×'),saveSheet=el('button','sheet-save',t('Save sheet · JPG','نزّل الصفحة · JPG')),share=el('button','sheet-share',t('Share','شارك'))
 const foot=el('div','sheet-foot'),hint=el('p','sheet-hint')
 for(const b of [exit,saveSheet,share])b.type='button'
 exit.setAttribute('aria-label',close.textContent)
 const heading=t('Presentation sheet','صفحة العرض')
 sheet.setAttribute('aria-label',heading)
 bar.append(el('strong','',heading),exit)
 hint.setAttribute('role','status')
 foot.append(saveSheet,share)
 sheet.append(bar,sheetImage,hint,foot)
 host.append(sheet)
 let fileOut,sheetURL
 exit.onclick=()=>sheet.close()
 sheet.onclose=()=>{
  URL.revokeObjectURL(sheetURL);sheetImage.removeAttribute('src');fileOut=null
  sheetButton.focus({preventScroll:true})
 }
 saveSheet.onclick=()=>save(fileOut,fileOut.name)
 share.onclick=async()=>{
  try{await navigator.share({files:[fileOut]})}
  catch(err){if(err.name!=='AbortError')hint.textContent=t('Save the image to share it.','نزّل الصورة وشاركها من جهازك.')}
 }
 function compose(mark){
  const c=el('canvas',''),g=c.getContext('2d'),tile=el('canvas','')
  c.width=1600;c.height=1824
  const paper='#f5ede1',wine='#761d37',dark='#250e17'
  const style=getComputedStyle(host),body=style.getPropertyValue('--sans'),display=style.getPropertyValue('--display')
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function text(value,x,y,font,max,color=dark,align='start'){
   g.font=font;g.textAlign=align;g.direction=ar?'rtl':'ltr';g.fillStyle=color;g.fillText(value,ar?1600-x:x,y,max)
  }
  rect(0,0,1600,1824,paper)
  rect(0,0,1600,154,dark)
  if(mark.naturalWidth)g.drawImage(mark,ar?1443:64,50,93,58)
  text(t('Papillon','بابيون'),180,100,'60px '+display,440,paper)
  text(t('GIFT ATELIER     /     CAIRO','أتيليه الهدايا     /     القاهرة'),1536,88,'30px '+body,800,paper,'end')
  text(key==='single'?inside.selectedOptions[0].textContent:names[key],64,272,'86px '+display,970)
  text(key==='single'?t('Packaging concept','تصوّر للتغليف'):t('Design concept','تصوّر مبدئي'),1536,262,'36px '+body,450,wine,'end')
  for(let i=0;i<5;i++){
   const w=i<2?724:474,x=64+(i<2?i*748:(i-2)*499),y=i<2?332:1166
   tile.width=tile.height=w
   draw(tile,i)
   g.drawImage(tile,ar?1600-x-w:x,y)
   text(num(i+1),x,y+w+52,'29px '+body,52,wine)
   text(captions(key)[i],x+70,y+w+52,'35px '+body,w-76)
  }
  rect(64,1730,1472,2,'#ccb9ad')
  text(disclaimer.textContent,800,1790,'30px '+body,1472,wine,'center')
  tile.width=tile.height=1
  return c
 }
 sheetButton.onclick=async()=>{
  if(!ready||working)return
  if(!design.valid()){q('.attach').focus();return}
  working=true;choose.disabled=ink.disabled=true;refresh()
  const version=serial
  status.textContent=t('Preparing your page…','جارٍ تجهيز الصفحة…')
  try{
   const mark=new Image();mark.src='/assets/mark.png'
   await Promise.all([document.fonts.ready,mark.decode().catch(()=>{})])
   if(version!==serial)return
   const c=compose(mark)
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.94))
   c.width=c.height=1
   if(version!==serial)return
   if(!blob)throw new Error()
   fileOut=new File([blob],'Papillon-'+key+'-'+(ar?'ar':'en')+'.jpg',{type:blob.type})
   share.hidden=!(navigator.share&&navigator.canShare?.({files:[fileOut]}))
   sheetImage.alt=[key==='single'?inside.selectedOptions[0].textContent:names[key],...captions(key),disclaimer.textContent].join(' · ')
   sheetURL=URL.createObjectURL(fileOut);sheetImage.src=sheetURL
   hint.textContent='';sheet.showModal();exit.focus()
   status.textContent=''
  }catch{status.textContent=t('Could not prepare the page. Try a single PNG.','تعذّر تجهيز الصفحة. جرّب تنزيل لقطة واحدة.')}
  finally{working=false;choose.disabled=ink.disabled=false;const msg=status.textContent;refresh();status.textContent=msg}
 }
 const choices=el('div','collection-tabs')
 choices.setAttribute('role','group');choices.setAttribute('aria-label',t('Choose a gift','اختر هدية'))
 const syncTiles=()=>{for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.key===choose.value))}
 const short={ramadan:t('Ramadan','رمضان'),chocolate:t('Chocolate','شوكولاتة'),executive:t('Executive','تنفيذي'),single:t('Single gift','قطعة')}
 for(const [id,name] of Object.entries(names)){
  const b=el('button','',short[id])
  b.type='button';b.dataset.key=id;b.setAttribute('aria-label',name);b.title=name
  b.onclick=()=>{if(!working&&choose.value!==id){choose.value=id;change()}}
  choices.append(b)
 }
 choose.parentElement.after(choices)
 choose.parentElement.hidden=true
 const intro=q('.proof-top h2')
 intro.replaceChildren(document.createTextNode(t('One logo. ','شعار واحد. ')),el('em','',t('Five views.','خمس لقطات.')))
 q('.proof-top h2+p').remove()
 const setup=el('div','art-setup'),upload=q('.proof-upload'),controls=q('.print-controls')
 const artMini=el('canvas','art-mini'),label=el('span','file-label')
 artMini.width=144;artMini.height=100
 upload.prepend(artMini,label)
 const info=el('p','file-care',t('PNG, JPG or WebP · 8 MB. Your draft stays in this tab when storage is available. Keep the original artwork.','PNG أو JPG أو WebP حتى 8 ميغابايت. تبقى المسودة في علامة التبويب هذه إذا كان التخزين متاحًا. احتفظ بالملف الأصلي.'))
 setup.append(upload,info)
 q('.proof-top').append(setup)
 actions.querySelectorAll('.proof-help').forEach(p=>p.remove())
 const palette=el('div','palette'),swatches=el('div','inks'),picked=el('span','')
 const caption=el('span','',t('Print colour','لون الطباعة'))
 caption.append(picked);palette.append(caption,swatches)
 ink.parentElement.hidden=true
 const fill={natural:'conic-gradient(#ba4841,#e0a747,#6d9174,#6881ae,#924563,#ba4841)',white:'#fff',ink:'#211c1b',gold:'#c4a05b',auto:'linear-gradient(135deg,#c7a05b 50%,#261820 50%)'}
 for(const id of ['natural','gold','white','ink','auto']){
  const b=el('button','');b.type='button';b.dataset.value=id
  b.title=[...ink.options].find(o=>o.value===id).text;b.setAttribute('aria-label',b.title)
  b.style.setProperty('--chip',fill[id])
  b.onclick=()=>{if(!working){ink.value=id;ink.dispatchEvent(new Event('change'))}}
  swatches.append(b)
 }
 const scale=el('output','size-readout')
 const range=q('.proof-size'),back=q('.proof-cut').parentElement
 range.parentElement.append(scale)
 controls.prepend(palette);controls.append(back);back.className='background-mode'
 const saveButton=q('.one-png'),collect=q('.all-five'),add=q('.pick-proof')
 add.textContent=t('Add to quote','أضف لطلب عرض السعر')
 saveButton.textContent=t('Save PNG','نزّل PNG')
 downloadRow.replaceChildren(add,saveButton)
 const more=el('div','other-exports')
 sheetButton.textContent=t('See all 5 on one page · JPG','اعرض الصور الخمس في صفحة واحدة · JPG')
 collect.textContent=t('All 5 · ZIP ~10 MB','الكل · ZIP حوالي 10 ميغابايت')
 more.append(sheetButton,collect)
 actions.replaceChildren(status,controls,downloadRow,more,real)
 const move=delta=>{if(ready&&!working)select((index+delta+5)%5)}
 for(const delta of [-1,1]){
  const arrow=el('button','view-step',delta===1?'→':'←')
  arrow.type='button';arrow.setAttribute('aria-label',delta===1?t('Next view','اللقطة التالية'):t('Previous view','اللقطة السابقة'))
  arrow.onclick=()=>move(delta);q('.proof-caption').append(arrow)
 }
 gallery.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move((e.key==='ArrowRight'?1:-1)*(ar?-1:1));buttons[index].focus({preventScroll:true})}}
 const buttons=Array.from({length:5},(_,i)=>{
  const b=el('button','proof-thumb');b.type='button';const c=el('canvas','');c.width=c.height=180;b.append(c);b.onclick=()=>select(i);q('.proof-track').append(b);return b
 })
 function captions(k){
   const labels=basic(k)
   if(k==='single'&&inside.value==='boxed-pens')labels[2]=t('Pen barrel','جسم القلم')
   return labels
 }
 function draw(c,i,exporting=false){
  const ctx=c.getContext('2d'),n=c.width,plate=planes[key][i]
  ctx.save();ctx.scale(n/240,n/240);ctx.drawImage(images[i],0,0,240,240)
  const pen=key==='single'&&inside.value==='boxed-pens'&&i===2
  if(pen){
   const dye=studio.colours[design.values().colour][0]
   ctx.fillStyle='#e8d6c3';ctx.fillRect(0,0,240,240);ctx.save();ctx.translate(120,120);ctx.rotate(-.35)
   const body=ctx.createLinearGradient(0,-13,0,13)
   for(const [stop,col] of [[0,'#191419'],[.26,dye],[.48,dye],[1,'#24171b']])body.addColorStop(stop,col)
   ctx.fillStyle=body;ctx.shadowColor='#250e1770';ctx.shadowBlur=n*.045;ctx.shadowOffsetY=n*.04
   ctx.beginPath();ctx.roundRect(-110,-13,220,26,6);ctx.fill();ctx.shadowColor='transparent'
   ctx.fillStyle='#d4b879';ctx.fillRect(35,-13,3,26);ctx.fillRect(49,-6,59,3);ctx.fillRect(110,-8,7,16)
   ctx.beginPath();ctx.moveTo(-106,-12);ctx.lineTo(-128,0);ctx.lineTo(-106,12);ctx.fill();ctx.restore()
  }
  const [x,y,w,h,turn,skew,dark]=pen?[97,128,82,14,-20,0,true]:plate
  ctx.translate(x,y);ctx.rotate(turn*Math.PI/180);ctx.transform(1,0,Math.tan(skew*Math.PI/180),1,0,0)
  const finish=format==='auto'?(dark?'gold':'ink'):format
  const logo=design.art()
  if(logo){
   const m=studio.tinted(logo,finish),k=Math.min(w/m.width,h/m.height)*Math.min(140,Number(size.value))/120
   ctx.globalAlpha=.94;ctx.imageSmoothingQuality='high'
   ctx.drawImage(m,-m.width*k/2,-m.height*k/2,m.width*k,m.height*k)
  }
  ctx.restore()
  if(exporting){
   ctx.fillStyle='#250e17';ctx.fillRect(0,n,n,68);ctx.font='22px sans-serif';ctx.fillStyle='#f5ede1';ctx.textAlign='center';ctx.direction=ar?'rtl':'ltr'
   ctx.fillText(names[key]+'   /   '+captions(key)[i]+'   ·   '+t('Illustrative preview, not a production proof','تصوّر مبدئي وليس عيّنة نهائية للإنتاج'),n/2,n+42,n-48)
  }
 }
 function select(i){
  index=(i+5)%5
  const caption=captions(key)[index]
  if(key==='single')packageNote.hidden=inside.value==='boxed-pens';q('.proof-count').textContent=num(index+1)+' / '+num(5)
  q('.proof-caption strong').textContent=caption
  hero.setAttribute('aria-label',names[key]+' · '+caption+' · '+(design.has()?t('Your logo','شعارك'):t('Without a logo','بدون شعار')))
  buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(index===j));b.setAttribute('aria-label',captions(key)[j])})
  if(ready)draw(hero,index)
 }
 function refresh(){
  const has=design.has()
  q('.attach').textContent=has?t('Replace','غيّر'):t('Upload your logo','ارفع شعارك')
  artMini.hidden=label.hidden=!has
  if(has){
   const logo=design.art(),r=Math.min(128/logo.width,84/logo.height)
   const g=artMini.getContext('2d');g.clearRect(0,0,144,100);g.drawImage(logo,72-logo.width*r/2,50-logo.height*r/2,logo.width*r,logo.height*r)
   label.textContent=file.files[0]?.name||t('Your logo','شعارك')
  }
  picked.textContent=ink.selectedOptions[0].text
  for(const b of swatches.children)b.setAttribute('aria-pressed',String(b.dataset.value===format))
  scale.textContent=num(Math.min(140,Number(size.value)))+'%'
  q('.remove').hidden=!file.files.length
  q('.print-controls').hidden=!file.files.length
  q('.proof-size').value=size.value;q('.proof-cut').value=cut.value
  sheetButton.disabled=q('.all-five').disabled=q('.one-png').disabled=!ready||working
  q('.pick-proof').disabled=working||!ready
  if(!working)status.textContent=file.files.length&&!design.has()?source.querySelector('.note3').textContent:''
  if(ready)buttons.forEach((b,i)=>draw(b.firstChild,i))
  select(index)
 }
 async function view(k,settings={}){
  if(working)return
  key=Object.hasOwn(names,k)?k:'single';choose.value=key;syncTiles()
  packageNote.hidden=q('.single-piece').hidden=key!=='single'
  const version=++serial
  ready=false;index=Number.isInteger(settings.view)&&settings.view>=0&&settings.view<5?settings.view:0
  if([...ink.options].some(o=>o.value===settings.proofInk)){ink.value=format=settings.proofInk}
  if([...inside.options].some(o=>o.value===settings.single))inside.value=settings.single
  if(key==='single'&&inside.value==='boxed-pens'&&!settings.view)index=2
  const photos={ramadan:['ramadan',t('Ramadan tin','علبة رمضان')],chocolate:['wrappers',t('Printed wrappers','أغلفة مطبوعة')]}
  real.hidden=!photos[key]
  if(!real.hidden){
    const [photo,caption]=photos[key]
    real.querySelector('img').src='/assets/'+photo+'-480.webp'
    real.querySelector('img').alt=caption
    real.querySelector('span').textContent=caption
  }
  refresh();q('.proof-gallery').style.visibility='hidden'
  status.textContent=t('Preparing your five views…','جارٍ تجهيز اللقطات الخمس…')
  const paths=key==='single'?['shared-2','shared-0','shared-3','chocolate-3','shared-1']:[key+'-0',key+'-1',key+'-2',key+'-3','shared-1']
  try{
   const loaded=await Promise.all(paths.map(async id=>{const img=new Image();img.src='/assets/proof-'+id+'.webp';await img.decode();return img}))
   if(version!==serial)return
   images=loaded;ready=true;q('.proof-gallery').style.visibility='';refresh()
  }catch{
   if(version!==serial)return
   status.textContent=t('Could not load the previews. ','تعذّر تحميل المعاينات. ')
   const retry=el('button','',t('Retry','أعد المحاولة'));retry.type='button';retry.onclick=()=>view(key);status.append(retry)
  }
 }
 function change(){
  if(!working)view(choose.value)
 }
 choose.onchange=change
 inside.onchange=()=>{index=inside.value==='boxed-pens'?2:0;refresh()}
 q('.attach').onclick=()=>file.click()
 q('.remove').onclick=()=>source.querySelector('.clear3').click()
 q('.proof-cut').onchange=e=>{cut.value=e.target.value;cut.dispatchEvent(new Event('change'))}
 q('.proof-size').oninput=e=>{size.value=e.target.value;size.dispatchEvent(new Event('input'))}
 ink.onchange=()=>{format=ink.value;refresh()}
 q('.pick-proof').onclick=()=>{
  if(!design.valid()){q('.attach').focus();return}
  apply(key,inside.value,names[key],captions(key)[index],ink.selectedOptions[0].textContent)
 }
 async function download(all){
  if(!ready||working)return
  if(!design.valid()){q('.attach').focus();return}
  working=true;choose.disabled=true;refresh()
  const version=serial,entries=[]
  q('.proof-ink').disabled=true
  try{
   for(const i of all?[0,1,2,3,4]:[index]){
    status.textContent=t('Preparing image ','جارٍ تجهيز الصورة ')+num(i+1)
    const c=el('canvas','');c.width=1200;c.height=1268;draw(c,i,true)
    const png=await studio.blob(c);c.width=c.height=1
    if(version!==serial)return
    entries.push(['Papillon-'+key+'-0'+(i+1)+'.png',png])
   }
   if(all){const zip=await archive(entries);if(version===serial)save(zip,'Papillon-'+key+'.zip')}
   else save(entries[0][1],entries[0][0])
   status.textContent=t('Download ready.','الملف جاهز.')
  }catch{status.textContent=t('Try saving one view at a time.','جرّب تنزيل كل صورة على حدة.')}
  finally{working=false;choose.disabled=false;ink.disabled=false;const msg=status.textContent;refresh();status.textContent=msg}
 }
 q('.all-five').onclick=()=>download(true);q('.one-png').onclick=()=>download(false)
 let start
 hero.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
 hero.ontouchend=e=>{if(!start)return;const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;start=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))select(index+Math.sign(dx)*(ar?1:-1))}
 const update=()=>{if(working)serial++;refresh()}
 source.addEventListener('artchange',update)
 return {view,state:()=>({gift:key,index,format,piece:inside.value}),dispose(){if(sheetURL)URL.revokeObjectURL(sheetURL);serial++;source.removeEventListener('artchange',update);host.replaceChildren()}}
}
})()
