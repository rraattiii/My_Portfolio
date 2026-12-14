// Included only in the instrumented website export. Links always navigate normally.
(() => {
  const {endpoint, releases, projects, sources} = SITE_OPTIONS;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const project = projects.find(slug => location.pathname === '/projects/'+slug+'/') || '';
  const choiceKey = 'strelok.stats', visitKey = 'strelok.source';
  const now = () => Date.now();
  const age = 30 * 86400000;
  const sourceFor = value => {
    const key = value.toLowerCase().replace(/^www\./,'');
    const found = sources.find(s => s.toLowerCase() === key);
    if (found) return found;
    const domains = { 'reddit.com':'Reddit', 'redd.it':'Reddit', 'taleworlds.com':'TaleWorlds',
      'github.com':'GitHub','steamcommunity.com':'Steam','steampowered.com':'Steam','youtube.com':'YouTube',
      'youtu.be':'YouTube','discord.com':'Discord','discord.gg':'Discord','patreon.com':'Patreon',
      'bing.com':'Bing','duckduckgo.com':'DuckDuckGo','facebook.com':'Facebook','x.com':'X',
      'twitter.com':'X','t.co':'X','bsky.app':'Bluesky' };
    if (/^(?:[^.]+\.)*google\.(?:[a-z]{2,3}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(key)) return 'Google';
    const host = Object.keys(domains).find(d=>key===d || key.endsWith('.'+d));
    return host ? domains[host] : 'Other';
  };
  function attribution() {
    const tag = new URLSearchParams(location.search).get('utm_source');
    const ref = document.referrer && new URL(document.referrer);
    const last = JSON.parse(sessionStorage.getItem(visitKey) || 'null');
    const source = tag ? sourceFor(tag) : ref && ref.origin !== location.origin ? sourceFor(ref.hostname) :
      last && last.until > now() && sources.includes(last.source) ? last.source : 'Direct / unknown';
    sessionStorage.setItem(visitKey, JSON.stringify({source,until:now()+1800000}));
    return source;
  }
  function consent() {
    const stored = JSON.parse(localStorage.getItem(choiceKey) || 'null');
    if (stored && stored.until > now()) return stored;
    localStorage.removeItem(choiceKey);
    return null;
  }
  let current = '', source;
  function send(kind, release) {
    try {
      const id = consent()?.id;
      if (!id || !current || id !== current) return;
      fetch(endpoint, {method:'POST',credentials:'omit',mode:'cors',referrerPolicy:'no-referrer',
        redirect:'error',keepalive:true,headers:{'Content-Type':'text/plain;charset=UTF-8'},
        body:JSON.stringify({id,kind,source,project:release?.id ?? project,version:release?.version})}).catch(()=>{});
    } catch { /* A storage restriction must never affect the page. */ }
  }
  function start() {
    const id = consent()?.id;
    if (!id || id === current || document.visibilityState !== 'visible') return;
    source = attribution();
    current = id;
    send('view');
  }
  function action(event) {
    if (!event.isTrusted || event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    if (link.hostname === 'www.patreon.com' && link.pathname === '/cw/Strelok933') send('patreon');
    else {
      const release = releases.find(r=>new URL(r.url,location.origin).href===link.href);
      if (release) send('download',release);
    }
  }
  try {
    const options = document.createElement('div');
    options.className = 'stats-choice';
    const note = document.createElement('span');
    const yes = document.createElement('button'), no = document.createElement('button');
    yes.type = no.type = 'button';
    yes.textContent = 'Allow'; no.textContent = 'No thanks';
    options.append(note,yes,no);
    function render() {
      const choice = consent();
      note.textContent = choice ? 'Site statistics are '+(choice.id?'on.':'off.') :
        'Allow site statistics? A random browser ID lasts 30 days. I count page views, download and Patreon clicks, country and traffic source. Records expire after 180 days.';
      yes.hidden = !!choice;
      no.textContent = choice?.id ? 'Turn off' : choice ? 'Change preference' : 'No thanks';
    }
    yes.onclick = () => {
      localStorage.setItem(choiceKey,JSON.stringify({id:crypto.randomUUID(),until:now()+age}));
      render(); start();
    };
    no.onclick = () => {
      current = '';
      sessionStorage.removeItem(visitKey);
      const choice = consent();
      if (choice && !choice.id) localStorage.removeItem(choiceKey);
      else localStorage.setItem(choiceKey,JSON.stringify({until:now()+age}));
      render();
    };
    render();
    document.querySelector('footer.shell')?.append(options);
    document.addEventListener('visibilitychange',start);
    window.addEventListener('storage',e=>{ if(e.key===choiceKey){render();start();} });
    document.addEventListener('click',action);
    document.addEventListener('auxclick',action);
    start();
  } catch { /* No storage means no statistics. */ }
})();
