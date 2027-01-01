"""Build one portable HTML file using only the Python standard library."""
import base64
import json
from pathlib import Path

SOURCE = Path(__file__).resolve().parent
RELEASE = SOURCE.parent / "交付包"
APP = RELEASE / "2027小羊人生工作台.html"
STYLES = ["theme","garden","companion","story","year","ten","eleven","village","spring","fourteen","final","camp","focus","guide"]
SCRIPTS = "line-art illustration core pins puppet frames companion moment weekly start plans book home output year keepsakes ledger rhythm nest print bridge reflection memoir device village trail garden12 links13 path13 world13 journal13 facts14 flow14 world14 pages14 final camp focus guide main".split()
FLIP_NAMES = ["hug","berry","clip","denim","raincoat","sailor","wool","acorn","crown","mint","lavender","cocoa","ballet","glasses","pumpkin","winter","night"]
ART_NAMES = set("room sea moon sheep dress furn coast cosmos cabin6 season60 season61 season62 season63".split())


def read(filename):
    return (SOURCE / filename).read_text(encoding="utf-8-sig")


def make():
    RELEASE.mkdir(parents=True, exist_ok=True)
    art = {
        file.stem: "data:image/webp;base64," + base64.b64encode(file.read_bytes()).decode("ascii")
        for file in sorted((SOURCE / "art").glob("*.webp")) if file.stem in ART_NAMES

    }
    flips = json.loads(read("art/small13.json"))
    assert set(flips) == set(FLIP_NAMES)
    for name, frames in flips.items():
        assert len(frames) == 16 and all(len(frame)==3 and frame[2].startswith("data:image/webp;base64,") for frame in frames), name
    styles = "\n".join(read(name + ".css") for name in STYLES)
    scripts = "\n".join(read(name + ".js") for name in SCRIPTS)
    if "</script" in scripts.lower():
        raise ValueError("Unexpected script terminator")
    for sheet in ["icons12","world13","lamb13","orchard13"]:
        styles = styles.replace("@@"+sheet+"@@","data:image/webp;base64,"+base64.b64encode((SOURCE/"art"/(sheet+".webp")).read_bytes()).decode("ascii"))
    page = read("shell.html").replace("@@CSS@@", styles)
    page = page.replace("@@ART@@", json.dumps(art, separators=(",", ":")))
    page = page.replace("@@FLIPS@@", json.dumps(flips, separators=(",", ":")))
    page = page.replace("@@JS@@", scripts)
    assert all(token not in page for token in ("@@CSS@@", "@@FLIPS@@", "@@ART@@", "@@JS@@"))
    APP.write_bytes(page.encode("utf-8"))
    (RELEASE / "使用说明.txt").write_bytes(read("guide12.txt").encode("utf-8-sig"))
    for name in ["从这里开始.txt","升级备份与常见问题.txt"]:
        (RELEASE/name).write_bytes(read(name).encode("utf-8-sig"))
    print(APP.name, APP.stat().st_size, "bytes", len(art) + len(flips), "embedded illustrations")


if __name__ == "__main__":
    make()
