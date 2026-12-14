import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openDatabase,sampleData} from '../local-db.mjs';
import {collect,cleanup,dayAt,insert,normalize,report} from '../metrics.mjs';
import {serveDashboard} from '../private/routes.mjs';

const catalog=[{id:'a',name:'A',cover:'a.jpg',version:'1',url:'/a.zip'},{id:'b',name:'B',cover:'b.jpg',version:null,url:null}];
const origin='https://kotchuashvili.com';
const now=new Date('2026-12-14T21:30:00Z');
const stats=(db,q='')=>report(db,catalog,new URLSearchParams(q),now);
const body={id:crypto.randomUUID(),kind:'download',source:'Reddit',project:'a',version:'1'};
test('only known releases and bounded, classified sources are counted',async()=>{
  assert.equal(normalize({...body,project:'b'},catalog,'GE'),null);
  for(const bad of [{project:'x'},{kind:'install'},{version:'2'},{id:'user@example.org'},{source:'https://example.com/personal'}]){
    assert.equal(normalize({...body,...bad},catalog,'US'),null);
  }
  const event=normalize({...body,referrer:'private',ip:'not saved'},catalog,'GE',now);
  assert.deepEqual(event,['2026-12-15',body.id,'download','a','1','Reddit','GE']);
});
test('POST only, origin checks, privacy signals, payload limit and server-assigned country',async()=>{
  const DB=openDatabase();
  const send=(data=body,overrides={},method='POST')=>{
    const req=new Request('https://metrics.example/event',{method,headers:{origin,'content-type':'text/plain',...overrides},body:method==='POST'?JSON.stringify(data):undefined});
    return collect(req,{DB},catalog,origin).then(r=>r.status);
  };
  assert.equal(await send(body,{origin:'https://other.example'}),403);
  assert.equal(await send(body,{},'GET'),405);
  assert.equal(await send('x'.repeat(520)),413);
  assert.equal(await send(body,{'Sec-GPC':'1'}),204);
  assert.equal(await send(body,{DNT:'1'}),204);
  assert.equal(await send({...body,country:'GE'}),204);
  assert.equal(DB.sql.prepare("SELECT count(*) AS n FROM events WHERE country='XX'").get().n,1);
});
test('unique visitors, repeats, versions, project and source attribution, Tbilisi weeks and retention',async()=>{
  const db=openDatabase(), add=db.sql.prepare(insert);
  const visit=(day,id,k,p='',v='',s='Reddit')=>add.run(day,id,k,p,v,s,'GE');
  visit('2026-12-13','one','view','a');
  visit('2026-12-14','one','download','a','0');
  visit('2026-12-15','one','download','a','1');
  visit('2026-12-15','one','download','a','1');
  visit('2026-12-15','two','view','b','','Google');
  visit('2026-12-15','two','patreon','b','','Google');
  visit('2026-11-30','three','view');
  visit(dayAt(now,-180),'expired','view');
  await cleanup(db,now);
  assert.equal(db.sql.prepare('SELECT COUNT(*) AS n FROM events').get().n,7);
  const data=await stats(db,'interval=week');
  assert.equal(data.end,'2026-12-15');
  assert.deepEqual({...data.summary},{visitors:3,views:3,requests:3,converters:1,patreon:1});
  assert.equal(data.versions.length,2);
  assert.deepEqual(data.trend.map(t=>t.date),['2026-11-30','2026-12-07','2026-12-14']);
  assert.equal((await stats(db,'period=1')).summary.requests,2);
  assert.equal((await stats(db,'interval=month')).trend.length,2);
  assert.equal((await stats(db,'period=month')).summary.visitors,2);
  assert.equal((await stats(db,'source=Reddit&country=GE&project=a')).summary.visitors,1);
  assert.equal((await stats(db,'project=b')).summary.requests,0);
  assert.equal((await stats(db,'country=US')).summary.visitors,0);
  assert.equal(await stats(db,'interval=hour'),null);
  assert(!JSON.stringify(data).includes('one"'));
});
test('production never serves demo reports',async()=>{
  const response=await serveDashboard(new Request(origin+'/analytics/report?data=sample'),openDatabase(),{catalog,pages:{}});
  assert.equal(response.status,403);
});
test('the real dashboard entry fails closed without authenticated owner identity',async()=>{
  const {default:worker}=await import('../worker.mjs');
  const OWNER_EMAIL='owner@example.org', env={DB:openDatabase(),OWNER_EMAIL};
  const req=new Request(origin+'/analytics/report');
  for(const context of [{},{access:{getIdentity:async()=>({email:'someone@example.org'})}}]){
    assert.equal((await worker.fetch(req,env,context)).status,403);
  }
  const response=await worker.fetch(req,env,{access:{getIdentity:async()=>({email:OWNER_EMAIL})}});
  assert.equal(response.status,200);
  assert.equal(response.headers.get('Cache-Control'),'private, no-store');
  assert.equal((await response.json()).summary.visitors,0);
});
test('sample figures never include unreleased downloads or contaminate local activity',async()=>{
  const projects=JSON.parse(readFileSync(new URL('../../artifacts/site-metrics/analytics-projects.json',import.meta.url)));
  const preview=openDatabase(),sample=sampleData(projects);
  assert.equal(preview.sql.prepare('SELECT COUNT(*) AS n FROM events').get().n,0);
  assert.equal(sample.sql.prepare("SELECT COUNT(*) AS n FROM events WHERE project='spore-legacy' AND kind='download'").get().n,0);
  assert.ok(projects.some(p=>p.id==='spore-legacy' && !p.url));
});
