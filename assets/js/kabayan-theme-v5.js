/* Kabayan 5.2 — shared, persistent light/dark preference. */
(function(){
  'use strict';
  var key='kabayan-home-theme', root=document.documentElement, preference='light';
  try { var saved=localStorage.getItem(key); if(saved==='dark'||saved==='light') preference=saved; } catch(e){}
  root.dataset.theme=preference;
  var sun='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>';
  var moon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 15.2A9 9 0 0 1 8.8 3.2 9 9 0 1 0 20.8 15.2Z"/></svg>';
  function start(){
    var button=document.getElementById('themeToggle');
    if(!button){
      var actions=document.querySelector('.site-nav .nav-actions,.site-header .nav-actions');
      if(!actions)return;
      button=document.createElement('button');button.type='button';button.id='themeToggle';button.className='k5-theme-toggle';actions.insertBefore(button,actions.firstChild);
    }
    function update(value,store){
      var dark=value==='dark';root.dataset.theme=dark?'dark':'light';
      button.setAttribute('aria-pressed',String(dark));
      var label=dark?'Aktifkan mode terang':'Aktifkan mode gelap';
      button.setAttribute('aria-label',label);button.title=label;button.innerHTML=dark?sun:moon;
      var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#101c32':'#f8f9fc';
      if(store)try{localStorage.setItem(key,root.dataset.theme)}catch(e){}
    }
    update(root.dataset.theme,false);
    button.addEventListener('click',function(){update(root.dataset.theme==='dark'?'light':'dark',true)});
    window.addEventListener('storage',function(e){if(e.key===key&&(e.newValue==='dark'||e.newValue==='light'))update(e.newValue,false)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
