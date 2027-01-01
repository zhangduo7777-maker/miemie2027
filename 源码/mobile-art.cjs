const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
 const p=await browser.newPage();
 const ART={};
 for(const key of ['room','sea','moon','coast','cosmos','sheep','dress','furn'])
   ART[key]='data:image/webp;base64,'+fs.readFileSync('art/'+key+'.webp','base64');
 await p.evaluate(data=>{window.ART=data},ART);
 await p.addScriptTag({content:fs.readFileSync('illustration.js','utf8')});
 const atlas=await p.evaluate(async()=>{
  window.imgLoad=async url=>{const i=new Image();i.src=url;await i.decode();return i};
  await loadArt();return atlas;
 });
 const keys=Object.keys(atlas);
 if(keys.length!==80||keys.some(k=>!atlas[k].startsWith('data:image/webp;base64,')))throw Error('Invalid atlas');
 fs.writeFileSync('art/mobile13.json',JSON.stringify(atlas));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
