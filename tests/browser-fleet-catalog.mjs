import assert from 'node:assert/strict';
import {validateBrowserFleets} from '../supabase/admin/use-browser-fleets.mjs';
const fixture=()=>({sourceUrl:'https://gmaisagro.gmais-sistemas.com.br/operacionais/maquinaria/cadastros/frotas',capturedAt:new Date().toISOString(),filter:'Ativas',numberColumn:'Nº',rows:[{empresa:'2',filial:'2',numero:'000007',modelo:'MODELO FICTÍCIO',situacao:'Ativa'}]});
assert.equal(validateBrowserFleets(fixture())[0].numero,'000007');
for(const mutate of [s=>s.rows[0].empresa='7',s=>s.rows[0].situacao='Baixada',s=>s.rows[0].placa='unexpected',s=>s.rows.push({...s.rows[0]}),s=>s.rows=Array.from({length:11},(_,i)=>({...s.rows[0],numero:String(i)})),s=>s.capturedAt='2000-01-01',s=>s.numberColumn='FroId']){const sample=fixture();mutate(sample);assert.throws(()=>validateBrowserFleets(sample));}
console.log('Browser fleet catalog: exact public number, scope, freshness, limits and allowed fields passed.');
