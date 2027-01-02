/* Run from the source directory. Optional WK_MODULE and WK_EXE select an
   older compatible Playwright / WebKit pair. No real user profile is opened. */
const {webkit}=require(process.env.WK_MODULE||'playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve('../手机部署包');
const server=http.createServer((req,res)=>{
 const f=req.url.split('?')[0].slice(1)||'index.html';
 const file=path.resolve(root,f);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end()}
 const types={html:'text/html;charset=utf-8',js:'application/javascript',json:'application/json',webmanifest:'application/manifest+json',png:'image/png',webp:'image/webp'};
 res.setHeader('Content-Type',types[f.split('.').pop()]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WK_EXE||undefined});
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=process.env.CHECK_URL||'http://127.0.0.1:'+server.address().port+'/';
 const page=await browser.newPage({userAgent:'iPhone OS 15_1 AppleWebKit Mobile Safari',viewport:{width:375,height:635},hasTouch:true,isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(40000);
 await page.addInitScript(()=>{
  delete window.structuredClone;delete Array.prototype.at;
  if(window.HTMLDialogElement){
    delete HTMLDialogElement.prototype.showModal;delete HTMLDialogElement.prototype.close;
  }
 });
 await page.goto(url,{waitUntil:'domcontentloaded'});await require('./test-entry.cjs')(page);
 const tap=s=>page.tap(s),exit=()=>tap('#firstGuide .gdFoot [data-guide=exit]');
 await exit();await tap('[data-a=quickStart]');await exit();
 await tap('[data-a=addToday]');await page.fill('dialog [name=name]','兼容测试');
 await tap('dialog [type=submit]');await tap('[data-a=tick]');
 await page.waitForSelector('.agendaItem.checked');
 for(const n of [2,1,3,4,0])await tap('nav [data-a=nav][data-v="'+n+'"]');
 assert(await page.evaluate(async()=>await warmCostume(document.querySelector('.pet .doll'))));
 await page.waitForFunction(()=>offlineReady,null,{timeout:120000,polling:500});
 const count=await page.evaluate(async()=>{
   const name=(await caches.keys()).find(k=>k.startsWith('sheep14:'));
   const cache=await caches.open(name);
   for(const [file,size] of Object.entries(MOBILE_FILES14)){
    const r=await cache.match(new URL(file,location.href).href);
    if(!r||(await r.arrayBuffer()).byteLength!==size)throw Error('Missing cached '+file);
   }
   return Object.keys(MOBILE_FILES14).length;
 });
 if(!process.env.CHECK_URL)await new Promise(r=>{server.close(r);server.closeAllConnections()});
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('.agendaItem.checked');
 assert.deepEqual(await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,S.tasks[0].name,document.querySelectorAll('.modalShade14').length]),[375,375,'兼容测试',0]);
 assert.deepEqual(errors,[]);
 console.log('PASS',url,'legacy dialogs, all tabs, checked task, animation, assets and reload',count);
 }finally{server.close();await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1})
