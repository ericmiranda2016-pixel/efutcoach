document.querySelectorAll('nav.tabs button').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('nav.tabs button').forEach(x=>x.removeAttribute('aria-current'));
 b.setAttribute('aria-current','page');
 document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+b.dataset.view));
}));
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
