const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
let upgrade=false;
const srv=http.createServer((q,r)=>{
 let f=q.url.split('?')[0].slice(1)||'index.html';
 if(/^media\/[a-zA-Z0-9_-]+\.(webp|json)$/.test(f)){
   r.setHeader('Content-Type',f.endsWith('webp')?'image/webp':'application/json');
   return fs.createReadStream('../手机部署包'+'/'+f).pipe(r);
 }
 if(!['index.html','manifest.webmanifest','sw.js','icon-192.png','icon-512.png'].includes(f)){r.writeHead(404);return r.end()}
 r.setHeader('Content-Type',({'js':'application/javascript','html':'text/html; charset=utf-8','webmanifest':'application/manifest+json','png':'image/png'})[f.split('.').at(-1)]);
 if(f==='sw.js'&&upgrade){r.end(fs.readFileSync('../手机部署包/sw.js','utf8').replace(/version=prefix\+'[^']+'/,"version=prefix+'test-update'"));return}
 fs.createReadStream('../手机部署包/'+f).pipe(r)
});
(async()=>{
const b=await (process.argv.includes('wk')?require('playwright').webkit.launch():chromium.launch({channel:'msedge'}));
try{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const ctx=await b.newContext({isMobile:true,hasTouch:true,viewport:{width:375,height:812}}),p=await ctx.newPage();
 p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(110000);let errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'commit'});await require('./test-entry.cjs')(p);
 await p.waitForSelector('.welcome',{timeout:110000});console.log('loaded',await p.evaluate(()=>[hosted,!!navigator.serviceWorker,typeof structuredClone]));await p.waitForFunction(()=>offlineReady&&navigator.serviceWorker.controller!==null);
 await p.tap('#firstGuide .gdFoot [data-guide=exit]');await p.tap('[data-a=quickStart]');await p.tap('#firstGuide .gdFoot [data-guide=exit]');await p.tap('[data-a=addToday]');await p.fill('dialog [name=name]','读书 20 分钟');await p.tap('dialog [type=submit]');
 console.log('cached',await p.evaluate(async()=>[navigator.serviceWorker.controller?.state,!!(await caches.match('./index.html'))]));// Stop the only content source in WebKit. Playwright's offline emulation can abort even cached navigations there.
 const port=srv.address().port;
 await p.evaluate(async()=>{await caches.open('sheep13:keep');await caches.open('another-app');});
 await new Promise(resolve=>{srv.close(resolve);srv.closeAllConnections()});console.log('local site stopped');
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('.campGrid');
 assert(await p.evaluate(()=>hosted&&S.tasks[0].name==='读书 20 分钟'&&document.documentElement.scrollWidth<=innerWidth));
 await p.tap('.agendaMore');await p.tap('#sheet [data-a=timer]');assert.equal(await p.inputValue('[name=duration]'),'20');assert.deepEqual(errors,[]);
 await new Promise(r=>srv.listen(port,'127.0.0.1',r));upgrade=true;
 await p.evaluate(async()=>{let r=await navigator.serviceWorker.ready;await r.update()});
 async function poll(page,mode){
  for(let i=0;i<240;i++){
   const s=await page.evaluate(async()=>{let r=await navigator.serviceWorker.getRegistration();return [r?.waiting?.state,r?.active?.state,await caches.keys()]});
   if(i%20===0)console.log(mode,i,s);
   let a=s[2];const update=a.find(k=>k.endsWith(':test-update'));
   const complete=update&&await page.evaluate(async k=>(await (await caches.open(k)).keys()).length===4+Object.keys(MOBILE_FILES14).length,update);
   if(complete&&a.includes('sheep13:keep')&&a.includes('another-app')&&(mode==='waiting'?s[0]==='installed':s[1]==='activated'&&a.filter(k=>k.startsWith('sheep14:')).length===1))return;
   await page.waitForTimeout(250)
  }
  throw Error('Cache activation timeout '+mode)
 }
 await poll(p,'waiting');
 let context=p.context(),url=p.url(),q=await context.newPage();await p.close();
 await q.waitForTimeout(1800);
 await q.goto(url,{timeout:90000});await q.waitForSelector('.campGrid',{timeout:60000});await q.waitForFunction(()=>offlineReady,null,{timeout:110000,polling:500});
 await poll(q,'active');
 await q.waitForTimeout(600);let finalKeys=await q.evaluate(()=>caches.keys());console.log('cache rotation',finalKeys);assert.equal(finalKeys.filter(k=>k.startsWith('sheep14:')).length,1);assert(await q.evaluate(()=>!!S.tasks[0]));console.log('PASS phone viewport, touch, service worker, offline reload with plan, timer defaults');
}finally{if(srv.listening)srv.close();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
