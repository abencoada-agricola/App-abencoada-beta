import pg from 'pg';
import {spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
export const project=JSON.parse(await readFile(new URL('../project.json',import.meta.url),'utf8'));
export async function connect(){
 if(project.ref!=='fshzxkgikiheluorcubr'||project.name!=='app-abencoada-beta')throw Error('Projeto beta não confirmado.');
 const path=fileURLToPath(new URL('../../beta-local/private/supabase-db.credential.xml',import.meta.url)).replaceAll("'","''");
 const result=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',`$ErrorActionPreference='Stop';$credential=Import-Clixml -LiteralPath '${path}';@{password=$credential.GetNetworkCredential().Password;username=$credential.UserName}|ConvertTo-Json -Compress`],{encoding:'utf8',windowsHide:true});
 if(result.status!==0)throw Error('Credencial PostgreSQL local indisponível.');
 const credential=JSON.parse(result.stdout.replace(/^\uFEFF/,''));
 if(credential.username!==project.databaseUser)throw Error('Credencial pertence a outro projeto.');
 const ca=await readFile(new URL('../certificates/prod-ca-2021.crt',import.meta.url),'utf8');
 const client=new pg.Client({host:project.databaseHost,port:project.databasePort,user:project.databaseUser,database:project.databaseName,password:credential.password,ssl:{rejectUnauthorized:true,ca},connectionTimeoutMillis:12000});
 await client.connect();return client;
}
