"""Build an independent HTTPS deployment. No data, no external resources."""
import base64, hashlib, json, zipfile
from build import SOURCE, APP
SITE = SOURCE.parent / "手机部署包"
def mobile():
    SITE.mkdir(exist_ok=True)
    manifest = dict(name="小羊手账", short_name="小羊手账",
        start_url="./", scope="./", related_applications=[dict(platform="webapp",url="./manifest.webmanifest",id="./")], display="standalone", lang="zh-CN",
        background_color="#fbf7e7", theme_color="#fbf7e7",
        icons=[dict(src=f"icon-{n}.png", sizes=f"{n}x{n}", type="image/png") for n in (192,512)])
    page=APP.read_text(encoding="utf-8").replace("<title>",'<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png"><title>')
    # Keep the portable build self contained. On HTTPS send just the app and
    # the two default portraits first, with all other art loaded on demand.
    assets={}
    (SITE/'media').mkdir(exist_ok=True)
    def asset(name,data):
        path='media/'+name
        assert path not in assets
        (SITE/path).write_bytes(data)
        assets[path]=len(data)
        return path
    def unpack(url):
        return base64.b64decode(url.split(',',1)[1],validate=True)
    def compact(obj):
        return json.dumps(obj,separators=(',',':'))
    start, embedded=page.split('const ART=',1)
    pictures,embedded=embedded.split(', FLIPS=',1)
    frames,end=embedded.split(';</script>',1)
    for sheet in ['icons12','world13','lamb13','orchard13']:
        raw=(SOURCE/'art'/(sheet+'.webp')).read_bytes()
        encoded='data:image/webp;base64,'+base64.b64encode(raw).decode()
        assert encoded in start
        start=start.replace(encoded,asset(sheet+'.webp',raw))
    art={k:asset(k+'.webp',unpack(v)) for k,v in json.loads(pictures).items()
         if k not in ('coast','cosmos','sheep','dress','furn')}
    flips={}
    for k,items in json.loads(frames).items():
        pack=asset('motion-'+k+'.json',compact([f[2] for f in items[1:]]).encode())
        if k not in ('berry','hug'):
            items[0][2]=asset('look-'+k+'.webp',unpack(items[0][2]))
        flips[k]=dict(frames=[items[0]]+[f[:2] for f in items[1:]],pack=pack)
    atlas=json.loads((SOURCE/'art/mobile13.json').read_text(encoding='utf-8-sig'))
    assert len(atlas)==80
    tiles={k:asset('item-'+k+'.webp',unpack(v)) for k,v in atlas.items() if k not in flips}
    page=(start+'const ART='+compact(art)+', FLIPS='+compact(flips)+
          ', MOBILE_ART14='+compact(tiles)+', MOBILE_FILES14='+compact(assets)+';</script>'+end)
    head, styles = page.split("<style>", 1)
    css, content = styles.split("</style></head><body>", 1)
    _, rest = content.split("</div><dialog", 1)
    boot = """</head><body style="margin:0;background-color:#fbf7e7">
<div id="app"><div id="opening14" style="margin:22vh auto 0;padding:20px;text-align:center;color:#59402b;font:16px/1.8 sans-serif">
<strong style="font-size:23px">小羊手账</strong><p>正在打开营地…<br>首次加载插画需要一点时间</p>
<a hidden id="retry14" href="./" style="display:none;padding:10px 20px;border-radius:15px;background:#ffda85;color:#573b22">重新加载</a></div></div>
<script>
(function(){
 const box=document.getElementById('opening14'),link=document.getElementById('retry14');
 function slow(){
  if(!box.isConnected)return;
  box.querySelector('p').textContent=navigator.onLine?'加载较慢。如果一直没有打开，请重试或用系统浏览器打开。':'网络已断开。请恢复联网后重新加载。';
  link.hidden=false;link.style.display='inline-block';
 }
 addEventListener('error',function(e){
    if(!box.isConnected||!e.message)return;
    slow();box.querySelector('p').textContent='启动遇到问题，请重新加载。若仍未打开，请反馈系统版本和错误行号 '+(e.lineno||0)+'。请保留网站数据。';
  });
  setTimeout(()=>{if(link.hidden)slow()},18000);
 addEventListener('offline',slow);
 addEventListener('online',()=>{if(box.isConnected&&!link.hidden)slow()});
})();
</script>"""
    # Hosted entry only. Keep the journal code inert until verification succeeds.
    entry=(SOURCE/'entry14.html').read_text(encoding='utf-8-sig').replace(
        '@@PORTRAIT@@',flips['berry']['frames'][0][2])
    boot=boot.replace('<div id="app">','<div id="app" hidden>').replace('<script>',entry+'<script>',1)
    rest=rest.replace('<script>const ART=', '<script type="text/plain" id="journalSource14">const ART=',1)
    rest=rest.replace('</script><script>',chr(10),1)
    assert rest.count('id="journalSource14"')==1 and '<script>' not in rest
    page=head+boot+"<style>"+css+"</style><dialog"+rest
    (SITE/"index.html").write_bytes(page.encode())
    (SITE/"manifest.webmanifest").write_bytes(json.dumps(manifest,ensure_ascii=False).encode())
    for n in (192,512):
        f=f"icon-{n}.png"
        (SITE/f).write_bytes((SOURCE/f).read_bytes())
    files=["index.html","manifest.webmanifest","icon-192.png","icon-512.png",*assets]
    rev=hashlib.sha256((SOURCE/"offline.js").read_bytes()+b"".join((SITE/f).read_bytes() for f in files)).hexdigest()[:16]
    (SITE/"sw.js").write_bytes((SOURCE/"offline.js").read_text(encoding="utf-8").replace("@VERSION@",rev).replace("/*@ASSETS@*/{}",compact(assets)).encode())
    files.append("sw.js")
    path=SITE.parent/"2027把自己重新养一遍-V14.0-手机部署包.zip"
    with zipfile.ZipFile(path,"w",zipfile.ZIP_DEFLATED) as z:
        for f in files: z.write(SITE/f,f)
    with zipfile.ZipFile(path) as z:
        assert not z.testzip() and len(z.namelist())==len(files)
        for f in files: assert z.read(f)==(SITE/f).read_bytes()
    print(path.name,rev)
if __name__=="__main__": mobile()
