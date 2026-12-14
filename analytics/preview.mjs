import {createServer} from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {Readable} from 'node:stream';
import path from 'node:path';
import {prepare,build,publicRoot,website,dashboard} from './prepare.mjs';
import {openDatabase,sampleData} from './local-db.mjs';
import {collect,cleanup} from './metrics.mjs';
import {serveDashboard,deny} from './private/routes.mjs';

const bundle=prepare();
const db=openDatabase(path.join(build,'local.sqlite'));
const demo=sampleData(bundle.catalog);
await cleanup(db);
setInterval(()=>cleanup(db),86400000).unref();

const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json',
  '.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2',
  '.mp4':'video/mp4','.zip':'application/zip','.sha256':'text/plain','.xml':'application/xml','.pdf':'application/pdf'};
function siteFile(url,req,res) {
  let file=url.pathname;
  if (file.endsWith('/')) file+='index.html';
  if (!/^\/[a-zA-Z0-9_+./-]+$/.test(file) || file.includes('..') || file.includes('//')) return deny();
  const name=path.resolve(publicRoot,'.'+file);
  if(!name.startsWith(publicRoot+path.sep) || !types[path.extname(file)]) return deny();
  let stat;
  try {stat=statSync(name);} catch {return new Response('Not found',{status:404});}
  if(!stat.isFile())return deny();
  res.writeHead(200,{'Content-Type':types[path.extname(file)],'Content-Length':stat.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD') res.end();
  else createReadStream(name).pipe(res);
}
function start(base,admin){
  const host=new URL(base);
  createServer(async(req,res)=>{
    try {
      if(req.headers.host!==host.host || !req.url.startsWith('/') || req.url.startsWith('//')){res.writeHead(403);res.end();return;}
      const url=new URL(req.url,base);
      const headers=new Headers(req.headers);
      let result;
      if (url.origin!==base) result=deny();
      else if(admin) {
        // Local preview uses loopback isolation, no Cloudflare identity is simulated.
        if (headers.get('Origin') && headers.get('Origin')!==base || headers.get('Sec-Fetch-Site')==='cross-site') result=deny();
        else if (url.pathname==='/' || url.pathname==='/analytics') result=Response.redirect(base+'/analytics/');
        else result=await serveDashboard(new Request(url,{method:req.method,headers}),db,bundle,demo);
      } else if(url.pathname==='/event' && req.method==='POST'){
        result=await collect(new Request(url,{method:'POST',headers,body:Readable.toWeb(req),duplex:'half'}),{DB:db},bundle.catalog,website);
      } else if (req.method==='GET'||req.method==='HEAD') result=siteFile(url,req,res);
      else result=deny();
      if(!result) return;
      res.writeHead(result.status,Object.fromEntries(result.headers));
      res.end(Buffer.from(await result.arrayBuffer()));
    } catch {res.writeHead(500);res.end('Preview unavailable');}
  }).listen(Number(host.port),host.hostname,()=>console.log(base+(admin?'/analytics/':'/')));
}
start(website,false);
start(dashboard,true);
