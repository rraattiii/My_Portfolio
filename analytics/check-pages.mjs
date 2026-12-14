import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {cloudRoot} from './prepare.mjs';
const read = name => fs.readFileSync(path.join(cloudRoot,name),'utf8');
const files=fs.readdirSync(cloudRoot,{recursive:true,withFileTypes:true}).filter(entry=>entry.isFile());
const endpoint = process.env.STATS_ENDPOINT;
assert.ok(endpoint && read('stats.js').includes(endpoint));
assert.ok(!read('stats.js').includes('127.0.0.1'));
assert.ok(read('analytics/index.html').includes(new URL('/analytics/',endpoint).href));
assert.equal(read('CNAME').trim(),'kotchuashvili.com');
assert.ok(fs.existsSync(path.join(cloudRoot,'.nojekyll')) || !process.env.GITHUB_ACTIONS);
for (const file of files) {
  const rel=path.relative(cloudRoot,path.join(file.parentPath,file.name)).replaceAll('\\','/');
  assert.doesNotMatch(rel,/\.sqlite|\.mjs$|dashboard\.|wrangler|analytics-projects|(^|\/)private\//);
  if(file.name.endsWith('.html') && rel!=='404.html' && rel!=='analytics/index.html'){
    assert.match(read(rel),/<script src="\/stats\.js\?v=[a-f0-9]+" defer><\/script>/);
    assert.ok(!read(rel).includes('127.0.0.1'));
  }
}
console.log('Pages artifact checks passed.');
