import {report} from '../metrics.mjs';
const headers = {
  'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow', 'X-Content-Type-Options':'nosniff',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  'Referrer-Policy':'no-referrer'
};
export const deny = ()=> new Response('Private dashboard',{status:403,headers});
export async function serveDashboard(request,db,{catalog,pages},demo = null) {
  const url = new URL(request.url);
  if(request.method!=='GET' || !url.pathname.startsWith('/analytics/')) return deny();
  const path = url.pathname.slice('/analytics/'.length)||'index.html';
  if(path==='report') {
    const sample = url.searchParams.get('data')==='sample';
    if (sample && !demo) return deny();
    const result = await report(sample?demo:db,catalog,url.searchParams);
    return Response.json(result ? {...result,sample,local:!!demo} : {error:'Invalid filter'},{headers,status:result?200:400});
  }
  const contentTypes={'index.html':'text/html','dashboard.js':'text/javascript','dashboard.css':'text/css','strelok.svg':'image/svg+xml'};
  if(!Object.hasOwn(contentTypes,path)) return new Response('Not found',{status:404,headers});
  const body=path==='index.html' && demo ? pages[path].replace('<body>', '<body data-preview>') : pages[path];
  return new Response(body,{headers:{...headers,'Content-Type':contentTypes[path]+'; charset=utf-8'}});
}
