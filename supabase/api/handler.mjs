// Shared HTTP contract adapter. Runs in Edge Functions and in PostgreSQL integration tests.
import {randomBytes,randomUUID,createHash,pbkdf2Sync,timingSafeEqual} from 'node:crypto';
import {Buffer} from 'node:buffer';
const sha=value=>createHash('sha256').update(value).digest();
const uuid=value=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const fail=(status,code)=>{throw Object.assign(Error(code),{status,code})};
const text=(value,max,min=1)=>{if(typeof value!=='string'||value.trim().length<min||value.length>max)fail(422,'VALIDATION_ERROR');return value.trim();};
const decimal=value=>{if(typeof value!=='string'||!/^\d{1,10}(\.\d{1,8})?$/.test(value)||Number(value)>1e9)fail(422,'VALIDATION_ERROR');return value;};
const scaled=value=>{const [a,b='']=value.split('.');return BigInt(a)*100000000n+BigInt(b.padEnd(8,'0'));};
const unscaled=value=>`${value/100000000n}.${String(value%100000000n).padStart(8,'0')}`;
const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
const timestamp=value=>{if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,7})?(Z|[+-]\d{2}:\d{2})$/.test(value)||!Number.isFinite(Date.parse(value)))fail(422,'VALIDATION_ERROR');return value;};
const q=name=>'"'+name+'"';
const rows=async(db,sql,args=[])=> (await db.query(sql,args)).rows;
const one=async(db,sql,args=[])=> (await rows(db,sql,args))[0];
async function insert(db,table,data){const keys=Object.keys(data);await db.query('INSERT INTO '+table+' ('+keys.map(q).join(',')+') VALUES('+keys.map((_,i)=>'$'+(i+1)).join(',')+')',keys.map(k=>data[k]));}
const bit=value=>value===1||value===true;
const checklistStatus=value=>({ATENÇÃO:'ATENCAO',CRÍTICO:'CRITICO'})[value]||value;
const publicUser=row=>({id:row.UsuId,username:row.PrfLogin,name:row.PrfNome,role:row.PrfPerfil,permissions:{refuel:bit(row.PrfPermiteAbastecimento),transfer:bit(row.PrfPermiteTransferencia),checklist:bit(row.PrfPermiteChecklist),occurrence:bit(row.PrfPermiteOcorrencia)}});
const usersSql='SELECT u.*,p.* FROM app_auth."USUARIOS" u JOIN app."USUARIOS_PERFIS" p ON p."PrfEmail"=u."UsuEmail"';
export function passwordHash(password,salt=randomBytes(24).toString('hex')){return 'pbkdf2-sha256$310000$'+salt+'$'+pbkdf2Sync(password,salt,310000,32,'sha256').toString('hex');}
function passwordMatches(password,stored){const parts=(stored||'').split('$'),salt=parts[2]||'absent-beta-account',actual=pbkdf2Sync(password,salt,310000,32,'sha256'),expected=parts[3]&&/^[a-f0-9]{64}$/.test(parts[3])?Buffer.from(parts[3],'hex'):Buffer.alloc(32);return parts[0]==='pbkdf2-sha256'&&timingSafeEqual(actual,expected);}
async function receipt(db,r,duplicate=false){
 let removed=false;
 if(r.EnvTipo==='refuel')removed=!!(await one(db,'SELECT "AbaRemovidoEm" FROM app."ABASTECIMENTOS" WHERE "AbaId"=$1',[r.EnvOperacaoId]))?.AbaRemovidoEm;
 if(['transfer','occurrence'].includes(r.EnvTipo))removed=!!(await one(db,'SELECT "MovRemovidoEm" FROM app."MOVIMENTOS" WHERE "MovId"=$1',[r.EnvOperacaoId]))?.MovRemovidoEm;
 return {id:r.EnvOperacaoId,submission_id:r.EnvComandoId,kind:r.EnvTipo,received_at:r.EnvRecebidoEm,state:removed?'removed':'active',duplicate,warnings:(await rows(db,'SELECT "EavCodigo" FROM private."ENVIOS_AVISOS" WHERE "UsuId"=$1 AND "EnvComandoId"=$2 ORDER BY "EavOrdem"',[r.UsuId,r.EnvComandoId])).map(a=>a.EavCodigo)};
}
async function bootstrap(db,u){
 // A bounded current catalog is independent of legacy references used by saved commands/history.
 const scope='(NOT EXISTS(SELECT 1 FROM beta_admin."FROTAS_CATALOGO_ATUAL" WHERE "Empcod"=2) OR EXISTS(SELECT 1 FROM beta_admin."FROTAS_CATALOGO_ATUAL" c WHERE c."Empcod"=2 AND c."FroCodApp"=f."FroCodApp"))';
 const fleets=await rows(db,'SELECT f.* FROM app."FROTAS" f WHERE '+scope+' ORDER BY f."FroCodApp"'),locations=await rows(db,'SELECT * FROM app."LOCAIS_MATERIAIS" ORDER BY "LomLocalCodigoApp","LomMaterialCodigoApp"'),materials=await rows(db,'SELECT * FROM app."MATERIAIS" ORDER BY "MatMaterialCodigoApp"');
 const questions=await rows(db,'SELECT p.*,f."FroCodApp" FROM app."CHECKLIST_PERGUNTAS" p JOIN app."FROTAS" f ON f."FroId"=p."FroId" WHERE '+scope+' ORDER BY p."FroId",p."CmoVersao",p."CpeOrdem"'),templates=new Map();
 for(const question of questions){const key=question.FroId+':'+question.CmoVersao;if(!templates.has(key))templates.set(key,{fleet_code:question.FroCodApp,version:question.CmoVersao,questions:[]});templates.get(key).questions.push({id:question.CpePerguntaId,text:question.CpeTexto});}
 const config=await one(db,'SELECT * FROM app."CONFIGURACOES" WHERE "CfgId"=$1',['capture']);
 return {user:u,fleets:fleets.map(f=>({code:f.FroCodApp,name:f.FroNome,type:f.FroTipo,model:f.FroModeloDescricao,active:bit(f.FroAtivo),is_test:bit(f.FroTeste),version:Number(f.FroVersaoReferencia),meter_fields:{km:bit(f.FroMedKm),engine:bit(f.FroMedMot),elevator:bit(f.FroMedEle)},tank_capacity:f.FroTanqueLitros})),locations:locations.map(l=>({local_code:l.LomLocalCodigoApp,material_code:l.LomMaterialCodigoApp,local_name:l.LomNome,material_name:l.LomMaterialDescricao,reading:l.LomRegistradoraConferida,is_test:bit(l.LomTeste),simulated_meter:bit(l.LomMedidorSimulado),version:Number(l.LomVersaoReferencia)})),materials:materials.map(m=>({code:m.MatMaterialCodigoApp,name:m.MatMaterialDescricao})),rules:{allow_future_date:bit(config?.CfgPermiteDataFutura),match_meter:bit(config?.CfgConfereMedidores),checklist_enabled:bit(config?.CfgChecklistAtivo)},checklist_templates:[...templates.values()],work_fronts:(await rows(db,'SELECT "LseCod","LseDes" FROM gmais_beta."LOCSER" ORDER BY "LseCod"')).map(f=>({code:String(f.LseCod),name:f.LseDes.trimEnd()})),generated_at:new Date().toISOString()};
}
async function detail(db,r){
 const result=await receipt(db,r),id=r.EnvOperacaoId;
 if(r.EnvTipo==='refuel'){
  const a=await one(db,'SELECT a.*,f."FroCodApp" FROM app."ABASTECIMENTOS" a JOIN app."FROTAS" f ON f."FroId"=a."FroId" WHERE a."AbaId"=$1',[id]);
  const readings={};for(const [key,col] of Object.entries({km:'AbaQuilometragem',engine:'AbaHorimetroMotor',elevator:'AbaHorimetroElevador'}))if(a[col]!==null)readings[key]=a[col];
  return {...result,captured_at:a.AbaCapturadoEm,operator:a.AbaOperadorNome,fleet_code:a.FroCodApp,removal_reason:a.AbaMotivoRemocao,data:{fleet_code:a.FroCodApp,date:typeof a.AbaData==='string'?a.AbaData.slice(0,10):a.AbaData.toISOString().slice(0,10),mode:a.AbaModoAbastecimento,liters:a.AbaLitros,local_code:a.AbaLocalCodigoApp,material_code:a.AbaMaterialCodigoApp,work_front:a.AbaFrenteTrabalhoDescricao,meter_fields:{km:bit(a.AbaMedKm),engine:bit(a.AbaMedMot),elevator:bit(a.AbaMedEle)},readings,recorder_start:a.AbaRegistradoraInicial,recorder_end:a.AbaRegistradoraFinal}};
 }
 if(r.EnvTipo==='checklist'){
  const c=await one(db,'SELECT c.*,f."FroCodApp" FROM app."CHECKLISTS" c JOIN app."FROTAS" f ON f."FroId"=c."FroId" WHERE c."ChkId"=$1',[id]);
  const answers=await rows(db,'SELECT * FROM app."CHECKLIST_RESPOSTAS" WHERE "ChkId"=$1 ORDER BY "CreOrdem"',[id]),resolutions=await rows(db,'SELECT * FROM app."CHECKLIST_PROVIDENCIAS" WHERE "ChkId"=$1',[id]);
  return {...result,captured_at:c.ChkCapturadoEm,operator:c.ChkOperadorNome,fleet_code:c.FroCodApp,data:{fleet_code:c.FroCodApp,template_version:c.CmoVersao,answers:answers.map(a=>({question_id:a.CrePerguntaId,status:a.CreSituacao,text:a.CrePerguntaTexto})),resolutions:Object.fromEntries(resolutions.map(p=>[p.CprPerguntaChave,{notes:p.CprObservacoes,operator:p.CprResponsavelNome,resolvedAt:p.CprResolvidoEm}]))}};
 }
 const m=await one(db,'SELECT m.*,f."FroCodApp" FROM app."MOVIMENTOS" m LEFT JOIN app."FROTAS" f ON f."FroId"=m."FroId" WHERE m."MovId"=$1',[id]);
 return {...result,captured_at:m.MovCapturadoEm,operator:m.MovOperadorNome,fleet_code:m.FroCodApp,removal_reason:m.MovMotivoRemocao,data:{fleet_code:m.FroCodApp,local_code:m.MovLocalCodigoApp,material_code:m.MovMaterialCodigoApp,destination_code:m.MovDestinoCodigoApp,notes:m.MovObservacoes,recorder_start:m.MovRegistradoraInicial,recorder_end:m.MovRegistradoraFinal,liters:m.MovLitrosTransferidos,has_photo:bit(m.MovTemFoto)}};
}
async function submit(db,body,u){
 if(!uuid(body.submission_id)||!['refuel','transfer','checklist','occurrence'].includes(body.kind)||!body.data||Array.isArray(body.data))fail(422,'VALIDATION_ERROR');
 timestamp(body.captured_at);if(!u.permissions[body.kind])fail(403,'FORBIDDEN');
 await db.query('SELECT pg_advisory_xact_lock(hashtext($1))',[u.id+':'+body.submission_id]);
 const digest=sha(JSON.stringify(canonical(body))),old=await one(db,'SELECT * FROM private."ENVIOS_RECIBOS" WHERE "UsuId"=$1 AND "EnvComandoId"=$2',[u.id,body.submission_id]);
 if(old){if(!old.EnvComandoDigest.equals(digest))fail(409,'IDEMPOTENCY_CONFLICT');return receipt(db,old,true);}
 const d=body.data,kind=body.kind,id=randomUUID(),captured=body.captured_at,now=new Date().toISOString();
 if(d.photo)fail(503,'S3_NOT_CONFIGURED');
 const f=d.fleet_code?await one(db,'SELECT * FROM app."FROTAS" WHERE "FroCodApp"=$1 FOR UPDATE',[d.fleet_code]):null;
 if((['refuel','checklist'].includes(kind)||d.fleet_code)&&(!f||!bit(f.FroAtivo)))fail(422,'VALIDATION_ERROR');
 const l=d.local_code&&d.material_code?await one(db,'SELECT * FROM app."LOCAIS_MATERIAIS" WHERE "LomLocalCodigoApp"=$1 AND "LomMaterialCodigoApp"=$2 FOR UPDATE',[d.local_code,d.material_code]):null;
 if(['refuel','transfer'].includes(kind)&&!l)fail(422,'VALIDATION_ERROR');
 if(kind==='occurrence'&&(d.local_code||d.material_code)&&!l)fail(422,'VALIDATION_ERROR');
 let start=null,end=null,liters=null;
 if(kind==='transfer'||kind==='refuel'&&d.mode==='recorder'){
  start=decimal(d.recorder_start);end=decimal(d.recorder_end);if(scaled(end)<=scaled(start))fail(422,'VALIDATION_ERROR');
  if(l.LomRegistradoraConferida!==null&&scaled(start)!==scaled(l.LomRegistradoraConferida))fail(409,'VERSION_CONFLICT');
  liters=unscaled(scaled(end)-scaled(start));
 }
 if(kind==='refuel'){
  if(!['manual','recorder'].includes(d.mode)||typeof d.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d.date))fail(422,'VALIDATION_ERROR');
  const date=new Date(d.date+'T12:00:00Z');if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==d.date)fail(422,'VALIDATION_ERROR');
  const cfg=await one(db,'SELECT * FROM app."CONFIGURACOES" WHERE "CfgId"=$1',['capture']);
  if(!bit(cfg.CfgPermiteDataFutura)&&d.date>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'}).format(new Date()))fail(422,'FUTURE_DATE');
  const amount=decimal(d.liters);if(scaled(amount)<=0n)fail(422,'VALIDATION_ERROR');if(liters&&scaled(amount)!==scaled(liters))fail(422,'VALIDATION_ERROR');liters=amount;
  const measured={};
  for(const [key,col] of Object.entries({km:'FroMedKm',engine:'FroMedMot',elevator:'FroMedEle'})){
   if(d.meter_fields?.[key]!==bit(f[col]))fail(422,'VALIDATION_ERROR');
   if(bit(f[col])){measured[key]=decimal(d.readings?.[key]);if(key==='km'&&scaled(measured[key])%100000000n!==0n)fail(422,'VALIDATION_ERROR');}
  }
  for(const [key,col] of Object.entries({km:'FroRefKm',engine:'FroRefMot',elevator:'FroRefEle'}))if(bit(cfg.CfgConfereMedidores)&&f[col]!==null&&measured[key]!==undefined&&scaled(measured[key])<scaled(f[col]))fail(409,'METER_REGRESSION');
  await insert(db,'app."ABASTECIMENTOS"',{AbaId:id,FroId:f.FroId,AbaData:d.date,AbaOperadorNome:u.name,UsuId:u.id,AbaHorimetroMotor:measured.engine??null,AbaHorimetroElevador:measured.elevator??null,AbaQuilometragem:measured.km??null,AbaLitros:liters,AbaCapturadoEm:captured,AbaLocalCodigoApp:d.local_code,AbaMaterialCodigoApp:d.material_code,AbaRegistradoraInicial:start,AbaRegistradoraFinal:end,AbaTanqueLitrosNaCaptura:f.FroTanqueLitros,AbaModoAbastecimento:d.mode,AbaFrenteTrabalhoDescricao:d.work_front===undefined?null:text(d.work_front,120),AbaMedExiste:1,AbaMedKm:+bit(f.FroMedKm),AbaMedMot:+bit(f.FroMedMot),AbaMedEle:+bit(f.FroMedEle),AbaAntExiste:f.FroRefExiste,AbaAntKm:f.FroRefKm,AbaAntMot:f.FroRefMot,AbaAntEle:f.FroRefEle,AbaAntDat:f.FroRefDat});
  await db.query('UPDATE app."FROTAS" SET "FroRefExiste"=1,"FroRefKm"=COALESCE($1,"FroRefKm"),"FroRefMot"=COALESCE($2,"FroRefMot"),"FroRefEle"=COALESCE($3,"FroRefEle"),"FroRefDat"=$4,"FroRefOri"=$5 WHERE "FroId"=$6',[measured.km??null,measured.engine??null,measured.elevator??null,captured,'app-beta',f.FroId]);
 }else if(kind==='checklist'){
  if(!Number.isSafeInteger(d.template_version)||!Array.isArray(d.answers)||!d.answers.length||new Set(d.answers.map(a=>a.question_id)).size!==d.answers.length)fail(422,'VALIDATION_ERROR');
  const questions=await rows(db,'SELECT * FROM app."CHECKLIST_PERGUNTAS" WHERE "FroId"=$1 AND "CmoVersao"=$2 ORDER BY "CpeOrdem"',[f.FroId,d.template_version]);
  if(!questions.length||questions.length!==d.answers.length)fail(422,'VALIDATION_ERROR');
  const states=[];
  for(const a of d.answers){const status=checklistStatus(a.status);if(!questions.some(q=>q.CpePerguntaId===a.question_id)||!['PERFEITO','ATENCAO','CRITICO'].includes(status))fail(422,'VALIDATION_ERROR');states.push(status);}
  await insert(db,'app."CHECKLISTS"',{ChkId:id,FroId:f.FroId,CmoVersao:d.template_version,UsuId:u.id,ChkOperadorNome:u.name,ChkCapturadoEm:captured,ChkClassificacao:states.includes('CRITICO')?'CRITICO':states.includes('ATENCAO')?'ATENCAO':'PERFEITO',ChkRespostasInformadas:1,ChkProvidenciasInformadas:0});
  for(let i=0;i<questions.length;i++){const question=questions[i],answer=d.answers.find(a=>a.question_id===question.CpePerguntaId);await insert(db,'app."CHECKLIST_RESPOSTAS"',{ChkId:id,CreOrdem:i,CrePerguntaId:question.CpePerguntaId,CrePerguntaTexto:question.CpeTexto,CreSituacao:checklistStatus(answer.status)});}
 }else{
  if(kind==='transfer'){
   const destination=text(d.destination_code,30);if(destination===d.local_code||!await one(db,'SELECT 1 FROM app."LOCAIS_MATERIAIS" WHERE "LomLocalCodigoApp"=$1 AND "LomMaterialCodigoApp"=$2',[destination,d.material_code]))fail(422,'VALIDATION_ERROR');
  }
  await insert(db,'app."MOVIMENTOS"',{MovId:id,UsuId:u.id,MovOperadorNome:u.name,MovTipo:kind,MovLocalCodigoApp:d.local_code??null,MovMaterialCodigoApp:d.material_code??null,MovDestinoCodigoApp:kind==='transfer'?d.destination_code:null,MovObservacoes:kind==='occurrence'?text(d.notes,2000):null,MovCapturadoEm:captured,MovRegistradoraInicial:start,MovRegistradoraFinal:end,MovLitrosTransferidos:liters,FroId:f?.FroId??null});
 }
 if(end!==null)await db.query('UPDATE app."LOCAIS_MATERIAIS" SET "LomRegistradoraLeitura"=$1,"LomAtualizadoEm"=private.now7() WHERE "LomLocalCodigoApp"=$2 AND "LomMaterialCodigoApp"=$3',[end,d.local_code,d.material_code]);
 await insert(db,'private."ENVIOS_RECIBOS"',{UsuId:u.id,EnvComandoId:body.submission_id,EnvOperacaoId:id,EnvTipo:kind,EnvNormalizacaoVersao:1,EnvComandoDigest:digest,EnvRecebidoEm:now,EnvAvisosInformados:1});
 await insert(db,'private."REGISTROS_AUDITORIA"',{AudRegistroId:id,AudTipo:kind,AudAcao:'submit',AudAutorId:u.id,AudAutorNome:u.name});
 return receipt(db,{UsuId:u.id,EnvComandoId:body.submission_id,EnvOperacaoId:id,EnvTipo:kind,EnvRecebidoEm:now});
}
export function createHandler({pool}){
 return async function handle(request){
  const requestId=randomUUID(),origin=request.headers.get('origin'),cors={};
  if(origin){if(!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)&&origin!=='https://abencoada-agricola.github.io')return Response.json({error:{code:'FORBIDDEN'},request_id:requestId},{status:403});Object.assign(cors,{'Access-Control-Allow-Origin':origin,Vary:'Origin','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET,POST,PUT,PATCH,OPTIONS'});}
  const response=(body,status=200)=>new Response(status===204?null:JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(status===429?{'Retry-After':'60'}:{})}});
  if(request.method==='OPTIONS')return response(null,204);
  let db;
  try{
   const url=new URL(request.url),path=url.pathname.replace(/^\/(?:functions\/v1\/)?abencoada-beta-api(?=\/|$)/,''),method=request.method;
   if(['/health','/health/live'].includes(path))return response({environment:'beta-supabase',version:'api-v1'});
   let body={};if(['POST','PUT','PATCH'].includes(method)){
    const reader=request.body?.getReader(),chunks=[];let size=0;
    if(reader)for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>12*1024*1024){await reader.cancel();fail(413,'PAYLOAD_TOO_LARGE');}chunks.push(value);}
    const raw=Buffer.concat(chunks.map(c=>Buffer.from(c))).toString('utf8');try{body=raw?JSON.parse(raw):{};}catch{fail(400,'INVALID_JSON');}
    if(!body||typeof body!=='object'||Array.isArray(body))fail(400,'INVALID_JSON');
   }
   db=await pool.connect();await db.query('BEGIN');await db.query("SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='15s'");
   const done=async(data,status=200)=>{await db.query('COMMIT');return response(data,status);};
   if(path==='/health/ready'){await db.query('SELECT 1 FROM app."CONFIGURACOES" LIMIT 1');return await done({ready:true});}
   if(path==='/api/v1/auth/login'&&method==='POST'){
    const login=text(body.username,30).toLowerCase();if(typeof body.password!=='string'||!body.password.length||body.password.length>200)fail(422,'VALIDATION_ERROR');
    for(const bucket of ['login:'+login,'ip:'+(request.headers.get('x-forwarded-for')?.split(',')[0]||'unknown')]){
     const key=sha(bucket).toString('hex');await db.query('INSERT INTO private."TENTATIVAS_LOGIN" ("TlgChaveControle","TlgJanelaInicioEm","TlgTentativas") VALUES($1,private.now7(),1) ON CONFLICT ("TlgChaveControle") DO UPDATE SET "TlgTentativas"=CASE WHEN private."TENTATIVAS_LOGIN"."TlgJanelaInicioEm"::timestamptz<now()-interval \'1 minute\' THEN 1 ELSE private."TENTATIVAS_LOGIN"."TlgTentativas"+1 END,"TlgJanelaInicioEm"=CASE WHEN private."TENTATIVAS_LOGIN"."TlgJanelaInicioEm"::timestamptz<now()-interval \'1 minute\' THEN private.now7() ELSE private."TENTATIVAS_LOGIN"."TlgJanelaInicioEm" END',[key]);
     const state=await one(db,'SELECT "TlgTentativas" FROM private."TENTATIVAS_LOGIN" WHERE "TlgChaveControle"=$1',[key]);if(state.TlgTentativas>15)return await done({error:{code:'RATE_LIMIT'},request_id:requestId},429);
    }
    const account=await one(db,usersSql+' WHERE p."PrfLogin"=$1',[login]);
    if(!passwordMatches(body.password,account?.UsuSenhaHash))return await done({error:{code:'INVALID_CREDENTIALS'},request_id:requestId},401);
    const token=randomBytes(32).toString('base64url'),expires=new Date(Date.now()+12*3600000).toISOString();
    await insert(db,'app_auth."SESSOES"',{SesTokenHash:sha(token).toString('hex'),UsuId:account.UsuId,SesExpiraEm:expires});return await done({token,expires_at:expires,user:publicUser(account),password_change_required:bit(account.UsuTrocaSenhaObrigatoria)});
   }
   const token=request.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];if(!token)fail(401,'UNAUTHENTICATED');
   let account=await one(db,usersSql+' JOIN app_auth."SESSOES" s ON s."UsuId"=u."UsuId" WHERE s."SesTokenHash"=$1 AND s."SesExpiraEm"::timestamptz>now()',[sha(token).toString('hex')]);
   let device=false;
   if(!account){account=await one(db,usersSql+' JOIN private."DISPOSITIVOS" d ON d."UsuId"=u."UsuId" WHERE d."DisTokenHash"=$1 AND d."DisExpiraEm"::timestamptz>now()',[sha(token)]);device=!!account;}
   if(!account)fail(401,'UNAUTHENTICATED');if(device&&!(path==='/api/v1/operations'&&method==='POST'||/^\/api\/v1\/submissions\//.test(path)&&method==='GET'))fail(403,'FORBIDDEN');
   const u=publicUser(account),admin=()=>{if(u.role!=='admin')fail(403,'FORBIDDEN');};
   if(path==='/api/v1/auth/logout'&&method==='POST'){await db.query('DELETE FROM app_auth."SESSOES" WHERE "SesTokenHash"=$1',[sha(token).toString('hex')]);await db.query('DELETE FROM private."DISPOSITIVOS" WHERE "UsuId"=$1',[u.id]);return await done(null,204);}
   if(path==='/api/v1/auth/password'&&method==='PUT'){
    if(typeof body.current_password!=='string'||typeof body.new_password!=='string'||body.new_password.length<10||body.new_password.length>200)fail(422,'VALIDATION_ERROR');
    if(!passwordMatches(body.current_password,account.UsuSenhaHash))fail(401,'INVALID_CREDENTIALS');
    await db.query('UPDATE app_auth."USUARIOS" SET "UsuSenhaHash"=$1,"UsuTrocaSenhaObrigatoria"=0,"UsuSenhaTemporariaExpiraEm"=NULL WHERE "UsuId"=$2',[passwordHash(body.new_password),u.id]);await db.query('DELETE FROM app_auth."SESSOES" WHERE "UsuId"=$1',[u.id]);await db.query('DELETE FROM private."DISPOSITIVOS" WHERE "UsuId"=$1',[u.id]);return await done(null,204);
   }
   if(path==='/api/v1/bootstrap'&&method==='GET')return await done(await bootstrap(db,u));
   if(path==='/api/v1/devices'&&method==='POST'){
    if(!uuid(body.device_id))fail(422,'VALIDATION_ERROR');const lease=randomBytes(32).toString('base64url'),expires=new Date(Date.now()+30*86400000).toISOString();
    await db.query('INSERT INTO private."DISPOSITIVOS" ("UsuId","DisDispositivoId","DisEmail","DisTokenHash","DisExpiraEm") VALUES($1,$2,$3,$4,$5) ON CONFLICT ("UsuId","DisDispositivoId") DO UPDATE SET "DisTokenHash"=EXCLUDED."DisTokenHash","DisExpiraEm"=EXCLUDED."DisExpiraEm"',[u.id,body.device_id,account.UsuEmail,sha(lease),expires]);return await done({device_id:body.device_id,token:lease,expires_at:expires},201);
   }
   if(path==='/api/v1/operations'&&method==='POST')return await done(await submit(db,body,u),201);
   if(path==='/api/v1/operations'&&method==='GET'){
    const offset=Number(url.searchParams.get('cursor')||0),limit=Math.min(Number(url.searchParams.get('limit')||200),200),state=url.searchParams.get('state')||'active',kind=url.searchParams.get('kind');
    if(!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(limit)||limit<1||!['active','removed'].includes(state)||kind&&!['refuel','transfer','checklist','occurrence'].includes(kind))fail(422,'VALIDATION_ERROR');
    const records=await rows(db,'SELECT * FROM private."ENVIOS_RECIBOS" WHERE ($1::boolean OR "UsuId"=$2) AND ($3::text IS NULL OR "EnvTipo"=$3) ORDER BY "EnvRecebidoEm"::timestamptz DESC,"EnvOperacaoId"',[u.role==='admin',u.id,kind]);
    const items=[];for(const record of records){const item=await detail(db,record);if(item.state===state)items.push(item);}
    return await done({items:items.slice(offset,offset+limit),next_cursor:items.length>offset+limit?String(offset+limit):null});
   }
   let match=path.match(/^\/api\/v1\/submissions\/([^/]+)$/);
   if(match&&method==='GET'){if(!uuid(match[1]))fail(404,'NOT_FOUND');const r=await one(db,'SELECT * FROM private."ENVIOS_RECIBOS" WHERE "UsuId"=$1 AND "EnvComandoId"=$2',[u.id,match[1]]);if(!r)fail(404,'NOT_FOUND');return await done(await receipt(db,r,true));}
   match=path.match(/^\/api\/v1\/operations\/([^/]+)(?:\/(photo|remove|restore))?$/);
   if(match){
    if(!uuid(match[1]))fail(404,'NOT_FOUND');const r=await one(db,'SELECT * FROM private."ENVIOS_RECIBOS" WHERE "EnvOperacaoId"=$1 AND ($2::boolean OR "UsuId"=$3)',[match[1],u.role==='admin',u.id]);if(!r)fail(404,'NOT_FOUND');
    if(!match[2]&&method==='GET')return await done(await detail(db,r));
    if(match[2]==='photo')fail(404,'PHOTO_NOT_FOUND');
    if(['remove','restore'].includes(match[2])&&method==='POST'){
     admin();if(r.EnvTipo==='checklist')fail(422,'VALIDATION_ERROR');const remove=match[2]==='remove',reason=remove?text(body.reason,1000):null,prefix=r.EnvTipo==='refuel'?'Aba':'Mov',table=r.EnvTipo==='refuel'?'ABASTECIMENTOS':'MOVIMENTOS';
     await db.query('UPDATE app.'+q(table)+' SET '+q(prefix+'RemovidoEm')+'=$1,'+q(prefix+'RemovidoPorId')+'=$2,'+q(prefix+'RemovidoPorNome')+'=$3,'+q(prefix+'MotivoRemocao')+'=$4 WHERE '+q(prefix+'Id')+'=$5',[remove?new Date().toISOString():null,remove?u.id:null,remove?u.name:null,reason,r.EnvOperacaoId]);
     await insert(db,'private."REGISTROS_AUDITORIA"',{AudRegistroId:r.EnvOperacaoId,AudTipo:r.EnvTipo,AudAcao:match[2],AudMotivo:reason,AudAutorId:u.id,AudAutorNome:u.name});return await done(null,204);
    }
   }
   if(path==='/api/v1/members'&&method==='GET'){admin();return await done({items:(await rows(db,usersSql)).map(publicUser),next_cursor:null});}
   match=path.match(/^\/api\/v1\/members\/([^/]+)$/);
   if(match&&method==='PATCH'){
    admin();if(!uuid(match[1])||!['admin','operator'].includes(body.role)||!['refuel','transfer','checklist','occurrence'].every(k=>typeof body.permissions?.[k]==='boolean'))fail(422,'VALIDATION_ERROR');if(match[1]===u.id&&body.role!=='admin')fail(409,'LAST_ADMIN');
    const target=await one(db,usersSql+' WHERE u."UsuId"=$1',[match[1]]);if(!target)fail(404,'NOT_FOUND');
    await db.query('UPDATE app."USUARIOS_PERFIS" SET "PrfPerfil"=$1,"PrfPermiteAbastecimento"=$2,"PrfPermiteTransferencia"=$3,"PrfPermiteChecklist"=$4,"PrfPermiteOcorrencia"=$5 WHERE "PrfEmail"=$6',[body.role,+body.permissions.refuel,+body.permissions.transfer,+body.permissions.checklist,+body.permissions.occurrence,target.UsuEmail]);
    await insert(db,'private."USUARIOS_ACESSOS_AUDITORIA"',{AuaEmail:target.UsuEmail,AuaAutorId:u.id,AuaAutorNome:u.name,AuaAntExiste:1,AuaAntId:target.UsuId,AuaAntPerfil:target.PrfPerfil,AuaAntPermExiste:1,AuaAntPermAbas:target.PrfPermiteAbastecimento,AuaAntPermTrans:target.PrfPermiteTransferencia,AuaAntPermChk:target.PrfPermiteChecklist,AuaAntPermOcor:target.PrfPermiteOcorrencia,AuaPosExiste:1,AuaPosId:target.UsuId,AuaPosPerfil:body.role,AuaPosPermExiste:1,AuaPosPermAbas:+body.permissions.refuel,AuaPosPermTrans:+body.permissions.transfer,AuaPosPermChk:+body.permissions.checklist,AuaPosPermOcor:+body.permissions.occurrence});return await done(null,204);
   }
   if(path==='/api/v1/rules'&&method==='PUT'){admin();if(typeof body.allow_future_date!=='boolean')fail(422,'VALIDATION_ERROR');await db.query('UPDATE app."CONFIGURACOES" SET "CfgPermiteDataFutura"=$1 WHERE "CfgId"=$2',[+body.allow_future_date,'capture']);return await done(null,204);}
   match=path.match(/^\/api\/v1\/fleets\/([^/]+)\/checklist-templates$/);
   if(match&&method==='POST'){
    admin();const f=await one(db,'SELECT * FROM app."FROTAS" WHERE "FroCodApp"=$1 FOR UPDATE',[decodeURIComponent(match[1])]);if(!f)fail(404,'NOT_FOUND');
    if(!Array.isArray(body.questions)||!body.questions.length||body.questions.length>50||!Number.isSafeInteger(body.expected_version))fail(422,'VALIDATION_ERROR');
    const current=(await one(db,'SELECT COALESCE(max("CmoVersao"),0)::int AS version FROM app."CHECKLIST_MODELOS" WHERE "FroId"=$1',[f.FroId])).version;if(current!==body.expected_version)fail(409,'VERSION_CONFLICT');
    const version=current+1;await insert(db,'app."CHECKLIST_MODELOS"',{FroId:f.FroId,CmoVersao:version,CmoCriadorId:u.id,CmoPerguntasInformadas:1});
    for(let i=0;i<body.questions.length;i++)await insert(db,'app."CHECKLIST_PERGUNTAS"',{FroId:f.FroId,CmoVersao:version,CpeOrdem:i,CpePerguntaId:randomUUID(),CpeTexto:text(body.questions[i].text,1000)});return await done({version},201);
   }
   match=path.match(/^\/api\/v1\/checklists\/([^/]+)\/resolutions$/);
   if(match&&method==='POST'){
    admin();if(!uuid(match[1])||!uuid(body.question_id))fail(422,'VALIDATION_ERROR');const notes=text(body.notes,1000),answer=await one(db,'SELECT * FROM app."CHECKLIST_RESPOSTAS" WHERE "ChkId"=$1 AND "CrePerguntaId"=$2',[match[1],body.question_id]);if(!answer)fail(404,'NOT_FOUND');
    await db.query('INSERT INTO app."CHECKLIST_PROVIDENCIAS" ("ChkId","CprPerguntaChave","CprObservacoes","CprResponsavelNome","CprResponsavelId","CprResolvidoEm") VALUES($1,$2,$3,$4,$5,private.now7()) ON CONFLICT ("ChkId","CprPerguntaChave") DO UPDATE SET "CprObservacoes"=EXCLUDED."CprObservacoes","CprResponsavelNome"=EXCLUDED."CprResponsavelNome","CprResponsavelId"=EXCLUDED."CprResponsavelId","CprResolvidoEm"=EXCLUDED."CprResolvidoEm"',[match[1],body.question_id,notes,u.name,u.id]);await db.query('UPDATE app."CHECKLISTS" SET "ChkProvidenciasInformadas"=1 WHERE "ChkId"=$1',[match[1]]);
    await insert(db,'private."REGISTROS_AUDITORIA"',{AudRegistroId:match[1],AudTipo:'checklist',AudAcao:'resolve',AudAutorId:u.id,AudAutorNome:u.name});return await done(null,204);
   }
   fail(404,'NOT_FOUND');
  }catch(error){if(db)await db.query('ROLLBACK').catch(()=>{});const status=error.status||(['23502','23503','23505','23514','22001','22P02','22007','22008'].includes(error.code)?422:500);return response({error:{code:error.status?error.code:status===422?'VALIDATION_ERROR':'INTERNAL_ERROR',fields:[]},request_id:requestId},status);}
  finally{await db?.release();}
 };
}
