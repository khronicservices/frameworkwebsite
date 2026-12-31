export const money = cents => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
export function amountCents(value){
 if(!/^-?\d+(?:\.\d{1,2})?$/.test(value))return null;
 const negative=value.startsWith('-'),[a,b='']=value.replace(/^-/,'').split('.');
 const cents=(Number(a)*100+Number(b.padEnd(2,'0')))*(negative?-1:1);
 return Number.isSafeInteger(cents)&&cents!==0&&Math.abs(cents)<=100000000000?cents:null;
}
export function summarize(entries){
 const total={revenue:0,expense:0};const people=new Map(),months=new Map();
 for(const e of entries){
  total[e.kind]+=e.cents;
  const name=e.customer.trim(),key=name.toLowerCase(),m=e.day.slice(0,7);
  if(!people.has(key))people.set(key,{name:name||'Unassigned / overhead',revenue:0,expense:0});
  if(!months.has(m))months.set(m,{month:m,revenue:0,expense:0});
  people.get(key)[e.kind]+=e.cents;months.get(m)[e.kind]+=e.cents;
 }
 const enrich=x=>({...x,net:x.revenue-x.expense,margin:x.revenue>0?(x.revenue-x.expense)/x.revenue*100:null});
 return {total:enrich(total),customers:[...people.values()].map(enrich).sort((a,b)=>b.net-a.net),months:[...months.values()].map(enrich).sort((a,b)=>a.month.localeCompare(b.month))};
}
