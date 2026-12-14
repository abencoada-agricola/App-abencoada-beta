import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {connect,project} from './connect.mjs';
import {sampleModel,validateSample} from './sample-model.mjs';
const quote=name=>'"'+name+'"'; // Names only come from the fixed model, never data/input.
const hash=value=>createHash('sha256').update(value).digest('hex');
const privateDir=new URL('../../beta-local/private/',import.meta.url);
const migrationUrl=new URL('../migrations/20261214_0001_gmais_sample.sql',import.meta.url);
const migrationId='20261214_0001_gmais_sample';
const normalize=row=>Object.fromEntries(Object.entries(row).map(([key,value])=>[key,typeof value==='string'?value.trimEnd():value]));
const stable=rows=>JSON.stringify(rows.map(row=>Object.fromEntries(Object.entries(normalize(row)).sort(([a],[b])=>a.localeCompare(b)))).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));

async function readSample(){
 const sourceIndex=process.argv.indexOf('--source-settings');
 if(process.argv.includes('--reuse-private'))return JSON.parse(await readFile(new URL('gmais-sample.json',privateDir),'utf8'));
 if(sourceIndex<0||!process.argv[sourceIndex+1])throw Error('Informe --source-settings com a configuração protegida existente.');
 const result=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',fileURLToPath(new URL('./read-sample.ps1',import.meta.url)),'-SourceSettings',process.argv[sourceIndex+1]],{encoding:'utf8',windowsHide:true,maxBuffer:1024*1024});
 if(result.status!==0)throw Error('Consulta SELECT ao GMAIS falhou; nenhuma importação executada.');
 const sample=JSON.parse(result.stdout.replace(/^\uFEFF/,''));validateSample(sample);
 await writeFile(new URL('gmais-sample.json',privateDir),JSON.stringify(sample,null,2),{mode:0o600});return sample;
}
async function run(){
 await mkdir(privateDir,{recursive:true});
 const sample=await readSample(),counts=validateSample(sample);
 const digest=hash(JSON.stringify(Object.fromEntries(Object.entries(sampleModel).map(([name])=>[name,stable(sample.tables[name])]))));
 const sql=await readFile(migrationUrl,'utf8'),migrationHash=hash(sql);
 const db=await connect();
 try{
  await db.query('BEGIN');
  await db.query("SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='20s'");
  await db.query("SELECT pg_advisory_xact_lock(hashtext('abencoada-beta-cadastre-import'))");
  const existed=(await db.query("SELECT to_regnamespace('gmais_beta') IS NOT NULL AS exists")).rows[0].exists;
  const backup={project:project.ref,createdAt:new Date().toISOString(),schemaExisted:existed,tables:{}};
  if(existed){
   for(const name of [...Object.keys(sampleModel),'IMPORTACOES'])backup.tables[name]=(await db.query('SELECT * FROM gmais_beta.'+quote(name))).rows;
  }
  if(!process.argv.includes('--dry-run'))await writeFile(new URL('supabase-before-sample-'+Date.now()+'.json',privateDir),JSON.stringify(backup,null,2),{mode:0o600});
  await db.query('CREATE SCHEMA IF NOT EXISTS beta_admin; REVOKE ALL ON SCHEMA beta_admin FROM PUBLIC, anon, authenticated, service_role');
  await db.query('CREATE TABLE IF NOT EXISTS beta_admin.migrations (id text PRIMARY KEY, sha256 character(64) NOT NULL, applied_at timestamptz NOT NULL DEFAULT clock_timestamp())');
  await db.query('REVOKE ALL ON beta_admin.migrations FROM PUBLIC, anon, authenticated, service_role; ALTER TABLE beta_admin.migrations ENABLE ROW LEVEL SECURITY; ALTER TABLE beta_admin.migrations FORCE ROW LEVEL SECURITY');
  const applied=(await db.query('SELECT sha256 FROM beta_admin.migrations WHERE id=$1',[migrationId])).rows[0];
  if(applied&&applied.sha256!==migrationHash)throw Error('Migração aplicada difere do arquivo; interrompido.');
  if(!applied){if(existed)throw Error('Schema sem migração reconhecida.');await db.query(sql);await db.query('INSERT INTO beta_admin.migrations(id,sha256) VALUES($1,$2)',[migrationId,migrationHash]);}
  const inserted={};
  for(const [name,model] of Object.entries(sampleModel)){
   inserted[name]=0;
   const columns=Object.keys(model.columns),names=columns.map(quote).join(','),args=columns.map((_,i)=>'$'+(i+1)).join(',');
   for(const row of sample.tables[name]){
    const result=await db.query('INSERT INTO gmais_beta.'+quote(name)+' ('+names+') VALUES ('+args+') ON CONFLICT DO NOTHING',columns.map(key=>row[key]));
    inserted[name]+=result.rowCount;
    const stored=(await db.query('SELECT '+names+' FROM gmais_beta.'+quote(name)+' WHERE '+model.keys.map((key,i)=>quote(key)+'=$'+(i+1)).join(' AND '),model.keys.map(key=>row[key]))).rows;
    if(stable(stored)!==stable([row]))throw Error('Colisão com cadastro existente: '+name+'; nenhum cadastro será sobrescrito.');
   }
  }
  await db.query('INSERT INTO gmais_beta."IMPORTACOES"("ImpHash","ImpFonte","ImpCapturadoEm","ImpContagens") VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',[digest,sample.source,sample.capturedAt,JSON.stringify(counts)]);
  const protectedTables=(await db.query("SELECT count(*)::int AS count FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='gmais_beta' AND c.relkind='r' AND c.relrowsecurity AND c.relforcerowsecurity AND NOT has_table_privilege('anon',c.oid,'SELECT') AND NOT has_table_privilege('authenticated',c.oid,'SELECT')")).rows[0].count;
  if(protectedTables!==Object.keys(sampleModel).length+1)throw Error('Verificação de acesso falhou.');
  if(process.argv.includes('--dry-run'))await db.query('ROLLBACK');else await db.query('COMMIT');
  console.log(JSON.stringify({project:project.name,mode:process.argv.includes('--dry-run')?'rollback':'committed',counts,inserted,protectedTables,digest}));
 }catch(error){await db.query('ROLLBACK').catch(()=>{});throw error;}finally{await db.end();}
}
run().catch(error=>{console.error('Importação interrompida:',error.code||error.message);process.exitCode=1;});
