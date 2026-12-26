// Motor puro: sem DOM, sem rede. Pesos = criterio do app, calibrável, nao formula oficial.
// indices dos 26 atributos na ordem do catalogo
export const ROLE_WEIGHTS={
 CB:{17:.22,18:.20,19:.14,14:.12,13:.10,10:.12,11:.10},
 DMF:{17:.22,18:.20,19:.14,4:.14,14:.12,16:.10,10:.08},
 CMF:{4:.20,1:.16,16:.14,17:.12,18:.12,3:.12,5:.14},
 AMF:{0:.16,1:.14,2:.12,4:.18,5:.08,6:.12,11:.10,16:.10},
 CF:{0:.20,6:.20,10:.14,11:.12,1:.12,14:.10,7:.12},
 SS:{0:.18,6:.16,1:.14,2:.14,11:.14,4:.12,10:.12},
 GK:{21:.24,22:.20,23:.16,24:.22,25:.18},
 LB:{10:.18,11:.12,16:.16,17:.14,18:.14,5:.14,4:.12},
 RB:{10:.18,11:.12,16:.16,17:.14,18:.14,5:.14,4:.12},
 LWF:{10:.20,11:.16,2:.16,1:.14,6:.14,5:.10,0:.10},
 RWF:{10:.20,11:.16,2:.16,1:.14,6:.14,5:.10,0:.10},
 LMF:{4:.18,5:.16,10:.14,16:.16,1:.14,17:.12,2:.10},
 RMF:{4:.18,5:.16,10:.14,16:.16,1:.14,17:.12,2:.10},
};
export function scorePos(attrs,pos){
 const w=ROLE_WEIGHTS[pos]; if(!w||!attrs) return null;
 let s=0; for(const [i,p] of Object.entries(w)) s+=attrs[i]*p;
 return Math.round(s*100)/100;
}
export function verdict(candidateAttrs,starterAttrs,pos){
 const c=scorePos(candidateAttrs,pos), s=scorePos(starterAttrs,pos);
 if(c==null||s==null) return null;
 const delta=Math.round((c-s)*100)/100;
 const label=delta>=4?'VALE MUITO':delta>=1.5?'VALE SE...':delta>-1.5?'NEUTRO / SITUACIONAL':'NAO VALE PARA VOCE';
 const w=ROLE_WEIGHTS[pos];
 const diffs=Object.keys(w).map(i=>({i:+i,d:candidateAttrs[i]-starterAttrs[i]}));
 return {candidate:c,starter:s,delta,label,
  gains:diffs.filter(x=>x.d>0).sort((a,b)=>b.d-a.d),
  losses:diffs.filter(x=>x.d<0).sort((a,b)=>a.d-b.d),
  origin:'criterio do app (pesos por funcao), atributos base confirmados'};
}
