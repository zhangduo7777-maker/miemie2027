"""Build an independent HTTPS deployment. No data, no external resources."""
import hashlib, json, zipfile
from build import SOURCE, APP
SITE = SOURCE.parent / "手机部署包"
def mobile():
    SITE.mkdir(exist_ok=True)
    manifest = dict(name="2027 把自己重新养一遍", short_name="小羊手账",
        start_url="./", scope="./", display="standalone", lang="zh-CN",
        background_color="#fbf7e7", theme_color="#fbf7e7",
        icons=[dict(src=f"icon-{n}.png", sizes=f"{n}x{n}", type="image/png") for n in (192,512)])
    page=APP.read_text(encoding="utf-8").replace("<title>",'<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png"><title>')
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
