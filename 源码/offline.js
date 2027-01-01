const prefix='sheep14:'+self.registration.scope+':',version=prefix+'@VERSION@';
const media14=/*@ASSETS@*/{};
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png',...Object.keys(media14)].map(k=>new URL(k,self.registration.scope).href);

// Keep the previous worker and its cache in service until every new resource
// is fully written. Some WebKit builds resolve addAll before a large body is available.
async function prepareShell(){
  const cache=await caches.open(version);
  const queue=files.slice();
  async function download(){
   while(queue.length){
    const url=queue.shift();
    if(await cache.match(url))continue;
    const r=await fetch(url,{cache:'reload'});
    if(!r.ok||r.redirected)throw Error('Resource unavailable: '+url);
    const body=await r.arrayBuffer();
    const size=media14[url.slice(self.registration.scope.length)];
    if(size&&body.byteLength!==size)throw Error('Incomplete media: '+url);
    if(!body.byteLength)throw Error('Empty resource: '+url);
    if(url===files[0]&&!new TextDecoder().decode(body.slice(-96)).trim().endsWith('</html>'))
      throw Error('Incomplete page');
    await cache.put(url,new Response(body,{headers:{'Content-Type':r.headers.get('Content-Type')}}));
    if(!(await cache.match(url)))throw Error('Resource not persisted: '+url);
   }
  }
  await Promise.all(Array.from({length:4},download));
}
self.addEventListener('install',e=>e.waitUntil(prepareShell()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(let key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  let address=new URL(e.request.url);address.search='';address.hash='';
  let key=address.href===self.registration.scope?files[0]:address.href;
  if(files.includes(key))e.respondWith(caches.match(key,{cacheName:version}).then(r=>r||fetch(e.request)));
});

let checking, retryAfter=0;
async function checkShell(){
  const cache=await caches.open(version);
  const urls=new Set((await cache.keys()).map(r=>r.url));
  if(files.every(url=>urls.has(url)))return true;
  if(Date.now()<retryAfter||self.registration.waiting||self.registration.installing)return false;
  retryAfter=Date.now()+30000;
  await prepareShell();
  return true;
}
self.addEventListener('message',e=>{
  if(e.data?.type!=='check14'||!e.source)return;
  e.waitUntil((async()=>{
    let ready=false;
    try{
      checking??=checkShell().finally(()=>{checking=null});
      ready=await checking;
    }catch{}
    e.source.postMessage({type:'ready14',token:e.data.token,ready});
  })());
});
