import {diagnose} from '../engine/diagnose.js';
import assert from 'node:assert';
const weak=Array(26).fill(65);
const h=diagnose([{pos:'CB',name:'A',attrs:weak},{pos:'CB',name:'B',attrs:weak},{pos:'DMF',name:'C',attrs:weak},null]);
assert.ok(h.length>=3&&h[0].sev===4,JSON.stringify(h));
const strong=Array(26).fill(88);
assert.equal(diagnose([{pos:'CB',name:'A',attrs:strong},{pos:'CB',name:'B',attrs:strong},{pos:'DMF',name:'C',attrs:strong}]).length,0);
console.log('diagnose ok',h.map(x=>x.type));
