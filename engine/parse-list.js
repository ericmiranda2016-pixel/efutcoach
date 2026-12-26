// Parser tolerante de lista colada. Nunca resolve homonimo sozinho.
const POS={CA:'CF',CF:'CF',SA:'SS',SS:'SS',PTE:'LWF',LWF:'LWF',PTD:'RWF',RWF:'RWF',MAT:'AMF',AMF:'AMF',MC:'CMF',CMF:'CMF',VOL:'DMF',DMF:'DMF',ZAG:'CB',CB:'CB',LE:'LB',LB:'LB',LD:'RB',RB:'RB',GOL:'GK',GK:'GK',MLE:'LMF',LMF:'LMF',MLD:'RMF',RMF:'RMF'};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export function parseList(text,index){
 const lines=text.split(/\n|,/).map(l=>l.replace(/^\s*(\[.*?\]\s*)?(\d+[.)]\s*)?[-*•]?\s*/,'').trim()).filter(Boolean);
 return lines.map(line=>{
  const tokens=line.split(/\s+/); let pos=null,ovr=null; const name=[];
  for(const t of tokens){
   const clean=t.replace(/[():-]/g,'').toUpperCase();
   if(POS[clean]&&!pos){pos=POS[clean];continue;}
   if(/^\d{2,3}$/.test(t)&&+t>=40&&+t<=115&&ovr==null){ovr=+t;continue;}
   name.push(t);
  }
  const q=norm(name.join(' '));
  if(q.length<2) return {line,light:'red',reason:'sem nome',candidates:[]};
  let hits=index.filter(c=>c[2].includes(q));
  if(pos) hits=hits.filter(c=>c[3]===pos);
  if(ovr!=null) hits=hits.filter(c=>c[5]<=ovr+4&&c[5]>=ovr-20);
  const light=hits.length===1?'green':hits.length>1?'amber':'red';
  return {line,pos,ovr,light,candidates:hits.slice(0,5)};
 });
}
