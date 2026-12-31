const {run}=require('./test14.cjs'),assert=require('node:assert/strict');
run(async({p,ev,go,act,snap,send,fill})=>{
 await go();await act('demo');await p.waitForSelector('.campGrid',{timeout:40000});await act('nav',3);await p.fill('.paper','示例专用');
 await ev(()=>{let t=S.treats[0];actions.redeem(t.id);popSubmit({})});let base=await ev(()=>money());await p.reload();await p.waitForSelector('.campGrid',{timeout:40000});assert.deepEqual(await ev(()=>[money(),dayData(day).note]),[base,'示例专用']);await act('exit');await p.waitForSelector('.welcome',{timeout:40000});assert.equal(await ev(()=>lastRaw),null);
 console.log('example edit + redeem + reload + exit clean');
 await act('step',1);for(let i=0;i<16;i++){await act('answer',i+'|'+(i%5+1));if(i%4===3)await act('nextQ')}
 await act('blocker',1);await act('step',3);await p.fill('#profile [name=name]','小满');await p.fill('#profile [name=pet]','团子');await act('switchRoom',1);await p.click('#profile [type=submit]');
 await ev(()=>{for(let s of ['0|1','3|0','6|0','1|0','7|0','5|0','2|1','6|3','7|2','4|2'])actions.pick(s)});
 await act('generate');assert.deepEqual(await ev(()=>[S.goals.length,mains14().length,S.room,S.name,S.pet,S.answers.filter(Boolean).length]),[10,3,6,'小满','团子',16]);
 console.log('T01 obstacle comparison',await ev(()=>[0,1,2,3,4,5].map(n=>{S.reason12=n;let o=idea12(0),t=planned14(o);return [approaches[n],t.name,t.time]})));await ev(()=>{S.reason12=1;render()});
 await act('finish');assert.equal(await ev(()=>S.tasks.length),1);await p.click('.schedule .tick');await fill('num',5);await send();assert.deepEqual(await ev(()=>[money(),xp(),!!S.place.sea_plant,walkMinutes(day),outdoor(0).n]),[2,10,true,5,1]);await act('openBox13');await p.waitForSelector('.freshGift13');await act('nav',0);await act('end14');await send();await act('nav',3);assert((await p.locator('main').innerText()).includes('散步'));console.log('T01 complete, gift, day close, journal PASS');
 await act('nav',2);let ids=await ev(()=>S.goals.map(g=>g.id));await p.locator('.manageFinal summary').nth(1).click();await act('pin14',ids[1]);await p.locator('.manageFinal summary').nth(2).click();await act('main14',ids[2]);await p.locator('summary').filter({hasText:'心愿清单'}).first().click();await act('main14',ids[4]);await act('goal',ids[4]);await act('goalState',ids[4]+'|paused');await send();assert.equal(await ev(()=>mains14().length),2);await ev(id=>actions.goal(id),ids[4]);await act('goalState',ids[4]+'|');await send();await p.reload();await p.waitForSelector('.campGrid',{timeout:40000});assert.deepEqual(await ev(()=>mains14().map(g=>g.id)),[ids[1],ids[0],ids[4]]);console.log('T02 rank 10 wishes/3 active, pause, resume, persist PASS');
 await ev(()=>{actions.journal(day);actions.write13()});await p.fill('.paper','给以后留一张纸');await act('nav',4);await act('away12');await p.click('.piece[data-v=sea_plant]');let first=await ev(()=>S.place.sea_plant[0]);await act('shift14',3);assert.equal(await ev(()=>S.place.sea_plant[0]),first+4);
 await act('undo');await act('nav',3);assert.equal(await p.inputValue('.paper'),'给以后留一张纸');
 await ev(()=>{actions.nav(0);turn14=0;actions.batch()});for(let i of [0,1,3])await p.check('[name=items][value="'+i+'"]');await send();await act('nav',1);await act('lifeDrink');await fill('num',8);await send();assert.equal(await ev(()=>money()),4);
 await act('nav',0);await act('timer');await send();await act('close');await act('nav',2);await p.reload();await p.waitForSelector('.campGrid',{timeout:40000});await ev(()=>{S.timer.past=1500000;tickTime()});await send();assert.equal(await ev(()=>minutes(day)),25);
 console.log('room, habits, timer refresh PASS');
 await ev(()=>{S=fresh();day=today();page=0;actions.quickStart();editDay(day).note='保留我';save();actions.resumeBase()});
 await ev(()=>{S.answers=Array(16).fill(4);qPage=3;actions.nextQ();actions.resumeLater()});assert.equal(await ev(()=>dayData(day).note),'保留我');console.log('quick return to review PASS');
})
