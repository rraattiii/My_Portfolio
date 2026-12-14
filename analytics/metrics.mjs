export const sources = ['Direct / unknown','Reddit','Google','TaleWorlds','GitHub','Steam','YouTube','Discord','Patreon','Bing','DuckDuckGo','Facebook','X','Bluesky','Other'];
export const retention = 180;
const dayMs = 86400000;
const calendar = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Tbilisi', year:'numeric',month:'2-digit',day:'2-digit'});
export const dayAt = (date, delta = 0) => calendar.format(new Date(+date + delta * dayMs));
export const insert = 'INSERT INTO events(day,visitor,kind,project,version,source,country) VALUES(?,?,?,?,?,?,?)';

export function normalize(body, catalog, country, now = new Date()) {
  if (!body || typeof body !== 'object' || typeof body.id !== 'string' ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(body.id) ||
      !['view','download','patreon'].includes(body.kind) || !sources.includes(body.source)) return null;
  const project = catalog.find(p => p.id === body.project);
  if (!project && body.project !== '') return null;
  if (body.kind === 'download' && (!project?.url || !project.version || project.version !== body.version)) return null;
  const region = typeof country === 'string' && /^[A-Z]{2}$/.test(country) ? country : 'XX';
  return [dayAt(now),body.id,body.kind,body.project,body.kind === 'download' ? project.version : '',body.source,region];
}

export async function collect(request, env, catalog, origin) {
  const cors = { 'Access-Control-Allow-Origin': origin, 'Cache-Control':'no-store', Vary:'Origin' };
  const done = status => new Response(null,{status,headers:cors});
  if (request.method !== 'POST') return done(405);
  const h = request.headers;
  if (h.get('Origin') !== origin) return done(403);
  if (h.get('Sec-GPC') === '1' || h.get('DNT') === '1' || request.cf?.botManagement?.verifiedBot) return done(204);
  if (h.get('content-type')?.split(';')[0] !== 'text/plain' || !request.body) return done(400);
  if (Number(h.get('content-length')) > 512) return done(413);
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = '', bytes = 0;
  for (;;) {
    const {done: finished,value} = await reader.read();
    if (finished) break;
    bytes += value.length;
    if (bytes > 512) { await reader.cancel(); return done(413); }
    text += decoder.decode(value,{stream:true});
  }
  let data;
  try { data = JSON.parse(text + decoder.decode()); } catch { return done(400); }
  const event = normalize(data,catalog,request.cf?.country);
  if (!event) return done(400);
  await env.DB.prepare(insert).bind(...event).run();
  return done(204);
}

export async function cleanup(db, now = new Date()) {
  return db.prepare('DELETE FROM events WHERE day < ?').bind(dayAt(now, 1-retention)).run();
}

// Each group counts its own distinct visitors. Summing daily uniques would double-count returning browsers.
const metrics = `COUNT(DISTINCT visitor) AS visitors,
  SUM(CASE WHEN kind='view' THEN 1 ELSE 0 END) AS views,
  SUM(CASE WHEN kind='download' THEN 1 ELSE 0 END) AS requests,
  COUNT(DISTINCT CASE WHEN kind='download' THEN visitor END) AS converters,
  SUM(CASE WHEN kind='patreon' THEN 1 ELSE 0 END) AS patreon`;
const buckets = {
  day: 'day',
  week: "date(day,'-6 days','weekday 1')",
  month: "substr(day,1,7) || '-01'"
};
export async function report(db, catalog, params, now = new Date()) {
  const today = dayAt(now);
  const period = params.get('period') || '30';
  const interval = params.get('interval') || 'day';
  const project = params.get('project') || '';
  const source = params.get('source') || '';
  const country = params.get('country') || '';
  if (!['1','7','30','90','180','month'].includes(period) || !Object.hasOwn(buckets,interval) ||
      (source && !sources.includes(source)) || (country && !/^[A-Z]{2}$/.test(country)) ||
      (project && !catalog.some(p=>p.id===project))) return null;
  const start = period === 'month' ? today.slice(0,8)+'01' : dayAt(now, 1-Number(period));
  const end = today;
  const filters = ['day BETWEEN ? AND ?'];
  const values = [start,end];
  for (const [name,value] of Object.entries({project,source,country})) {
    if (value) { filters.push(name+' = ?'); values.push(value); }
  }
  const statement = (fields='', condition='', group='') =>
    db.prepare('SELECT '+fields+metrics+' FROM events WHERE '+filters.join(' AND ')+condition+group).bind(...values);
  const group = (name, condition='') => statement(name+', ',condition,' GROUP BY 1 ORDER BY visitors DESC, requests DESC, 1');
  const queries = [
    statement(), statement(buckets[interval]+' AS date, ','',' GROUP BY 1 ORDER BY 1'), group('project'," AND project <> ''"),
    group('source'), group('country'),
    statement('project, version, '," AND kind='download'",' GROUP BY project, version ORDER BY requests DESC, project, version')
  ];
  const [total,trend,projects,sourcesByCount,countries,versions] = (await db.batch(queries)).map(r=>r.results);
  const summary = total[0];
  for (const key of Object.keys(summary)) summary[key] ??= 0;
  return {start,end,period,interval,project,source,country,summary,trend,projects,sources:sourcesByCount,countries,versions,
    catalog:catalog.map(({id,name,cover,version})=>({id,name,featured:!!cover,available:!!version}))};
}
