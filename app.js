'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const clone=x=>JSON.parse(JSON.stringify(x)), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaults=clone(window.FRAMEWORK_CONTENT || window.FRAMEWORK_FALLBACK);
const pricingDefaults=[
  {
    "title": "Basic Discord Bot",
    "price": "5.00",
    "billing": "One-time",
    "description": "A practical community assistant configured for your Discord server. Get essential moderation, support and community tools without a web dashboard.",
    "features": "Preset ticket and application workflows\nModeration commands and case management\nSecurity rules and automoderation\nAudit logs, verification and welcome messages\nConfiguration through the bot's supplied setup",
    "buyButtonId": "buy_btn_1UsXD9KITIiJZUw9N6wd6t2M",
    "publishableKey": "pk_live_51UcSTaKITIiJZUw9RLB2N0bXI5UeaSDMEUYiZaHO40iO5lGUGvcsbIOI8cnJb244PdAEh54lbWNlrhE4brtrTGLi00PKVKmNnl"
  },
  {
    "title": "Premium Discord Bot",
    "price": "10.00",
    "billing": "One-time",
    "description": "Everything in Basic, with a custom-branded experience and a web dashboard for managing your bot.",
    "features": "All Basic Discord Bot features\nBrand-tailored custom Discord emoji usage\nAdditional custom commands\nEditable ticket types, questions and settings\nDashboard for moderation rules, logs and welcome messages",
    "buyButtonId": "buy_btn_1UsXFRKITIiJZUw9JzYwFUEU",
    "publishableKey": "pk_live_51UcSTaKITIiJZUw9RLB2N0bXI5UeaSDMEUYiZaHO40iO5lGUGvcsbIOI8cnJb244PdAEh54lbWNlrhE4brtrTGLi00PKVKmNnl"
  },
  {
    "title": "Website Development",
    "price": "20.00",
    "billing": "One-time",
    "description": "A website developed around your organization's identity, content and goals, with a responsive design and modern interactions.",
    "features": "Custom design and brand styling\nResponsive desktop and mobile layouts\nPages tailored to your organization's needs\nSmooth transitions and animations\nEditable site content and deployment guidance",
    "buyButtonId": "buy_btn_1UsXI8KITIiJZUw97V2Xcvzx",
    "publishableKey": "pk_live_51UcSTaKITIiJZUw9RLB2N0bXI5UeaSDMEUYiZaHO40iO5lGUGvcsbIOI8cnJb244PdAEh54lbWNlrhE4brtrTGLi00PKVKmNnl"
  },
  {
    "title": "Talent Management",
    "price": "5.00",
    "billing": "Monthly",
    "description": "Ongoing support for competitive players and content creators looking to build their personal brand and pursue new opportunities.",
    "features": "Career direction and goal planning\nPersonal brand and profile guidance\nContent and community growth advice\nSupport identifying partnerships and opportunities\nRegular progress check-ins",
    "buyButtonId": "buy_btn_1UsXKKKITIiJZUw99YkiT1OB",
    "publishableKey": "pk_live_51UcSTaKITIiJZUw9RLB2N0bXI5UeaSDMEUYiZaHO40iO5lGUGvcsbIOI8cnJb244PdAEh54lbWNlrhE4brtrTGLi00PKVKmNnl"
  }
];
const stripePublicKey=pricingDefaults[0].publishableKey;
const designProducts=[
 {title:'Logo Design',price:'5.00',billing:'One-time',description:'A custom logo designed around your community or business identity.',features:'Original logo concept\nBrand-aligned colors and typography\nDigital-ready logo files',buyButtonId:'buy_btn_1Usl8nKITIiJZUw9NZ6GRk6M',publishableKey:stripePublicKey},
 {title:'Brand Design',price:'10.00',billing:'One-time',description:'A cohesive visual identity for your organization, from its logo to its online presence.',features:'Custom logo and banner\nCoordinated color palette\nBrand assets for online use',buyButtonId:'buy_btn_1Usl9gKITIiJZUw9aN4hXQpD',publishableKey:stripePublicKey}
];
pricingDefaults.push(...designProducts);
const customIds=new Set(pricingDefaults.slice(0,3).map(p=>p.buyButtonId));
function needsContact(p){return customIds.has(p.buyButtonId)||/discord bot|website development|web development/i.test(p.title)||p.contactFirst==='Required'}
function upgradeContent(o){
 if(!Array.isArray(o.pricing))o.pricing=clone(pricingDefaults);
 // Preserve intentional edits, append new services only once during this version's migration.
 if(o.branding?.storeVersion!=='3'){
 for(const p of designProducts)if(!o.pricing.some(x=>x.buyButtonId===p.buyButtonId||x.title===p.title))o.pricing.push(clone(p));
 if(o.branding)o.branding.storeVersion='3';
 }
 if(!Array.isArray(o.readyBrands))o.readyBrands=[];
 for(const p of o.pricing)if(needsContact(p))p.contactFirst='Required';
 return o;
}
upgradeContent(defaults);
const page=document.documentElement.dataset.page;
if(!document.querySelector('link[data-framework-pricing]')){const css=document.createElement('link');css.rel='stylesheet';css.href='pricing.css?v=4';css.dataset.frameworkPricing='true';document.head.append(css);}
const navs=[['index','Home'],['portfolio','Portfolio'],['services','Services'],['foundation','Foundation'],['talent','Talent'],['partnerships','Partnerships'],['news','News'],['contact','Contact']];
const fileURL=(x,kind='link')=>{
  const raw=String(x??'').trim();
  if(!raw)return '';
  if(kind==='image'&&/^data:image\/(?:png|jpeg|gif|webp|avif|bmp);base64,[a-z0-9+/=\s]+$/i.test(raw))return raw;
  if(kind==='video'&&/^data:video\/(?:mp4|webm|ogg|quicktime);base64,[a-z0-9+/=\s]+$/i.test(raw))return raw;
  if(/^https?:\/\//i.test(raw))return raw;
  if(kind!=='link'&&/^(?:\.\/)?assets\/[a-z0-9_./%() -]+$/i.test(raw)&&!raw.includes('..'))return raw;
  if(kind==='link'&&/^(?:[a-z]+\.html)(?:#[a-z0-9-]+)?$/i.test(raw))return raw;
  return '';
};
const safe=(x,k)=>esc(fileURL(x,k));
const image=(x,alt='',cls='')=>fileURL(x,'image')?'<img class="'+esc(cls)+'" src="'+safe(x,'image')+'" alt="'+esc(alt)+'" loading="lazy" decoding="async">':'';
const arrow=' <span aria-hidden="true">↗</span>';
const button=(label,url,cls='btn')=>fileURL(url)?'<a class="'+cls+'" href="'+safe(url)+'"'+(/^https?:/i.test(url)?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(label)+arrow+'</a>':'';
const mail=x=>/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(x)?'mailto:'+esc(x):'mailto:frameworkgg@outlook.com';
let data=clone(defaults), editing=false, draftActive=false, toastTimer;
const dbName='framework-collective-editor-v1';
function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open(dbName,1);r.onblocked=()=>reject(new Error('Local draft database blocked'));r.onupgradeneeded=()=>r.result.createObjectStore('drafts');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function draftRead(){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('drafts','readonly'),r=t.objectStore('drafts').get('current');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);t.oncomplete=()=>d.close();});}
async function draftWrite(value){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('drafts','readwrite'),s=t.objectStore('drafts');value===null?s.delete('current'):s.put(value,'current');t.oncomplete=()=>{d.close();resolve()};t.onerror=()=>{d.close();reject(t.error)};t.onabort=()=>{d.close();reject(t.error)};});}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),4200);}
function getSession(){try{return sessionStorage.getItem('fc-admin')==='yes'}catch{return false}}
function setSession(v){try{v?sessionStorage.setItem('fc-admin','yes'):sessionStorage.removeItem('fc-admin')}catch{}}
function heading(title,desc,kicker='Framework Collective'){return '<div class="wrap page-heading"><span class="eyebrow">'+esc(kicker)+'</span><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div>'}
function section(title,desc,body,extra='',id=''){return '<section class="section"'+(id?' id="'+esc(id)+'"':'')+'><div class="wrap"><div class="section-head reveal"><div><h2>'+esc(title)+'</h2>'+(desc?'<p>'+esc(desc)+'</p>':'')+'</div>'+extra+'</div>'+body+'</div></section>'}
function shell(){
 const b=data.branding;
 const brand='<a class="brand" href="index.html">'+image(b.logo,b.name)+'<span>'+esc(b.name.replace(/\s+Collective$/i,''))+'<small>COLLECTIVE</small></span></a>';
 $('#header').innerHTML='<div class="wrap nav">'+brand+'<button class="menu-toggle" aria-expanded="false" aria-controls="navlinks">Menu</button><nav class="navlinks" id="navlinks" aria-label="Main navigation">'+navs.map(([p,l])=>'<a '+(page===p?'class="active" aria-current="page" ':'')+'href="'+p+'.html">'+l+'</a>').join('')+'</nav><a class="btn" href="contact.html">Get in touch '+arrow+'</a></div>'+(draftActive?'<div class="draft-banner">Local draft preview · Public site unchanged until content.js is deployed. <a href="admin.html"><u>Open editor</u></a></div>':'');
 $('.menu-toggle').onclick=()=>{const el=$('#navlinks'),open=el.classList.toggle('open');$('.menu-toggle').setAttribute('aria-expanded',String(open))};
 $('#footer').innerHTML='<div class="wrap footer-top">'+brand+'<div class="footer-links">'+navs.map(([p,l])=>'<a href="'+p+'.html">'+l+'</a>').join('')+'</div></div><div class="wrap footer-bottom"><span>© '+new Date().getFullYear()+' '+esc(b.name)+'</span><a href="'+mail(b.email)+'">'+esc(b.email)+'</a><div class="footer-links"><a href="https://billing.stripe.com/p/login/14A00kcaOewkd76bDrdUY00" target="_blank" rel="noopener noreferrer">Customer Dashboard</a><a href="staff.html">Staff Dashboard</a><a href="admin.html">Editor mode</a></div></div>';
 document.title=({index:'Home',portfolio:'Portfolio',services:'Services & pricing',foundation:'Foundation',talent:'Talent',partnerships:'Partnerships',news:'News',contact:'Contact',admin:'Editor'}[page]||'Home')+' | '+b.name;
}
function infoCards(items,links=false){return '<div class="grid '+(!links?'foundation-grid':'')+'">'+items.map((c,i)=>'<article class="info-card reveal" style="--delay:'+Math.min(i*90,270)+'ms">'+image(c.image,c.title,'card-image')+'<h3>'+esc(c.title)+'</h3><p>'+esc(c.description)+'</p>'+(links&&fileURL(c.link)?button('Explore',c.link,'link-arrow'):'')+'</article>').join('')+'</div>'}
function cta(){return '<section class="section"><div class="wrap"><div class="cta reveal"><div><h2>Let’s build something.</h2><p>Bring your community, brand, or next project to life with Framework.</p></div><a class="btn" href="contact.html">Start a conversation '+arrow+'</a></div></div></section>'}
function media(item,kind){
 const src=fileURL(item.image,'image');
 return src?image(src,item.name):'<div class="talent-placeholder" aria-label="No project image"></div>';
}
function deck(kind){
 const items=data[kind], isBot=kind==='bots';
 if(!items.length)return '<div class="portfolio-panel" id="'+kind+'"><h3>'+(isBot?'Discord bots':'Websites')+'</h3><div class="empty">More work coming soon.</div></div>';
 return '<div class="portfolio-panel reveal" id="'+kind+'" data-deck="'+kind+'"><div class="portfolio-head"><div><h3>'+(isBot?'Discord bots':'Website development')+'</h3><p>'+(isBot?'Hover to fan out. Select a bot to view its details.':'Explore the deck and select a website to view it.')+'</p></div></div><div class="deck '+(isBot?'bot-deck':'web-deck')+'"></div><div class="deck-nav" aria-label="Select '+kind+'"></div><div class="selected-summary"></div></div>';
}
function prepareDecks(){
 $$('[data-deck]').forEach(panel=>{
 const kind=panel.dataset.deck,items=data[kind],isBot=kind==='bots';
 let selected=0,previousSelection=-1,stageSignature='';
 const stage=panel.querySelector('.deck'),nav=panel.querySelector('.deck-nav'),summary=panel.querySelector('.selected-summary');
 function render(){
  const n=items.length;
  // Limit visible cards to a navigable window; every item remains individually selectable.
  const range=n<=5?items.map((_,i)=>i):Array.from({length:5},(_,i)=>(selected-2+i+n)%n);
  const count=range.length;
  const signature=range.join(',');
  const cards=range.map((index,i)=>{
   const item=items[index],d=i-(count-1)/2, spread=count<=3?32:20, // percentages of deck width approximated using a container-based vw scale
    x=d*spread, idle=d*2.8, rot=d*9, off=index-selected, abs=Math.abs(off), webD=Math.max(-2,Math.min(2,off));
   const styles='--idle-x:'+idle+'cqw;--idle-r:'+rot+'deg;--idle-scale:'+(1-Math.min(Math.abs(d)*.04,.14))+';--fan-x:'+x+'cqw;--fan-y:'+Math.abs(d)*22+'px;--fan-r:'+d*9+'deg;--mobile-x:'+d*(count<=3?28:16)+'cqw;--z:'+(index===selected?15:10-Math.round(Math.abs(d)))+';--web-x:'+webD*5+'cqw;--web-y:'+Math.abs(webD)*15+'px;--web-r:'+webD*5+'deg;--web-s:'+(index===selected?1:.9-Math.min(abs*.025,.12))+';--web-b:'+(index===selected?1:.65)+';--web-hover-x:'+webD*12+'cqw';
   return {style:styles,html:'<button class="deck-card '+(isBot?'bot-card':'')+'" data-item="'+index+'" type="button" style="'+styles+'" aria-label="View '+esc(item.name)+'">'+media(item,kind)+'<span class="card-tag">'+esc(item.name)+'</span></button>'}
  });
  if(signature!==stageSignature){stage.innerHTML=cards.map(c=>c.html).join('');stageSignature=signature;}
  else Array.from(stage.children).forEach((el,i)=>{el.style.cssText=cards[i].style});
  stage.style.containerType='inline-size';
  nav.innerHTML=items.map((item,i)=>'<button type="button" class="choice '+(i===selected?'active':'')+'" data-select="'+i+'" aria-pressed="'+(i===selected)+'">'+esc(item.name)+'</button>').join('');
  const item=items[selected];
  summary.innerHTML='<div><h3>'+esc(item.name)+'</h3><p>'+esc(item.organization||'')+'</p></div><div class="partner-links">'+(isBot?'':button('Website',item.website,'btn small alt'))+(fileURL(item.discord)?button('Discord',item.discord,'btn small alt'):'<span class="disabled-link">Discord link coming soon</span>')+'<button class="btn small alt" data-view type="button">View project '+arrow+'</button></div>';
  stage.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.item);openProject(items[selected],kind);render()});
  nav.querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.select);render();stage.classList.add('open');if(matchMedia('(pointer: coarse)').matches)openProject(items[selected],kind);nav.querySelector('[data-select="'+selected+'"]')?.focus({preventScroll:true})});
  summary.querySelector('[data-view]').onclick=()=>openProject(items[selected],kind);
  if(previousSelection!==-1&&selected!==previousSelection&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&summary.animate){summary.animate([{opacity:.35,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:520,easing:'cubic-bezier(.2,.75,.2,1)'})}
  previousSelection=selected;
 }
 panel.addEventListener('pointerleave',()=>stage.classList.remove('open'));
 render();
 });
}
function openProject(item,kind){
 const org=item.organization||item.name, src=fileURL(item.image,'image');
 $('#detail-content').innerHTML=(src?image(src,item.name,'detail-media '+(kind==='bots'?'bot':'')):'')+'<div class="detail-body"><span class="eyebrow">'+esc(org)+'</span><h2>'+esc(item.name)+'</h2><p>'+esc(item.description)+'</p><div class="partner-links" style="justify-content:flex-start">'+button('Visit website',item.website)+ (fileURL(item.discord)?button('Join Discord',item.discord,'btn alt'):'<span class="disabled-link">Discord link coming soon</span>')+'</div></div>';
 $('#detail').showModal();
}
function newsCard(n,featured=false){
 let video=fileURL(n.video,'video'), poster=fileURL(n.image,'image');
 const m=video?'<video controls playsinline preload="metadata" '+(poster?'poster="'+esc(poster)+'" ':'')+'src="'+esc(video)+'"></video>':image(n.image,n.title);
 return '<article class="news-card '+(featured?'feature ':'')+'reveal"><div class="news-media">'+(m||'<div class="talent-placeholder"></div>')+'</div><div class="news-body"><span class="news-meta">'+esc(n.category||'News')+(n.date?' · '+esc(n.date):'')+'</span><h3>'+esc(n.title)+'</h3><p>'+esc(n.description)+'</p>'+button('Read more',n.link,'link-arrow')+'</div></article>';
}
function sortedNews(){return [...data.news].sort((a,b)=>String(b.date).localeCompare(String(a.date)))}
function home(){
 const b=data.branding, lines=String(b.headline).match(/[^.]+(?:\.|$)/g)?.map(x=>x.trim()).filter(Boolean)||[String(b.headline)];
 const h=lines.length>1?lines.map((x,i)=>'<span class="'+(i===lines.length-1?'accent':'')+'">'+esc(x)+'</span>').join('<br>'):esc(b.headline);
 return '<div class="wrap hero"><div class="hero-copy"><span class="eyebrow">Framework Collective</span><h1>'+h+'</h1><p>'+esc(b.intro)+'</p><div class="hero-actions"><a href="portfolio.html" class="btn">View our work '+arrow+'</a><a href="services.html" class="btn alt">View pricing</a></div></div><div class="hero-art">'+image(b.banner,b.name+' brand banner')+'</div><div class="hero-meta">Discord · Web · Talent</div></div>'+
 section('What we do','',infoCards(data.services,true),'<a class="link-arrow" href="services.html">Services & pricing '+arrow+'</a>')+
 section('Selected work','Explore custom solutions built for organizations.',deck('bots')+deck('websites'),'<a class="link-arrow" href="portfolio.html">Full portfolio '+arrow+'</a>')+
 (data.news.length?section('Latest news','',newsCard(sortedNews()[0],true),'<a class="link-arrow" href="news.html">All news '+arrow+'</a>'):'')+cta();
}

