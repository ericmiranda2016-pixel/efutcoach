// Limiares = heuristica do app, calibravel. Nao sao leis oficiais.
import {scorePos} from './score.js';
export function diagnose(slots){
 // slots: [{pos,name,attrs,height}]
 const holes=[];
 slots.forEach((s,i)=>{
  if(!s||!s.attrs){holes.push({sev:4,type:'vaga vazia',msg:`Vaga ${s?s.pos:i} vazia.`});return;}
  const sc=scorePos(s.attrs,s.pos);
  if(sc!=null&&sc<72) holes.push({sev:3,type:'funcao fraca',msg:`${s.name} em ${s.pos}: indice ${sc} na funcao, abaixo do limiar do app (72).`});
 });
 const cbs=slots.filter(s=>s&&s.pos==='CB'&&s.attrs);
 if(cbs.length===2){
  const vel=(cbs[0].attrs[10]+cbs[1].attrs[10])/2;
  if(vel<72) holes.push({sev:3,type:'zaga lenta',msg:`Dupla de zaga com velocidade media ${vel} — exposta a bola nas costas (limiar do app: 72).`});
 }
 const dmf=slots.find(s=>s&&s.pos==='DMF'&&s.attrs);
 if(dmf&&!(dmf.attrs[17]>=78&&dmf.attrs[18]>=78))
  holes.push({sev:4,type:'sem marcador',msg:`Meio sem marcador primario: talento defensivo ${dmf.attrs[17]}, desarme ${dmf.attrs[18]} (limiar do app: 78/78).`});
 return holes.sort((a,b)=>b.sev-a.sev);
}
