(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const index = Array.isArray(window.KABAYAN_HOME_INDEX) ? window.KABAYAN_HOME_INDEX : [];
  const form = $('#globalSearch'), input = $('#searchInput'), panel = $('#searchResults'), status = $('#resultStatus'), resultList = $('#resultList'), filters = $('#searchFilters'), more = $('#moreResults');
  let hits = [], active = 'Semua', limit = 12;
  const normalize = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const safeUrl = (url) => { try {const u=new URL(url, location.href);return ['http:','https:','file:'].includes(u.protocol) ? url : '#';} catch {return '#';} };
  const node = (tag, className, text) => {const e=document.createElement(tag);if(className)e.className=className;if(text)e.textContent=text;return e;};
  function score(item, query) {
    const words=query.split(' ').filter(Boolean), title=normalize(item.title), desc=normalize(item.description), keywords=normalize(item.keywords), category=normalize(item.category);
    const all=title+' '+desc+' '+keywords+' '+category;
    if (!words.every(w=>all.includes(w))) return 0;
    return (title===query?100:0)+(title.includes(query)?35:0)+words.reduce((n,w)=>n+(title.includes(w)?7:0)+(keywords.includes(w)?3:0)+(desc.includes(w)?2:0)+(category.includes(w)?2:0),0)+1;
  }
  function matching(query) {
    const q=normalize(query);
    if(!q)return [];
    return index.map(item=>({item,score:score(item,q)})).filter(x=>x.score>0)
      .sort((a,b)=>b.score-a.score||a.item.title.localeCompare(b.item.title,'id')).map(x=>x.item);
  }
  function render(){
    const matches=active==='Semua'?hits:hits.filter(x=>x.category===active);
    status.textContent=matches.length+' hasil ditemukan'+(active==='Semua'?'':' · '+active);
    filters.replaceChildren();
    ['Semua',...new Set(hits.map(x=>x.category))].forEach(c=>{
      const b=node('button','',c+' ('+(c==='Semua'?hits.length:hits.filter(x=>x.category===c).length)+')');
      b.type='button';b.setAttribute('aria-pressed',String(c===active));
      b.addEventListener('click',()=>{active=c;limit=12;render(); const replacement=Array.from(filters.children).find(el=>el.getAttribute('aria-pressed')==='true');replacement?.focus();});filters.append(b);
    });
    resultList.replaceChildren();
    if(!matches.length){resultList.append(node('div','empty','Tidak ditemukan hasil. Coba kata kunci yang lebih umum atau jelajahi koleksi Kabayan di bawah.'));}
    matches.slice(0,limit).forEach(item=>{
      const a=node('a','result-item');a.href=safeUrl(item.url);
      if(/^https?:/.test(item.url)){a.target='_blank';a.rel='noopener noreferrer';}
      a.append(node('small','',item.category),node('h3','',item.title),node('p','',item.description||'Buka informasi dalam koleksi Kabayan.'));
      resultList.append(a);
    });more.hidden=matches.length<=limit;
  }
  // Accessible quick-search suggestions and complete results use the same index.
  const live=$('#liveSearch'), liveList=$('#liveList'), liveStatus=$('#liveStatus'), liveAll=$('#liveAll');
  function closeLive(){live.hidden=true;input.setAttribute('aria-expanded','false');}
  function renderLive(){
    const q=normalize(input.value);
    if(q.length<2){closeLive();return;}
    const found=matching(q);liveList.replaceChildren();liveStatus.textContent=found.length+' hasil';
    if(!found.length)liveList.append(node('div','live-empty','Belum ditemukan. Coba kata kunci lain.'));
    found.slice(0,5).forEach(item=>{
      const a=node('a','live-item');a.href=safeUrl(item.url);
      if(/^https?:/.test(item.url)){a.target='_blank';a.rel='noopener noreferrer';}
      const copy=node('div');copy.append(node('strong','',item.title),node('small','',item.category));
      const arrow=node('b');arrow.innerHTML='<svg class="arrow-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';a.append(copy,arrow);liveList.append(a);
    });
    liveAll.hidden=!found.length;live.hidden=false;input.setAttribute('aria-expanded','true');
  }
  function search(query, scroll=true){
    closeLive();
    const q=normalize(query);
    if(!q){panel.hidden=true;return;}
    input.value=query;active='Semua';limit=12;hits=matching(q);
    panel.hidden=false;render();if(scroll)panel.scrollIntoView({block:'start',behavior:'auto'});
  }
  form.addEventListener('submit',e=>{e.preventDefault();search(input.value);});
  input.addEventListener('input',()=>{panel.hidden=true;renderLive();});
  input.addEventListener('focus',()=>{if(panel.hidden)renderLive();});
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'&&!live.hidden){const first=liveList.querySelector('a');if(first){e.preventDefault();first.focus();}}
    if(e.key==='Escape'){closeLive();}
  });
  live.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();input.focus();closeLive();return;}
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    const links=[...liveList.querySelectorAll('a'),...(!liveAll.hidden?[liveAll]:[])];
    const i=links.indexOf(document.activeElement);if(i<0)return;
    e.preventDefault();if(e.key==='ArrowUp'&&i===0){input.focus();return;}
    links[Math.max(0,Math.min(links.length-1,i+(e.key==='ArrowDown'?1:-1)))]?.focus();
  });
  const searchWrap=form.parentElement;
  document.addEventListener('pointerdown',e=>{if(!searchWrap.contains(e.target))closeLive();});
  searchWrap.addEventListener('focusout',e=>{if(e.relatedTarget&&!searchWrap.contains(e.relatedTarget))closeLive();});
  liveAll.addEventListener('click',()=>search(input.value));
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.focus();input.scrollIntoView({block:'center',behavior:'auto'});}
  });
  if(/Mac|iPhone|iPad/.test(navigator.platform||''))$('#searchHelp').textContent='⌘ K';
  document.querySelectorAll('[data-query]').forEach(b=>b.addEventListener('click',()=>search(b.dataset.query)));
  $('#clearSearch').addEventListener('click',()=>{panel.hidden=true;input.value='';input.focus();closeLive();});
  more.addEventListener('click',()=>{limit+=12;render();});
  // User-controlled topic filter for the existing eight services.
  const directory=$('#ruang'), directoryCards=[...directory.querySelectorAll('[data-group]')], directoryFilters=[...document.querySelectorAll('[data-group-filter]')];
  function selectGroup(group){
    directoryFilters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.groupFilter===group)));
    directoryCards.forEach(card=>card.hidden=group!=='all'&&card.dataset.group!==group);
    directory.classList.toggle('is-filtered',group!=='all');
    $('#directoryStatus').textContent=directoryCards.filter(c=>!c.hidden).length+' layanan tersedia.';
  }
  directoryFilters.forEach(b=>b.addEventListener('click',()=>selectGroup(b.dataset.groupFilter)));
  const query=new URLSearchParams(location.search).get('q');if(query)search(query,false);
  const menu=$('#menuToggle'), nav=$('#mobileMenu');
  function setMenu(open){menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Tutup menu':'Buka menu');menu.textContent=open?'×':'☰';nav.classList.toggle('is-open',open);}
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  window.matchMedia('(min-width:961px)').addEventListener('change',e=>{if(e.matches)setMenu(false);});
  // Theme handled by the shared Kabayan theme module.
  $('#currentYear').textContent=new Date().getFullYear();
  const news=index.filter(x=>x.category==='Hot News').sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
  if(news.length){
    const date=(iso)=>new Date(iso+'T12:00:00+07:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Jakarta'});
    const grid=$('#newsGrid'), hero=node('a','news-feature');hero.href=safeUrl(news[0].url);
    hero.append(node('span','news-badge','HOT NEWS  ·  '+date(news[0].date)));
    const copy=node('div');copy.append(node('h3','',news[0].title),node('p','',news[0].description));hero.append(copy,node('span','news-action','Baca selengkapnya →'));
    const side=node('div','news-side');news.slice(1).forEach(item=>{const a=node('a','news-row');a.href=safeUrl(item.url);const div=node('div');div.append(node('small','',date(item.date)),node('h3','',item.title));a.append(div,node('b','','→'));side.append(a);});
    grid.replaceChildren(hero,side);
  }
})();
