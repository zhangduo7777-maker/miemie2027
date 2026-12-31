// Optional V12.0 real-file compatibility check. Each run creates an isolated browser context.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const old=process.argv[2]||'../../2027把自己重新养一遍-V12.0/交付包/2027小羊人生工作台.html',newer='../交付包/2027小羊人生工作台.html',
   b=await chromium.launch({channel:'msedge'}),p=await b.newPage(),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(60000);
 async function open(f){await p.goto(pathToFileURL(path.resolve(f)).href);await p.waitForSelector('.welcome,.campGrid')}
 async function exportData(){
   let [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>backup())]);
   return fs.readFileSync(await dl.path());
 }
 async function restore(data){
   await p.locator('#restore').setInputFiles({name:'test.json',mimeType:'application/json',buffer:data});
   await p.click('dialog [type=submit]');await p.waitForSelector('dialog',{state:'hidden'});
 }
 const read=()=>p.evaluate(async()=>({bal:money(),wear:S.wear,pic:(await photo(S.days[day].photos[0])).length,layout:S.place,other:S.layouts,pet:S.pet,notes:S.days[day].note,plan:S.tasks[0].name}));
 try{
   await open(old);
   await p.evaluate(async()=>{
     actions.quickStart();S.pet='小桃';S.bank=120;let t=newTask('读两页书',day);S.tasks.push(t);mark(t,day,1);
     let id=uid();await album('put',id,atlas.read);S.days[day]={note:'秋日读书',photos:[id],mood:'hug'};
     S.place.plant=[34,66,15,1.05];setRoom(1);actions.item('sea_plant');setRoom(0);actions.item('berry');
   });
   await p.click('dialog [type=submit]');
   let before=await read(),data=await exportData();
   assert.equal(JSON.parse(data).v,12);assert(before.wear.head==='berry');assert(before.other[6].sea_plant);
   await open(newer);await restore(data);assert.deepEqual(await read(),before);
   await p.reload();await p.waitForSelector('.campGrid');assert.deepEqual(await read(),before);
   let copy=await exportData();assert.equal(JSON.parse(copy).v,14);
   await restore(copy);assert.deepEqual(await read(),before);
   console.log('PASS V12.0 export > V14 restore > reload > V14 backup > V14 restore incl photo, 2 room layouts, outfit, balance, journal and tasks');
   await p.evaluate(()=>actions.nav(0));
   await p.click('main [data-a=pet]');await p.waitForTimeout(550);
   assert.deepEqual((await read()).wear,before.wear);
   await p.evaluate(()=>{actions.nav(4);S.still=true;save();render()});
   const pt=await p.locator('.piece[data-v=plant]').boundingBox();
   console.log('drag target',await p.evaluate(pt=>document.elementFromPoint(pt.x+pt.width/2,pt.y+pt.height/2)?.closest('button')?.className,pt));await p.mouse.move(pt.x+pt.width/2,pt.y+pt.height/2);await p.mouse.down();
   await p.mouse.move(pt.x+pt.width/2+55,pt.y+pt.height/2-10,{steps:8});await p.mouse.up();
   const after=await read();assert.notEqual(after.layout.plant[0],34);
   await p.reload();await p.waitForSelector('.campGrid');assert.deepEqual(await read(),after);
   console.log('PASS pet with clothes, furniture drag and persistence');
   assert.deepEqual(errors,[]);
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
