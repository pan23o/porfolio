/* ONEBASE · Availability from TMDB and tagged matches on selected websites. */
(function () {
  'use strict';
  // Explicit catalogue of services and external bookmarks. Favorites use canonical HTTPS
  // destinations rather than user-provided redirect or search templates.
  const WEB_CATALOG = Object.freeze([
    {name:'Crunchyroll', homepage:'https://www.crunchyroll.com/', id:283},
    {name:'RTVE Play', homepage:'https://www.rtve.es/play/'},
    {name:'Pluto TV', homepage:'https://pluto.tv/'},
    {name:'Netflix', homepage:'https://www.netflix.com/', id:8},
    {name:'Prime Video', homepage:'https://www.primevideo.com/', id:119},
    {name:'Apple TV', homepage:'https://tv.apple.com/', id:350},
    {name:'Disney+', homepage:'https://www.disneyplus.com/'},
    {name:'Max', homepage:'https://www.max.com/'},
    {name:'Filmin', homepage:'https://www.filmin.es/'},
    {name:'Rakuten TV', homepage:'https://www.rakuten.tv/'},
    {name:'Atresplayer', homepage:'https://www.atresplayer.com/'},
    {name:'Mitele', homepage:'https://www.mitele.es/'},
    {name:'Movistar Plus+', homepage:'https://www.movistarplus.es/'},
    // External bookmarks only: no episode searches or download integration.
    {name:'EXT.to', homepage:'https://ext.to/'},
    {name:'Nyaa', homepage:'https://nyaa.si/'},
    {name:'SubsPlease', homepage:'https://subsplease.org/'}
  ]);
  const webHost=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u.hostname.replace(/^www\./,''):''}catch{return ''}};
  function favoriteWebs(saved) {
    const hosts=new Set((saved||[]).map(site=>webHost(site.homepage)).filter(Boolean));
    return WEB_CATALOG.filter(site=>hosts.has(webHost(site.homepage)));
  }
  const ACCESS = { flatrate:'Suscripción', free:'Gratis', ads:'Con anuncios', rent:'Alquiler', buy:'Compra' };
  const searchPrime = title=>'https://www.primevideo.com/search/ref=atv_nb_sr?phrase='+encodeURIComponent(title);
  const searchApple = title=>'https://tv.apple.com/es/search?term='+encodeURIComponent(title);
  const PLATFORM_SEARCH = new Map([
    [2, searchApple],
    [8, title=>'https://www.netflix.com/search?q='+encodeURIComponent(title)],
    [9, searchPrime],
    [10, searchPrime],
    [119, searchPrime],
    [283, title=>'https://www.crunchyroll.com/es-es/search?q='+encodeURIComponent(title)],
    [350, searchApple],
    [1825, searchPrime],
    [2100, searchPrime]
  ]);
  const CACHE_KEY = 'onebase_watch_es_v1';
  const MAX_AGE = 6 * 60 * 60 * 1000;
  let modal, content, status, tabs, active, controller, returnFocus;
  let currentTab = 'platforms';
  const node = (tag,text,cls) => {
    const element = document.createElement(tag);
    if (text) element.textContent=text;
    if (cls) element.className=cls;
    return element;
  };
  function button(label,action,cls='ob-watch-button') {
    const b=node('button',label,cls);
    b.type='button';
    b.onclick=action;
    return b;
  }
  function external(url,label) {
    try {
      const target=new URL(url);
      if (!['https:','http:'].includes(target.protocol)||target.username||target.password) return null;
      const link=node('a',label);
      link.href=target.href;
      link.target='_blank';
      link.rel='noopener noreferrer';
      return link;
    } catch { return null; }
  }
  function cache() {
    try {return JSON.parse(localStorage.getItem(CACHE_KEY)||'[]').filter(x=>x.checkedAt>Date.now()-MAX_AGE);}
    catch {return [];}
  }
  async function getAvailability({id,type,season=0},signal) {
    if (!id) return null;
    const targetSeason=type==='tv' ? season||0 : 0;
    const entries=cache();
    const saved=entries.find(x=>x.type===type&&x.id===id&&x.season===targetSeason);
    if (saved) return saved;
    const params=new URLSearchParams({service:'tmdb',action:'watch',type,id,season:targetSeason});
    const response=await fetch('/api/onebase-health?'+params,{signal:signal||AbortSignal.timeout(9000)});
    const payload=await response.json();
    if (!response.ok||!payload.ok||!Array.isArray(payload.result?.providers)) throw new Error('No se pudo consultar la disponibilidad.');
    try {
      const latest=cache().filter(x=>x.type!==type||x.id!==id||x.season!==targetSeason);
      localStorage.setItem(CACHE_KEY,JSON.stringify([payload.result,...latest].slice(0,80)));
    } catch {}
    return payload.result;
  }
  function updateStatus(text) { status.textContent=text; }
  function setView(view) {
    controller?.abort();
    controller=new AbortController();
    currentTab=view;
    tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    content.replaceChildren();
    updateStatus('');
    if (view==='platforms') void showPlatforms(active,controller.signal);
    else showSources();
  }
  async function showPlatforms(context,signal) {
    if (!context.id) {
      updateStatus('Vincula la ficha con TMDB para consultar en qué plataformas está disponible.');
      if (context.item) content.append(button('Vincular ficha TMDB',()=>{
        close();
        window.OneBaseTMDBSearch?.open({target:context.item});
      }));
      return;
    }
    updateStatus('Comprobando disponibilidad en España…');
    try {
      const data=await getAvailability(context,AbortSignal.any([signal,AbortSignal.timeout(9000)]));
      if (signal.aborted) return;
      const scope=context.type==='tv'&&context.season?' para la temporada '+context.season:'';
      updateStatus(data.providers.length?'Plataformas registradas en España'+scope+'.':'No hay plataformas registradas en España'+scope+'.');
      const list=node('ul','','ob-watch-list');
      for (const p of data.providers) {
        const locate=PLATFORM_SEARCH.get(p.id);
        const link=external(locate?locate(context.title):data.link,'');
        if (!link) continue;
        link.className='ob-watch-provider';
        const row=node('li');
        if (/^\/[\w.-]+$/.test(p.logo)) {
          const image=node('img');
          image.alt='';image.loading='lazy';image.decoding='async';
          image.src='https://image.tmdb.org/t/p/w92'+p.logo;
          link.append(image);
        }
        const label=node('div');
        label.append(node('strong',p.name),node('small',p.modes.map(x=>ACCESS[x]).filter(Boolean).join(' · ')));
        link.append(label,node('span','↗','ob-watch-arrow'));
        link.lastElementChild.setAttribute('aria-hidden','true');
        if(!locate)link.setAttribute('aria-label',p.name+' · disponibilidad en TMDB');
        row.append(link);
        list.append(row);
      }
      if (list.childElementCount) content.append(list);
      const links=node('div','','ob-watch-links');
      const official=external(data.link,'Consultar enlaces en TMDB ↗');
      if (official) links.append(official);
      if(context.type==='tv'&&context.season&&context.episode){
        const episodeLink=external('https://www.themoviedb.org/tv/'+context.id+'/season/'+context.season+'/episode/'+context.episode,'Ficha del episodio '+context.episode+' ↗');
        if(episodeLink)links.append(episodeLink);
      }
      if (scope) links.append(button('Consultar serie completa',()=>{
        getSeriesAvailability(context);
      }));
      content.append(links,node('p',context.episode?'TMDB informa por serie o temporada; confirma este episodio, audio y subtítulos en la plataforma.':'Disponibilidad de JustWatch vía TMDB. Comprueba el audio y los subtítulos en la plataforma.','ob-watch-note'));
    } catch {
      if (signal.aborted) return;
      updateStatus('No se pudo comprobar la disponibilidad en este momento.');
      content.append(button('Reintentar',()=>setView('platforms')));
    }
  }
  function getSeriesAvailability(context) {
    controller?.abort();
    controller=new AbortController();
    content.replaceChildren();
    void showPlatforms({...context,season:0},controller.signal);
  }
  function showSources() {
    const saved=window.OneBaseCustomWebs?.get()||[];
    const favorites=favoriteWebs(saved);
    updateStatus(favorites.length?'Tus webs guardadas. Consulta la disponibilidad en Plataformas oficiales.':'Todavía no tienes webs guardadas.');
    const list=node('div','','ob-watch-webs ob-watch-favorites');
    for(const site of favorites){
      const locate=PLATFORM_SEARCH.get(site.id);
      const link=external(locate?locate(active.title):site.homepage,'');
      if(!link)continue;
      link.className='ob-watch-button ob-watch-favorite';
      link.append(node('strong',site.name),node('small',locate?'Buscar título':'Abrir web'),node('span','↗','ob-watch-arrow'));
      link.lastElementChild.setAttribute('aria-hidden','true');
      list.append(link);
    }
    const add=button('+ Añadir web',()=>{
      const available=WEB_CATALOG.filter(site=>!favorites.includes(site));
      if(!available.length){updateStatus('Ya tienes todas las webs disponibles añadidas.');return;}
      add.disabled=true;
      const picker=node('div','','ob-watch-favorite-picker');
      const filter=node('input');filter.type='search';filter.placeholder='Buscar por nombre o dominio';filter.setAttribute('aria-label','Buscar web');
      const select=node('select');select.setAttribute('aria-label','Seleccionar web');
      const renderMatches=()=>{
        const term=filter.value.trim().toLowerCase();
        select.replaceChildren();
        const matches=available.filter(site=>!term||site.name.toLowerCase().includes(term)||webHost(site.homepage).includes(term)||webHost(term)===webHost(site.homepage));
        for(const site of matches){const option=node('option',site.name);option.value=site.homepage;select.append(option)}
        submit.disabled=!matches.length;
        message.textContent=matches.length?'':'No hay coincidencias entre las webs compatibles.';
      };
      const message=node('p','','ob-watch-note');message.setAttribute('role','status');
      const submit=button('Guardar',()=>{
        const site=available.find(x=>x.homepage===select.value);
        if(!site)return;
        if(!window.OneBaseCustomWebs?.addCanonical(site)){message.textContent='No se pudo guardar la web. Revisa el límite de favoritos.';return;}
      });
      const cancel=button('Cancelar',()=>{picker.remove();add.disabled=false;add.focus()});
      picker.append(filter,select,submit,cancel,message);content.append(picker);filter.addEventListener('input',renderMatches);renderMatches();filter.focus();
    });
    content.append(list,add);
  }
  function animeOptions(item,episode=Number(item.watched||0)+1) {
    const type=item.mediaType==='movie'||item.format==='MOVIE'?'movie':'tv';
    const result={kind:'anime',type,id:Number(item.tmdbId)||0,year:Number(item.year)||0,item,
      alias:item.searchAliases?.find(t=>/[A-Za-z]/.test(t)&&String(t).toLowerCase()!==String(item.anime).toLowerCase())||item.apiTitle||''};
    if (type==='movie') return result;
    const knownTotal=Number(item.total)||0;
    if(knownTotal&&item.state==='terminado')episode=Math.min(episode,knownTotal);
    result.absoluteEpisode=episode;
    result.episode=episode;
    let remaining=episode;
    for (const season of item.tmdbSeasons||[]) {
      if (remaining<=season.count) {result.season=season.number;result.episode=remaining;break;}
      remaining-=season.count;
    }
    return result;
  }
  function openFor(title,options={}) {
    if (!modal||!String(title||'').trim()) return;
    if (modal.classList.contains('hidden')) returnFocus=document.activeElement;
    active={...options,title:String(title).trim(),kind:options.kind||options.type||'anime',
      type:options.type==='movie'?'movie':'tv',id:Number(options.id)||0,episode:Number(options.episode)||0,season:Number(options.season)||0};
    modal.querySelector('#sourceAnime').textContent=active.title;
    // Authorized bookmarks are safe to display in every media context.
    const parts=[{anime:'Anime',tv:'Serie',movie:'Película'}[active.kind]];
    if (active.season) parts.push('Temporada '+active.season);
    if (active.episode) parts.push('Episodio '+active.episode);
    if (active.absoluteEpisode&&active.absoluteEpisode!==active.episode) parts.push('Capítulo '+active.absoluteEpisode+' en total');
    modal.querySelector('#sourceHint').textContent=parts.filter(Boolean).join(' · ');
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden','false');
    window.OneBaseModalScrollLock?.lock('watch-options');
    setView('platforms');
    tabs.querySelector('button').focus();
  }
  function close() {
    if (!modal||modal.classList.contains('hidden')) return;
    controller?.abort();
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden','true');
    window.OneBaseModalScrollLock?.unlock('watch-options');
    returnFocus?.focus();
    active=null;
  }
  function boot() {
    modal=document.getElementById('sourceModal');
    content=modal.querySelector('.sourceChoices');
    status=node('div','','ob-watch-note');
    status.setAttribute('role','status');
    tabs=node('div','','ob-watch-tabs');
    for (const [view,label] of [['platforms','Plataformas oficiales'],['webs','Webs personalizadas']]) {
      const b=button(label,()=>setView(view));
      b.dataset.view=view;
      tabs.append(b);
    }
    content.before(tabs,status);
    modal.querySelector('#sourceClose').onclick=close;
    modal.addEventListener('click',e=>{if(e.target===modal) close();});
    modal.addEventListener('keydown',e=>{
      if (e.key==='Escape') { e.preventDefault();e.stopPropagation();close(); }
      if (e.key!=='Tab') return;
      const controls=[...modal.querySelectorAll('button:not(:disabled):not([hidden]),a[href]')];
      const first=controls[0],last=controls.at(-1);
      if (e.shiftKey&&document.activeElement===first) {e.preventDefault();last?.focus();}
      else if (!e.shiftKey&&document.activeElement===last) {e.preventDefault();first?.focus();}
    });
    window.addEventListener('onebase:custom-webs-changed',()=>{if(active&&currentTab==='webs')setView('webs');});
    window.addEventListener('onebase:account-scope-changed',close);
  }
  window.OneBaseSourceSearchV2={openFor,animeOptions,search:()=>{if(active)setView('webs')},
    prefetch:options=>getAvailability(options).catch(()=>null)};
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
}());
