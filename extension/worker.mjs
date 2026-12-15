import {formats,separators,generate} from './generator.mjs';
import {fill} from './fill.mjs';
const id='securekeygen-new';
chrome.runtime.onInstalled.addListener(()=>{
  chrome.contextMenus.removeAll(()=>chrome.contextMenus.create({
    id, title:'SecureKeyGen — создать, скопировать и вставить пароль',
    contexts:['editable'], documentUrlPatterns:['https://*/*']
  }));
});
function index(value, choices){
  return Number.isInteger(value) && value>=0 && value<choices.length ? value : 0;
}
chrome.contextMenus.onClicked.addListener(async (info,tab)=>{
  if(info.menuItemId!==id || !info.editable || !Number.isInteger(tab?.id)) return;
  const tabId=tab.id;
  const frame=info.frameId??0;
  const url=frame===0?info.pageUrl:info.frameUrl;
  const fallback='Нет доступа к полю. Используй окно SecureKeyGen.';
  let message=fallback;
  try {
    if(url?.startsWith('https://')){
      const prefs=await chrome.storage.local.get(['format','sep']);
      const {password}=generate(index(prefs.format,formats),index(prefs.sep,separators));
      const [response]=await chrome.scripting.executeScript({
        target:{tabId,frameIds:[frame]},func:fill,args:[password,url]
      });
      message=response?.result??fallback;
    }
  } catch { /* Restricted page or tab closed. Never log the arguments. */ }
  try {
    await chrome.action.setTitle({tabId,title:message||'Пароль вставлен и скопирован. Для повтора нажми Ctrl+V.'});
    await chrome.action.setBadgeText({tabId,text:message?'!':'OK'});
    await chrome.action.setBadgeBackgroundColor({tabId,color:message?'#b74420':'#126958'});
    setTimeout(()=>{
      chrome.action.setBadgeText({tabId,text:''}).catch(()=>{});
      chrome.action.setTitle({tabId,title:'SecureKeyGen'}).catch(()=>{});
    },10000);
  } catch { /* Tab closed. */ }
});
