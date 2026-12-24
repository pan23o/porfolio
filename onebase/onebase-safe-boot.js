/* Current-interface-only boot guard. Never exposes the compatibility dashboard. */
(function(){'use strict';
let ready=false,failed=false;
const byId=id=>document.getElementById(id);
function recover(){
 if(ready)return false;
 failed=true;
 const message=byId('onebaseBootMessage'),retry=byId('onebaseBootRetry');
 if(message)message.textContent='No se pudo iniciar OneBase. Reintenta la carga.';
 if(retry)retry.hidden=false;
 return false;
}
function finish(){
 if(ready)return true;
 const app=byId('onebasePageApp'),side=byId('onebaseSidebar'),styles=byId('onebaseCurrentStyles');
 if(window.__ONEBASE_CORE_READY__!==true||!app?.childElementCount||!side?.childElementCount||!styles?.sheet)return recover();
 ready=true;clearTimeout(watchdog);document.body.removeAttribute('data-onebase-boot');byId('onebaseBoot')?.remove();return true;
}
function bind(){const retry=byId('onebaseBootRetry');if(retry)retry.addEventListener('click',()=>location.reload());if(failed)recover();}
const watchdog=setTimeout(recover,15000);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
window.OneBaseRecovery={ready:finish,recover};
})();
