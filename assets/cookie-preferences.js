(()=>{
 const root=document.querySelector('#cookie-choice');if(!root)return
 const ar=document.documentElement.lang==='ar',t=(en,a)=>ar?a:en
 const key='papillon.cookie-preference',form=root.querySelector('form'),scope=form.elements.scope,status=root.querySelector('[role=status]')
 try{
  if(localStorage.getItem(key)==='essential')scope.value='device'
  else scope.value='tab'
  if(localStorage.getItem(key)==='essential')status.textContent=t('Saved preference: Essential only.','التفضيل المحفوظ: الضروري فقط.')
 }catch{}
 form.onsubmit=e=>{
  e.preventDefault()
  try{
   if(scope.value==='device'){localStorage.setItem(key,'essential');sessionStorage.removeItem(key);status.textContent=t('Saved on this browser: Essential only.','اتحفظ على المتصفح ده: الضروري فقط.')}
   else{localStorage.removeItem(key);sessionStorage.setItem(key,'essential');status.textContent=t('Saved for this tab: Essential only.','اتحفظ للتبويب ده بس: الضروري فقط.')}
  }catch{status.textContent=t('This browser could not save your preference. Optional cookies remain off.','المتصفح مقدرش يحفظ التفضيل. الملفات الاختيارية لسه مش شغّالة.')}
 }
 root.querySelector('[data-reset]').onclick=()=>{
  try{
   localStorage.removeItem(key);sessionStorage.removeItem(key);scope.value='tab'
   status.textContent=t('Saved preference cleared. No optional cookies are enabled.','التفضيل المحفوظ اتمسح. مفيش ملفات اختيارية شغّالة.')
  }catch{status.textContent=t('This browser could not clear the preference. Try clearing this site’s data.','المتصفح مقدرش يمسح التفضيل. جرّب تمسح بيانات الموقع.')}
 }
})()
