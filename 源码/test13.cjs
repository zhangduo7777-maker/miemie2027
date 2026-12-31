const {chromium,webkit}=require('playwright'), {pathToFileURL}=require('url'),{resolve}=require('path'),assert=require('assert/strict'),fs=require('fs');
(async()=>{
let b=await(process.argv.includes('wk')?webkit.launch():chromium.launch({channel:'msedge'}));
try{
let p=await b.newPage({viewport:{width:390,height:844},hasTouch:true}),err=[];
p.setDefaultTimeout(11000);p.setDefaultNavigationTimeout(90000);
p.on('pageerror',e=>{console.error(e.stack?.slice(0,220));err.push(e.message)});
let ev=f=>p.evaluate(f),act=(k,v)=>p.locator('[data-a="'+k+'"]'+(v===undefined?'':'[data-v="'+v+'"]')).first().click(),send=()=>p.click('dialog [type=submit]'),fill=(k,v)=>p.fill('dialog [name='+k+']',v),ok=async x=>assert(await ev(x),x),snap=async id=>{if(!process.argv.includes('wk')){fs.mkdirSync('../验收',{recursive:true});await p.waitForTimeout(500);await p.screenshot({path:'../验收/'+id+'.jpg',quality:92})}};
await p.goto(pathToFileURL(resolve('../交付包/2027小羊人生工作台.html')).href+'#example');
await p.waitForSelector('.campGrid',{timeout:90000});
let pet=await p.locator('.pet').boundingBox();
await p.touchscreen.tap(pet.x+pet.width*.5,pet.y+pet.height*.2);
await ok('S.friend13.at(-1).i===0');
await act('nav',1);await act('lifeTool',0);await act('logMinutes',0);await ok('sheet.open&&walkMinutes(day)===15&&progress(S.goals[0])===8');
await act('close');await act('nav',3);await act('mode',3);await act('paper12');await act('pickPaper',4);await act('next13');await p.locator('.pagePaper').scrollIntoViewIfNeeded();await snap('写手账');
await act('story13');await snap('回忆');await act('close');await act('nav',0);await p.click('.toolsFinal summary');await act('letters13');await snap('信箱');await act('stamp13',0);await send();await ok('dayData(day).seal13&&page===3');
await ev(()=>{actions.nav(0);actions.trick12("3");actions.trick12("3")});await ok('S.friend13.at(-1).n===2');await ok("validate(JSON.parse(JSON.stringify(S))).edition===14");
console.log('PASS repeat guard, 5th stationery, stamps and memories');
let start=async v=>p.evaluate(v=>{S=fresh();S.base=Array(8).fill(6);S.step=4;day=today();page=0;focusGoal='';growTab=exploreTab=roomTab=0;closePop();actions.pick(v);actions.generate();actions.finish()},v);
await start('0|3');await p.click('.schedule .tick');await ok('!progress(S.goals[0])&&done(water13(day),day)===1&&money()===0');await act('batch');await p.check('[name=items][value="0"]');await send();await ok('S.tasks.length===1&&S.tasks[0].unit==="杯"&&done(S.tasks[0],day)===1');
await act('nav',1);await act('lifeDrink');await fill('num','8');await send();await ok('progress(S.goals[0])===1&&money()===2&&outdoor(2).n===1');await act('openBox13');await ok('page===4&&!!document.querySelector(".freshGift13")');await snap('首份礼物');
await act('nav',1);await act('lifeDrink');await fill('num','0');await send();await send();await ok('!progress(S.goals[0])&&!money()&&!outdoor(2).n&&!S.place.plant');
console.log('PASS drink 1/8 -> batch -> 8/8 -> first gift -> reversal');
await start('3|1');await ok('Object.keys(S.place).length===2');await act('pick12');await p.click('dialog [data-a=writeLife13]');await ok("!!document.querySelector('dialog input[name=amount]')");await act('close');await act('nav',1);
for(let i=1;i<=2;i++){await act('cash12');await fill('amount','18');await fill('what','午餐');await send();await ok('progress(S.goals[0])===1&&money()===2&&S.tasks.length===1')}
for(let i=1;i<=2;i++){await act('cash12');await act('dropCash',0);await send()}
await ok('!progress(S.goals[0])&&!money()');
await start('1|3');await ev(()=>actions.meal13());await fill('text','这一餐，和妈妈吃了面');await send();await ok('!money()&&!progress(S.goals[0])');await act('nav',3);await act('mode',3);await act('mood','sad');await ok('progress(S.goals[0])===1&&money()===2');await act('entry12');await fill('text','累了，先休息一下');await send();await act('mood','sad');await send();await ok('progress(S.goals[0])===0&&money()===0');await ev(()=>actions.dropEntry(1));await send();await ok('!progress(S.goals[0])&&!money()');
console.log('PASS cash and mood once per day, reverse last entry');
await start('0|1');await act('nav',2);await p.locator('.manageFinal summary').first().click();await act('smaller');await fill('lines','准备明天的运动鞋');await send();await send();await p.locator('.schedule .tick').last().click();await ok("progress(S.goals[0])===0&&walkMinutes(day)===0&&!outdoor(0).n&&weekStats().includes('完成 0 次')");
await start('4|2');await ok("!pieces12(S.goals[0]).join('').includes('练习题')");
await start('3|0');await ev(()=>actions.goal(S.goals[0].id));await act('fund13');await fill('n','500');await send();await ok('S.goals[0].fund13===500');await snap('存款');
await ev(()=>{actions.custom()});await act('writeGoal');await fill('name','练习自信');await p.selectOption('dialog [name=kind]','care');await send();await ok("S.goals.at(-1).type==='care'&&S.goals.at(-1).unit==='天'&&validate(structuredClone(S))");
await act('reflect13');await send();await ok('!!dayData(day).entries12.length');
assert.deepEqual(err,[]);console.log('PASS exercise prep, relationship, funding split, custom care plan');
}finally{await b.close()}
})().catch(e=>{console.error(e.message,e.stack?.slice(-300));process.exitCode=1})
