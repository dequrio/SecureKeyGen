import {fill} from '../extension/fill.mjs';
import assert from 'node:assert/strict';
class Field {
 type='password'; readOnly=false; maxLength=-1; minLength=-1; text=''; events=[];
 get value(){return this.text}
 set value(v){this.text=v}
 matches(){return this.disabled}
 closest(){return null}
 getBoundingClientRect(){return {width:160,height:32}}
 dispatchEvent(e){this.events.push(e.type)}
}
const url='https://example.org/signup';
const doc={hasFocus:()=>true};
Object.assign(globalThis,{isSecureContext:true,location:new URL(url),document:doc,HTMLInputElement:Field,getComputedStyle:()=>({visibility:'visible',opacity:'1'})});
let writes=0;
navigator.clipboard={writeText:async()=>writes++};
for(const patch of [{value:'existing'},{type:'text'},{disabled:true},{readOnly:true},{maxLength:3},{minLength:35},{autocomplete:'current-password'},{autocomplete:'one-time-code'}]){
 const el=doc.activeElement=Object.assign(new Field(),patch);
 const before=el.value;
 assert.ok(await fill('sample',url));
 assert.equal(el.value,before);
}
const el=doc.activeElement=new Field();
assert.ok(await fill('sample',url+'2'));
assert.equal(writes,0);
navigator.clipboard.writeText=async()=>{throw Error()};
assert.ok(await fill('sample',url));
assert.equal(el.value,'');
navigator.clipboard.writeText=async()=>{doc.activeElement=new Field()};
assert.ok(await fill('sample',url));
assert.equal(el.value,'');
assert.equal(doc.activeElement.value,'');
doc.activeElement=el;
for(const patch of [{maxLength:3},{minLength:10}]){
 navigator.clipboard.writeText=async()=>Object.assign(el,patch);
 assert.ok(await fill('sample',url));
 assert.equal(el.value,'');
 assert.deepEqual(el.events,[]);
 el.maxLength=el.minLength=-1;
}
navigator.clipboard.writeText=async v=>assert.equal(v,'sample');
assert.equal(await fill('sample',url),'');
assert.equal(el.value,'sample');
assert.deepEqual(el.events,['input','change']);
console.log('14 mock fill tests OK');
