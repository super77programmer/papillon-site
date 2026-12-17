(()=>{
'use strict';
const ar=document.documentElement.lang==='ar', t=(en,arabic)=>ar?arabic:en;
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const {items,products,occasions,tracks}=window.papillon;
const url=new URL(location.href), param=k=>url.searchParams.get(k)||'';
const bulk=!!$('#inquiry-form')&&param('bulk')==='1';
const repeat=!bulk&&$('#inquiry-form')&&/^[a-f0-9-]{36}$/.test(param('repeat'))?param('repeat'):''
const scope=key=>bulk?key+'-bulk':repeat?key+'-repeat-'+repeat:key;
const ids=new Map(items.map(x=>[x.id,x])),store=scope('papillon-selections');
ids.set('custom-request',{name:t('Custom request','طلب خاص'),id:'custom-request',track:'both'})
const per=Object.create(null)
const keyChoices=scope('papillon-choices-1')
function recover(){
 try{return JSON.parse(sessionStorage.getItem(keyChoices))||{}}catch{return {}}
}
let previous=recover()
for(const [key,count] of Object.entries(previous.units||{}))if(ids.has(key)&&/^\d{1,4}$/.test(count))per[key]=String(count)

let refresh=()=>{}
const safe=list=>Array.isArray(list)?[...new Set(list.filter(id=>ids.has(id)))]:[];
function read(){
  try{return safe(JSON.parse(sessionStorage.getItem(store)||(!bulk&&!repeat&&sessionStorage.getItem('papillon-inquiry-selections'))||'[]'))}catch{return []}
}
let selected=read();
function save(){
  try{
    if(!bulk&&!repeat){sessionStorage.removeItem('papillon-inquiry-draft');sessionStorage.removeItem('papillon-inquiry-selections');}
    sessionStorage.setItem(store,JSON.stringify(selected));
  }catch{}
}
if(!bulk&&param('items')){
  const linked=safe(param('items').split(','));
  selected=safe([...selected,...linked]);
  url.searchParams.delete('items');
  history.replaceState(null,'',url);
}
save();
function locales(){
  all('[data-locale]').forEach(a=>{
    const u=new URL(a.href);u.search=location.search;u.hash=location.hash;a.setAttribute('href',u.pathname+u.search+u.hash);
  });
}
locales();addEventListener('hashchange',locales);
const form=$('#inquiry-form'),review=$('#inquiry-review');
const number=n=>n.toLocaleString(ar?'ar-EG-u-nu-latn':'en');
const setCount=n=>number(Number(n))+t(Number(n)===1?' set':' sets',Number(n)>=3&&Number(n)<=10?' أطقم':' طقم');
const drawer=$('.gift-drawer')
const tray=$('#main .carry')
if(tray)document.body.append(tray) // Fixed relative to the viewport, outside animated page sections.

// One safe product source across discovery, the drawer and saved quote drafts.
const illustratedItems=new Set(['charging-cable','corporate-chocolate-grid','notebook','boxed-pens','award','desk-lamp','card-holder','portfolio','seasonal-corporate-hamper','full-table','eid-box','easter-box'])
const itemSource=id=>illustratedItems.has(id)?'/assets/concept-'+id+'-400.webp':ids.get(id)?.pic?'/assets/'+ids.get(id).pic+'-480.webp':''
const thumbnail=url=>url.replace(/-(400|480)\.webp$/,'-176.webp')
function picture(id){
 const img=new Image(),src=itemSource(id)
 img.decoding='async';img.loading='lazy';img.src=src?thumbnail(src):'/assets/mark.png'
 img.alt='';img.width=68;img.height=68;img.className='pick-photo'+(src?'':' blank-photo')
 return img
}
function removeChoice(id){
 const b=document.createElement('button')
 b.type='button';b.dataset.remove=id;b.textContent=t('Remove','إزالة')
 b.setAttribute('aria-label',b.textContent+' '+ids.get(id).name)
 return b
}
  const kits={
   bag:[t('Canvas tote','شنطة قماش'),['tote'],'tote'],
   award:[t('Crystal award','درع كريستال'),['award'],'award'],
   pen:[t('Branded pen','قلم بالشعار'),['boxed-pens'],'boxed-pens'],
   book:[t('Notebook','دفتر'),['notebook'],'notebook'],
   chocs:[t('Chocolate box','علبة شوكولاتة'),['corporate-chocolate-grid'],'corporate-chocolate-grid'],
   office:[t('Office essentials','أساسيات المكتب'),['notebook','boxed-pens','charging-cable','power-bank'],'notebook'],
   executive:[t('Executive desk','طقم تنفيذي'),['notebook','boxed-pens','card-holder'],'box'],
   welcome:[t('Welcome tote','شنطة الترحيب'),['tote','notebook','boxed-pens','charging-cable'],'tote'],
   ramadan:[t('Ramadan gathering','لمّة رمضان'),['ramadan-box','corporate-chocolate-grid'],'ramadan-box'],
   recognition:[t('Recognition','تكريم'),['award','boxed-pens','portfolio'],'award'],
   summer:[t('Summer outing','هدية الصيف'),['tote','power-bank','charging-cable'],'tote'],
   winter:[t('Winter desk','مكتب الشتا'),['notebook','boxed-pens','corporate-chocolate-grid'],'box'],
   christmas:[t('Christmas for the team','الكريسماس للفريق'),['seasonal-corporate-hamper','corporate-chocolate-grid'],'box'],
   eid:[t('Eid hospitality','ضيافة العيد'),['eid-box','corporate-chocolate-grid'],'box'],
   easter:[t('Easter gathering','لمّة شم النسيم'),['easter-box','satin-bow-tulle-favour'],'box'],
   table:[t('Celebration table','طاولة المناسبات'),['silver-tray-roses','printed-chocolate-glass-box','satin-bow-tulle-favour'],'tray']
  }
const setPhoto={award:'award',bag:'tote',book:'notebook',pen:'pen',chocs:'wrappers',office:'power-bank',executive:'desk',welcome:'tote',ramadan:'ramadan',recognition:'award',table:'tray',summer:'tote',winter:'notebook',christmas:'seasonal',eid:'wrappers',easter:'ribbon'}
const conceptKits=new Set(['office','welcome','recognition','executive','summer','winter','christmas','eid'])
const kitPieces={book:'notebook',pen:'boxed-pens',award:'award',easter:'easter-box',chocs:'corporate-chocolate-grid'}
const kitPhoto=k=>Object.hasOwn(kitPieces,k)?itemSource(kitPieces[k]):conceptKits.has(k)?'/assets/concept-set-'+k+'-400.webp':'/assets/'+setPhoto[k]+'-480.webp'

const palette=['claret','pine','navy','ivory','black','snow','rose','sage','sand','sky','lilac','cocoa']
const packKey=scope('papillon-packs-13')
function loadPacks(){try{return JSON.parse(sessionStorage.getItem(packKey)||'[]').filter(x=>x.lines?.length&&x.lines.every(l=>ids.has(l.id))).slice(0,10)}catch{return []}}
let packs=loadPacks()
function persist(){try{sessionStorage.setItem(packKey,JSON.stringify(packs.map(({file,url,pending,...rest})=>({...rest,missing:{...rest.missing,logo:!!file||rest.missing?.logo}}))))}catch{}}
const session={get(key){try{return sessionStorage.getItem(key)}catch{return null}},set(key,value){try{sessionStorage.setItem(key,value);return true}catch{return false}},remove(key){try{sessionStorage.removeItem(key)}catch{}}}
const draftIdKey=scope('papillon-tab-draft-22'), draftTextKey=scope('papillon-draft-text-22')
const ttl=24*60*60*1000
function openDraftDB(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('papillon-drafts',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('files')
  request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>db.close();resolve(db)}
  request.onerror=request.onblocked=()=>reject(Error('Draft storage unavailable'))
 })
}
function filesOp(db,mode,run){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('files',mode), request=run(tx.objectStore('files'))
  tx.oncomplete=()=>resolve(request?.result)
  tx.onerror=tx.onabort=()=>reject(tx.error||Error('Draft storage unavailable'))
 })
}
const node=(tag,text='',cls='')=>Object.assign(document.createElement(tag),{textContent:text,className:cls})
const title=p=>p.name||kits[p.key]?.[0]||ids.get(p.lines[0].id)?.name||'Papillon'
const options={logo:t('Logo only','الشعار فقط'),both:t('Logo + printed name','الشعار واسم مطبوع'),none:t('No branding','بدون طباعة'),shared:t('Shared insert','كارت موحّد'),numbered:t('Request numbered cards · one instruction','طلب كروت مرقّمة بتعليمات موحّدة'),off:t('No insert','بدون كارت'),lid:t('Box lid','غطاء العلبة'),sleeve:t('Paper sleeve','غلاف ورقي'),tag:t('Gift tag','بطاقة الهدية')}
function packText(p,i){
 return [number(i+1)+' · '+title(p)+' — '+(p.qty?setCount(p.qty):t('Undecided','غير محدد')),p.lines.map(l=>number(l.units)+' × '+ids.get(l.id).name).join(' · '),...Object.entries(p.parts||{}).map(([id,s])=>[ids.get(id)?.name||t('Box','علبة'),studio.colours[s.colour]?.[1],...(p.brand==='none'?[]:[studio.finishes[s.finish],s.size+'%',studio.positions[s.placement],'X '+s.dx+' / Y '+s.dy])].join(' · ')),options[p.brand],p.brand!=='none'?[options[p.place]||ids.get(p.place)?.name,p.print,p.art?t('Logo file #','ملف شعار رقم ')+number(i+1):t('Artwork pending','الشعار لاحقاً')].filter(Boolean).join(' · '):'',studio.colours[p.colour]?.[1]+(p.brand==='none'?'':' · '+studio.finishes[p.finish]+' · '+studio.styleText(p)+' · '+number(p.size)+'%'),p.insert==='off'?'':options[p.insert]+' · '+(p.cardText?t('Print on card','يُطبع على الكارت')+' — '+p.cardText:t('Text to follow','النص لاحقًا')),p.note?t('Instructions · ','تعليمات · ')+p.note:''].filter(Boolean).join('\n')
}
window.describePack=packText
function insertPack(key,group,style={}){
 if(packs.length>=10){alert(t('Up to ten sets per brief.','حد أقصى عشرة أطقم للطلب.'));return}
 const p={draftID:crypto.randomUUID(),key,lines:group.map(id=>({id,units:1})),brand:'logo',place:['welcome','summer'].includes(key)&&group.includes('tote')?'tote':'lid',insert:'off',qty:'',colour:'claret',finish:'natural',edge:'plain',placement:'centre',size:90,...style}
 packs.push(p);persist();return p
}
let repeatTrack=''
if(repeat){
 const key='papillon-repeat-seed:'+repeat
 try{
  const seed=JSON.parse(sessionStorage.getItem(key)||'null')
  if(seed){
   const groups=Array.isArray(seed.groups)?seed.groups.slice(0,11).filter(g=>g&&Number.isInteger(g.quantity)&&g.quantity>0&&g.quantity<=1000000&&Array.isArray(g.lines)&&g.lines.length&&g.lines.every(l=>ids.has(l.id)&&Number.isInteger(l.units)&&l.units>0&&l.units<=1000)):[]
   if(groups.length){
    repeatTrack=['corporate','celebrations','both'].includes(seed.track)?seed.track:''
    const loose=groups.find(g=>!g.name)
    if(loose){
     selected=loose.lines.map(l=>l.id);for(const l of loose.lines)per[l.id]=String(l.units)
     previous={mode:'exact',quantity:String(loose.quantity),track:repeatTrack,units:{...per}}
     sessionStorage.setItem(store,JSON.stringify(selected));sessionStorage.setItem(keyChoices,JSON.stringify(previous))
    }
    for(const g of groups.filter(g=>typeof g.name==='string'&&g.name.trim()))insertPack('',g.lines.map(l=>l.id),{name:g.name.slice(0,100),qty:String(g.quantity),lines:g.lines,brand:'logo'})
    sessionStorage.setItem(scope('papillon-repeat-active'),'1')
   }
   sessionStorage.removeItem(key)
  }
 }catch{}
}
let displayPacks=()=>{}
let changedDraftFiles=()=>{}
function discard(i){const [p]=packs.splice(i,1);if(p.url)URL.revokeObjectURL(p.url);persist();sync();displayPacks();changedDraftFiles()}
const setButtons=[]
const catalogue=$('#discovery')
const cardUndo=new WeakMap()
function offerUndo(action,undo){
 const prior=cardUndo.get(action);prior?.()
 const row=node('div','','card-undo'),message=node('span',t('Added to your quote.','اتضاف لطلب عرض السعر.')),back=node('button',t('Undo','تراجع'))
 back.type='button';message.setAttribute('role','status');row.append(message,back);(action.closest('.piece-action-dock')||action).after(row)
 const clear=()=>{clearTimeout(timer);if(row.contains(document.activeElement))action.focus();row.remove();cardUndo.delete(action)}
 const timer=setTimeout(clear,6000);cardUndo.set(action,clear)
 back.onclick=()=>{undo();clear()}
}
if(drawer){
 if($('#discovery')){
  for(const item of papillon.sets.filter(s=>['set-summer','set-winter','set-eid','set-christmas','set-easter'].includes(s.id))){
    const key=item.id.slice(4),card=node('article','','piece setpiece'),photo=node('div','','plate__photo'),copy=node('div','','details-copy'),img=new Image()
    card.id='item-'+item.id;card.hidden=true;img.alt=item.name+t(' · Component detail',' · تفصيلة من الطقم')
    if(['winter','summer','christmas','eid'].includes(key)){
      card.dataset.illustration='true'
      const stem='/assets/concept-'+item.id
      img.dataset.src=stem+'-400.webp';img.dataset.set=img.dataset.src+' 400w, '+stem+'-448.webp 448w'
      img.sizes='(max-width:700px) 90vw, 390px';img.width=400;img.height=500
      img.alt=item.name+t(' · Design concept',' · تصوّر تصميمي')
    }
    else{
      card.dataset.illustration='true'
      img.dataset.src=itemSource('easter-box');img.dataset.set=img.dataset.src+' 400w, /assets/concept-easter-box-448.webp 448w'
      img.width=400;img.height=500;img.alt=item.name+t(' · Illustrative design',' · تصوّر للتصميم')
    }
    img.loading='lazy'
    photo.append(img)
    const link=node('a',t('Customise this set','خصّص الطقم'),'ed-link');link.href='../inquiry/?kit='+key+'#studio'
    copy.append(node('p',card.dataset.illustration?t('Suggested set','طقم مقترح'):key==='eid'?t('Design concept','تصوّر تصميمي'):t('Example of a piece in this set','مثال على قطعة ضمن هذا الطقم'),'type'),node('h3',item.name),node('p',kits[key][1].map(id=>ids.get(id).name).join(' · ')),link)
    card.append(photo,copy);$('.collection').append(card)
  }
 }
 // These two catalogue concepts have no predefined kit. Keep independent
 // quote identities and leave the unspecified boxed piece open for confirmation.
 const catalogueKits=catalogue?Object.fromEntries(papillon.sets.filter(x=>['set-chocolate','set-single'].includes(x.id))
   .map(x=>[x.id.slice(4),[x.name,[x.id==='set-single'?'custom-request':'corporate-chocolate-grid']]])):{}
 for(const [key,[name,group]] of Object.entries({...kits,...catalogueKits})){
   const box=$('#item-set-'+key+' .details-copy')
   if(!box)continue
   const add=document.createElement('button'),row=document.createElement('span'),label=document.createElement('span')
   add.type='button';add.className='include-set';add.dataset.kit=key
   row.className='bundle-photos'
   for(const id of group){
     const img=picture(id);img.loading='lazy';row.append(img)
   }
   add.append(row,label)
   const quick=node('a',t('Request a quote','اطلب عرض سعر'),'fast-set')
   const facts=node('details','','set-facts')
   facts.append(node('summary',t('Inside this set','محتويات الطقم')),node('p',group.map(id=>ids.get(id).name).join(' · ')),node('p',t('Swap pieces and request branding in your brief. Packaging and print options are confirmed with your quote.','بدّل القطع واطلب الطباعة في تفاصيل الطلب. نؤكد التغليف والطباعة في عرض السعر.')))
   box.querySelector(':is(h2,h3)').nextElementSibling.after(facts)
   quick.href='../inquiry/?set='+key
   box.append(quick,add);const preview=box.querySelector('.try-logo');if(preview)box.append(preview)
   const match=()=>packs.findIndex(p=>p.cataloguePick===key)
   setButtons.push(()=>{
     const complete=!!catalogue&&match()>=0
     label.textContent=complete?t('Added to quote · Remove','اتضاف للطلب · إزالة'):t('Add to quote','أضف لطلب عرض السعر')
     add.classList.toggle('included',complete)
     if(catalogue)add.setAttribute('aria-pressed',String(complete))
     add.setAttribute('aria-label',label.textContent+' · '+name+' · '+group.map(id=>ids.get(id).name).join('، '))
   })
   add.onclick=()=>{
     if(!catalogue){if(insertPack(key,group)){sync();drawer.showModal()}return}
     const index=match()
     if(index>=0){cardUndo.get(add)?.();discard(index);return}
     const pack=key in catalogueKits?insertPack("",group,{cataloguePick:key,name}):insertPack(key,group,{cataloguePick:key});if(!pack)return
     sync()
     offerUndo(add,()=>{const i=packs.findIndex(p=>p.draftID===pack.draftID);if(i>=0)discard(i)})
   }
 }
 const previews={'notebook':'single','charging-cable':'single','card-holder':'single','boxed-pens':'single','power-bank':'single','corporate-chocolate-grid':'chocolate','executive-desk-kit':'executive','set-executive':'executive'}
 for(const [id,gift] of Object.entries(previews)){
   const box=$('#item-'+id+' .details-copy')
   if(!box||box.querySelector('.try-logo'))continue
   const a=document.createElement('a')
   a.className='ed-link pack-preview'
   a.href='../inquiry/?gift='+gift+(gift==='single'?'&piece='+id:'')+'#proofs'
   a.textContent=gift==='single'?t('Preview branded packaging','عاين التغليف بشعارك'):t('Preview with your logo','عاين بشعارك')
   const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');a.append(arrow)
   box.querySelector('.plate__toggle,.ed-link').before(a)
 }
}
if(drawer){
 $('.see-gifts').onclick=()=>drawer.showModal()
 $('.drawer-close').onclick=()=>drawer.close()
 drawer.addEventListener('click',e=>{if(e.target===drawer&&(e.clientX<drawer.getBoundingClientRect().left||e.clientX>drawer.getBoundingClientRect().right))drawer.close()})
}
function sync(){
  for(const update of setButtons)update()
  const n=packs.length+selected.length;const count=t(n+' selected','الاختيارات: '+number(n));
  all('[data-selection-count]').forEach(n=>n.textContent=count);
  all('[data-box-continue]').forEach(link=>{
    link.setAttribute('aria-disabled',String(!n))
    if(n)link.setAttribute('href',link.dataset.boxContinue)
    else link.removeAttribute('href')
  })
  const browsing=$('#discovery')
  all('[data-plate-toggle]').forEach(b=>{
    const id=b.dataset.plateToggle, on=selected.includes(id);
    b.setAttribute('aria-pressed',String(on));
    b.textContent=browsing?(on?t('Added to quote · Remove','اتضاف للطلب · إزالة'):t('Add to quote','أضف لطلب عرض السعر')):
       on?t('Added to quote · Remove','أُضيف إلى الطلب · إزالة'):t('Add to quote','أضف لطلب عرض السعر');
    const corporateTitle=b.closest('[data-editorial-route="corporate"]:lang(ar)') && b.closest('.details-copy')?.querySelector('h3')
    b.setAttribute('aria-label',b.textContent+' · '+(corporateTitle?.textContent||ids.get(id).name));
  });
  if($('.carry')){
    $('.carry').hidden=!n
    all('[data-continue]').forEach(a=>{
      a.setAttribute('aria-disabled',String(!n));a.tabIndex=n?0:-1;
      if(!n)a.removeAttribute('href');else if(a.dataset.destination)a.setAttribute('href',a.dataset.destination);
    })
    $('.custom-start').hidden=!!n
  }
  if(drawer){
    $('.mini-photos').replaceChildren(...selected.slice(0,3).map(picture))
    drawer.querySelector('ul').replaceChildren(...selected.map(id=>{
      const li=document.createElement('li'),name=document.createElement('span')
      name.textContent=ids.get(id).name
      li.append(picture(id),name,removeChoice(id))
      return li
    }))
    packs.forEach((p,i)=>{
     const li=node('li'),remove=node('button',t('Remove','إزالة'))
     remove.onclick=()=>discard(i);li.append(picture(p.lines[0].id),node('span',title(p)),remove);drawer.querySelector('ul').append(li)
    })
    if(!n&&drawer.open)drawer.close()
  }
  if(!form)return;
  review.hidden=true;
  const list=$('#choices');
  list.replaceChildren();
  $('#no-choices').hidden=!!selected.length;
  for(const id of selected){
    const li=document.createElement('li'),btn=document.createElement('button'),name=document.createElement('span');
    name.textContent=ids.get(id).name;
    btn.type='button';btn.dataset.remove=id;
    btn.textContent=t('Remove','إزالة');btn.setAttribute('aria-label',btn.textContent+' '+name.textContent);
    const input=document.createElement('input');input.id='units-'+id;input.setAttribute('aria-label',name.textContent+t(' per pack',' في العلبة'));input.inputMode='numeric';input.maxLength=4;input.value=per[id]??1;input.oninput=()=>{per[id]=input.value}
    const step=document.createElement('div')
    step.className='unit-step'
    input.type='text'
    const shift=delta=>{
      const button=document.createElement('button')
      button.type='button';button.textContent=delta===1?'+':'−'
      button.setAttribute('aria-label',(delta===1?t('Increase','زوّد'):t('Decrease','قلّل'))+' '+name.textContent)
      button.onclick=()=>{
        const current=Number(digits(input.value))||0
        input.value=String(Math.min(1000,Math.max(1,Math.floor(current)+delta)))
        input.dispatchEvent(new Event('input',{bubbles:true}))
      }
      return button
    }
    step.append(shift(-1),input,shift(1))
    li.append(picture(id),name,step,btn);list.append(li);
  }
  refresh();displayPacks()
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-plate-toggle],[data-remove]');if(!b)return;
  const id=b.dataset.plateToggle||b.dataset.remove,index=selected.indexOf(id);
  if(catalogue&&index>=0)all('[data-plate-toggle]').filter(a=>a.dataset.plateToggle===id).forEach(a=>cardUndo.get(a)?.());
  selected=index<0?safe([...selected,id]):selected.filter(v=>v!==id);
  delete per[id]
  if(previous.units){
    delete previous.units[id]
    try{sessionStorage.setItem(keyChoices,JSON.stringify(previous))}catch{}
  }
  save();sync();
  if(catalogue&&b.dataset.plateToggle&&index<0)offerUndo(b,()=>{selected=selected.filter(v=>v!==id);save();sync()})
  if(b.dataset.remove)(all('[data-remove]')[Math.min(index,selected.length-1)]||$('#pick-piece')||$('.custom-start'))?.focus();

});
sync();
addEventListener('pageshow',e=>{if(e.persisted){if(form){location.reload();return}selected=read();packs=loadPacks();sync();locales()}});
const digits=v=>v.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16));
if(form){
  const field=k=>form.elements.namedItem(k);
  const value=k=>field(k).value.trim();
  const date=v=>{
    const [d,m,y]=digits(v).split(/[\/.-]/).map(Number);
    if(!/^\d{1,2}([/.\-])\d{1,2}\1\d{4}$/.test(digits(v))||y<1000)return false;
    const dt=new Date(Date.UTC(y,m-1,d));
    return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d;
  };
  const contact=v=>{
    if(v.includes('@'))return /^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(v);
    return /^\+?\d{7,15}$/.test(digits(v).replace(/[\s().-]/g,''))&&!/^[.-]/.test(v);
  };
  const mode=()=>value('mode'),validCount=v=>/^\d+$/.test(digits(v))&&+digits(v)>0&&+digits(v)<=1000000
  const tests={name:v=>v.length>0,contact,company:v=>value('track')!=='corporate'||!!v,website:v=>{if(value('track')==='celebrations'||!v)return true;try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&u.hostname.includes('.')&&!u.username&&!u.password}catch{return false}},quantity:v=>!selected.length||mode()!=='exact'||validCount(v),low:v=>!selected.length||mode()!=='range'||validCount(v),high:v=>!selected.length||mode()!=='range'||validCount(v)&&+digits(v)>+digits(value('low')),date:v=>!v||date(v)};
  function validate(){
    let first;
    for(const [k,test] of Object.entries(tests)){
      const ok=test(value(k));
      field(k).setAttribute('aria-invalid',String(!ok));$('#error-'+k).hidden=ok;
      if(!ok&&!first)first=field(k);
    }
    if(first?.closest("details"))first.closest("details").open=true;first?.focus();return !first;
  }
  field('company').addEventListener('blur',()=>{
    if(value('track')!=='corporate')return
    const ok=tests.company(value('company'))
    field('company').setAttribute('aria-invalid',String(!ok));$('#error-company').hidden=ok
  })
  const contents=()=>new Set([...selected,...packs.flatMap(p=>p.lines.map(l=>l.id))].map(id=>ids.get(id)?.track).filter(v=>v&&v!=='both'))
  const types=contents()
  const track=field('track')
  const trackNote=node('small','','track-note');track.after(trackNote)
  trackNote.setAttribute('role','status')
  const recipient=v=>['celebrations','corporate','both'].includes(v)?v:''
  const entryRecipient=recipient(param('track'))||recipient(repeatTrack)
  let chosen=entryRecipient
  track.addEventListener('change',()=>{chosen=track.value;totals()})
  function reconcile(){
    const actual=contents()
    const derived=actual.size===2?'both':[...actual][0]
    if(derived&&chosen&&chosen!==derived&&chosen!=='both')chosen=''
    track.value=chosen||derived||track.value
    for(const option of track.options)option.disabled=!!derived&&option.value!=='both'&&option.value!==derived
    trackNote.textContent=actual.size===2?t('Both gift types are included in this request.','يتضمن طلبك هدايا للشركات والمناسبات.'):''
  }
  field('track').value=types.size>1?'both':types.size?[...types][0]:['corporate','celebrations'].includes(param('track'))?param('track'):'both';
  field('occasion').value=occasions[param('occasion')]||'';
  if(param('custom')==='1')field('notes').value=[products[param('product')],param('q')].filter(v=>typeof v==='string'&&v).join(' · ').slice(0,500);
  const saved=(v,options,fallback)=>options.includes(v)?v:fallback
  const numeric=v=>/^\d{1,7}$/.test(digits(String(v)))?digits(String(v)):''
  if(previous.mode){
    field('mode').value=saved(previous.mode,['exact','range','unknown'],'exact')
    for(const k of ['quantity','low','high'])field(k).value=numeric(previous[k])
    if(!types.size&&!param('track'))field('track').value=saved(previous.track,['corporate','both','celebrations'],'both')
    if(!param('occasion')&&Object.hasOwn(occasions,previous.occasion))field('occasion').value=occasions[previous.occasion]
  }
  const temporary=t('Your design draft stays in this tab when you refresh.','المسودة بتفضل في التبويب ده لو عملت تحديث للصفحة.')
  let draftID=session.get(draftIdKey)
  if(!draftID&&globalThis.crypto?.randomUUID){const id=crypto.randomUUID();if(session.set(draftIdKey,id))draftID=id}
  let draftDB=draftID?openDraftDB().catch(()=>null):Promise.resolve(null)
  // Remove expired records on the next visit; do not keep a separate network draft.
  draftDB.then(db=>db&&filesOp(db,'readwrite',store=>{const req=store.openCursor();req.onsuccess=()=>{const row=req.result;if(row){if(!row.value?.until||row.value.until<Date.now())row.delete();row.continue()}};return req})).catch(()=>{})
  for(const pack of packs)pack.draftID ||= crypto.randomUUID()
  const draftStageKey=()=>location.search+'|'+location.hash
  let readyDraft=false,draftFileDirty=false,draftTextDirty=false,studioFile=null,studioSettings=null,fileSave=Promise.resolve(),fileStoreFailed=false,textAvailable=!!draftID
  const draftStatus=node('p','','draft-status')
  draftStatus.setAttribute('role','status')
  let leavingDraft=false
  addEventListener('pagehide',()=>{leavingDraft=true},{capture:true})
  const draftTools=node('div','','draft-tools')
  const resumeDraft=node('button',t('Resume draft','كمّل المسودة'));resumeDraft.type='button';resumeDraft.onclick=()=>heading.focus();resumeDraft.hidden=true
  const clearDraft=node('button',t('Clear this draft','احذف المسودة'));clearDraft.type='button'
  const retryDraft=node('button',t('Retry saving this draft','جرّب تحفظ المسودة تاني'));retryDraft.type='button';retryDraft.hidden=true
  draftTools.append(draftStatus,resumeDraft,clearDraft,retryDraft);form.before(draftTools)
  const announce=(en,ar)=>{draftStatus.textContent=t(en,ar)}
  announce('Your draft','مسودة طلبك')
  const invalidStorage=()=>{retryDraft.hidden=false;announce('This draft could not be saved. Keep this tab open and retry.','المسودة متحفظتش. سيب التبويب مفتوح وجرّب تاني.')}
  retryDraft.onclick=()=>{
    if(!readyDraft||completeOrder)return
    draftID ||= crypto.randomUUID()
    textAvailable=session.set(draftIdKey,draftID)
    if(!textAvailable){invalidStorage();return}
    draftDB=openDraftDB().catch(()=>null)
    rememberText();saveDraftFiles()
  }
  function rememberText(){
    if(!textAvailable||completeOrder)return
    const values=Object.fromEntries(['notes','occasion','date'].map(k=>[k,field(k).value]))
    const data={recipient:chosen,until:Date.now()+ttl,values,city:city.value,delivery:method.value,at:draftStageKey(),stage,...(bulk?{destinations:readDestinations()}:null)}
    if(!session.set(draftTextKey,JSON.stringify(data))){textAvailable=false;invalidStorage()}
  }
  let saveRevision=0
  function saveDraftFiles(){
    if(leavingDraft)return
    if(!readyDraft||completeOrder){draftFileDirty=!completeOrder;return}
    const snapshot={until:Date.now()+ttl,packs:Object.fromEntries(packs.filter(p=>p.file).map(p=>[p.draftID,p.file])),
      refs:[refFile,...refs.map(r=>r.file)].filter(Boolean),loose:separateLogo,studioFile,studioSettings}
    const revision=++saveRevision
    const stopWait=window.papillonWait?.(draftStatus,t('Saving this draft','بنحفظ المسودة'))||(()=>{})
    fileSave=fileSave.catch(()=>{}).then(async()=>{
      const db=await draftDB
      if(!db)throw Error('Draft storage unavailable')
      await filesOp(db,'readwrite',s=>s.put(snapshot,draftID))
      if(revision!==saveRevision)return
      fileStoreFailed=false
      if(!completeOrder&&textAvailable)retryDraft.hidden=true
      if(!completeOrder&&textAvailable)announce('Draft saved in this tab.','المسودة اتحفظت في التبويب ده.')
    }).catch(()=>{if(revision===saveRevision&&!completeOrder){fileStoreFailed=true;invalidStorage()}}).finally(stopWait)
  }
  function clearSavedDraft(){
    for(const key of [draftTextKey,draftIdKey,packKey,keyChoices,store,scope('papillon-repeat-active'),...(bulk||repeat?[]:['studio19','papillon-reattach','papillon-return','papillon-inquiry-selections'])])session.remove(key)
    // Queue deletion after pending writes so a quick clear cannot resurrect the draft.
    return fileSave.catch(()=>{}).then(async()=>{const db=await draftDB;if(db)await filesOp(db,'readwrite',s=>s.delete(draftID))})
  }
  clearDraft.onclick=async()=>{
    if(mustCheck){checkButton.focus();return}
    if(!confirm(t('Remove the unsent design and artwork from this tab?','هل تريد حذف التصميم والملفات التي لم تُرسل من علامة التبويب هذه؟')))return
    completeOrder=true
    try{await clearSavedDraft();location.reload()}catch{completeOrder=false;invalidStorage()}
  }
  const updateDraft=()=>{draftTextDirty=true;rememberText();remember()}

  const warning=()=>node('small',temporary,'temporary')
  $('#pack-count').after(field('date').closest('.field'))
  const shortcuts=node('div','','gift-shortcuts')
  const chooseSet=node('a',t('Browse complete sets','تصفّح الأطقم الكاملة'));chooseSet.href='../catalogue/?product=sets'
  const byReference=node('a',t('Add reference photos','أضف صور مرجعية'));byReference.href='#inspiration'
  shortcuts.append(chooseSet,byReference)
  $('#pack-contents').append(shortcuts)
  $('#extras summary').textContent=t('Occasion and special requests','المناسبة والطلبات الخاصة')
  const refCard=document.createElement('section')
  refCard.className='inspiration'
  refCard.id='inspiration'
  refCard.innerHTML='<div><h3>'+t('Add reference photos','أضف صور مرجعية')+'</h3><p>'+t('Show us what you like. Photos stay in your draft in this tab and go to Papillon only when you send the brief. They do not change the preview.','ورّينا إيه اللي عجبك. الصور بتفضل في مسودة التبويب ده، وبتتبعت لبابيون بس لما تبعت الطلب. الصور مش بتغيّر المعاينة.')+'</p></div><label class="photo-pick"><img hidden alt=""><span></span><input type="file" accept="image/png,image/jpeg,image/webp"></label><button type="button" hidden>'+t('Remove photo','احذف الصورة')+'</button><small role="status"></small>'
  $('#extras').before(refCard)
  const refInput=$('#inspiration input'),refImg=$('#inspiration img'),refStatus=$('#inspiration small'),refRemove=$('#inspiration button')
  refCard.prepend(warning())
  const refs=[];refInput.multiple=true
  let refFile,refVersion=0,refBusy=false,refError=false
  const photoActions=node('ul','','af-file-rows');refRemove.before(photoActions);refStatus.classList.add('af-field-message');refStatus.id='reference-file-message';refInput.setAttribute('aria-describedby',refStatus.id);
  function photos(){
    photoActions.replaceChildren();photoActions.hidden=!refFile;
    const list=refFile?[{img:refImg,file:refFile},...refs]:[]
    for(const [i,item] of list.entries()){
     const row=node('li','','af-file-row'), name=node('span',item.file.name||t('Reference photo ','الصورة المرجعية ')+number(i+1),'af-file-name');
     name.dir='auto';
     const b=node('button',t('Remove','إزالة'),'af-remove-file');b.type='button';b.setAttribute('aria-label',t('Remove ','إزالة ')+name.textContent);
     const thumb=item.img.cloneNode();thumb.hidden=false;thumb.alt='';row.append(thumb,name,b);photoActions.append(row);
     b.onclick=()=>{
      if(refBusy)return
      invalidate()
      if(list.length===1){resetRef();saveDraftFiles();refInput.focus();return}
      if(i===0){
       const first=refs.shift();URL.revokeObjectURL(refImg.src)
       refImg.src=first.img.src;refFile=first.file;first.img.remove()
      }else{refs.splice(i-1,1);item.img.remove();URL.revokeObjectURL(item.img.src)}
      $('#inspiration span').textContent=t('Add reference photos · ','أضف صور مرجعية · ')+number(1+refs.length)+'/5'
      refStatus.textContent=t('Reference removed.','تم حذف الصورة.');photos();saveDraftFiles();photoActions.children[Math.min(i,refs.length)].querySelector('button').focus()
     }
    }
  }
  function resetRef(){
    photoActions.replaceChildren();photoActions.hidden=true;refInput.removeAttribute('aria-invalid');
    for(const r of refs.splice(0)){r.img.remove();URL.revokeObjectURL(r.img.src)}
    refVersion++;refBusy=refError=false;refFile=null
    if(refImg.src)URL.revokeObjectURL(refImg.src)
    refImg.removeAttribute('src');refImg.hidden=refRemove.hidden=true
    refInput.value=''
    $('#inspiration span').textContent=t('Choose reference photos (up to five)','اختار صور مرجعية (لحد 5)')
    refStatus.textContent=t('PNG, JPG or WebP · 8 MB max. Shared with Papillon only on submission.','PNG أو JPG أو WebP حتى 8 ميغابايت. لا تُرسل الصورة إلى بابيون إلا عند إرسال الطلب.')
  }
  resetRef()
  if(location.hash==='#inspiration')requestAnimationFrame(()=>refCard.scrollIntoView({block:'center'}))
  refRemove.onclick=()=>{resetRef();invalidate();saveDraftFiles();refInput.focus()}
  refInput.onchange=async()=>{
    const files=[...refInput.files];if(!files.length)return
    if(files.length+refs.length+Number(!!refFile)>5){refInput.setAttribute('aria-invalid','true');refStatus.textContent=t('Up to five references. Remove a photo before adding more.','الحد الأقصى خمس صور. احذف صورة قبل إضافة أخرى.');return}
    refInput.value='';refInput.removeAttribute('aria-invalid');invalidate();const task=++refVersion;refBusy=true;refError=false;refInput.disabled=true
    refStatus.textContent=t('Preparing photo…','جارٍ تجهيز الصورة…')
    const stopWait=window.papillonWait?.(refStatus,t('Preparing reference photos','بنجهّز الصور المرجعية'))||(()=>{})
    try{
      for(const file of files){
      const c=await studio.raster(file,850)
      let png
      try{png=await studio.blob(c)}catch{png=await studio.blob(await studio.raster(file,850))}
      if(task!==refVersion)return
      png=new File([png],file.name,{type:png.type||'image/png'});
      if(refFile){const img=new Image();img.src=URL.createObjectURL(png);refImg.after(img);refs.push({img,file:png});continue}
      refFile=png;refImg.src=URL.createObjectURL(png);refImg.hidden=refRemove.hidden=false
      }
      refRemove.textContent=t('Clear photos','احذف الصور');$('#inspiration span').textContent=t('Add reference photos · ','أضف صور مرجعية · ')+number(1+refs.length)+'/5'
      refStatus.textContent=t('Tell us what to borrow in Notes. Papillon reviews these photos when you submit. They won’t change the mockup.','اذكر في الملاحظات التفاصيل التي أعجبتك. تراجع بابيون الصور بعد إرسال الطلب. لا تغيّر الصور المعاينة.')
    }catch{
      if(task!==refVersion)return
      refError=true;refRemove.hidden=false;refInput.setAttribute('aria-invalid','true');
      refStatus.textContent=t('Try a PNG, JPG or WebP under 8 MB, or remove this photo.','اختر صورة PNG أو JPG أو WebP يقل حجمها عن 8 ميغابايت، أو احذف هذه الصورة.')
    }finally{stopWait();photos();refInput.disabled=false;if(task===refVersion){refBusy=false;saveDraftFiles()}}
  }
  addEventListener('pagehide',()=>{try{if(!completeOrder&&refFile&&!readyDraft)sessionStorage.setItem('papillon-reattach','1');else sessionStorage.removeItem('papillon-reattach')}catch{}resetRef()})
  try{if(sessionStorage.getItem('papillon-reattach'))refStatus.textContent=t('Please attach your reference photos again.','ارفع صورك المرجعية من جديد.')}catch{}
  const invalidate=()=>{review.hidden=true;$('#consent').checked=false;$('.submit-box').hidden=!guest.hidden;$('#follow').hidden=true;$('#brief-output').textContent='';$('.brief-card dl')?.replaceChildren();};
  form.addEventListener('input',e=>{
    invalidate();
    if(e.target.name in tests){e.target.removeAttribute('aria-invalid');$('#error-'+e.target.name).hidden=true}
  });
  form.addEventListener('change',invalidate);
  const feedback=$('#brief-feedback'),output=$('#brief-output');
  const unsure=t('Not sure yet','لم أحدد بعد');
  const packError=$('#pack-error'),pick=$('#pick-piece')
  const custom='custom-request'
  const hasGiftOrNote=()=>packs.some(p=>p.lines.some(l=>l.id!==custom))||selected.some(id=>id!==custom)||!!value('notes')
  for(const x of ids.values())pick.add(new Option(x.name,x.id))
  let nonce=crypto.randomUUID()
  let completeOrder=false
  const storedStyle={
    colour:saved(param('finish'),Object.keys(studio.colours),'claret'),
    finish:'natural',
    size:Math.max(45,Math.min(180,Number(previous.size)||90)),
    edge:saved(param('edge'),['gold','plain'],'plain'),
    placement:saved(previous.placement,Object.keys(studio.positions),'centre')
  }
  function remember(){
    if(completeOrder)return true
    const state={...design?.values()||storedStyle,mode:mode(),track:value('track'),units:{},kit:kit.value,
      occasion:Object.keys(occasions).find(k=>occasions[k]===value('occasion'))||'',
      swap:$('#alternatives select')?.value,
      gift:proofs?.state().gift||previous.gift,proofInk:proofs?.state().format||previous.proofInk,
      single:proofs?.state().piece||previous.single,view:proofs?.state().index??previous.view}
    for(const k of ['quantity','low','high'])state[k]=numeric(value(k))
    for(const id of selected)state.units[id]=numeric(per[id]??1)
    try{sessionStorage.setItem(keyChoices,JSON.stringify(state));return true}catch{return false}
  }
  function beforeLeaving(){
    if(completeOrder)return true
    const personal=packs.some(p=>p.file||p.note||p.name||p.print||p.cardText)||refFile||refBusy||design?.has()||['name','contact','company','website','notes','date'].some(value)||(value('occasion')&&!Object.values(occasions).includes(value('occasion')))
    if((personal||separateLogo||city.value)&&!confirm(t('This tab keeps your draft when storage is available. Name, company and contact details will clear. Continue?','تبقى المسودة في علامة التبويب هذه إذا كان التخزين متاحًا. سيُحذف الاسم والشركة وبيانات التواصل. هل تريد المتابعة؟')))return false
    if(!remember())return confirm(t('Storage is unavailable. Your choices may be lost. Continue?','التخزين غير متاح وقد تفقد اختياراتك. هل تريد المتابعة؟'))
    try{sessionStorage.setItem('papillon-return','1')}catch{}
    return true
  }
  let returning=false
  try{returning=sessionStorage.getItem('papillon-return')==='1';sessionStorage.removeItem('papillon-return')}catch{}
  if(returning&&!param('finish')&&previous.colour)storedStyle.colour=saved(previous.colour,Object.keys(studio.colours),storedStyle.colour)
  if(returning&&previous.track)field('track').value=saved(previous.track,['both','corporate','celebrations'],field('track').value)
  window.addEventListener('pagehide',remember,true)

  const account=$('#account-note'),guest=$('#guest-action')
  let receipt=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
  const receiptKey='papillon-guest-tracker'
  try{
    const existing=repeat?null:sessionStorage.getItem(receiptKey)
    if(/^[a-f0-9]{64}$/.test(existing||''))receipt=existing
  }catch{}
  const fax=node('input');fax.type='text';fax.tabIndex=-1;fax.autocomplete='off';fax.name='fax';fax.className='empty-check';fax.setAttribute('aria-hidden','true');form.append(fax)
  function access(out){
    account.textContent=t('Send your request and artwork here without an account. No payment now.','أرسل طلبك وملفاتك هنا دون حساب أو دفع الآن.')
    guest.hidden=true;$('.submit-box').hidden=false
    if(!out&&window.leaveEmail)leaveEmail(account)
  }
  const submitLabel=t('Request a quote · No payment now','اطلب عرض سعر · لا دفع الآن')
  $('.save-order').textContent=submitLabel
  access(true)
  const lines=()=>selected.map(id=>({id,units:Number(digits(String(per[id]??1)))}))
  const qty=()=>Number(digits(value('quantity')))
  function totals(){
    reconcile()
    for(const k of ['quantity','low','high']){
      const visible=mode()===(k==='quantity'?'exact':'range')
      field(k).parentElement.hidden=!visible;field(k).disabled=!visible;field(k).required=visible
    }
    const company=value('track')==='corporate'
    field('company').required=company;field('website').type='text'
    for(const k of ['company','website'])field(k).parentElement.hidden=value('track')==='celebrations'
    const current=lines()
    const amount=current.every(l=>Number.isInteger(l.units)&&l.units>0&&l.units<=1000)?current.reduce((v,l)=>v+l.units,0):0
    const complete=mode()==='unknown'||(mode()==='exact'?validCount(value('quantity')):validCount(value('low'))&&validCount(value('high'))&&+digits(value('low'))<+digits(value('high')))
    $('.bundle-totals').textContent=complete&&amount?packLabel(quantityData())+' × '+number(amount)+t(' units per pack',' قطعة في العلبة')+(mode()==='exact'?' = '+number(qty()*amount):''):t('Choose pieces and a pack count.','اختر القطع وعدد العلب.')
    $('#consent').checked=false;$('.submit-box').hidden=!guest.hidden;$('#follow').hidden=true;packError.textContent=''
  }
  refresh=totals
  form.addEventListener('input',totals);form.addEventListener('change',totals)
  const studioPanel=$('#studio'),extra=$('#extras')
  const kit=$('#kit')
  for(const [key,[name]] of Object.entries(kits))kit.add(new Option(name,key))
  kit.value=Object.hasOwn(kits,param('kit'))?param('kit'):param('track')==='celebrations'?'table':'executive'
  if((returning||!param('kit'))&&Object.hasOwn(kits,previous.kit))kit.value=previous.kit
  let design,proofs
  for(const a of all('a[href="#inquiry-section"],a[href="#inquiry-form"]'))a.addEventListener('click',()=>{studioPanel.open=false})
  
  const next=node('p',t('Papillon checks availability and sends a quote. You approve a production proof before printing.','نراجع التوافر ونرسل عرض السعر. تبدأ الطباعة بعد موافقتك على التصميم النهائي.'),'next-step')
  $('#review-title').after(next)
  // The catalogue is shared by the set composer and the loose-piece drawer.
  const button=(name,fn,cl='')=>{const b=node('button',name,cl);b.type='button';b.onclick=fn;return b}
  function browse(excluded,choose,sets=false){
    const dialog=node('dialog','','library'),bar=node('div','','lib-head'),list=node('div','','lib-list'),search=node('input')
    search.type='search';search.placeholder=sets?t('Search sets','ابحث عن طقم'):t('Search all pieces','ابحث عن أي قطعة')
    search.setAttribute('aria-label',search.placeholder)
    const heading=node('h2',sets?t('Choose a set','اختر طقم'):t('Choose a piece','اختر قطعة'))
    dialog.setAttribute('aria-label',heading.textContent)
    bar.append(heading,button(t('Close','إغلاق'),()=>dialog.close()),search)
    dialog.append(bar,list);document.body.append(dialog)
    function show(){
      list.replaceChildren()
      for(const item of sets?Object.entries(kits).map(([id,[name,group]])=>({id,name,pic:ids.get(group[0]).pic,group})):items){
        if(excluded.includes(item.id)||!JSON.stringify(item).toLowerCase().includes(search.value.toLowerCase().trim()))continue
        const b=button('',()=>{dialog.close();choose(item.id)})
        const img=picture(item.group?.[0]||item.id);img.loading='lazy'
        if(item.group)img.src=thumbnail(kitPhoto(item.id))
        b.append(img,node('strong',item.name),node('small',item.group?item.group.map(id=>ids.get(id).name).join(' · '):!item.pic?t('Made to order','يُصنع حسب الطلب'):t('Add piece +','أضف القطعة +')))
        list.append(b)
      }
      if(!list.childElementCount)list.append(node('p',t('No more matches.','لا توجد نتائج أخرى.')))
    }
    search.oninput=show;show();dialog.onclose=()=>dialog.remove();dialog.showModal()
  }
  function chips(select,kind){
    const group=node('div','','chipset '+kind)
    for(const option of select.options){
      const b=button(option.text,()=>{select.value=option.value;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));mark()})
      b.dataset.key=option.value;b.setAttribute('aria-label',option.text)
      if(kind==='pigment')b.style.setProperty('--pigment',studio.colours[option.value][0])
      group.append(b)
    }
    function mark(){for(const b of group.children)b.setAttribute('aria-pressed',b.dataset.key===select.value)}
    mark();select.hidden=true;select.parentElement.after(group);return group
  }
  function configureCard(box,p,contents,style,panel,body){
    const choose=contents.querySelector('select')
    choose.hidden=true
    contents.append(button(t('+ Add from catalogue','＋ أضف من الكتالوج'),()=>browse(p.lines.map(l=>l.id),id=>{choose.value=id;choose.onchange()}),'all-pieces'))

    const area=node('div','','layout-controls')
    area.append(panel);style.replaceChildren(node('summary',t('Box colours & logo layout','ألوان العلبة وتوزيع الشعار')),area)
    const layout=node('select')
    for(const [key,name] of Object.entries(studio.positions))layout.add(new Option(name,key))
    layout.value=p.placement;layout.oninput=()=>{p.placement=layout.value;touch()}
    const label=node('label',t('Logo layout','توزيع الشعار'));label.append(layout);panel.append(label)
    const colour=panel.querySelector('.pack-colour')
    colour.onchange=()=>{p.colour=colour.value;const base=p.parts?.box||p.parts?.[p.place];if(base)base.colour=p.colour;touch()}
    chips(colour,'pigment');chips(panel.querySelector('.pack-edge'),'trim')
    if(p.brand!=='none')chips(layout,'alignment');else label.hidden=true
    const c=node('canvas'),wrap=node('div','','render-card')
    c.width=1080;c.height=620
    const draw=()=>{
      const onLid=p.place==='lid'&&p.brand!=='none'
      wrap.hidden=!onLid
      if(onLid)window.lidStudy(c,p,p.url)
    }
    draw()
    const save=button(t('Save image ↓','نزّل الصورة ↓'),()=>{const a=node('a');a.download='Papillon-layout.png';a.href=c.toDataURL();a.click()})
    wrap.append(c,save)
    const msg=node('small',t('Packaging concept. Papillon confirms the material, colour and print area before production.','تصوّر للتغليف. نؤكد الخامة واللون ومساحة الطباعة قبل التنفيذ.'))
    area.prepend(wrap,msg)
    box.addEventListener('input',draw)
    box.addEventListener('change',draw)
    if(p.url&&p.place==='lid')style.open=true
  }

  const stack=node('section','','pack-stack')
  $('#pack-contents').before(stack)
  changedDraftFiles=saveDraftFiles
  const touch=()=>{invalidate();persist();if(readyDraft)updateDraft()}
  async function attach(p,file,img){
    const token=crypto.randomUUID();p.pending=token;touch()
    try{
     const data=await studio.blob(await studio.raster(file,620))
     if(p.pending!==token)return
     if(p.url)URL.revokeObjectURL(p.url)
     p.file=data;p.url=URL.createObjectURL(data);img.src=p.url;img.hidden=false
    }catch{alert(studio.error)}finally{if(p.pending===token)p.pending=null;saveDraftFiles()}
  }
  displayPacks=()=>{
    totals()
    stack.replaceChildren()
    const solo=packs.length&&!selected.length
    for(const el of [$('#pack-count'),$('#pack-count').previousElementSibling,$('.bundle-totals')])el.hidden=!!solo
    const jump=$('.brief-path a[href="#pack-count"]')||$('.brief-path a[data-pack-jump]')
    if(jump){jump.dataset.packJump='1';jump.href=solo?'#first-set':'#pack-count'}
    $('#pack-contents h3').textContent=t('Individual pieces','قطع منفردة')
    $('#pack-contents h3+p').textContent=t('Loose items share a separate pack count.','للقطع المنفردة عدد علب مستقل.')
    if(!packs.length)return
    stack.append(node('h3',t('Your sets','أطقمك')));stack.firstChild.append(warning())
    packs.forEach((p,i)=>{
      const box=node('article','','pack-sheet'),head=node('div','','pack-head'),body=node('div','','pack-config')
      const action=(host,txt,fn)=>{const b=node('button',txt);b.type='button';b.onclick=fn;host.append(b);return b}
      const input=(host,label,key,values)=>{
        const l=node('label',label),f=node(values?'select':'input');f.className='pack-'+key
        if(values)for(const v of values)f.add(new Option(options[v]||ids.get(v)?.name,v))
        f.value=p[key]||'';f.maxLength=key==='note'?320:70
        f.oninput=()=>{p[key]=f.value;touch()}
        l.append(f);host.append(l);return f
      }
      const packPhoto=picture(p.lines[0].id)
      if(Object.hasOwn(setPhoto,p.key))packPhoto.src=thumbnail(kitPhoto(p.key))
      head.append(packPhoto)
      const name=input(head,t('Set name','اسم الطقم'),'name');name.value=title(p)
      const qty=input(head,t('Quantity','الكمية'),'qty');qty.inputMode='numeric';qty.placeholder=t('TBC','لاحقاً');qty.maxLength=7
      qty.oninput=()=>{p.qty=digits(qty.value);touch()}
      const countControl=node('div','','qty-picker')
      const qtyLabel=qty.parentElement
      const delta=d=>{qty.value=String(Math.min(1000000,Math.max(1,(Number(digits(qty.value))||0)+d)));qty.dispatchEvent(new Event('input',{bubbles:true}))}
      const dec=button('−',()=>delta(-1)),inc=button('+',()=>delta(1))
      dec.setAttribute('aria-label',t('One fewer set','أنقص طقمًا'));inc.setAttribute('aria-label',t('One more set','أضف طقمًا'))

      qty.id='set-amount-'+i;qtyLabel.htmlFor=qty.id
      const qtyPanel=node('div','','qty-panel')
      qtyLabel.replaceWith(qtyPanel);qtyPanel.append(qtyLabel,countControl)
      countControl.append(dec,qty,inc)
      if(i===0)box.id='first-set'
      box.append(head,node('p','','pack-result'))
      qtyLabel.firstChild.textContent=t('How many sets?','عدد الأطقم؟')
      qty.placeholder=t('Confirm later','نؤكد لاحقًا')
      const missing=node('p','','restore-note')
      function updateMissing(){
       const needed=[p.insert!=='off'&&p.missing?.card&&!p.cardText&&!p.cardLater?t('card message','رسالة بطاقة الإهداء'):'',p.missing?.logo&&!p.file&&p.brand!=='none'?t('logo','الشعار'):'',p.missing?.note&&!p.note?t('instructions','التعليمات'):'',p.missing?.print&&!p.print&&p.brand==='both'?t('printed name','الاسم المطبوع'):'',p.missing?.name&&!p.name?t('set name','اسم الطقم'):''].filter(Boolean)
       missing.hidden=!needed.length;missing.textContent=t('Add again after leaving this page · ','أضف من جديد بعد مغادرة الصفحة · ')+needed.join(' · ')
      }
      updateMissing();box.append(missing);box.addEventListener('input',updateMissing)
      const description=node('p',p.key==='welcome'?t('Packed in a tote. Ask us about a separate box.','التغليف في حقيبة. يمكنك طلب علبة منفصلة.'):['office','executive','ramadan'].includes(p.key)?t('Box included in the proposal. Contents can change. We confirm fit, branding and finish with the quote.','يشمل الاقتراح العلبة. يمكنك تبديل القطع، ونؤكد المقاس والطباعة والتشطيب في عرض السعر.'):t('Packaging and print options confirmed with the quote.','نؤكد التغليف والطباعة في عرض السعر.'))
      box.append(description)
      const contents=node('div','','pack-items')
      for(const line of p.lines){
        const row=node('div'),f=node('input')
        f.value=line.units;f.inputMode='numeric';f.maxLength=4;f.setAttribute('aria-label',ids.get(line.id).name)
        f.oninput=()=>{line.units=digits(f.value);touch()}
        row.append(picture(line.id),node('span',ids.get(line.id).name),f)
        const remove=action(row,'×',()=>{const rowIndex=p.lines.indexOf(line);p.lines=p.lines.filter(l=>l!==line);if(p.place===line.id)p.place='lid';touch();displayPacks();stack.children[i+1].querySelectorAll('.pack-items input')[Math.min(rowIndex,p.lines.length-1)].focus()})
        remove.disabled=p.lines.length===1
        remove.setAttribute('aria-label',t('Remove ','احذف ')+ids.get(line.id).name+t(' from ',' من ')+title(p))
        contents.append(row)
      }
      const add=node('select');add.add(new Option(t('+ Add a piece','＋ أضف قطعة'),''));add.setAttribute('aria-label',add.options[0].text)
      for(const item of items)if(!p.lines.some(l=>l.id===item.id))add.add(new Option(item.name,item.id))
      add.onchange=()=>{if(add.value){p.lines.push({id:add.value,units:1});touch();displayPacks()}}
      contents.append(add);box.append(contents)
      const brand=input(body,t('Branding','الطباعة'),'brand',['logo','both','none'])
      const place=input(body,t('Placement request','مكان الطباعة المطلوب'),'place',['lid','sleeve','tag',...p.lines.map(l=>l.id)])
      const printed=input(body,t('Name to print','الاسم المطبوع'),'print')
      const art=node('label',t('Set logo','شعار الطقم')),img=node('img'),upload=node('input')
      upload.type='file';upload.accept='image/png,image/jpeg,image/webp';img.hidden=!p.url;if(p.url)img.src=p.url
      upload.onchange=async()=>{if(upload.files.length){await attach(p,upload.files[0],img);displayPacks()}}
      art.className='pack-art';art.append(img,node('span',p.url?t('Replace logo','غيّر الشعار'):t('Upload logo · PNG, JPG, WebP','ارفع الشعار · PNG، JPG، WebP')),upload);body.append(art)
      if(p.file&&p.brand!=='none')action(body,t('Remove logo','إزالة الشعار'),()=>{URL.revokeObjectURL(p.url);delete p.file;delete p.url;if(p.missing)p.missing.logo=false;touch();saveDraftFiles();displayPacks()})
      brand.onchange=()=>{p.brand=brand.value;touch();displayPacks()}
      art.hidden=place.parentElement.hidden=p.brand==='none';printed.parentElement.hidden=p.brand!=='both'
      const insert=input(body,t('Printed card','بطاقة إهداء مطبوعة'),'insert',['off','shared','numbered'])
      const stationery=node('div','','stationery'),copy=node('textarea','','card-copy'),later=node('input'),caption=node('label',t('Message to print on the card','الرسالة التي ستُطبع على البطاقة')),defer=node('label','','card-later'),meter=node('small')
      copy.dir='auto';copy.rows=3;copy.maxLength=320;copy.value=p.cardText||''
      copy.id='card-copy-'+i;caption.htmlFor=copy.id;copy.placeholder=t('Enter the exact wording, including the signature.','اكتب الرسالة والتوقيع كما تريد ظهورهما على البطاقة.')
      later.type='checkbox';later.checked=!!p.cardLater;later.className='supply-later'
      defer.append(later,node('span',t('I’ll supply the text before proofing','سأرسل النص قبل معاينة التصميم النهائي')))
      stationery.append(caption,copy,meter,defer);body.append(stationery)
      const refreshCard=()=>{
        stationery.hidden=p.insert==='off';copy.disabled=later.checked;copy.required=!later.checked&&!stationery.hidden
        meter.textContent=later.checked?t('The quote can proceed. Printing waits for your message and approval.','يمكنك طلب عرض سعر الآن. تبدأ الطباعة بعد إرسال الرسالة وموافقتك على التصميم.'):number(copy.value.length)+' / '+number(320)
      }
      insert.onchange=()=>{p.insert=insert.value;refreshCard();touch()}
      copy.oninput=()=>{p.cardText=copy.value;refreshCard();touch()}
      later.onchange=()=>{p.cardLater=later.checked;refreshCard();touch();updateMissing();stationery.querySelector('.flow-error')?.remove()}
      refreshCard()
      input(body,t('Packing instructions (optional)','تعليمات التغليف (اختياري)'),'note')
      const style=node('details','','pack-style')
      style.append(node('summary',t('Finish preferences','اختيارات التشطيب')+' · '+studio.colours[p.colour][1]))
      const panel=node('div','','pack-config')
      Object.assign(options,Object.fromEntries(Object.entries(studio.colours).map(([k,v])=>[k,v[1]])),studio.finishes,{plain:t('Plain','سادة')})
      const colour=input(panel,t('Colour','اللون'),'colour',[...new Set([...palette,p.colour])])
      colour.onchange=()=>{p.colour=colour.value;const base=p.parts?.box||p.parts?.[p.place];if(base)base.colour=p.colour;touch();displayPacks();stack.querySelectorAll('.pack-style')[i].open=true}
      if(p.brand!=='none')input(panel,t('Mockup ink','لون الطباعة'),'finish',Object.keys(studio.finishes))
      input(panel,t('Border','الإطار'),'edge',['plain','gold'])
      for(const [id,s] of Object.entries(p.parts||{})){
       if(id!=='box'&&!p.lines.some(l=>l.id===id)){delete p.parts[id];continue}
       if(id==='box'||(!p.parts.box&&id===p.place))continue
       const row=node('label',ids.get(id)?.name||t('Box','العلبة')),sel=node('select')
       for(const k of palette)sel.add(new Option(studio.colours[k][1],k,false,k===s.colour))
       sel.onchange=()=>{s.colour=sel.value;touch()};row.append(sel);panel.append(row)
      }
      style.append(panel,node('small',t('Visual preferences only. We confirm materials and print with the quote.','خيارات أولية. نؤكد الخامات والطباعة في عرض السعر.')))
      box.append(body,style);configureCard(box,p,contents,style,panel,body)
      const links=node('div','','pack-links')
      action(links,t('Duplicate set','كرّر الطقم'),()=>{if(packs.length>=10)return;const copy={...p,draftID:crypto.randomUUID(),parts:structuredClone(p.parts||{}),lines:p.lines.map(x=>({...x})),pending:null};if(copy.file)copy.url=URL.createObjectURL(copy.file);packs.push(copy);touch();saveDraftFiles();sync();displayPacks()})
      action(links,t('Remove set','احذف الطقم'),()=>{discard(i);invalidate()})
      box.append(links);stack.append(box)
    })
  }
  function addDesign(key,group,view){
    if(completeOrder||busy)return
    if(!group.length)return
    const p=insertPack(key,group,view?design.values():configForQuote());if(!p)return
    if(blank21&&!view){p.name=t('Custom set','طقم مخصص');p.key='custom'}
    if(view){if(key==='ramadan')p.colour='pine';p.place=['lid','lid',group[0],'sleeve','tag'][view.index];p.finish=view.format==='auto'?'natural':view.format}
    if(design.has()){
     const data=design.art().toDataURL().split(',')[1]
     p.file=new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/png'});p.url=URL.createObjectURL(p.file)
    }

    touch();saveDraftFiles();sync();displayPacks()
    try{sessionStorage.removeItem('studio19')}catch{};design.clear();resetDesign();setupView(true)
    studioPanel.open=false;proofPanel.open=false
    history.replaceState(null,'',location.pathname+location.search+'#inquiry-section')
    locales()
    if(studioHandoff)studioHandoff();else go(1)
  }
  let studioHandoff
  displayPacks()
  const proofPanel=$('#proofs')
  function openProofs(){
    init()
    if(proofs)return
    proofs=window.installProofs($('#proof-content'),design,(key,one,label,view,ink)=>{
      const group=key==='ramadan'?kits.ramadan[1]:key==='chocolate'?['corporate-chocolate-grid']:key==='single'?[one]:kits.executive[1]
      if(proofPanel.dataset.compare==='yes'){
        const format=proofs.state().format
        const ink=$('.tone3');ink.value=format==='auto'?'natural':format;ink.onchange()
        proofPanel.open=false;studioPanel.scrollIntoView();return
      }
      addDesign(key,group,proofs.state())
    })

    const requested=(returning&&previous.gift)||param('gift')||kit.value
    const settings=requested===previous.gift?{...previous}:{}
    if(requested==='single'&&!returning&&param('piece')){
      settings.single=param('piece')
      settings.view=0
    }
    if(param('view')==='sleeve')settings.view=3
    proofs.view(['executive','ramadan','chocolate','single'].includes(requested)?requested:'single',settings)
  }
  proofPanel.ontoggle=()=>{
    if(!proofPanel.open&&proofPanel.dataset.compare==='yes'){
      delete proofPanel.dataset.compare
      if($('.pick-proof'))$('.pick-proof').textContent=t('Add to quote','أضف لطلب عرض السعر')
    }
    if(proofPanel.open)openProofs()
    else if(location.hash==='#proofs'){
      history.replaceState(null,'',location.pathname+location.search+'#studio');locales()
    }
  }
  const swaps={welcome:['charging-cable','power-bank','card-holder'],ramadan:['corporate-chocolate-grid','notebook','boxed-pens'],table:['satin-bow-tulle-favour','full-table','custom-request']}
  let blank21=false
  async function restoreStudioFile(){
    const d=$('#designer'),input=d?.querySelector('.file3');if(!input||!studioFile||input.files.length||studioSettings?.kit!==kit.value)return
    const data=new DataTransfer();data.items.add(new File([studioFile],studioSettings.name||'Artwork.png',{type:studioFile.type}));input.files=data.files
    for(const [selector,key] of [['.cut3','cut'],['.tolerance3','tolerance']]){
      const node=d.querySelector(selector);if(node&&studioSettings[key]!=null)node.value=studioSettings[key]
    }
    await input.onchange()
  }
  let setupResume=()=>{},pieces=[],setupView=()=>{},configForQuote=()=>design.values()
  function inspect(){
    blank21=false;pieces=kits[kit.value][1].slice()
    renderPieces()
    if(design){resetDesign();setupView(true)}
  }
  function resetDesign(){
    const d=$('#designer')
    d.querySelector('.rim-choice').value='plain';d.querySelector('.placement3').value='centre'
    d.querySelector('.tone3').value='natural';d.querySelector('.size3').value=90
    d.querySelector('[data-ink=claret]').click()
    d.querySelector('.tone3').onchange()
    d.querySelectorAll('.chipset button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===(b.closest('.trim')?'plain':'centre')))
  }
  function renderPieces(){
    const host=$('#alternatives')
    host.replaceChildren()
    $('#composition').textContent=t('Inside this set','محتويات الطقم')+' · '+number(pieces.length)
    for(const id of pieces){
      const row=node('div','','inside-row')
      const remove=button('×',()=>{pieces=pieces.filter(k=>k!==id);renderPieces()})
      remove.setAttribute('aria-label',t('Remove ','احذف ')+ids.get(id).name)
      row.append(picture(id),node('span',ids.get(id).name),remove);host.append(row)
    }
    host.append(button(t('+ Choose from full catalogue','＋ اختر من الكتالوج كله'),()=>browse(pieces,id=>{pieces.push(id);renderPieces()}),'all-pieces'))
    $('#apply-kit').disabled=!pieces.length;$('#designer').dispatchEvent(new Event('inventory'))
    $('#preset-note').textContent=t('One set · Change quantities before requesting a quote. No payment now.','طقم واحد. حدّد العدد قبل طلب عرض السعر. لا دفع الآن.')
  }
  // Use the same controls and artwork state in the visual studio and the brief.
  function furnish(){
    const make=(tag,cls,text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n}
    const desk=$('#designer'),panel=$('.designfields'),model=$('.modelzone'),body=$('.builder-body')
    const layout=make('section','workshop'),settings=make('div','work-options')
    const head=$('.kit-head'),kitRow=$('.kit-row'),picker=make('div','kit-pictures'),swatches=$('.inks')
    body.insertBefore(layout,head)
    layout.append(desk)
    desk.append(settings)
    settings.append(head,kitRow,$('#alternatives'),panel)
    kitRow.querySelector('.micro').textContent=t('Choose a set','اختر طقم')
    kitRow.firstElementChild.append(picker)
    picker.setAttribute('role','group');picker.setAttribute('aria-label',kit.getAttribute('aria-label'))
    for(const [id,[title]] of Object.entries(kits)){
      const b=make('button','set-look'),img=new Image()
      b.type='button';b.dataset.preset=id;b.setAttribute('aria-label',title);b.title=title
      img.alt='';img.loading='lazy';img.decoding='async';img.src=thumbnail(kitPhoto(id))
      b.append(img,make('span','',title));picker.append(b)
      b.onclick=()=>{kit.value=id;kit.dispatchEvent(new Event('change',{bubbles:true}))}
    }
    const markSet=()=>{
      for(const b of picker.children)b.setAttribute('aria-pressed',String(b.dataset.preset===kit.value))
      const view=({executive:'executive',ramadan:'ramadan',office:'single'})[kit.value]
      if(view&&!proofPanel.open&&proofs)proofs.view(view)
    }
    kit.addEventListener('change',markSet);markSet()
    const label=make('div','colour-label',t('Colour','اللون'))
    label.append(swatches.querySelector('output'))
    model.querySelector('.bench').after(label,swatches)
    model.querySelector('.ref-line').before($('.lid-options'))
    const file=$('.file3'),upload=file.parentElement
    upload.className='art-drop'
    upload.firstChild.remove()
    const lines=make('span','file-names'),filename=make('b',''),icon=make('span','file-icon')
    lines.append(filename,make('small','',t('PNG, JPG or WebP · 8 MB','PNG، JPG أو WebP · 8 ميغابايت')))
    upload.prepend(icon,lines);upload.before(warning())
    const options=$('.pair3'),note=$('.note3')
    const showFile=()=>{
      const chosen=file.files[0]
      filename.textContent=chosen?.name||t('Add your logo','أضف شعارك')
      options.hidden=note.hidden=!chosen
      upload.classList.toggle('has-mark',!!chosen)
    }
    showFile();desk.addEventListener('artchange',showFile)
    const info=make('details','material-info')
    info.append(make('summary','',t('Materials & screen colours','الخامات والألوان')),panel.querySelector('.muted3'))
    panel.querySelector('h3').remove()
    const send=make('div','studio-submit')
    body.querySelector('a[href="#inquiry-section"]').remove()
    const previewToggle=make('button','preview-toggle',t('Optional · Preview a piece in 3D','اختياري · عاين قطعة بالمجسم'))
    previewToggle.type='button';previewToggle.setAttribute('aria-expanded','false')
    const detail=make('p','single-disclaimer',t('One piece shown. Illustrative only. We confirm the artwork before printing.','معاينة توضيحية لقطعة واحدة. نؤكد التصميم قبل الطباعة.'))
    model.prepend(detail)
    previewToggle.onclick=()=>{const show=desk.classList.toggle('expanded');previewToggle.setAttribute('aria-expanded',String(show));if(show&&!model.querySelector('.enter-model')?.hidden)model.querySelector('.enter-model')?.click();if(show)detail.scrollIntoView({block:'center'})}
    settings.insertBefore(previewToggle,panel)

    send.append($('#apply-kit'))
    settings.append($('#preset-note'),info,send)
    const tools=$('.viewtools')
    // Retain text labels, including the open/close state and RTL names.
    tools.setAttribute('role','group')
    tools.setAttribute('aria-label',t('3D controls','التحكم في المجسّم'))

    const capture=make('button','save-model',t('Save this preview','حفظ هذه المعاينة'))
    capture.type='button'
    const exportPanel=make('div','studio-preview-export'),exportStatus=make('p','studio-export-status');
    exportStatus.setAttribute('role','status')
    capture.onclick=async()=>{
      if(!design.valid())return
      capture.disabled=true;exportStatus.textContent=''
      const stopWait=window.papillonWait?.(exportStatus,t('Preparing preview','بنجهّز المعاينة'))||(()=>{})
      try{await design.preview.snapshot();exportStatus.textContent=t('Preview ready to download.','المعاينة جاهزة للتنزيل.')}
      catch{exportStatus.textContent=t('Could not save this view. Try again, or select the box to save its flat preview.','المعاينة دي متحفظتش. جرّب تاني أو اختار العلبة عشان تحفظ المعاينة المسطّحة.')}
      finally{stopWait();capture.disabled=false}
    }
    exportPanel.append(capture,exportStatus);tools.after(exportPanel)
    const expand=make('button','magnify-object')
    expand.innerHTML='<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/></svg>'
    expand.type='button'
    expand.setAttribute('aria-label',t('Enlarge object','كبّر القطعة'))
    const full=make('dialog','full-object'),exit=make('button','exit-full',t('Close','إغلاق'))
    full.setAttribute('aria-label',expand.getAttribute('aria-label'))
    exit.type='button';full.append(exit);model.append(full)
    const bench=model.querySelector('.bench')
    bench.querySelector('.viewpick').append(expand)
    let colourHost;expand.onclick=()=>{
      colourHost=label.parentElement;expand.hidden=true;full.append(bench,label,swatches);full.showModal();exit.focus()
    }
    exit.onclick=()=>full.close()
    const inspectLogo=make('button','inspect-logo',t('See my logo in 3D','عاين شعاري على المجسم'))
    inspectLogo.type='button'
    upload.after(inspectLogo)
    inspectLogo.onclick=()=>expand.click()
    desk.addEventListener('artchange',()=>{inspectLogo.hidden=!file.files.length})
    inspectLogo.hidden=!file.files.length
    arrange(desk,settings,head,kitRow,picker,model,panel,send,swatches,label)
    const heading=head.querySelector('h2');heading.textContent=t('Design your gift set','صمّم طقم هداياك');
    heading.className='studio-title';layout.before(heading);head.hidden=true;
    full.onclose=()=>{
      model.prepend(bench);colourHost.prepend(label,swatches);expand.hidden=false;expand.focus({preventScroll:true})
    }
  }
  function arrange(desk,settings,head,kitRow,picker,model,panel,send,swatches,label){
    desk.classList.add('expanded','tailored')
    const tabs=node('nav','','compose-tabs'),sets=node('section','','compose-sets'),colour=node('section','','compose-finish')
    const current=button('',()=>browse([],id=>{kit.value=id;kit.dispatchEvent(new Event('change'))},true),'current-kit')
    function retitle(){
      current.replaceChildren(picture(kits[kit.value][1][0]),node('strong',kits[kit.value][0]),node('span',t('Browse all ↗','كل الاختيارات ↖')))
      current.querySelector('img').src=thumbnail(kitPhoto(kit.value))
    }
    retitle();kit.addEventListener('change',retitle)
    sets.append(current,$('#composition'),$('#alternatives'))
    const lid=$('.lid-options')
    const recipes=node('div','','recipes')
    for(const [key,edge,caption] of [['ivory','plain',t('Ivory','عاجي')],['claret','gold',t('Wine & gold','عنّابي وذهبي')],['navy','plain',t('Midnight','كحلي')]]){
      const b=button(caption,()=>{
        swatches.querySelector('[data-ink='+key+']').click()
        lid.querySelector('.trim [data-key='+edge+']').click()
      })
      b.style.setProperty('--tone',studio.colours[key][0]);recipes.append(b)
    }
    colour.append(node('small',t('Suggested combinations','تنسيقات مقترحة')),recipes)
    colour.append(label,swatches,lid,node('small',t('Preview a colour family. Papillon confirms available shades and finishes before production.','اختر مجموعة الألوان. نؤكد الخامة ودرجة اللون والتشطيب بعينة فعلية.')))
    for(const b of [...swatches.querySelectorAll('button')]){
      if(!palette.includes(b.dataset.ink)){b.remove();continue}
      b.append(node('span',b.title))
    }
    chips(lid.querySelector('.rim-choice'),'trim');chips(lid.querySelector('.placement3'),'alignment')
    const pages=[sets,colour,panel]
    const compact=matchMedia('(max-width:800px)')
    tabs.setAttribute('aria-label',t('Customize this set','خصّص الطقم'))
    let activeTab=0
    const activate=i=>{activeTab=i;design.preview.frame(i);pages.forEach((el,j)=>{el.hidden=i!==j;tabs.children[j].setAttribute('aria-pressed',String(i===j))})}
    ;[t('Contents','المحتويات'),t('Finish','التشطيب'),t('Your logo','شعارك')].forEach((name,i)=>{
      const tab=button(name,()=>{
        design.preview.stopIdle();activate(i);storeStudio()
        if(compact.matches&&matchMedia('(min-height:660px)').matches){
          const settingsTop=settings.getBoundingClientRect().top
          const stageEnd=model.getBoundingClientRect().bottom
          if(settingsTop<stageEnd)window.scrollBy({top:settingsTop-stageEnd-12,behavior:'instant'})
        }
      })
      pages[i].id='by-studio-'+i;tab.setAttribute('aria-controls',pages[i].id);tabs.append(tab)
    })
    head.querySelector('h2').textContent=t('Make it yours.','بطابعك الخاص.')
    const link=button(t('Five packaging studies ↗','خمس لقطات للتغليف ↖'),()=>{
      proofPanel.open=true;openProofs();proofPanel.dataset.compare='yes'
      $('.pick-proof').textContent=t('Use logo on my set','استخدم الشعار على طقمي')
      proofs.view(kit.value==='ramadan'?'ramadan':kit.value==='chocs'?'chocolate':pieces.length===1?'single':'executive',{single:pieces[0]})
      proofPanel.scrollIntoView()
    },'angles')
    const foot=node('div','','composer-end')
    foot.append(send,$('#preset-note'),link)
    settings.replaceChildren(head,tabs,...pages,foot)
    kitRow.hidden=true;settings.append(kitRow)
    $('#apply-kit').textContent=t('Add this set to my quote','أضف هذا الطقم إلى طلب عرض السعر')
    const note=node('small',t('Preview only. Artwork is checked before production.','للمعاينة فقط. يُراجع التصميم قبل الإنتاج.'))
    const concept=node('section','','model-key')
    const keyLine=node('strong'),keyBody=node('div','','mini-inventory')
    const honest=node('span',t('Packaging and logo placement only. Contents and fit are confirmed separately.','توضح المعاينة التغليف وموضع الشعار فقط. نؤكد المحتويات والمقاس بشكل منفصل.'))
    function inventory(){
      keyLine.textContent=blank21?t('Custom set','طقم مخصص'):t('Included in this set · ','محتويات الطقم · ')+kits[kit.value][0]+(pieces.length===1?'':' · '+number(pieces.length)+t(' pieces',' قطع'))
      keyBody.replaceChildren()
      for(const id of pieces){
        const figure=node('figure'),im=picture(id)
        figure.append(im,node('figcaption',ids.get(id).name))
        keyBody.append(figure)
      }
    }
    concept.append(keyLine,honest,keyBody)
    model.append(concept);desk.addEventListener('inventory',inventory);inventory()
    const mobileDock=node('div','','studio-mobile-dock')
    model.append(mobileDock)
    const reflow=()=>{
      if(compact.matches)mobileDock.append(tabs)
      else head.after(tabs)
      // The contents summary belongs to the controls, not the sticky stage.
      foot.before(concept)
    }
    reflow()
    compact.addEventListener('change',reflow)
    addEventListener('pagehide',()=>compact.removeEventListener('change',reflow),{once:true})
    const alert=node('div','','tone-alert')
    alert.setAttribute('role','status')
    const tip=node('span'),switchTone=button('',()=>{
      const ink=panel.querySelector('.tone3')
      ink.value=switchTone.dataset.recommend;ink.onchange()
    })
    alert.append(tip,switchTone);alert.hidden=true
    panel.querySelector('.art-drop').after(alert)
    const sampler=node('canvas');sampler.width=sampler.height=32
    const ctx=sampler.getContext('2d',{willReadFrequently:true})
    const lum=(r,g,b)=>[r,g,b].reduce((v,x,i)=>v+[.2126,.7152,.0722][i]*(x<=10?x/3294.6:((x/255+.055)/1.055)**2.4),0)
    desk.addEventListener('artchange',()=>{
      alert.hidden=true
      if(!design?.has())return
      const cfg=design.values(),img=studio.tinted(design.art(),cfg.finish)
      const bg=lum(...studio.colours[cfg.colour][0].slice(1).match(/../g).map(x=>parseInt(x,16)))
      ctx.clearRect(0,0,32,32);ctx.drawImage(img,0,0,32,32)
      const pixels=ctx.getImageData(0,0,32,32).data
      let hits=0,low=0
      for(let n=0;n<pixels.length;n+=4)if(pixels[n+3]>48){
        const l=lum(...pixels.slice(n,n+3))
        hits++;if((Math.max(l,bg)+.05)/(Math.min(l,bg)+.05)<2.2)low++
      }
      if(hits&&low/hits>.55){
        switchTone.dataset.recommend=bg<.18?'white':'ink'
        tip.textContent=t('Your logo may blend into this colour.','قد لا يظهر الشعار بوضوح على هذا اللون.')
        switchTone.textContent=bg<.18?t('Try white ink','جرّب الأبيض'):t('Try black ink','جرّب الأسود')
        alert.hidden=false
      }
    })

    model.querySelector('.single-disclaimer').remove()
    for(const b of model.querySelectorAll('.rotate3,.reset3'))b.append(node('span',b.title))
    const rail=node('div','','object-rail'),stage=model.querySelector('.model-surface'),pick=model.querySelector('.viewpick select')
    const pad=node('div','','print-pad'),hint=node('small',t('Drag the logo position · shared artwork, individual finishes','حرّك موضع الشعار · نفس الشعار بتشطيب مختلف لكل قطعة'))
    const dot=node('i'),range=panel.querySelector('.size3'),sizeOut=node('span')
    pad.tabIndex=0;pad.setAttribute('role','group');pad.setAttribute('aria-label',hint.textContent)
    pad.append(dot);range.after(sizeOut);panel.querySelector('.pair3').after(hint,pad)
    const reset=button(t('Centre logo','وسّط الشعار'),()=>shift(0,0),'centre-mark');pad.after(reset)
    let active,parts={},restoring=false
    const part=()=>{const {colour,finish,size,placement,dx=0,dy=0}=design.values();return {colour,finish,size,placement,dx,dy}}
    const snapshot=()=>{if(active)parts[active]=part()}
    function shift(dx,dy){
      dx=Math.round(Math.max(-100,Math.min(100,dx)));dy=Math.round(Math.max(-100,Math.min(100,dy)))
      dot.style.left=(50+dx*.42)+'%';dot.style.top=(50+dy*.36)+'%'
      design.custom({dx,dy,parts:visual()})
    }
    function visual(){return Object.fromEntries(Object.entries(parts).map(([id,c])=>[id,{...c,hex:studio.colours[c.colour][0]}]))}
    const drag=e=>{const r=pad.getBoundingClientRect();shift(((e.clientX-r.left)/r.width-.5)*238,((e.clientY-r.top)/r.height-.5)*278)}
    pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);drag(e)}
    pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))drag(e)}
    pad.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();const {dx,dy}=part();shift(dx+(e.key==='ArrowRight'?10:e.key==='ArrowLeft'?-10:0),dy+(e.key==='ArrowDown'?10:e.key==='ArrowUp'?-10:0))}}
    function showPad(){const hide=!design.has();for(const n of [hint,pad,reset])n.hidden=hide;sizeOut.textContent=range.value+'%'}
    desk.addEventListener('artchange',showPad);showPad()
    const valid=new Set([...pick.options].map(o=>o.value))
    const toModel=k=>k==='silver-tray-roses'?'tray':k
    function choices(){
      const list=pieces.filter(k=>valid.has(toModel(k)))
      if(kits[kit.value][2]==='box'||!list.length)list.unshift('box')
      return list
    }
    function selectPart(id,initial=false){
      if(!initial)snapshot()
      active=id
      const settings=parts[id]||{colour:parts.box?.colour||'claret',finish:'natural',size:90,placement:'centre',dx:0,dy:0}
      if(!initial){
       swatches.querySelector('[data-ink="'+settings.colour+'"]')?.click()
       range.value=settings.size;$('.tone3').value=settings.finish;$('.tone3').onchange()
       $('.placement3').value=settings.placement;$('.placement3').onchange()
       for(const b of lid.querySelectorAll('.alignment button'))b.setAttribute('aria-pressed',String(b.dataset.key===settings.placement))
      }
      shift(settings.dx,settings.dy)
      design.preview.view(toModel(id))
      lid.hidden=recipes.hidden=colour.firstElementChild.hidden=!['box','ramadan-box','corporate-chocolate-grid'].includes(id)
      for(const b of rail.querySelectorAll('[data-part]'))b.setAttribute('aria-pressed',String(b.dataset.part===id))
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches)window.gsap?.fromTo(stage,{scale:.96,opacity:.7},{scale:1,opacity:1,duration:.32,overwrite:true})
    }
    const step=n=>{const list=choices();selectPart(list[(list.indexOf(active)+n+list.length)%list.length])}
    const prev=button(ar?'→':'←',()=>step(-1)),next=button(ar?'←':'→',()=>step(1))
    prev.setAttribute('aria-label',t('Previous item','القطعة السابقة'));next.setAttribute('aria-label',t('Next item','القطعة التالية'))
    model.querySelector('.bench').after(rail)
    pick.parentElement.hidden=true
    setupView=(fresh=false)=>{
      const list=choices();rail.replaceChildren();if(fresh){parts={};active=null}
      if(list.length>1)rail.append(prev)
      for(const k of list){
       const b=button('',()=>selectPart(k)),im=picture(k==='box'?'notebook':k)
       if(k==='box')im.src='/assets/desk-480.webp'
       b.dataset.part=k;b.append(im,node('span',pick.querySelector('[value="'+toModel(k)+'"]').textContent));rail.append(b)
      }
      if(list.length>1)rail.append(next)
      if(!list.includes(active))selectPart(list.find(k=>toModel(k)===kits[kit.value][2])||list[0],fresh)
      else for(const b of rail.querySelectorAll('[data-part]'))b.setAttribute('aria-pressed',String(b.dataset.part===active))
      link.hidden=!['ramadan','executive','pen','book','chocs'].includes(kit.value)
    }
    desk.addEventListener('inventory',()=>setupView())
    configForQuote=()=>{
      snapshot()
      const list=choices(),primary=list[0],v=design.values()
      return {...(parts[primary]||part()),edge:v.edge,place:primary==='box'?'lid':primary,parts:Object.fromEntries(Object.entries(parts).filter(([k])=>list.includes(k)))}
    }
    function storeStudio(){
      if(document.querySelector(".start21")||restoring||!active||!studioPanel.open||proofPanel.open)return
      snapshot()
      try{sessionStorage.setItem('studio19',JSON.stringify({blank21,kit:kit.value,active,activeTab,parts,pieces,edge:design.values().edge}))}catch{}
    }
    desk.addEventListener('artchange',()=>{
      if(restoring||!readyDraft||leavingDraft)return
      storeStudio()
      const file=$('.file3').files[0]
      if(design?.has()&&file){
        const settings={kit:kit.value,name:file.name,cut:$('.cut3').value,tolerance:$('.tolerance3').value}
        if(studioFile!==file||JSON.stringify(settings)!==JSON.stringify(studioSettings)){studioFile=file;studioSettings=settings;saveDraftFiles()}
      }else if(!file&&studioFile&&studioSettings?.kit===kit.value){studioFile=null;studioSettings=null;saveDraftFiles()}
    })
    addEventListener('visibilitychange',()=>{if(document.hidden)storeStudio()})
    setupResume=()=>{
      if(param('gift')||param('finish')||location.hash!=='#studio')return
      try{
        const draft=JSON.parse(sessionStorage.getItem('studio19'))
        if(!draft||!Object.hasOwn(kits,draft.kit)||!draft.pieces.every(k=>ids.has(k))||(param('kit')&&param('kit')!==draft.kit))return
        restoring=true;kit.value=draft.kit;kit.dispatchEvent(new Event('change'))
        blank21=!!draft.blank21;pieces=safe(draft.pieces);renderPieces()
        if(blank21)$('.current-kit strong').textContent=t('Custom set','طقم مخصص')
        parts=draft.parts;active=null
        if(choices().includes(draft.active))selectPart(draft.active)
        if(draft.edge==='gold')lid.querySelector('.trim [data-key=gold]').click()
        if([0,1,2].includes(draft.activeTab))activate(draft.activeTab)
        if(readyDraft)restoreStudioFile().catch(invalidStorage)
      }catch{}finally{restoring=false}
    }
    activate(0)
  }

  function init(){
    if(!design){
     design=studio.designer($('#designer'),invalidate,storedStyle)
     furnish()
     setupView(true)
     const firstStudio=location.hash==='#studio'&&!param('kit')&&!param('gift')&&!param('finish')&&!param('track')
     {
       const start=node('div','','stage-presets')
       const workshop=$('.workshop'), host=$('.compose-sets')
       const actionRow=node('div','','stage-resume')
       const presetRows=node('div','','stage-preset-grid')
       start.append(node('h3',t('Start from a set','ابدأ بطقم')),presetRows,actionRow)
       let resume=false
       try{resume=!!JSON.parse(sessionStorage.getItem('studio19'))?.pieces?.length}catch{}
       if(resume)actionRow.append(button(t('Resume saved design','تابع التصميم المحفوظ'),()=>{setupResume();actionRow.firstElementChild?.focus()}))
       for(const k of ['office','ramadan','welcome','executive']){
         const b=button('',()=>{kit.value=k;kit.dispatchEvent(new Event('change',{bubbles:true}))})
         b.setAttribute('aria-label',kits[k][0]);b.dataset.quickPreset=k
         const pic=picture(kits[k][1][0]);pic.src=thumbnail(kitPhoto(k));pic.srcset=pic.src+' 176w,'+kitPhoto(k)+' 400w';pic.sizes='(max-width:760px) 29vw, 190px'
         pic.loading='lazy';pic.width=360;pic.height=240
         b.append(pic,node('strong',kits[k][0]),node('span',k==='ramadan'?t('Commission detail','تفصيل من عمل منفّذ'):t('Design concept','تصوّر تصميمي'),'visual-source'));presetRows.append(b)
       }
       const selectedPreset=()=>presetRows.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(!blank21&&b.dataset.quickPreset===kit.value)))
       kit.addEventListener('change',selectedPreset);selectedPreset()
       actionRow.append(button(t('Start with an empty box','ابدأ بعلبة فارغة'),()=>{
          kit.value='executive';kit.dispatchEvent(new Event('change',{bubbles:true}));blank21=true;pieces=[];renderPieces();selectedPreset()
          $('.current-kit strong').textContent=t('Custom set','طقم مخصص')
          $('.all-pieces').click()
       }))
       host.prepend(start);workshop.hidden=false
       if(!firstStudio){setupResume();selectedPreset()}
     }
    }
  }
  function reveal(){
    if(location.hash==='#proofs'){
      studioPanel.open=proofPanel.open=true;openProofs()
      requestAnimationFrame(()=>proofPanel.scrollIntoView({block:'start',behavior:'instant'}))
    }
    if(location.hash==='#studio'){studioPanel.open=true;proofPanel.open=false;init();requestAnimationFrame(()=>studioPanel.scrollIntoView({block:'start'}))}
    if(location.hash==='#field-notes'||param('custom')==='1')extra.open=true
  }
  studioPanel.ontoggle=()=>{if(studioPanel.open)init()}
  all('a[href="#proofs"]').forEach(a=>a.addEventListener('click',()=>{
    studioPanel.open=proofPanel.open=true;openProofs()
    if(location.hash==='#proofs')reveal()
  }))
  kit.onchange=inspect;inspect()
  $('#apply-kit').onclick=()=>{
    if(design.valid())addDesign(kit.value,pieces)
  }
  addEventListener('hashchange',reveal);reveal();document.querySelectorAll('a[href="#studio"]').forEach(a=>a.addEventListener('click',()=>{studioPanel.open=true;init()}))

  if(!bulk&&Object.hasOwn(kits,param('set'))){
    const which=param('set')
    insertPack(which,kits[which][1])
    url.searchParams.delete('set');history.replaceState(null,'',url);locales()
    sync()
    requestAnimationFrame(()=>stack.lastChild?.scrollIntoView())
  }
  if(bulk||param('custom')==='1'){selected=bulk?[custom]:safe([...selected,custom]);save();sync()}
  $('#add-piece').onclick=()=>{
    const k=pick.value
    if(selected.includes(k))per[k]=String(Math.min(1000,(Number(digits(String(per[k]??1)))||0)+1))
    else selected.push(k)
    save();sync();invalidate();if(design&&['notebook','boxed-pens','ramadan-box','charging-cable','power-bank','award','corporate-chocolate-grid','tote'].includes(k))design.preview.view(k);totals()
  }
  totals()
  function quantityData(){return {mode:mode(),quantity:mode()==='exact'?qty():null,low:mode()==='range'?+digits(value('low')):null,high:mode()==='range'?+digits(value('high')):null}}
  function snapshot(){
    return {delivery:method.value,city:method.value==='city'?city.value.trim():'',...(bulk?{bulk:true,destinations:method.value==='split'?readDestinations().map(({place,quantity})=>({place,quantity:+digits(quantity)})):[]}:null),lang:ar?'ar':'en',...Object.fromEntries(['track','name','company','website','occasion','notes'].map(k=>[k,value(k)])),date:digits(value('date')),contact:digits(value('contact')),...quantityData(),lines:lines(),...(design?.values()||storedStyle),...(value('track')==='celebrations'?{company:'',website:''}:{})}
  }
  function reviewDraft(){
    const draft=snapshot()
    if(packs.length){
     draft.packs=packs.map((p,i)=>({...p,cardLater:p.insert!=='off'&&!!p.cardLater,cardText:p.insert!=='off'&&!p.cardLater?(p.cardText||'').trim():'',file:undefined,url:undefined,pending:undefined,name:title(p),print:p.brand==='both'?p.print:'',qty:p.qty?+p.qty:null,lines:p.lines.map(l=>({...l,units:+l.units})),art:!!p.file&&p.brand!=='none'}))
     if(!selected.length)Object.assign(draft,{mode:'unknown',low:null,high:null,quantity:null})
    }
    return draft
  }
  let draft,busy=false
  function prepareReview(){
    invalidate();$('.flow-error')?.remove()
    for(const [i,p] of packs.entries()){
      const box=stack.children[i+1]
      function problem(f,msg){
        const e=node('p',msg,'pack-error')
        e.setAttribute('role','alert');e.id='pack-error-'+i
        box.querySelector('.pack-error')?.remove()
        box.append(e);f.setAttribute('aria-invalid','true');f.setAttribute('aria-describedby',e.id)
        f.addEventListener('input',()=>{e.remove();f.removeAttribute('aria-invalid');f.removeAttribute('aria-describedby')},{once:true})
        f.focus();f.scrollIntoView({block:'center'})
      }
      if(p.insert!=='off'&&!p.cardLater&&!p.cardText?.trim())return problem(box.querySelector('.card-copy'),t('Add your message or choose to supply it later.','اكتب رسالة بطاقة الإهداء أو اختر إرسالها لاحقًا.'))
      if(p.pending)return problem(box.querySelector('input[type=file]'),t('Wait for the logo to load.','انتظر حتى يكتمل تحميل الشعار.'))
      if(p.qty&&!validCount(p.qty))return problem(box.querySelector('.pack-qty'),t('Enter 1–1,000,000 whole sets or leave blank to confirm later.','أدخل عددًا صحيحًا من 1 إلى 1,000,000 طقم، أو اترك الكمية فارغة لتأكيدها لاحقًا.'))
      const bad=p.lines.findIndex(l=>!validCount(String(l.units))||+l.units>1000)
      if(bad>=0)return problem(box.querySelectorAll('.pack-items input')[bad],t('Enter 1–1,000 pieces per set.','أدخل عددًا من 1 إلى 1,000 قطعة لكل طقم.'))
      if(p.brand==='both'&&!p.print?.trim())return problem(box.querySelector('.pack-print'),t('Enter the name to print or choose Logo only.','اكتب الاسم المطلوب طباعته أو اختر الشعار فقط.'))
    }
    reconcile()
    if(!validate())return
    if(refBusy||refError){refInput.focus();return}
    if(!packs.length&&!selected.length&&value('notes')){selected.push(custom);field('mode').value='unknown';save();sync()}
    if(!hasGiftOrNote()){
      extra.querySelector('.flow-error')?.remove();issue(field('notes'),t('Describe your request here or choose a gift in step one.','اكتب تفاصيل الطلب هنا أو اختر هدية من الخطوة الأولى.'))
      extra.open=true;field('notes').focus();return
    }
    const invalid=lines().find(l=>!Number.isInteger(l.units)||l.units<1||l.units>1000||!/^\d+$/.test(digits(String(per[l.id]??1))))
    if(invalid){packError.textContent=t('Use 1–1,000 whole units per pack.','أدخل عددًا صحيحًا من 1 إلى 1,000 لكل قطعة.');$('#units-'+invalid.id).focus();return}
    draft=reviewDraft()
    $('#review-pieces').replaceChildren(...(bulk?[]:draft.lines).map(line=>{
      const row=document.createElement('div'),name=document.createElement('span'),units=document.createElement('b')
      name.textContent=ids.get(line.id).name
      units.textContent=number(line.units)+t(' per pack',' في العلبة')+(draft.quantity?' · '+number(line.units*draft.quantity)+t(' total',' إجمالي'):'');row.append(picture(line.id),name,units);return row
    }))
    const fulfillment=method.selectedOptions[0].text+(draft.city?' · '+draft.city:'')+(draft.destinations?.length?' · '+draft.destinations.map(d=>d.place+' × '+number(d.quantity)).join(' / '):'')
    const bulkQuantity=draft.mode==='unknown'?unsure:draft.mode==='range'?number(draft.low)+'–'+number(draft.high):number(draft.quantity)
    output.textContent=[t('Papillon gift quote request','طلب عرض سعر لهدايا بابيون'),field('track').selectedOptions[0].textContent,
     ...['name','company','website','contact','occasion','date','notes'].filter(k=>draft[k]||k==='date').map(k=>field(k).labels[0].textContent+' · '+(value(k)||unsure)),
     fulfillment,...(bulk?[t('Expected number of gifts','عدد الهدايا المتوقع')+' · '+bulkQuantity]:[]),...(draft.packs||[]).map(packText),selected.length&&!bulk?$('.bundle-totals').textContent:'',...(bulk?[]:draft.lines).map(l=>'• '+ids.get(l.id).name+' · '+number(l.units)+t(' per pack',' في العلبة')+(draft.quantity?' = '+number(l.units*draft.quantity):'')),
     ...(refFile?[number(1+refs.length)+t(' reference image(s) · shared on submission only',' صور مرجعية · لا تُرسل إلا مع الطلب')]:[]),...(bulk?(separateLogo?[t('Logo attached on submission','الشعار مرفق عند الإرسال')]:[]):selected.length?[studio.styleText(draft),
     studio.colours[draft.colour][1]+' · '+studio.finishes[draft.finish]+' · '+draft.size+'%',
     separateLogo?t('Prepared logo attached to site submission only.','الشعار المجهّز مرفق مع طلب الموقع فقط.'):t('No logo attached','بدون شعار')]:[])
    ].join('\n')
    const summary=document.createElement('div')
    summary.className='brief-card'
    const table=document.createElement('dl')
    function row(label,v,dir){
      const pair=document.createElement('div'),key=document.createElement('dt'),val=document.createElement('dd')
      key.textContent=label;val.dir=dir||'auto';val.textContent=v
      pair.append(key,val);table.append(pair)
      return val
    }
    const banner=document.createElement('div')
    const label=document.createElement('span'),amount=document.createElement('strong')
    label.textContent=t('Quote request','طلب عرض سعر')
    const totalSets=packs.reduce((s,p)=>s+Number(p.qty||0),0)
    amount.textContent=packs.length?(packs.every(p=>p.qty)?setCount(totalSets):t('Quantity to confirm','الكمية للتأكيد'))+(selected.length?t(' + individual pieces',' + قطع منفردة'):''):(bulk?bulkQuantity:packLabel(draft))
    if(packs.length)label.textContent=t('Requested sets','الأطقم المطلوبة')+' · '+number(packs.length)
    if(bulk&&draft.mode!=='unknown')amount.textContent=bulkQuantity+t(' gifts',' هدية')
    banner.append(label,amount)
    const list=$('#review-pieces')
    if(!$('.brief-card'))list.before(summary)
    else $('.brief-card').replaceWith(summary)
    summary.append(banner)
    draft.packs?.forEach((p,i)=>{
      const part=node('section','','set-recap'),top=node('div','','recap-top')
      const shot=picture(p.lines[0].id)
      if(Object.hasOwn(setPhoto,p.key))shot.src=thumbnail(kitPhoto(p.key))
      shot.loading='lazy';shot.decoding='async'
      const heading=node('div'),name=node('h3',p.name)
      name.dir='auto';name.id='recap-set-'+i;part.setAttribute('aria-labelledby',name.id)
      heading.append(node('small',t('Set ','طقم ')+number(i+1)),name)
      const quantity=node('p',p.qty?setCount(p.qty):t('Quantity to confirm','الكمية للتأكيد'),'recap-quantity')
      top.append(shot,heading,quantity);part.append(top)

      const facts=node('div','','recap-facts'),items=node('p',p.lines.map(l=>number(l.units)+' × '+ids.get(l.id).name).join(' · '),'recap-contents')
      const count=countSet(p)
      const total=node('small',number(count)+t(count===1?' piece per set':' pieces per set',' قطعة في الطقم')+(p.qty?' · '+number(count*p.qty)+t(' total',' إجمالي'):''),'recap-count')
      const artwork=node('section','','recap-artwork')
      if(p.art&&packs[i].url){
        const im=new Image();im.src=packs[i].url;im.alt=t('Artwork for ','شعار ')+p.name;im.width=68;im.height=54
        artwork.append(im)
      }
      const artCopy=node('div')
      const artState=p.brand==='none'?t('No branding','بدون طباعة'):p.art?t('Logo attached','الشعار مرفق'):t('Logo to follow','الشعار لاحقاً')
      const placement=options[p.place]||ids.get(p.place)?.name||''
      const finish=studio.colours[p.colour]?.[1]
      artCopy.append(node('strong',artState),node('span',[finish,p.brand!=='none'?placement:'',p.print].filter(Boolean).join(' · ')))
      artwork.append(artCopy)
      facts.append(items,total,artwork);part.append(facts)

      const details=node('details','','recap-more')
      const specs=node('div',packText(p,i).split('\n').slice(2).join('\n'),'recap-description');specs.dir='auto'
      details.append(node('summary',t('Artwork and finish details','تفاصيل التصميم والتشطيب')),specs)
      if(p.insert!=='off'||p.note){
        const notes=node('div','','recap-notes')
        if(p.insert!=='off')notes.append(node('strong',options[p.insert]),node('p',p.cardText||t('Card message to follow','رسالة بطاقة الإهداء لاحقاً')))
        if(p.note)notes.append(node('strong',t('Packing instructions','تعليمات التغليف')),node('p',p.note))
        for(const line of notes.querySelectorAll('p'))line.dir='auto'
        part.append(notes)
      }
      part.append(details)
      const actions=node('div','','recap-edits')
      for(const [step,selector,en,arabic] of [
        [1,'.pack-name','Edit contents','عدّل المحتويات'],
        [2,'.pack-config select, .pack-config input','Edit branding','عدّل التخصيص'],
        [3,'.pack-qty','Edit quantity','عدّل الكمية']
      ]){
        const buttonText=t(en,arabic)
        const editSet=button(buttonText,()=>{
          if(busy||completeOrder)return
          quickEdit=true;go(step)
          const el=stack.children[i+1],target=el?.querySelector(selector)
          if(stage!==step||!el)return
          el.scrollIntoView({block:'center',behavior:'instant'})
          if(target?.getClientRects().length)target.focus({preventScroll:true})
        })
        editSet.disabled=completeOrder;editSet.setAttribute('aria-label',buttonText+' · '+p.name)
        actions.append(editSet)
      }
      part.append(actions);summary.append(part)
    })
    summary.append(list,table)
    row(t('Delivery preference','طريقة الاستلام'),draft.destinations?.length?method.selectedOptions[0].text:fulfillment)
    if(draft.destinations?.length){
      const stops=node('ul','','recap-destinations')
      for(const d of draft.destinations){const item=node('li');item.append(node('bdi',d.place),node('strong',number(d.quantity)));stops.append(item)}
      row(t('Requested delivery split','توزيع التوصيل المطلوب'),'').append(stops)
    }
    if(refFile){
      const photo=refImg.cloneNode();photo.alt=t('Reference photo','صورة مرجعية')
      row(photo.alt,'').append(photo,...refs.map(r=>r.img.cloneNode()))
    }
    if(bulk)row(t('Artwork','الشعار'),separateLogo?t('Logo attached','الشعار مرفق'):t('No logo attached','بدون شعار'))
    if(selected.length&&!bulk){row(t('Box design','تصميم العلبة'),studio.styleText(draft))
    const dye=row(t('Colour','اللون'),studio.colours[draft.colour][1])
    dye.className='brief-dye';dye.style.setProperty('--dye',studio.colours[draft.colour][0])
    row(t('Artwork','الشعار'),separateLogo?studio.finishes[draft.finish]+' · '+number(draft.size)+'%':t('No logo attached','بدون شعار'))
    }
    for(const k of ['name','company','website','contact','occasion','date','notes']){
      if(draft[k]||k==='date')row(field(k).labels[0].textContent,value(k)||unsure,k==='website'||(k==='contact'&&/^[+٠-٩۰-۹0-9]|@/.test(value(k)))?'ltr':'auto')
    }
    quickEdit=false;output.hidden=true
    delete feedback.dataset.sendState;feedback.textContent='';$('.save-order').textContent=submitLabel;form.hidden=true;review.hidden=false;$('#review-title').focus();$('#review-title').scrollIntoView()
  }
  form.addEventListener('submit',e=>{e.preventDefault();prepareReview()})
  const pendingKey=scope('papillon-pending-send')
  let submitPending=null,mustCheck=false
  try{
   const old=JSON.parse(session.get(pendingKey)||'null')
   if(/^[a-f0-9-]{36}$/.test(old?.nonce||'')&&/^[a-f0-9]{64}$/.test(old?.receipt||'')){
    submitPending=old;nonce=old.nonce;receipt=old.receipt;mustCheck=true
   }
  }catch{}
  const checkPanel=node('section','','pending-send'),checkStatus=node('p'),checkButton=button(t('Check if it arrived','اتأكد إن الطلب وصل'),async()=>{
   if(busy||!submitPending)return
   const pending=submitPending
   busy=checkButton.disabled=true
   checkStatus.textContent=t('Checking the previous send…','بنتأكد إن الطلب وصل…')
   const stopWait=window.papillonWait?.(checkStatus,t('Checking the previous send','بنتأكد إن الطلب وصل'))||(()=>{})
   try{
    const res=await fetch('/api/guest-submission-status',{method:'POST',headers:{'X-Papillon':'1','X-Guest-Receipt':pending.receipt,'X-Papillon-Submission':pending.nonce},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)})
    if(!res.ok)throw Error()
    const status=await res.json()
    if(status.state==='received'){confirmReceipt(status.id,true);return}
    if(status.state!=='not-confirmed')throw Error()
    mustCheck=false;$('.save-order').disabled=false
    checkStatus.textContent=t('No receipt yet. You can retry this same request without creating a second one.','مفيش إيصال لسه. تقدر تبعت نفس الطلب تاني من غير ما يتكرر.')
    feedback.textContent=checkStatus.textContent
   }catch{checkStatus.textContent=t('We still can’t check the previous send. Try checking again when you’re connected.','لسه مقدرناش نتأكد من وصول الطلب. جرّب تتأكد تاني لما الاتصال يرجع.')}
   finally{busy=checkButton.disabled=false;stopWait()}
  })
  checkStatus.setAttribute('role','status');checkPanel.append(checkStatus,checkButton);draftTools.before(checkPanel);checkPanel.hidden=true
  function showPending(text){checkStatus.textContent=text;checkPanel.hidden=false;$('.save-order').disabled=mustCheck}
  if(mustCheck)showPending(t('A previous send is unconfirmed. Check if it arrived before sending again.','إرسال الطلب اللي فات مش مؤكد. اتأكد إنه وصل قبل ما تبعته تاني.'))
  function confirmReceipt(id,asGuest){
      submitPending=null
      session.remove(pendingKey)
      checkPanel.hidden=true
      edit.hidden=true;for(const b of all('.recap-edits button'))b.disabled=true
      $('.submit-box').hidden=true;$('.review-actions').hidden=true
      form.hidden=true;studioPanel.hidden=true;account.hidden=true
      packs=[];selected=[];completeOrder=true;draftTools.hidden=true;clearSavedDraft().catch(()=>{});
      if(asGuest){try{sessionStorage.setItem(receiptKey,receipt)}catch{}}
      const result=window.createQuoteReceipt?.({reference:id.slice(0,8).toUpperCase(),privateCode:asGuest?receipt:null,lang:document.documentElement.lang})
      if(!result){
       // If the presentation asset failed, the existing live region still reports success.
       review.hidden=false;feedback.dataset.sendState='success'
       feedback.textContent=t('Request sent · ','تم تسجيل طلبك · ')+id.slice(0,8).toUpperCase()
       const follow=$('#follow');follow.href=asGuest?'../orders/#guest-tracking':'../orders/#'+id;follow.hidden=false
       if(asGuest){const fallback=node('p',t('Save your private code: ','رمز المتابعة الخاص بك: '));const code=node('code',receipt);code.dir='ltr';fallback.append(code);follow.before(fallback)}
       feedback.focus();return
      }
      feedback.textContent='';review.hidden=true
      document.body.dataset.quoteReceived=''
      review.after(result.panel)
      result.title.focus()
  }
  const consent=$('#consent'), consentLabel=consent.closest('label'), consentCopy=node('span','','af-consent-copy');
  consentLabel.classList.add('af-consent');
  consentCopy.append(...[...consentLabel.childNodes].filter(el=>el!==consent));consentLabel.append(consentCopy);
  if(feedback.id)consent.setAttribute('aria-describedby',feedback.id);
  consent.addEventListener('change',()=>consent.removeAttribute('aria-invalid'));
  $('.save-order').onclick=async()=>{
    if(review.hidden||busy||!draft)return
    if(!$('#consent').checked){consent.setAttribute('aria-invalid','true');feedback.textContent=t('Confirm sharing before submitting.','وافق على المشاركة قبل الإرسال.');$('#consent').focus();return}
    if(mustCheck){showPending(t('Check if the previous send arrived before trying again.','اتأكد إن الطلب الأول وصل قبل ما تحاول تاني.'));return}
    const btn=$('.save-order');busy=btn.disabled=true
    feedback.dataset.sendState='sending';feedback.textContent=t('Sending your request…','جاري إرسال طلبك…');
    const stopWait=window.papillonWait?.(feedback,t('Sending request','جاري إرسال الطلب'))||(()=>{})
    let attempted=false
    try{
      if(navigator.onLine===false)throw Error('offline')
      const payload=new FormData(),logo=selected.length?separateLogo:null
      if(review.hidden||!$('#consent').checked)return
      packs.forEach((p,i)=>{if(draft.packs[i].art)payload.set('art'+i,p.file,'logo.png')});refs.forEach((r,i)=>payload.set('ref'+i,r.file,'ref.png'));payload.set('nonce',nonce);payload.set('brief',JSON.stringify(draft));payload.set('consent','yes');if(logo)payload.set('logo',logo,'mark.png');if(refFile)payload.set('reference',refFile,'reference.png')
      payload.set('fax',fax.value)
      submitPending={nonce,receipt}
      session.set(pendingKey,JSON.stringify(submitPending))
      attempted=true
      const res=await fetch('/api/orders',{method:'POST',headers:{'X-Papillon':'1','X-Guest-Receipt':receipt,'X-Papillon-Submission':nonce},body:payload,signal:AbortSignal.timeout?.(30000)})
      if(res.status>=400&&res.status<500&&res.status!==408){submitPending=null;session.remove(pendingKey);attempted=false}
      if(res.status===429){feedback.dataset.sendState='error';feedback.focus();feedback.textContent=t('Too many requests. Wait ten minutes and try again.','عدد الطلبات كبير. أعد المحاولة بعد عشر دقائق.');return}
      if(res.status===401){feedback.dataset.sendState='error';feedback.textContent=t('We couldn’t send the request. Your details and artwork are still in this tab. Try again here.','لم يُرسل الطلب. لا تزال بياناتك وملفاتك في علامة التبويب هذه. أعد المحاولة هنا.');feedback.focus();return}
      if(!res.ok&&res.status>=400&&res.status<500&&res.status!==408){
        feedback.dataset.sendState='error';feedback.textContent=t('The request was not sent. Check your details and files before trying again; your draft is still here.','الطلب متبعتش. راجع البيانات والملفات قبل ما تحاول تاني؛ مسودتك لسه هنا.')
        feedback.focus();return
      }
      if(!res.ok)throw Error()
      const {id,guest:asGuest}=await res.json()
      if(typeof id!=='string'||!id.trim())throw Error('No confirmed receipt');
      confirmReceipt(id,asGuest)
    }catch{
     if(attempted){
      mustCheck=true;showPending(t('We couldn’t confirm whether your request arrived. Check before sending again.','مقدرناش نأكد إن الطلب وصل. اتأكد الأول قبل ما تبعته تاني.'))
     }
     feedback.dataset.sendState='error';
     feedback.textContent=attempted?t('We couldn’t confirm that this was sent. Use Check if it arrived before retrying.','إرسال الطلب مش مؤكد. اضغط اتأكد إن الطلب وصل قبل ما تحاول تاني.'):

      t('Your request was not sent. Your details and files are still here. Reconnect and retry.','لم يُرسل طلبك. بياناتك وملفاتك لا تزال هنا. اتصل بالإنترنت وأعد المحاولة.')
     btn.textContent=t('Retry sending','إعادة محاولة الإرسال')
     if(mustCheck)checkButton.focus();else feedback.focus()
    }
    finally{busy=false;btn.disabled=mustCheck;stopWait()}
  }
  addEventListener('pagehide',()=>{proofs?.dispose();proofs=null;proofPanel.open=false;design?.clear();design=null;$('#designer').replaceChildren();studioPanel.open=false;draft=null;Object.keys(per).forEach(k=>delete per[k])})
  $('#copy-brief').onclick=async()=>{
    try{await navigator.clipboard.writeText(output.textContent);feedback.textContent=t('Copied. Nothing sent.','تم النسخ بدون إرسال.')}
    catch{output.hidden=false;output.focus();window.getSelection().selectAllChildren(output);feedback.textContent=t('Copy the selected text manually.','انسخ النص المحدد يدويًا.')}
  };
  $('#download-brief').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([output.textContent],{type:'text/plain;charset=utf-8'}));
    a.download='Papillon-'+document.documentElement.lang+'.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    feedback.textContent=t('Text file prepared. Nothing sent.','تم تجهيز الملف بدون إرسال.');
  };
  addEventListener('pagehide',()=>{form.reset();field('occasion').value='';field('notes').value='';invalidate()});
  const localeKey=scope('papillon-locale-handoff')
  try{
    const handoff=JSON.parse(sessionStorage.getItem(localeKey)||'null')
    sessionStorage.removeItem(localeKey)
    if(handoff?.path===location.pathname&&handoff?.until>Date.now()){
      for(const k of ['name','company','contact','website'])if(typeof handoff.fields?.[k]==='string')field(k).value=handoff.fields[k]
    }
  }catch{}
  all('[data-locale]').forEach(a=>a.addEventListener('click',async e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||completeOrder)return
    const dest=new URL(a.href)
    if(dest.origin!==location.origin)return
    if(repeat)dest.searchParams.set('repeat',repeat)
    e.preventDefault()
    if(!readyDraft||busy||refBusy||attachLoose.disabled||packs.some(p=>p.pending)){
      announce('Wait for the current upload or submission before switching language.','انتظر حتى يكتمل التحميل أو الإرسال قبل تغيير اللغة.')
      return
    }
    try{
      if(!textAvailable)throw Error('Storage unavailable')
      const fields=Object.fromEntries(['name','contact','company','website'].map(k=>[k,field(k).value]))
      sessionStorage.setItem(localeKey,JSON.stringify({path:dest.pathname,until:Date.now()+90000,fields}))
      if(!remember())throw Error('Storage unavailable')
      rememberText();saveDraftFiles();await fileSave
      if(!textAvailable||fileStoreFailed)throw Error('Storage unavailable')
      location.href=dest.href
    }catch{
      try{sessionStorage.removeItem(localeKey)}catch{}
      announce('This browser cannot carry the current details across languages. Your form is still open.','تعذّر نقل البيانات عند تغيير اللغة في هذا المتصفح. لا يزال النموذج مفتوحًا.')
    }
  }));
  const piecesFirst=!bulk&&$('#inquiry-section').hasAttribute('data-pieces-first')
  // Keep each input and artwork object mounted while the customer moves between steps.
  const section=$('#inquiry-section'),headings=[t('Your gifts','هداياك'),t('Branding','التخصيص'),t('Quantity & delivery','الكمية والتوصيل'),t('Contact & review','التواصل والمراجعة')]
  let stage=1,quickEdit=false
  const nav=node('nav','','journey'),progressLine=node('p','','quote-progress-count'),heading=node('h2','','step-title'),rail=$('.brief-path'),ledger=node('div','','ledger')
  nav.setAttribute('aria-label',t('Quote steps','خطوات عرض السعر'))
  heading.tabIndex=-1
  rail.replaceWith(ledger)
  nav.append(progressLine);form.prepend(nav,heading)
  const message=node('p',t('No account. No payment now. Send artwork if you have it. You receive a private tracking code after sending, and we reply with a quote. You can skip to review after step 1.','لا حساب ولا دفع الآن. أرفق التصميم إن كان جاهزًا. تحصل على رمز متابعة خاص بعد الإرسال، ونردّ عليك بعرض سعر. يمكنك الانتقال إلى المراجعة بعد الخطوة 1.'),'quote-flow-intro');
  if(!piecesFirst&&!bulk)nav.before(message)
  if(repeat){
   const note=node('p',session.get(scope('papillon-repeat-active'))?
    t('New request from a completed order. The pieces and quantities are editable. Previous prices do not carry over.','ده طلب جديد من طلب مكتمل. تقدر تعدّل القطع والكميات. الأسعار القديمة مش بتتنقل.'):
    t('No repeat draft is saved in this tab. Choose pieces to start a fresh request.','مفيش مسودة محفوظة في التبويب ده. اختار قطع عشان تبدأ طلب جديد.'),'quote-flow-intro repeat-note')
   heading.after(note)
  }
  field('contact').labels[0].textContent=t('Where can we reply?','كيف نتواصل معك؟');
  const unsureAmount=field('mode').querySelector('option[value=unknown]');
  if(unsureAmount)unsureAmount.textContent=t('Not sure yet','لم أحدد الكمية بعد');
  field('date').placeholder=t('Date not set · DD/MM/YYYY','لم يحدد الموعد · يوم/شهر/سنة');
  if(!bulk&&previous.mode&&(!packs.length||packs.some(p=>p.missing&&Object.values(p.missing).some(Boolean))||selected.length)){
    const recovered=node('aside',t('Draft restored in this tab. Check the artwork and re-enter contact details before sending.','استُعيدت المسودة في علامة التبويب هذه. راجع الشعار وأدخل بيانات التواصل قبل الإرسال.'),'recovered')
    recovered.setAttribute('role','status')
    recovered.append(button(t('Dismiss','إخفاء'),()=>recovered.remove()));nav.before(recovered)
  }
  const routeButton=(parent,label,fn,cls='')=>{const b=node('button',label,cls);b.type='button';b.onclick=fn;parent.append(b);return b}
  const controls=node('div','','step-tools')
  const back=routeButton(controls,t('Back','رجوع'),()=>go(stage-1),'step-back')
  const advance=routeButton(controls,'',()=>go(stage+1),'advance');
  const nextGroup=node('div','','af-next'),pieceCount=node('span','','af-piece-count');pieceCount.hidden=true;
  advance.before(nextGroup);nextGroup.append(pieceCount,advance);
  const skip=routeButton(controls,t('Skip to review','انتقل إلى المراجعة'),()=>{
    if(selected.length&&field('mode').value==='exact'&&!value('quantity')){
      field('mode').value='unknown';field('mode').dispatchEvent(new Event('change',{bubbles:true}))
    }
    go(4)
  },'skip-to-review')
  const noDate=button(t('Date not set','لم يحدد الموعد'),()=>{
    field('date').value='';field('date').dispatchEvent(new Event('input',{bubbles:true}));noDate.setAttribute('aria-pressed','true')
  });
  noDate.className='no-date';noDate.setAttribute('aria-pressed',String(!value('date')));field('date').after(noDate)
  field('date').addEventListener('input',()=>noDate.setAttribute('aria-pressed',String(!value('date'))))
  const returnReview=routeButton(controls,t('Back to review','العودة إلى المراجعة'),()=>{
    if(busy||completeOrder)return
    go(4)
    if(stage===4&&!form.hidden)form.requestSubmit($('#review-submit'))
  },'return-review')
  returnReview.hidden=true
  controls.append($('#review-submit'))
  form.append(controls)
  const delivery=node('div','','field delivery')
  const method=node('select'),city=node('input'),cityLabel=node('label',t('Delivery city','مدينة التوصيل'))
  method.id='delivery';city.id='delivery-city';city.maxLength=100;cityLabel.htmlFor=city.id
  const mLabel=node('label',t('Delivery preference','طريقة الاستلام'));mLabel.htmlFor=method.id
  for(const [k,n] of Object.entries({confirm:t('Decide with Papillon','أحدد طريقة الاستلام مع بابيون'),city:t('Delivery to my city','التوصيل إلى مدينتي'),pickup:t('Ask about pickup','استفسار عن الاستلام')}))method.add(new Option(n,k))
  cityLabel.hidden=city.hidden=true
  method.onchange=()=>{cityLabel.hidden=city.hidden=method.value!=='city'}
  delivery.append(mLabel,method,cityLabel,city)
  field('date').closest('.field').after(delivery)
  field('date').placeholder=t('DD/MM/YYYY','يوم / شهر / سنة')
  field('date').labels[0].textContent=t('Needed by','تاريخ الاستلام')
  field('occasion').closest('.field').classList.add('when')
  delivery.after($('.when'))
  $('#extras summary').textContent=t('Special requests (optional)','طلبات خاصة (اختياري)')
  field('contact').labels[0].textContent=t('Where should we reply? Email or phone','كيف نتواصل معك؟ بريد إلكتروني أو رقم هاتف')
  studioPanel.querySelector(':scope > summary').textContent=t('3D Studio','استوديو 3D')
  $('#review-title').previousElementSibling.textContent=t('Your request','طلبك')
  if(piecesFirst){
    $('.preview-invite').hidden=true
    $('#choices').before($('.bundle-line'))
  }else{
    section.after($('.preview-invite'))
    $('#choices').after($('.bundle-line'))
  }
  $('#no-choices').textContent=t('Pick a piece, build a set or describe a custom request at review.','اختر قطعة أو صمّم طقم أو اكتب طلبك الخاص وقت المراجعة.')
  const startSet=node('button',t('3D Studio','استوديو 3D'),'start-set');startSet.type='button'
  startSet.onclick=()=>{studioPanel.open=true;proofPanel.open=false;init();studioPanel.scrollIntoView({block:'start'})}
  const newSet=button(t('+ Add a set','＋ أضف طقم'),()=>browse([],key=>{insertPack(key,kits[key][1]);sync();invalidate();stack.lastChild.scrollIntoView({block:'center'})},true),'more-set')
  const addLoose=button(t('+ Individual piece','＋ قطعة منفردة'),()=>browse([],id=>{pick.value=id;$('#add-piece').click()}),'more-piece')
  const recommendations=node('section','','starters')
  const proposed=param('kit')
  const proposedCard=node('div','','proposed-kit')
  if(Object.hasOwn(kits,proposed)&&location.hash==='#inquiry-section'){
    const title=node('strong',kits[proposed][0])
    const copy=node('p',kits[proposed][1].map(id=>ids.get(id).name).join(' · '))
    const choose=button(t('Add this set to quote','أضف الطقم لطلب عرض السعر'),()=>{
      if(packs.some(p=>p.key===proposed))return
      if(insertPack(proposed,kits[proposed][1])){sync();invalidate();proposedCard.hidden=true;stack.lastChild.scrollIntoView({block:'center'})}
    })
    const customize=node('a',t('Customize this set','خصّص الطقم'))
    customize.href='?kit='+encodeURIComponent(proposed)+'#studio'
    customize.onclick=()=>{studioPanel.open=true;init()}
    proposedCard.append(title,copy,choose,customize)
    if(piecesFirst)$('#pack-contents').after(proposedCard);else $('#pack-contents').before(proposedCard)
  }
  for(const k of ['office','ramadan','welcome']){
    const b=button('',()=>{insertPack(k,kits[k][1]);sync();invalidate();stack.lastChild.scrollIntoView({block:'center'})})
    const image=picture(kits[k][1][0]);image.src=thumbnail(kitPhoto(k))
    b.append(image,node('strong',kits[k][0]),node('span','＋'))
    recommendations.append(b)
  }
  if(!piecesFirst)shortcuts.before(recommendations)
  shortcuts.replaceChildren(newSet,addLoose,startSet,byReference)
  startSet.textContent=t('Open 3D Studio','افتح استوديو 3D')
  if(piecesFirst){
    $('#pack-contents').append(shortcuts)
    controls.before(message,$('.form-faq'))
  }else $('#pack-contents').prepend(shortcuts)
  $('#pack-contents h3+p').textContent=t('These pieces are packed separately from your sets.','تُغلّف هذه القطع بشكل منفصل عن الأطقم.')
  byReference.onclick=e=>{e.preventDefault();go(2);refCard.scrollIntoView({block:'center'})}
  const looseArt=node('section','','loose-art')
  const attachLoose=node('input');attachLoose.type='file';attachLoose.accept='image/jpeg,image/png,image/webp'
  const looseLabel=node('label',t('Logo for individual pieces (optional)','شعار القطع المنفردة (اختياري)'))
  looseLabel.append(attachLoose)
  const looseStatus=node('small','','af-field-message');looseStatus.setAttribute('role','status');looseStatus.id='loose-file-message';attachLoose.setAttribute('aria-describedby',looseStatus.id);
  let separateLogo
  looseArt.append(looseLabel,looseStatus)
  const looseRow=node('div','','af-file-row'),looseName=node('span','','af-file-name');looseName.dir='auto';
  looseRow.hidden=true;looseRow.append(looseName);looseArt.append(looseRow)
  const clearLoose=routeButton(looseRow,t('Remove','إزالة'),()=>{attachLoose.value='';attachLoose.removeAttribute('aria-invalid');separateLogo=null;looseStatus.textContent='';looseRow.hidden=true;invalidate();saveDraftFiles();attachLoose.focus()},'af-remove-file');
  function showLoose(){looseRow.hidden=!separateLogo;looseName.textContent=separateLogo?.name||t('Saved logo','الشعار المحفوظ');clearLoose.setAttribute('aria-label',t('Remove ','إزالة ')+looseName.textContent)}

  attachLoose.onchange=async()=>{
   const image=attachLoose.files[0];if(!image)return
   attachLoose.removeAttribute('aria-invalid');attachLoose.disabled=true;advance.disabled=true;clearLoose.disabled=true
   looseStatus.textContent=t('Preparing your logo…','بنجهّز الشعار…')
   const stopWait=window.papillonWait?.(looseStatus,t('Preparing your logo','بنجهّز الشعار'))||(()=>{})
   try{const png=await studio.blob(await studio.raster(image,850));separateLogo=new File([png],image.name,{type:png.type||'image/png'});looseStatus.textContent=t('Logo ready.','الشعار جاهز.');showLoose()}
   catch{looseStatus.textContent=studio.error;attachLoose.value='';attachLoose.setAttribute('aria-invalid','true')}
   finally{stopWait();attachLoose.disabled=false;clearLoose.disabled=false;advance.disabled=false;invalidate();saveDraftFiles()}
  }
  refCard.before(looseArt)
  const guidance=node('p',t('We price each request by quantity, contents, packaging and print. Availability and timing come with your quote.','يعتمد السعر على الكمية والمحتويات والتغليف والطباعة. نؤكد التوافر والموعد في عرض السعر.'),'pricing-note')
  delivery.before(guidance)
  const trackBox=field('track').closest('.field'),quantity=$('#pack-count')
  const shortLabels=[t('Gifts','الهدايا'),t('Branding','التخصيص'),t('Delivery','التوصيل'),t('Contact and review','التواصل والمراجعة')];
  const labels=shortLabels;
  const steps=bulk?[[t('Your brief','تفاصيل الطلب'),3],[t('Contact & review','التواصل والمراجعة'),4]]:labels.map((v,i)=>[v,i+1]);
  const rails=node('div','','quote-progress-rail');nav.append(rails);
  steps.forEach(([name,step],i)=>{
    const b=routeButton(rails,'',()=>go(step));b.dataset.step=step;
    b.setAttribute('aria-label',t(`Step ${i+1} of ${steps.length}: ${name}`,`الخطوة ${i+1} من ${steps.length}: ${name}`));
  })
  const edit=node('nav','','edit-steps');
  (bulk?[t('Your brief','تفاصيل الطلب'),t('Contact','التواصل')]:shortLabels).forEach((name,i)=>routeButton(edit,name,()=>go(i+(bulk?3:1))))
  edit.lastChild.textContent=t('Contact','التواصل')
  edit.prepend(node('strong',t('Edit','تعديل')))
  $('#review-title').after(edit)
  const countSet=p=>p.lines.reduce((sum,l)=>sum+(Number(l.units)||0),0)
  function updateLedger(){
    const looseCount=lines().reduce((n,p)=>n+(p.units||0),0);
    const setsLabel=packs.length?setCount(packs.length):'';
    const looseLabel=looseCount?t(number(looseCount)+(looseCount===1?' piece':' pieces'),number(looseCount)+' قطعة'):'';
    pieceCount.textContent=[setsLabel,looseLabel].filter(Boolean).join(' · ');
    pieceCount.hidden=bulk||![2,3].includes(stage)||(!looseCount&&!packs.length);
    ledger.replaceChildren(node('p',packs.length?t('Your sets','أطقمك'):t('Your request','طلبك'),'micro'))
    packs.forEach((p,i)=>{
      const n=countSet(p),amount=+p.qty
      const totals=number(n)+t(' pieces per set',' قطع في الطقم')+(amount?' × '+number(amount)+' = '+number(n*amount):'')
      ledger.append(node('strong',title(p)),node('span',totals))
      const output=stack.querySelectorAll('.pack-result')[i];if(output)output.textContent=totals
    })
    if(bulk)return ledger.append(node('strong',t('Corporate & bulk gifting','هدايا الشركات والكميات')),node('span',t('A tailored quote. No payment now.','عرض سعر مخصّص لطلبك. لا دفع الآن.')));
    if(selected.length)ledger.append(node('strong',param('bulk')==='1'?t('Bulk request','طلب كميات'):t('Individual pieces','قطع منفردة')),node('span',$('.bundle-totals').textContent))
    if(!selected.length&&!packs.length)ledger.append(node('span',t('Choose a set, add a piece or send a reference.','اختر طقمًا، أو أضف قطعة، أو أرفق صورة.')))
  }
  const visible=()=>{
    form.dataset.stage=String(stage)
    const current=steps.findIndex(([,step])=>step===stage);
    const caption=bulk?steps[current]?.[0]:shortLabels[current];
    progressLine.textContent=t(`Step ${current+1} of ${steps.length} · ${caption}`,`الخطوة ${current+1} من ${steps.length} · ${caption}`);
    for(const [i,b] of [...rails.children].entries()){
      if(i===current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      b.toggleAttribute('data-previous',i<current);
    }
    heading.textContent=bulk&&stage===3?t('Tell us what you need','أخبرنا بما تحتاج إليه'):stage===1?(packs.length||selected.length?t('Your selection','اختياراتك'):piecesFirst?t('Choose your pieces','اختر القطع'):t('Choose a starting point.','ابدأ باختيار هديتك.')):headings[stage-1]
    if(proposedCard.isConnected)proposedCard.hidden=stage!==1||packs.some(p=>p.key===proposed);
    recommendations.hidden=!!(packs.length||selected.length)||proposedCard.isConnected&&!proposedCard.hidden;trackBox.hidden=true;form.classList.toggle('has-sets',!!packs.length);form.classList.toggle('has-loose',!!selected.length)
    stack.hidden=bulk||stage===4
    $('#pack-contents').hidden=stage!==1
    looseArt.hidden=stage!==2||!selected.length
    for(const n of [quantity,quantity.previousElementSibling,$('.bundle-totals')])n.hidden=stage!==3||!selected.length||(bulk&&n!==quantity)
    quantity.previousElementSibling.textContent=bulk?t('Number of gifts','عدد الهدايا'):t('Packs of individual pieces','عدد علب القطع المنفردة')
    for(const n of [field('date').closest('.field'),delivery,$('.when'),guidance])n.hidden=stage!==3
    for(const n of [$('#pack-contact'),$('.privacy-tip'),extra])n.hidden=stage!==4
    refCard.hidden=stage!==(bulk?3:2)
    if(bulk){
      bulkDetails.hidden=bulkFiles.hidden=stage!==3
      $('.when').hidden=true
      looseArt.hidden=stage!==3
      splitPanel.hidden=stage!==3||method.value!=='split'
    }
    skip.hidden=bulk||stage!==1||!(selected.length||packs.length);
    back.hidden=stage===(bulk?3:1);returnReview.hidden=!quickEdit||stage===4;advance.hidden=stage===4||quickEdit;$('#review-submit').hidden=stage!==4
    advance.textContent=[t('Continue to branding','تابع إلى التخصيص'),t('Continue to delivery','تابع إلى التوصيل'),t('Continue to contact','تابع إلى بيانات التواصل')][stage-1]||''
    updateLedger()
  }
  function issue(f,msg){
    const err=node('p',msg,'flow-error');err.id='flow-error';err.setAttribute('role','alert')
    if(f.closest('.qty-picker'))f.closest('.qty-picker').after(err);else f.closest('label')?.after(err);if(!err.isConnected)f.after(err)
    f.setAttribute('aria-invalid','true');f.setAttribute('aria-errormessage',err.id)
    const clear=()=>{err.remove();f.removeAttribute('aria-invalid');f.removeAttribute('aria-errormessage')}
    f.addEventListener('input',clear,{once:true})
    f.focus();f.scrollIntoView({block:'center'});return false
  }
  function check(step){
   $('.flow-error')?.remove()
   const target=(f,msg)=>{stage=step;visible();return issue(f,msg)}
   for(const [i,p] of packs.entries()){
    const card=stack.children[i+1]
    const bad=p.lines.findIndex(l=>!validCount(String(l.units))||+l.units>1000)
    if(step===1&&bad>=0)return target(card.querySelectorAll('.pack-items input')[bad],t('Use 1–1,000 pieces per set.','من 1 إلى 1,000 قطعة في الطقم.'))
    if(step===2&&p.insert!=='off'&&!p.cardLater&&!p.cardText?.trim())return target(card.querySelector('.card-copy'),t('Add your message or choose to supply it later.','اكتب رسالة بطاقة الإهداء أو اختر إرسالها لاحقًا.'))
    if(step===2&&p.pending)return target(card.querySelector('input[type=file]'),t('Wait for the logo to load.','انتظر حتى يكتمل تحميل الشعار.'))
    if(step===2&&p.brand==='both'&&!p.print?.trim())return target(card.querySelector('.pack-print'),t('Enter a name or choose Logo only.','اكتب الاسم أو اختر الشعار فقط.'))
    if(step===3&&p.qty&&!validCount(p.qty))return target(card.querySelector('.pack-qty'),t('Use a positive whole number or leave blank.','أدخل عددًا صحيحًا أكبر من صفر أو اترك الحقل فارغًا.'))
   }
   if(step===1){
    const bad=lines().find(l=>!Number.isInteger(l.units)||l.units<1||l.units>1000||!validCount(String(per[l.id]??1)))
    if(bad)return target($('#units-'+bad.id),t('Use 1–1,000 pieces.','من 1 إلى 1,000 قطعة.'))
   }
   if(step===2&&(refBusy||refError||attachLoose.disabled))return target(refInput,refStatus.textContent)
   if(step===3){
    if(bulk){
      if(!value('notes'))return target(field('notes'),t('Tell us what you would like made.','اذكر ما تريد تجهيزه.'))
      if(refBusy||refError||attachLoose.disabled){
        bulkFiles.open=true
        return target(attachLoose.disabled?attachLoose:refInput,t('Finish adding artwork or remove the file that could not load.','أكمل رفع الملفات أو احذف الملف الذي تعذّر رفعه.'))
      }
    }
    if(selected.length)for(const k of ['quantity','low','high'])if(!tests[k](value(k)))return target(field(k),$('#error-'+k).textContent)
    if(!tests.date(value('date')))return target(field('date'),$('#error-date').textContent)
    if(bulk&&method.value==='split'){
      const entries=readDestinations()
      for(const [i,d] of entries.entries()){
        const inputs=splitRows.children[i].querySelectorAll('input')
        if(!d.place.trim())return target(inputs[0],t('Enter a city or destination.','اكتب المدينة أو مكان التوصيل.'))
        if(!validCount(d.quantity))return target(inputs[1],t('Enter a positive whole number.','أدخل عددًا صحيحًا أكبر من صفر.'))
      }
      const sum=entries.reduce((sum,d)=>sum+Number(digits(d.quantity)),0)
      if(mode()==='exact'&&sum!==qty())return target(splitRows.querySelector('input[inputmode=numeric]'),t('Destination counts must add up to the total number of gifts.','يجب أن يساوي مجموع الكميات المخصصة للتوصيل إجمالي عدد الهدايا.'))
      if(mode()==='range'&&(sum<Number(digits(value('low')))||sum>Number(digits(value('high')))))return target(splitRows.querySelector('input[inputmode=numeric]'),t('Destination counts must add up to a number within your range.','يجب أن يكون مجموع الكميات المخصصة للتوصيل ضمن النطاق المحدد.'))
    }
    if(method.value==='city'&&!city.value.trim())return target(city,t('Enter your city.','اكتب المدينة.'))
   }
   return true
  }
  function go(to){
   if(completeOrder||busy||advance.disabled)return
   if(to>stage)for(let n=stage;n<to;n++)if(!check(n))return
   $('#consent').checked=false
   stage=to;review.hidden=true;form.hidden=false;visible();if(bulk)updateDraft()
   heading.focus({preventScroll:true});(matchMedia('(max-width:960px)').matches&&ledger.querySelector('strong')&&ledger.offsetHeight<innerHeight*.25?ledger:nav).scrollIntoView({block:'start'})
  }
  form.addEventListener('input',updateLedger);form.addEventListener('input',updateDraft)
  form.addEventListener('change',updateLedger);form.addEventListener('change',updateDraft)
  form.addEventListener('submit',e=>{
   if(!readyDraft){e.preventDefault();e.stopImmediatePropagation();return}
   if(stage<4){e.preventDefault();e.stopImmediatePropagation();go(stage+1);return}
   for(let n=bulk?3:1;n<4;n++)if(!check(n)){e.preventDefault();e.stopImmediatePropagation();return}
  },true)
  const renderPacks=displayPacks
  displayPacks=()=>{renderPacks();visible()}
  const bulkDetails=node('div','','bulk-description'),bulkFiles=node('details','','bulk-files')
  const splitPanel=node('fieldset','','bulk-split'),splitRows=node('div','','bulk-destinations')
  const readDestinations=()=>[...splitRows.children].map(row=>{const [place,quantity]=row.querySelectorAll('input');return {place:place.value,quantity:quantity.value}})
  const splitAdd=button(t('Add another destination','أضف وجهة أخرى'),()=>addDestination({},true))
  function addDestination(d={},focus=false){
    if(splitRows.children.length>=8)return
    const group=node('div','','bulk-destination')
    const place=node('input'),count=node('input'),placeLabel=node('label',t('City or destination','المدينة أو مكان التوصيل')),countLabel=node('label',t('Gifts','عدد الهدايا'))
    place.maxLength=80;place.dir='auto';place.value=typeof d.place==='string'?d.place.slice(0,80):''
    count.inputMode='numeric';count.maxLength=7;count.value=String(d.quantity??'').slice(0,7)
    placeLabel.append(place);countLabel.append(count)
    const remove=button(t('Remove','إزالة'),()=>{const next=group.nextElementSibling||group.previousElementSibling;group.remove();refreshDestinations();next?.querySelector('input').focus();updateDraft()})
    group.append(placeLabel,countLabel,remove);splitRows.append(group);refreshDestinations()
    if(focus){place.focus();updateDraft()}
  }
  function refreshDestinations(){
    splitAdd.hidden=splitRows.children.length>=8
    for(const [i,row] of [...splitRows.children].entries()){
      row.setAttribute('role','group');row.setAttribute('aria-label',t('Destination ','مكان التوصيل ')+number(i+1))
      const remove=row.querySelector('button');remove.hidden=splitRows.children.length<=2
      remove.setAttribute('aria-label',t('Remove destination ','احذف وجهة التوصيل ')+number(i+1))
    }
  }
  if(bulk){
    stage=3;form.classList.add('bespoke-brief')
    studioPanel.hidden=true;$('.preview-invite').hidden=true
    const explain=node('p',t('Tell us the occasion, what should go inside, and any colours or finishes you have in mind. No need to choose individual products first.','اذكر المناسبة ومحتويات الهدية والألوان أو التشطيبات التي تفضّلها. لا يلزم اختيار المنتجات أولًا.'))
    const notes=field('notes'),label=notes.labels[0]
    label.textContent=t('What would you like made?','ماذا تريد أن نجهّز لك؟')
    notes.placeholder=t('Example: New-hire gift boxes with a notebook, pen and printed welcome card.','مثال: علب ترحيب للموظفين الجدد، تحتوي على دفتر وقلم وبطاقة ترحيب مطبوعة.')
    bulkDetails.append(explain,label,notes);heading.after(bulkDetails);extra.hidden=true
    field('mode').labels[0].textContent=t('Quantity','الكمية')
    field('quantity').labels[0].textContent=t('Exact number of gifts','عدد الهدايا بالضبط')
    if(!previous.mode){field('mode').value='unknown';field('mode').dispatchEvent(new Event('change',{bubbles:true}))}
    field('company').labels[0].textContent=t('Company name (required for corporate requests)','اسم الشركة (مطلوب لطلبات الشركات)')
    method.add(new Option(t('Split across destinations','التوصيل إلى أكثر من وجهة'),'split'))
    method.onchange=()=>{cityLabel.hidden=city.hidden=method.value!=='city';splitPanel.hidden=stage!==3||method.value!=='split'}
    splitPanel.append(node('legend',t('Delivery split','توزيع التوصيل')),node('p',t('City and gift count only. Confirm full addresses with Papillon later.','اذكر المدينة وعدد الهدايا فقط. تُؤكد العناوين الكاملة مع بابيون لاحقًا.')),splitRows,splitAdd)
    delivery.append(splitPanel);splitPanel.hidden=true;addDestination();addDestination()
    looseLabel.firstChild.textContent=t('Your logo (optional)','شعارك (اختياري)')
    bulkFiles.append(node('summary',t('Add a logo or inspiration photos (optional)','أضف شعار أو صور مرجعية (اختياري)')),looseArt,refCard)
    $('.when').after(bulkFiles)
    requestAnimationFrame(()=>nav.scrollIntoView({block:'start',behavior:'instant'}))
  }
  if(!bulk&&location.hash==='#inspiration'){stage=2;requestAnimationFrame(()=>refCard.scrollIntoView({block:'center'}))}
  visible()

  form.hidden=false;$('#review-submit').disabled=false;$('#review-submit').textContent=t('Review quote request','راجع طلب عرض السعر');
  ;(async()=>{
    let recovered=false
    const stopWait=window.papillonWait?.(draftStatus,t('Restoring saved artwork','بنتحمّل التصميمات المحفوظة'))||(()=>{})
    try{
      const meta=JSON.parse(session.get(draftTextKey)||'null')
      if(meta?.until>Date.now()&&!draftTextDirty){
        chosen=entryRecipient||recipient(meta.recipient);totals()
        for(const k of ['notes','occasion','date'])if(typeof meta.values?.[k]==='string')field(k).value=meta.values[k]
        if([...method.options].some(x=>x.value===meta.delivery)){method.value=meta.delivery;method.onchange()}
        if(typeof meta.city==='string')city.value=meta.city
        if(bulk&&Array.isArray(meta.destinations)&&meta.destinations.length>=2){
          splitRows.replaceChildren();meta.destinations.slice(0,8).forEach(d=>addDestination(d))
        }
        if(meta.at===draftStageKey()&&(bulk?[3,4]:[1,2,3,4]).includes(meta.stage))stage=meta.stage
        recovered=Object.values(meta.values||{}).some(Boolean)||!!meta.city
      }else if(meta&&meta.until<=Date.now())session.remove(draftTextKey)
      const db=await draftDB
      if(!db||!textAvailable)throw Error('Draft storage unavailable')
      const entry=await filesOp(db,'readonly',s=>s.get(draftID))
      if(completeOrder)return
      if(entry?.until>Date.now()&&!draftFileDirty){
        for(const p of packs)if(entry.packs?.[p.draftID] instanceof Blob){p.file=entry.packs[p.draftID];p.url=URL.createObjectURL(p.file);recovered=true}
        const [first,...more]=(entry.refs||[]).filter(f=>f instanceof Blob).slice(0,5)
        if(first){refFile=first;refImg.src=URL.createObjectURL(first);refImg.hidden=refRemove.hidden=false;refRemove.textContent=t('Clear photos','احذف الصور')
         for(const file of more){const img=new Image();img.src=URL.createObjectURL(file);refImg.after(img);refs.push({img,file})}
         $('#inspiration span').textContent=t('Add reference photos · ','أضف صور مرجعية · ')+number(1+refs.length)+'/5';photos();recovered=true}
        if(entry.loose instanceof Blob){separateLogo=entry.loose;looseStatus.textContent=t('Logo restored.','استُعيد الشعار.');showLoose();recovered=true}
        studioFile=entry.studioFile instanceof Blob?entry.studioFile:null;studioSettings=entry.studioSettings||null
        if(studioFile&&studioPanel.open&&!$('.start21')&&design)await restoreStudioFile()
        if(recovered)announce('Draft restored. Re-enter contact details before sending.','استُعيدت المسودة. أدخل بيانات التواصل قبل الإرسال.')
      }
    }catch{invalidStorage()}finally{
      readyDraft=true;stopWait()
      if(!completeOrder){
       displayPacks();visible()
       if(recovered||previous.mode&&(packs.length||selected.length)){
        announce('Unsent draft · last saved step '+stage,'مسودة مش مبعوتة · آخر خطوة محفوظة '+stage)
        resumeDraft.hidden=false
       }
       if(draftFileDirty)saveDraftFiles()
       window.mountInquiry?.({
         field,pick,track,form,review,refInput,refStatus,photoActions,feedback,checkPanel,consent,
         pieces:()=>[...packs.map(title),...lines().map(l=>ids.get(l.id).name+(l.units>1?' × '+l.units:''))],
         recipient:()=>chosen,
         hasLoose:()=>selected.length>0,
         quoteItems(){
          const source=itemSource
          const whole=packs.map((p,i)=>({
           name:title(p),group:true,qty:p.qty,reference:Object.hasOwn(setPhoto,p.key)?kitPhoto(p.key):source(p.lines[0]?.id),
           detail:p.lines.map(l=>number(l.units)+' × '+ids.get(l.id).name).join(' · '),
           remove:()=>{if(packs[i]===p)discard(i)}
          }))
          return whole.concat(lines().map(l=>({
           name:ids.get(l.id).name,group:false,reference:source(l.id),
           detail:t('Units per pack','القطع في كل علبة')+' · '+number(l.units),
           remove:()=>Array.from(document.querySelectorAll('#choices [data-remove]')).find(b=>b.dataset.remove===l.id)?.click()
          })))
         },
         setQuantities:()=>packs.map(p=>({name:title(p),qty:p.qty||'',units:p.lines.reduce((n,l)=>n+Number(l.units),0)})),
         updateSetQuantity(i,value){const input=stack.querySelectorAll('.pack-qty')[i];if(input){input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))}},
         hasLogo:()=>!!separateLogo, remember,
         preview(){return reviewDraft()},
         prepareSend(){
           const fail=(message,key)=>({message,key});
           const key=Object.keys(tests).find(k=>!tests[k](value(k)));
           if(key)return fail($('#error-'+key).textContent,key);
           if(refBusy||refError||attachLoose.disabled)return fail(refStatus.textContent||t('Finish adding artwork first.','أكمل رفع الملفات أولاً.'));
           if(!hasGiftOrNote())
             return fail(t('Describe your request in the notes or choose a gift in step one.','اكتب تفاصيل الطلب في الملاحظات أو اختر هدية من الخطوة الأولى.'),'notes');
           stage=4;visible();
           if(bulk&&!check(3))return fail($('.flow-error')?.textContent||t('Check your delivery details.','راجع تفاصيل التوصيل.'));
           prepareReview();
           if(review.hidden)return fail($('.flow-error')?.textContent||$('.pack-error:not(:empty)')?.textContent||packError.textContent||t('Check your request details before sending.','راجع تفاصيل الطلب قبل الإرسال.'));
           return {draft};
         },
         resume(){invalidate();form.hidden=false;stage=1;visible()},
         onStudioHandoff(handler){studioHandoff=handler},
         submitted:()=>completeOrder
       })
      }
    }
  })()

}
const filters=$('#discovery');
if(filters){
  const norm=s=>digits(s.normalize('NFKD').toLowerCase()).replace(/[\u064b-\u065fـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[ى]/g,'ي').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
    .replace(/power\s*bank(s?)/g,'power bank$1').replace(/ram(a?dan|adhan|adn)\b/g,'ramadan').replace(/باور\s*بنك/g,'باور بانك').replace(/\b(?:usb\s*c|type\s*c|usbc)\b/g,'usb c');
  const f=k=>filters.elements.namedItem(k),keys=['track','product','occasion','q'];
  const audience={
    clients:['set-christmas','set-eid','set-easter','ramadan-box','corporate-chocolate-grid','award','boxed-pens','portfolio','executive-desk-kit','seasonal-corporate-hamper','eid-box','easter-box','set-executive','set-ramadan','set-recognition','card-holder','set-chocolate'],
    team:['set-summer','set-winter','set-christmas','set-eid','set-easter','tote','charging-cable','power-bank','notebook','boxed-pens','card-holder','desk-lamp','award','set-welcome','set-office','set-recognition','set-executive','set-single']
  }
  const matches=(x,q)=>norm([x.name,x.aliases,x.id==="charging-cable"?"USB C كابل تايب سي شاحن":"",products[x.product],...x.occasions.map(o=>occasions[o])].join(' ')).includes(norm(q));
  const modes=node('div','','browse-modes'),pages=node('nav','','result-pages')
  pages.setAttribute('aria-label',t('Catalogue pages','صفحات الكتالوج'))
  const pageSize=12
  let kind='',page=1
  for(const [key,name] of [['',t('All gifts','كل الهدايا')],['sets',t('Sets','الأطقم')],['pieces',t('Individual pieces','قطع منفردة')]]){
    const b=node('button');b.type='button';b.dataset.kind=key;b.setAttribute('role','radio')
    const label=node('span',name,'segment-label');
    if(key==='pieces'){
      label.replaceChildren(node('span',name,'segment-long'),node('span',t('Pieces','قطع'),'segment-short'))
    }
    b.append(label)
    b.onclick=()=>{f('product').value=key==='sets'?'sets':'';kind=key;apply('push')}
    modes.append(b)
  }
  const modeButtons=[...modes.querySelectorAll('[role=radio]')];
  const indicator=node('span','','segment-indicator');indicator.setAttribute('aria-hidden','true');modes.prepend(indicator);
  function measureIndicator(){
    const active=modeButtons.find(btn=>btn.getAttribute('aria-checked')==='true');
    if(!active)return;
    const box=modes.getBoundingClientRect(),label=active.firstElementChild.getBoundingClientRect();
    if(!label.width)return;
    indicator.style.setProperty('--segment-offset',(label.left-box.left-modes.clientLeft)+'px');
    indicator.style.setProperty('--segment-width',label.width+'px');
    indicator.dataset.ready='true';
  }
  if('ResizeObserver' in window){
    const resize=new ResizeObserver(measureIndicator);
    resize.observe(modes);modeButtons.forEach(b=>resize.observe(b));
  }else window.addEventListener('resize',measureIndicator,{passive:true})
  document.fonts?.ready.then(measureIndicator)
  modes.addEventListener('keydown',event=>{
    const at=modeButtons.indexOf(event.target);
    if(at<0)return;
    const active=modeButtons.filter(b=>!b.disabled&&b.getAttribute('aria-disabled')!=='true');
    if(!active.length)return
    const i=active.indexOf(event.target),key=event.key;
    const step=key==='ArrowLeft'?(ar?1:-1):key==='ArrowRight'?(ar?-1:1):key==='ArrowUp'?-1:key==='ArrowDown'?1:0;
    const target=key==='Home'?active[0]:key==='End'?active.at(-1):step?active[(i+step+active.length)%active.length]:null;
    if(target){event.preventDefault();target.click();target.focus()}
  })
  const collection=$('.collection')
  const arranged=[...collection.querySelectorAll('.piece')]
  const conceptLine=el=>/design concept|illustrative concept|تصوّر (?:للتصميم|تصميمي)/i.test(el.textContent)
  const isConcept=card=>!!card.dataset.illustration||!!card.dataset.design||[...card.querySelectorAll('.details-copy .type,.details-copy .evidence')].some(conceptLine)
  const hasPhoto=card=>{
    const img=card.querySelector('.plate__photo img')
    return /[.]webp$/.test(img?.dataset.src||img?.getAttribute('src')||'')&&!isConcept(card)&&!card.dataset.illustration
  }
  const chapters=[t('Gift sets','أطقم الهدايا'),t('Individual pieces','قطع منفردة')]
    .map(label=>({heading:node('h2',label,'catalogue-chapter'),cards:[]}))
  for(const card of arranged){
    const group=card.classList.contains('setpiece')?0:1
    chapters[group].cards.push(card)
  }
  for(const {cards} of chapters)cards.sort((a,b)=>Number(hasPhoto(b))-Number(hasPhoto(a)))
  // A short mixed opening spread. Retain all IDs and page numbers in browser history.
  const featuredOrder=[]
  for(let offset=0;offset<Math.max(...chapters.map(x=>x.cards.length));offset+=6){
    for(const group of chapters)featuredOrder.push(...group.cards.slice(offset,offset+6))
  }
  const resultHeading=node('h2','','catalogue-chapter')
  const names=new Map(arranged.map(c=>[c,c.querySelector('h3,h2').textContent]))
  const compare=new Intl.Collator(ar?'ar':'en',{sensitivity:'base',numeric:true});
  const sortArea=node('label','','catalogue-sort'),sort=node('select');
  sortArea.append(node('span',t('Sort','الترتيب'),'sort-caption'));
  sort.name='sort';
  sort.append(new Option(t('Featured','المختارات'),'featured'),new Option(t('Name: ascending','بالاسم: تصاعدي'),'name'),new Option(t('Name: descending','بالاسم: تنازلي'),'reverse'));
  sortArea.append(sort);$('.summary').append(sortArea);sort.onchange=()=>apply('push');
  const custom=$('.custom-start'),customArea=node('p','','catalogue-custom-end');
  customArea.append(custom);$('#missing').after(customArea);
  const controlBlock=node('div','','catalogue-controls')
  const top=node('div','','catalogue-search-row')
  filters.before(controlBlock);controlBlock.append(modes,filters)
  modes.setAttribute('role','radiogroup');modes.setAttribute('aria-label',t('Gift type','نوع الهدية'))
  const refine=node('button','','refine20'),showResults=node('button','','show-filtered');
  refine.type='button';refine.setAttribute('aria-haspopup','dialog')
  const search=filters.querySelector('input[type="search"]'),searchLabel=search.parentElement;
  const searchShell=node('div','','control-search'),clear=node('button','','control-clear');
  search.id='catalogue-search-value';searchLabel.replaceChildren(document.createTextNode(t('Search gifts','ابحث في الهدايا')));
  searchLabel.className='discovery-search-label';searchLabel.htmlFor=search.id;
  clear.type='button';clear.setAttribute('aria-label',t('Clear search','امسح البحث'));
  const clearIcon=node('span','×');clearIcon.setAttribute('aria-hidden','true');clear.append(clearIcon);
  searchShell.append(searchLabel,search,clear);
  clear.onclick=()=>{search.value='';search.focus();search.dispatchEvent(new Event('input',{bubbles:true}))};
  top.append(searchShell,refine);filters.prepend(top);
  const filterLabel=node('span',t('Filters','الفلاتر')),filterBadge=node('span','','refine-count');
  filterBadge.setAttribute('aria-hidden','true');refine.append(filterLabel,filterBadge);
  filters.querySelectorAll(':scope > label:has(select)').forEach(label=>label.hidden=true);
  const filterSheet=node('dialog','','catalogue-sheet catalogue-refine-sheet');
  filterSheet.id='catalogue-filter-options';filterSheet.setAttribute('aria-labelledby','catalogue-filters-title');
  refine.setAttribute('aria-controls',filterSheet.id);
  const chrome=node('header','','catalogue-sheet-head'),filterHeading=node('h2',t('Filters','الفلاتر'));
  filterHeading.id='catalogue-filters-title';
  const closeFilters=node('button',t('Close','إغلاق'),'sheet-close');closeFilters.type='button';
  chrome.append(filterHeading,closeFilters);
  const choices=node('div','','sheet-filter-groups');
  const actions=node('div','','sheet-actions');
  const resetFilters=node('button',t('Reset filters','إعادة ضبط الفلاتر'),'sheet-quiet');
  resetFilters.type=showResults.type='button';
  actions.append(showResults,resetFilters);
  filterSheet.append(chrome,choices,actions);bodyMain().append(filterSheet);
  let pending={};
  const applyKind=(product,prior)=>product?(product==='sets'?'sets':'pieces'):prior;
  const recordMatches=(x,state,displayKind)=>{const {track,product,occasion,q}=state;
   return (displayKind!=='pieces'||x.product!=='sets')&&(!track||track==='all'||track===x.track||audience[track]?.includes(x.id))&&(!product||product==='individual'||product===x.product)&&(!occasion||x.occasions.includes(occasion))&&matches(x,q)
  };
  const records=[...items,...(window.papillon.sets||[])];
  const groups=[];
  for(const key of keys.slice(0,3)){
   const group=node('fieldset'),source=f(key),legend=node('legend',source.parentElement.firstChild.textContent.trim());
   const pills=node('div','','filter-pills');
   const controls=[...source.options].map(option=>{
    const label=node('label','','filter-pill'),radio=node('input');radio.type='radio';radio.name='sheet-'+key;radio.value=option.value;
    radio.onchange=()=>{pending[key]=radio.value;if(key==='product')pending.kind='';updatePreview()};
    label.append(radio,node('span',option.textContent));pills.append(label);return radio;
   });
   group.append(legend,pills);choices.append(group);groups.push([key,controls]);
  }
  function updatePreview(){
   const count=records.filter(x=>recordMatches(x,{...pending,q:search.value.trim()},applyKind(pending.product,pending.kind))).length;
   showResults.textContent=t('Show '+number(count)+(count===1?' gift':' gifts'),'اعرض النتائج · '+number(count));
   resetFilters.disabled=!keys.slice(0,3).some(k=>pending[k])&&!pending.kind;
  }
  showResults.setAttribute('aria-live','polite');
  function paintPending(){for(const [k,controls] of groups)for(const radio of controls)radio.checked=radio.value===pending[k];updatePreview()}
  closeFilters.onclick=()=>filterSheet.close();
  filterSheet.addEventListener('close',()=>refine.focus({preventScroll:true}));
  refine.onclick=()=>{
   pending={...Object.fromEntries(keys.slice(0,3).map(k=>[k,f(k).value])),kind};
   paintPending();filterSheet.showModal();closeFilters.focus({preventScroll:true});
  }
  resetFilters.onclick=()=>{pending={track:'',product:'',occasion:'',kind:''};paintPending();showResults.focus({preventScroll:true})};
  showResults.onclick=()=>{
   for(const k of keys.slice(0,3))f(k).value=pending[k];
   kind=pending.kind;filterSheet.close();apply('push');
  };
  const updateFilters=()=>{
   const count=keys.slice(0,3).filter(k=>f(k).value).length;
   filterBadge.hidden=!count;filterBadge.textContent=count?number(count):'';
   refine.setAttribute('aria-label',t('Filters','الفلاتر')+(count?t(', '+number(count)+' active','، '+number(count)+' مفعّلة'):''));
   clear.hidden=search.value.length===0;
  };
  function bodyMain(){return $('#main')}
  $('.collection').after(pages)
  
  function paginate(cards){
    const total=Math.ceil(cards.length/pageSize)
    page=Math.min(Math.max(1,page),total||1)
    const offset=(page-1)*pageSize
    cards.forEach((card,i)=>{
      card.hidden=i<offset||i>=offset+pageSize
      if(card.hidden)return
      const img=card.querySelector('.plate__photo img')
      if(img){
        const lead=card.classList.contains('is-lead')
        img.sizes=lead
          ? 'auto, (max-width:660px) calc(100vw - 40px), 48vw'
          : 'auto, (max-width:359px) calc(100vw - 40px), (max-width:880px) 44vw, (max-width:1440px) 29vw, 404px'
        if(img.dataset.src){img.srcset=img.dataset.set;img.src=img.dataset.src;delete img.dataset.src}
      }
    })
    pages.replaceChildren();pages.hidden=total<2
    for(let i=1;i<=total;i++){
      const btn=node('button',number(i));btn.type='button'
      btn.setAttribute('aria-label',t('Page ','صفحة ')+number(i))
      if(page===i)btn.setAttribute('aria-current','page')
      btn.onclick=()=>{if(page===i)return;page=i;apply('page');const first=$('.piece:not([hidden])');if(first){first.tabIndex=-1;first.focus({preventScroll:true});first.scrollIntoView({block:'start'})}}
      pages.append(btn)
    }
    if(total>1)$('#result-count').prepend(number(offset+1)+'–'+number(Math.min(cards.length,offset+pageSize))+' / ')
    return cards.slice(offset,offset+pageSize)
  }
  // Read positions once before sorting, then animate only survivors on screen.
  function measureCards(){
    const rects=new Map()
    for(const card of arranged)if(!card.hidden){
     const r=card.getBoundingClientRect()
     if(r.top<innerHeight+60&&r.bottom>=-60)rects.set(card,r)
    }
    return rects
  }
  let eligibleCards=[];
  function apply(mode){
    const animate=mode==='push'&&document.activeElement!==search&&window.gsap&&!navigator.connection?.saveData&&matchMedia('(prefers-reduced-motion:no-preference)').matches
    const before=animate?measureCards():null
    const u=new URL(location.href),state={},labels=[];
    if(!mode){const saved=u.searchParams.get('sort');sort.value=['name','reverse'].includes(saved)?saved:'featured'}
    if(sort.value==='featured')u.searchParams.delete('sort');else u.searchParams.set('sort',sort.value);
    const currentSort=sort.value
    const ranked=currentSort==='featured'?arranged:arranged.slice().sort((a,b)=>{
      const c=compare.compare(names.get(a),names.get(b));
      return currentSort==='reverse'?-c:c
    });
    for(const k of keys){
      if(!mode)f(k).value=u.searchParams.get(k)==='all'&&k==='track'?'':u.searchParams.get(k)||'';
      const v=f(k).value.trim();
      state[k]=v;u.searchParams.delete(k);
      if(v&&(k!=='track'||v!=='all')){u.searchParams.set(k,v);labels.push(k==='q'?v:f(k).selectedOptions[0].textContent)}
    }
    if(!mode){kind=u.searchParams.get('show')==='pieces'?'pieces':'';page=Number(u.searchParams.get('page'))||1}
    else if(mode!=='page'&&mode!=='reveal')page=1
    if(!Number.isSafeInteger(page)||page<1)page=1
    if(state.product)kind=state.product==='sets'?'sets':'pieces'
    for(const btn of modeButtons){
      const checked=btn.dataset.kind===kind;
      btn.setAttribute('aria-checked',String(checked));btn.tabIndex=checked?0:-1;
    }
    measureIndicator();
    u.searchParams.delete('show');if(kind==='pieces'&&!state.product)u.searchParams.set('show','pieces')
    u.searchParams.delete('page');if(page>1)u.searchParams.set('page',page)
    if(mode&&u.hash.startsWith('#item-'))u.hash=''
    if(mode==='page')mode='push'
    if(mode==='reveal')mode='replace'
    if(mode&&u.href!==location.href)history[mode+'State'](null,'',u);
    const {track,product,occasion,q}=state;updateFilters()
    const nav=$('.buyer-path')
    nav.hidden=!['clients','team','corporate'].includes(track)
    nav.querySelectorAll('a[href^="?"]').forEach(link=>{
      const v=link.getAttribute('href').split('=')[1]
      if(v===track)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')
      link.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();f('track').value=v;apply('push')}
    })
    const params=new URLSearchParams();
    if(track&&track!=='all')params.set('track',Object.hasOwn(audience,track)?'corporate':track);
    if(occasion)params.set('occasion',occasion);
    const dest=new URL('../inquiry/',location.href);
    dest.search=params;
    all('[data-continue]').forEach(a=>{a.dataset.destination=dest.pathname+dest.search+dest.hash;if(packs.length+selected.length)a.setAttribute('href',dest.pathname+dest.search+dest.hash);else a.removeAttribute('href')});
    params.set('custom','1');
    if(product&&product!=='individual')params.set('product',product);
    if(q)params.set('q',q);
    dest.search=params;$('.custom-start').setAttribute('href',dest.pathname+dest.search);dest.hash='field-notes';$('#missing').setAttribute('href',dest.pathname+dest.search+dest.hash);
    let count=0;
    for(const x of records){
      const card=document.getElementById('item-'+x.id);
      const visible=recordMatches(x,state,kind);
      card.hidden=!visible;
      if(visible){
        count++;
      }
    }
    $('#result-count').textContent=[t(count+(count===1?' result':' results'),'النتائج: '+number(count)),...(kind==='pieces'&&product!=='individual'?[t('Individual pieces','قطع منفردة')]:[]),...labels].join(' · ');
    $('#reset').hidden=!labels.length&&!kind&&page===1&&sort.value==='featured';
    $('#empty').hidden=!!count;
    const featured=currentSort==='featured'&&!kind&&!labels.length
    const matches=ranked.filter(card=>!card.hidden)
    const order=featured?chapters.flatMap(({heading,cards})=>[heading,...cards]):[...(count?[resultHeading]:[]),...ranked]
    const promo=$('.studio-links')
    const current=[...collection.children].filter(n=>n!==promo)
    if(current.length!==order.length||order.some((el,i)=>el!==current[i]))collection.replaceChildren(...order,promo)
    const pagedCards=eligibleCards=featured?featuredOrder.filter(card=>!card.hidden):matches
    for(const card of arranged)card.classList.toggle("is-lead",featured&&page===1&&card===pagedCards[0])
    paginate(pagedCards)
    if(featured)for(const chapter of chapters)chapter.heading.hidden=!chapter.cards.some(card=>!card.hidden)
    if(before)for(const [el,r] of measureCards()){
      const old=before.get(el)
      const x=old?old.left-r.left:0,y=old?old.top-r.top:12
      if(!x&&!y)continue
      gsap.fromTo(el,{x,y},{x:0,y:0,duration:.255,ease:'power2.out',overwrite:'auto',clearProps:'transform'})
    }
    resultHeading.textContent=t(count+(count===1?' result':' results'),'النتائج: '+number(count))
    promo.hidden=!featured||!count
    ;(count?pages:$('#empty')).after($('#missing'))
    locales();
  }
  let typing=false;
  filters.addEventListener('submit',e=>{e.preventDefault();typing=false;apply('push')});
  f('q').addEventListener('input',()=>{apply(typing?'replace':'push');typing=true});
  f('q').addEventListener('blur',()=>typing=false);
  filters.addEventListener('change',e=>{if(e.target.tagName==='SELECT'){if(e.target===f('product'))kind='';typing=false;apply('push')}});
  $('#reset').onclick=()=>{filters.reset();sort.value='featured';kind='';typing=false;apply('push');search.focus()};
  addEventListener('popstate',()=>{typing=false;apply(null)});
  apply(null);
  // Share the existing invariant item anchors across languages; overlays are not routes.
  document.addEventListener('DOMContentLoaded',()=>{
   const pieces=new Map(records.map(record=>['item-'+record.id,record]));
   const cardInfo=new Map();
   const detail=node('dialog','','catalogue-sheet catalogue-piece-sheet');
   detail.id='catalogue-piece-detail';detail.setAttribute('aria-labelledby','catalogue-piece-title');
   const bar=node('header','','catalogue-sheet-head');
   const context=node('span',t('Catalogue','الكتالوج'),'sheet-context');
   const close=node('button',t('Close','إغلاق'),'sheet-close');close.type='button';
   bar.append(close);
   const content=node('div','','piece-sheet-inner');detail.append(bar,content);bodyMain().append(detail);
   const finish=t('Finish confirmed on the proof.','يُؤكَّد التشطيب في نموذج الاعتماد.')
   const examples={'silver-tray-roses':'tray','ramadan-box':'ramadan'}
   const included={
    'silver-tray-roses':t('Wrapped chocolate roses on a presentation tray.','وردات شوكولاتة مغلّفة على صينية تقديم.'),
    'ramadan-box':t('A Ramadan gift tin with your choice of contents.','علبة رمضانية بمحتويات من اختيارك.'),
    'charging-cable':t('Charging cables and keychains.','كابلات شحن وميداليات مفاتيح.'),
    notebook:t('Notebooks and organisers with personalised covers.','دفاتر ومفكرات بأغلفة مخصّصة.'),
    'corporate-chocolate-grid':t('Chocolates in printed wrappers.','شوكولاتة بأغلفة مطبوعة.'),
    award:t('A crystal award for the recipient.','درع تكريم من الكريستال.'),
    'power-bank':t('A power bank with your logo.','شاحن متنقل يحمل شعارك.'),
    tote:t('A canvas tote bag.','حقيبة من قماش الكانفاس.'),
    'boxed-pens':t('Pens with optional presentation boxes.','أقلام مع خيار إضافة علب تقديم.'),
    'satin-bow-tulle-favour':t('Favours with satin bows and tags.','توزيعات بفيونكات ساتان وبطاقات.'),
    'printed-chocolate-glass-box':t('Wrapped chocolates in a glass keepsake box.','شوكولاتة مغلّفة في علبة زجاجية.'),
    'desk-lamp':t('A lamp for the desk.','مصباح للمكتب.'),
    'card-holder':t('A holder for business cards.','حامل لبطاقات العمل.'),
    portfolio:t('An executive portfolio.','حافظة مستندات تنفيذية.'),
    'executive-desk-kit':t('A notebook and pen in a presentation box.','دفتر وقلم في علبة تقديم.'),
    'seasonal-corporate-hamper':t('A seasonal gift assortment.','تشكيلة من الهدايا الموسمية.'),
    'full-table':t('Trays, favours and chocolates.','صوانٍ وتوزيعات وشوكولاتة.'),
    'eid-box':t('A custom Eid gift box.','علبة هدايا مخصّصة للعيد.'),
    'easter-box':t('A custom Easter gift box.','علبة هدايا مخصّصة لعيد القيامة.')
   }
   let savedScroll=0
   function keepListPosition(){
    if(scrollY!==savedScroll)window.scrollTo({top:savedScroll,behavior:'instant'})
   }
   function focusDrawer(){
    if(!detail.open)return
    if(!detail.contains(document.activeElement))close.focus({preventScroll:true})
    keepListPosition()
   }
   // Initial fragment navigation can run after the dialog has acquired focus.
   addEventListener('load',()=>requestAnimationFrame(focusDrawer),{once:true})
   // Focus and accessibility navigation can centre a control before pointerdown.
   // Track the preceding viewport, but never undo deliberate list scrolling.
   // Leave already visible controls in place during centred scroll-into-view.
   const openers='.piece-details-action,.piece-title-link,.catalogue-photo-details,.tile-opener'
   const visibleOpeners=new Set()
   function alignOpeners(){
    if(detail.open)return
    const style=getComputedStyle(document.documentElement)
    const top=parseFloat(style.scrollPaddingTop)||0,bottom=innerHeight-(parseFloat(style.scrollPaddingBottom)||0)
    const offsets=Array.from(visibleOpeners,el=>{
     const box=el.getBoundingClientRect()
     return [el,box.top>=top && box.bottom<=bottom?box.top+box.bottom-top-bottom:0]
    })
    for(const [el,offset] of offsets){
     el.style.scrollMarginTop=Math.max(0,offset)+'px'
     el.style.scrollMarginBottom=Math.max(0,-offset)+'px'
    }
   }
   const watch=new IntersectionObserver(entries=>{
    for(const entry of entries){
     if(entry.isIntersecting)visibleOpeners.add(entry.target)
     else {visibleOpeners.delete(entry.target);entry.target.style.scrollMarginTop=entry.target.style.scrollMarginBottom=''}
    }
    alignOpeners()
   })
   addEventListener('scrollend',alignOpeners)
   addEventListener('resize',alignOpeners)
   let press=null
   collection.addEventListener('pointerdown',event=>{
    const control=event.target.closest(openers)
    press=control && event.button===0?{control,y:scrollY}:null
   },true)
   collection.addEventListener('pointercancel',()=>{press=null})
   addEventListener('scroll',()=>{if(detail.open)keepListPosition()},{passive:true})
   const heroLayout=document.querySelector('.catalogue-feature__layout')
   const releaseHero=()=>heroLayout?.style.removeProperty('grid-template-columns')
   let trigger, fallback, opened, selectionObserver, sharedReturn, closing=false;
   const inPageEntries=new Set();
   const siteHeader=document.querySelector('.header');
   function fitBelowHeader(){
    // The desktop sheet may open via a deep link or after scrolling the catalogue.
    const bottom=siteHeader?.getBoundingClientRect().bottom||0;
    const visibleHeight=Math.max(0,Math.min(bottom,window.innerHeight/3));
    detail.style.setProperty('--piece-sheet-top',Math.ceil(visibleHeight)+'px');
   }
   addEventListener('resize',()=>{if(detail.open){releaseHero();fitBelowHeader()}},{passive:true});
   function push(key,direct=false){
    const link=new URL(location.href);link.hash=key;
    if(!direct)inPageEntries.add(key)
    history.pushState({...history.state,papillonDetail:key,papillonDirect:direct},'',link);
   }
   function restore(){
    const key=location.hash.slice(1),info=cardInfo.get(key);
    if(!info){if(detail.open)detail.close();locales();return}
    if(opened===key&&detail.open){locales();return}
    if(!history.state?.papillonDetail){
     savedScroll=scrollY
     const base=new URL(location.href);base.hash='';
     history.replaceState(history.state,'',base);
     push(key,true);
    }
    show(key,info);
   }
   function capRaster(img){
    const sizes=typeof papillonRasterWidths==='undefined'?{}:papillonRasterWidths;
    const candidates=[img.dataset.src||img.getAttribute('src')||'',...(img.dataset.set||img.getAttribute('srcset')||'').split(',').map(s=>s.trim().split(/\s+/)[0])];
    const widths=candidates.map(path=>sizes[path.split('/').at(-1)]||Number(path.match(/concept-[\w-]+-(400|448)\.webp$/)?.[1])).filter(Boolean);
    if(widths.length)img.style.setProperty('--catalogue-pixel-width',Math.max(...widths)+'px');
   }
   // The photograph stays in place until the shopper asks to turn the object.
   const views3D=new Map(['notebook','tote','award','card-holder','charging-cable','boxed-pens','power-bank','ramadan-box','corporate-chocolate-grid'].map(id=>[id,id]))
   views3D.set('silver-tray-roses','tray')
   views3D.set('executive-desk-kit','box')
   views3D.set('set-executive','box')
   views3D.set('set-ramadan','ramadan-box')
   views3D.set('set-chocolate','corporate-chocolate-grid')
   let retireView=()=>{}
   function offerStudy(media,record){
    const id=views3D.get(record.id)
    if(!id)return
    const ar=document.documentElement.lang==='ar'
    const reduced=matchMedia('(prefers-reduced-motion:reduce)')
    const action=(label,fn)=>{
     const el=node('button',label);el.type='button';el.onclick=fn;return el
    }
    const tools=node('div','','catalogue-view-actions'),stage=node('div','','catalogue-view-stage')
    const surface=node('div','','catalogue-view-surface')
    const label=node('span',t('3D concept','تصوّر ثلاثي الأبعاد'))
    const hinged=['box','ramadan-box','corporate-chocolate-grid','tote'].includes(id)
    const pose={turn:ar?.32:-.32,open:0}
    let engine=null,tween=null,epoch=0,isOpen=false,active=false
    const draw=()=>engine?.move(pose.turn,pose.open)
    const animate=(turn,open)=>{
     tween?.kill()
     if(window.gsap&&!reduced.matches&&!navigator.connection?.saveData)tween=gsap.to(pose,{turn,open,duration:.54,ease:'power2.inOut',onUpdate:draw})
     else{Object.assign(pose,{turn,open});draw()}
    }
    const rotate=action(t('Rotate','تدوير'),()=>animate(pose.turn+(ar?-1:1)*Math.PI/3,Number(isOpen)))
    const lid=action(t('Open','افتح'),()=>{
     isOpen=!isOpen
     lid.textContent=isOpen?t('Close','أغلق'):t('Open','افتح')
     lid.setAttribute('aria-expanded',String(isOpen));animate(ar?.18:-.18,Number(isOpen))
    })
    function dismissModel(failed=false){
     epoch++;active=false;tween?.kill()
     engine?.destroy();engine=null;isOpen=false;stage.hidden=true;surface.replaceChildren()
     rotate.hidden=lid.hidden=true
     lid.textContent=t('Open','افتح');lid.setAttribute('aria-expanded','false')
     inspect.disabled=false;inspect.setAttribute('aria-pressed','false')
     inspect.textContent=failed?t('3D unavailable · Retry','تعذّر العرض · حاول تاني'):t('View in 3D','عاين المجسم')
    }
    const inspect=action('',async()=>{
     if(active){dismissModel();return}
     const request=++epoch
     inspect.disabled=true;inspect.textContent=t('Preparing 3D…','بنجهّز المجسم…')
     try{
      const {create}=await import('/assets/objects.js?study=3')
      if(request!==epoch||!media.isConnected||!detail.open)return
      stage.hidden=false
      engine=create(surface)
      const dye=id==='tote'?'#263752':id==='notebook'?'#252329':'#761d37'
      engine.show(id,dye,null,90,{study:true,edge:['box','ramadan-box'].includes(id)?'gold':'plain'})
      surface.querySelector('canvas').addEventListener('webglcontextlost',()=>dismissModel(true),{once:true})
      active=true
      inspect.disabled=false;inspect.textContent=t('Back to image','الصورة')
      inspect.setAttribute('aria-pressed','true')
      rotate.hidden=false;lid.hidden=!hinged
      pose.turn=ar?.78:-.78;pose.open=id==='tray'?.92:0
      animate(ar?.24:-.24,0)
     }catch{if(request===epoch)dismissModel(true)}
    })
    let startX=0,base=0
    surface.onpointerdown=e=>{
     if(!active)return
     startX=e.clientX;base=pose.turn;surface.setPointerCapture(e.pointerId)
    }
    surface.onpointermove=e=>{
     if(!active||!surface.hasPointerCapture(e.pointerId)||Math.abs(e.clientX-startX)<4)return
     tween?.kill();pose.turn=base+(e.clientX-startX)*.014;pose.open=Number(isOpen);draw()
    }
    surface.setAttribute('role','img');surface.setAttribute('aria-label',record.name+' · '+label.textContent)
    inspect.className='inspect3d'
    tools.append(inspect,rotate,lid)
    stage.append(surface,label)
    media.append(stage,tools);dismissModel()
    retireView=()=>{dismissModel();retireView=()=>{}}
   }
   function show(key,info){
    retireView()
    selectionObserver?.disconnect();
    if(detail.open&&opened!==key)trigger=null;
    opened=key;fallback=info.opener;
    const media=node('div','','piece-sheet-picture');
    if(info.photo){
     const img=new Image();
     img.alt=info.photo.alt;img.decoding='async';
     // Preserve the vetted catalogue plate or line art; the old full-size image may be watermarked.
     img.src=info.photo.getAttribute('data-src')||info.photo.getAttribute('src');
     if(info.photo.dataset.set||info.photo.srcset){img.srcset=info.photo.dataset.set||info.photo.srcset;img.sizes='(max-width:767px) 100vw, 390px'}
     capRaster(img);media.append(img);
    }else{
     media.classList.add('paper-detail')
     const tile=info.tile.cloneNode(true)
     tile.querySelector('.tile-name')?.remove()
     tile.querySelector('.af-tile-material').textContent=finish
     media.append(tile)
    }
    if(info.concept)media.append(node('span',t('Design concept','تصوّر تصميمي'),'catalogue-concept-badge'))
    const text=node('div','','piece-sheet-copy'),record=pieces.get(key);
    const title=node('h2',record.name);title.id='catalogue-piece-title';title.tabIndex=-1;
    text.append(title);
    if(info.photo&&info.photoCaption)text.append(node('p',info.photoCaption,'evidence'))
    text.append(node('p',info.contents,'piece-sheet-description'))
    if(info.personalisation)text.append(node('p',info.personalisation,'piece-personalisation'))
    const mainAction=node(info.action?'button':'a','','piece-sheet-add quote-piece-action');
    if(info.action)mainAction.type='button';
    else if(info.fallbackAction){mainAction.href=info.fallbackAction.getAttribute('href');mainAction.textContent=info.fallbackAction.textContent.trim();}
    const status=node('p','','piece-sheet-status');status.setAttribute('role','status');
    const update=()=>{
     mainAction.textContent=info.action.textContent.trim();
     mainAction.setAttribute('aria-pressed',info.action.getAttribute('aria-pressed')||'false');
    };
    if(info.action){
     update();selectionObserver=new MutationObserver(update);
     selectionObserver.observe(info.action,{attributes:true,attributeFilter:['aria-pressed'],subtree:true,childList:true,characterData:true});
     mainAction.onclick=()=>{
      const was=info.action.getAttribute('aria-pressed')==='true';info.action.click();update();
      const is=info.action.getAttribute('aria-pressed')==='true';
      status.textContent=was===is?'':is?t('Added to your quote.','اتضاف لطلب عرض السعر.'):t('Removed from your quote.','اتشال من طلب عرض السعر.');
     };
    }
    if(info.action||info.fallbackAction)text.append(mainAction,status);
    if(examples[record.id]){
     const example=node('a',t('View the Atelier example','شاهد المثال في الأتيليه'),'piece-example')
     example.href='../atelier/#work-'+examples[record.id]
     text.append(example)
    }
    offerStudy(media,record)
    content.replaceChildren(media,text);
    fitBelowHeader();
    if(!detail.open){
     // The desktop hero uses vw, which changes when the scrollbar disappears.
     if(heroLayout && innerWidth>1024)heroLayout.style.gridTemplateColumns=getComputedStyle(heroLayout).gridTemplateColumns
     detail.showModal()
    }
    close.focus({preventScroll:true});detail.scrollTop=0;locales();
    keepListPosition()
    requestAnimationFrame(focusDrawer)
    if(!navigator.connection?.saveData&&matchMedia('(prefers-reduced-motion:no-preference)').matches)
     media.animate?.([{transform:'perspective(1050px) rotateX(-5deg) scale(.975)'},{transform:'none'}],{duration:270,easing:'cubic-bezier(.2,.8,.25,1)'})
   }
   function dismiss(){
    if(closing||!detail.open)return;
    if(history.state?.papillonDetail&&!history.state.papillonDirect&&inPageEntries.has(opened)){closing=true;history.back()}
    else {
     if(history.state?.papillonDirect)sharedReturn=cardInfo.get(opened)?.opener;
     const link=new URL(location.href);link.hash='';
     const state={...history.state};delete state.papillonDetail;delete state.papillonDirect;
     history.replaceState(state,'',link);detail.close();locales()
    }
   }
   close.onclick=dismiss;
   detail.addEventListener('cancel',event=>{event.preventDefault();dismiss()});
   detail.addEventListener('close',()=>{
    retireView()
    releaseHero()
    selectionObserver?.disconnect();closing=false;opened=null;
    const shared=sharedReturn;sharedReturn=null;
    const index=shared?eligibleCards.indexOf(shared.closest('.piece')):-1;
    // A shared link can point at a card beyond the first page. Keep the
    // current filters and sort, and reveal the matching page only on Close.
    if(index>=0){
     const matchingPage=Math.floor(index/pageSize)+1;
     if(page!==matchingPage){page=matchingPage;apply('reveal')}
     if(shared.getClientRects().length){
      trigger=null;shared.focus({preventScroll:true});
      shared.scrollIntoView({block:'center',behavior:'instant'});return
     }
    }
    const target=[trigger,fallback,refine].find(el=>el&&el.getClientRects().length);
    trigger=null;target?.focus({preventScroll:true});keepListPosition();
   });
   for(const card of all('#gallery .collection .piece')){
    const record=pieces.get(card.id),copy=card.querySelector('.details-copy'),action=copy?.querySelector('.plate__toggle,.include-set');
    if(!copy||!record)continue;
    const fallbackAction=action?null:copy.querySelector('a.try-logo,a.ed-link');
    const title=copy.querySelector(':is(h2,h3)');
    title.title=title.textContent;
    const frame=card.querySelector('.plate__photo')||node('div','','plate__photo paper-only');
    card.prepend(frame);
    let photo=frame.querySelector('img');
    const source=photo?.getAttribute('data-src')||photo?.getAttribute('src')||'';
    if(photo&&(!source||source.includes('/proof-'))){photo.remove();photo=null}
    const illustrated=source.endsWith('.svg');
    const concept=isConcept(card)||!!card.dataset.illustration
    const setLine=copy.querySelector('h3 ~ p:not(.evidence):not(.type)')?.textContent.trim()
    const contents=included[record.id]||setLine||record.name
    const personalisation=['eid-box','easter-box'].includes(record.id)?'':record.desc
    const extra=[...copy.querySelectorAll('.piece-detail,.proof,.set-facts,.ed-link,.fast-set,.try-logo')].filter(n=>n!==fallbackAction);
    const link=node('a',title.textContent,'piece-title-link');link.href='#'+card.id;title.replaceChildren(link);
    const openWith=(e,el)=>{
     if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
     e.preventDefault();e.stopPropagation()
     savedScroll=e.detail && press?.control===e.currentTarget?press.y:scrollY
     press=null;trigger=el
     // Save the reading position in the list entry before creating the piece entry.
     keepListPosition()
     push(card.id);restore()
    };
    const detailsLink=node('a',t('View details','عرض التفاصيل'),'piece-details-action');
    detailsLink.href='#'+card.id;detailsLink.setAttribute('aria-haspopup','dialog');
    detailsLink.setAttribute('aria-label',t('View details','عرض التفاصيل')+' · '+record.name);
    link.tabIndex=-1;link.onclick=e=>openWith(e,detailsLink);
    detailsLink.onclick=e=>openWith(e,detailsLink);
    const dock=node('div','','piece-action-dock'),row=node('div','','piece-action-row');
    dock.append(row);row.append(detailsLink);if(action||fallbackAction)row.append(action||fallbackAction);copy.append(dock);
    const info={opener:detailsLink,action,fallbackAction,photo,concept,contents,personalisation,photoCaption:copy.querySelector("[data-photo-caption]")?.textContent.trim()}
    function designedTile(){
     if(info.tile)return
     info.photo=null
     title.remove()
     for(const line of copy.querySelectorAll(':scope > p'))line.remove()
     frame.classList.remove('af-photo-plate')
     frame.classList.add('af-piece-tile')
     const tile=node('div','','af-tile-text')
     const line=['eid-box','easter-box'].includes(record.id)?finish:contents
     tile.append(node('span',products[record.product],'af-tile-category'),node('strong',record.name,'tile-name'),node('span',line,'af-tile-material'))
     info.tile=tile
     const opener=node('button','','tile-opener')
     opener.type='button';opener.tabIndex=-1;opener.append(tile);opener.onclick=e=>openWith(e,detailsLink)
     frame.append(opener)
    }
    if(photo&&!illustrated){
     const opener=node('button','','catalogue-photo-details');opener.type='button';opener.setAttribute('aria-haspopup','dialog');
     opener.setAttribute('aria-label',t('Open details','افتح التفاصيل')+' · '+record.name);
     capRaster(photo);opener.tabIndex=-1;opener.onclick=e=>openWith(e,detailsLink);opener.append(photo);frame.prepend(opener);frame.classList.add('af-photo-plate');

     const fail=()=>{opener.remove();designedTile()}
     photo.addEventListener('error',fail,{once:true})
     if(photo.getAttribute('src')&&photo.complete&&!photo.naturalWidth)fail()
    }else{
     photo?.remove();designedTile();
    }
    extra.forEach(n=>n.remove());

    cardInfo.set(card.id,info);
    if(concept){
     // Keep provenance in the detail view, clear of the photograph.
     frame.classList.add('is-illustration')
     for(const line of copy.querySelectorAll('.type,.evidence'))if(conceptLine(line))line.remove()
    }
    action?.querySelector('.bundle-photos')?.remove()
   }
   collection.querySelectorAll(openers).forEach(el=>watch.observe(el))
   // Let Back/Forward reconcile the sheet; no new entry is created during a normal popstate.
   addEventListener('popstate',()=>{closing=false;restore()});
   addEventListener('hashchange',restore);
   restore();
  },{once:true});
}
})();
