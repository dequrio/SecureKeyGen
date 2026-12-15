// Runs in the isolated world of the selected frame. No external bindings.
export async function fill(password, expectedUrl) {
  function target(){
    if(!isSecureContext || location.protocol!=='https:' || location.href!==expectedUrl ||
       !document.hasFocus()) return null;
    let el=document.activeElement;
    while(el?.shadowRoot?.activeElement) el=el.shadowRoot.activeElement;
    if(!(el instanceof HTMLInputElement) || el.type!=='password' ||
       el.value!=='' || el.readOnly || el.matches(':disabled') ||
       el.closest('[inert]') || /current-password|one-time-code/i.test(el.autocomplete)) return null;
    const rect=el.getBoundingClientRect();
    const style=getComputedStyle(el);
    if(!rect.width || !rect.height || style.visibility!=='visible' || style.opacity==='0') return null;
    return el;
  }
  const input=target();
  if(!input) return 'Выбери пустое активное поле нового пароля на странице HTTPS.';
  function lengthAllowed(){
    return (input.maxLength<0 || password.length<=input.maxLength) &&
      password.length>=input.minLength;
  }
  if(!lengthAllowed())
    return 'Длина пароля не подходит. Измени формат в SecureKeyGen.';
  try {
    await navigator.clipboard.writeText(password);
  } catch {
    return 'Копирование запрещено. Открой SecureKeyGen на панели Chrome и скопируй пароль вручную.';
  }
  if(target()!==input || !lengthAllowed()) return 'Поле изменилось. Пароль только скопирован.';
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,password);
  input.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
  input.dispatchEvent(new Event('change',{bubbles:true}));
  return input.value===password ? '' : 'Сайт изменил значение. Проверь поле. Пароль в буфере обмена.';
}
