// Isolated profiles and simulated install events. No physical installation.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const serve=http.createServer((req,res)=>{
 const f=req.url.split('?')[0].slice(1)||'index.html';
 const type={'index.html':'text/html; charset=utf-8','manifest.webmanifest':'application/manifest+json','sw.js':'application/javascript','icon-192.png':'image/png','icon-512.png':'image/png'}[f];
 if(/^media\/[a-zA-Z0-9_-]+\.(webp|json)$/.test(f)){
   res.setHeader('Content-Type',f.endsWith('webp')?'image/webp':'application/json');
   return fs.createReadStream('../手机部署包'+'/'+f).pipe(res);
 }
 if(!type){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',type);fs.createReadStream('../手机部署包/'+f).pipe(res);
});
const wk=process.argv.includes('wk'),live=process.env.CHECK_URL,shots=process.env.GUIDE_SHOTS;
(async()=>{
 const b=await (wk?webkit.launch():chromium.launch({channel:'msedge'}));
 try{
  if(!live)await new Promise(r=>serve.listen(0,'127.0.0.1',r));
  const site=live||'http://127.0.0.1:'+serve.address().port+'/';
  const errors=[];
  const profiles=[
   ['iPhone','iPhone AppleWebKit Mobile Safari',390,740],
   ['iPad','Macintosh AppleWebKit Safari',820,1180],
   ['微信','iPhone Mobile MicroMessenger',320,568],
   ['安卓手机','Android Mobile Chrome',360,740],
   ['安卓平板','Android Chrome',800,1280],
   ['电脑','Windows Chrome',1366,768],
   ['standalone','iPhone Mobile Safari',375,667],
   ['related','Android Mobile Chrome',412,915],['display','Android Mobile Chrome',412,915]
  ];
  for(const [name,userAgent,width,height] of profiles.slice(0,wk||live?1:undefined).filter(a=>!process.env.ONLY_GUIDE||process.env.ONLY_GUIDE===a[0])){
   const p=await b.newPage({viewport:{width,height},userAgent,hasTouch:true,isMobile:name!=='电脑',serviceWorkers:live?'allow':'block'});
   p.setDefaultTimeout(95000);p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(name=>{
    if(name==='iPad'){Object.defineProperty(navigator,'platform',{value:'MacIntel'});Object.defineProperty(navigator,'maxTouchPoints',{value:1})}
    if(name==='standalone')Object.defineProperty(navigator,'standalone',{value:true});
    if(name==='related')Object.defineProperty(navigator,'getInstalledRelatedApps',{value:async()=>[{platform:'webapp',url:new URL('./manifest.webmanifest',location.href).href}]});
    if(name==='display'){
     const mm=window.matchMedia.bind(window);
     window.matchMedia=q=>q.includes('display-mode: standalone')?{matches:true}:mm(q);
    }
   },name);
   const g=p.locator('#firstGuide[open]'),button=s=>g.locator('[data-guide="'+s+'"]').last(),tap=s=>button(s).tap();
   const snap=async suffix=>{if(shots)await p.screenshot({path:path.join(shots,name+suffix+'.png')})};
   const bounds=async()=>assert(await g.evaluate(e=>e.scrollWidth<=e.clientWidth+2&&e.getBoundingClientRect().bottom<=innerHeight+1),name);
   await p.goto(site,{waitUntil:'commit',timeout:150000});await require('./test-entry.cjs')(p);await p.waitForSelector('.welcome',{timeout:155000});
   if(['standalone','display','related'].includes(name)){
    assert.equal(await g.count(),0);assert(await p.evaluate(()=>localStorage.getItem(key+'.ui.installed')==='1'));
   }else{
    await g.waitFor();assert((await g.innerText()).includes(name),await g.innerText());await bounds();await snap('install');
    if(name==='微信'){
     await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true}));
     await tap('copy');assert.equal(await g.locator('input').inputValue(),site);
    }
    if(name==='安卓手机'||name==='电脑'){
     await p.evaluate(ok=>{
      const e=new Event('beforeinstallprompt',{cancelable:true});
      e.prompt=async()=>({outcome:ok?'accepted':'dismissed'});dispatchEvent(e)
     },name==='电脑');
     await tap('install');
     if(name==='安卓手机'){await button('exit').waitFor();await p.evaluate(()=>dispatchEvent(new Event('appinstalled')))}
     await g.waitFor({state:'detached'});
    }else await tap('exit');
   }
   if(name==='iPhone'){
    await p.tap('[data-a=quickStart]');await g.waitFor();assert.match(await g.innerText(),/新手教学/);
    const raw=()=>p.evaluate(()=>localStorage.getItem(key));
    const before=await raw();await snap('lesson');await tap('add');await tap('next');await tap('check');await tap('check');await tap('prev');await tap('next');await tap('next');await tap('star');await tap('next');
    for(let i=0;i<5;i++)await tap('place'+i);
    await bounds();await snap('map');await p.setViewportSize({width:667,height:320});await bounds();
    await tap('next');await tap('next');assert.equal(await raw(),before);
    await p.setViewportSize({width,height});
    await p.tap('header [data-a=settings]');await p.tap('#sheet [data-a=teach14]');await tap('exit');
    await p.tap('#sheet [data-a=desktop14]');await tap('exit');await p.tap('#sheet [data-a=close]');
    await p.tap('[data-a=addToday]');await p.fill('#sheet [name=name]','寄明信片');await p.tap('#sheet [type=submit]');
    if(live)await p.waitForFunction(()=>offlineReady&&navigator.serviceWorker.controller);
    await p.reload({waitUntil:'commit'});await p.waitForSelector('.agendaItem');assert.equal(await g.count(),0);assert.match(await p.locator('.agendaItem').first().innerText(),/寄明信片/);
   }else if(name==='安卓平板'){
    const act=(a,v)=>p.locator('[data-a="'+a+'"]'+(v===undefined?'':'[data-v="'+v+'"]')).first().tap();
    await act('step',1);
    for(let i=0;i<16;i++){
     await act('answer',i+'|3');
     if(i%4===3)await act('nextQ');
     if(i===3){await p.reload({waitUntil:'commit'});await p.waitForSelector('.onboard');if(await p.evaluate(()=>qPage===0))await act('nextQ')}
    }
    await act('step',3);await p.fill('#profile [name=name]','小满');await p.fill('#profile [name=pet]','团子');
    await p.tap('#profile [type=submit]');await p.evaluate(()=>actions.pick('0|1'));
    await act('generate');await act('finish');await g.waitFor();assert.match(await g.innerText(),/新手教学/);
    await tap('exit');assert.deepEqual(await p.evaluate(()=>[S.name,S.pet,S.goals.length,S.answers.filter(Boolean).length]),['小满','团子',1,16]);
   }else if(name==='iPad'||name==='电脑'){
    await p.reload({waitUntil:'commit'});await p.waitForSelector('.welcome');assert.equal(await g.count(),0);
    await p.tap('[data-a=teach14]');await tap('exit');await p.tap('[data-a=quickStart]');await p.waitForSelector('.agendaCard');assert.equal(await g.count(),0);
   }
   await p.close();console.log('PASS',name,site);
  }
  assert.deepEqual(errors,[]);
 }finally{serve.close();await b.close()}
})().catch(err=>{console.error(String(err.stack).slice(0,660));process.exitCode=1})
