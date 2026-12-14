import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { sources } from './metrics.mjs';
const folder = import.meta.dirname;
export const build = path.join(folder,'.build');
export const publicRoot = path.join(build,'site');
export const cloudRoot = path.join(build,'pages');
const read = file=>fs.readFileSync(path.join(folder,file),'utf8');
export const website = 'http://127.0.0.1:6012';
export const dashboard = 'http://127.0.0.1:6013';
export function prepare(local = true) {
  const source = path.resolve(folder, process.env.GITHUB_ACTIONS === 'true' ? '../release' : '../artifacts/site-metrics');
  const output = local ? publicRoot : cloudRoot;
  const catalog = JSON.parse(fs.readFileSync(path.join(source,'analytics-projects.json'),'utf8'));
  if (!catalog.length || catalog.some(p=>!/^[-a-z0-9]+$/.test(p.id))) throw Error('Invalid project catalog');
  const endpoint = local ? website+'/event' : process.env.STATS_ENDPOINT;
  if (!local && !/^https:\/\/strelok-analytics\.[a-z0-9-]+\.workers\.dev\/event$/.test(endpoint||'')) throw Error('Set STATS_ENDPOINT to the deployed Worker event URL');
  fs.mkdirSync(build,{recursive:true});
  // This directory is generated, separate from both wwwroot and the private database.
  if (fs.existsSync(output)) {
    if (fs.realpathSync(output)!==path.resolve(folder,'.build',local?'site':'pages')) throw Error('Unexpected output directory');
    fs.rmSync(output,{recursive:true});
  }
  fs.cpSync(path.join(source,'wwwroot'),output,{recursive:true});
  const files = fs.readdirSync(output,{recursive:true}).filter(x=>x.endsWith('.html') && x!=='404.html');
  const config = { endpoint,projects:catalog.map(p=>p.id),releases:catalog.filter(p=>p.url).map(({id,version,url})=>({id,version,url})),sources };
  const script = read('client.js').replace('SITE_OPTIONS',()=>JSON.stringify(config));
  const digest = createHash('sha256').update(script).update(read('choices.css')).digest('hex').slice(0,16);
  fs.writeFileSync(path.join(output,'stats.js'),script);
  fs.writeFileSync(path.join(output,'choices.css'),read('choices.css'));
  for(const file of files){
    const p=path.join(output,file);
    const page=fs.readFileSync(p,'utf8').replace('</head>','<link rel="stylesheet" href="/choices.css?v='+digest+'"><script src="/stats.js?v='+digest+'" defer></script></head>');
    fs.writeFileSync(p,page);
  }
  if (!local) {
    const target = new URL('/analytics/',endpoint).href;
    fs.mkdirSync(path.join(output,'analytics'),{recursive:true});
    fs.writeFileSync(path.join(output,'analytics','index.html'),
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta http-equiv="refresh" content="0;url='+target+'"><title>Strelok · Private analytics</title></head><body><a href="'+target+'">Open private dashboard</a></body></html>');
  }
  const pages = { 'index.html':read('private/index.html'),'dashboard.css':read('private/dashboard.css'),
    'dashboard.js':read('private/dashboard.js'),'strelok.svg':read('../wwwroot/strelok.svg') };
  fs.writeFileSync(path.join(build,'bundle.mjs'),'export const catalog='+JSON.stringify(catalog)+';\nexport const pages='+JSON.stringify(pages)+';\n');
  return {catalog,pages};
}
if (process.argv[1]===import.meta.filename) prepare(!process.argv.includes('--cloud'));
