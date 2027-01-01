const prefix='sheep14:'+self.registration.scope+':',version=prefix+'76d7a13d924ff2f3';
const media14={"media/icons12.webp":633312,"media/world13.webp":787936,"media/lamb13.webp":685650,"media/orchard13.webp":1042470,"media/cabin6.webp":376476,"media/moon.webp":676450,"media/room.webp":654650,"media/sea.webp":587910,"media/season60.webp":208008,"media/season61.webp":211904,"media/season62.webp":212562,"media/season63.webp":213878,"media/motion-hug.json":463703,"media/motion-berry.json":480939,"media/motion-clip.json":452567,"media/look-clip.webp":22710,"media/motion-denim.json":420343,"media/look-denim.webp":20626,"media/motion-raincoat.json":397215,"media/look-raincoat.webp":20278,"media/motion-sailor.json":401175,"media/look-sailor.webp":20260,"media/motion-wool.json":415435,"media/look-wool.webp":21012,"media/motion-acorn.json":432583,"media/look-acorn.webp":21706,"media/motion-crown.json":446551,"media/look-crown.webp":22348,"media/motion-mint.json":421791,"media/look-mint.webp":20922,"media/motion-lavender.json":472307,"media/look-lavender.webp":23492,"media/motion-cocoa.json":454723,"media/look-cocoa.webp":22820,"media/motion-ballet.json":436351,"media/look-ballet.webp":22278,"media/motion-glasses.json":438939,"media/look-glasses.webp":22124,"media/motion-pumpkin.json":419943,"media/look-pumpkin.webp":20880,"media/motion-winter.json":425563,"media/look-winter.webp":21094,"media/motion-night.json":397539,"media/look-night.webp":20050,"media/item-plant.webp":41766,"media/item-books.webp":39098,"media/item-rug.webp":38520,"media/item-lamp.webp":36120,"media/item-bed.webp":45612,"media/item-desk.webp":54192,"media/item-shelf.webp":44678,"media/item-sofa.webp":42188,"media/item-cat.webp":38522,"media/item-tree.webp":50294,"media/item-picture.webp":43140,"media/item-clock.webp":36610,"media/item-tea.webp":44530,"media/item-blanket.webp":46804,"media/item-radio.webp":43758,"media/item-tulip.webp":48722,"media/item-happy.webp":45870,"media/item-neutral.webp":40864,"media/item-tilt.webp":45248,"media/item-sad.webp":42076,"media/item-mad.webp":47816,"media/item-wave.webp":45472,"media/item-sip.webp":43778,"media/item-read.webp":44476,"media/item-tired.webp":45082,"media/item-run.webp":46446,"media/item-drink.webp":43954,"media/item-paint.webp":56700,"media/item-cake.webp":49224,"media/item-travel.webp":48858,"media/item-kitty.webp":47280,"media/item-sea_plant.webp":45990,"media/item-sea_books.webp":37802,"media/item-sea_rug.webp":35452,"media/item-sea_lamp.webp":36752,"media/item-sea_bed.webp":50104,"media/item-sea_desk.webp":69058,"media/item-sea_shelf.webp":36562,"media/item-sea_sofa.webp":57552,"media/item-sea_cat.webp":26664,"media/item-sea_tree.webp":73780,"media/item-sea_picture.webp":38264,"media/item-sea_clock.webp":51928,"media/item-sea_tea.webp":52008,"media/item-sea_blanket.webp":41818,"media/item-sea_radio.webp":65320,"media/item-sea_tulip.webp":54808,"media/item-moon_plant.webp":39974,"media/item-moon_books.webp":51124,"media/item-moon_rug.webp":39534,"media/item-moon_lamp.webp":47858,"media/item-moon_bed.webp":54144,"media/item-moon_desk.webp":54824,"media/item-moon_shelf.webp":45112,"media/item-moon_sofa.webp":50184,"media/item-moon_cat.webp":26858,"media/item-moon_tree.webp":50862,"media/item-moon_picture.webp":63188,"media/item-moon_clock.webp":56404,"media/item-moon_tea.webp":48616,"media/item-moon_blanket.webp":52456,"media/item-moon_radio.webp":50798,"media/item-moon_tulip.webp":50354};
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
