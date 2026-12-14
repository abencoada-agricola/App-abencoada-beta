import {randomBytes,scryptSync,randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {query} from './database.mjs';
const existing=await query('SELECT UsuId FROM dbo.BETA_USUARIOS WHERE UsuLogin=@login',{login:'beta'});
if(existing.length){console.log('Ambiente beta existente preservado; senha e registros mantidos.');process.exit(0)}
const password=randomBytes(15).toString('base64url'),salt=randomBytes(24).toString('hex'),hash=scryptSync(password,salt,64).toString('hex');
await mkdir(new URL('./private/',import.meta.url),{recursive:true});
// Save the new credentials before inserting the account; never print the password in logs.
await writeFile(new URL('./private/acesso.txt',import.meta.url),'Ambiente local fictício\nPainel: http://127.0.0.1:4788\nUsuário: beta\nSenha: '+password+'\n',{flag:'wx'});
await query('INSERT dbo.BETA_USUARIOS VALUES(@id,@login,@name,@role,@salt,@hash,1,1,1,1)',{id:randomUUID(),login:'beta',name:'ADMINISTRADOR BETA FICTÍCIO',role:'admin',salt,hash});
console.log('Conta fictícia criada. Credenciais somente em beta-local/private/acesso.txt (fora do Git).');
