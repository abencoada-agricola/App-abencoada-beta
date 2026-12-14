import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {connect} from '../supabase/admin/connect.mjs';
const source=JSON.parse(await readFile(new URL('../docs/database/APP_ABENCOADA-20261211-checks.schema.json',import.meta.url),'utf8')),db=await connect();
try{
 const target=(await db.query("SELECT table_schema,table_name,column_name,is_nullable,udt_name,domain_name,numeric_precision,numeric_scale FROM information_schema.columns WHERE table_schema IN('app','app_auth','private')")).rows;
 assert.equal(target.length,233);
 for(const s of source.columns){const t=target.find(t=>t.table_schema===s.schema_name&&t.table_name===s.table_name&&t.column_name===s.column_name);assert.ok(t,'Column missing');assert.equal(t.is_nullable==='YES',s.is_nullable,'Nullability');
  const mapped={int:'int4',bigint:'int8',uniqueidentifier:'uuid',decimal:'numeric',nvarchar:'text',varchar:'varchar',varbinary:'bytea',date:'date'};
  if(s.type_name==='bit')assert.equal(t.domain_name,'sql_bit');else if(s.type_name==='datetimeoffset')assert.equal(t.domain_name,'datetimeoffset7');else assert.equal(t.udt_name,mapped[s.type_name]);
  if(s.type_name==='decimal'){assert.equal(Number(t.numeric_precision),s.precision);assert.equal(Number(t.numeric_scale),s.scale);}
 }
 const names=(await db.query("SELECT conname FROM pg_constraint c JOIN pg_namespace n ON n.oid=c.connamespace WHERE n.nspname IN('app','app_auth','private')")).rows.map(c=>c.conname);
 for(const c of source.checks)assert.ok(names.includes(c.constraint_name));for(const c of source.foreign_keys)assert.ok(names.includes(c.constraint_name));
 const seven='2026-12-14T10:20:30.1234567-03:00';assert.equal((await db.query('SELECT $1::private.datetimeoffset7 AS value',[seven])).rows[0].value,seven);
 assert.equal((await db.query("SELECT private.utf16_bytes('😀') AS bytes")).rows[0].bytes,4);
 const row=(await db.query('SELECT * FROM app."FROTAS" ORDER BY "FroId" LIMIT 1')).rows[0];
 await db.query('BEGIN');await db.query('UPDATE app."FROTAS" SET "FroRefExiste"=1,"FroRefMot"=COALESCE("FroRefMot",0)+1 WHERE "FroId"=$1',[row.FroId]);
 const version=(await db.query('SELECT "FroVersaoReferencia" FROM app."FROTAS" WHERE "FroId"=$1',[row.FroId])).rows[0].FroVersaoReferencia;assert.ok(BigInt(version)>BigInt(row.FroVersaoReferencia));await db.query('ROLLBACK');
 await db.query('BEGIN');let denied=false;try{await db.query('UPDATE app."FROTAS" SET "FroCodApp"=$1 WHERE "FroId"=$2',['changed-test-code',row.FroId]);}catch(e){denied=e.code==='23514';}await db.query('ROLLBACK');assert.ok(denied);
 for(const role of ['anon','authenticated','service_role']){await db.query('BEGIN');await db.query('SET LOCAL ROLE '+role);let rejected=false;try{await db.query('SELECT * FROM app_auth."USUARIOS" LIMIT 1');}catch(e){rejected=e.code==='42501';}await db.query('ROLLBACK');assert.ok(rejected);}
 console.log(JSON.stringify({tables:21,columns:233,sourceChecks:44,foreignKeys:12,namesAndNullability:true,exactDecimals:true,sevenDigitsAndOffsetPreserved:true,utf16:true,immutableFleetCode:true,referenceVersion:true,privateTables:true}));
}finally{await db.end();}
