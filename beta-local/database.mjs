import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createInterface} from 'node:readline';
let worker,sequence=0;
const pending=new Map();
function startWorker(){
 if(worker)return worker;
 const child=spawn('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',fileURLToPath(new URL('./sql.ps1',import.meta.url))],{windowsHide:true});
 worker=child;child.unref();for(const stream of [child.stdin,child.stdout,child.stderr])stream.unref?.();
 let error='';child.stderr.setEncoding('utf8');child.stderr.on('data',chunk=>error=(error+chunk).slice(-4000));
 createInterface({input:child.stdout}).on('line',line=>{
  let result;try{result=JSON.parse(line.replace(/^\uFEFF/,''))}catch{return}
  const request=pending.get(result.id);if(!request)return;pending.delete(result.id);clearTimeout(request.timer);
  if(result.error)request.reject(Error(result.error));else request.resolve(result.rows);
 });
 const failed=reason=>{if(worker===child)worker=undefined;for(const request of pending.values()){clearTimeout(request.timer);request.reject(reason)}pending.clear()};
 child.on('error',failed);child.on('exit',code=>failed(Error(error||'SQL beta indisponível ('+code+').')));
 return child;
}
export function query(sql,parameters={}){
 return new Promise((resolve,reject)=>{
  const child=startWorker(),id=++sequence;
  const timer=setTimeout(()=>{pending.delete(id);reject(Error('Tempo de consulta beta excedido.'));child.kill();},45000);
  pending.set(id,{resolve,reject,timer});
  child.stdin.write(JSON.stringify({id,sql,parameters})+'\n',error=>{if(error){clearTimeout(timer);pending.delete(id);reject(error)}});
 });
}
