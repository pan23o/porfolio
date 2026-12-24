(function (root) {
  'use strict';
  function validUrl(value) {
    try {
      const url = new URL(value);
      return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password&&!url.port ? url : null;
    } catch { return null; }
  }

  function host(url) {
    return url.hostname.toLowerCase().replace(/^www\./,'');
  }

  function queryFor(context, site) {
    const { kind, title, year, season, episode, absoluteEpisode } = context;
    let parts;
    if (kind === 'anime') {
      const number = Number(absoluteEpisode || episode) || 0;
      const chapter = number ? String(number).padStart(2,'0') : '';
      const language = site === 'ext' ? 'sub' : site === 'nyaa' ? '' : 'sub español';
      parts = [title, chapter, language];
    } else if (kind === 'tv') {
      const chapter = episode ? 'S'+String(season||1).padStart(2,'0')+'E'+String(episode).padStart(2,'0') : '';
      parts = [title, chapter, 'castellano'];
    } else {
      parts = [title, Number(year)||'', 'castellano'];
    }
    return parts.filter(Boolean).join(' ');
  }

  function sourceLink(site, context) {
    const home = validUrl(site.homepage);
    if (!home) return null;
    const name = host(home);
    if (name === 'ext.to') {
      const url = new URL('https://ext.to/browse/');
      url.searchParams.set('q',queryFor(context,'ext'));
      url.searchParams.set('cat',String({anime:7,tv:2,movie:1}[context.kind]||7));
      return {url:url.href};
    }
    if (name === 'nyaa.si') {
      const url = new URL('https://nyaa.si/');
      url.searchParams.set('q',queryFor(context,'nyaa'));
      url.searchParams.set('c','1_3');
      return {url:url.href};
    }
    if (name === 'subsplease.org'||name === 'subplease.org') {
      return {url:'https://subsplease.org/shows/', discover:true};
    }
    if (site.template?.includes('{query}')) {
      const url = validUrl(site.template.replaceAll('{query}',encodeURIComponent(queryFor(context,'custom'))));
      if (url?.origin===home.origin) return {url:url.href};
    }
    const url = new URL('/search',home);
    url.searchParams.set('q',queryFor(context,'custom'));
    return {url:url.href, discover:true};
  }

  const links={sourceLink,queryFor,validUrl,host};
  if(typeof module!=='undefined')module.exports=links;
  else root.OneBaseSourceLinks=links;
})(typeof window==='undefined'?globalThis:window);
