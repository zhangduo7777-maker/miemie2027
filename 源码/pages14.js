// The editor and both export modes share the same ordered sections.
const palettes14=[['#fff0e6','#a14e45'],['#e9f2d9','#3e6648'],['#e2f4f7','#36647d'],['#eee8fc','#584977'],['#fff1ca','#92562b']];
function sections14(o){
 let p=o.paper12||0;
 return [
 ['weather','line14','note','photos','foot'],
 ['to14','note','from14','photos','weather','foot'],
 ['photos','note','weather','foot'],
 ['closing','release14','note','tomorrow14','photos','weather','foot'],
 ['milestone','photos','note','weather','foot']
 ][p];
}
const prompts14={to14:'亲爱的',from14:'落款',line14:'今天的一句话',release14:'我想放下',tomorrow14:'明天，想对自己说'};
function mountDiary14(){
 let o=dayData(day),p=o.paper12||0,box=$('.pagePaper');if(!box)return;
 let photos=box.querySelector('.photos'),note=box.querySelector('.paper');
 box.style.setProperty('--paper14',palettes14[p][0]);box.style.setProperty('--ink14',palettes14[p][1]);
 box.querySelectorAll('.photos>div').forEach((el,i)=>{
  let id=o.photos[i];el.insertAdjacentHTML('beforeend',B('caption14',E(o.captions14?.[id]||'图注与排序'),'plain full',id));
 });
 for(let k of sections14(o)){
  if(k==='note'||k==='photos')box.append(k==='note'?note:photos);
  if(prompts14[k])box.insertAdjacentHTML('beforeend',field(day===today()?prompts14[k]:prompts14[k].replace('今天','那天').replace('明天','第二天'),input(k,o[k]||'','','data-save="field14" data-key="'+k+'" maxlength="160"')));
  if(k==='closing')box.insertAdjacentHTML('beforeend',B('end14',E(o.end14?summary14(day)+' '+o.end14.note:'收工 · 回看这一天'),'soft wide'));
  if(k==='milestone')box.insertAdjacentHTML('beforeend','<h3>'+E(themes14[+day.slice(5,7)-1])+'</h3>'+B('letters13','挑一枚里程碑贴纸','plain'));
  if(k==='foot')box.insertAdjacentHTML('beforeend',B('footprints12',countFinal(day)+' · 看足迹 ›','plain wide'));
 }
 box.insertAdjacentHTML('afterend',gap(B('original14','原样导出私密文件','primary'),B('poster14','分享海报','soft')));
 $('.journal [data-a=share]')?.remove();
 if(o.end14&&p!==3)box.insertAdjacentHTML('afterend',B('end14','收工 · '+E(summary14(day)+' '+o.end14.note),'plain full'));
}
actions.caption14=id=>{
 let o=dayData(day);
 pop('这张照片',field('图注',input('caption',o.captions14?.[id]||'','','maxlength="120"'))+field('在相册中的位置',numberInput('order',o.photos.indexOf(id)+1,1,o.photos.length))+submit('保存'),f=>{
 (o.captions14??={})[id]=f.caption;o.photos.splice(o.photos.indexOf(id),1);o.photos.splice(f.order-1,0,id);commit('已调整照片');
 });
};
let orchardImage14;
async function drawSticker14(c,i,x,y,size){
 if(!orchardImage14){
  let a=document.createElement('i');a.className='orchard13';document.body.append(a);
  let url=getComputedStyle(a).backgroundImage.slice(5,-2);a.remove();orchardImage14=await imgLoad(url);
 }
 let im=orchardImage14,w=im.width/4,h=im.height/4;c.drawImage(im,i%4*w,Math.floor(i/4)*h,w,h,x,y,size,size);
}
function wrap14(c,s,max){
 const rows=[];for(let line of String(s).split('\n')){
 let a='',w=0;for(let ch of line){let width=c.measureText(ch).width;if(w+width>max){rows.push(a);w=0;a=''}a+=ch;w+=width}rows.push(a)}
 return rows;
}
async function paintPaper14(o,d,opts){
 let p=o.paper12||0,[bg,ink]=palettes14[p],pages=[],cv,c,y;
 const style=(sz=30,bold=false)=>{c.font=(bold?'bold ':'')+sz+'px "Microsoft YaHei", sans-serif';c.fillStyle=ink;c.textBaseline='top'};
 const fresh=async()=>{
  cv=document.createElement('canvas');cv.width=960;cv.height=1358;pages.push(cv);c=cv.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,960,1358);c.fillStyle='#fffdf5';c.beginPath();c.roundRect(36,36,888,1286,34);c.fill();
  c.strokeStyle=ink+'33';c.lineWidth=2;c.stroke();style(39,true);c.fillText(papers13[p],84,81);
  style(23);c.fillText(d+'    /    '+(demo?'示例手账':'把自己重新养一遍')+'     '+(opts.names?S.name.slice(0,12):''),84,145);
  await drawSticker14(c,[11,6,7,15,14][p],764,49,126);
  c.fillText('小羊手账      '+String(pages.length).padStart(2,'0'),675,1260);
  y=213;
 };
 await fresh();
 async function text14(s,large=false,right=false){
  if(!s)return;let sz=large?34:29;
  style(sz,large);
  for(let row of wrap14(c,s,783)){
   if(y+54>1220)await fresh();
   style(sz,large);c.fillText(row,right?864-c.measureText(row).width:88,y);
   c.fillStyle=ink+'20';c.fillRect(84,y+43,790,1.5);y+=54;
  }y+=17;
 }
 if(opts.private&&o.seal13){
  await drawSticker14(c,o.seal13.i,76,y-14,92);
  style(27,true);c.fillText(o.seal13.name,186,y+18,665);y+=98;
 }
 let decals=o.stickers||[];
 for(let i=0;i<decals.length;i++){
  if(i&&i%8===0)y+=98;
  let a=await imgLoad(atlas[decals[i]]||atlas.neutral);
  c.drawImage(a,80+i%8*100,y,94,94);
 }
 if(decals.length)y+=109;
 for(let k of sections14(o)){
  if(k==='weather'&&opts.private)await text14([o.weather,o.mood&&faceNames[moods.indexOf(o.mood)]].filter(Boolean).join('    '));
  if(k==='photos'&&opts.photos)for(let id of o.photos||[]){
   let im=await imgLoad(await photo(id)),ratio=Math.min(772/im.width,(p===2?730:480)/im.height);
   let h=im.height*ratio,w=im.width*ratio;if(y+h>1200)await fresh();
   c.drawImage(im,(960-w)/2,y,w,h);y+=h+18;if(opts.private)await text14(o.captions14?.[id]);
  }
  if(k==='milestone')await text14(themes14[+d.slice(5,7)-1],true);
  if(!opts.private)continue;
  if(k==='closing'&&o.end14)await text14('收工　'+summary14(d)+' '+o.end14.note);
  if(prompts14[k]&&o[k])await text14(prompts14[k]+'　'+o[k],k==='to14',k==='from14');
  if(k==='note')await text14(o.note);
  if(k==='foot'){
   if(o.end14&&p!==3)await text14('收工　'+summary14(d)+' '+o.end14.note);
   for(let r of events(d))await text14((r.clock12||'足迹')+'　'+r.title+'　'+factsText14(r));
   for(let a of o.entries12||[])await text14(a.at+'　'+a.text);
   for(let a of S.focus.filter(f=>f.d===d))await text14('专注　'+a.name+' · '+a.min+' 分钟');
   for(let a of o.cash12||[])await text14('收支　'+a.name+'　'+a.amount+' 元');
   if(o.sleep12||o.weight12)await text14([o.sleep12&&'入睡 '+o.sleep12,o.weight12&&o.weight12+' 公斤'].filter(Boolean).join('　'));
  }
 }
 if(!opts.private){
  if(y+450>1200)await fresh();
  let im=await imgLoad(atlas[['hug','read','travel','tired','paint'][p]]||atlas.neutral);c.drawImage(im,300,y,360,360);y+=370;
  await text14('和小羊一起，慢慢走过四季。',true);
  await text14('今天留下了 '+events(d).length+' 件行动。');
 }
 return pages;
}
function printable14(title,html){
 return '<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(title)+'</title><style>body{margin:0;background:#eee7d5;font:18px/1.8 sans-serif;color:#563d30}article{box-sizing:border-box;margin:14px auto;background:#fffaf1;width:min(100%,740px);padding:6%;overflow-wrap:anywhere;break-after:page}article:last-of-type{break-after:auto}img{display:block;width:100%;max-width:740px;margin:auto}.leaf{padding:0}article:not(.leaf) img{max-height:360px;object-fit:contain}h1{color:#416149}small{color:#955d38}p{white-space:pre-wrap}@page{size:A4;margin:8mm}@media print{body{background:white}article{margin:0}img{max-height:277mm;object-fit:contain}button{display:none}}</style><button onclick="window.print()">打印 / 存为 PDF</button>'+html+'</html>';
}
function savePages14(title,html){download(new Blob([printable14(title,html)],{type:'text/html;charset=utf-8'}),title+'.html')}
let exportSerial14=0;
function export14(original){
 if(!storageOK)return toast('当前未保存，请先备份');
 let d=day,o=structuredClone(dayData(d));
 pop(original?'原样导出 · 私人文件':'分享海报 · 先看预览',
 (original?'<p>包含私人文字、心情、照片和足迹。请核对每一页后再保存。</p>':'<small>默认隐去姓名、照片、私人记录。按需选择后再预览。</small>'+checked14('names','显示我的昵称')+checked14('photos','显示照片')+checked14('private','显示私人正文、印章、足迹和金额'))+
 '<div id="proof14"></div><div id="save14"></div>');
 let form=$('#sheet form'),dest=$('#proof14'),save=$('#save14');
 async function draw(){
  let serial=++exportSerial14;dest.textContent='正在排版…';save.replaceChildren();
  try{
   let checked=k=>original||!!form.querySelector('[name="'+k+'"]')?.checked;
   let a=await paintPaper14(o,d,{names:checked('names'),photos:checked('photos'),private:checked('private')});
   if(serial!==exportSerial14||!dest.isConnected)return;
   dest.replaceChildren(...a);
   save.innerHTML=B('saveProof14',a.length===1?'确认保存 PNG':'保存全部 '+a.length+' 页 · 可打印 PDF','primary wide')+(a.length>1?a.map((_,i)=>B('single14','第 '+(i+1)+' 页 PNG','plain',i)).join(''):'');
   let title=(original?'私人手账':'分享海报')+'-'+d;
   let png=i=>a[i].toBlob(b=>b?download(b,title+'-'+(+i+1)+'.png'):toast('保存失败，请再试一次'));
   save.firstElementChild.onclick=()=>{try{if(a.length===1)return png(0);savePages14(title,a.map(c=>'<article class="leaf"><img src="'+c.toDataURL()+'"></article>').join(''))}catch{toast('生成失败，请逐页保存')}};
   for(let b of save.querySelectorAll('[data-a=single14]'))b.onclick=()=>png(b.dataset.v);
  }catch(e){if(serial===exportSerial14){dest.innerHTML=B('retry14','排版失败，点此重试','soft wide');dest.firstElementChild.onclick=draw}}
 }
 form.onchange=draw;return draw();
}
actions.original14=()=>export14(true);actions.poster14=()=>export14(false);
async function storyPages14(y){
 const h=earnHistory(),a=h.days.filter(r=>r.d.startsWith(y)),all=dates14(y+'-01-01',y+'-12-31');
 let pages=[{heading:y+'，把自己重新养一遍',body:'我和'+S.pet+'的成长绘本\n一起行动了 '+a.length+' 天。',image:atlas.hug}];
 for(let i=0;i<12;i++){
  let m=y+'-'+pad(i+1),dates=all.filter(d=>mon(d)===m);if(!dates.length)continue;
  let d=dates.find(d=>dayData(d).star12)||dates.find(d=>dayData(d).photos?.length)||dates.find(d=>dayData(d).note||dayData(d).entries12?.length)||dates.find(d=>events(d).some(r=>!repeat12(r.t)))||dates[0],o=dayData(d),x=letter14(m+'-01',m+'-31');
  let image=o.photos?.[0]?await photo(o.photos[0]):atlas[['read','paint','travel','hug'][i%4]];
  if(!image)throw Error();
  pages.push({heading:(i+1)+' 月 · '+themes14[i].split(' · ')[0],body:d+'\n'+(o.note||o.entries12?.[0]?.text||events(d)[0]?.title||'').slice(0,160)+'\n'+x.text,image,d});
 }
 let wins=h.wins.filter(w=>w.d.startsWith(y));
 pages.push({heading:'留下的改变',body:'行动 '+a.length+' 天，完成 '+h.rs.filter(r=>r.d.startsWith(y)).length+' 件小事。\n'+dims.map((n,i)=>n+' · '+h.byDim[i].filter(r=>r.d.startsWith(y)).length+' 天').join('　')+'\n'+wins.map(w=>md(w.d)+' '+w.title).join('\n'),image:atlas.cake});
 pages.push({heading:'一封年度来信',body:letter14(y+'-01-01',y+'-12-31').text+'\n'+(S.replies14?.[y]||''),image:atlas.read});
 pages.push({heading:'故事留在这里',body:'下一页，留给未来的自己。',image:atlas.wave});
 return pages;
}
actions.story13=async()=>{
 let y=day.slice(0,4),i=0;
 pop(y+' 成长绘本','<p>正在整理这一年…</p>');let owner=$('#sheet form');
 try{
 let a=await storyPages14(y);if(!owner.isConnected)return;
 const html=(p,j)=>'<article><small>'+y+'　 /　'+(j+1)+' · '+a.length+(demo?'　示例手账':'')+'</small><h1>'+E(p.heading)+'</h1><img src="'+p.image+'" alt=""><p>'+E(p.body)+'</p></article>';
 function draw(){
  owner.innerHTML='<div class="story14">'+html(a[i],i)+'</div>'+gap(B('turn14','‹ 上一页','plain',-1),B('turn14','下一页 ›','soft',1))+(a[i].d?B('journal','回到 '+a[i].d,'plain wide',a[i].d):'')+B('saveBook14','完整带走 · '+a.length+' 页','primary wide')+B('yearPrint','分享年度卡片','plain wide',y)+B('journey14','月份与来信','plain wide');
  for(let b of $$('#sheet [data-a=turn14]')){b.disabled=i+ +b.dataset.v<0||i+ +b.dataset.v>=a.length;b.onclick=()=>{i+=+b.dataset.v;draw();sheet.scrollTop=0}};
  $('#sheet [data-a=saveBook14]').onclick=()=>ask('保存私人绘本？','包含刚才预览的日记、实际成果与照片。用浏览器打开后可打印为 PDF。',()=>savePages14(y+'小羊成长绘本',a.map(html).join('')),'确认保存全部');
 }draw();
 }catch{owner.innerHTML=B('story13','照片读取失败，请重试','soft wide')}
};

