const {run,dest,file}=require('./test14.cjs'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const base13=process.env.BASE13||'../../V14.0开发交接/开发基线/V13基线.html';
run(async({p,b,ev,act,go,send,snap})=>{
 await p.goto(require('url').pathToFileURL(path.resolve(base13)).href);await p.waitForSelector('.welcome');
 const backup=async()=>{let [dl]=await Promise.all([p.waitForEvent('download'),ev(()=>backup())]);return JSON.parse(fs.readFileSync(await dl.path()))};
 const summary=()=>ev(async()=>({money:money(),xp:xp(),room:S.room,place:S.place,layouts:S.layouts,wear:S.wear,owned:S.owned,buys:S.buys,redeemed:S.redeemed,pet:S.pet,seal:dayData(day).seal13?.name,note:dayData(day).note,cash:dayData(day).cash12,photo:(await photo(dayData(day).photos[0])).length,days:earnHistory().days.map(x=>x.d),habit:S.tasks[0].weekdays,task:S.tasks[0].name,amount:done(S.tasks[0],day)}));
 await ev(async()=>{
 actions.quickStart();S.bank=250;S.pet='小麦';S.still=true;let t=newTask('阅读',plus(day,-4));Object.assign(t,{repeat:'weekly',weekdays:[0,1,2,3,4,5,6],unit:'页',n:10});S.tasks.push(t);
 for(let i of [4,2,0])mark(t,plus(day,-i),10);
 let id=uid();await album('put',id,atlas.read);Object.assign(editDay(day),{note:'测试升级',photos:[id],mood:'hug',cash12:[{amount:-32,name:'书'}]});
 actions.stamp13(trophies13().findIndex(r=>r[1].includes('三日小花')));popSubmit({});
 S.place.plant=[28,70,0,1];setRoom(1);actions.item('sea_plant');setRoom(2);actions.item(collections[2][0]);setRoom(0);
 actions.item('clip');popSubmit({});actions.item('denim');popSubmit({});actions.refund('denim');popSubmit({});actions.item('clip');
 S.treats.push({id:uid(),name:'热可可',cost:5,g:''});actions.redeem(S.treats[0].id);popSubmit({});save();
 });
 let before=await summary(),v13=await backup();assert.equal(v13.v,13);console.log('V13',JSON.stringify(before));let old=await ev(()=>localStorage.getItem(key));
 await go();await act('quickStart');
 const attach=async data=>p.locator('#restore').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(typeof data==='string'?data:JSON.stringify(data))});
 const restore=async data=>{await attach(data);await p.waitForSelector('#sheet[open] [type=submit]');await send();await p.waitForSelector('#sheet',{state:'hidden'})};
 await attach(v13);await act('close');assert.equal(await ev(()=>money()),0);await restore(v13);assert.deepEqual(await summary(),before);
 let copy=await backup();assert.equal(copy.v,14);await ev(()=>{localStorage.removeItem(key)});await p.reload();await p.waitForSelector('.welcome');await restore(copy);await restore(copy);await p.reload();await p.waitForSelector('.campGrid');assert.deepEqual(await summary(),before);
 for(let bad of ['[',JSON.stringify(copy).slice(0,-42),{...copy,v:99},{...copy,photos:{}},{...copy,photos:{[Object.keys(copy.photos)[0]]:'data:image/webp;base64,AAAA'}}]){
 await ev(()=>{notice.className=''});await attach(bad);await p.waitForFunction(()=>notice.classList.contains('show')&&notice.innerText.includes('无法识别'));assert.deepEqual(await summary(),before)}
 console.log('T13 cancel/restore + empty V14 x2 + 5 malformed cases PASS');
 await ev(()=>{window.set14=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')}});await attach(copy);await send();await p.waitForFunction(()=>!storageOK);assert.deepEqual(await summary(),before);await ev(()=>{Storage.prototype.setItem=window.set14;closePop();save()});await ev(()=>actions.recovery());await p.waitForSelector('[data-a=restoreCopy]');await snap('恢复点');await act('close');
 await p.goto(require('url').pathToFileURL(path.resolve(base13)).href);await p.waitForSelector('.campGrid');assert.equal(await ev(()=>localStorage.getItem(key)),old);assert.deepEqual(await summary(),before);
 let disabled=await b.newPage();await disabled.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})});await disabled.goto(file);await disabled.waitForSelector('#sheet[open]');console.log('Storage blocked:',await disabled.locator('dialog').innerText());assert(await disabled.evaluate(()=>!storageOK));console.log('T13 quota, disabled, old store preserved PASS');
})
