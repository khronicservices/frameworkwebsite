const enc = new TextEncoder();
const COOKIE = '__Host-fc_staff';
const MAX_AGE = 8 * 3600;
const headers = {'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','Content-Type':'application/json; charset=utf-8','X-Robots-Tag':'noindex'};
const json = (data,status=200,extra={}) => new Response(JSON.stringify(data),{status,headers:{...headers,...extra}});
const hex = bytes => Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const hash = async text => hex(await crypto.subtle.digest('SHA-256',enc.encode(text)));
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
function equal(a,b) {if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
function cookie(value,age=MAX_AGE){return COOKIE+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;}
const fail = (message,status=400) => json({error:message},status);
const text = (v,max) => typeof v==='string'&&v.trim().length<=max?v.trim():null;
function validate(b){
 if(!b||typeof b!=='object')return null;
 const day=text(b.day,10),customer=text(b.customer,120),category=text(b.category,100),description=text(b.description,500),reference=text(b.reference??'',200);
 if(!day||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day||customer===null||!category||!description||reference===null||!['revenue','expense'].includes(b.kind)||!Number.isSafeInteger(b.cents)||b.cents===0||Math.abs(b.cents)>100000000000)return null;
 return {day,customer,category,description,reference,kind:b.kind,cents:b.cents};
}
async function body(req){if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw new Error('Expected JSON');const raw=await req.text();if(raw.length>12000)throw new Error('Too large');return JSON.parse(raw);}
export async function onRequest({request:req,env,params}){
 const password=env.STAFF_PASSWORD,db=env.STAFF_DB, url=new URL(req.url);
 if(!password||password.length<24||!db)return fail('Staff dashboard is not configured. Contact the site owner.',503);
 const path=(params.path||[]).join('/'),method=req.method,now=Math.floor(Date.now()/1000);
 if(!['GET','POST','PUT','DELETE'].includes(method))return fail('Method not allowed',405);
 if(method!=='GET' && req.headers.get('Origin')!==url.origin)return fail('Origin not allowed',403);
 try {
  if(path==='login'&&method==='POST'){
   const ip=req.headers.get('CF-Connecting-IP')||'unknown';
   const bucket=await hash('login:'+ip);
   await db.prepare('DELETE FROM staff_login_limits WHERE reset_at<=?').bind(now).run();
   const count=await db.prepare('INSERT INTO staff_login_limits(bucket,attempts,reset_at) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN reset_at<=? THEN 1 ELSE attempts+1 END, reset_at=CASE WHEN reset_at<=? THEN excluded.reset_at ELSE reset_at END RETURNING attempts').bind(bucket,now+900,now,now).first();
   if(count.attempts>8)return fail('Too many login attempts. Try again in 15 minutes.',429);
   let b;try{b=await body(req)}catch{return fail('Invalid request')}
   if(typeof b.password!=='string'||b.password.length>1024||!equal(await hash(b.password),await hash(password)))return fail('Incorrect password.',401);
   const raw=token(),digest=await hash(password+'\0'+raw);
   await db.batch([db.prepare('DELETE FROM staff_sessions WHERE expires_at<=?').bind(now),db.prepare('INSERT INTO staff_sessions(token_hash,expires_at) VALUES (?,?)').bind(digest,now+MAX_AGE),db.prepare('DELETE FROM staff_login_limits WHERE bucket=?').bind(bucket)]);
   return json({ok:true},200,{'Set-Cookie':cookie(raw)});
  }
  const raw=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
  if(!raw||!(/^[0-9a-f]{64}$/).test(raw))return fail('Sign in required.',401);
  const digest=await hash(password+'\0'+raw);
  if(!await db.prepare('SELECT token_hash FROM staff_sessions WHERE token_hash=? AND expires_at>?').bind(digest,now).first())return fail('Session expired. Sign in again.',401,);
  if(path==='session'&&method==='GET')return json({ok:true});
  if(path==='logout'&&method==='POST'){await db.prepare('DELETE FROM staff_sessions WHERE token_hash=?').bind(digest).run();return json({ok:true},200,{'Set-Cookie':cookie('',0)});}
  if(path==='ledger'&&method==='GET'){
   const year=url.searchParams.get('year')||'all';
   if(year!=='all'&&!/^\d{4}$/.test(year))return fail('Invalid year');
   const query=year==='all'?db.prepare('SELECT * FROM staff_ledger ORDER BY day DESC, updated_at DESC'):db.prepare('SELECT * FROM staff_ledger WHERE day>=? AND day<? ORDER BY day DESC, updated_at DESC').bind(year+'-01-01',String(Number(year)+1)+'-01-01');
   const {results}=await query.all();return json({entries:results});
  }
  if(path==='ledger'&&(method==='POST'||method==='PUT')){
   let b;try{b=await body(req)}catch{return fail('Invalid request')}
   const e=validate(b);if(!e)return fail('Check the date, category, description, and amount.');
   const id=method==='POST'?crypto.randomUUID():b.id;
   if(typeof id!=='string'||!(/^[a-f0-9-]{36}$/).test(id))return fail('Invalid entry');
   const vals=[e.day,e.customer,e.category,e.description,e.kind,e.cents,e.reference,now];
   const result=method==='POST'?await db.prepare('INSERT INTO staff_ledger(day,customer,category,description,kind,cents,reference,updated_at,id) VALUES (?,?,?,?,?,?,?,?,?)').bind(...vals,id).run():await db.prepare('UPDATE staff_ledger SET day=?,customer=?,category=?,description=?,kind=?,cents=?,reference=?,updated_at=? WHERE id=?').bind(...vals,id).run();
   return result.meta.changes?json({ok:true,id}):fail('Entry not found',404);
  }
  if(path==='ledger'&&method==='DELETE'){
   const id=url.searchParams.get('id');if(!id||!(/^[a-f0-9-]{36}$/).test(id))return fail('Invalid entry');
   const r=await db.prepare('DELETE FROM staff_ledger WHERE id=?').bind(id).run();return r.meta.changes?json({ok:true}):fail('Entry not found',404);
  }
  return fail('Not found',404);
 } catch(e){console.error('Staff dashboard error:',e.name);return fail('Database unavailable. Check the dashboard setup.',503);}
}
export {validate};
