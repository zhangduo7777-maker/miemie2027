"""Regenerate V14.0 from its sources. Only standalone files go to the buyer."""
import hashlib
import zipfile
from build import FLIP_NAMES, ART_NAMES, APP, RELEASE, SOURCE, STYLES, SCRIPTS, make

make()
from mobile import mobile
mobile()
root = SOURCE.parent
files = [APP, RELEASE / "使用说明.txt", RELEASE/"从这里开始.txt", RELEASE/"升级备份与常见问题.txt"]
source_files = [SOURCE / (name + ".js") for name in SCRIPTS]
source_files += [SOURCE / (name + ".css") for name in STYLES]
source_files += [SOURCE / f for f in ("shell.html","entry14.html","test-entry.cjs", "guide12.txt", "build.py", "package.py",
                 "test14.cjs","test-camp.cjs","test-focus.cjs","test-devices.cjs","test-guide.cjs","test-live-upgrade.cjs","test-legacy.cjs","test-final.cjs","test-carry.cjs","test-exports14.cjs","test-journey14.cjs","test-edges14.cjs","test-world14.cjs","test-up14.cjs","test-layout14.cjs","test-year14.cjs","从这里开始.txt","升级备份与常见问题.txt","test12.cjs","test-upgrade.cjs","shots12.cjs","art/world13.png","art/orchard13.png","art/lamb13.png","test13.cjs","pack-art.cjs","art/small13.json","art/world13.webp","art/lamb13.webp","art/orchard13.webp","art/icons12.webp","art/icons12.png","mobile.py","mobile-art.cjs","art/mobile13.json","icon.cjs","icon-192.png","icon-512.png","offline.js","test-mobile.cjs","compile.cjs","art/registration.json","art/motion.json","ink.cjs","companion.cjs", "lucide-LICENSE.txt", "README.md")]
source_files += sorted((SOURCE / "art" / (stem+".webp")) for stem in ART_NAMES)
source_files += [SOURCE / "art" / ("ink-" + key + ".png") for key in FLIP_NAMES]
for pack, base, items in [("使用包", RELEASE, files), ("源码", SOURCE, source_files)]:
    path = root / ("2027把自己重新养一遍-V14.0-" + pack + ".zip")
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for file in items:
            z.write(file, file.relative_to(base).as_posix())
    with zipfile.ZipFile(path) as z:
        assert not z.testzip()
        assert len(z.namelist()) == len(items)
        for file in items:
            assert file.read_bytes() == z.read(file.relative_to(base).as_posix())
    print(path.name, len(items), path.stat().st_size)
print("HTML SHA256", hashlib.sha256(APP.read_bytes()).hexdigest())
