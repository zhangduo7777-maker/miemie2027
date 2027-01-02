// Rehearse a Pages production update on a single origin in an isolated browser.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const fs=require('fs'),path=require('path'),http=require('http');
const pagesSW=s=>s.replace("'index.html'","'./'").replace('version=prefix+', "version=prefix+'cf-'+");
const wk=process.argv.includes('wk'),base=process.env.OLDSITE;
if(!base)throw new Error('Set OLDSITE to the previous mobile release directory');
let root=base;
const srv=http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1);
 if(name==='index.html'){res.writeHead(308,{Location:'/'});return res.end()}
 const type={'':'text/html; charset=utf-8','manifest.webmanifest':'application/manifest+json','sw.js':'application/javascript','icon-192.png':'image/png','icon-512.png':'image/png'};
 if(/^media\/[a-zA-Z0-9_-]+\.(webp|json)$/.test(name)){
   res.setHeader('Content-Type',name.endsWith('webp')?'image/webp':'application/json');
   return fs.createReadStream(root+'/'+name).pipe(res);
 }
 if(!Object.hasOwn(type,name)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':type[name],'Cache-Control':'no-cache'});
 const f=path.join(root,name||'index.html');
 if(name==='sw.js')return res.end(pagesSW(fs.readFileSync(f,'utf8')));
 fs.createReadStream(f).pipe(res);
});
(async()=>{
 const b=await (wk?webkit.launch():chromium.launch({channel:'msedge'}));
 try{
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const url='http://127.0.0.1:'+srv.address().port+'/';
  const context=await b.newContext({viewport:{width:390,height:668},hasTouch:true,isMobile:true});
  context.setDefaultTimeout(125000);
  const errors=[];
  async function open(){
   let tab=await context.newPage();tab.on('pageerror',e=>errors.push(e.message));
   await tab.clock.setFixedTime(new Date('2027-02-03T10:00:00'));
   await tab.goto(url,{waitUntil:'domcontentloaded',timeout:150000});
   if(await tab.locator('#entry14').count())await require('./test-entry.cjs')(tab);
   await tab.waitForFunction(()=>typeof offlineReady!=='undefined'&&offlineReady,null,{polling:250}).catch(async err=>{
    console.error(errors.slice(0,2));console.error(await tab.evaluate(async()=>[document.title,document.readyState,typeof offlineReady,typeof offlineReady!=='undefined'&&offlineReady,navigator.serviceWorker.controller?.state,await caches.keys(),document.querySelectorAll('.agendaItem').length]));
    throw err;
   });
   return tab;
  }
  const state=async t=>t.evaluate(async()=>{
   const id=dayData(day).photos[0];
   return {key,photo:await photo(id),raw:JSON.parse(localStorage.getItem(key)),coins:money(),xp:xp(),today:tasksOn(day).map(t=>[t.name,done(t,day)])};
  });
  const p=await open();
  async function dismissGuide(){
   const button=p.locator('#firstGuide[open] .gdFoot [data-guide=exit]');
   if(await button.count())await button.tap();
  }
  await dismissGuide();
  await p.tap('[data-a=quickStart]');
  await dismissGuide();
  await p.evaluate(async()=>{
   S.still=true;S.pet='小满';S.bank=200;S.name='小禾';
   const g=makeGoal('读完12本书',6);S.goals.push(g);rank14();
   const a=define14(newTask('回复客户邮件',day));
   const h=define14(Object.assign(newTask('阅读 20 分钟',day,g),{repeat:'daily'}));
   const water=define14(standard13(newTask('喝水',day)));
   S.tasks.push(a,h,water);mark(a,day,1);mark(task(water.id),day,3);
   S.focus.push({name:'写提纲',d:day,at:'09:00',min:25});
   const id=uid();await album('put',id,atlas.hug);Object.assign(editDay(day),{note:'旧版手账里的春天',photos:[id],cash12:[{amount:-32,name:'书'}]});
   S.place.rug=[48,80,0,1];S.orders[day]=[h.id,water.id,a.id];commit();
  });
  const before=await state(p);assert(before.photo.length>0);assert.equal(before.coins,202);
  const previous=await p.evaluate(()=>caches.keys());
  root=path.resolve('../手机部署包');
  await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update()});
  // In WebKit a waiting worker can appear before the last cache write has landed.
  await p.waitForFunction(async ([old,expected])=>{
   const next=(await caches.keys()).find(k=>k.startsWith('sheep14:')&&!old.includes(k));
   return next&&(await navigator.serviceWorker.getRegistration())?.waiting?.state==='installed'&&
    (await (await caches.open(next)).keys()).length===expected;
  },[previous,4+fs.readdirSync(root+"/media").length],{polling:500,timeout:125000});
  const blank=await context.newPage();await p.close();
  // Allow the waiting worker to activate after the old tab closes, as in test-mobile.
  await blank.waitForTimeout(1800);
  let q=await open();await q.waitForSelector('.agendaCard');
  assert.equal(await q.locator('#firstGuide[open]').count(),0);
  assert.equal(await q.title(),'小羊手账');
  const after=await state(q);
  for(const k of Object.keys(before))assert.deepEqual(after[k],before[k],'inconsistent '+k);
  assert.deepEqual(await q.evaluate(()=>[S.pet,dayData(day).note,minutes(day),S.place.rug,document.querySelectorAll('.agendaItem').length]),['小满','旧版手账里的春天',25,[48,80,0,1],3]);
  await q.tap('[data-a=addToday]');await q.fill('dialog input[name=name]','下班买水果');await q.tap('dialog [type=submit]');
  await new Promise(r=>{srv.close(r);srv.closeAllConnections()});
  await q.reload({waitUntil:'commit'});await q.waitForSelector('.agendaCard');
  assert.equal(await q.locator('.agendaItem').count(),4);
  const last=await state(q);assert.equal(last.photo,before.photo);assert.equal(last.coins,before.coins);
  assert.deepEqual(errors,[]);console.log('PASS same-origin Pages upgrade: full stored document unchanged, photo intact, goals, credits, room, habit and focus, offline writing and restart',wk?'WebKit':'Edge');
 }finally{if(srv.listening)srv.close();await b.close()}
})().catch(e=>{console.error(e.message.slice(0,600),e.stack.split('\n').slice(-3));process.exitCode=1})
