const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),{resolve}=require('path');
(async()=>{const b=await chromium.launch({channel:'msedge'});try{
const p=await b.newPage({viewport:{width:390,height:844}});fs.mkdirSync('../验收',{recursive:true});p.on('pageerror',e=>console.log(e.stack?.replace(/file:.*?html/g,'').slice(0,450)));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,400))});p.setDefaultTimeout(30000);
let url=pathToFileURL(resolve('../交付包/2027小羊人生工作台.html')).href;
async function snap(id){await p.waitForTimeout(1430);await p.screenshot({path:'../验收/'+id+'.jpg',quality:90})}
await p.goto(url+"#example",{timeout:70000});
await p.waitForSelector('main');for(let i of [0,2,1,3,4]){await p.locator('nav [data-v="'+i+'"]').click();await snap('页'+i)}
await p.setViewportSize({width:1366,height:920});await p.locator('nav [data-v="0"]').click();await snap('电脑');
await p.setViewportSize({width:390,height:844});await p.evaluate(()=>{growTab=2;go(1)});await snap('花田');await p.evaluate(()=>{exploreTab=3;go(2)});await snap('旅行');await p.evaluate(()=>{S=fresh();page=0;render()});await p.setViewportSize({width:390,height:844});await snap("欢迎");await p.click('[data-a=quickStart]');await p.setViewportSize({width:375,height:812});await snap('新手');await p.click('[data-a=batch]');await snap('多选');
}finally{await b.close()}})().catch(e=>{console.log(e);process.exitCode=1})
