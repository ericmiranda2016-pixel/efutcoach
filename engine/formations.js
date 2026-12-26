import {scorePos} from './score.js';
export const FORMATIONS={
 '4-3-3':['GK','LB','CB','CB','RB','DMF','CMF','CMF','LWF','CF','RWF'],
 '4-2-1-3':['GK','LB','CB','CB','RB','DMF','DMF','AMF','LWF','CF','RWF'],
 '4-2-3-1':['GK','LB','CB','CB','RB','DMF','DMF','LMF','AMF','RMF','CF'],
 '4-4-2':['GK','LB','CB','CB','RB','LMF','CMF','CMF','RMF','CF','CF'],
 '3-5-2':['GK','CB','CB','CB','LMF','DMF','CMF','AMF','RMF','CF','CF'],
 '4-3-1-2':['GK','LB','CB','CB','RB','CMF','DMF','CMF','AMF','CF','CF'],
};
// players: [{name,attrs}] aloca guloso pelo melhor indice em cada slot
export function rankFormations(players){
 return Object.entries(FORMATIONS).map(([name,slots])=>{
  const used=new Set(); let total=0,filled=0;
  for(const pos of slots){
   let best=-1,bestScore=-1;
   players.forEach((p,i)=>{ if(used.has(i)||!p.attrs)return;
    const s=scorePos(p.attrs,pos); if(s>bestScore){bestScore=s;best=i;} });
   if(best>=0){used.add(best);total+=bestScore;filled++;}
  }
  return {name,avg:filled?Math.round(total/filled*100)/100:0,filled};
 }).sort((a,b)=>b.avg-a.avg);
}
