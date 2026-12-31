import {mkdir,rm,cp,readFile,writeFile,readdir} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist');
for(const name of await readdir('.')){
 if(!/^[\w-]+\.html$/.test(name)&&!['style.css','pricing.css','staff.css','app.js','content.js','fallback.js','staff.js','staff-math.js'].includes(name))continue;
 if(name.endsWith('.html')){
 let html=await readFile(name,'utf8');
 html=html.replace(/app\.js(?:\?v=\d+)?/g,'app.js?v=4').replace(/Admin portal/gi,'Editor mode').replace(/Admin code/g,'Editor code').replace(/<title>Admin \|/,'<title>Editor |');
 if(!html.includes('staff.html')&&name!=='staff.html')html=html.replace(/(<a href="admin\.html">Editor mode<\/a>)/,'<a href="https://billing.stripe.com/p/login/14A00kcaOewkd76bDrdUY00">Customer Dashboard</a><a href="staff.html">Staff Dashboard</a>$1');
 await writeFile('dist/'+name,html);
 }else await cp(name,'dist/'+name);
}
await cp('assets','dist/assets',{recursive:true});await cp('_routes.json','dist/_routes.json');
console.log('Framework public site built in dist/');
