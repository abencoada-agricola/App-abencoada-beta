// No GMAIS network access. Input is a small, private, read-only browser consultation.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash,randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {connect} from './connect.mjs';
const expectedUrl='https://gmaisagro.gmais-sistemas.com.br/operacionais/maquinaria/cadastros/frotas';
export function validateBrowserFleets(s){
 if(s.sourceUrl!==expectedUrl||s.filter!=='Ativas'||s.numberColumn!=='Nº'||!Number.isFinite(Date.parse(s.capturedAt))||Math.abs(Date.now()-Date.parse(s.capturedAt))>86400000)throw Error('Consultation provenance invalid or expired.');
 if(!Array.isArray(s.rows)||s.rows.length<1||s.rows.length>10)throw Error('Fleet sample must contain 1 to 10 entries.');
 const keys=new Set();for(const r of s.rows){
  if(Object.keys(r).sort().join(',')!==['empresa','filial','modelo','numero','situacao'].sort().join(','))throw Error('Unexpected fields in consultation.');
  if(r.empresa!=='2'||!/^\d{1,5}$/.test(r.filial)||Number(r.filial)>32767||!/^\d{1,30}$/.test(r.numero)||typeof r.modelo!=='string'||!r.modelo.trim()||r.modelo.length>120||r.situacao!=='Ativa')throw Error('Invalid fleet consultation row.');
  if(('FROTA '+r.numero+' - '+r.modelo).length>50)throw Error('Fleet name exceeds the destination limit.');
  const key=r.empresa+':'+r.numero;if(keys.has(key))throw Error('Duplicate fleet identity.');keys.add(key);
 }return s.rows;
}
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
async function preserve(db){const tables={'app.ABASTECIMENTOS':'AbaId','app.MOVIMENTOS':'MovId','app.CHECKLISTS':'ChkId','private.ENVIOS_RECIBOS':'EnvOperacaoId'},result={};for(const [table,key]of Object.entries(tables)){const [schema,name]=table.split('.');const data=(await db.query('SELECT * FROM '+schema+'."'+name+'" ORDER BY "'+key+'"')).rows;result[table]={count:data.length,sha256:digest(data)};}return result;}
export async function applyBrowserFleets(db,snapshot,{dryRun=false}={}){
 const sample=validateBrowserFleets(snapshot);await db.query('BEGIN');
 try{
  await db.query("SELECT pg_advisory_xact_lock(hashtext('abencoada-beta-cadastre-import'))");
  const before=await preserve(db),old=(await db.query('SELECT * FROM app."FROTAS" ORDER BY "FroId"')).rows;
  if(!dryRun)await writeFile(new URL('../../beta-local/private/before-browser-fleets-'+Date.now()+'.json',import.meta.url),JSON.stringify({operations:before,fleets:old,selection:(await db.query('SELECT * FROM beta_admin."FROTAS_CATALOGO_ATUAL"')).rows},null,2),{mode:0o600});
  const admin=(await db.query('SELECT "UsuId" FROM app_auth."USUARIOS" WHERE "UsuEmail"=$1',['admin@beta.invalid'])).rows[0];if(!admin)throw Error('Beta administrative account missing.');
  let inserted=0;
  for(const r of sample){
   let f=old.find(f=>f.FroCodApp===r.numero);
   if(f){if(f.FroModeloDescricao!==r.modelo)throw Error('Existing code has a different model; manual identity verification required.');}
   else{
    f=(await db.query('INSERT INTO app."FROTAS" ("FroCodApp","FroNome","FroTipo","FroModeloDescricao","FroTeste","FroMedExiste","FroMedKm","FroMedMot","FroMedEle","FroRefExiste","FroTanExiste") VALUES($1,$2,$3,$4,1,1,0,1,0,0,0) RETURNING *',[r.numero,'FROTA '+r.numero+' - '+r.modelo,'Teste',r.modelo])).rows[0];inserted++;
    await db.query('INSERT INTO app."CHECKLIST_MODELOS" ("FroId","CmoVersao","CmoCriadorId","CmoPerguntasInformadas") VALUES($1,1,$2,1)',[f.FroId,admin.UsuId]);
    for(const[i,text]of ['VERIFICAÇÃO GERAL PARA TESTE','CONDIÇÃO DOS MEDIDORES PARA TESTE'].entries())await db.query('INSERT INTO app."CHECKLIST_PERGUNTAS" VALUES($1,1,$2,$3,$4)',[f.FroId,i,randomUUID(),text]);
   }
  }
  await db.query('DELETE FROM beta_admin."FROTAS_CATALOGO_ATUAL" WHERE "Empcod"=2');
  for(const r of sample)await db.query('INSERT INTO beta_admin."FROTAS_CATALOGO_ATUAL" VALUES(2,$1,$2,$3,$4)',[r.numero,Number(r.filial),snapshot.sourceUrl,snapshot.capturedAt]);
  const unchanged=(await db.query('SELECT * FROM app."FROTAS" WHERE "FroId"=ANY($1::int[]) ORDER BY "FroId"',[old.map(f=>f.FroId)])).rows;
  if(digest(unchanged)!==digest(old)||digest(before)!==digest(await preserve(db)))throw Error('Existing fleet or operation changed. Rolling back.');
  const selected=(await db.query('SELECT "FroCodApp" FROM beta_admin."FROTAS_CATALOGO_ATUAL" ORDER BY "FroCodApp"')).rows.map(r=>r.FroCodApp).sort();
  if(JSON.stringify(selected)!==JSON.stringify(sample.map(r=>r.numero).sort()))throw Error('Selected public codes differ from browser consultation.');
  await db.query(dryRun?'ROLLBACK':'COMMIT');return {mode:dryRun?'rollback':'committed',selected:sample.length,inserted,legacyFleetsPreserved:old.length,operationsPreserved:true};
 }catch(e){await db.query('ROLLBACK');throw e;}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const db=await connect();try{const sample=JSON.parse(await readFile(new URL('../../beta-local/private/gmais-browser-fleets.json',import.meta.url),'utf8'));console.log(JSON.stringify(await applyBrowserFleets(db,sample,{dryRun:process.argv.includes('--dry-run')})));}catch(e){console.error('Catalog refresh stopped:',e.code||e.message);process.exitCode=1;}finally{await db.end();}
}
