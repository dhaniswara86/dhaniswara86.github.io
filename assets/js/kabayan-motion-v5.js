// Local section navigation and subtle motion.
document.addEventListener('click',e=>{let a=e.target.closest('a[href^="#"]');if(!a)return;let id=a.getAttribute('href').slice(1),el=document.getElementById(id);if(el){e.preventDefault();el.scrollIntoView({block:'start'});if(id==='mainContent'){el.setAttribute('tabindex','-1');el.focus({preventScroll:true});}}});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 if('IntersectionObserver' in window){
 const items=[...document.querySelectorAll('.section-top,.directory-grid,.news-grid,.learning-banner')];
 const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}})},{threshold:.04});
 document.body.classList.add('motion-ready');items.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal');observer.observe(el)}});
 }
 let pending=false;const art=document.querySelector('.poster-mascot');
 addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{art.style.setProperty('--shift',Math.min(16,scrollY*.035)+'px');pending=false})}},{passive:true});
}
