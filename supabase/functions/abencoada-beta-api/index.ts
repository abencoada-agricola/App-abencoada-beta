import pg from 'npm:pg@8.23.1';
import {createHandler} from '../../api/handler.mjs';
import {databaseCA} from '../../api/ca.mjs';
if(Deno.env.get('SUPABASE_URL')!=='https://fshzxkgikiheluorcubr.supabase.co')throw Error('Wrong beta project');
const pool=new pg.Pool({connectionString:Deno.env.get('SUPABASE_DB_URL'),max:3,idleTimeoutMillis:15000,connectionTimeoutMillis:12000,ssl:{rejectUnauthorized:true,ca:databaseCA}});
pool.on('error',()=>console.error('Beta database connection unavailable'));
Deno.serve(createHandler({pool}));
