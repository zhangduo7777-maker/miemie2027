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
  let ss = async (l, fullPage = false) => {
      await p.screenshot({ path: '../验收/' + name + l + '.png', fullPage, animations: 'disabled' });
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        l + ' overflow',
      );
    },
    click = (a, v) =>
      p
        .locator(`[data-a="${a}"]${v == null ? '' : `[data-v="${v}"]`}`)
        .first()
        .click(),
    fill = (k, v) => p.locator(`[name=${k}]`).first().fill(v),
    sub = async () => {
      await p.locator('dialog form [type=submit]').click();
    },
    nav = (n) => click('nav', n),
    val = (s) => p.evaluate(s);

  try {
    await p.goto(site);
    await p.waitForSelector('.welcome');
    await val(() => {
      S.step = 6;
      S.name = '小河';
      S.base = dims.map(() => 5);
      S.tasks = [newTask('喝水', day), newTask('读书', day)];
      save();
      render();
    });
    assert.equal(await val(() => S.owned.length), 0);
    await click('tick');
    await nav(4);
    await click('roomTab', 2);
    await ss('发夹');
    await click('item', 'sunPin');
    await sub();
    await click('roomTab', 1);
    await click('item', 'berry');
    assert.equal(await p.locator('.tryOn .sheepPin').count(), 1);
    await ss('试穿');
    await click('close');
    await val(() => {
      for (let i = 0; i < 6; i++) {
        let t = newTask('散步' + i, day);
        S.tasks.push(t);
        mark(t, day, 1);
      }
    });
    await click('item', 'berry');
    await sub();
    assert.equal(
      await val(() => S.wear.pin === 'sunPin' && worn(S.wear) === 'berry' && money() === 0),
      true,
    );
    await nav(0);
    await click('pet');
    await p.waitForTimeout(260);
    await p.screenshot({ path: '../验收/' + name + '互动.png' });
    await val(() => {
      for (let i = 0; i < 9; i++) $('.pet').click();
    });
    await p.waitForFunction(() => !$('.pet').playing);
    const dressed = () =>
      val(() => $('.pet .actualPet').src === atlas.berry && $('.pet .sheepPin').src === atlas.sunPin);
    assert(await dressed());
    await click('mood', 'hug');
    assert(await dressed());
    await p.locator('.task:not(.done) .tick').first().click();
    assert(await dressed());
    await click('timer');
    assert.equal(
      await val(
        () => $('#sheet .actualPet').src === atlas.berry && $('#sheet .sheepPin').src === atlas.sunPin,
      ),
      true,
    );
    await click('close');
    await nav(4);
    await click('share', 'room');
    await p.waitForSelector('.previewCard canvas');
    await ss('穿搭分享');
    await click('close');
    await p.reload();
    await p.waitForSelector('.hero');
    assert(await dressed());
    await val(() => Promise.all([...outfits, ...pinIDs].map((k) => imgLoad(atlas[k]))));
    let n = await val(() => {
      let old = structuredClone(S.wear),
        n = 0;
      for (let id of outfits)
        for (let pin of pinIDs) {
          S.wear = { pin, [ROOM_ITEMS[id].slot]: id };
          render();
          let el = $('.pet'),
            d = el.querySelector('.doll'),
            a = d.querySelector('.actualPet'),
            b = d.querySelector('.sheepPin');
          if (a.src !== atlas[id] || b.src !== atlas[pin]) throw Error(id + pin);
          el.click();
          if (
            d.querySelector('canvas') ||
            getComputedStyle(a).visibility === 'hidden' ||
            getComputedStyle(b).visibility === 'hidden'
          )
            throw Error('hidden art ' + id + pin);
          if (!el.contains(a) || !el.contains(b) || a.src !== atlas[id] || b.src !== atlas[pin])
            throw Error('swap ' + id + pin);
          n++;
        }
      S.wear = old;
      render();
      return n;
    });
    assert.equal(n, 128);
    await nav(4);
    await click('wallet');
    await click('refund', 'sunPin');
    await sub();
    assert(await val(() => !S.wear.pin && worn(S.wear) === 'berry'));
    await click('wallet');
    await click('refund', 'berry');
    await sub();
    assert(await val(() => !worn(S.wear)));
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await click('pet');
    assert(await val(() => !$('.pet').playing));
    assert.equal(errors.length, 0);
    console.log(
      'PASS 128 combinations, reward costs, stacking, rapid clicks, journal, task, timer, share, reload, refunds and reduced motion',
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
