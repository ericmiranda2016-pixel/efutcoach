import {rankFormations} from '../engine/formations.js';
import assert from 'node:assert';
const players=Array.from({length:11},(_,i)=>({name:'P'+i,attrs:Array(26).fill(80+i)}));
const r=rankFormations(players);
assert.equal(r.length,6); assert.ok(r[0].avg>=r[5].avg); assert.equal(r[0].filled,11);
console.log('formations ok',r.map(x=>x.name+':'+x.avg));
