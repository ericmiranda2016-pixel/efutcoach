import {verdict} from '../engine/score.js';
document.querySelectorAll('nav.tabs button').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('nav.tabs button').forEach(x=>x.removeAttribute('aria-current'));
 b.setAttribute('aria-current','page');
 document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+b.dataset.view));
}));
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let index=null; const shardCache={};
async function loadIndex(){ if(!index) index=(await (await fetch('data/search_index.json')).json()).cards; return index; }
const q=document.getElementById('q'), results=document.getElementById('results');
let timer;
q.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(async()=>{
 const term=norm(q.value.trim()); if(term.length<2){results.innerHTML='';return;}
 const cards=await loadIndex();
 const hits=cards.filter(c=>c[2].includes(term)).slice(0,30);
 results.innerHTML=hits.length?hits.map(c=>`<button class="row" data-id="${esc(c[0])}"><span class="ovr num">${c[5]}</span><span>${esc(c[1])}<small>${esc(c[3])} · ${esc(c[4])} · OVR estimado</small></span></button>`).join('')
  :'<p>Nenhuma carta bate com essa busca.</p>';
 results.querySelectorAll('.row').forEach(r=>r.addEventListener('click',()=>openFicha(r.dataset.id)));
},150);});
const ATTRS=['Talento ofensivo','Controle de bola','Drible','Posse firme','Passe rasteiro','Passe alto','Finalização','Cabeceio','Bola parada','Curva','Velocidade','Aceleração','Força do chute','Impulsão','Contato físico','Equilíbrio','Resistência','Talento defensivo','Desarme','Dedicação defensiva','Agressividade','GOL talento','GOL firmeza','GOL afastamento','GOL reflexos','GOL alcance'];
async function openFicha(id){
 const cards=await loadIndex(); const base=cards.find(c=>c[0]===id); if(!base)return;
 const shard=Number(BigInt(id)%64n);
 if(!shardCache[shard]) shardCache[shard]=(await (await fetch(`data/cards/${shard}.json`)).json()).cards;
 const d=shardCache[shard][id]; const el=document.getElementById('ficha');
 if(!d){el.innerHTML='<p>Ficha não localizada.</p>';el.hidden=false;return;}
 const [attrs,levelCap,height,styleOff,styleDef,skills,pack]=d;
 el.innerHTML=`<button class="primary" id="fechar">Voltar</button>
 <p class="hero">${esc(base[1])} <em class="num">${base[5]}</em></p>
 <p>${esc(base[3])} · ${esc(base[4])} · ${height} cm · nível máx. ${levelCap}</p>
 <p class="seal">OVR estimado (máximo com técnico de referência) · atributos base confirmados · build, ímpeto e técnico: a declarar</p>
 <p>Estilo: ${esc(styleOff)} / ${esc(styleDef)} · ${esc(pack)}</p>
 ${attrs.map((a,i)=>`<div class="attr"><span>${ATTRS[i]}</span><span class="bar"><i style="width:${a}%"></i></span><span class="num">${a}</span></div>`).join('')}
 <p>Habilidades: ${skills.map(esc).join(' · ')||'a confirmar'}</p>
 <button class="primary" id="titular">Marcar como meu titular</button>
 <div id="veredito"></div>`;
 const saved=JSON.parse(localStorage.getItem('titular')||'null');
 if(saved&&saved.id!==id){
   const v=verdict(attrs,saved.attrs,base[3]);
   if(v) document.getElementById('veredito').innerHTML=`<div class="card"><h2>${v.label} <span class="num">${v.delta>0?'+':''}${v.delta}</span></h2><p>vs. seu titular ${esc(saved.name)} (${v.starter} → ${v.candidate} na função ${esc(base[3])})</p><p class="seal">${v.origin}</p></div>`;
 }
 document.getElementById('titular').addEventListener('click',()=>{localStorage.setItem('titular',JSON.stringify({id,name:base[1],attrs}));document.getElementById('veredito').innerHTML='<p>Titular salvo. Abra outra carta da mesma posição para comparar.</p>';});
 el.hidden=false;
 document.getElementById('fechar').addEventListener('click',()=>el.hidden=true);
}
