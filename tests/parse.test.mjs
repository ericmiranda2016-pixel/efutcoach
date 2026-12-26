import {parseList} from '../engine/parse-list.js';
import assert from 'node:assert';
const idx=[['1','Lionel Messi','lionel messi','SS','big_time',111],['2','Lionel Messi','lionel messi','SS','highlight',104],['3','Fulano','fulano','CF','standard',80]];
const r=parseList('1. Messi 111 SA\nFulano Inventado 99 CA\nbom dia galera',idx);
assert.equal(r[0].light,'amber'); assert.equal(r[1].light,'red'); assert.equal(r[2].light,'red');
console.log('parse ok',r.map(x=>x.light));
