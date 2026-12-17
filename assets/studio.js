window.localNum=n=>Number(n).toLocaleString(document.documentElement.lang==='ar'?'ar-EG':'en-US')
window.packLabel=b=>{const ar=document.documentElement.lang==='ar';return b.mode==='unknown'?(ar?'العدد نتفق عليه معك':'Number of sets to discuss'):(b.mode==='range'?localNum(b.low)+'–'+localNum(b.high):localNum(b.quantity))+(ar?' علبة':' packs')};
(()=>{
const ar=document.documentElement.lang==='ar',t=(e,a)=>ar?a:e
const finishes={natural:t('Original','الأصلي'),white:t('White','أبيض'),gold:t('Gold','ذهبي'),ink:t('Black','أسود')}
const positions={centre:t('Centre','في الوسط'),top:t('Upper centre','في أعلى الوسط'),bottom:t('Lower centre','في أسفل الوسط'),ribbon:t('Lid & satin band','الغطاء وشريط ساتان'),pair:t('Side by side','شعاران متجاوران'),repeat:t('Repeat × 9','نقش متكرر × 9')}
const edges={gold:t('Gold border','إطار ذهبي'),plain:t('Plain','دون إطار')}
const styleText=b=>[edges[b.edge]||edges.gold,positions[b.placement]||positions.centre].join(' · ')
const colours={claret:['#761d37',t('Burgundy','نبيتي')],pine:['#204e44',t('Forest','أخضر')],navy:['#263752',t('Navy','كحلي')],ivory:['#efe1c8',t('Ivory','عاجي')],black:['#252329',t('Black','أسود')],snow:['#ffffff',t('White','أبيض')],rose:['#e1b4b6',t('Rose','وردي')],sage:['#a8b6a1',t('Sage','أخضر فاتح')],sand:['#cbb69b',t('Sand','رملي')],sky:['#acc9dc',t('Sky','سماوي')],lilac:['#c7b6d3',t('Lilac','ليلكي')],cocoa:['#503329',t('Cocoa','بني')]}
const models={'card-holder':t('Card holder','حافظة بطاقات'),tray:t('Silver tray','صينية فضة'),box:t('Gift box','علبة هدايا'),'ramadan-box':t('Ramadan tin','علبة رمضان'),award:t('Crystal award','درع كريستال'),notebook:t('Notebook','دفتر'),'boxed-pens':t('Pen','قلم'),'power-bank':t('Power bank','باور بانك'),tote:t('Tote','شنطة'),'charging-cable':t('Cable keyring','ميدالية شحن'),'corporate-chocolate-grid':t('Chocolate','شوكولاتة')}
const ctl=(obj,v)=>Object.entries(obj).map(([id,s])=>'<option value="'+id+'" '+(v===id?'selected':'')+'>'+s+'</option>').join('')
async function raster(file,max=1400){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8000000)throw Error()
 const im=await createImageBitmap(file)
 if(im.width*im.height>30000000){im.close();throw Error()}
 const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas')
 c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k))
 c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();return c
}
function cut(c,mode,tolerance){
 const w=c.width,h=c.height,ctx=c.getContext('2d'),frame=ctx.getImageData(0,0,w,h),d=frame.data
 if(mode==='auto'){
  const a=[0,w-1,w*(h-1),w*h-1]
  mode=a.some(p=>d[p*4+3]<180)?'keep':a.every(p=>d[p*4]>195&&d[p*4+1]>195&&d[p*4+2]>195)?'white':a.every(p=>d[p*4]<60&&d[p*4+1]<60&&d[p*4+2]<60)?'black':'keep'
 }
 let l=w,r=-1,u=h,b=-1
 for(let p=0;p<w*h;p++){
  const i=p*4,x=p%w,y=Math.floor(p/w)
  if(mode!=='keep'){
   const base=mode==='white'?255:0,dist=Math.max(Math.abs(d[i]-base),Math.abs(d[i+1]-base),Math.abs(d[i+2]-base))
   const a=Math.min(1,Math.max(0,(dist-tolerance)/25))
   d[i+3]*=a
  }
  if(d[i+3]>12){l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y)}
 }
 if(r<l)throw Error()
 const out=document.createElement('canvas');out.width=r-l+1;out.height=b-u+1;out.getContext('2d').putImageData(frame,-l,-u);return out
}
const tintedCache=new WeakMap()
function tinted(source,finish){
 if(tintedCache.get(source)?.has(finish))return tintedCache.get(source).get(finish)
 const out=document.createElement('canvas');out.width=source.width;out.height=source.height
 const g=out.getContext('2d');g.drawImage(source,0,0)
 if(finish!=='natural'){g.globalCompositeOperation='source-in';g.fillStyle=({gold:'#e4bf74',white:'#fff',ink:'#201919'})[finish];g.fillRect(0,0,out.width,out.height)}
 if(!tintedCache.has(source))tintedCache.set(source,new Map())
 tintedCache.get(source).set(finish,out)
 return out
}
const blob=c=>new Promise((res,rej)=>c.toBlob(b=>b&&b.size<=3500000?res(b):rej(Error()),'image/png'))
const error=t('Try a PNG, JPG or WebP under 8 MB with a visible logo.','جرّب صورة PNG أو JPG أو WebP أقل من 8 ميغابايت والشعار واضح.')
function scene(host,config={},src=''){
 let engine,requested=false,open=false,rot=-.32,position={turn:rot,lift:0},id='box',x=config,url=src
 const ar=document.documentElement.lang==='ar',labels={
  'card-holder':t('Card holder','حافظة بطاقات'),tray:t('Tray concept','تصور للصينية'),box:t('Lid & stationery','الغطاء والأدوات'),notebook:t('Front cover','الغلاف الأمامي'),'boxed-pens':t('Pen barrel','جسم القلم'),'power-bank':t('Front panel','الواجهة'),tote:t('Front of bag','واجهة الحقيبة'),'charging-cable':t('Round keyring hub','قرص الميدالية'),'corporate-chocolate-grid':t('Lid & wrappers','الغطاء والأغلفة'),award:t('Base plaque','لوحة القاعدة'),'ramadan-box':t('Tin label','ملصق العلبة')
 }
 const refs={'card-holder':'concept-card-holder-448',tote:'tote-480','power-bank':'power-bank-480',box:'desk-480',notebook:'concept-notebook-448','boxed-pens':'concept-boxed-pens-448','charging-cable':'concept-charging-cable-448','corporate-chocolate-grid':'concept-corporate-chocolate-grid-448',award:'concept-award-448','ramadan-box':'ramadan-480'}
 host.innerHTML='<div class="bench"><div class="viewpick"><label>'+t('Preview','معاينة')+'<select>'+ctl(models,'box')+'</select></label><span class="illustration"></span></div><div class="model-surface" dir="ltr"><div class="diagram"><div></div></div></div><div class="viewtools"><button type="button" class="open3"></button><button type="button" class="rotate3">'+t('Rotate','تدوير')+'</button><button type="button" class="reset3">'+t('Reset view','الوضع الأصلي')+'</button></div></div><div class="ref-line"><img alt="" width="68" height="68"><div><strong></strong><p class="model-note">'+t('Preview only. Artwork is checked before production.','للمعاينة فقط. يُراجع التصميم قبل الإنتاج.')+'</p></div></div>'
 const q=s=>host.querySelector(s),select=q('select'),stage=q('.model-surface'),lid=q('.open3'),turn=q('.rotate3'),reset=q('.reset3'),ref=q('.ref-line img'),diagram=q('.diagram'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let demo=null,scrollFrame=0,cinema=null,visible=false,interacted=false,cameraMode=0;
 const camera={zoom:1,x:0};
 const draw=()=>engine?.move(position.turn,position.lift)
 // The front of the piece settles as it reaches the centre of the screen.
 // Keep the buyer's chosen view after they touch the editor.
 function stopTracking(){
  window.removeEventListener('scroll',queuePose)
  window.removeEventListener('resize',queuePose)
  cancelAnimationFrame(scrollFrame);scrollFrame=0
 }
 function stopIdle(){interacted=true;stopTracking();rot=position.turn;host.classList.add('stage-touched')}
 function queuePose(){
  if(scrollFrame||!visible||!engine||interacted||reduce.matches||navigator.connection?.saveData)return
  scrollFrame=requestAnimationFrame(()=>{
   scrollFrame=0
   const rect=stage.getBoundingClientRect()
   const p=Math.min(1,Math.max(0,(innerHeight-rect.top)/((innerHeight+rect.height)*.54)))
   const angle=(ar?1:-1)*(.16+.63*(1-p*p*(3-2*p)))
   if(Math.abs(angle-position.turn)<.001)return
   rot=position.turn=angle
   draw()
  })
 }
 function ambient(){
  if(!visible||navigator.connection?.saveData||interacted||reduce.matches||!engine)return
  window.addEventListener('scroll',queuePose,{passive:true})
  window.addEventListener('resize',queuePose,{passive:true})
  queuePose()
 }
 const visibleStage=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;host.classList.toggle('stage-visible',visible)
   if(visible)ambient()
   else{stopTracking();demo?.kill();demo=null;lidText();move(false)}
 })
 visibleStage.observe(stage);
 for(const event of ['pointerdown','keydown','change'])host.addEventListener(event,stopIdle,{once:true});
 reduce.addEventListener('change',()=>{if(reduce.matches){stopIdle();demo?.kill();cinema?.kill();move(false)}});
 function frame(index){
  cameraMode=index;
  if(!engine)return;
  const target={zoom:[1,1.10,1.18][index]||1,x:[0,.12,-.10][index]||0};
  const update=()=>engine?.camera?.(camera.zoom,camera.x);
  if(window.gsap&&!reduce.matches&&!navigator.connection?.saveData){
   cinema?.kill();cinema=gsap.to(camera,{...target,duration:.55,ease:'power2.out',onUpdate:update})
  }else{Object.assign(camera,target);update()}
 }
 function logoReveal(){
  if(!visible||navigator.connection?.saveData||!engine||reduce.matches||!window.gsap||!hinged())return;
  stopIdle();demo?.kill();window.gsap.killTweensOf(position)
  open=false;position.lift=0;draw();lidText();
  demo=gsap.timeline({onComplete:()=>{open=false;lidText();demo=null}});
  demo.to(position,{lift:1,duration:.65,ease:'power2.out',onUpdate:draw},.35)
      .to(position,{lift:0,duration:.65,ease:'power2.inOut',onUpdate:draw},1.65)
 }
 function move(smooth=true){
  const target={turn:rot,lift:open?1:0}
  if(window.gsap&&smooth&&!reduce.matches)gsap.to(position,{...target,duration:.52,ease:'power2.out',overwrite:true,onUpdate:draw})
  else{window.gsap?.killTweensOf(position);Object.assign(position,target);draw()}
 }
 function lidText(){
  lid.textContent=id==='tote'?(open?t('Close tote','أغلق الحقيبة'):t('Open tote','افتح الحقيبة')):(open?t('Close box','أغلق العلبة'):t('Open box','افتح العلبة'))
  lid.setAttribute('aria-expanded',String(open))
 }
 function render(){
  const photo=id==='tray'&&!engine,dye=colours[x.colour]?.[0]||colours.claret[0],three=engine&&!photo
  let img=q('.tray-photo')
  if(photo&&!img){
   img=new Image();img.className='tray-photo';img.src='/assets/tray-800.webp';img.alt=t('Silver tray of wrapped chocolates and ivory roses','صينية فضة عليها شوكولاتة مغلفة وورد أوف وايت');stage.append(img)
  }
  if(img)img.hidden=!photo
  q('.illustration').textContent=photo?t('Styling study','تصوّر للتنسيق'):three?t('3D concept','تصوّر ثلاثي الأبعاد'):t('2D placement','موضع الطباعة ٢D')
  stage.querySelectorAll('canvas:not(.flat-study)').forEach(c=>c.hidden=!three)
  stage.dataset.model=id;diagram.hidden=!!three||photo
  let flat=stage.querySelector('.flat-study')
  if(!flat){flat=document.createElement('canvas');flat.width=1080;flat.height=620;flat.className='flat-study';stage.append(flat)}
  flat.hidden=!!three||photo||id!=='box'
  if(!flat.hidden){diagram.hidden=true;flat.ready=window.lidStudy(flat,x,url)}
  if(!three&&!photo&&flat.hidden){
   diagram.style.setProperty('--dye',dye)
   diagram.style.backgroundImage=refs[id]?'url(/assets/'+refs[id]+'.webp)':'none'
   diagram.classList.toggle('with-reference',!!refs[id])
   const mark=q('.diagram div');mark.replaceChildren();mark.style.transform='scale('+(x.size||90)/100+')'
   if(url){const i=new Image;i.src=url;i.alt=t('Your logo','شعارك');mark.append(i)}else mark.hidden=true
   if(url)mark.hidden=false
  }
  lid.hidden=!three||!['box','ramadan-box','corporate-chocolate-grid','tote'].includes(id)
  turn.hidden=reset.hidden=!three;q('.viewtools').hidden=!three
  if(!three&&!host.closest('#designer')){
   let save=host.querySelector('.fallback-save')
   if(!save){save=document.createElement('button');save.type='button';save.className='fallback-save';save.textContent=t('Save this preview','حفظ هذه المعاينة');save.onclick=()=>{const a=document.createElement('a');a.href=flat.toDataURL();a.download='Papillon-box.png';a.click()};stage.after(save)}
   save.hidden=flat.hidden
  }else host.querySelector('.fallback-save')?.setAttribute('hidden','')
  if(three){engine.show(id,dye,url,x.size||90,{...x,insideLidPrint:id==='box'&&!!url});move(false)}
 }
 function view(key){
  demo?.kill();demo=null
  id=Object.hasOwn(models,key)?key:'box';select.value=id
  open=id==='box';rot=open?-.19:-.32;lidText()
  q('.ref-line strong').textContent=labels[id]+(['box','tote','power-bank'].includes(id)?t(' · Design concept',' · تصوّر للتصميم'):'')
  ref.hidden=!refs[id]
  if(refs[id]){ref.src='/assets/'+refs[id]+'.webp';ref.alt=(id!=='ramadan-box'?t('Concept','تصوّر'):t('Photo','صورة'))+' · '+models[id]}
  render()
 }
 // Only a deliberate request may allocate a WebGL context. The logo editor
 // and PNG export are already usable while the model downloads.
 const enter=document.createElement('button'),status=document.createElement('span')
 enter.type='button';enter.className='enter-model';status.className='model-status';status.setAttribute('role','status')
 enter.textContent=t('View in 3D','شاهد المجسّم')
 q('.viewtools').before(enter,status)
 function flatView(){
  engine?.destroy?.();engine=null;requested=false
  enter.hidden=false;enter.disabled=false
  status.textContent=t('3D unavailable. You can still use the placement preview.','المجسّم غير متاح. يمكنك معاينة مكان الطباعة.')
  render()
 }
 enter.onclick=async()=>{
  if(requested)return
  stopIdle();requested=true;enter.disabled=true
  status.textContent=t('Preparing 3D…','جارٍ تجهيز المجسّم…')
  try{
   const m=await import('/assets/objects.js?study=3')
   if(!host.isConnected)return
   engine=m.create(stage)
   if(id==='box'){open=true;rot=-.19;lidText()}
   stage.querySelector('canvas:not(.flat-study)')?.addEventListener('webglcontextlost',flatView,{once:true})
   render();frame(cameraMode);status.textContent='';enter.hidden=true
   if(document.activeElement===enter||document.activeElement===document.body)(lid.hidden?turn:lid).focus({preventScroll:true})
  }catch{flatView()}
 }
 select.onchange=()=>view(select.value);turn.onclick=()=>{stopIdle();demo?.kill();demo=null;rot+=ar?-.78:.78;move()}
 reset.onclick=()=>{stopIdle();demo?.kill();demo=null;rot=-.32;open=false;frame(0);lidText();move()}
 lid.onclick=()=>{
  stopIdle();demo?.kill();demo=null;open=!open;rot=open?-.19:-.32;lidText()
  if(!window.gsap||reduce.matches||navigator.connection?.saveData)return move(false)
  gsap.killTweensOf(position)
  // One hinge gesture, with the view moving into place before the lid settles.
  demo=gsap.timeline({onUpdate:draw,onComplete:()=>{demo=null}})
   .to(position,{turn:rot,duration:.39,ease:'power2.out'},0)
   .to(position,{lift:open?1:0,duration:.47,ease:'power2.inOut'},.065)
 }
 let start,base
 stage.onpointerdown=e=>{if(!engine)return;stopIdle();demo?.kill();demo=null;start=e.clientX;base=rot;stage.setPointerCapture(e.pointerId)}
 stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId)){rot=base+(e.clientX-start)*.012;move(false)}}
 view('box')
 async function snapshot(){
   if(!engine){
    const flat=q('.flat-study'), photo=q('.tray-photo');
    if(flat&&!flat.hidden){
     await flat.ready;const file=await new Promise(resolve=>flat.toBlob(resolve,'image/png'));
     if(!file)throw Error('Preview unavailable');
     download(file,'Papillon-box.png');return
    }
    if(photo&&!photo.hidden){
     await photo.decode();
     const c=document.createElement('canvas');c.width=photo.naturalWidth;c.height=photo.naturalHeight;
     c.getContext('2d').drawImage(photo,0,0);
     const file=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.94));
     if(!file)throw Error('Preview unavailable');
     download(file,'Papillon-tray.jpg');return
    }
    throw Error('Preview unavailable')
   }
   const page=document.createElement('canvas'),g=page.getContext('2d')
   page.width=1280;page.height=1280
   const paper=g.createLinearGradient(0,0,1280,1050)
   paper.addColorStop(0,'#dac4ac');paper.addColorStop(.44,'#fff4e6');paper.addColorStop(1,'#dcc3ad')
   g.fillStyle=paper;g.fillRect(0,0,1280,1280)
   g.fillStyle='#250e17';g.fillRect(0,1070,1280,210)
   g.textAlign='center';g.direction=ar?'rtl':'ltr'
   g.font='64px '+getComputedStyle(host).getPropertyValue('--display')
   g.fillText(t('Papillon','بابيون'),640,112)
   const shade=g.createRadialGradient(640,914,0,640,914,380)
   shade.addColorStop(0,'#40172445');shade.addColorStop(1,'#40172400')
   g.save();g.translate(0,914*.8);g.scale(1,.2);g.fillStyle=shade;g.fillRect(0,510,1280,810);g.restore()
   const bg=engine.capture()
   g.drawImage(bg,0,115,1280,930)
   g.fillStyle='#f5ede1';g.font='40px '+getComputedStyle(host).getPropertyValue('--sans')
   g.fillText([models[id],colours[x.colour][1],...(hinged()? [edges[x.edge],positions[x.placement]]:[])].join('  ·  '),640,1156,1180)
   g.font='30px '+getComputedStyle(host).getPropertyValue('--sans')
   g.fillText(t('Preview only. Artwork is checked before production.','للمعاينة فقط. يُراجع التصميم قبل الإنتاج.'),640,1222)
   const photo=await new Promise(done=>page.toBlob(done,'image/jpeg',.94))
   if(!photo)throw Error()
   download(photo,'Papillon-3D-'+id+'.jpg')
 }
 function download(file,name){
   const a=document.createElement('a'), url=URL.createObjectURL(file);
   a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),40000)
 }
 const hinged=()=>['box','ramadan-box','corporate-chocolate-grid'].includes(id)
 return {snapshot,frame,stopIdle,logoReveal,style(v,u){x=v;url=u;render()},view}
}
function designer(root,onchange,prefs={}){
 root.innerHTML='<div class="modelzone"></div><div class="designfields"><h3>'+t('Your finishing touches','لمستك الخاصة')+'</h3><p class="muted3">'+t('Preview a packaging finish. Screen colours are approximate. Materials and Pantone matches need a physical sample. Photos and cables stay unchanged.','ألوان الشاشة تقريبية. نؤكد الخامة ودرجة بانتون بعينة فعلية. لا تتغير ألوان الصور والكابلات.')+'</p><div class="inks">'+Object.entries(colours).map(([id,[c,n]])=>'<button type="button" data-ink="'+id+'" style="--sw:'+c+'" title="'+n+'" aria-label="'+n+'"></button>').join('')+'<output></output></div><label>'+t('Your logo · PNG, JPG or WebP','شعارك · PNG أو JPG أو WebP')+'<input type="file" accept="image/png,image/jpeg,image/webp" class="file3"></label><div class="pair3"><label>'+t('Remove background','إزالة الخلفية')+'<select class="cut3">'+ctl({auto:t('Automatic','تلقائي'),white:t('White','أبيض'),black:t('Black','أسود'),keep:t('Keep','بدون إزالة')},'auto')+'</select></label><label>'+t('Print colour','لون الطباعة')+'<select class="tone3">'+ctl(finishes,'natural')+'</select></label><label>'+t('Logo scale','حجم الشعار')+'<input type="range" min="45" max="180" value="90" class="size3"></label><label>'+t('Removal strength','درجة الإزالة')+'<input type="range" min="0" max="125" value="28" class="tolerance3"></label></div><button type="button" class="clear3" hidden>'+t('Remove artwork','إزالة الشعار')+'</button><p role="status" class="note3"></p></div>'
 const q=s=>root.querySelector(s),preview=scene(q('.modelzone')),file=q('.file3'),note=q('.note3')
 for(const evt of ["pointerdown","keydown","change"])root.addEventListener(evt,e=>{if(e.isTrusted)preview.stopIdle()});
 const lid=document.createElement('div');lid.className='lid-options'
 lid.innerHTML='<label>'+t('Box finish','تشطيب العلبة')+'<select class="rim-choice">'+ctl(edges,prefs.edge||'gold')+'</select></label><label>'+t('Lid layout','توزيع الشعار')+'<select class="placement3">'+ctl(positions,prefs.placement||'centre')+'</select></label>'
 q('.designfields').prepend(lid)
 const initial=prefs.colour||new URLSearchParams(location.search).get('finish')
 if(prefs.finish)q('.tone3').value=prefs.finish
 if(prefs.size)q('.size3').value=prefs.size
 let raw,logo,url,seq=0,colour=Object.hasOwn(colours,initial)?initial:'claret',bad=false
 let custom={};const values=()=>({...custom,colour,edge:q('.rim-choice').value,placement:q('.placement3').value,finish:q('.tone3').value,size:+q('.size3').value})
 function paint(){
  root.querySelectorAll('[data-ink]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ink===colour)))
  q('output').textContent=colours[colour][1];preview.style(values(),url);onchange();root.dispatchEvent(new Event('artchange'))
 }
 function update(){
  logo=null;url='';bad=false;note.textContent=t('Artwork stays on this device until you submit.','يبقى الشعار على جهازك حتى ترسل الطلب.')
  if(raw)try{
   logo=cut(raw,q('.cut3').value,+q('.tolerance3').value);url=tinted(logo,values().finish).toDataURL()
  }catch{bad=true;note.textContent=t('No visible mark. Choose Keep or reduce removal strength.','لا يظهر الشعار. اختر «بدون إزالة» أو خفّض درجة الإزالة.')}
  paint()
 }
 file.onchange=async()=>{
  if(!file.files.length)return;const n=++seq;bad=true;raw=logo=null;url='';paint();q('.clear3').hidden=false
  try{const c=await raster(file.files[0],850);if(n===seq){raw=c;update();if(logo)preview.logoReveal()}}catch{if(n===seq){note.textContent=error;paint()}}
 }
 q('.clear3').onclick=()=>{seq++;raw=null;file.value='';q('.clear3').hidden=true;update()}
 root.querySelectorAll('[data-ink]').forEach(b=>b.onclick=()=>{colour=b.dataset.ink;if(colour==='snow')q('.rim-choice').value='plain';paint()})
 q('.placement3').onchange=q('.rim-choice').onchange=paint
 q('.tone3').onchange=q('.cut3').onchange=q('.tolerance3').onchange=update;q('.size3').oninput=paint
 update()
 return {custom(v){custom=v;paint()},values,preview,art:()=>logo,valid:()=>{if(bad||file.files.length&&!logo){file.focus();return false}return true},logo:()=>logo?blob(logo):null,has:()=>!!logo,clear:q('.clear3').onclick}
}
window.studio={designer,scene,raster,tinted,blob,finishes,colours,error,styleText,positions}
})()

