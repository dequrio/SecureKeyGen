import {generate,formats,separators} from '../extension/generator.mjs';
import assert from 'node:assert/strict';
formats.forEach(([g,s],i)=>separators.forEach((sep,j)=>{
 for(let k=0;k<200;k++){
  const p=generate(i,j).password;
  const raw=sep?p.split(sep).join(''):p;
  assert.equal(raw.length,g*s);
  assert.equal(raw.match(/\d/g).length,1);
  assert.equal(raw.match(/[A-Z]/g).length,1);
  assert.notEqual(Math.floor(raw.search(/[A-Z]/)/s),Math.floor(raw.search(/\d/)/s));
  assert.equal(new Set(raw.toLowerCase()).size,raw.length);
  assert.equal(raw.match(new RegExp('.{'+s+'}','g')).join(sep),p);
 }
}));
console.log('6000 OK');
