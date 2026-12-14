import {connect} from './connect.mjs';
const db=await connect();
try{console.log(JSON.stringify((await db.query("select current_database() as database, current_user as role, (select count(*)::int from pg_tables where schemaname='public') as public_tables")).rows));}finally{await db.end()}
