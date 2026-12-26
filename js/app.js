import {verdict} from '../engine/score.js';
import {parseList} from '../engine/parse-list.js';
import {diagnose} from '../engine/diagnose.js';
import {rankFormations} from '../engine/formations.js';
document.querySelectorAll('nav.tabs button').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('nav.tabs button').forEach(x=>x.removeAttribute('aria-current'));
 b.setAttribute('aria-current','page');
 document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+b.dataset.view));
}));
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
const TIPO={epic:'Épico',big_time:'Momento Histórico',show_time:'Espetáculo',featured:'Destaque',highlight:'Destaque da Semana',legendary:'Lendário',trending:'Em Alta',standard:'Base'};
const tipo=t=>TIPO[t]||'Especial';
const art=id=>`https://boooost.jp/img/p/${id}.webp`;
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
 results.innerHTML=hits.length?hits.map(c=>`<button class="row" data-id="${esc(c[0])}"><span class="mini"><img loading="lazy" referrerpolicy="no-referrer" src="${art(c[0])}" alt="" onerror="this.remove()"></span><span class="ovr num">${c[5]}</span><span>${esc(c[1])}<small>${esc(c[3])} · ${tipo(c[4])} · OVR estimado</small></span></button>`).join('')
  :'<div class="empty">Nenhuma carta bate com essa busca. Tente só o sobrenome.</div>';
 results.querySelectorAll('.row').forEach(r=>r.addEventListener('click',()=>openFicha(r.dataset.id)));
},150);});
const ATTRS=['Talento ofensivo','Controle de bola','Drible','Posse firme','Passe rasteiro','Passe alto','Finalização','Cabeceio','Bola parada','Curva','Velocidade','Aceleração','Força do chute','Impulsão','Contato físico','Equilíbrio','Resistência','Talento defensivo','Desarme','Dedicação defensiva','Agressividade','GOL talento','GOL firmeza','GOL afastamento','GOL reflexos','GOL alcance'];
async function openFicha(id){
 const cards=await loadIndex(); const base=cards.find(c=>c[0]===id); if(!base)return;
 const shard=Number(BigInt(id)%64n);
 if(!shardCache[shard]) shardCache[shard]=(await (await fetch(`data/cards/${shard}.json`)).json()).cards;
 const d=shardCache[shard][id]; const el=document.getElementById('ficha');
 if(!d){el.innerHTML='<p>Ficha não localizada.</p>';el.hidden=false;document.body.classList.add('ficha-open');return;}
 const [attrs,levelCap,height,styleOff,styleDef,skills,pack]=d;
 el.innerHTML=`<button class="primary" id="fechar">Voltar</button>
 <div class="star-wrap"><div class="star small" id="star" title="Toque para ampliar"><img referrerpolicy="no-referrer" src="${art(id)}" alt="" onerror="this.remove()"><span class="ovr num">${base[5]}</span><span class="pos">${esc(base[3])}</span><div class="veil"><strong>${esc(base[1])}</strong><br><small>${tipo(base[4])}</small></div></div>
 <div><p class="hero">${esc(base[1])}</p><p>${esc(base[3])} · ${tipo(base[4])} · ${height} cm · nível máx. ${levelCap}</p></div></div>
 <div class="coach-read" id="coachRead"><h2>Leitura do Coach</h2><p id="coachTxt">Calculando contra seu titular…</p></div>
 <p class="seal">OVR estimado (máximo com técnico de referência) · atributos base confirmados · build, ímpeto e técnico: a declarar</p>
 <p>Estilo: ${esc(styleOff)} / ${esc(styleDef)} · ${esc(pack)}</p>
 ${attrs.map((a,i)=>`<div class="attr"><span>${ATTRS[i]}</span><span class="bar"><i style="width:${a}%"></i></span><span class="num">${a}</span></div>`).join('')}
 <p>Habilidades: ${skills.map(esc).join(' · ')||'a confirmar'}</p>
 <div class="dock"><button class="primary" id="titular">Marcar como meu titular</button><button class="primary" id="dockCoach">Coach</button></div>
 <div id="veredito"></div>`;
 const saved=JSON.parse(localStorage.getItem('titular')||'null');
 if(saved&&saved.id!==id){
   const v=verdict(attrs,saved.attrs,base[3]);
   if(v){document.getElementById('coachTxt').innerHTML=`<strong>${v.label} ${v.delta>0?'+':''}${v.delta}</strong> vs. seu titular ${esc(saved.name)} na função ${esc(base[3])}. <small>${v.origin}</small>`;
   document.getElementById('veredito').innerHTML=`<div class="card"><h2>${v.label} <span class="num">${v.delta>0?'+':''}${v.delta}</span></h2><p>vs. seu titular ${esc(saved.name)} (${v.starter} → ${v.candidate} na função ${esc(base[3])})</p><p class="seal">${v.origin}</p></div>`;}
 }
 if(!saved||saved.id===id)document.getElementById('coachTxt').textContent='Marque seu titular atual para eu dizer se esta carta vale a troca, com número e origem.';
 document.getElementById('star').addEventListener('click',e=>e.currentTarget.classList.toggle('small'));
 document.getElementById('titular').addEventListener('click',()=>{localStorage.setItem('titular',JSON.stringify({id,name:base[1],attrs}));document.getElementById('veredito').innerHTML='<p>Titular salvo. Abra outra carta da mesma posição para comparar.</p>';});
 el.hidden=false;document.body.classList.add('ficha-open');
 document.getElementById('fechar').addEventListener('click',()=>{el.hidden=true;document.body.classList.remove('ficha-open');});document.getElementById('dockCoach').addEventListener('click',()=>document.getElementById('coachSheet').hidden=false);
}

