const { chromium, webkit } = require('playwright'),
  assert = require('node:assert/strict'),
  path = require('path'),
  url = require('url');
(async () => {
  let wk = process.argv.includes('wk'),
    b = await (wk ? webkit.launch() : chromium.launch({ channel: 'msedge' })),
    p = await b.newPage({ viewport: { width: 390, height: 844 }, acceptDownloads: true }),
    errors = [],
    name = wk ? 'wk' : 'edge',
    site = url.pathToFileURL(path.resolve('../交付包/2027小羊人生工作台.html')).href;
  p.setDefaultTimeout(45000);
  p.setDefaultNavigationTimeout(60000);
  p.on('pageerror', (e) => {
    console.log('ERROR', e.message, e.stack.slice(0, 300));
    errors.push(e);
  });

  try {
    await p.goto(site + '#example');
    await p.waitForSelector('.pet .doll');
    const result = await p.evaluate(async () => {
      const must = (ok, msg) => {
        if (!ok) throw Error(msg);
      };
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const ready = async () => {
        for (let n = 0; n < 150; n++) {
          if (!activeInk && !$('.pet').playing) return;
          await wait(50);
        }
        throw Error('timeout');
      };
      const count = [];
      must(Object.keys(folios).length === 17, 'missing costume');
      const realTimer = window.setTimeout;
      for (let key of ['hug', ...outfits]) {
        // Two sets at actual speed, then accelerate holds only.
        if (key === outfits[1])
          window.setTimeout = (fn, ms, ...args) =>
            realTimer(fn, ms > 50 && ms < 1100 ? 16 : ms, ...args);
        page = key === 'hug' ? 0 : 4;
        S.wear = { pin: 'sunPin', ...(key === 'hug' ? {} : { [ROOM_ITEMS[key].slot]: key }) };
        S.still = false;
        render();
        let body = $('.pet .doll'),
          pin = body.querySelector('.sheepPin');
        await warmCostume(body);
        let set = folios[key];
        must(set.warm && set[0].image.src === atlas[key], key + ' resting pose');
        const samples = new Set(set.map((f) => f.image.src));
        must(samples.size >= 12, key + ' missing individual drawings');
        for (let frame of set) {
          must(
            Number.isFinite(frame.dx) && Math.abs(frame.dx) < 55 && Math.abs(frame.dy) < 55,
            key + ' pin registration',
          );
        }
        must(
          set?.length === 16 && set.every((f) => f.image.complete && f.image.naturalWidth === 310),
          'frames',
        );
        let seen = [];
        const obs = new MutationObserver(() => {
          let k = +body.dataset.frame;
          seen.push(k);
          must(pin.src === atlas.sunPin && body.contains(pin), 'pin');
          if (k)
            must(
              body.querySelector('.inkFrame') === set[k].image &&
                getComputedStyle(set[k].image).opacity === '1',
              'costume frame',
            );
          else
            must(
              !body.querySelector('.inkFrame') &&
                pin.style.transform === '' &&
                getComputedStyle(body.querySelector('.actualPet')).opacity === '1',
              'rest',
            );
        });
        obs.observe(body, { attributes: true, attributeFilter: ['data-frame'] });
        for (let g of ['stroke', 'wave', 'tired', 'tickle']) {
          seen.length = 0;
          react(g, '慢慢来');
          await ready();
          const seq = inkCues[cueFor(g)].map((s) => s[0]).concat(0);
          must(seen.join() == seq.join(), g + ' ' + seen + ' vs ' + seq);
          count.push(seq.length);
        }
        idlePet();
        must(activeInk && !$('.pet').playing, 'idle');
        react('stroke', '接住啦');
        must($('.speech').textContent === '接住啦', 'response');
        await ready();
        obs.disconnect();
        react('wave', '嗨');
        must(body.querySelector('.inkFrame'), 'started wave');
        const other = key === outfits[1] ? outfits[2] : outfits[1];
        S.wear = { [ROOM_ITEMS[other].slot]: other };
        render();
        must(
          !activeInk && !$('.pet .inkFrame') && $('.pet .actualPet').src === atlas[other],
          'render reset',
        );
        await warmCostume($('.pet .doll'));
        react('wave', '你好');
        must(
          $('.pet .inkFrame') === folios[other][9].image && $('.pet .actualPet').src === atlas[other],
          key + ' change while waving',
        );

        S.wear = {};
        S.still = true;
        render();
        idlePet();
        react('wave', '好梦');
        must(!activeInk && !$('.pet').playing && $('.speech').textContent === '好梦', 'still');
      }
      window.setTimeout = realTimer;
      return count;
    });
    assert.deepEqual(errors, []);
    console.log(
      name,
      'PASS frames',
      result.length,
      'all 17 looks, pins, interruption, quick changes, idle, quiet mode',
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
