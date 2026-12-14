// Integration against the isolated, local Windows SQL database. No production API or ERP.
import assert from 'node:assert/strict';
import {randomUUID,randomBytes,scryptSync} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {startBeta} from '../beta-local/server.mjs';
import {query} from '../beta-local/database.mjs';
import {validateBootstrap,assertReceipt} from '../web/api-v1-models.js';
const access=await readFile('beta-local/private/acesso.txt','utf8'),password=access.match(/Senha: (.+)/)[1];
let server=await startBeta({port:0}),base='http://127.0.0.1:'+server.address().port,token;
async function call(path,body,method=body?'POST':'GET',auth=token){
 const response=await fetch(base+path,{method,headers:{...(auth?{Authorization:'Bearer '+auth}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 return {status:response.status,data:response.status===204?null:await response.json()};
}
try{
 assert.equal((await call('/health')).data.database,'APP_ABENCOADA_BETA');
 assert.equal((await call('/api/v1/bootstrap')).status,401);
 assert.equal((await call('/api/v1/auth/login',{username:'beta',password:'incorrect'})).status,401);
 assert.equal((await call('/api/v1/auth/login',{username:'beta',password:password+' '})).status,401,'Senhas não devem ser aparadas.');
 const login=await call('/api/v1/auth/login',{username:'beta',password});assert.equal(login.status,200);token=login.data.token;
 const snapshot=(await call('/api/v1/bootstrap')).data;validateBootstrap(snapshot,login.data.user.id,base);assert(snapshot.fleets.every(f=>f.is_test));assert(snapshot.locations.every(l=>/^\d+$/.test(l.local_code)&&/^\d+$/.test(l.material_code)));assert(snapshot.locations.some(l=>l.local_name==='LOCAL FICTÍCIO A'));
 assert.equal((await call('/api/v1/devices',{device_id:randomUUID()})).status,201);
 const refuel={submission_id:randomUUID(),kind:'refuel',captured_at:new Date().toISOString(),data:{fleet_code:'900000',local_code:'900001',material_code:'900003',date:new Date().toISOString().slice(0,10),mode:'manual',liters:'2.5',meter_fields:{km:false,engine:true,elevator:false},readings:{engine:'1'},work_front:'TESTE DE INTEGRAÇÃO'}};
 const saved=await call('/api/v1/operations',refuel);assert.equal(saved.status,201,JSON.stringify(saved.data));assertReceipt(saved.data,{command:refuel});
 assert.equal((await call('/api/v1/operations',{...refuel,submission_id:randomUUID(),data:{...refuel.data,date:'2026-99-99'}})).status,422);
 assert.equal((await call('/api/v1/operations',refuel)).data.duplicate,true);
 assert.equal((await call('/api/v1/operations',{...refuel,data:{...refuel.data,liters:'9'}})).status,409);
 const details=await call('/api/v1/operations/'+saved.data.id);assert.equal(details.data.data.work_front,'TESTE DE INTEGRAÇÃO');assert.equal(details.data.data.liters,'2.50000000');
 const concurrent={submission_id:randomUUID(),kind:'occurrence',captured_at:new Date().toISOString(),data:{notes:'TESTE DE REENVIO CONCORRENTE'}};
 const raced=await Promise.all([call('/api/v1/operations',concurrent),call('/api/v1/operations',concurrent)]);assert(raced.every(r=>r.status===201),JSON.stringify(raced));assert.equal(raced[0].data.id,raced[1].data.id);
 const photos={...concurrent,submission_id:randomUUID(),data:{notes:'NÃO GRAVAR FOTO NO SQL',photo:'data:image/png;base64,AA=='}};
 assert.equal((await call('/api/v1/operations',photos)).status,503);assert.equal((await call('/api/v1/submissions/'+photos.submission_id)).status,404);
 const template=snapshot.checklist_templates[0],checklist={submission_id:randomUUID(),kind:'checklist',captured_at:new Date().toISOString(),data:{fleet_code:'900000',template_version:template.version,answers:template.questions.map(q=>({question_id:q.id,status:'PERFEITO'}))}};
 const checklistSaved=await call('/api/v1/operations',checklist);assert.equal(checklistSaved.status,201,JSON.stringify(checklistSaved));
 const transfer={submission_id:randomUUID(),kind:'transfer',captured_at:new Date().toISOString(),data:{local_code:'900001',material_code:'900003',destination_code:'900002',recorder_start:'100',recorder_end:'102.5'}};
 assert.equal((await call('/api/v1/operations',transfer)).status,201);
 const precise={...transfer,submission_id:randomUUID(),data:{...transfer.data,recorder_start:'999999999.00000001',recorder_end:'999999999.00000002'}};
 const preciseSaved=await call('/api/v1/operations',precise);assert.equal(preciseSaved.status,201);assert.equal((await call('/api/v1/operations/'+preciseSaved.data.id)).data.data.liters,'0.00000001');
 assert.equal((await call('/api/v1/operations/'+saved.data.id+'/remove',{reason:'TESTE FICTÍCIO'})).status,204);
 assert.equal((await call('/api/v1/operations/'+saved.data.id)).data.state,'removed');assert.equal((await call('/api/v1/operations/'+saved.data.id+'/restore',{})).status,204);
 // A separate operator cannot read another account's operation or mutate administration.
 const operatorId=randomUUID(),operatorLogin='teste-'+randomBytes(5).toString('hex'),operatorPassword=randomBytes(16).toString('hex'),salt=randomBytes(24).toString('hex');
 await query('INSERT dbo.BETA_USUARIOS VALUES(@id,@login,@name,@role,@salt,@hash,1,1,1,1)',{id:operatorId,login:operatorLogin,name:'OPERADOR FICTÍCIO DE TESTE',role:'operator',salt,hash:scryptSync(operatorPassword,salt,64).toString('hex')});
 const op=(await call('/api/v1/auth/login',{username:operatorLogin,password:operatorPassword})).data.token;
 assert.equal((await call('/api/v1/operations/'+saved.data.id,undefined,'GET',op)).status,404);assert.equal((await call('/api/v1/rules',{allow_future_date:true},'PUT',op)).status,403);
 const injection=await call('/api/v1/auth/login',{username:"beta'; DROP TABLE BETA_USUARIOS;--",password:'injection-test'});assert.equal(injection.status,401);
 const denied=await fetch(base+'/health',{headers:{Origin:'https://untrusted.example'}});assert.equal(denied.status,403);
 assert.equal((await call('/api/v1/auth/logout',{})).status,204);assert.equal((await call('/api/v1/bootstrap')).status,401);
 // Restart the HTTP process: receipts and sessions remain durable in the beta database.
 await new Promise(resolve=>server.close(resolve));server=await startBeta({port:0});base='http://127.0.0.1:'+server.address().port;
 token=(await call('/api/v1/auth/login',{username:'beta',password})).data.token;
 assert.equal((await call('/api/v1/submissions/'+refuel.submission_id)).data.id,saved.data.id);
 console.log('Beta SQL/HTTP: login, quatro operações, persistência, reenvio concorrente, conflito idempotente, escopo por usuário, remoção/restauração, CORS, SQL parametrizado e foto sem S3 preservada para reenvio.');
}finally{await new Promise(resolve=>server.close(resolve))}
