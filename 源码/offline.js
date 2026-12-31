const prefix='sheep14:'+self.registration.scope+':',version=prefix+'@VERSION@';
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(k=>new URL(k,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files))));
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
// Confirm all four URL entries in this controller's own cache without reading the HTML body.
self.addEventListener('message',e=>{
  if(e.data?.type!=='check14'||!e.source)return;
  e.waitUntil((async()=>{
    let ready=false;
    try{
      if(await caches.has(version)){
        const urls=new Set((await (await caches.open(version)).keys()).map(r=>r.url));
        ready=files.every(x=>urls.has(x));
      }
    }catch{}
    e.source.postMessage({type:'ready14',token:e.data.token,ready});
  })());
});
