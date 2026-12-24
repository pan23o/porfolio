/* Shared TMDB anime transport and conservative library migration. */
(function(root){'use strict';
const endpoint='/api/onebase-health?service=tmdb&action=anime-';
async function request(action,params={},signal){
  const isBatch=action==='airing',url=endpoint+action+(isBatch?'':'&'+new URLSearchParams(params));
  const response=await fetch(url,{headers:{Accept:'application/json',...(isBatch?{'Content-Type':'application/json'}:{})},...(isBatch?{method:'POST',body:JSON.stringify(params)}:{}),signal:signal||AbortSignal.timeout(45000)});
  const payload=await response.json();if(!response.ok||!payload?.ok)throw new Error(payload?.error||'No se pudo consultar TMDB.');return payload;
}
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]+/g,' ').trim();
function apply(item,m){
  if(!m||m.provider!=='tmdb')return false;
  const oldTotal=Math.max(0,...['total','knownTotal','plannedEpisodes','airedEpisodes','watched'].map(k=>Number(item[k])||0));
  const total=Math.max(oldTotal,Number(m.episodes)||0),next=m.nextAiringEpisode,previousAired=Number(item.airedEpisodes)||0;
  Object.assign(item,{provider:'tmdb',tmdbId:m.tmdbId,mediaType:m.mediaType,apiTitle:m.title?.userPreferred||item.anime,apiStatus:m.status||'',apiScore:(Number(m.averageScore)||0)/10,cover:m.coverImage?.extraLarge||item.cover||'',coverImage:m.coverImage?.extraLarge||item.coverImage||'',bannerImage:m.bannerImage||item.bannerImage||'',description:m.description||item.description||'',genres:m.genres||item.genres||[],format:m.format||'',durationMin:Number(m.duration)||item.durationMin||0,siteUrl:m.siteUrl||'',year:m.seasonYear||item.year||'',releaseDate:m.releaseDate||'',searchAliases:(m.synonyms||[]).slice(0,20),tmdbSeasons:m.seasons||[],nextAiringAt:Number(next?.airingAt)||0,nextAiringEpisode:Number(next?.episode)||0,nextAiringDate:next?.date||'',airedEpisodes:String(Number(m.airedEpisodes)||0),plannedEpisodes:String(total||''),updatedAt:Date.now()});
  if(total){item.total=String(total);item.knownTotal=String(total)}
  if(previousAired>0)item.newEpisodes=Math.max(Number(item.newEpisodes)||0,(Number(m.airedEpisodes)||0)-Math.max(previousAired,Number(item.watched)||0));
  if(total>oldTotal&&item.state==='terminado'&&Number(item.watched)<total)item.state='viendo';
  // Keep old provider IDs solely for import/export compatibility; never query them.
  return true;
}
async function refresh(items,{signal,onProgress}={}){
  let changed=false,unresolved=0;
  const entries=items.filter(x=>x&&String(x.anime||'').trim());
  for(let offset=0;offset<entries.length;offset+=8){
    const chunk=entries.slice(offset,offset+8),snapshots=chunk.map(x=>({anime:x.anime,tmdbId:x.tmdbId}));let p;
    try{p=await request('airing',{items:chunk.map((x,key)=>({key,title:x.anime,tmdbId:x.tmdbId||undefined,mediaType:x.mediaType||'tv'}))},signal);}catch(error){if(signal?.aborted)throw error;unresolved+=chunk.length;onProgress?.({changed,unresolved});continue;}
    for(const match of p.matches||[]){const item=chunk[match.key],m=(p.results||[]).find(x=>x.id===match.id);if(item&&m&&items.includes(item)&&item.anime===snapshots[match.key].anime&&item.tmdbId===snapshots[match.key].tmdbId)changed=apply(item,m)||changed}
    unresolved+=(p.unresolved||[]).length;onProgress?.({changed,unresolved});
  }
  return {changed,unresolved};
}
function episodeState(number,watched,aired){
  if(number<=watched)return 'watched';
  if(aired!==null&&number>aired)return 'announced';
  return number===watched+1?'next':'pending';
}
// Calendar clicks may advance only the next contiguous, already available episode.
function releaseProgress(episode,watched,{future=false,aired=null,total=0}={}){
  if(!Number.isSafeInteger(episode)||episode<1||!Number.isSafeInteger(watched)||watched<0)return 'invalid';
  if(episode<=watched)return 'watched';
  if(future||(aired!==null&&episode>aired)||(total>0&&episode>total))return 'unavailable';
  return episode===watched+1?'advance':'gap';
}
root.OneBaseCatalog={request,apply,refresh,norm,episodeState,releaseProgress};
if(typeof module!=='undefined')module.exports=root.OneBaseCatalog;
})(typeof window==='undefined'?globalThis:window);
