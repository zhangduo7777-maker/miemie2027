const {chromium,webkit}=require('playwright'),fs=require('fs'),assert=require('assert/strict'),{resolve}=require('path'),{pathToFileURL}=require('url');
(async()=>{let wk=process.argv.includes('wk'),b=await(wk?webkit.launch():chromium.launch({channel:'msedge'}));
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(95000);const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.replace(/file:.*?html/g,'').slice(0,400))});
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
const ev=(f,...a)=>p.evaluate(f,...a),act=(a,v)=>p.locator('[data-a="'+a+'"]'+(v==null?'':'[data-v="'+v+'"]')).first().click(),send=()=>p.click('dialog [type=submit]'),ok=async exp=>assert(await ev(exp),exp);
const form=(n,v)=>p.fill('dialog [name='+n+']',v);
await p.goto(pathToFileURL(resolve('../交付包/2027小羊人生工作台.html')).href);
await p.waitForSelector('.welcome',{timeout:60000});
await act('step',1);for(let i=0;i<16;i++){await act('answer',i+'|'+(i%5+1));if(i%4===3)await act('nextQ')}
await act('blocker',1);await act('step',3);await p.fill('#profile [name=name]','小满');await p.fill('#profile [name=pet]','团子');await p.click('#profile [type=submit]');
await ev(()=>{actions.pick('0|1');actions.pick('3|0');actions.pick('7|0')});
await act('generate');await act('finish');await ok("S.tasks.length===1&&S.tasks[0].name.includes('散步')&&S.goals.length===3");
await p.waitForTimeout(1450);await p.click('.pet');await p.waitForTimeout(330);await ok("!!document.querySelector('.inkFrame')");
await p.click('.schedule .tick');await form('num','5');await send();await ok("money()===2&&S.place.plant&&progress(S.goals[0])===1&&outdoor(0).n===1&&walkMinutes(day)===5");
await act('undo');await ok("!money()&&!progress(S.goals[0])&&!outdoor(0).n");
await p.click('.schedule .tick');await form('num','5');await send();await act('batch');for(let i of [0,1,2])await p.check('[name=items][value="'+i+'"]');await send();
await ok("S.tasks.length===4&&money()===2");await p.click('.seeds .seed');await ok("done(S.tasks[1],day)===1");
await ev(()=>actions.quantity(S.tasks[1].id));await form('num','8');await send();await ok('money()===4');
console.log('PASS onboarding, auto action, sheep frames, habit batch, quantity and undo');
await act('nav',2);await act('exploreTab',2);await ev(()=>actions.goal(S.goals[2].id));await act('smaller');await form('lines','选出两个城市\n和家人商量目的地');await send();await p.selectOption('[name=role0]','act');await p.check('[name=must0]');await p.check('[name=must1]');await send();await ok('page===0&&S.tasks.length===6');
await ev(()=>actions.tick(S.tasks[4].id));await ok('!progress(S.goals[2])');await ev(()=>actions.tick(S.tasks[5].id));await ok('progress(S.goals[2])===1');await ev(()=>actions.tick(S.tasks[4].id));await send();await ok('!progress(S.goals[2])');
await ev(()=>{actions.nav(2);actions.smaller(S.goals[1].id)});await form('lines','查火车票价格\n存入 50 元');await send();await send();await ev(()=>actions.tick(S.tasks[6].id));await ok('!progress(S.goals[1])');await ev(()=>actions.tick(S.tasks[7].id));await form('num','50');await send();await ok('progress(S.goals[1])===50');
await act('nav',1);await act('cash12');await form('amount','25.5');await form('what','午饭');await send();await ok('progress(S.goals[1])===50&&dayData(day).cash12[0].amount===-25.5');
await act('nav',3);await act('mood','happy');await act('entry12');await form('text','傍晚遇见一只小猫');await send();await act('starDay');await act('paper12');await act('pickPaper',2);
console.log(await ev(()=>[dayData(day).paper12,dayData(day).star12,dayData(day).entries12,events(day).map(x=>x.title)]));await ok("dayData(day).paper12===2&&dayData(day).star12&&document.body.innerText.includes('傍晚遇见')&&document.body.innerText.includes('查火车票价格')");
console.log('PASS project stage, savings vs expenses, journal timeline, stationery');
await act('nav',4);await act('roomTab',3);await act('treatForm');await form('name','给自己放个假');await form('price','2');await send();
let bal=await ev('money()');await act('redeem');await send();assert.equal(await ev('money()'),bal-2);
await ev(()=>actions.returnTreat(S.redeemed[0].id));await send();assert.equal(await ev('money()'),bal);
await act('nav',0);await act('timer');await send();await ev(()=>{S.timer.past=1500000;tickTime()});await ok('minutes(day)===25&&!S.timer');
await ev(()=>{actions.nav(2);actions.routine12(S.goals[0].id)});await send();if(await ev('sheet.open'))await send();await ok("S.tasks.some(t=>t.repeat==='weekly'&&t.weekdays.length===quota14(S.goals[0]).q&&t.weekdays.length===2&&!S.goals[0].weekly12)");
await ok("validate(JSON.parse(JSON.stringify(S))).edition===14");
await ev(()=>{actions.nav(2);actions.rhythm12(S.goals[0].id)});await form('q','3');await send();await send();await ok('S.goals[0].weekly12===3');await ev(()=>actions.routine12(S.goals[0].id));await ok('document.querySelectorAll("#weekdays input:checked").length===3');await ev(()=>closePop());
await act('nav',0);await act('play12');await act('trick12',3);await ok('!!document.querySelector(".apple12")');
await ev(()=>{actions.nav(2);actions.exploreTab(3);actions.trail12("2")});await ok('sheet.open');await act('close');
await ev(()=>actions.nav(3));await ok('weekData().notes.length&&monthFacts(mon(day)).notes.length');
await ev(()=>actions.share('journal'));await p.waitForSelector('canvas',{timeout:20000});await act('close');
await ev(()=>actions.nav(4));await act('away12');await ok("!!document.querySelector('.away12')");

console.log('PASS timer, rewards, refunds, weekly routine and save validation');
for(let width of [320,390,768,960,1440]){
 await p.setViewportSize({width,height:830});
 const problems=await ev(()=>{let a=[];for(let j=0;j<5;j++){
  actions.nav(j);
  for(let k=0;k<([1,3,4,4,4][j]);k++){
   if(j===1)growTab=k;if(j===2)exploreTab=k;if(j===3)mode=k;if(j===4)roomTab=k;render();
   if(document.documentElement.scrollWidth>innerWidth+1||!document.querySelector('.pet'))a.push([j,k,document.documentElement.scrollWidth]);
   for(let b of document.querySelectorAll('main [data-a]'))if(!actions[b.dataset.a]&& !['reorder'].includes(b.dataset.a))a.push('no handler '+b.dataset.a);
  }
 }return [...new Set(a)]});console.log(width,JSON.stringify(problems));assert.deepEqual(problems,[]);
}
await ev(()=>{day=maxDate;go(0)});await act('new');await form('name','跨天阅读');await send();await ev(()=>actions.tick(S.tasks.at(-1).id));await ok("today()===maxDate||!complete(S.tasks.at(-1),maxDate)");
assert.deepEqual(errors,[]);console.log('PASS 5 widths x 16 states, future date');
}finally{await b.close()}})().catch(e=>{console.error(e.message,e.stack?.slice(-350));process.exitCode=1})
