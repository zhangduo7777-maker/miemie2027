const hosted=location.protocol!=='file:'&&!!document.querySelector('link[rel=manifest]'),
  recoveryKey=key+':copies:'+location.pathname;
let devicePrompt,offlineReady=false,copyJob=Promise.resolve(),copyTimer,copyData,copyProblem=false;
// Keep worker functions in a function scope. Older JavaScriptCore loses
// block-scoped bindings captured by functions declared in a top-level if.
function startOffline14(){
  if(!hosted||!('serviceWorker' in navigator))return;
  const sw=navigator.serviceWorker;
  let pending,attempt=0;
  function confirmReady(){
    offlineReady=true;
    clearTimeout(pending);
    const label=document.getElementById('offlineLabel14');
    if(label)label.textContent='离线资源已就绪。';
  }
  // A newly activated WebKit worker may control the page before it replies.
  let repairing=false;
  async function verifyLocalShell(worker,token,repair){
    if(repairing)return;
    repairing=true;
    try{
      const reg=await sw.getRegistration();
      if(!reg||reg.waiting||reg.installing||worker.state!=='activated')return;
      const prefix='sheep14:'+reg.scope+':';
      const names=(await caches.keys()).filter(k=>k.startsWith(prefix));
      if(names.length!==1)return;
      const paths=[names[0].startsWith(prefix+'cf-')?'./':'index.html','manifest.webmanifest','icon-192.png','icon-512.png',...Object.keys(MOBILE_FILES14)];
      let cache=await caches.open(names[0]);
      // After an upgrade WebKit can acknowledge puts on an empty cache
      // without retaining them. Reopen only this site's empty shell.
      if(repair&&navigator.onLine&&!(await cache.keys()).length){
        if(token!==attempt||worker!==sw.controller||reg.waiting||reg.installing)return;
        await caches.delete(names[0]);
        cache=await caches.open(names[0]);
      }
      for(const path of paths){
        const url=new URL(path,reg.scope).href;
        if((await cache.match(url))?.ok)continue;
        if(!repair||!navigator.onLine||token!==attempt)return;
        const r=await fetch(url,{cache:'reload'});
        if(!r.ok||r.redirected)return;
        const bytes=await r.arrayBuffer();
        if(MOBILE_FILES14[path]&&MOBILE_FILES14[path]!==bytes.byteLength)return;
        if(!bytes.byteLength||token!==attempt||reg.waiting||reg.installing||worker!==sw.controller)return;
        if(path===paths[0]&&!new TextDecoder().decode(bytes.slice(-96)).trim().endsWith('</html>'))return;
        await cache.put(url,new Response(bytes,{headers:{'Content-Type':r.headers.get('Content-Type')}}));
        if(!(await cache.match(url))?.ok)return;
      }
      if(token===attempt&&worker===sw.controller&&!reg.waiting&&!reg.installing)confirmReady();
    }catch{}finally{repairing=false}
  }
  function refreshOffline(){
    clearTimeout(pending);
    let token=++attempt;
    offlineReady=false;
    async function probe(n){
      if(token!==attempt)return;
      const worker=sw.controller;
      if(worker&&worker.scriptURL===new URL('./sw.js',location.href).href){
        if(n===3||n===6||n===14)verifyLocalShell(worker,token,n>=6);
        try{worker.postMessage({type:'check14',token})}catch{}
      }
      if(n<15)pending=setTimeout(()=>probe(n+1),Math.min(350*n+200,3000));
    }
    probe(0);
  }
  sw.addEventListener('message',e=>{
    if(e.data?.type!=='ready14'||e.data.token!==attempt||e.source!==sw.controller)return;
    if(e.data.ready)confirmReady();
  });
  sw.startMessages?.();
  sw.addEventListener('controllerchange',refreshOffline);
  let installing=false,retryTimer,retries=0;
  function retryShell(){
    if(installing||!navigator.onLine)return;
    clearTimeout(retryTimer);
    installing=true;
    sw.register('./sw.js').then(reg=>{
      refreshOffline();
      const worker=reg.installing;
      if(worker)worker.addEventListener('statechange',()=>{
        if(worker.state==='redundant'&&!sw.controller)scheduleRetry();
      });
      else if(!sw.controller&&!reg.active&&!reg.waiting)scheduleRetry();
    }).catch(scheduleRetry).finally(()=>{installing=false});
  }
  function scheduleRetry(){
    if(retries>=3||sw.controller)return;
    clearTimeout(retryTimer);
    retryTimer=setTimeout(retryShell,[3000,12000,30000][retries++]);
  }
  function reconnect(){
    if(!sw.controller){retries=0;retryShell()}
    else if(!offlineReady)refreshOffline();
  }
  addEventListener('online',reconnect);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reconnect()});
  retryShell();
  sw.ready.then(refreshOffline).catch(()=>{});
  addEventListener('pageshow',refreshOffline);
  refreshOffline();

}
// Local storage and the UI must still work if workers are unavailable.
try{startOffline14()}catch(error){console.warn('离线缓存暂不可用',error)}
function queueSafetyCopy(raw){
  if(demo||S.step!==6)return;
  copyData=raw;clearTimeout(copyTimer);copyTimer=setTimeout(flushCopy,550);
}
function flushCopy(){
  if(!copyData)return copyJob;
  let raw=copyData;copyData=null;
  return copyJob=copyJob.then(async()=>{
    const a=await album('get',recoveryKey)||[],time=Date.now();
    if(a[0]?.raw===raw)return;
    // Always retain the immediately preceding snapshot. Coalesce only older entries.
    if(a.length>=3&&time-a[1].time<600000)a.splice(1,1);
    a.unshift({raw,time});await album('put',recoveryKey,a.slice(0,5));copyProblem=false;
  }).catch(()=>{copyProblem=true});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushCopy()});
