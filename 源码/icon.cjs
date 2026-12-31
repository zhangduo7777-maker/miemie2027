const {chromium}=require('playwright'),fs=require('fs'),{resolve}=require('path'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch({channel:'msedge'});
try{const p=await b.newPage();await p.goto(pathToFileURL(resolve('../交付包/2027小羊人生工作台.html')).href,{timeout:60000});await p.waitForSelector('.welcome');
for(let size of [192,512]){let png=await p.evaluate(async size=>{
let canvas=document.createElement('canvas');canvas.width=canvas.height=size;let c=canvas.getContext('2d');c.fillStyle='#ffe6a8';c.fillRect(0,0,size,size);await drawPortrait(async(url,...args)=>c.drawImage(await imgLoad(url),...args),size*.09,size*.09,size*.82,{});return canvas.toDataURL();
},size);fs.writeFileSync('icon-'+size+'.png',Buffer.from(png.split(',')[1],'base64'))}
}finally{await b.close()}})();