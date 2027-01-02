// Run with ENTRY_CODE set locally. Do not put the access code in test fixtures.
const assert=require('node:assert/strict');
module.exports=async function unlock(page,check=false){
 const code=process.env.ENTRY_CODE;
 if(!code||!/^\d{4}$/.test(code))throw Error('Set ENTRY_CODE for the current deployment');
 const entry=page.locator('#entry14'),input=entry.locator('input'),submit=entry.locator('button');
 await page.waitForSelector('#entryCode14');
 if(check){
   const locked=()=>page.evaluate(()=>typeof S==='undefined'&&typeof actions==='undefined'&&
      !document.querySelector('#firstGuide,.welcome,.agendaCard')&&document.querySelector('#app').hidden);
   assert(await locked());
   await submit.click();
   await page.waitForSelector('#entryCode14[aria-invalid=true]');
   await input.fill(code.slice(0,3));await input.press('Enter');
   assert(await locked());
   await input.fill(String((Number(code)+1)%10000).padStart(4,'0'));
   await submit.click();await page.waitForFunction(()=>document.getElementById('entryMsg14').textContent.includes('不对'));
   assert.equal(await input.inputValue(),'');
   assert(await locked());
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('#entryCode14');
   assert(await locked());
 }
 await input.fill(code);await submit.click();await page.waitForSelector('#entry14',{state:'detached'});
};
if(require.main===module){
 const {webkit,chromium}=require('playwright'),http=require('http'),fs=require('fs');
 const server=http.createServer((req,res)=>{
   const f=req.url.split('?')[0].slice(1)||'index.html';
   if(!/^(index\.html|manifest\.webmanifest|icon-\d+.png|media\/[\w-]+\.(webp|json))$/.test(f)){res.writeHead(404);return res.end()}
   res.setHeader('Content-Type',({html:'text/html;charset=utf-8',webp:'image/webp',webmanifest:'application/manifest+json',png:'image/png',json:'application/json'})[f.split('.').pop()]);
   fs.createReadStream('../手机部署包/'+f).pipe(res)
 });
 (async()=>{
 const wk=process.argv.includes('wk');
 const browser=await(wk?webkit.launch():chromium.launch({channel:'msedge'}));
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=process.env.CHECK_URL||'http://127.0.0.1:'+server.address().port+'/';
 for(const [w,h] of (wk?[[375,635],[820,1180]]:[[360,740],[320,568],[1366,768]])){
   const errors=[];
   const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w<1000,hasTouch:w<1000,serviceWorkers:'block'});
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(20000);
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await page.waitForSelector('#entry14');
   await page.waitForFunction(()=>document.querySelector('#entry14 img').naturalWidth>0);
   if(process.env.ENTRY_SHOTS)await page.screenshot({path:process.env.ENTRY_SHOTS+'/'+w+'.png'});
   await module.exports(page,true);
   await page.waitForSelector('.welcome');
   await page.click('#firstGuide .gdFoot [data-guide=exit]');
   await page.click('[data-a=quickStart]');
   await page.click('#firstGuide .gdFoot [data-guide=exit]');
   await page.waitForSelector('.agendaCard');await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForSelector('.agendaCard');
   assert.equal(await page.locator('#entry14').count(),0);
   assert.deepEqual(errors,[]);
   console.log('PASS entry',w,h,'empty, partial, invalid, locked reload, correct, install, teaching, return');
   await page.close();
 }
 }finally{server.close();await browser.close()}
 })().catch(e=>{console.error(String(e.stack).slice(0,460));process.exitCode=1})
}
