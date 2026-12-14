import {readFile,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {connect} from './connect.mjs';
import {query as localQuery} from '../../beta-local/database.mjs';
import {passwordHash} from '../api/handler.mjs';
const access=await readFile(new URL('../../beta-local/private/acesso-admin.txt',import.meta.url),'utf8');
const password=access.match(/Senha\s*:\s*(\S+)/i)?.[1];if(!password)throw Error('Senha administrativa local indisponível.');
const local=(await localQuery('SELECT UsuId FROM dbo.BETA_USUARIOS WHERE UsuLogin=@login',{login:'admin'}))[0];if(!local)throw Error('Identidade administrativa local ausente.');
const db=await connect();
try{
 await db.query('BEGIN');await db.query("SELECT pg_advisory_xact_lock(hashtext('abencoada-beta-seed'))");
 const existed=(await db.query('SELECT count(*)::int AS n FROM app."FROTAS"')).rows[0].n;
 if(existed)throw Error('Catálogo operacional já contém dados; não sobrescrever configurações.');
 await db.query('INSERT INTO app_auth."USUARIOS" ("UsuId","UsuEmail","UsuSenhaHash") VALUES($1,$2,$3)',[local.UsuId,'admin@beta.invalid',passwordHash(password)]);
 await db.query('INSERT INTO app."USUARIOS_PERFIS" ("PrfEmail","PrfNome","PrfPerfil","PrfLogin","PrfPermissoesInformadas","PrfPermiteAbastecimento","PrfPermiteTransferencia","PrfPermiteChecklist","PrfPermiteOcorrencia") VALUES($1,$2,$3,$4,1,1,1,1,1)',['admin@beta.invalid','Administrador de Testes','admin','admin']);
 await db.query('INSERT INTO app."CONFIGURACOES" VALUES($1,1,0,1,1)',['capture']);
 const source=(await db.query('SELECT f.*,m."ModDes" FROM gmais_beta."FROTAS" f LEFT JOIN gmais_beta."MODELO" m ON m."ModCod"=f."ModCod" ORDER BY f."FroCod"')).rows;
 const mapping={fleets:[],locations:[],configuration:'Beta-only engine meter and all selected location/material pairs; not ERP rules or stock.'};
 for(const f of source){
  const name=('FROTA '+f.FroCod+' - '+(f.ModDes?.trimEnd()||'MODELO NÃO INFORMADO')).slice(0,50);
  const inserted=(await db.query('INSERT INTO app."FROTAS" ("FroCodApp","FroNome","FroTipo","FroModeloDescricao","FroTeste","FroMedExiste","FroMedKm","FroMedMot","FroMedEle","FroRefExiste","FroTanExiste") VALUES($1,$2,$3,$4,1,1,0,1,0,0,0) RETURNING "FroId"',[String(f.FroCod),name,'Teste',f.ModDes?.trimEnd()||''])).rows[0];
  mapping.fleets.push({Empcod:f.Empcod,FroCod:f.FroCod,FroId:inserted.FroId,FroCodApp:String(f.FroCod)});
  await db.query('INSERT INTO app."CHECKLIST_MODELOS" ("FroId","CmoVersao","CmoCriadorId","CmoPerguntasInformadas") VALUES($1,1,$2,1)',[inserted.FroId,local.UsuId]);
  for(const [i,text] of ['VERIFICAÇÃO GERAL PARA TESTE','CONDIÇÃO DOS MEDIDORES PARA TESTE'].entries())await db.query('INSERT INTO app."CHECKLIST_PERGUNTAS" VALUES($1,1,$2,$3,$4)',[inserted.FroId,i,randomUUID(),text]);
 }
 const materials=(await db.query('SELECT * FROM gmais_beta."MATERI" ORDER BY "MatCod"')).rows,locations=(await db.query('SELECT * FROM gmais_beta."LOCEST" ORDER BY "FilCod","LocCod"')).rows;
 if(new Set(locations.map(l=>l.LocCod)).size!==locations.length)throw Error('Código de local ambíguo entre filiais; exige mapa explícito.');
 for(const m of materials)await db.query('INSERT INTO app."MATERIAIS" VALUES($1,$2)',[String(m.MatCod),m.MatDes?.trimEnd()||'MATERIAL SEM DESCRIÇÃO']);
 for(const l of locations){
  mapping.locations.push({Empcod:l.Empcod,FilCod:l.FilCod,LocCod:l.LocCod,LomLocalCodigoApp:String(l.LocCod)});
  for(const m of materials)await db.query('INSERT INTO app."LOCAIS_MATERIAIS" ("LomLocalCodigoApp","LomMaterialCodigoApp","LomNome","LomMaterialDescricao","LomTeste","LomMedidorSimulado") VALUES($1,$2,$3,$4,1,1)',[String(l.LocCod),String(m.MatCod),l.LocDes.trimEnd(),m.MatDes?.trimEnd()||'MATERIAL SEM DESCRIÇÃO']);
 }
 await writeFile(new URL('../../beta-local/private/gmais-app-mapping.json',import.meta.url),JSON.stringify(mapping,null,2),{mode:0o600});
 await db.query('COMMIT');console.log(JSON.stringify({seeded:true,fleets:source.length,materials:materials.length,locations:locations.length,testPairs:locations.length*materials.length,adminIdentityPreserved:true}));
}catch(error){await db.query('ROLLBACK');console.error('Seed stopped:',error.code||error.message);process.exitCode=1;}finally{await db.end();}
