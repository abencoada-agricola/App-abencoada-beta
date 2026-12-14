import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {apiV1Config} from '../scripts/api-v1-config.mjs';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const capacitor=JSON.parse(await read('capacitor.config.json'));
assert.equal(capacitor.appId,'br.com.abencoada.diesel.beta');
assert.match(await read('android/app/build.gradle'),/applicationId "br\.com\.abencoada\.diesel\.beta"/);
assert.throws(()=>apiV1Config({API_V1_URL:'https://gmaiserp-api.gmais-sistemas.com.br'}),/principal está bloqueada/);
assert.throws(()=>apiV1Config({}),/Configure/);
assert.equal(apiV1Config({API_V1_URL:'http://127.0.0.1:4788'}).url,'http://127.0.0.1:4788');
for(const [path,variable] of [['.github/workflows/android.yml','BETA_API_V1_URL'],['.github/workflows/pages.yml','BETA_PANEL_API_V1_URL']]){
 const workflow=await read(path);assert.ok(workflow.includes('if: vars.'+variable+" != ''"));assert.doesNotMatch(workflow,/gmaiserp-api\.gmais-sistemas/);
}
assert.match(await read('web/app.js'),/indexedDB\.open\("abencoada-diesel-beta-web"/);
assert.doesNotMatch(await read('web/app.js'),/indexedDB\.open\("abencoada-diesel"/);
assert.match(await read('web/theme.js'),/abencoada-beta-web-theme/);
console.log('Beta: instalação independente, API principal bloqueada e publicação depende da API de testes.');