addEventListener('storage',e=>{
  if(!demo&&(e.key===key||e.key===null)&&lastRaw!==e.newValue){
    storageOK=false;document.body.classList.add('unsafe');
    toast('另一窗口更新了存档。请先备份当前内容，再刷新。');
  }
});
actions.recovery=async()=>{
  try{
    if(demo)return toast('请先退出示例');
    await flushCopy();const a=await album('get',recoveryKey)||[];
    pop('本机恢复点','<p>最多保留 5 份近期记录，照片共用原件。清理浏览器后可能一并消失，请定期另存完整备份。</p>'+
      (copyProblem?'<p>本次自动留存失败，请手动备份。</p>':'')+
      (a.map((x,i)=>B('restoreCopy',new Date(x.time).toLocaleString()+(x.raw===lastRaw?' · 当前':i===1&&a[0]?.raw===lastRaw?' · 上一次 ›':' ›'),'line full',i)).join('')||empty('暂时还没有恢复点'))+
      B('backup','另存完整备份','primary wide')+(a.length?B('clearCopies','清除恢复点','plain wide'):''));
    $$('#sheet [data-a=restoreCopy]').forEach(b=>b.onclick=async()=>{
      try{
        let next=validate(JSON.parse(a[+b.dataset.v].raw)),lost=0;
        for(let o of Object.values(next.days))if(o.photos){
          let ids=[];for(let id of o.photos)if(await photo(id))ids.push(id);else lost++;
          o.photos=ids;
        }
        ask('恢复所选记录？','将替换当前内容。'+next.tasks.length+' 项计划，'+next.goals.length+' 个目标。'+(lost?lost+' 张照片已删除，无法恢复。':'')+'进行中的计时将停止。',()=>{
          if(localStorage.getItem(key)!==lastRaw)return toast('其他窗口已更新，请刷新');
          let old=S;if(next.timer)next.timer=null;S=next;corrupt=false;save();
          if(!storageOK){S=old;return toast('空间不足，请先备份')}
          location.reload();
        },'恢复');
      }catch{toast('无法读取该恢复点')}
    });
  }catch{toast('本机恢复不可用，请使用文件备份')}
};
actions.clearCopies=()=>ask('清除全部本机恢复点？','保留正式手账。今后编辑将产生新的恢复点。',async()=>{
  try{await flushCopy();await album('delete',recoveryKey);closePop();toast('已清除')}catch{toast('清除失败')}
});
actions.phoneHelp=()=>pop('手机与离线使用',
  (hosted?'<p id="offlineLabel14">'+(offlineReady?'离线资源已就绪。':'请联网等待首次加载完成，再打开这里确认离线状态。')+'</p>'+B('desktop14','查看桌面使用指引','soft wide'):
  '<p>当前是离线单文件版。手机需用支持本地网页与存储的浏览器打开。若系统只提供文件预览，请使用部署后的网址。</p>')+
  '<p>各设备分别保存，换设备、切换浏览器或添加到桌面前，先导出备份，再在新入口恢复。没有云同步。</p>');
function devicePanel(){
  if(demo)return '';
  let last;try{last=localStorage.getItem(key+'.export')}catch{}
  return linkToggle13()+B('testStore13','检查本机保存能力','soft wide')+'<p>上次生成备份 · '+(last?E(last):'还没有')+(last&&daysBetween(last,today())>7||!last?'　建议本周备份':'')+'</p>'+
    (navigator.share?B('sendArchive','分享完整备份文件','outline wide'):'')+
    gap(B('recovery','本机恢复点','plain'),B('phoneHelp','手机与离线 ›','plain'));
}
async function sendFile(blob,name){
  try{
    let file=new File([blob],name,{type:blob.type});
    if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return true}
  }catch(e){if(e.name==='AbortError')return false}
  download(blob,name);toast('当前设备无法直接分享，已改为下载');return true;
}
actions.sendArchive=()=>ask('分享完整备份？','包含私人日记、照片和所有记录，请只存到自己的文件夹或发给可信设备。',()=>backup(true),'选择保存位置');
actions.sendCard=()=>$('.previewCard canvas')?.toBlob(b=>sendFile(b,'小羊手账-'+day+'.png'));
