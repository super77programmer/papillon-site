;(() => {
 const menu = document.querySelector('.header .header__row > details:has(~ nav.menu-nav)');
 if (!menu) return;
 const summary = menu.querySelector('summary');
 const panel = menu.parentElement.querySelector(':scope > nav.menu-nav');
 const mobile = matchMedia('(width < 1025px)');
 menu.addEventListener('toggle',()=>{summary.textContent=menu.open?summary.dataset.close:summary.dataset.open;});
 document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||!menu.open||!mobile.matches)return;
  menu.open=false;summary.focus({preventScroll:true});
 });
 document.addEventListener('click', event => {
  if (!mobile.matches || !menu.open) return;
  const path = event.composedPath();
  if (path.includes(menu) || path.includes(panel)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  menu.open = false;
  summary.focus({preventScroll:true});
 }, true);
 mobile.addEventListener('change', () => {
  if (!mobile.matches) menu.open = false;
 });
})();
