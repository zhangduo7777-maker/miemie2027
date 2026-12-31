const {run}=require('./test14.cjs'),assert=require('node:assert/strict'),fs=require('fs');
run(async({p,ev,go,act,fill,send})=>{
 const old=require('url').pathToFileURL(require('path').resolve(process.env.BASE14||'../../2027把自己重新养一遍-V14.0/交付包/2027小羊人生工作台.html')).href;
 await p.goto(old);await act('quickStart');await act('new');await fill('name','给花浇水前先开窗');await fill('name','开窗通风');await send();await p.click('.schedule .tick');await act('nav',3);await p.fill('.paper','旧版中写下的晴天');
 await ev(async()=>{let id=uid();await album('put',id,atlas.hug);editDay(day).photos=[id];save()});
 const state=()=>ev(async()=>[money(),xp(),dayData(day).note,S.tasks[0].name,events(day).length,(await photo(dayData(day).photos[0])).length]);
 let before=await state();assert.equal(before[0],2);assert(before[5]>0);
 const [f]=await Promise.all([p.waitForEvent('download'),ev(()=>backup())]);const buffer=fs.readFileSync(await f.path());
 await go();await p.locator('#restore').setInputFiles({name:'v14.json',mimeType:'application/json',buffer});await send();await p.waitForSelector('.campGrid',{timeout:60000});await p.reload();await p.waitForSelector('.campGrid',{timeout:60000});
 assert.deepEqual(await state(),before);console.log('V14 to final, money/xp/note/name/events/photo',JSON.stringify(before));
 await act('nav',0);await act('entry12');await fill('text','带时间的随记');await send();assert.equal(await ev(()=>dayData(day).entries12.at(-1).text),'带时间的随记');
 await act('nav',3);assert.equal(await p.inputValue('.paper'),'旧版中写下的晴天');await act('mode',2);await p.click('.compareFinal summary');assert(await p.locator('.compareFinal').evaluate(el=>el.open));
 console.log('timed entry distinct from diary and expandable week PASS');
});

