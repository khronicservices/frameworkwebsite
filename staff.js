import {money,amountCents,summarize} from './staff-math.js';
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const categories=['Discord bots','Website development','Talent management','Logo design','Brand design','Ready to Use Brands','Hosting','Domains & email','Software & APIs','Payment fees','Contractors','Marketing & design','Other'];
let entries=[],busy=false;
function notice(message=''){ $('notice').textContent=message; }
function showLogin(message=''){entries=[]; $('dashboard').hidden=true;$('login').hidden=false;for(const id of ['entries','customer-rows','chart','customers','revenue','expense','net','margin','entry-count'])$(id).replaceChildren();$('entry-form').reset();$('password').value='';notice(message);}
async function api(path,method='GET',body){
 const response=await fetch('/api/staff/'+path,{method,credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
 let data;try{data=await response.json()}catch{throw Error('Dashboard API unavailable. Check Cloudflare Pages Functions and deployment.')}
 if(!response.ok){if(response.status===401&&path!=='login')showLogin(data.error);throw Error(data.error||'Request failed')}
 return data;
}
function resetForm(){ $('entry-form').reset();$('entry-id').value='';$('day').value=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();$('form-mode').textContent='New entry';$('save-entry').textContent='Add transaction';$('cancel-edit').hidden=true;}
function populateFilters(){
 const y=$('year').value, years=Array.from(new Set([String(new Date().getFullYear()),...entries.map(e=>e.day.slice(0,4))])).sort().reverse();
 $('year').innerHTML='<option value="all">All years</option>'+years.map(v=>'<option>'+esc(v)+'</option>').join('');
 $('year').value=years.includes(y)?y:'all';
 $('customers').innerHTML=Array.from(new Set(entries.map(e=>e.customer).filter(Boolean))).sort().map(x=>'<option value="'+esc(x)+'"></option>').join('');
}
function filtered(){const y=$('year').value,m=$('month').value;return entries.filter(e=>(y==='all'||e.day.slice(0,4)===y)&&(m==='all'||e.day.slice(5,7)===m));}
const mark=n=>n<0?'negative':n>0?'positive':'';
const margin=m=>m===null?'—':m.toFixed(1)+'%';
function render(){
 const rows=filtered(),s=summarize(rows);
 $('revenue').textContent=money(s.total.revenue);$('expense').textContent=money(s.total.expense);$('net').textContent=money(s.total.net);$('net').className=mark(s.total.net);$('margin').textContent=margin(s.total.margin);
 const year=$('year').value;
 let data=s.months;if(year!=='all'){data=months.map((_,i)=>{const key=year+'-'+String(i+1).padStart(2,'0');return s.months.find(x=>x.month===key)||{month:key,revenue:0,expense:0}});}
 const max=Math.max(1,...data.flatMap(x=>[Math.abs(x.revenue),Math.abs(x.expense)]));
 $('chart').innerHTML=data.length?data.map(x=>'<div class="chart-row"><span>'+esc(months[Number(x.month.slice(5))-1]+(year==='all'?' '+x.month.slice(2,4):''))+'</span><div class="bars"><div class="bar" style="width:'+Math.abs(x.revenue)/max*100+'%" title="Revenue '+esc(money(x.revenue))+'"></div><div class="bar expense" style="width:'+Math.abs(x.expense)/max*100+'%" title="Expenses '+esc(money(x.expense))+'"></div></div></div>').join(''):'<p>No transactions in this period.</p>';
 $('customer-rows').innerHTML=s.customers.length?s.customers.map(c=>'<tr><td>'+esc(c.name)+'</td><td>'+money(c.revenue)+'</td><td>'+money(c.expense)+'</td><td class="'+mark(c.net)+'">'+money(c.net)+'</td><td>'+margin(c.margin)+'</td></tr>').join(''):'<tr><td colspan="5">No customer transactions yet.</td></tr>';
 const q=$('search').value.trim().toLowerCase(), visible=rows.filter(e=>[e.customer,e.category,e.description,e.reference,e.day].some(v=>v.toLowerCase().includes(q)));
 $('entry-count').textContent=visible.length+' of '+rows.length+' entries in reporting period';
 $('entries').innerHTML=visible.length?visible.map(e=>'<tr><td>'+esc(e.day)+'</td><td>'+esc(e.customer||'—')+'</td><td>'+esc(e.category)+'<small>'+esc(e.description)+(e.reference?' · '+esc(e.reference):'')+'</small></td><td>'+(e.kind==='revenue'?money(e.cents):'—')+'</td><td>'+(e.kind==='expense'?money(e.cents):'—')+'</td><td><button class="secondary" data-edit="'+esc(e.id)+'">Edit</button><button class="secondary" data-delete="'+esc(e.id)+'">Delete</button></td></tr>').join(''):'<tr><td colspan="6">No matching transactions.</td></tr>';
}
async function load(){const r=await api('ledger');entries=r.entries;populateFilters();render();}
async function unlock(){await load();$('login').hidden=true;$('dashboard').hidden=false;notice();resetForm();}
async function action(fn){if(busy)return;busy=true;try{await fn()}catch(e){notice(e.message)}finally{busy=false}}
$('login-form').onsubmit=e=>{e.preventDefault();action(async()=>{const pw=$('password').value;$('password').value='';await api('login','POST',{password:pw});await unlock()})};
$('logout').onclick=()=>action(async()=>{await api('logout','POST');showLogin('Signed out.')});
$('reload').onclick=()=>action(async()=>{await load();notice('Ledger refreshed.')});
$('year').onchange=render;$('month').onchange=render;$('search').oninput=render;$('cancel-edit').onclick=resetForm;
$('entry-form').onsubmit=e=>{e.preventDefault();action(async()=>{
 const cents=amountCents($('amount').value);if(cents===null)throw Error('Enter a nonzero dollar amount with up to two decimal places.');
 const id=$('entry-id').value,b={id,cents};for(const key of ['day','customer','category','description','kind','reference'])b[key]=$(key).value.trim();
 await api('ledger',id?'PUT':'POST',b);resetForm();await load();notice(id?'Transaction updated.':'Transaction recorded.');
})};
$('entries').onclick=e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(edit){const row=entries.find(x=>x.id===edit.dataset.edit);if(!row)return;for(const key of ['day','customer','category','description','kind','reference'])$(key).value=row[key];$('entry-id').value=row.id;$('amount').value=(row.cents/100).toFixed(2);$('form-mode').textContent='Editing entry';$('save-entry').textContent='Save changes';$('cancel-edit').hidden=false;$('entry-form').scrollIntoView({behavior:'smooth'});}if(del&&confirm('Permanently delete this transaction? Export a backup first if needed.'))action(async()=>{await api('ledger?id='+encodeURIComponent(del.dataset.delete),'DELETE');if($('entry-id').value===del.dataset.delete)resetForm();await load();notice('Transaction deleted.')})};
function csvField(v){const s=String(v??'');return '"'+(/^[=+\-@\t\r]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';}
$('export').onclick=()=>{const rows=[['Date','Customer','Category','Description','Revenue USD','Expense USD','Reference'],...filtered().map(e=>[e.day,e.customer,e.category,e.description,e.kind==='revenue'?(e.cents/100).toFixed(2):'',e.kind==='expense'?(e.cents/100).toFixed(2):'',e.reference])];const csv=rows.map(row=>row.map((v,i)=>i===4||i===5?'"'+v+'"':csvField(v)).join(',')).join('\r\n');const a=document.createElement('a'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='framework-ledger.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notice('Exported selected reporting period. Keep this financial file private.');};
$('month').innerHTML='<option value="all">All months</option>'+months.map((m,i)=>'<option value="'+String(i+1).padStart(2,'0')+'">'+m+'</option>').join('');
$('categories').innerHTML=categories.map(c=>'<option value="'+esc(c)+'"></option>').join('');
(async()=>{try{await api('session');await unlock()}catch(e){showLogin(e.message==='Sign in required.'?'':e.message)}})();
// Revalidate expired/revoked sessions when returning to an open dashboard tab.
window.addEventListener('focus',()=>{if(!$('dashboard').hidden)action(async()=>{await api('session')})});
