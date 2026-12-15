import assert from 'node:assert/strict';
const elements={};
globalThis.document={
 getElementById(id){return elements[id]??=this.createElement()},
 createElement(){return {style:{},selectedIndex:0,add(){},querySelector(){return this},replaceChildren(){this.textContent=''},append(child){this.textContent+=child.textContent}}}
};
globalThis.Option=class {};
const prefs=new Map();
globalThis.chrome={storage:{local:{get:async()=>({}),set:async obj=>Object.entries(obj).forEach(([k,v])=>prefs.set(k,v))}}};
globalThis.localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)};
let copied;
navigator.clipboard={writeText:async text=>{copied=text}};
await import('../extension/popup.mjs');
for(let i=0;i<6;i++)for(let j=0;j<5;j++){
 elements.format.selectedIndex=i;
 elements.format.onchange();
 elements.sep.selectedIndex=j;
 elements.sep.onchange();
 await elements.copy.onclick();
 assert.equal(copied,elements.password.textContent);
 elements.new.onclick();
 assert.notEqual(copied,elements.password.textContent);
 assert.equal(prefs.get('format'),i);
 assert.equal(prefs.get('sep'),j);
}
assert.equal(prefs.size,2);
console.log('30 mock UI checks OK');