function stripeButton(id,key){
 if(!/^buy_btn_[A-Za-z0-9]+$/.test(id||'')||!/^pk_(?:live|test)_[A-Za-z0-9]+$/.test(key||''))return '';
 return '<stripe-buy-button buy-button-id="'+esc(id)+'" publishable-key="'+esc(key)+'"></stripe-buy-button>';
}
function parseEmbed(code){
 // Read only the two allowlisted attributes. Never insert arbitrary pasted HTML or JavaScript.
 const tag=String(code||'').match(/<stripe-buy-button\b[^>]*>/i)?.[0]||'';
 const id=tag.match(/\bbuy-button-id\s*=\s*["'](buy_btn_[A-Za-z0-9]+)["']/i)?.[1];
 const key=tag.match(/\bpublishable-key\s*=\s*["'](pk_(?:live|test)_[A-Za-z0-9]+)["']/i)?.[1];
 return stripeButton(id,key);
}
function contactOptions(title){
 const subject=encodeURIComponent('Customization request: '+title);
 const msg=encodeURIComponent('Organization: \nRequested customizations: \nBrand assets / links: ');
 return '<div class="contact-options"><a class="btn" href="'+mail(data.branding.email)+'?subject='+subject+'&amp;body='+msg+'">Email requirements</a>'+button('Contact on Discord',data.branding.discord,'btn alt')+'<a class="link-arrow" href="contact.html">Contact form '+arrow+'</a></div>';
}
function readyBrands(){
 const cards=data.readyBrands.map((b,i)=>{
 const checkout=b.status==='Available'&&b.limitConfirmed==='Confirmed'?parseEmbed(b.embedCode):'';
 const status=b.status==='Sold'?'Sold':checkout?'Available':'Inquire';
 return '<article class="pricing-card ready-brand reveal">'+(image(b.banner,b.title+' banner','ready-banner')||'<div class="ready-banner brand-placeholder"></div>')+'<div class="ready-heading">'+(image(b.logo,b.title+' logo','ready-logo'))+'<div><span class="eyebrow">'+esc(status)+'</span><h2>'+esc(b.title||'Untitled brand')+'</h2></div></div><p>'+esc(b.description)+'</p><p class="pricing-amount">'+esc(/^\d+(?:\.\d{1,2})?$/.test(b.price)?'$'+Number(b.price).toFixed(2):'Inquire')+' <span>USD · exclusive</span></p><div class="pricing-checkout">'+(b.status==='Sold'?'<span class="choice" aria-disabled="true">Sold — unavailable</span>':checkout?checkout+'<p class="pricing-note">Availability confirmed at Stripe checkout.</p>':'<a class="btn alt" href="contact.html">Ask about this brand</a>')+'</div></article>';
 }).join('');
 return section('Ready to Use Brands','Original pre-designed identities, available for exclusive purchase.',cards?'<div class="pricing-grid">'+cards+'</div>':'<div class="empty reveal">New brand releases coming soon.</div>','','ready-brands');
}
function services(){
 const cards=data.pricing.map((p,i)=>{
 const checkout=stripeButton(p.buyButtonId,p.publishableKey);
 const price=/^\d+(?:\.\d{1,2})?$/.test(p.price)&&Number.isFinite(Number(p.price))?'$'+Number(p.price).toFixed(2):'Contact us';
 const period=p.billing==='Monthly'?'/ month':'one-time';
 return '<article class="pricing-card reveal" style="--delay:'+Math.min(i*90,270)+'ms"><div class="pricing-card-heading"><h2>'+esc(p.title)+'</h2><p class="pricing-amount">'+esc(price)+' <span>USD · '+period+'</span></p><p>'+esc(p.description)+'</p></div><ul class="pricing-features">'+String(p.features||'').split(/\r?\n/).filter(x=>x.trim()).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><div class="pricing-checkout">'+(needsContact(p)?'<p class="pricing-note"><strong>Customization requirements:</strong> You must contact us by email or Discord to describe your requested customizations before development begins.</p>'+contactOptions(p.title):'')+(checkout?'<div style="margin-top:16px">'+checkout+'<p class="pricing-note">Secure checkout via Stripe</p></div>':'<a class="btn alt" href="contact.html">Request a quote</a>')+'</div></article>';
 }).join('');
 return heading('Services & pricing.','Choose the right support for your community, organization or career.','Framework Collective')+'<section class="section pricing-section"><div class="wrap"><div class="pricing-grid">'+(cards||'<p>Contact us for current services.</p>')+'</div><p class="pricing-disclaimer">Prices in USD. Hosting, domain fees and project-specific extras may differ. Confirm the actual amount on Stripe. <a href="https://billing.stripe.com/p/login/14A00kcaOewkd76bDrdUY00" target="_blank" rel="noopener noreferrer">Customer Dashboard ↗</a></p></div></section>'+readyBrands()+cta();
}
function portfolio(){return heading('Our work.','Explore the Discord bots and websites built by Framework Collective.','Portfolio')+'<section class="section" style="padding-top:38px"><div class="wrap">'+deck('bots')+deck('websites')+'</div></section>'+cta()}
function foundation(){return heading('Our foundation.','Driven by purpose. Built on the principles behind everything we do.','Foundation')+section('What we stand for','',infoCards(data.foundation)) +cta()}
function talent(){
 const groups=[['Player','Competitive players'],['Creator','Content creators']];
 const cards=groups.map(([type,label])=>'<div class="talent-section"><div class="section-head reveal"><div><h2>'+label+'</h2></div></div>'+((data.talents.filter(t=>t.type===type)).length?'<div class="grid">'+data.talents.filter(t=>t.type===type).map(t=>'<article class="talent-card reveal">'+(image(t.image,t.name)||'<div class="talent-placeholder"></div>')+'<div class="talent-info"><span class="eyebrow">'+esc(t.role||type)+'</span><h3>'+esc(t.name)+'</h3><p>'+esc(t.description)+'</p>'+button('Profile',t.link,'link-arrow')+'</div></article>').join('')+'</div>':'<div class="empty reveal">Talent announcements coming soon.</div>')+'</div>').join('');
 return heading('Our talent.','Supporting ambitious players and creators through career direction, brand positioning, and opportunities.','Talent management')+'<section class="section"><div class="wrap">'+cards+'</div></section>'+cta()
}
function partners(){
 return heading('Our partners.','Strong relationships. Shared ambitions.','Partnerships')+'<section class="section" style="padding-top:35px"><div class="wrap partner-list">'+data.partners.map((p,i)=>{
 const active=!!p.name;
 return '<article class="partner reveal '+(!active?'blank':'')+'" tabindex="0" aria-label="'+esc(active?p.name:'Available partnership slot')+'">'+(active?image(p.image,p.name+' banner'):'<span>Partnership opportunity</span>')+'<span class="partner-base">'+esc(active?p.name:'Coming soon')+'</span><div class="partner-info">'+(active?image(p.logo,p.name+' logo','partner-logo')+'<h3>'+esc(p.name)+'</h3><p>'+esc(p.description)+'</p><div class="partner-links">'+button('Website',p.website)+(fileURL(p.discord)?button('Discord',p.discord,'btn alt'):'<span class="disabled-link">Discord link coming soon</span>')+'</div>':'<h3>Coming soon.</h3>')+'</div></article>'
 }).join('')+'</div></section>'+cta();
}
function news(){const items=sortedNews();return heading('News & updates.','Announcements, new projects, and everything happening at Framework.','News')+'<section class="section" style="padding-top:38px"><div class="wrap">'+(items.length?newsCard(items[0],true)+(items.length>1?'<div class="news-grid" style="margin-top:24px">'+items.slice(1).map(n=>newsCard(n)).join('')+'</div>':''):'<div class="empty">News coming soon.</div>')+'</div></section>'}
function contact(){
 const b=data.branding, endpoint=/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(b.formEndpoint)?b.formEndpoint:defaults.branding.formEndpoint;
 return heading('Let’s talk.','Tell us about your project or how you want to grow with Framework.','Contact')+'<section class="section" style="padding-top:38px"><div class="wrap contact-grid"><div class="contact-info reveal"><h2>Start a conversation.</h2><p>For development, talent management, partnerships, and general inquiries, reach out using the form or email us directly.</p><div style="margin-top:25px"><span class="eyebrow">Email</span><br><a class="link-arrow" href="'+mail(b.email)+'">'+esc(b.email)+'</a></div>'+(fileURL(b.discord)?'<div style="margin-top:25px">'+button('Join Discord',b.discord,'btn alt')+'</div>':'')+'</div><form class="contact-form reveal" action="'+esc(endpoint)+'" method="POST"><div class="fields"><div class="field"><label for="name">Name</label><input id="name" name="name" required autocomplete="name"></div><div class="field"><label for="email">Email</label><input id="email" name="email" type="email" required autocomplete="email"></div></div><div class="field"><label for="organization">Organization (optional)</label><input id="organization" name="organization"></div><div class="field"><label for="service">What are you interested in?</label><select name="service" id="service" required><option value="">Select a service</option><option>Discord development</option><option>Web development</option><option>Talent management</option><option>Logo design</option><option>Brand design</option><option>Ready to Use Brands</option><option>Partnership</option><option>Other</option></select></div><div class="field"><label for="message">Message</label><textarea id="message" name="message" required></textarea></div><input name="_gotcha" tabindex="-1" autocomplete="off" hidden><input name="_subject" type="hidden" value="Framework Collective inquiry"><button class="btn" type="submit">Send inquiry '+arrow+'</button></form></div></section>'
}
const schema={
 branding:[['name','Company name'],['logo','Logo','image'],['banner','Home banner','image'],['headline','Home headline'],['intro','Home description','textarea'],['email','Contact email'],['formEndpoint','Formspree endpoint'],['discord','Discord invite URL']],
 pricing:[['title','Product name'],['price','Price in USD (match Stripe)'],['billing','Billing frequency (match Stripe)','select',['One-time','Monthly']],['description','Description','textarea'],['features','Features (one per line)','textarea'],['buyButtonId','Stripe buy button ID'],['publishableKey','Stripe publishable key (pk_ only)'],['contactFirst','Require customization contact','select',['Optional','Required']]],
 readyBrands:[['title','Brand name'],['description','Description','textarea'],['price','USD display price'],['logo','Logo','image'],['banner','Banner','image'],['embedCode','Stripe Buy Button embed code (public key only)','textarea'],['status','Availability','select',['Draft','Available','Sold']],['limitConfirmed','Stripe payment limit set to 1 and quantity fixed','select',['Not confirmed','Confirmed']]],
 services:[['title','Service name'],['description','Description','textarea'],['image','Card image','image'],['link','Page or URL']],
 bots:[['name','Bot name'],['organization','Organization'],['image','Bot profile screenshot','image'],['description','Description','textarea'],['discord','Discord invite URL'],['website','Website URL (optional)']],
 websites:[['name','Project name'],['organization','Organization'],['image','Website screenshot','image'],['description','Description','textarea'],['discord','Discord invite URL'],['website','Website URL']],
 foundation:[['title','Card title'],['description','Description','textarea'],['image','Card image','image']],
 talents:[['name','Name'],['type','Category','select',['Player','Creator']],['role','Game / role'],['image','Talent image','image'],['description','Bio','textarea'],['link','Profile URL']],
 partners:[['name','Organization (leave blank for Coming soon)'],['image','Partner banner','image'],['logo','Partner logo','image'],['description','Description','textarea'],['website','Website URL'],['discord','Discord invite URL']],
 news:[['title','Headline'],['date','Date','date'],['category','Category'],['description','Article content','textarea'],['image','Cover / video poster','image'],['video','Video file or MP4/WebM URL','video'],['link','Read more URL (optional)']]
};
const tabs={branding:'Brand & contact',services:'Home services',pricing:'Pricing & Stripe',readyBrands:'Ready to Use Brands',bots:'Discord bots',websites:'Websites',foundation:'Foundation',talents:'Talent',partners:'Partnerships',news:'News'};
let activeTab='branding',working,pendingReads=0,dirty=false;
function admin(){
 if(!getSession()){
  return heading('Editor mode.','Enter the editing code to manage the website.','Framework Collective')+'<div class="wrap"><form id="login" class="admin-panel admin-login"><h2>Content editor</h2><p>This local editing gate protects against accidental changes; it is not secure server authentication.</p><div class="field"><label for="code">Editor code</label><input id="code" type="password" inputmode="numeric" autocomplete="off" required></div><button class="btn" type="submit">Unlock editor</button><p id="login-error" role="alert" style="margin-top:12px"></p></form></div>'
 }
 editing=true;working=working||clone(data);
 return heading('Content studio.','Manage portfolio projects, images, foundation cards, talent, partnerships, news, and branding.','Editor')+'<div class="wrap admin-shell"><div class="admin-panel"><p>Edits are private to this browser until you export and deploy the replacement content.js. Image and video uploads are embedded in the export, so the content file can travel between devices. Use URLs for larger videos.</p><div class="admin-actions"><button class="btn small" id="save-draft">Save local draft</button><button class="btn small alt" id="export-content">Download content.js</button><button class="btn small alt" id="import-content">Import content.js</button><button class="btn small alt" id="reset-draft">Clear local draft</button><button class="btn small alt" id="logout">Lock editor</button><input type="file" id="import-file" class="file-hidden" accept=".js,.json"></div></div><div class="admin-tabs">'+Object.entries(tabs).map(([k,v])=>'<button class="choice '+(activeTab===k?'active':'')+'" type="button" data-tab="'+k+'">'+v+'</button>').join('')+'</div><div id="admin-fields" class="admin-panel"></div></div>'
}
function fieldHTML(tab,i,f,obj){
 const [key,label,type,opts]=f,value=obj[key]??'',id='f-'+tab+'-'+i+'-'+key,base=' data-index="'+i+'" data-key="'+key+'"';
 if(type==='image'||type==='video'){
 const uploaded=/^data:/.test(value),preview=type==='image'?image(value,label,'upload-preview'):fileURL(value,'video')?'<video class="upload-preview" src="'+safe(value,'video')+'" controls preload="none"></video>':'';
 return '<div class="field"><label for="'+id+'">'+esc(label)+'</label><input id="'+id+'"'+base+' value="'+esc(uploaded?'':value)+'" placeholder="'+(uploaded?'Uploaded file embedded — enter URL to replace':'URL or assets/file')+'"><input type="file" aria-label="Upload '+esc(label)+'" data-upload="'+type+'"'+base+' accept="'+type+'/*"><div data-preview="'+id+'">'+preview+'</div><button class="choice" type="button" data-clear-upload="'+id+'"'+base+'>Clear '+type+'</button><small>Upload a file or enter a URL. '+(uploaded?'An uploaded file is embedded.':'')+'</small></div>'
 }
 let input=type==='textarea'?'<textarea id="'+id+'"'+base+'>'+esc(value)+'</textarea>':type==='select'?'<select id="'+id+'"'+base+'>'+opts.map(x=>'<option'+(value===x?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>':'<input id="'+id+'"'+base+' type="'+(type==='date'?'date':'text')+'" value="'+esc(value)+'">';
 return '<div class="field"><label for="'+id+'">'+esc(label)+'</label>'+input+'</div>';
}
function renderFields(){
 const key=activeTab, cfg=schema[key], root=$('#admin-fields'), list=key==='branding'?[working.branding]:working[key];
 root.innerHTML='<h2>'+tabs[key]+'</h2>'+(key==='pricing'?'<p>Set up or update products in Stripe first, then match the display price and billing here. Paste only the buy button ID and public pk_ key. Export content.js to publish changes.</p>':'')+(key==='readyBrands'?'<p>Upload a logo and banner. Paste the official Stripe Buy Button code from a unique payment link limited to one completed checkout, fixed quantity 1. Confirm the restriction in Stripe before enabling Available. Mark Sold and export content.js after sale. Never paste secret keys.</p>':'')+ (key==='partners'?'<p>Three partnership positions are preinstalled. Keep an organization name empty to show Coming soon.</p>':'')+(key==='talents'?'<p>Create a Player or Creator card. Use the category dropdown to control its roster section.</p>':'')+
 list.map((item,i)=>'<div class="admin-row"><div class="admin-row-head"><strong>'+esc(item.name||item.title|| (key==='branding'?'Site settings':key==='partners'?'Partnership slot '+(i+1):'New item'))+'</strong>'+(key!=='branding'&&key!=='partners'?'<div><button class="choice" type="button" data-up="'+i+'" '+(i===0?'disabled':'')+'>↑</button> <button class="choice" type="button" data-down="'+i+'" '+(i===list.length-1?'disabled':'')+'>↓</button> <button class="choice" type="button" data-remove="'+i+'">Delete</button></div>':'')+'</div><div class="fields">'+cfg.map(f=>fieldHTML(key,i,f,item)).join('')+'</div></div>').join('')+
 (key!=='branding'&&key!=='partners'?'<button type="button" class="btn alt small" id="add-item">+ Add '+(key==='talents'?'talent':key==='news'?'article':key==='websites'?'website':key==='bots'?'bot':'card')+'</button>':'');
 function item(i){return key==='branding'?working.branding:working[key][i]}
 root.querySelectorAll('input[data-key]:not([type=file]),textarea[data-key],select[data-key]').forEach(el=>el.oninput=()=>{item(+el.dataset.index)[el.dataset.key]=el.value;dirty=true});
 root.querySelectorAll('[data-upload]').forEach(el=>el.onchange=async()=>{
 const f=el.files[0];if(!f)return;
 const kind=el.dataset.upload,i=+el.dataset.index,k=el.dataset.key, target=item(i);
 const allowed=kind==='image'?/^image\/(png|jpeg|gif|webp|avif|bmp)$/:/^video\/(mp4|webm|ogg|quicktime)$/;
 if(!allowed.test(f.type)){toast('Choose a supported '+kind+' file.');el.value='';return}
 if(f.size>25*1024*1024){toast('Files must be under 25 MB. Use a hosted URL for larger media.');el.value='';return}
 pendingReads++;try{const value=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(f)});target[k]=value;dirty=true;toast('Uploaded '+f.name);if(activeTab===key)renderFields()}catch{toast('Could not read the file.')}finally{pendingReads--}
 });
 root.querySelectorAll('[data-clear-upload]').forEach(el=>el.onclick=()=>{item(+el.dataset.index)[el.dataset.key]='';dirty=true;renderFields()});
 root.querySelectorAll('[data-remove]').forEach(el=>el.onclick=()=>{if(confirm('Delete this item?')){list.splice(+el.dataset.remove,1);dirty=true;renderFields()}});
 root.querySelectorAll('[data-up],[data-down]').forEach(el=>el.onclick=()=>{let i=+(el.dataset.up??el.dataset.down),j=i+(el.dataset.up!==undefined?-1:1);[list[i],list[j]]=[list[j],list[i]];dirty=true;renderFields()});
 if($('#add-item'))$('#add-item').onclick=()=>{const item={};cfg.forEach(([k,l,t,o])=>item[k]=t==='select'?o[0]:t==='date'?new Date().toISOString().slice(0,10):'');list.push(item);dirty=true;renderFields();root.lastElementChild.scrollIntoView({block:'center',behavior:'smooth'})};
}
function normalized(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid content');
 input=upgradeContent(clone(input));
 const result={};
 for(const [k,fields] of Object.entries(schema)){
 const clean=(o)=>{if(!o||typeof o!=='object')throw Error('Invalid entry '+k);return Object.fromEntries(fields.map(([field,label,type,opts])=>[field,typeof o[field]==='string'?(type==='select'&&!opts.includes(o[field])?opts[0]:o[field]):(type==='select'?opts[0]:'')]))};
 if(k==='branding')result[k]=clean(input[k]||defaults[k]);
 else{if(k==='pricing'&&!Array.isArray(input[k])){result[k]=clone(defaults.pricing);continue}if(!Array.isArray(input[k]))throw Error('Invalid section: '+k);result[k]=input[k].map(clean)}
 }
 for(const brand of result.readyBrands)brand.embedCode=parseEmbed(brand.embedCode);
 result.branding.storeVersion='3';
 result.partners=result.partners.slice(0,3);while(result.partners.length<3)result.partners.push(clone(defaults.partners[1]));
 return result;
}
function bindAdmin(){
 if(!getSession()){
 $('#login').onsubmit=e=>{e.preventDefault();if($('#code').value==='124356'){setSession(true);render()}else $('#login-error').textContent='Incorrect code. Please try again.'};return
 }
 renderFields();
 $$('[data-tab]').forEach(b=>b.onclick=()=>{activeTab=b.dataset.tab;$$('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));renderFields()});
 $('#save-draft').onclick=async()=>{if(pendingReads)return toast('Wait for uploads to finish.');try{await draftWrite(normalized(working));data=clone(working);draftActive=true;dirty=false;shell();toast('Draft saved. Other pages show this local preview.')}catch(e){toast('Draft could not be stored. Download content.js to preserve it.')}};
 $('#export-content').onclick=()=>{if(pendingReads)return toast('Wait for uploads to finish.');try{const out='window.FRAMEWORK_CONTENT = '+JSON.stringify(normalized(working),null,2).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')+';\n';const url=URL.createObjectURL(new Blob([out],{type:'application/javascript'}));const a=document.createElement('a');a.href=url;a.download='content.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Exported. Replace content.js in your hosting repository.')}catch{toast('Invalid content.')}}; 
 $('#import-content').onclick=()=>$('#import-file').click();
 $('#import-file').onchange=async(e)=>{const f=e.target.files[0];if(!f)return;try{const str=await f.text();const json=str.trim().replace(/^window\.FRAMEWORK_CONTENT\s*=\s*/,'').replace(/;\s*$/,'');working=normalized(JSON.parse(json));dirty=true;renderFields();toast('Imported. Save a draft or download to publish.')}catch{toast('Invalid file. Import a Framework content.js or matching JSON.')}e.target.value=''};
 $('#reset-draft').onclick=async()=>{if(!confirm('Discard local edits and return to published content?'))return;try{await draftWrite(null);data=clone(defaults);working=clone(defaults);draftActive=false;dirty=false;shell();renderFields();toast('Local draft cleared.')}catch{toast('Unable to clear draft.')}};
 $('#logout').onclick=()=>{if(dirty&&!confirm('Lock editor and discard unsaved changes?'))return;setSession(false);working=null;editing=false;dirty=false;render()};
}
// FRAMEWORK CINEMATIC V2: continuous, reversible viewport motion.
let stopCinema=()=>{};
function cinemaPose(top,bottom,height,header,scroll,maxScroll,small,focused=false){
 const clamp=n=>Math.max(0,Math.min(1,n));
 const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
 const enterRange=Math.min(small?205:310,height*(small?.31:.39));
 const exitRange=Math.min(small?155:240,height*.31);
 let entering=smooth((height-top-12)/enterRange);
 let leaving=smooth((bottom-header-5)/exitRange);
 // At either document boundary, visible content must remain readable.
 if(scroll<120&&bottom>header&&top<height)leaving=Math.max(leaving,1-smooth(scroll/120));
 if(maxScroll-scroll<150&&top<height&&bottom>header)entering=Math.max(entering,1-smooth((maxScroll-scroll)/150));
 if(focused)return {opacity:1,y:0};
 return {opacity:Math.min(entering,leaving),y:(1-entering)*(small?58:96)-(1-leaving)*(small?42:68)};
}
function animate(){
 stopCinema();
 const root=document.documentElement;
 root.classList.remove('motion-ready','cinema-ready');
 if(page==='admin'||!window.requestAnimationFrame||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const targets=$$('.reveal,.hero-copy,.hero-art,.page-heading,.footer-top,.footer-bottom');
 if(!targets.length)return;
 const states=targets.map(el=>({el,opacity:1,y:0,stagger:Math.min(60,(parseFloat(getComputedStyle(el).getPropertyValue('--delay'))||0)*.22)}));
 let frame=0,last=0,running=true;
 const set=(s,o,y)=>{
  s.opacity=o;s.y=y;
  s.el.style.setProperty('--cinema-alpha',o.toFixed(3));
  s.el.style.setProperty('--cinema-y',y.toFixed(2)+'px');
 };
 function draw(now,initial=false){
  frame=0;
  if(!running)return;
  const height=window.innerHeight||root.clientHeight;
  const header=$('#header')?.getBoundingClientRect().bottom||0;
  const scroll=window.scrollY||0,maxScroll=Math.max(0,root.scrollHeight-height);
  const small=window.innerWidth<=780;
  const dt=last?Math.min(64,now-last):16;
  const gain=initial?1:1-Math.exp(-dt/67);
  last=now;
  // Read layout in a batch, then apply writes. Remove our own translate from the rect.
  const poses=states.map(s=>{
   const r=s.el.getBoundingClientRect();
   const focus=document.activeElement;
   const keyboardFocused=!!focus?.matches?.(':focus-visible')&&(s.el===focus||s.el.contains(focus));
   return cinemaPose(r.top-s.y+s.stagger,r.bottom-s.y,height,header,scroll,maxScroll,small,keyboardFocused);
  });
  let unsettled=false;
  states.forEach((s,i)=>{
   const goal=poses[i],da=goal.opacity-s.opacity,dy=goal.y-s.y;
   if(Math.abs(da)>.003||Math.abs(dy)>.25)unsettled=true;
   set(s,Math.abs(da)<.003?goal.opacity:s.opacity+da*gain,Math.abs(dy)<.25?goal.y:s.y+dy*gain);
  });
  if(unsettled&&!initial)frame=requestAnimationFrame(draw);
 }
 function schedule(){if(running&&!frame){last=0;frame=requestAnimationFrame(draw)}}
 states.forEach(s=>s.el.classList.add('cinema-track'));
 root.classList.add('cinema-ready');
 draw(performance.now(),true);
 const events=['scroll','resize','orientationchange','load','focusin','focusout','play','pause'];
 events.forEach(e=>window.addEventListener(e,schedule,{passive:true,capture:e==='play'||e==='pause'}));
 // Font or image loading may alter element positions with no scroll event.
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
 if(ro)ro.observe($('#main'));
 stopCinema=()=>{
  running=false;if(frame)cancelAnimationFrame(frame);ro?.disconnect();
  events.forEach(e=>window.removeEventListener(e,schedule,e==='play'||e==='pause'));
  states.forEach(s=>{s.el.classList.remove('cinema-track');s.el.style.removeProperty('--cinema-alpha');s.el.style.removeProperty('--cinema-y')});
  root.classList.remove('cinema-ready');
 };
}

function render(){
 shell();
 const routes={index:home,portfolio,services,foundation,talent,partnerships:partners,news,contact,admin};
 $('#main').innerHTML=(routes[page]||home)();
 if(page==='admin')bindAdmin();prepareDecks();try{animate()}catch(err){stopCinema();document.documentElement.classList.remove('motion-ready','cinema-ready');console.warn(err)}
 if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
  $$('.hero-art,.portfolio-panel,.info-card').forEach(el=>{
    el.onpointermove=e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;el.style.setProperty('--glow-x',(x*100)+'%');el.style.setProperty('--glow-y',(y*100)+'%');if(el.classList.contains('hero-art')){el.style.setProperty('--tilt-x',((.5-y)*9)+'deg');el.style.setProperty('--tilt-y',((x-.5)*15)+'deg')}};
    el.onpointerleave=()=>{['--glow-x','--glow-y','--tilt-x','--tilt-y'].forEach(k=>el.style.removeProperty(k));};
  });
 }
 $$('.partner').forEach(p=>{p.addEventListener('click',e=>{if(!e.target.closest('a'))p.classList.toggle('open')});p.addEventListener('keydown',e=>{if(e.target===p&&['Enter',' '].includes(e.key)){e.preventDefault();p.classList.toggle('open')}})});
}
$('#detail').querySelector('.close-dialog').onclick=()=>$('#detail').close();
$('#detail').onclick=e=>{if(e.target===$('#detail'))$('#detail').close()};
$('#detail').addEventListener('close',()=>{$('#detail-content').innerHTML=''});
window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;$('#progress').style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%'},{passive:true});
window.addEventListener('beforeunload',e=>{if(editing&&dirty){e.preventDefault();e.returnValue=''}});
// Render published content immediately; browser storage is never a startup dependency.
function startSite(){
 try{render();document.documentElement.classList.add('site-ready')}
 catch(err){console.error('Framework startup:',err);document.documentElement.classList.remove('motion-ready');return}
 const hash=location.hash.slice(1);if(hash)setTimeout(()=>document.getElementById(hash)?.scrollIntoView(),100);
 const sessionAtStart=getSession();
 Promise.race([draftRead(),new Promise(resolve=>setTimeout(()=>resolve(null),1500))]).then(d=>{
  if(!d||dirty||pendingReads||getSession()!==sessionAtStart)return;
  try{data=normalized(d);draftActive=true;working=null;render()}catch(err){console.warn('Local draft could not be loaded:',err);document.documentElement.classList.remove('motion-ready')}
 }).catch(err=>console.warn('Local draft unavailable:',err));
}
if(window.matchMedia){const preference=matchMedia('(prefers-reduced-motion: reduce)');preference.addEventListener?.('change',()=>animate());}
startSite();
