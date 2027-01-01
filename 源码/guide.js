// Keep UI preferences out of the journal, backups, and example session.
const firstVisit14=(()=>{
 const dialog=document.createElement('dialog');
 prepareDialog14(dialog);dialog.id='firstGuide';dialog.setAttribute('aria-labelledby','guideTitle');
 const seen=new Set();
 function marked(k){
  if(seen.has(k))return true;
  for(const store of ['localStorage','sessionStorage'])try{if(window[store].getItem(key+'.ui.'+k)==='1')return true}catch{}
  return false;
 }
 function mark(k){
  seen.add(k);
  for(const store of ['localStorage','sessionStorage'])try{window[store].setItem(key+'.ui.'+k,'1');return}catch{}
 }
 const ua=navigator.userAgent, ios=/iPhone|iPod|iPad/i.test(ua)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>0),
 pad=/iPad/i.test(ua)||(ios&&/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>0),
 android=/Android/i.test(ua), wechat=/MicroMessenger/i.test(ua),
 desktop=!ios&&!android&&!/Mobile|HarmonyOS/i.test(ua), mac=desktop&&/Mac/.test(navigator.platform)&&/Safari/.test(ua)&&!/Chrome|Edg/.test(ua),
 mode=matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)');
 let view='',pageNo=0,tab=0,added=false,checked=false,star=false,installing=false,pendingLesson=false;
 // Begin the supported browser check while the illustrations are loading.
 const related=hosted&&!demo&&navigator.getInstalledRelatedApps?
  Promise.resolve().then(()=>navigator.getInstalledRelatedApps()).then(apps=>{
   const manifest=new URL('./manifest.webmanifest',location.href).href;
   if(apps.some(a=>a.platform==='webapp'&&(!a.url||new URL(a.url,location.href).href===manifest)))installed();
  }).catch(()=>{}):null;
 const standalone=()=>navigator.standalone===true||mode.matches||document.referrer.startsWith('android-app://');
 const btn=(id,label,cls='')=>'<button type="button" data-guide="'+id+'" class="'+cls+'">'+label+'</button>';
 function close(){
  view='';if(dialog.open)dialog.close();
  dialog.remove();
 }
 function show(title,tag,content,footer){
  dialog.innerHTML='<div class="gdHead"><span>'+tag+'</span>'+btn('exit',I('X',21)+'<span>关闭</span>','gdX')+'</div>'+
   '<div class="gdMain"><h2 id="guideTitle" tabindex="-1">'+title+'</h2>'+content+'</div><div class="gdFoot">'+footer+'</div>';
  if(!dialog.open){document.body.appendChild(dialog);dialog.showModal()}
  dialog.scrollTop=0;
  dialog.querySelector('h2').focus({preventScroll:true});
 }
 function installed(){
  if(demo)return;
  mark('installed');devicePrompt=null;
  if(view==='install')close();
 }
 function installation(manual=false){
  const done=standalone()||marked('installed');
  if(done&&!manual)return;
  mark('install');
  view='install';
  let device=pad?'iPad':ios?'iPhone':android?(/Mobile/i.test(ua)?'安卓手机':'安卓平板'):desktop?'电脑':'移动设备';
  const browser=browserName();
  let steps=ios?['用 Safari 打开小羊手账','点「共享」按钮，选「添加到主屏幕」','如有「作为网页 App 打开」，请开启，再点「添加」']:
    mac?['在 Safari 菜单栏点「文件」','选择「添加到程序坞」，确认名称后点「添加」']:
    desktop?['用 Chrome 或 Edge 打开本站','点地址栏的安装图标，或在浏览器菜单中找到「安装」或「应用」','确认安装，以后从应用列表打开']:
    ['用 Chrome 打开小羊手账','点右上角 ⋮ ，选「添加到主屏幕」或「安装应用」','按提示确认，再从桌面图标打开'];
  if(wechat)steps=['点微信右上角「···」','选「在浏览器打开」，或复制链接到 '+browser,'再按浏览器里的提示添加到桌面'];
  const native=devicePrompt&&!wechat&&!done&&!ios;
  const title=done?'小羊已经住下啦':wechat?'先用浏览器打开我':mac?'把小羊放进程序坞':'把小羊带到桌面';
  const lead=done?'从小羊手账图标就能回来。':wechat?'微信里无法直接安装，先把链接带到浏览器。':'以后点一下小羊图标，就能回到营地。';
  show(title,(wechat?'微信 · ':'')+device+'　/　小羊手账',
   '<div class="gdBrand"><img width="66" height="66" src="./icon-192.png" alt="小羊手账图标"><p>'+lead+'</p></div>'+
   (done?'':'<ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>')+
   '<p class="gdHint">'+(S.step===0?'建议先添加，再从图标打开填写。':'换入口前请先在设置里备份。')+'不同入口的记录可能不互通。'+(ios&&!wechat&&!done?' 找不到选项？在共享菜单底部点「编辑操作」。':'')+'</p>'+
   '<div id="gdFeedback" role="status"></div>',
   (wechat?btn('copy','复制网址','primary'):native?btn('install','添加到桌面','primary'):'')+
   btn('exit',manual?'知道了':wechat||native?'稍后再说':'继续使用网页版',wechat||native?'plain':'primary'));
 }
 async function request(){
  const event=devicePrompt;
  if(!event||installing)return;
  installing=true;devicePrompt=null;
  try{
   const res=await event.prompt();
   const choice=res?.outcome?res:await event.userChoice;
   if(choice?.outcome==='accepted'){installed();return}
  }catch{}finally{installing=false}
  if(view==='install')installation(true);
 }
 async function copy(){
  const url=new URL('./',location.href).href;
  const out=dialog.querySelector('#gdFeedback');
  try{await navigator.clipboard.writeText(url);out.textContent='已复制，请粘贴到 '+browserName()+' 打开。'}
  catch{out.innerHTML='<label>请长按复制网址<input readonly value="'+E(url)+'"></label>';out.querySelector('input').select()}
 }
 function browserName(){return ios?'Safari':desktop?'Chrome 或 Edge':'Chrome'}
 const places=['营地','探索','养成','手账','小家'];
 const tips=['安排今天，给完成的事打勾。点「看小屋」还能直接布置房间。','把年度心愿拆成小步骤，选一步排进今天。','查看行动带来的成长，看看最近照顾到了生活的哪些方面。','翻看每天的记录，写心情、放照片，周末回顾这一周。','换装、挑家具、布置房间。回营地点「陪羊玩」，放大和小羊互动。'];
 function lesson(n){
  view='lesson';pageNo=n;mark('lesson');
  const titles=['先写下今天要做的事','试着给一件小事打勾','给这周留个重点','逛逛小羊的五个地方','把回忆好好收起来'];
  const task='<span>下班后散步 10 分钟</span>';
  let body='';
  if(n===0)body='<p>赶时间就选「先记今天」，以后从设置补复盘。进入营地，点「加一件」，工作和生活都能记。</p><section><b>今日清单</b>'+btn('add',added?'已加入清单 ✓':I('Plus')+' 加一件','soft')+'</section><div class="gdDemo">'+(added?'○　':'示例　')+task+'</div>';
  if(n===1)body='<p>完成后点左边的圆圈。点错了？再点一次，按提示撤销。</p>'+btn('check','<b>'+(checked?'✓':'')+'</b>'+task,'gdTask '+(checked?'gdDone':''))+'<p class="gdReply" role="status">'+(checked?'打勾成功！再点一次试试撤销。':'点上面这条示例，试着完成它。')+'</p>';
  if(n===2)body='<p>添加时勾选「本周重点」，就能在「本周安排」看到它。一天可以做很多件事，也可以有多个重点。</p>'+btn('star','<b>'+(star?'★':'☆')+'</b> 本周重点','gdTask '+(star?'gdStar':''))+'<div class="gdDemo" role="status">'+(star?'★　下班后散步 10 分钟':'点星星，把散步设为重点')+'</div>';
  if(n===3)body='<p>点下面的小图标，看看每个地方能做什么。</p><div class="gdMap">'+places.map((s,i)=>btn('place'+i,glyph(i,32)+s,i===tab?'gdPicked':'')).join('')+'</div><div class="gdDemo" role="status"><b>'+places[tab]+'　</b>'+tips[tab]+'</div>';
  if(n===4)body='<div class="gdBrand">'+glyph(3,56)+'<p>手账保存在当前设备和浏览器里，不会自动同步。</p></div><ol><li>点右上角齿轮，选「备份全部记录」</li><li>保存好文件，换设备时选「恢复已有存档」</li></ol><p class="gdHint">随时可以在设置里重看新手教学。</p>';
  show(titles[n],'新手教学　'+(n+1)+' / 5','<div class="gdProgress">'+titles.map((_,i)=>'<i class="'+(i<=n?'lit':'')+'"></i>').join('')+'</div>'+body+
   (n<3?'<p class="gdHint">练习不会写进真实手账。</p>':''),
   '<div class="gdRow">'+(n?btn('prev','上一步','outline'):'')+btn('next',n===4?'知道了，开始使用':'下一步 ›','primary')+'</div>'+(n<4?btn('exit','跳过教学','plain'):''));
 }
 function teach(){added=checked=star=false;tab=0;lesson(0)}
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('click',e=>{
  const id=e.target.closest('[data-guide]')?.dataset.guide;
  if(!id)return;
  if(id==='exit')return close();
  if(id==='copy')return copy();
  if(id==='install')return request();
  if(id==='next')return pageNo===4?close():lesson(pageNo+1);
  if(id==='prev')return lesson(pageNo-1);
  if(id==='add')added=true;
  if(id==='check')checked=!checked;
  if(id==='star')star=!star;
  if(id.startsWith('place'))tab=Number(id.slice(-1));
  lesson(pageNo);dialog.querySelector('[data-guide="'+id+'"]')?.focus({preventScroll:true});
 });
 actions.teach14=teach;
 actions.desktop14=()=>installation(true);
 if(hosted&&!demo){
  addEventListener('appinstalled',installed);
  mode.addEventListener?.('change',()=>{if(standalone())installed()});
  addEventListener('beforeinstallprompt',e=>{
   if(wechat||ios||standalone()||marked('installed'))return;
   e.preventDefault();devicePrompt=e;
   if(view==='install'&&!installing)installation(true);
  });
 }
 return {
  init(){
   if(!hosted||demo||corrupt)return;
   if(standalone())installed();
   if(sheet.open)return;
   if(lastRaw||S.step!==0){pendingLesson=S.step<6&&marked('started')&&!marked('lesson');return}
   mark('started');
   pendingLesson=!marked('lesson');
   const offer=()=>{
    if(!marked('install')&&!marked('installed')&&!view&&!sheet.open&&S.step===0&&!lastRaw)installation();
   };
   if(related)Promise.race([related,new Promise(resolve=>setTimeout(resolve,900))]).then(offer);
   else offer();
  },
  camp(){
   if(!pendingLesson||S.step!==6)return;
   pendingLesson=false;
   if(!marked('lesson')&&!sheet.open&&!past14())queueMicrotask(()=>{if(!sheet.open&&S.step===6)teach()});
  }
 };
})();
