"""Build an independent HTTPS deployment. No data, no external resources."""
import hashlib, json, zipfile
from build import SOURCE, APP
SITE = SOURCE.parent / "手机部署包"
def mobile():
    SITE.mkdir(exist_ok=True)
    manifest = dict(name="小羊手账", short_name="小羊手账",
        start_url="./", scope="./", related_applications=[dict(platform="webapp",url="./manifest.webmanifest",id="./")], display="standalone", lang="zh-CN",
        background_color="#fbf7e7", theme_color="#fbf7e7",
        icons=[dict(src=f"icon-{n}.png", sizes=f"{n}x{n}", type="image/png") for n in (192,512)])
    page=APP.read_text(encoding="utf-8").replace("<title>",'<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png"><title>')
    # Paint a lightweight loading screen before parsing the embedded illustrations.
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
 setTimeout(slow,18000);
 addEventListener('offline',slow);
 addEventListener('online',()=>{if(box.isConnected&&!link.hidden)slow()});
})();
</script>"""
    page=head+boot+"<style>"+css+"</style><dialog"+rest
    (SITE/"index.html").write_bytes(page.encode())
    (SITE/"manifest.webmanifest").write_bytes(json.dumps(manifest,ensure_ascii=False).encode())
    for n in (192,512):
        f=f"icon-{n}.png"
        (SITE/f).write_bytes((SOURCE/f).read_bytes())
    files=["index.html","manifest.webmanifest","icon-192.png","icon-512.png"]
    rev=hashlib.sha256((SOURCE/"offline.js").read_bytes()+b"".join((SITE/f).read_bytes() for f in files)).hexdigest()[:16]
    (SITE/"sw.js").write_bytes((SOURCE/"offline.js").read_text(encoding="utf-8").replace("@VERSION@",rev).encode())
    files.append("sw.js")
    path=SITE.parent/"2027把自己重新养一遍-V14.0-手机部署包.zip"
    with zipfile.ZipFile(path,"w",zipfile.ZIP_DEFLATED) as z:
        for f in files: z.write(SITE/f,f)
    with zipfile.ZipFile(path) as z:
        assert not z.testzip() and len(z.namelist())==5
        for f in files: assert z.read(f)==(SITE/f).read_bytes()
    print(path.name,rev)
if __name__=="__main__": mobile()
