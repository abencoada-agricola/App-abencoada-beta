// Local development API: fixed isolated SQL database, loopback only, fictitious catalogs.
import {createServer} from 'node:http';
import {randomBytes,randomUUID,createHash,scryptSync,timingSafeEqual} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {query} from './database.mjs';
import {decimalString} from '../web/api-v1-models.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const sha=value=>createHash('sha256').update(value).digest('hex');
const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
const uuid=value=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const fail=(status,code,message=code)=>{throw Object.assign(Error(message),{status,code})};
const requireText=(value,max)=>{if(typeof value!=='string'||!value.trim()||value.length>max)fail(422,'VALIDATION_ERROR');return value.trim()};
const passwordText=value=>{if(typeof value!=='string'||!value.length||value.length>200)fail(422,'VALIDATION_ERROR');return value};
const scaledDecimal=value=>{const [whole,fraction='']=String(value).split('.');return BigInt(whole)*100000000n+BigInt(fraction.padEnd(8,'0'))};
const decimalDifference=(end,start)=>{const value=scaledDecimal(end)-scaledDecimal(start);return `${value/100000000n}.${String(value%100000000n).padStart(8,'0')}`};
const user=r=>({id:r.UsuId,username:r.UsuLogin,name:r.UsuNome,role:r.UsuPerfil,permissions:{refuel:r.UsuAbastecimento,transfer:r.UsuTransferencia,checklist:r.UsuChecklist,occurrence:r.UsuOcorrencia}});
const receipt=(r,duplicate=false)=>({id:r.OpeId,submission_id:r.OpeEnvio,kind:r.OpeTipo,received_at:r.OpeRecebimento,state:r.OpeEstado,duplicate,warnings:[]});
function detail(r,answers=[]){
 const d={};for(const [key,col] of Object.entries({fleet_code:'FroCod',local_code:'LocCod',material_code:'MatCod',destination_code:'OpeDestino',date:'OpeData',mode:'OpeModo',work_front:'OpeFrente',liters:'OpeLitros',recorder_start:'OpeRegistradoraInicio',recorder_end:'OpeRegistradoraFim',notes:'OpeNotas',template_version:'OpeModeloVersao'}))if(r[col]!=null)d[key]=['liters','recorder_start','recorder_end'].includes(key)?String(r[col]):key==='date'?String(r[col]).slice(0,10):r[col];
 if(r.OpeTipo==='refuel'){d.meter_fields={};d.readings={};for(const [key,col] of Object.entries({km:'OpeKm',engine:'OpeMotor',elevator:'OpeElevador'})){d.meter_fields[key]=r[col]!=null;if(r[col]!=null)d.readings[key]=String(r[col]);}}
 if(r.OpeTipo==='checklist'){d.answers=answers.map(a=>({question_id:a.PerId,status:a.ResEstado,text:a.ResTexto}));d.resolutions=Object.fromEntries(answers.filter(a=>a.ResProvidencia).map(a=>[a.PerId,{notes:a.ResProvidencia}]));}
 if(r.OpeTipo==='occurrence')d.has_photo=false;
 return {...receipt(r),captured_at:r.OpeCaptura,operator:r.UsuNome,fleet_code:r.FroCod,data:d,removal_reason:r.OpeMotivo};
}
async function bootstrap(u){
 // Current mobile inputs accept numeric codes. Legacy references remain in SQL for history.
 const fleets=await query('SELECT * FROM dbo.BETA_FROTAS'),locations=await query("SELECT * FROM dbo.BETA_LOCAIS WHERE LocCod<>N'' AND MatCod<>N'' AND LocCod NOT LIKE N'%[^0-9]%' AND MatCod NOT LIKE N'%[^0-9]%'"),questions=await query('SELECT * FROM dbo.BETA_PERGUNTAS ORDER BY PerVersao DESC,PerOrdem'),rules=await query('SELECT * FROM dbo.BETA_REGRAS');
 const templates=new Map();for(const q of questions){const key=q.FroCod+':'+q.PerVersao;if(!templates.has(key))templates.set(key,{fleet_code:q.FroCod,version:q.PerVersao,questions:[]});templates.get(key).questions.push({id:q.PerId,text:q.PerTexto});}
 return {user:u,fleets:fleets.map(f=>({code:f.FroCod,name:f.FroNome,type:'TESTE',model:'FICTÍCIO',active:true,is_test:true,version:0,meter_fields:{km:f.FroKm,engine:f.FroMotor,elevator:f.FroElevador},tank_capacity:f.FroCapacidade==null?null:String(f.FroCapacidade)})),locations:locations.map(l=>({local_code:l.LocCod,material_code:l.MatCod,local_name:l.LocNome,material_name:l.MatNome,reading:String(l.LocLeitura),is_test:true,simulated_meter:false,version:0})),materials:[...new Map(locations.map(l=>[l.MatCod,{code:l.MatCod,name:l.MatNome}])).values()],rules:{allow_future_date:rules[0].RegDataFutura},checklist_templates:[...templates.values()],generated_at:new Date().toISOString()};
}
async function submit(body,u){
 if(!uuid(body.submission_id)||!['refuel','transfer','checklist','occurrence'].includes(body.kind)||!Number.isFinite(Date.parse(body.captured_at))||!body.data||typeof body.data!=='object'||Array.isArray(body.data))fail(422,'VALIDATION_ERROR');
 if(!u.permissions[body.kind])fail(403,'FORBIDDEN');
 const d=body.data,hash=sha(JSON.stringify(canonical(body)));
 const previous=await query('SELECT * FROM dbo.BETA_OPERACOES WHERE OpeEnvio=@submission',{submission:body.submission_id});
 if(previous.length){if(previous[0].UsuId!==u.id||previous[0].OpeHash!==hash)fail(409,'IDEMPOTENCY_CONFLICT');return receipt(previous[0],true)}
 // S3 is deliberately not emulated with SQL/base64 or a new photo table.
 if(d.photo)fail(503,'S3_NOT_CONFIGURED','S3 de testes ainda não configurado. A foto deve permanecer na fila do aparelho.');
 const cat=await bootstrap(u),fleet=cat.fleets.find(f=>f.code===d.fleet_code),location=cat.locations.find(l=>l.local_code===d.local_code&&l.material_code===d.material_code);
 if(['refuel','checklist'].includes(body.kind)&&!fleet)fail(422,'VALIDATION_ERROR');
 if(['refuel','transfer'].includes(body.kind)&&!location)fail(422,'VALIDATION_ERROR');
 const p={id:randomUUID(),submission:body.submission_id,user:u.id,kind:body.kind,captured:body.captured_at,hash,fleet:d.fleet_code??null,local:d.local_code??null,material:d.material_code??null,destination:null,date:null,mode:null,front:null,liters:null,km:null,engine:null,elevator:null,start:null,end:null,notes:null,version:null};
 if(d.fleet_code&&!fleet)fail(422,'VALIDATION_ERROR');
 const decimal=value=>{try{return decimalString(value)}catch{fail(422,'VALIDATION_ERROR')}};
 if(body.kind==='refuel'){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!['manual','recorder'].includes(d.mode))fail(422,'VALIDATION_ERROR');
  const date=new Date(d.date+'T12:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==d.date)fail(422,'VALIDATION_ERROR');
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'}).format(new Date());if(!cat.rules.allow_future_date&&d.date>today)fail(422,'FUTURE_DATE');
  p.date=d.date;p.mode=d.mode;p.liters=decimal(d.liters);if(Number(p.liters)<=0)fail(422,'VALIDATION_ERROR');
  if(d.work_front!==undefined)p.front=requireText(d.work_front,120);
  for(const key of ['km','engine','elevator']){if(d.meter_fields?.[key]!==fleet.meter_fields[key])fail(422,'VALIDATION_ERROR');if(d.meter_fields[key])p[key]=decimal(d.readings?.[key]);}
 }
 if(body.kind==='transfer'||d.mode==='recorder'){
  p.start=decimal(d.recorder_start);p.end=decimal(d.recorder_end);if(scaledDecimal(p.end)<scaledDecimal(p.start))fail(422,'VALIDATION_ERROR');
  if(body.kind==='transfer'){if(d.destination_code===d.local_code||!cat.locations.some(l=>l.local_code===d.destination_code&&l.material_code===d.material_code))fail(422,'VALIDATION_ERROR');p.destination=d.destination_code;p.liters=decimalDifference(p.end,p.start);}
 }
 if(body.kind==='occurrence')p.notes=requireText(d.notes,4000);
 let answerSql='';
 if(body.kind==='checklist'){
  const template=cat.checklist_templates.find(t=>t.fleet_code===d.fleet_code&&t.version===d.template_version);
  if(!template||!Array.isArray(d.answers)||d.answers.length!==template.questions.length||new Set(d.answers.map(a=>a.question_id)).size!==d.answers.length)fail(422,'VALIDATION_ERROR');p.version=d.template_version;
  d.answers.forEach((a,i)=>{const question=template.questions.find(q=>q.id===a.question_id);if(!question||!['PERFEITO','ATENÇÃO','CRÍTICO'].includes(a.status))fail(422,'VALIDATION_ERROR');Object.assign(p,{['q'+i]:a.question_id,['s'+i]:a.status,['t'+i]:question.text});answerSql+=`INSERT dbo.BETA_RESPOSTAS VALUES(@id,@q${i},@s${i},@t${i},NULL);`;});
 }
 const rows=await query(`SET XACT_ABORT ON; BEGIN TRANSACTION;
 DECLARE @old uniqueidentifier; SELECT @old=OpeId FROM dbo.BETA_OPERACOES WITH(UPDLOCK,HOLDLOCK) WHERE OpeEnvio=@submission;
 IF @old IS NULL BEGIN
 INSERT dbo.BETA_OPERACOES (OpeId,OpeEnvio,UsuId,OpeTipo,OpeCaptura,OpeRecebimento,OpeEstado,OpeHash,FroCod,LocCod,MatCod,OpeDestino,OpeData,OpeModo,OpeFrente,OpeLitros,OpeKm,OpeMotor,OpeElevador,OpeRegistradoraInicio,OpeRegistradoraFim,OpeNotas,OpeModeloVersao)
 VALUES(@id,@submission,@user,@kind,CONVERT(datetimeoffset,@captured),SYSDATETIMEOFFSET(),'active',@hash,@fleet,@local,@material,@destination,CONVERT(date,@date),@mode,@front,CONVERT(decimal(18,8),@liters),CONVERT(decimal(18,8),@km),CONVERT(decimal(18,8),@engine),CONVERT(decimal(18,8),@elevator),CONVERT(decimal(18,8),@start),CONVERT(decimal(18,8),@end),@notes,@version);
 ${answerSql}
 INSERT dbo.BETA_AUDITORIA(UsuId,OpeId,AudAcao) VALUES(@user,@id,N'submit');
 END;
 SELECT *,CAST(CASE WHEN @old IS NULL THEN 0 ELSE 1 END AS bit) AS Duplicate FROM dbo.BETA_OPERACOES WHERE OpeEnvio=@submission; COMMIT;`,p);
 if(rows[0].UsuId!==u.id||rows[0].OpeHash!==hash)fail(409,'IDEMPOTENCY_CONFLICT');return receipt(rows[0],rows[0].Duplicate);
}
export async function startBeta({port=4788}={}){
 const marker=await query('SELECT AmbNome FROM dbo.BETA_AMBIENTE WHERE AmbId=1');if(marker[0]?.AmbNome!=='APP_ABENCOADA_BETA_LOCAL')throw Error('Banco não reconhecido como ambiente beta.');
 const attempts=new Map();
 const server=createServer(async(req,res)=>{
  const respond=(data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(status===204?'':JSON.stringify(data));};
  try{
   if(!/^127\.0\.0\.1(?::\d+)?$|^localhost(?::\d+)?$/.test(req.headers.host||''))fail(403,'LOCAL_ONLY');
   const origin=req.headers.origin;
   if(origin&&!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))fail(403,'LOCAL_ONLY');
   if(origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,PATCH,OPTIONS');}
   if(req.method==='OPTIONS')return respond(null,204);
   const url=new URL(req.url,'http://127.0.0.1'),path=url.pathname;
   if(path==='/health')return respond({environment:'beta-local',database:'APP_ABENCOADA_BETA',synthetic_data:true});
   if(!path.startsWith('/api/')){
    let fileRoot=resolve(root,'dist'),relative=path.slice(1)||'index.html';if(path.startsWith('/mobile/')){fileRoot=resolve(root,'mobile-dist');relative=path.slice(8)||'index.html';}
    const file=resolve(fileRoot,decodeURIComponent(relative));if(!file.startsWith(fileRoot+sep))fail(404,'NOT_FOUND');
    try{const bytes=await readFile(file);res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'})[extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});return res.end(bytes)}catch{fail(404,'NOT_FOUND')}
   }
   const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>12*1024*1024)fail(413,'PAYLOAD_TOO_LARGE');chunks.push(chunk)}let body={};try{if(size)body=JSON.parse(Buffer.concat(chunks).toString())}catch{fail(400,'INVALID_JSON')}
   if(!body||typeof body!=='object'||Array.isArray(body))fail(400,'INVALID_JSON');
   if(path==='/api/v1/auth/login'&&req.method==='POST'){
    const key=req.socket.remoteAddress,now=Date.now(),bucket=attempts.get(key)||{start:now,count:0};if(now-bucket.start>60000){bucket.start=now;bucket.count=0}attempts.set(key,bucket);if(++bucket.count>15)fail(429,'RATE_LIMIT');
    const login=requireText(body.username,80).toLowerCase(),password=passwordText(body.password),rows=await query('SELECT * FROM dbo.BETA_USUARIOS WHERE UsuLogin=@login',{login});
    const row=rows[0],hash=scryptSync(password,row?.UsuSalt||'absent-beta-user',64);if(!row||!timingSafeEqual(hash,Buffer.from(row.UsuHash,'hex')))fail(401,'INVALID_CREDENTIALS');
    const token=randomBytes(32).toString('base64url'),expires=new Date(Date.now()+12*3600000).toISOString();await query('INSERT dbo.BETA_SESSOES VALUES(@hash,@user,CONVERT(datetimeoffset,@expires))',{hash:sha(token),user:row.UsuId,expires});return respond({token,expires_at:expires,user:user(row),password_change_required:false});
   }
   const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];if(!token)fail(401,'UNAUTHENTICATED');
   const sessions=await query('SELECT u.* FROM dbo.BETA_SESSOES s JOIN dbo.BETA_USUARIOS u ON u.UsuId=s.UsuId WHERE s.SesHash=@hash AND s.SesExpira>SYSDATETIMEOFFSET()',{hash:sha(token)});if(!sessions.length)fail(401,'UNAUTHENTICATED');const row=sessions[0],u=user(row);
   const admin=()=>{if(u.role!=='admin')fail(403,'FORBIDDEN')};
   if(path==='/api/v1/auth/logout'&&req.method==='POST'){await query('DELETE dbo.BETA_SESSOES WHERE SesHash=@hash',{hash:sha(token)});return respond(null,204)}
   if(path==='/api/v1/auth/password'&&req.method==='PUT'){
    const current=passwordText(body.current_password),password=passwordText(body.new_password);if(password.length<10)fail(422,'VALIDATION_ERROR');if(!timingSafeEqual(scryptSync(current,row.UsuSalt,64),Buffer.from(row.UsuHash,'hex')))fail(401,'INVALID_CREDENTIALS');
    const salt=randomBytes(24).toString('hex');await query('SET XACT_ABORT ON; BEGIN TRANSACTION; UPDATE dbo.BETA_USUARIOS SET UsuSalt=@salt,UsuHash=@hash WHERE UsuId=@user; DELETE dbo.BETA_SESSOES WHERE UsuId=@user; COMMIT;',{salt,hash:scryptSync(password,salt,64).toString('hex'),user:u.id});return respond(null,204);
   }
   if(path==='/api/v1/bootstrap'&&req.method==='GET')return respond(await bootstrap(u));
   if(path==='/api/v1/devices'&&req.method==='POST'){const id=requireText(body.device_id,120);await query('IF NOT EXISTS(SELECT 1 FROM dbo.BETA_DISPOSITIVOS WHERE UsuId=@user AND DisId=@id) INSERT dbo.BETA_DISPOSITIVOS VALUES(@user,@id)',{user:u.id,id});return respond({device_id:id},201)}
   if(path==='/api/v1/operations'&&req.method==='POST')return respond(await submit(body,u),201);
   if(path==='/api/v1/operations'&&req.method==='GET'){
    const rows=await query('SELECT o.*,u.UsuNome FROM dbo.BETA_OPERACOES o JOIN dbo.BETA_USUARIOS u ON u.UsuId=o.UsuId WHERE (@admin=1 OR o.UsuId=@user) AND (@kind IS NULL OR OpeTipo=@kind) AND OpeEstado=@state ORDER BY OpeRecebimento DESC',{admin:u.role==='admin',user:u.id,kind:url.searchParams.get('kind'),state:url.searchParams.get('state')||'active'});return respond({items:rows.map(r=>({...receipt(r),captured_at:r.OpeCaptura,operator:r.UsuNome,fleet_code:r.FroCod})),next_cursor:null});
   }
   let match=path.match(/^\/api\/v1\/submissions\/([^/]+)$/);if(match&&req.method==='GET'){if(!uuid(match[1]))fail(404,'NOT_FOUND');const rows=await query('SELECT * FROM dbo.BETA_OPERACOES WHERE OpeEnvio=@id AND UsuId=@user',{id:match[1],user:u.id});if(!rows.length)fail(404,'NOT_FOUND');return respond(receipt(rows[0],true))}
   match=path.match(/^\/api\/v1\/operations\/([^/]+)(?:\/(photo|remove|restore))?$/);
   if(match){if(!uuid(match[1]))fail(404,'NOT_FOUND');const rows=await query('SELECT o.*,u.UsuNome FROM dbo.BETA_OPERACOES o JOIN dbo.BETA_USUARIOS u ON u.UsuId=o.UsuId WHERE OpeId=@id AND (@admin=1 OR o.UsuId=@user)',{id:match[1],user:u.id,admin:u.role==='admin'});if(!rows.length)fail(404,'NOT_FOUND');
    if(!match[2]&&req.method==='GET')return respond(detail(rows[0],await query('SELECT * FROM dbo.BETA_RESPOSTAS WHERE OpeId=@id',{id:match[1]})));
    if(match[2]==='photo'&&req.method==='GET')fail(404,'PHOTO_NOT_FOUND');
    if(['remove','restore'].includes(match[2])&&req.method==='POST'){admin();const reason=match[2]==='remove'?requireText(body.reason,500):null;await query('SET XACT_ABORT ON; BEGIN TRANSACTION; UPDATE dbo.BETA_OPERACOES SET OpeEstado=@state,OpeMotivo=@reason WHERE OpeId=@id; INSERT dbo.BETA_AUDITORIA(UsuId,OpeId,AudAcao) VALUES(@user,@id,@action); COMMIT;',{state:match[2]==='remove'?'removed':'active',reason,id:match[1],user:u.id,action:match[2]});return respond(null,204)}
   }
   if(path==='/api/v1/members'&&req.method==='GET'){admin();return respond({items:(await query('SELECT * FROM dbo.BETA_USUARIOS')).map(user),next_cursor:null})}
   match=path.match(/^\/api\/v1\/members\/([^/]+)$/);if(match&&req.method==='PATCH'){admin();if(!uuid(match[1])||!['admin','operator'].includes(body.role)||!['refuel','transfer','checklist','occurrence'].every(k=>typeof body.permissions?.[k]==='boolean'))fail(422,'VALIDATION_ERROR');if(match[1]===u.id&&body.role!=='admin')fail(409,'LAST_ADMIN');await query('UPDATE dbo.BETA_USUARIOS SET UsuPerfil=@role,UsuAbastecimento=@refuel,UsuTransferencia=@transfer,UsuChecklist=@checklist,UsuOcorrencia=@occurrence WHERE UsuId=@id',{id:match[1],role:body.role,...body.permissions});return respond(null,204)}
   if(path==='/api/v1/rules'&&req.method==='PUT'){admin();if(typeof body.allow_future_date!=='boolean')fail(422,'VALIDATION_ERROR');await query('UPDATE dbo.BETA_REGRAS SET RegDataFutura=@future WHERE RegId=1',{future:body.allow_future_date});return respond(null,204)}
   match=path.match(/^\/api\/v1\/fleets\/([^/]+)\/checklist-templates$/);if(match&&req.method==='POST'){
    admin();const fleet=decodeURIComponent(match[1]);if(!Array.isArray(body.questions)||!body.questions.length||body.questions.length>50||!Number.isSafeInteger(body.expected_version))fail(422,'VALIDATION_ERROR');const p={fleet,expected:body.expected_version};let inserts='';body.questions.forEach((q,i)=>{p['id'+i]=randomUUID();p['text'+i]=requireText(q.text,500);inserts+=`INSERT dbo.BETA_PERGUNTAS VALUES(@id${i},@fleet,@version,${i},@text${i});`;});
    const result=await query(`SET XACT_ABORT ON; BEGIN TRANSACTION; DECLARE @current int=(SELECT ISNULL(MAX(PerVersao),0) FROM dbo.BETA_PERGUNTAS WITH(UPDLOCK,HOLDLOCK) WHERE FroCod=@fleet); IF @current=@expected BEGIN DECLARE @version int=@current+1; ${inserts} END; SELECT CAST(CASE WHEN @current=@expected THEN 1 ELSE 0 END AS bit) AS accepted; COMMIT;`,p);if(!result[0].accepted)fail(409,'VERSION_CONFLICT');return respond(null,201);
   }
   match=path.match(/^\/api\/v1\/checklists\/([^/]+)\/resolutions$/);if(match&&req.method==='POST'){admin();if(!uuid(match[1])||!uuid(body.question_id))fail(422,'VALIDATION_ERROR');const notes=requireText(body.notes,2000);await query('SET XACT_ABORT ON; BEGIN TRANSACTION; UPDATE dbo.BETA_RESPOSTAS SET ResProvidencia=@notes WHERE OpeId=@id AND PerId=@question; IF @@ROWCOUNT=0 THROW 50001,\'Resposta ausente\',1; INSERT dbo.BETA_AUDITORIA(UsuId,OpeId,AudAcao) VALUES(@user,@id,N\'resolve\'); COMMIT;',{id:match[1],question:body.question_id,notes,user:u.id});return respond(null,204)}
   fail(404,'NOT_FOUND');
  }catch(error){if(!error.status)console.error('Falha interna na API beta:',error.message);respond({error:{code:error.code||'INTERNAL_ERROR',message:error.status?error.message:'Falha no ambiente beta local.',fields:[]}},error.status||500)}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){await startBeta();console.log('Abençoada Beta local: http://127.0.0.1:4788 (somente dados fictícios)');}