// A local print-position study, shared by the order card and non-WebGL preview.
window.lidStudy=async function(canvas,p,url){
 const version=canvas.version=(canvas.version||0)+1
 let image
 if(url){image=new Image();image.src=url;try{await image.decode()}catch{image=null}}
 if(canvas.version!==version)return
 const g=canvas.getContext('2d'),colour=studio.colours[p.colour]?.[0]||'#761d37'
 const fill=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const gradient=(x,y,w,h,a,b)=>{let grad=g.createLinearGradient(x,y,w,h);grad.addColorStop(0,a);grad.addColorStop(1,b);return grad}
 g.save()
 fill(gradient(0,0,750,640,'#fff9ed','#cfb99e'),0,0,1080,620)
 g.translate(540,274);g.transform(.99,-.15,.22,.78,0,0)
 g.shadowColor='#30171178';g.shadowBlur=55;g.shadowOffsetY=36;g.shadowOffsetX=-20
 fill(colour,-312,-217+67,624,434)
 g.shadowColor='transparent'
 for(let j=82;j>0;j--){let offset=-j*.21;fill(colour,-312+offset,-217+j,624,434);fill(j===40?'#150a09bd':j>40?'#10090959':'#130a093d',-312+offset,-217+j,624,434)}
 fill(colour,-316,-220,632,440)
 fill(gradient(-290,-220,260,220,'#ffffff19','#1606080e'),-316,-220,632,440)
 if(p.edge==='gold'){g.strokeStyle='#dbbc81';g.lineWidth=2;g.strokeRect(-295,-199,590,398)}
 const pos=p.placement
 if(pos==='ribbon'){
   fill('#29182033',-316,108,632,60)
   fill(gradient(0,104,0,163,'#fff4dd','#cbb492'),-316,104,632,59)
   for(const y of [108,158])fill('#9a73595c',-316,y,632,1)
 }
 if(image){
   const icon=studio.tinted(image,p.finish)
   const mark=(x,y,k)=>{let f=Math.min(k*Math.min(220/icon.width,146/icon.height)*(p.size||90)/100,2*(285-Math.abs(x))/icon.width,2*(190-Math.abs(y))/icon.height);g.drawImage(icon,x-icon.width*f/2,y-icon.height*f/2,icon.width*f,icon.height*f)}
   if(pos==='ribbon'){
     mark(0,-33,.74)
     const mul=Math.min(108/icon.width,35/icon.height)*Math.min(1,(p.size||90)/100)
     for(const x of [-189,0,189])g.drawImage(icon,x-icon.width*mul/2,134-icon.height*mul/2,icon.width*mul,icon.height*mul)
   }else if(pos==='repeat')for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)mark(i*177,j*120,.36)
   else if(pos==='pair'){mark(-135,0,.55);mark(135,0,.55)}
   else mark((p.dx||0)*.85,(p.dy||0)*.55+(pos==='top'?-85:pos==='bottom'?85:0),1)
 }
 g.restore()
 g.fillStyle='#40242a';g.textAlign='center';g.font='21px sans-serif'
 g.fillText(document.documentElement.lang==='ar'?'تصوّر للعلبة · الطباعة والخامة حسب العيّنة':'Papillon   /   Packaging concept · subject to proof',540,595)
}
