import assert from 'node:assert/strict';
import {sampleModel,validateSample} from '../supabase/admin/sample-model.mjs';
const fixture=()=>({source:'GMAIS_ABENCOADA',company:2,capturedAt:new Date().toISOString(),tables:{
 MODELO:[{ModCod:7,ModDes:'MODELO FICTICIO'}],
 FROTAS:[{Empcod:2,FroCod:7,ModCod:7,FroFilCod:null,FroSta:null,FroTip:null}],
 UNIDAD:[{UniCod:'L',UniDes:'LITRO'}],
 MATERI:[{MatCod:7,MatDes:'DIESEL FICTICIO',UniCod:'L',MatSta:null}],
 LOCEST:[],LOCSER:[]
}});
assert.equal(validateSample(fixture()).FROTAS,1);
for(const mutate of [
 s=>s.company=4,
 s=>s.capturedAt='2000-01-01',
 s=>s.tables.FROTAS.push({...s.tables.FROTAS[0]}),
 s=>s.tables.FROTAS[0].Empcod=4,
 s=>s.tables.FROTAS[0].FroCod=2147483648,
 s=>s.tables.FROTAS[0].ModCod=8,
 s=>s.tables.MODELO[0].ModDes='a'.repeat(31),
 s=>s.tables.MATERI[0].password='forbidden',
 s=>s.tables.UNIDAD=[],
 s=>s.tables.FROTAS=Array.from({length:11},(_,i)=>({...s.tables.FROTAS[0],FroCod:i})),
 s=>s.tables.EXTRA=[]
]){const sample=fixture();mutate(sample);assert.throws(()=>validateSample(sample));}
assert.equal(Object.keys(sampleModel).length,6);
console.log('Supabase sample: scope, limits, keys, types and reference validation passed.');
