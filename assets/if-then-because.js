/* Situation routes: five readable articles without JS; JS upgrades them into an accessible tab set. */
(function(){
  var box=document.querySelector('[data-itb-routes]');if(!box)return;
  var list=box.querySelector('.itb-route-tabs');if(!list)return;
  var tabs=[].slice.call(list.querySelectorAll('button[data-route]'));
  var panels=tabs.map(function(t){return document.getElementById(t.dataset.route)});
  if(!tabs.length||panels.some(function(p){return !p}))return;
  list.setAttribute('role','tablist');list.setAttribute('aria-orientation','vertical');
  tabs.forEach(function(t,i){t.setAttribute('role','tab');t.setAttribute('aria-controls',panels[i].id);panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',t.id);panels[i].tabIndex=0;});
  document.body.classList.add('itb-js');list.hidden=false;
  function select(i,focus){tabs.forEach(function(t,j){var on=i===j;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;panels[j].hidden=!on;});if(focus)tabs[i].focus();}
  tabs.forEach(function(t,i){t.addEventListener('click',function(){select(i)});t.addEventListener('keydown',function(e){var k=e.key,n=null;if(k==='ArrowDown'||k==='ArrowRight')n=(i+1)%tabs.length;if(k==='ArrowUp'||k==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;if(k==='Home')n=0;if(k==='End')n=tabs.length-1;if(n!==null){e.preventDefault();select(n,true);}});});
  select(0);
})();
