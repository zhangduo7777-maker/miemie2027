const {run,dest}=require('./test14.cjs'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
run(async({p,go,ev,snap,act,send,b})=>{
 await go('#example');
 await ev(async()=>{
 S.still=true;actions.journal(day);let o=editDay(day);
 for(let pic of ['hug','travel']){let id=uid();await album('put',id,atlas[pic]);(o.photos??=[]).push(id)}
 o.note='私密段落，试试在日记里写几行字。\n'.repeat(62)+'测试末行';o.stickers=['cake','hug'];o.mood='happy';o.weather='晴';o.to14='小雨';o.from14='我';o.tomorrow14='早点休息';
 let k=trophies13().findIndex(x=>x[1].includes('三日小花'));actions.stamp13(k);popSubmit({});
 actions.caption14(o.photos[1]);popSubmit({order:'1',caption:'排在前面'});
 window.draws=[];let x=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(...args){draws.push(args[0]);return x.call(this,...args)};
 });
 await p.reload();await p.waitForSelector('.campGrid');await ev(()=>{actions.journal(day);window.draws=[];let x=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(...args){draws.push(args[0]);return x.call(this,...args)}});
 let reader=await b.newPage();async function save(a,s){
 let [dl]=await Promise.all([p.waitForEvent('download'),a==='saveBookSubmit'?send():act(a)]);let f=path.join(dest,'输出样本',s+path.extname(dl.suggestedFilename()));fs.mkdirSync(path.dirname(f),{recursive:true});await dl.saveAs(f);
 await reader.goto(require('url').pathToFileURL(f).href);let sizes=await reader.evaluate(async()=>{await Promise.all([...document.images].map(x=>x.decode()));return [...document.images].map(x=>x.naturalWidth)});assert(sizes.length&&sizes.every(x=>x>0));console.log(s,fs.statSync(f).size,sizes);
 return sizes.length;
 }
 for(let i=0;i<5;i++){
 await ev(i=>{actions.pickPaper(i);draws.length=0;return actions.original14()},i);
 let q=await ev(()=>[...draws]);assert(q.some(x=>x.includes('测试末行'))&&q.some(x=>x.includes('三日小花'))&&q.includes('排在前面'));if(i===4)await snap('四季收藏-原样预览');
 let n=await save('saveProof14','私人信纸'+i);assert(n>=3);await act('close');
 await ev(()=>{draws.length=0;return actions.poster14()});assert(!/私密段落|测试末行|小雨|排在前面|三日小花/.test(await ev(()=>draws.join(''))));await save('saveProof14','隐私海报'+i);
 await p.check('[name=photos]');await p.check('[name=names]');await p.check('[name=private]');await p.waitForSelector('#save14 button');assert((await ev(()=>draws.join(''))).includes('测试末行'));await act('close');
 }
 await ev(()=>actions.story13());await snap('年度绘本-封面');while(await p.isEnabled('[data-a=turn14][data-v="1"]'))await act('turn14',1);await snap('年度绘本-结尾');await act('saveBook14');let n=await save('submitExport14'.replace('submitExport14','saveBookSubmit'),'年度绘本');assert(n===8);if(!process.argv.includes('wk'))await reader.pdf({path:path.join(dest,'输出样本','年册打印.pdf'),format:'A4',printBackground:true});
 await ev(()=>closePop());
 for(let k of ['week','plan','room','before','year']){await ev(k=>share(k),k);await p.waitForSelector('.previewCard canvas');await save('png',k);await act('close')}
})
