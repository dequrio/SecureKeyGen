import {formats,generate,separators} from './generator.mjs';
const $ = id=>document.getElementById(id);
const out=$('password'), label=$('copy').querySelector('span');
let timer;
function refresh(){
  clearTimeout(timer);
  label.textContent='Скопировать';
  const {password,bits}=generate($('format').selectedIndex,$('sep').selectedIndex);
  out.replaceChildren();
  for(const char of password){
    const part=document.createElement(/[A-Z]/.test(char)?'b':/\d/.test(char)?'em':'span');
    part.textContent=char;
    out.append(part);
  }
  out.style.fontSize=Math.min(21,Math.floor(467/password.length))+'px';
  while(out.scrollWidth>out.clientWidth && parseInt(out.style.fontSize)>12)
    out.style.fontSize=(parseInt(out.style.fontSize)-1)+'px';
  $('bits').textContent=bits+' бит · '+password.length+' зн.';
}
const prefs = await chrome.storage.local.get(['format','sep']);
function setup(id,names){
  const menu=$(id);
  names.forEach(name=>menu.add(new Option(name)));
  const saved=Number(prefs[id] ?? localStorage.getItem(id));
  menu.selectedIndex=Number.isInteger(saved)&&saved>=0&&saved<names.length?saved:0;
  if (prefs[id] === undefined) savePreference();
  function savePreference() { return chrome.storage.local.set({[id]:menu.selectedIndex}); }
  menu.onchange=()=>{savePreference();refresh()};
}
setup('format',formats.map(x=>x.join(' × ')));
setup('sep',separators.map(x=>x||'Без знака'));
$('new').onclick=refresh;
$('copy').onclick=async()=>{
  const text=out.textContent;
  try{
    await navigator.clipboard.writeText(text);
    if(out.textContent!==text)return;
    label.textContent='Скопировано';
  }catch{
    if(out.textContent!==text)return;
    window.getSelection().selectAllChildren(out);
    label.textContent='Нажми Ctrl+C';
  }
  clearTimeout(timer);
  timer=setTimeout(()=>label.textContent='Скопировать',2000);
};
refresh();
