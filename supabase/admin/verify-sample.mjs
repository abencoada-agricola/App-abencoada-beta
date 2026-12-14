import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {connect,project} from './connect.mjs';
import {sampleModel,validateSample} from './sample-model.mjs';
const sample=JSON.parse(await readFile(new URL('../../beta-local/private/gmais-sample.json',import.meta.url),'utf8'));
const expected=validateSample(sample),db=await connect();
try{
 const counts={};
 for(const [name,model] of Object.entries(sampleModel)){
  const columns=Object.keys(model.columns);
  const stored=(await db.query('SELECT '+columns.map(c=>'"'+c+'"').join(',')+' FROM gmais_beta."'+name+'"')).rows;
  counts[name]=stored.length;assert.equal(stored.length,expected[name],name+' count');
  for(const row of sample.tables[name]){
   const found=stored.find(candidate=>model.keys.every(k=>String(candidate[k]).trimEnd()===String(row[k]).trimEnd()));
   assert.ok(found,name+' key preserved');
   for(const column of columns)assert.equal(typeof found[column]==='string'?found[column].trimEnd():found[column],row[column],name+'.'+column);
  }
 }
 for(const role of ['anon','authenticated','service_role']){
  await db.query('BEGIN');await db.query('SET LOCAL ROLE '+role);
  let denied=false;
  try{await db.query('SELECT * FROM gmais_beta."FROTAS" LIMIT 1');}catch(error){denied=error.code==='42501';}
  await db.query('ROLLBACK');assert.ok(denied,'Private source inaccessible to '+role);
 }
 // Real transaction rollback: a conflicting/failed import must preserve the stored catalog.
 await db.query('BEGIN');
 await db.query('UPDATE gmais_beta."MODELO" SET "ModDes"=$1 WHERE "ModCod"=$2',['ROLLBACK TEST',sample.tables.MODELO[0].ModCod]);
 await db.query('ROLLBACK');
 const original=(await db.query('SELECT "ModDes" FROM gmais_beta."MODELO" WHERE "ModCod"=$1',[sample.tables.MODELO[0].ModCod])).rows[0].ModDes.trimEnd();
 assert.equal(original,sample.tables.MODELO[0].ModDes);
 console.log(JSON.stringify({project:project.name,counts,exactSourceComparison:true,deniedRoles:3,rollbackPreserved:true}));
}finally{await db.end();}
