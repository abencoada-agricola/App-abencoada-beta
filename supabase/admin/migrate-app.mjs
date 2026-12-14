import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {connect,project} from './connect.mjs';
const db=await connect(),dry=process.argv.includes('--dry-run');
try{
 await db.query('BEGIN');await db.query("SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s'; SELECT pg_advisory_xact_lock(hashtext('abencoada-beta-cadastre-import'))");
 const tables=(await db.query("SELECT schemaname,tablename FROM pg_tables WHERE schemaname IN ('app','app_auth','private','gmais_beta','beta_admin') ORDER BY schemaname,tablename")).rows;
 const backup={project:project.ref,at:new Date().toISOString(),tables:{}};
 for(const t of tables)backup.tables[t.schemaname+'.'+t.tablename]=(await db.query('SELECT * FROM "'+t.schemaname+'"."'+t.tablename+'"')).rows;
 if(!dry)await writeFile(new URL('../../beta-local/private/before-app-'+Date.now()+'.json',import.meta.url),JSON.stringify(backup,null,2),{mode:0o600});
 const files=(await readdir(new URL('../migrations/',import.meta.url))).filter(f=>/^20261214_000[234]_.*\.sql$/.test(f)).sort(),applied=[];
 for(const file of files){
  const id=file.replace(/\.sql$/,''),sql=await readFile(new URL('../migrations/'+file,import.meta.url),'utf8'),sha=createHash('sha256').update(sql).digest('hex');
  const old=(await db.query('SELECT sha256 FROM beta_admin.migrations WHERE id=$1',[id])).rows[0];
  if(old){if(old.sha256!==sha)throw Error('Applied migration checksum mismatch.');continue;}
  await db.query(sql);await db.query('INSERT INTO beta_admin.migrations(id,sha256) VALUES($1,$2)',[id,sha]);applied.push(id);
 }
 const counts=(await db.query("SELECT count(DISTINCT table_schema||'.'||table_name)::int AS tables,count(*)::int AS columns FROM information_schema.columns WHERE table_schema IN('app','app_auth','private')")).rows[0];
 if(counts.tables!==21||counts.columns!==233)throw Error('Operational schema count mismatch.');
 await db.query(dry?'ROLLBACK':'COMMIT');console.log(JSON.stringify({project:project.name,mode:dry?'rollback':'committed',applied,...counts}));
}catch(error){await db.query('ROLLBACK');console.error('Migration stopped:',error.code||error.message);process.exitCode=1;}finally{await db.end();}
