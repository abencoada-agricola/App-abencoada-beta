// Small, explicit projection of source cadastres. No operational records or credentials.
export const sampleModel = {
 MODELO: {max:10, keys:['ModCod'], columns:{ModCod:'smallint!',ModDes:'char(30)!'}},
 FROTAS: {max:10, keys:['Empcod','FroCod'], columns:{Empcod:'smallint!',FroCod:'int!',ModCod:'smallint',FroFilCod:'smallint',FroSta:'smallint',FroTip:'char(1)'}},
 UNIDAD: {max:8, keys:['UniCod'], columns:{UniCod:'char(2)!',UniDes:'char(15)'}},
 MATERI: {max:8, keys:['MatCod'], columns:{MatCod:'int!',MatDes:'char(70)',UniCod:'char(2)',MatSta:'smallint'}},
 LOCEST: {max:5, keys:['Empcod','FilCod','LocCod'], columns:{Empcod:'smallint!',FilCod:'smallint!',LocCod:'smallint!',LocDes:'char(40)!',LocSta:'smallint'}},
 LOCSER: {max:5, keys:['LseCod'], columns:{LseCod:'int!',LseDes:'char(35)'}}
};

export function validateSample(sample){
 if(sample.source!=='GMAIS_ABENCOADA'||sample.company!==2)throw Error('Origem ou empresa inesperada.');
 if(!Number.isFinite(Date.parse(sample.capturedAt))||Math.abs(Date.now()-Date.parse(sample.capturedAt))>86400000)throw Error('Amostra expirada.');
 if(JSON.stringify(Object.keys(sample.tables).sort())!==JSON.stringify(Object.keys(sampleModel).sort()))throw Error('Conjunto de tabelas inválido.');
 for(const [name,model] of Object.entries(sampleModel)){
  const rows=sample.tables[name];
  if(!Array.isArray(rows)||rows.length>model.max)throw Error('Limite de amostra excedido: '+name);
  const keys=new Set();
  for(const row of rows){
   if(JSON.stringify(Object.keys(row).sort())!==JSON.stringify(Object.keys(model.columns).sort()))throw Error('Campos inesperados: '+name);
   for(const [column,rawType] of Object.entries(model.columns)){
    const value=row[column],type=rawType.replace('!','');
    if(value===null){if(rawType.endsWith('!'))throw Error('Campo obrigatório: '+column);continue;}
    if(type==='int'||type==='smallint'){
     const min=type==='int'?-2147483648:-32768,max=type==='int'?2147483647:32767;
     if(!Number.isInteger(value)||value<min||value>max)throw Error('Inteiro inválido: '+column);
    }else{
     const length=Number(type.match(/\d+/)[0]);
     if(typeof value!=='string'||value.length>length)throw Error('Texto inválido: '+column);
    }
   }
   if('Empcod' in row&&row.Empcod!==sample.company)throw Error('Empresa fora do escopo.');
   const key=JSON.stringify(model.keys.map(k=>row[k]));
   if(keys.has(key))throw Error('Chave duplicada: '+name);keys.add(key);
  }
 }
 if(!sample.tables.FROTAS.length||!sample.tables.MATERI.length)throw Error('Amostra sem frotas ou combustíveis.');
 for(const row of sample.tables.FROTAS)if(row.ModCod!==null&&!sample.tables.MODELO.some(m=>m.ModCod===row.ModCod))throw Error('Modelo ausente.');
 for(const row of sample.tables.MATERI)if(row.UniCod!==null&&!sample.tables.UNIDAD.some(u=>u.UniCod===row.UniCod))throw Error('Unidade ausente.');
 return Object.fromEntries(Object.entries(sample.tables).map(([name,rows])=>[name,rows.length]));
}