const SLOTS=['GK','LB','CB','CB','RB','DMF','CMF','AMF','LWF','CF','RWF'];
let squad=JSON.parse(localStorage.getItem('squad')||'[]');
// B0: estado na URL — link carrega o elenco inteiro (decisão Eric 26/12)
function syncURL(){try{const ids=squad.map(c=>c?c[0]:null);history.replaceState(null,'','#s='+btoa(JSON.stringify(ids)));}catch(e){}}
async function restoreFromURL(){
 const m=location.hash.match(/#s=([A-Za-z0-9+/=]+)/);if(!m)return;
 try{const ids=JSON.parse(atob(m[1]));if(!Array.isArray(ids))return;
  await loadIndex();
  squad=ids.map(id=>id?cards.find(c=>c[0]===id)||null:null);
  localStorage.setItem('squad',JSON.stringify(squad));
 }catch(e){}
}
const COORDS=[ [50,88],[16,78],[38,82],[62,82],[84,78],[50,62],[36,48],[64,48],[16,24],[50,16],[84,24]];
const ZONES=[["PTE",2,2,20,20],["CA",24,2,52,20],["PTD",78,2,20,20],["MLE",2,24,20,20],["MAT",24,24,52,20],["MLD",78,24,20,20],["VOL",24,46,52,18],["LE",2,66,20,20],["ZC",24,66,52,20],["LD",78,66,20,20],["GOL",34,86,32,12]];
const POSPT={GK:'GOL',LB:'LE',CB:'ZC',RB:'LD',DMF:'VOL',CMF:'MLG',AMF:'MAT',LWF:'PTE',CF:'CA',RWF:'PTD'};
function renderPitch(){
 const pitch=document.getElementById('pitch');
 pitch.innerHTML=ZONES.map(z=>`<div class="zone" style="left:${z[1]}%;top:${z[2]}%;width:${z[3]}%;height:${z[4]}%">${z[0]}</div>`).join('')
 +SLOTS.map((pos,i)=>{
  const c=squad[i],[x,y]=COORDS[i];
  if(!c)return `<button class="pin empty" data-pin="${i}" style="left:${x}%;top:${y}%">+</button>`;
  return `<div class="pin" data-pin="${i}" style="left:${x}%;top:${y}%"><div class="art"><img referrerpolicy="no-referrer" src="${art(c[0])}" alt="" onerror="this.remove()"><span class="tag">${POSPT[pos]||pos}<br><small>${c[5]}</small></span></div><div class="name">${esc(c[1])}</div></div>`;
 }).join('');
 pitch.querySelectorAll('.pin.empty').forEach(b=>b.addEventListener('click',()=>{
  document.querySelector(`#squad [data-slot="${b.dataset.pin}"]`)?.click();
  document.getElementById('review').scrollIntoView({behavior:'smooth'});
 }));
 pitch.querySelectorAll('.pin:not(.empty)').forEach(pin=>{
  pin.addEventListener('pointerdown',e=>{pin.setPointerCapture(e.pointerId);pin.classList.add('drag');
   pitch.querySelectorAll('.zone').forEach((z,i)=>z.classList.add(i%3===0?'hot':'mid'));});
  pin.addEventListener('pointermove',e=>{if(!pin.classList.contains('drag'))return;
   const r=pitch.getBoundingClientRect();
   pin.style.left=Math.min(92,Math.max(8,(e.clientX-r.left)/r.width*100))+'%';
   pin.style.top=Math.min(94,Math.max(7,(e.clientY-r.top)/r.height*100))+'%';});
  const end=()=>{pin.classList.remove('drag');pitch.querySelectorAll('.zone').forEach(z=>z.classList.remove('hot','mid'));};
  pin.addEventListener('pointerup',end);pin.addEventListener('pointercancel',end);
 });
}
function renderSquad(){
 document.getElementById('squad').innerHTML=SLOTS.map((pos,i)=>{
  const c=squad[i];
  return `<button class="row" data-slot="${i}"><span class="ovr num">${c?c[5]:'+'}</span><span>${c?esc(c[1]):'Vaga vazia'}<small>${pos}</small></span></button>`;
 }).join('');
 document.querySelectorAll('#squad .row').forEach(r=>r.addEventListener('click',async()=>{
  const i=+r.dataset.slot,pos=SLOTS[i];const cards=await loadIndex();
  const top=cards.filter(c=>c[3]===pos).sort((a,b)=>b[5]-a[5]).slice(0,20);
  document.getElementById('review').innerHTML=top.map(c=>`<button class="row" data-pick="${esc(c[0])}"><span class="mini"><img loading="lazy" referrerpolicy="no-referrer" src="${art(c[0])}" alt="" onerror="this.remove()"></span><span class="ovr num">${c[5]}</span><span>${esc(c[1])}<small>${tipo(c[4])}</small></span></button>`).join('');
  document.querySelectorAll('[data-pick]').forEach(b=>b.addEventListener('click',()=>{
   squad[i]=cards.find(c=>c[0]===b.dataset.pick);
   localStorage.setItem('squad',JSON.stringify(squad));syncURL();renderSquad();renderPitch();renderHome();
loadIndex().then(cards=>{
 const top=[...cards].sort((a,b)=>b[5]-a[5]).slice(0,12);
 const el=document.getElementById('catalog'); if(!el)return;
 el.innerHTML=top.map((c,i)=>(i===4?'<div class="coach-read" style="grid-column:1/-1"><h2>Coach entre as cartas</h2><p>Pra fechar seu maior buraco, olha as opções com delta positivo pro seu elenco.</p></div>':'')
 +`<button class="gcard" data-id="${esc(c[0])}"><img loading="lazy" referrerpolicy="no-referrer" src="${art(c[0])}" alt="" onerror="this.remove()"><p><span class="ovr num">${c[5]}</span> ${esc(c[3])}</p><p>${esc(c[1])}<br><small>${tipo(c[4])} · teto ~${c[5]} ESTIMADO</small></p></button>`).join('');
 el.querySelectorAll('.gcard').forEach(b=>b.addEventListener('click',()=>openFicha(b.dataset.id)));
});
   document.getElementById('review').innerHTML='<p>Escalado. Toque na próxima vaga.</p>';
  }));
 }));
}
restoreFromURL().then(()=>{renderSquad();renderPitch();});
document.getElementById('parseBtn').addEventListener('click',async()=>{
 const cards=await loadIndex();
 const r=parseList(document.getElementById('paste').value,cards);
 const icon={green:'Verde',amber:'Âmbar — confirme a versão',red:'Vermelho — não achei, sem chute'};
 document.getElementById('review').innerHTML=r.map(x=>`<div class="card"><h2>${icon[x.light]}</h2><p>${esc(x.line)}</p><p>${x.candidates.map(c=>esc(c[1])+' '+c[5]).join(' · ')}</p></div>`).join('');
});
document.getElementById('shareBtn').addEventListener('click',async()=>{
 const payload=btoa(unescape(encodeURIComponent(JSON.stringify(squad.map(c=>c&&c[0])))));
 const url=location.origin+location.pathname+'#s='+payload;
 try{await navigator.clipboard.writeText(url);alert('Link copiado. Quem tiver o link vê este elenco.');}catch{prompt('Copie o link:',url);}
});

async function detailAttrs(id){
 const shard=Number(BigInt(id)%64n);
 if(!shardCache[shard]) shardCache[shard]=(await (await fetch(`data/cards/${shard}.json`)).json()).cards;
 const d=shardCache[shard][id]; return d?d[0]:null;
}
document.getElementById('diagBtn').addEventListener('click',async()=>{
 const slots=[];
 for(let i=0;i<SLOTS.length;i++){
  const c=squad[i];
  slots.push(c?{pos:SLOTS[i],name:c[1],attrs:await detailAttrs(c[0])}:{pos:SLOTS[i],name:null,attrs:null});
 }
 const holes=diagnose(slots);
 document.getElementById('diag').innerHTML=holes.length
  ?holes.map(h=>`<div class="card"><h2>${esc(h.type)}</h2><p>${esc(h.msg)}</p></div>`).join('')
  :'<div class="card"><h2>Sem buraco detectado</h2><p>Nos limiares atuais do app. Isso não garante vitória — garante que nada óbvio está quebrado.</p></div>';
});

const sheet=document.getElementById('coachSheet'),out=document.getElementById('coachOut');
document.getElementById('coachFab').addEventListener('click',()=>sheet.hidden=!sheet.hidden);
sheet.querySelectorAll('[data-chip]').forEach(b=>b.addEventListener('click',async()=>{
 const k=b.dataset.chip;
 if(k==='fechar'){sheet.hidden=true;return;}
 if(k==='checklist'){out.innerHTML='<div class="card"><h2>Checklist de 2 minutos</h2><p>1. Conferir atualização do catálogo. 2. Atualizar flechas dos titulares. 3. Quem caiu, trocar pelo banco. 4. Aceitar 1 ajuste do diagnóstico.</p></div>';return;}
 if(k==='handoff'){
  const txt='Meu elenco eFutCoach: '+squad.map((c,i)=>c?SLOTS[i]+' '+c[1]:SLOTS[i]+' vazio').join(', ')+'. Analise buracos e proxima troca com numero e origem, sem inventar dado.';
  try{await navigator.clipboard.writeText(txt);out.innerHTML='<p>Contexto copiado. Cole no Muse, Gemini ou ChatGPT.</p>';}
  catch{out.innerHTML='<p>'+esc(txt)+'</p>';}
  return;
 }
 document.getElementById('diagBtn').click();
 out.innerHTML='<p>Diagnóstico na aba Coach. '+(k==='troca'?'O primeiro buraco da lista é a troca prioritária.':'')+'</p>';
}));

const chipForm=document.createElement('button');chipForm.className='chip';chipForm.type='button';chipForm.textContent='Melhor formação pro meu elenco';
sheet.insertBefore(chipForm,document.getElementById('coachOut'));
chipForm.addEventListener('click',async()=>{
 const players=[];
 for(const c of squad){ if(c) players.push({name:c[1],attrs:await detailAttrs(c[0])}); }
 if(players.length<7){out.innerHTML='<p>Cadastre pelo menos 7 titulares para eu testar formações.</p>';return;}
 const top=rankFormations(players).slice(0,3);
 out.innerHTML=top.map((f,i)=>`<div class="card"><h2>${i+1}. ${f.name} — média ${f.avg}</h2><p>Índice médio de função com suas cartas. Critério do app, não fórmula oficial.</p></div>`).join('');
});

document.addEventListener('pointermove',e=>{
 const star=document.getElementById('star'); if(!star||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const r=star.getBoundingClientRect(); if(e.clientY<r.top||e.clientY>r.bottom)return;
 const dx=(e.clientX-r.left)/r.width-.5, dy=(e.clientY-r.top)/r.height-.5;
 star.style.transform=`perspective(900px) rotateY(${dx*16}deg) rotateX(${-dy*16}deg)`;
});
document.addEventListener('pointerup',()=>{const s=document.getElementById('star');if(s)s.style.transform='';});

// B7: home-resposta + Dia-0 guiado (decisão Eric 26/12)
function renderHome(){
 const filled=squad.filter(Boolean).length;
 const t=document.getElementById('homeTitle'),x=document.getElementById('homeTxt'),b=document.getElementById('homeAction');
 if(!t)return;
 if(filled===0){t.textContent='Monte seu time em menos de 2 min';x.textContent='Toque numa vaga no campinho e escolha a carta. Sem cadastro, sem login do jogo.';b.textContent='Montar meu time';}
 else if(filled<11){t.textContent=`Faltam ${11-filled} vagas`;x.textContent='Continue de onde parou: seu elenco já está salvo neste aparelho e no link.';b.textContent='Continuar montando';}
 else{t.textContent='Time completo';x.textContent='Rode o diagnóstico: eu aponto o pior buraco e quem resolve, com número e origem.';b.textContent='Diagnosticar meu time';}
}
document.getElementById('homeAction')?.addEventListener('click',()=>{
 const filled=squad.filter(Boolean).length;
 document.querySelector(`[data-view="${filled>=11?'coach':'time'}"]`)?.click();
 if(filled>=11)document.getElementById('diagBtn')?.click();
});
renderHome();
