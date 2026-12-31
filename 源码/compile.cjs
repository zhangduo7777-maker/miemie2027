// Offline sprite renderer for the single-file app. No network requests.
const { chromium } = require('playwright'),
  fs = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const config = JSON.parse(fs.readFileSync('art/registration.json', 'utf8').replace(/^\uFEFF/, ''));
  const motion = {};
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const page = await browser.newPage();
    for (const [key, { scale, rects }] of Object.entries(config)) {
      await page.goto(pathToFileURL(resolve('art/ink-' + key + '.png')).href);
      motion[key] = await page.evaluate(
        async ({ scale, rects }) => {
          const sheet = document.querySelector('img');
          await sheet.decode();
          const cv = document.createElement('canvas');
          cv.width = cv.height = 310;
          const ctx = cv.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          return rects.map(([sx, sy, w, h, cx, base, dx, dy]) => {
            ctx.clearRect(0, 0, 310, 310);
            ctx.drawImage(
              sheet,
              sx,
              sy,
              w,
              h,
              155 - (cx - sx) * scale,
              296 - (base - sy) * scale,
              w * scale,
              h * scale,
            );
            const frame = cv.toDataURL('image/webp', 0.93);
            if (!frame.startsWith('data:image/webp;base64,') || frame.length < 1000)
              throw Error('Invalid WebP');
            return [dx, dy, frame];
          });
        },
        { scale, rects },
      );
      if (motion[key].length !== 16) throw Error(key + ' missing poses');
      console.log(key, motion[key].length, JSON.stringify(motion[key]).length);
    }
    fs.writeFileSync('art/motion.json', JSON.stringify(motion));
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
