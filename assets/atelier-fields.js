(()=>{
'use strict';
const ar=document.documentElement.lang==='ar', t=(en,arabic)=>ar?arabic:en;
const make=(tag,cls='',label='')=>{
 const el=document.createElement(tag);el.className=cls;el.textContent=label;if(tag==='button')el.type='button';return el
};
const fire=(el,name)=>el.dispatchEvent(new Event(name,{bubbles:true}));
const arabicDigits=s=>s.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16));
let seq=0;
function syncAttrs(from,to){
 for(const key of ['aria-invalid','aria-describedby','aria-errormessage']){
  if(from.hasAttribute(key))to.setAttribute(key,from.getAttribute(key));else to.removeAttribute(key);
 }
}
function drawSelect(select){
 if(!select||select.dataset.atelierDrawn||select.multiple||select.size>1)return;
 select.dataset.atelierDrawn='true';
 const labels=[...select.labels],label=select.getAttribute('aria-label')||labels[0]?.textContent.trim()||select.name;
 const wrapper=make('div','af-select'),button=make('button','af-field af-select-button'),value=make('span','af-value'),menu=make('div','af-options');
 const base='af-choice-'+(++seq);
 button.id=base;value.id=base+'-value';menu.id=base+'-options';
 button.setAttribute('role','combobox');button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');
 button.setAttribute('aria-controls',menu.id);button.setAttribute('aria-label',label);
 menu.setAttribute('role','listbox');menu.setAttribute('aria-label',label);menu.hidden=true;
 if(labels.length){
  const nativeLabel=labels[0];
  const directText=[...nativeLabel.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());
  if(directText.length){
   const caption=make('span','af-label');caption.id=base+'-label';
   directText[0].before(caption);for(const n of directText)caption.append(n);
   button.setAttribute('aria-labelledby',caption.id+' '+value.id);
  }
  for(const n of labels)n.htmlFor=button.id;
 }
 button.append(value);wrapper.append(button,menu);select.after(wrapper);
 select.setAttribute('aria-hidden','true');select.tabIndex=-1;select.classList.add('af-backing');
 let position=-1,options=[],needle='',last=0;
 function render(){
  menu.replaceChildren();options=Array.from(select.options).filter(o=>!o.hidden);
  for(const [i,o] of options.entries()){
   const el=make('div','af-option',o.text);el.id=base+'-option-'+i;
   el.setAttribute('role','option');el.setAttribute('aria-selected',String(o.selected));
   if(o.matches(':disabled'))el.setAttribute('aria-disabled','true');
   el.dataset.option=String(i);menu.append(el);
  }
 }
 function sync(){
  value.textContent=select.selectedOptions[0]?.text||t('Choose an option','اختر خيارًا');
  wrapper.toggleAttribute('data-filled',!!select.value);
  button.disabled=select.matches(':disabled');syncAttrs(select,button);
  if(button.disabled)dismiss();
 }
 function active(i){
  position=i;
  for(const [j,x] of Array.from(menu.children).entries())x.toggleAttribute('data-active',i===j);
  const x=menu.children[i];
  if(x){button.setAttribute('aria-activedescendant',x.id);x.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})}
 }
 function open(edge){
  if(button.disabled||!menu.hidden)return;
  sync();render();menu.hidden=false;button.setAttribute('aria-expanded','true');
  const rect=button.getBoundingClientRect(),view=window.visualViewport;
  wrapper.toggleAttribute('data-above',rect.bottom> (view?.height||innerHeight)-236&&rect.top>236);
  const enabled=options.map((x,i)=>x.matches(':disabled')?-1:i).filter(i=>i!==-1);
  active(edge==='last'?enabled.at(-1):edge==='first'?enabled[0]:options.findIndex(x=>x.selected&&!x.matches(':disabled'))>=0?options.findIndex(x=>x.selected&&!x.matches(':disabled')):enabled[0]);
 }
 function dismiss(){
  menu.hidden=true;button.setAttribute('aria-expanded','false');button.removeAttribute('aria-activedescendant');needle='';
 }
 function choose(i){
  const o=options[i];if(!o||o.matches(':disabled'))return;
  const changed=select.selectedIndex!==o.index;select.selectedIndex=o.index;dismiss();sync();
  if(changed){fire(select,'input');fire(select,'change')}
  if(button.isConnected)button.focus({preventScroll:true});
 }
 button.onclick=()=>menu.hidden?open():dismiss();
 button.onkeydown=e=>{
  const key=e.key,wasClosed=menu.hidden;
  if(key==='Tab'){dismiss();return}
  if(key==='Escape'&&!wasClosed){e.preventDefault();e.stopPropagation();dismiss();return}
  if(key==='Enter'||key===' '){
   if(key===' '&&needle&&performance.now()-last<650&&!wasClosed){needle+=' ';last=performance.now();e.preventDefault();return}
   e.preventDefault();if(wasClosed)open();else choose(position);return;
  }
  if(['ArrowDown','ArrowUp','Home','End','PageUp','PageDown'].includes(key)){
   e.preventDefault();
   if(wasClosed){open(key==='End'?'last':key==='Home'?'first':undefined);return}
   const enabled=options.map((o,i)=>o.matches(':disabled')?-1:i).filter(i=>i>=0);
   const at=enabled.indexOf(position),delta=key==='PageDown'?5:key==='PageUp'?-5:key==='ArrowDown'?1:-1;
   const next=key==='Home'?enabled[0]:key==='End'?enabled.at(-1):enabled[Math.max(0,Math.min(enabled.length-1,at+delta))];
   if(next!==undefined)active(next);return;
  }
  if(key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   e.preventDefault();if(wasClosed)open();const now=performance.now();
   const letter=key.toLocaleLowerCase();needle=now-last<650&&needle!==letter?needle+letter:letter;last=now;
   const order=options.map((_,i)=>(i+position+1+options.length)%options.length);
   const match=order.find(i=>!options[i].matches(':disabled')&&options[i].text.trim().toLocaleLowerCase().startsWith(needle));
   if(match!==undefined)active(match);
  }
 };
 // Keep DOM focus on the combobox; tapping an option still emits exactly one change.
 menu.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()});
 menu.onclick=e=>{const entry=e.target.closest('[data-option]');if(entry)choose(+entry.dataset.option)};
 wrapper.addEventListener('focusout',e=>{if(!wrapper.contains(e.relatedTarget))dismiss()});
 const outside=e=>{if(!wrapper.contains(e.target))dismiss()};
 document.addEventListener('pointerdown',outside,{passive:true});
 select.addEventListener('input',sync);select.addEventListener('change',sync);
 select.addEventListener('focus',()=>button.focus({preventScroll:true}));
 new MutationObserver(()=>{sync();if(!menu.hidden){render();active(options.findIndex(x=>x.selected));}}).observe(select,{attributes:true,childList:true,subtree:true});
 sync();
}
function dateField(input){
 if(!input)return;
 const iso=input.type==='date';
 const base=input.id||('af-date-'+(++seq));if(!input.id)input.id=base;
 const caption=make('small','af-hint',iso?t('Year-month-day','سنة-شهر-يوم'):t('Day / month / year · optional','يوم / شهر / سنة · اختياري'));
 caption.id=iso?base+'-format':'delivery-date-format';input.type='text';input.setAttribute('inputmode','numeric');input.placeholder=iso?'YYYY-MM-DD':t('DD/MM/YYYY','يوم/شهر/سنة');
 input.maxLength=10;
 const described=new Set((input.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean));described.add(caption.id);input.setAttribute('aria-describedby',[...described].join(' '));
 const group=make('div','af-date-line'),open=make('button','af-field af-calendar-trigger');
 open.setAttribute('aria-label',t('Open calendar','افتح التقويم'));open.setAttribute('aria-haspopup','dialog');open.setAttribute('aria-controls',iso?base+'-calendar':'delivery-calendar');
 open.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 4v4m8-4v4M4 11h16m-12 4h1m3 0h1m3 0h1m-9 3h1m3 0h1"/></svg>';
 input.before(group);group.append(input,open);group.after(caption);input.classList.add('af-field');
 const dialog=make('dialog','af-calendar');dialog.id=iso?base+'-calendar':'delivery-calendar';dialog.setAttribute('aria-labelledby',base+'-title');
 const head=make('header','af-calendar-header'),title=make('h2','',t('Choose a date','اختر التاريخ')),close=make('button','af-calendar-close',t('Close','إغلاق'));
 title.id=base+'-title';head.append(title,close);
 const nav=make('div','af-month-nav'),prev=make('button','af-field',ar?'›':'‹'),next=make('button','af-field',ar?'‹':'›'),month=make('span','af-month-title');
 prev.setAttribute('aria-label',t('Previous month','الشهر السابق'));next.setAttribute('aria-label',t('Next month','الشهر التالي'));month.setAttribute('aria-live','polite');month.id=base+'-month';
 nav.append(prev,month,next);
 const grid=make('div','af-month-grid'),week=make('div','af-week');
 grid.setAttribute('role','grid');grid.setAttribute('aria-labelledby',month.id);week.setAttribute('role','row');
 const offset=ar?6:1, locale=ar?'ar-EG-u-ca-gregory-nu-latn':'en-GB';
 const weekNames=new Intl.DateTimeFormat(locale,{weekday:'short',timeZone:'UTC'}), label=new Intl.DateTimeFormat(locale,{dateStyle:'full',timeZone:'UTC'}), months=new Intl.DateTimeFormat(locale,{month:'long',year:'numeric',timeZone:'UTC'});
 let shown,selected;
 const utc=(y,m,d)=>new Date(Date.UTC(y,m,d));
 const now=new Date(),today=utc(now.getFullYear(),now.getMonth(),now.getDate());
 const fromField=()=>{
  const typed=arabicDigits(input.value.trim());
  const m=iso?typed.match(/^(\d{4})-(\d{2})-(\d{2})$/):typed.match(/^(\d{1,2})([./-])(\d{1,2})\2(\d{4})$/);
  if(!m)return null;
  const [y,month,d]=(iso?[m[1],m[2],m[3]]:[m[4],m[3],m[1]]).map(Number);
  if(y<1000)return null;const x=utc(y,month-1,d);
  return x.getUTCDate()===d&&x.getUTCMonth()===month-1&&x.getUTCFullYear()===y?x:null;
 };
 for(let i=0;i<7;i++){
  const cell=make('span','af-weekday',weekNames.format(utc(2024,0,7+(offset+i)%7)));cell.setAttribute('role','columnheader');week.append(cell);
 }
 dialog.append(head,nav,grid);document.body.append(dialog);
 function within(x){return x.getUTCFullYear()>=1000&&x.getUTCFullYear()<=9999}
 function withMonth(x,delta){
  const a=utc(x.getUTCFullYear(),x.getUTCMonth()+delta,1);
  return utc(a.getUTCFullYear(),a.getUTCMonth(),Math.min(x.getUTCDate(),utc(a.getUTCFullYear(),a.getUTCMonth()+1,0).getUTCDate()));
 }
 function frame(focus){
  const y=shown.getUTCFullYear(),m=shown.getUTCMonth(),before=(utc(y,m,1).getUTCDay()-offset+7)%7,end=utc(y,m+1,0).getUTCDate(),rows=Math.ceil((before+end)/7);
  month.textContent=months.format(shown);prev.disabled=!within(withMonth(shown,-1));next.disabled=!within(withMonth(shown,1));
  grid.replaceChildren(week);
  for(let r=0;r<rows;r++){
   const row=make('div','af-week');row.setAttribute('role','row');
   for(let col=0;col<7;col++){
    const day=r*7+col-before+1, cell=make('div','af-day-cell');cell.setAttribute('role','gridcell');
    if(day>=1&&day<=end){
     const x=utc(y,m,day),b=make('button','af-day',String(day));
     b.setAttribute('aria-label',label.format(x));cell.setAttribute('aria-selected',String(+selected===+x));
     if(+x===+today)b.setAttribute('aria-current','date');b.tabIndex=day===shown.getUTCDate()?0:-1;
     b.onclick=()=>{
      input.value=(iso?[y,m+1,day]:[day,m+1,y]).map(n=>String(n).padStart(2,'0')).join(iso?'-':'/');
      fire(input,'input');fire(input,'change');dialog.close('picked')
     };
     b.onkeydown=e=>{
      const k=e.key;let nextDate;
      if(k==='PageUp'||k==='PageDown')nextDate=withMonth(x,(k==='PageDown'?1:-1)*(e.shiftKey?12:1));
      else{
       const weekday=(x.getUTCDay()-offset+7)%7;
       const shifts={ArrowLeft:ar?1:-1,ArrowRight:ar?-1:1,ArrowUp:-7,ArrowDown:7,Home:-weekday,End:6-weekday};
       if(Object.hasOwn(shifts,k))nextDate=utc(y,m,day+shifts[k]);
      }
      if(nextDate){e.preventDefault();if(within(nextDate)){shown=nextDate;frame(true)}}
     };
     cell.append(b);
    }
    row.append(cell);
   }
   grid.append(row);
  }
  if(focus)grid.querySelector('button[tabindex="0"]')?.focus({preventScroll:true});
 }
 function changeMonth(delta){const x=withMonth(shown,delta);if(within(x)){shown=x;frame(false)}}
 prev.onclick=()=>changeMonth(-1);next.onclick=()=>changeMonth(1);
 close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>open.focus({preventScroll:true}));
 open.onclick=()=>{if(input.disabled)return;selected=fromField();shown=selected||today;frame(false);dialog.showModal();frame(true)};
 new MutationObserver(()=>{open.disabled=input.disabled;syncAttrs(input,open);}).observe(input,{attributes:true,attributeFilter:['disabled','aria-invalid','aria-describedby','aria-errormessage']});
 open.disabled=input.disabled;syncAttrs(input,open);
 if(iso){
  const err=make('small','af-field-message');err.id=base+'-error';err.hidden=true;err.setAttribute('role','alert');caption.after(err);
  input.setAttribute('aria-describedby',caption.id+' '+err.id);
  const validate=show=>{
   input.value=arabicDigits(input.value);
   const valid=input.value?!!fromField():!input.required;
   const msg=t('Enter a real date in YYYY-MM-DD format.','اكتب تاريخًا صحيحًا بصيغة سنة-شهر-يوم.');
   input.setCustomValidity(valid?'':msg);
   if(show){err.textContent=valid?'':msg;err.hidden=valid;input.toggleAttribute('data-date-error',!valid)}
   if(show&&!valid)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
  };
  input.addEventListener('input',()=>validate(false));input.addEventListener('blur',()=>{if(input.value)validate(true)});
  input.addEventListener('invalid',e=>{e.preventDefault();validate(true);input.focus()});
 }

}
function drawFile(input,label){
 if(!input||input.dataset.atelierDrawn)return;
 const view=make('span','af-file'),button=make('span','af-file-face af-field',label);
 button.setAttribute('aria-hidden','true');input.dataset.atelierDrawn='true';
 input.setAttribute('aria-label',label);input.before(view);view.append(button,input);input.classList.add('af-file-picker');
}
function init(){
 drawSelect(document.querySelector('#pick-piece'));drawSelect(document.querySelector('#sample-profile'));
 dateField(document.querySelector('#field-date'));
 document.querySelectorAll('input[type=date]').forEach(dateField);
 const notes=document.querySelector('#field-notes');
 if(notes){
  notes.classList.add('af-field','af-notes');
  if(!notes.placeholder)notes.placeholder=t('Add a note','أضف ملاحظة');
  if(!CSS.supports('field-sizing','content')){
   const fit=()=>{if(!notes.getClientRects().length)return;notes.style.height='auto';notes.style.height=(notes.scrollHeight+2)+'px'};
   notes.addEventListener('input',fit);window.addEventListener('resize',fit,{passive:true});
   const details=notes.closest('details');if(details)new MutationObserver(fit).observe(details,{attributes:true,attributeFilter:['open']});fit();
  }
 }
 drawFile(document.querySelector('#inspiration input[type=file]'),t('Choose reference photos','اختار صور مرجعية'));
 drawFile(document.querySelector('.loose-art input[type=file]'),t('Choose logo file','اختار ملف الشعار'));
}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
