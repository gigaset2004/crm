import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const php=readFileSync(new URL('./public/zoho.php',import.meta.url),'utf8');
const bundle=readFileSync(new URL('./public/app-2.0.js',import.meta.url),'utf8');
const source=readFileSync(new URL('./src.js',import.meta.url),'utf8');
test('status verifies the real Zoho access token before claiming connected',()=>{
 const p=php.indexOf("if ($action === 'status') {");
 const q=php.indexOf("if ($action === 'participants')",p);
 assert.ok(p>0&&q>p);
 const body=php.slice(p,q);
 assert.match(body,/freshSession\(\$session,\$sessionPath,\$config\)/);
 assert.match(body,/requestZoho\(/);
 assert.match(body,/type'=>'CurrentUser'/);
});
test('invalid_grant triggers reconnect and expires HTTP session',()=>{
 assert.match(php,/'invalid_grant'=>'Zoho authorization expired/);
 assert.match(php,/\$expired = in_array\(\$code,\['reauthorize','INVALID_TOKEN','invalid_grant'\],true\)/);
});
test('both development and live bundle show Reconnect on 401',()=>{
 assert.match(source,/result\.status===401\)\{setConnection\(false\);\$\('connect'\)\.textContent='Reconnect Zoho';\}/);
 assert.match(bundle,/i\.status===401&&\(fe\(!1\),y\("connect"\)\.textContent="Reconnect Zoho"\)/);
});
