import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import {dayAt,insert} from './metrics.mjs';
export function openDatabase(filename = ':memory:') {
  const sql = new DatabaseSync(filename);
  sql.exec(fs.readFileSync(new URL('migrations/0001_events.sql',import.meta.url),'utf8'));
  return { sql, prepare(text) {
    const statement = sql.prepare(text);
    return {bind(...values){return {run:()=>statement.run(...values),all:()=>({results:statement.all(...values)})}}};
  }, batch:statements => statements.map(s=>s.all()) };
}

// Separate in-memory fixtures for the preview, never copied into local activity or the Worker.
export function sampleData(catalog, now = new Date()) {
  const db=openDatabase();
  const add=db.sql.prepare(insert);
  let seed=2351;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=list=>list[Math.floor(random()*list.length)];
  const media=['Reddit','Reddit','Reddit','Google','Google','TaleWorlds','TaleWorlds','Direct / unknown','Direct / unknown','Steam','Discord','GitHub'];
  const places=['US','US','US','US','DE','DE','GB','GB','GE','GE','PL','TR','TR','BR','FR','CA','NL','AU','UA','ES','IT'];
  const game=catalog.filter(p=>p.cover);
  const archive=catalog.filter(p=>!p.cover);
  const chronicle=game.find(p=>p.id==='warband-chronicle'), logger=game.find(p=>p.id==='tfm-chat-logger');
  const spore=game.find(p=>p.id==='spore-legacy');
  let serial = 0;
  db.sql.exec('BEGIN');
  for(let n=179;n>=0;n--){
    const date=dayAt(now,-n);
    const count=Math.round((67 + 19 * Math.cos(n*.82) + (n%13===5?56:0) + random()*32)*(1-n/320));
    for(let i=0;i<count;i++){
      const visitor='example-'+serial++;
      const source=pick(media), country=pick(places), r=random();
      const p=source==='TaleWorlds' ? chronicle : r<.43 ? chronicle : r<.75 ? logger : r<.91 ? spore : pick(archive);
      const event=(kind,id='',version='',day=date)=>add.run(day,visitor,kind,id,version,source,country);
      if(random()<.68) event('view');
      if(random()<.93) {
        event('view',p.id);
        if(random()<.19) event('view',pick(game).id);
        if(p.version && random() < (source==='TaleWorlds'?.41:source==='Reddit'?.31:.2)) {
          event('download',p.id,p.version);
          if(random()<.06) event('download',p.id,p.version);
        }
        if(random()<.034) event('patreon',p.id);
        if(n>2 && random()<.09) event('view',p.id,'',dayAt(now,2-n));
      }
    }
  }
  db.sql.exec('COMMIT');
  return db;
}
