const fs=require('fs'), sharp=require('sharp');
(async()=>{
for(const name of ['world13','lamb13','orchard13','icons12']){
 await sharp('art/'+name+'.png').webp({quality:92,alphaQuality:92}).toFile('art/'+name+'.webp')
}
const motions=JSON.parse(fs.readFileSync('art/motion.json','utf8'));
for(const [n,frames] of Object.entries(motions))for(const f of frames){
 const buf=Buffer.from(f[2].split(',')[1],'base64');
 const out=await sharp(buf).resize({width:284,withoutEnlargement:true}).webp({quality:87,alphaQuality:91}).toBuffer();
 if(out.length<buf.length)f[2]='data:image/webp;base64,'+out.toString('base64');
}
fs.writeFileSync('art/small13.json',JSON.stringify(motions))
})().catch(e=>{console.error(e);process.exitCode=1})
