/* Hide the legacy empty row and link covers to the current TMDB source. */
(function(){'use strict';
function hide(){document.querySelectorAll('#rows .row').forEach(row=>{if(!row.querySelector('.animeInput')?.value.trim()){row.style.display='none';row.setAttribute('aria-hidden','true')}})}
function boot(){hide();const rows=document.getElementById('rows');if(rows)new MutationObserver(hide).observe(rows,{childList:true});
 const wrap=document.getElementById('infoCoverWrap');if(wrap){wrap.addEventListener('click',event=>{if(!event.target.closest('.cover'))return;event.preventDefault();let item;try{item=data[infoIndex]}catch(_){}if(!item)return;if(item.tmdbId)window.open('https://www.themoviedb.org/'+(item.mediaType==='movie'?'movie':'tv')+'/'+Number(item.tmdbId),'_blank','noopener,noreferrer');else window.OneBaseTMDBSearch?.open({target:item})});wrap.title='Ver o vincular ficha de TMDB';}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
