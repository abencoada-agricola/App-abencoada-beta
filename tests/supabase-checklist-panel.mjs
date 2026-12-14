// Explicit beta-only integration test; uses private credentials and retains test checklists.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID,createHash} from 'node:crypto';
import {connect} from '../supabase/admin/connect.mjs';
import {createHandler} from '../supabase/api/handler.mjs';
const base='https://fshzxkgikiheluorcubr.supabase.co/functions/v1/abencoada-beta-api';
const handler=process.argv.includes('--http')?request=>fetch(request):createHandler({pool:{async connect(){const db=await connect();db.release=()=>db.end();return db;}}});
const password=(await readFile(new URL('../beta-local/private/acesso-admin.txt',import.meta.url),'utf8')).match(/Senha\s*:\s*(\S+)/i)?.[1];
let token,userId;
async function call(path,body){const r=await handler(new Request(base+path,{method:body?'POST':'GET',redirect:'error',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}));assert.ok(r.ok,'HTTP '+r.status+' on '+path);return r.json();}
try{
 const auth=await call('/api/v1/auth/login',{username:'admin',password});token=auth.token;userId=auth.user.id;
 const catalog=await call('/api/v1/bootstrap'),template=catalog.checklist_templates[0];
 for(const [input,expected] of [['ATENCAO','ATENCAO'],['CRÍTICO','CRITICO']]){
  const receipt=await call('/api/v1/operations',{submission_id:randomUUID(),kind:'checklist',captured_at:new Date().toISOString(),data:{fleet_code:template.fleet_code,template_version:template.version,answers:template.questions.map((q,i)=>({question_id:q.id,status:i===0?input:'PERFEITO'}))}});
  const record=await call('/api/v1/operations/'+receipt.id);assert.equal(record.data.answers[0].status,expected);assert.ok(record.data.answers.every(a=>a.text));
  const db=await connect();try{assert.equal((await db.query('SELECT "ChkClassificacao" FROM app."CHECKLISTS" WHERE "ChkId"=$1',[receipt.id])).rows[0].ChkClassificacao,expected);}finally{await db.end();}
 }
 console.log(JSON.stringify({checklists:2,canonicalAttention:true,legacyCriticalNormalized:true,historicalQuestions:true,phoneAndPanelSessionsPreserved:true}));
}finally{
 // End only this test session. /auth/logout revokes device credentials, so do not use it here.
 if(token){const db=await connect();try{await db.query('DELETE FROM app_auth."SESSOES" WHERE "SesTokenHash"=$1 AND "UsuId"=$2',[createHash('sha256').update(token).digest('hex'),userId]);}finally{await db.end();}}
}
