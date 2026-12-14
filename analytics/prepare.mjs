import fs from 'node:fs';
import path from 'node:path';
import { sources } from './metrics.mjs';
const folder = import.meta.dirname;
export const build = path.join(folder,'.build');
export const publicRoot = path.join(build,'site');
const source = path.resolve(folder,'../artifacts/site-metrics');
const read = file=>fs.readFileSync(path.join(folder,file),'utf8');
export const website = 'http://127.0.0.1:6012';
export const dashboard = 'http://127.0.0.1:6013';
export function prepare(local = true) {
  const catalog = JSON.parse(fs.readFileSync(path.join(source,'analytics-projects.json'),'utf8'));
  if (!catalog.length || catalog.some(p=>!/^[-a-z0-9]+$/.test(p.id))) throw Error('Invalid project catalog');
  const endpoint = local ? website+'/event' : process.env.STATS_ENDPOINT;
  if (!local && !/^https:\/\/[a-z0-9.-]+\/event$/.test(endpoint||'')) throw Error('Set STATS_ENDPOINT to an HTTPS event URL');
  fs.mkdirSync(build,{recursive:true});
  // This directory is generated, separate from both wwwroot and the private database.
  if (fs.existsSync(publicRoot)) {
    if (fs.realpathSync(publicRoot)!==path.resolve(folder,'.build/site')) throw Error('Unexpected output directory');
    fs.rmSync(publicRoot,{recursive:true});
  }
  fs.cpSync(path.join(source,'wwwroot'),publicRoot,{recursive:true});
  const files = fs.readdirSync(publicRoot,{recursive:true}).filter(x=>x.endsWith('.html') && x!=='404.html');
  const config = { endpoint,projects:catalog.map(p=>p.id),releases:catalog.filter(p=>p.url).map(({id,version,url})=>({id,version,url})),sources };
  fs.writeFileSync(path.join(publicRoot,'stats.js'),read('client.js').replace('SITE_OPTIONS',()=>JSON.stringify(config)));
  fs.writeFileSync(path.join(publicRoot,'choices.css'),read('choices.css'));
  for(const file of files){
    const p=path.join(publicRoot,file);
    const page=fs.readFileSync(p,'utf8').replace('</head>','<link rel="stylesheet" href="/choices.css"><script src="/stats.js" defer></script></head>');
    fs.writeFileSync(p,page);
  }
  const pages = { 'index.html':read('private/index.html'),'dashboard.css':read('private/dashboard.css'),
    'dashboard.js':read('private/dashboard.js'),'strelok.svg':read('../wwwroot/strelok.svg') };
  fs.writeFileSync(path.join(build,'bundle.mjs'),'export const catalog='+JSON.stringify(catalog)+';\nexport const pages='+JSON.stringify(pages)+';\n');
  return {catalog,pages};
}
if (process.argv[1]===import.meta.filename) prepare(!process.argv.includes('--cloud'));
