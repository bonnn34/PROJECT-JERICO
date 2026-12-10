async page => {
  const browser = page.context().browser();
  const checks = [];
  const check = (condition, message) => { if (!condition) throw new Error(message); checks.push(message); };
  const fresh = async options => {
    const context = await browser.newContext({ viewport:{width:390,height:844}, ...options });
    const tab = await context.newPage();
    return { context, tab };
  };
  const first = await fresh({hasTouch:true,isMobile:true});
  await first.tab.goto('http://localhost:3100');
  await first.tab.waitForFunction(() => document.documentElement.dataset.buildIntro === 'running');
  check(await first.tab.locator('.hero-actions a').first().isVisible(), 'Mobile primary action visible during construction');
  await first.tab.locator('.menu-toggle').tap();
  await first.tab.waitForFunction(() => document.documentElement.dataset.buildIntro === 'complete');
  check(await first.tab.locator('.menu-toggle').getAttribute('aria-expanded') === 'true', 'Touch menu interrupts construction and opens normally');
  await first.tab.keyboard.press('Escape');
  const state = await first.context.storageState();
  await first.context.close();

  const returning = await fresh({storageState:state});
  await returning.tab.goto('http://localhost:3100');
  await returning.tab.waitForTimeout(500);
  check(await returning.tab.evaluate(() => document.documentElement.dataset.buildIntro) === 'complete', 'Persistent visit marker bypasses opening in a new browser session');
  check(await returning.tab.locator('[data-build-overlay]').count() === 0, 'Returning visit does not mount engine overlay');
  await returning.context.close();

  const keyboard = await fresh({viewport:{width:1440,height:900}});
  await keyboard.tab.goto('http://localhost:3100');
  await keyboard.tab.waitForFunction(() => document.documentElement.dataset.buildIntro === 'running');
  await keyboard.tab.keyboard.press('Tab');
  check(await keyboard.tab.evaluate(() => document.documentElement.dataset.buildIntro) === 'complete', 'Tab finishes construction before native focus advances');
  check(await keyboard.tab.locator('.skip-link').evaluate(el => el === document.activeElement && el.getBoundingClientRect().top >= 0), 'Skip-to-content is the first visible keyboard target');
  await keyboard.context.close();

  const reduced = await fresh({reducedMotion:'reduce',viewport:{width:320,height:740}});
  await reduced.tab.goto('http://localhost:3100');
  await reduced.tab.waitForTimeout(500);
  check(await reduced.tab.locator('[data-build-overlay]').count() === 0, 'Reduced motion shows finished content without an overlay');
  for (const theme of ['light','dark']) {
    if (await reduced.tab.evaluate(() => document.documentElement.dataset.theme) !== theme) await reduced.tab.locator('.theme-toggle').click();
    check(await reduced.tab.locator('.site-footer').evaluate(el => getComputedStyle(el).backgroundColor) === 'rgb(38, 40, 34)', 'Reduced-motion '+theme+' keeps finished footer theme colors');
    await reduced.tab.locator('#contact').scrollIntoViewIfNeeded();
    await reduced.tab.screenshot({path:'output/jeriqon-v2-phase2/reduced-320-'+theme+'.png'});
  }
  await reduced.context.close();

  const delayed = await fresh();
  await delayed.tab.route('**/_next/static/**/*.js', async route => {
    await new Promise(resolve => setTimeout(resolve,7200));
    await route.continue();
  });
  await delayed.tab.goto('http://localhost:3100', {waitUntil:'commit'});
  await delayed.tab.waitForFunction(() => document.documentElement.dataset.buildIntro === 'complete', {timeout:10000});
  await delayed.tab.waitForTimeout(1500);
  check(await delayed.tab.locator('[data-build-overlay]').count() === 0, 'Late scripts do not restart the opening after watchdog release');
  check(await delayed.tab.locator('#hero-title').evaluate(el => getComputedStyle(el).opacity === '1'), 'Watchdog restores visible real homepage');
  await delayed.context.close();

  return {status:'PASS',checks};
}
