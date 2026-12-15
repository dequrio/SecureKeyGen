import assert from 'node:assert/strict';
let install,click,menu,call,status;
const prefs={format:3,sep:3};
globalThis.chrome={
 runtime:{onInstalled:{addListener:fn=>install=fn}},
 contextMenus:{removeAll:fn=>fn(),create:data=>menu=data,onClicked:{addListener:fn=>click=fn}},
 storage:{local:{get:async()=>prefs}},
 scripting:{executeScript:async data=>{call=data;return [{result:''}]}},
 action:{setTitle:async()=>{},setBadgeText:async data=>status=data.text,setBadgeBackgroundColor:async()=>{}}
};
globalThis.setTimeout=()=>{};
await import('../extension/worker.mjs');
install();
assert.deepEqual(menu.documentUrlPatterns,['https://*/*']);
const info={menuItemId:menu.id,editable:true,pageUrl:'https://example.org/'};
const tab={id:9};
await click({...info,editable:false},tab);
await click({...info,pageUrl:'http://example.org/'},tab);
assert.equal(call,undefined);
await click(info,tab);
assert.equal(status,'OK');
assert.deepEqual(call.target,{tabId:9,frameIds:[0]});
assert.equal(call.args[1],info.pageUrl);
assert.deepEqual(call.args[0].split('!').map(x=>x.length),[6,6,6,6]);
chrome.scripting.executeScript=async()=>{throw Error('restricted')};
await click(info,tab);
assert.equal(status,'!');
console.log('Worker mock OK');
