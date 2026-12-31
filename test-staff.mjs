import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFile} from 'node:fs/promises';
import {onRequest,validate} from './functions/api/staff/[[path]].js';
import {summarize,amountCents} from './staff-math.js';
const sql=new DatabaseSync(':memory:');sql.exec(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
function prepare(q){let a=[];return {bind(...b){a=b;return this},async first(){return sql.prepare(q).get(...a)},async all(){return {results:sql.prepare(q).all(...a)}},async run(){return {meta:{changes:Number(sql.prepare(q).run(...a).changes)}}}}}
const env={STAFF_PASSWORD:'test-password-not-for-production-12345',STAFF_DB:{prepare,async batch(stmts){sql.exec('BEGIN');try{const r=await Promise.all(stmts.map(s=>s.run()));sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e;}}}};
let auth='';
async function call(path,method='GET',payload,origin='https://framework.direct',ip='test'){
 const h={Origin:origin,'CF-Connecting-IP':ip};if(auth)h.Cookie=auth;if(payload)h['Content-Type']='application/json';
 const req=new Request('https://framework.direct/api/staff/'+path,{method,headers:h,body:payload?JSON.stringify(payload):undefined});
 const response=await onRequest({request:req,env,params:{path:path.split('?')[0].split('/')}});
 return {status:response.status,data:await response.json(),cookie:response.headers.get('Set-Cookie')};
}
assert.equal((await call('ledger')).status,401);
assert.equal((await call('login','POST',{password:env.STAFF_PASSWORD},'https://evil.example')).status,403);
assert.equal((await call('login','POST',{password:'wrong'})).status,401);
const login=await call('login','POST',{password:env.STAFF_PASSWORD});
assert.equal(login.status,200);assert.match(login.cookie,/Secure; HttpOnly; SameSite=Strict/);auth=login.cookie.split(';')[0];
const sample={day:'2027-01-10',customer:'Example Client',category:'Discord bots',description:'Sale',reference:'',kind:'revenue',cents:1000};
assert.equal(validate({...sample,day:'2027-02-30'}),null);
assert.equal((await call('ledger','POST',sample)).status,200);
const expense=await call('ledger','POST',{...sample,kind:'expense',cents:300,description:'Direct costs'});assert.equal(expense.status,200);
assert.equal((await call('ledger','POST',{...sample,kind:'expense',cents:100,customer:'',description:'Hosting'})).status,200);
assert.equal((await call('ledger','POST',{...sample,cents:-200,description:'Refund'})).status,200);
const rows=(await call('ledger?year=2027')).data.entries;
const s=summarize(rows);assert.equal(s.total.net,400);assert.equal(s.customers.find(x=>x.name==='Example Client').net,500);
assert.equal((await call('ledger','PUT',{...sample,id:expense.data.id,kind:'expense',cents:200})).status,200);
assert.equal((await call('ledger?id='+expense.data.id,'DELETE')).status,200);
assert.equal((await call('logout','POST')).status,200);assert.equal((await call('ledger')).status,401);
for(let i=0;i<8;i++)assert.equal((await call('login','POST',{password:'wrong'},undefined,'rate')).status,401);
assert.equal((await call('login','POST',{password:env.STAFF_PASSWORD},undefined,'rate')).status,429);
assert.equal(amountCents('10.01'),1001);assert.equal(amountCents('-0.05'),-5);assert.equal(amountCents('1.333'),null);
console.log('PASS: unauthorized ledger, origin rejection, login/session, CRUD, exact cents, dates, overhead, refunds, customer profit, logout, rate limit.');
