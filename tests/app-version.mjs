import assert from 'node:assert/strict';
import {nextVersionCode,versionForBuild} from '../scripts/app-version.mjs';
import {readFileSync} from 'node:fs';
const base=JSON.parse(readFileSync(new URL('../app-version.json',import.meta.url),'utf8'));
assert.deepEqual(versionForBuild(),{name:base.version,code:base.versionCode,buildNumber:base.buildNumber});
for(const [before,after] of [[59,60],[60,62],[62,64],[99,200],[299,400],[999,2000]])assert.equal(nextVersionCode(before),after);
let previous=base.versionCode-1;
for(let build=base.buildNumber;build<base.buildNumber+200;build++){
 const version=versionForBuild(build);
 assert.ok(version.code>previous);assert.doesNotMatch(version.name,/[13]/);assert.doesNotMatch(String(version.code),/[13]/);
 assert.equal(Number(version.name.split('.').at(-1)),version.code);previous=version.code;
}
assert.throws(()=>versionForBuild(base.buildNumber-1));assert.throws(()=>versionForBuild('invalid'));
console.log('App versions skip digits 1/3, remain strictly increasing, and match the displayed release version.');
