async page => {
  const report = [];
  const check = (value, message) => { if (!value) throw new Error(message); };
  await page.goto('http://localhost:3100');
  await page.evaluate(() => { localStorage.setItem('project-jerico-build-animation','off'); localStorage.setItem('project-jerico-theme','light'); });
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.buildIntro === 'complete');
  await page.evaluate(() => document.fonts.ready);
  for (const [width,height] of [[1440,900],[1024,768],[820,1180],[768,1024],[390,844],[320,740]]) {
    await page.setViewportSize({width,height});
    for (const theme of ['light','dark']) {
      await page.evaluate(theme => localStorage.setItem('project-jerico-theme',theme), theme);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => !!document.querySelector('.build-animation-setting button:not(:disabled)'));
      await page.mouse.move(0,0);
      await page.waitForTimeout(500);
      // Load native lazy images and paint all sections before a full-page capture.
      await page.evaluate(async () => {
        for (const image of document.querySelectorAll('main img')) {
          image.loading = 'eager';
          await image.decode().catch(() => {});
        }
      });
      for (const section of await page.locator('main > section, .site-footer').all()) {
        await section.scrollIntoViewIfNeeded();
        await page.waitForTimeout(120);
      }
      await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
      await page.waitForTimeout(150);
      await page.screenshot({path:'output/jeriqon-v2-phase2/review-complete/'+width+'-'+theme+'.png',fullPage:true,animations:'disabled'});
      await page.screenshot({path:'output/jeriqon-v2-phase2/review-complete/'+width+'-'+theme+'-hero.png',animations:'disabled'});
      await page.locator('#contact').scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await page.screenshot({path:'output/jeriqon-v2-phase2/review-complete/'+width+'-'+theme+'-contact.png',animations:'disabled'});
      await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
      const metrics = await page.evaluate(() => {
        const a = document.querySelector('.hero-actions').getBoundingClientRect();
        const p = document.querySelector('.hero-media').getBoundingClientRect();
        const shell = document.querySelector('.header-inner').getBoundingClientRect();
        const failures = [...document.querySelectorAll('main h1, main h2, main h3, main p, .hero-actions a')].filter(el => {
          const r=el.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth+1);
        }).map(el=>el.textContent.slice(0,100));
        return {overflow:document.documentElement.scrollWidth > innerWidth, actionBottom:a.bottom, portraitTop:p.top, viewport:innerHeight, left:shell.left,right:innerWidth-shell.right, body:getComputedStyle(document.body).fontFamily, headings:getComputedStyle(document.querySelector('h1')).fontFamily, failures};
      });
      check(!metrics.overflow && !metrics.failures.length, width+' '+theme+' overflow '+JSON.stringify(metrics));
      check(metrics.actionBottom < height, width+' '+theme+' actions below fold '+metrics.actionBottom);
      if (width <= 800) check(metrics.actionBottom < metrics.portraitTop, width+' actions must precede portrait');
      report.push({width,height,theme,...metrics});
    }
  }
  await page.locator('.menu-toggle').click();
  await page.waitForTimeout(450);
  await page.screenshot({path:'output/jeriqon-v2-phase2/review-complete/mobile-menu.png'});
  check(await page.locator('main').evaluate(el=>el.inert),'Menu must keep background inert');
  await page.keyboard.press('Escape');
  check(await page.locator('.menu-toggle').getAttribute('aria-expanded')==='false','Escape closes menu');
  check(await page.locator('.menu-toggle').evaluate(el=>el===document.activeElement),'Escape restores focus');
  for(const [index,count] of [[1,1],[2,4],[3,2],[0,7]]) { await page.locator('.filter-button').nth(index).click(); check(await page.locator('.project-card').count()===count,'filter '+index); }
  await page.locator('.hero-title-buttons button').last().click();
  check((await page.locator('.hero-title').innerText()).includes('UI Systems Designer'),'identity switcher');
  return {status:'PASS',report};
}
