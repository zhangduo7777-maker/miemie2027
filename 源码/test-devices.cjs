const {chromium,webkit}=require('playwright'),fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const mode=process.argv[2]||'msedge',touch=mode!=='msedge',wk=mode==='wk';
const sizes=wk?[[375,635],[375,812],[390,844],[844,390],[375,667],[667,375],[768,1024],[1024,768],[820,1180],[1180,820],[1366,900]]:touch?[[360,800],[800,360],[320,568],[568,320],[412,915],[915,412],[600,960],[960,600],[800,1280],[1280,800]]:[[1024,600],[1280,720],[1366,768],[1440,900],[1920,1080]];
let interrupted=false;
const srv=http.createServer((q,r)=>{
 const f=q.url.slice(1)||'index.html';
 const type={'index.html':'text/html; charset=utf-8','manifest.webmanifest':'application/manifest+json','sw.js':'application/javascript','icon-192.png':'image/png','icon-512.png':'image/png'}[f];
 if(/^media\/[a-zA-Z0-9_-]+\.(webp|json)$/.test(f)){
   r.setHeader('Content-Type',f.endsWith('webp')?'image/webp':'application/json');
   return fs.createReadStream('../手机部署包'+'/'+f).pipe(r);
 }
 if(!type){r.writeHead(404);return r.end()}
 r.setHeader('Content-Type',type);
 if(f==='index.html'&&mode==='chrome'&&q.headers['sec-fetch-dest']==='empty'&&!interrupted){
   interrupted=true;r.end('<html>partial download');return;
 }
 fs.createReadStream('../手机部署包/'+f).pipe(r);
});
(async()=>{
 const b=await (wk?webkit.launch():chromium.launch({channel:mode}));
 try{
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const p=await b.newPage({viewport:{width:sizes[0][0],height:sizes[0][1]},isMobile:touch,hasTouch:touch});
  p.setDefaultTimeout(125000);const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const press=async s=>touch?p.locator(s).first().tap():p.locator(s).first().click();
  const act=a=>press('[data-a='+a+']');
  await p.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'commit'});await require('./test-entry.cjs')(p);
  await press('#firstGuide .gdFoot [data-guide=exit]');
  await act('quickStart');await press('#firstGuide .gdFoot [data-guide=exit]');await act('addToday');await p.fill('dialog [name=name]','下午取快递');await p.check('dialog [name=weekly]');
  await press('dialog [type=submit]');await act('tick');
  const inspect=async label=>{
   const result=await p.evaluate(()=>{
    const bounds=e=>e.getBoundingClientRect(),root=document.documentElement;
    const nav=Array.from(document.querySelectorAll('nav [data-a=nav]')).map(bounds);
    const dialog=document.querySelector('dialog[open]');
    return [root.scrollWidth-innerWidth,nav.length,nav.every(r=>r.x>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&r.height>=40),dialog?dialog.scrollWidth-dialog.clientWidth:0];
   });
   if(result[0]>1||result[1]!==5||!result[2]||result[3]>2)errors.push([label,result]);
  };
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   const name=width+'x'+height;
   await inspect(name+' camp');await act('weekHub14');await inspect(name+' week');await press('dialog [data-a=close]');
   for(const n of [2,1,3,4,0]){
    await press('nav [data-a=nav][data-v="'+n+'"]');await inspect(name+' tab'+n);
   }
   console.log(mode,name,'checked',JSON.stringify(errors.slice(-1)).slice(0,120));
  }
  await p.waitForFunction(()=>offlineReady&&navigator.serviceWorker.controller,null,{polling:500});
  if(mode==='chrome')assert(interrupted);
  await new Promise(r=>{srv.close(r);srv.closeAllConnections()});
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('.agendaItem.checked');
  assert.equal(await p.locator('.weekRibbon.picked').count(),1);await act('withdraw14');await press('dialog [type=submit]');
  assert.equal(await p.locator('.agendaItem.checked').count(),0);
  assert.equal(errors.length,0,JSON.stringify(errors.slice(0,8)));
  console.log('PASS',mode,'five tabs, week planner, offline persistence and withdrawal, interrupted download',interrupted);
 }finally{if(srv.listening)srv.close();await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,580));process.exitCode=1})
