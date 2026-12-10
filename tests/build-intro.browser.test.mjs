// Dependency-free Chrome DevTools smoke checks. Run against `next start`.
// BUILD_TEST_URL and CHROME_PATH can override the local server/browser.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";

const base = process.env.BUILD_TEST_URL || "http://127.0.0.1:3100";
const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const profile = await mkdtemp(join(tmpdir(), "jerico-build-browser-"));
const artifacts = resolve(process.env.BUILD_TEST_ARTIFACTS || process.argv[2] || "output/build-intro-qa");
await mkdir(artifacts, { recursive: true });
const chrome = spawn(chromePath, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
const endpoint = await new Promise((accept, reject) => {
  const timeout = setTimeout(() => reject(new Error("Chrome startup timeout")), 15_000);
  chrome.once("error", reject);
  chrome.stderr.on("data", chunk => {
    const match = String(chunk).match(/DevTools listening on (ws:\/\/\S+)/);
    if (match) { clearTimeout(timeout); accept(match[1]); }
  });
});
const socket = new WebSocket(endpoint);
await new Promise((accept, reject) => { socket.addEventListener("open", accept, { once: true }); socket.addEventListener("error", reject, { once: true }); });
let nextId = 0;
const pending = new Map();
const heldChunks = new Map();
const errors = [];
socket.addEventListener("message", event => {
  const message = JSON.parse(event.data);
  if (message.id) {
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(JSON.stringify(message.error)));
    else request.accept(message.result);
  } else if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails);
  else if (message.method === "Fetch.requestPaused") heldChunks.set(message.sessionId, message.params.requestId);
});
function send(method, params = {}, sessionId) {
  return new Promise((accept, reject) => {
    const id = ++nextId;
    pending.set(id, { accept, reject });
    socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
}
const pause = ms => new Promise(accept => setTimeout(accept, ms));
async function open({ width = 1440, height = 1000, reduced = false, seen = false, off = false, dark = false, blockedStorage = false, noJS = false, delayed = false } = {}) {
  const { browserContextId } = await send("Target.createBrowserContext");
  const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  await send("Emulation.setFocusEmulationEnabled", { enabled:true }, sessionId);
  await send("Runtime.enable", {}, sessionId);
  if (delayed) await send("Fetch.enable", { patterns:[{ urlPattern:"*build-intro_tsx*.js",requestStage:"Request" }] }, sessionId);
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 700 }, sessionId);
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }] }, sessionId);
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `
    try { localStorage.setItem('project-jerico-build-animation', ${JSON.stringify(off ? "off" : "on")}); localStorage.setItem('project-jerico-theme', ${JSON.stringify(dark ? "dark" : "light")}); ${seen ? "sessionStorage.setItem('project-jerico-live-build-v2','done');" : ""} } catch {}
    ${blockedStorage ? "Object.defineProperty(window, 'sessionStorage', {get(){throw new Error('Storage blocked')}}); Object.defineProperty(window, 'localStorage', {get(){throw new Error('Storage blocked')}});" : ""}
    window.__buildQA = {states:[], peak:0, phases:[], shifts:0, partialType:false, resized:false};
    new MutationObserver(records => {
      for (const record of records) if (record.attributeName === 'data-build-intro') window.__buildQA.states.push({state:record.target.dataset.buildIntro, time:performance.now()});
    }).observe(document, {subtree:true,attributes:true,attributeFilter:['data-build-intro']});
    new PerformanceObserver(list => {for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__buildQA.shifts += entry.value}).observe({type:'layout-shift', buffered:true});
    function sample() {
      const qa = window.__buildQA;
      qa.peak = Math.max(qa.peak, [...document.querySelectorAll('[data-build-cursor]')].filter(el => Number(el.getAttribute('opacity')) > .05).length);
      for (const el of document.querySelectorAll('[data-build-state="revealing"]')) {
        if (!qa.phases.includes(el.dataset.buildPhase)) qa.phases.push(el.dataset.buildPhase);
        if (el.dataset.build === 'type') {const chars=[...el.querySelectorAll('[data-build-char]')]; const n=chars.filter(c => getComputedStyle(c).opacity === '1').length; if(n>0 && n<chars.length) qa.partialType=true;}
      }
      const box = document.querySelector('[data-box][width]');
      if (box && Number(box.getAttribute('width')) > 10) qa.resized=true;
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  ` }, sessionId);
  if (noJS) await send("Emulation.setScriptExecutionDisabled", { value: true }, sessionId);
  const page = {
    sessionId,
    async evaluate(expression) {
      const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }, sessionId);
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    },
    async wait(expression, timeout = 35_000) {
      const start = Date.now();
      while (Date.now() - start < timeout) {
        try { if (await this.evaluate(expression)) return; } catch { /* Navigation can briefly replace the execution context. */ }
        await pause(35);
      }
      throw new Error(`Timed out: ${expression}; state=${JSON.stringify(await this.evaluate("({state:document.documentElement.dataset.buildIntro,ready:document.readyState,buttons:document.querySelectorAll('.build-control-button').length,qa:window.__buildQA})"))}; errors=${JSON.stringify(errors)}`);
    },
    async screenshot(name) {
      const { data } = await send("Page.captureScreenshot", { format: "png" }, sessionId);
      await writeFile(join(artifacts, name), Buffer.from(data, "base64"));
    },
    async waitForHeldChunk() {
      const started = Date.now();
      while (!heldChunks.has(sessionId) && Date.now() - started < 15_000) await pause(30);
      assert.ok(heldChunks.has(sessionId), "The lazy intro request must be held for this regression check");
    },
    async releaseChunk() {
      await send("Fetch.continueRequest", { requestId:heldChunks.get(sessionId) }, sessionId);
      await send("Fetch.disable", {}, sessionId);
      heldChunks.delete(sessionId);
    },
    async close() { await send("Target.disposeBrowserContext", { browserContextId }); },
  };
  await send("Page.navigate", { url: base }, sessionId);
  return page;
}

try {
  if (process.env.BUILD_TEST_DELAYED === "1") {
    const delayed = await open({ delayed:true });
    await delayed.waitForHeldChunk();
    // Reproduce the bootstrap watchdog firing before the lazy import resolves.
    await delayed.evaluate("document.documentElement.dataset.buildIntro = 'complete'");
    await delayed.releaseChunk();
    await pause(800);
    await delayed.wait("document.documentElement.dataset.buildIntro === 'complete' && !document.querySelector('[data-build-state]')");
    console.log("PASS delayed cursor chunk does not restart after bootstrap fallback");
    await delayed.close();
  }

  if (process.env.BUILD_TEST_PUBLIC_ONLY !== "1") {
  const preferences = await open();
  await preferences.wait("document.documentElement.dataset.buildIntro === 'running'");
  await send("Emulation.setEmulatedMedia", { features:[{ name:'prefers-reduced-motion',value:'reduce' }] }, preferences.sessionId);
  await preferences.wait("document.documentElement.dataset.buildIntro === 'complete' && !document.querySelector('[data-build-overlay]') && !document.querySelector('[data-build-state]')");
  const restored = await preferences.evaluate("({state:document.documentElement.dataset.buildIntro, background:getComputedStyle(document.querySelector('.project-card')).backgroundColor, matches:document.querySelector('.project-card').matches('html[data-build-intro]:not([data-build-intro=complete]) [data-build]'), media:matchMedia('(prefers-reduced-motion:reduce)').matches})");
  assert.equal(restored.background, "rgba(0, 0, 0, 0)", JSON.stringify(restored));
  console.log("PASS reduced-motion change cancels the running animation");
  await preferences.close();

  const interrupted = await open();
  await interrupted.wait("document.documentElement.dataset.buildIntro === 'running'");
  await interrupted.evaluate("window.dispatchEvent(new Event('resize'))");
  await pause(180);
  assert.equal(await interrupted.evaluate("document.documentElement.dataset.buildIntro"), "running");
  await interrupted.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true}); document.dispatchEvent(new Event('visibilitychange'))");
  await pause(350);
  assert.equal(await interrupted.evaluate("document.documentElement.dataset.buildIntro"), "running");
  assert.equal(await interrupted.evaluate("sessionStorage.getItem('project-jerico-live-build-v2')"), null);
  await interrupted.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:false}); document.dispatchEvent(new Event('visibilitychange'))");
  await pause(180);
  await interrupted.evaluate("document.querySelector('.build-control-button').click()");
  await interrupted.wait("document.documentElement.dataset.buildIntro === 'complete' && !document.querySelector('[data-build-state]')");
  console.log("PASS unchanged resize and backgrounding do not silently skip the intro");
  await interrupted.close();

  const desktop = await open();
  await desktop.wait("document.documentElement.dataset.buildIntro === 'running'");
  assert.notEqual(await desktop.evaluate("getComputedStyle(document.documentElement).overflowY"), "hidden");
  assert.equal(await desktop.evaluate("document.querySelector('#hero-title').getAttribute('aria-label')"), "JERIQON");
  assert.equal(await desktop.evaluate("document.querySelectorAll('[data-build=type]').length"), 4);
  assert.ok(await desktop.evaluate("[...document.querySelectorAll('[data-build=type]')].every(el => [...el.querySelectorAll('[data-build-char]')].map(c=>c.textContent).join('').replace(/\\s/g,'').toUpperCase() === el.getAttribute('aria-label').replace(/\\s/g,'').toUpperCase())"));
  assert.ok(await desktop.evaluate("document.querySelector('link[rel=preload][as=image]') !== null"));
  const accessibility = await send("Accessibility.getFullAXTree", {}, desktop.sessionId);
  assert.ok(accessibility.nodes.some(node => node.name?.value?.startsWith("I'm Jerico, a developer")), "About text must remain exposed to assistive technology");
  await pause(500);
  await desktop.screenshot("desktop-building.png");
  await desktop.wait("document.querySelector('[data-build=portrait]').dataset.buildState === 'complete'");
  assert.equal(await desktop.evaluate("getComputedStyle(document.querySelector('[data-build-page]')).filter"), "none");
  assert.equal(await desktop.evaluate("getComputedStyle(document.querySelector('.hero-media img')).filter"), "none");
  await desktop.screenshot("desktop-portrait-built.png");
  await desktop.wait("document.documentElement.dataset.buildIntro === 'complete'");
  const natural = await desktop.evaluate(`({ ...window.__buildQA, y:scrollY, locks:getComputedStyle(document.documentElement).overflowY, filter:getComputedStyle(document.querySelector('[data-build-page]')).filter, overlays:document.querySelectorAll('[data-build-overlay]').length, temporary:document.querySelectorAll('[data-build-state]').length, session:sessionStorage.getItem('project-jerico-live-build-v2'), cta:document.querySelector('[data-build-cta]').getAttribute('data-build-hover') })`);
  assert.equal(natural.peak, 2);
  assert.ok(natural.partialType && natural.resized);
  assert.equal(natural.y, 0);
  assert.equal(natural.filter, "none");
  assert.equal(natural.overlays, 0);
  assert.equal(natural.temporary, 0);
  assert.notEqual(natural.locks, "hidden");
  assert.equal(natural.session, "done");
  assert.equal(natural.cta, null);
  assert.ok(natural.shifts < .01, `Unexpected CLS ${natural.shifts}`);
  const start = natural.states.find(item => item.state === "running").time;
  const end = natural.states.findLast(item => item.state === "complete").time;
  assert.ok(end - start >= 4_900 && end - start < 6_000, `Duration ${end - start}`);
  await desktop.screenshot("desktop-complete.png");
  console.log("PASS desktop 5s opening", JSON.stringify({ duration:Math.round(end-start), peak:natural.peak, phases:natural.phases, cls:natural.shifts }));

  await desktop.evaluate("window.__buildQA.peak=0; window.__buildQA.phases=[]; document.querySelector('.build-full-replay').click()");
  await desktop.wait("document.documentElement.dataset.buildIntro === 'running'");
  await desktop.wait("document.documentElement.dataset.buildIntro === 'complete'");
  assert.equal(await desktop.evaluate("window.__buildQA.peak"), 4);
  assert.ok(await desktop.evaluate("window.__buildQA.phases.includes('contact') && window.__buildQA.phases.includes('work')"));
  console.log("PASS full 24s replay, four cursors, work and contact construction");

  await desktop.evaluate("document.querySelector('.build-control-button').click()");
  await desktop.wait("document.documentElement.dataset.buildIntro === 'running'");
  await pause(1900);
  await desktop.evaluate("document.querySelector('.build-control-button').click()");
  await desktop.wait("document.documentElement.dataset.buildIntro === 'complete' && !document.querySelector('[data-build-overlay]')");
  assert.equal(await desktop.evaluate("scrollY"), 0);
  assert.equal(await desktop.evaluate("getComputedStyle(document.querySelector('[data-build-page]')).pointerEvents"), "auto");
  await desktop.evaluate("document.querySelector('.filter-button:nth-child(4)').click()");
  assert.equal(await desktop.evaluate("document.querySelectorAll('.project-card').length"), 2);
  await desktop.evaluate("document.querySelector('.build-control-button').click()");
  await desktop.wait("document.documentElement.dataset.buildIntro === 'running'");
  assert.equal(await desktop.evaluate("document.querySelectorAll('.project-card').length"), 7);
  await desktop.evaluate("document.querySelector('.build-control-button').click()");
  await send("Page.reload", {}, desktop.sessionId);
  await desktop.wait("document.readyState !== 'loading' && !!document.querySelector('.build-control-button')");
  await pause(250);
  assert.equal(await desktop.evaluate("document.documentElement.dataset.buildIntro"), "complete");
  assert.equal(await desktop.evaluate("document.querySelector('[data-build-overlay]') === null"), true);
  console.log("PASS replay, skip, project filters, returning visit");
  await desktop.close();

  const mobile = await open({ width: 390, height: 844, dark: true });
  await mobile.wait("document.documentElement.dataset.buildIntro === 'running'");
  await pause(600);
  await mobile.screenshot("mobile-dark-building.png");
  await mobile.wait("document.documentElement.dataset.buildIntro === 'complete'");
  assert.equal(await mobile.evaluate("window.__buildQA.peak"), 1);
  assert.equal(await mobile.evaluate("document.documentElement.dataset.theme"), "dark");
  assert.equal(await mobile.evaluate("document.documentElement.scrollWidth <= innerWidth"), true);
  await mobile.screenshot("mobile-dark-complete.png");
  console.log("PASS mobile 5s opening, one cursor, dark mode, no horizontal overflow");
  await mobile.close();

  for (const [name, options] of [["reduced motion", { reduced:true }], ["toggle off", { off:true }], ["seen session", { seen:true }]]) {
    const page = await open(options);
    await page.wait("document.readyState !== 'loading' && !!document.querySelector('#hero-title')");
    await pause(180);
    assert.equal(await page.evaluate("document.documentElement.dataset.buildIntro"), "complete");
    assert.equal(await page.evaluate("document.querySelector('[data-build-overlay]') === null"), true);
    assert.equal(await page.evaluate("getComputedStyle(document.querySelector('#hero-title [data-build-char]')).opacity"), "1");
    assert.equal(await page.evaluate("getComputedStyle(document.querySelector('.project-card')).backgroundColor"), "rgba(0, 0, 0, 0)");
    console.log(`PASS ${name} shows full page immediately`);
    await page.close();
  }
  const blocked = await open({ blockedStorage:true });
  await blocked.wait("document.documentElement.dataset.buildIntro === 'running'");
  await blocked.evaluate("document.querySelector('.build-control-button').click()");
  await blocked.wait("document.documentElement.dataset.buildIntro === 'complete'");
  console.log("PASS storage unavailable, skip still works");
  await blocked.close();

  const resized = await open();
  await resized.wait("document.documentElement.dataset.buildIntro === 'running'");
  await send("Emulation.setDeviceMetricsOverride", { width:800,height:900,deviceScaleFactor:1,mobile:false }, resized.sessionId);
  await resized.wait("document.documentElement.dataset.buildIntro === 'complete' && !document.querySelector('[data-build-overlay]')");
  assert.notEqual(await resized.evaluate("getComputedStyle(document.documentElement).overflowY"), "hidden");
  console.log("PASS resize cancels and restores scroll");
  await resized.close();

  const noJS = await open({ noJS:true });
  await noJS.wait("document.readyState !== 'loading' && !!document.querySelector('#hero-title')");
  assert.equal(await noJS.evaluate("getComputedStyle(document.querySelector('#hero-title [data-build-char]')).opacity"), "1");
  assert.equal(await noJS.evaluate("getComputedStyle(document.querySelector('.build-controls')).display"), "none");
  console.log("PASS no JavaScript retains visible server-rendered content");
  await noJS.close();
  }

  // Check the public flows alongside the construction regression checks.
  const site = await open({ width:390, height:844, seen:true });
  await site.wait("document.documentElement.dataset.buildIntro === 'complete' && !!document.querySelector('.build-control-button')");
  await site.wait("!!document.querySelector('.build-animation-setting button:not(:disabled)')");
  await send("Page.bringToFront", {}, site.sessionId);
  const press = async (key, code, keyCode) => {
    for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode:keyCode, ...(type === "keyDown" && key === "Enter" ? { text:"\r" } : {}) }, site.sessionId);
  };
  await press("Tab", "Tab", 9);
  assert.equal(await site.evaluate("document.activeElement.matches('.skip-link')"), true);
  assert.ok(await site.evaluate("document.activeElement.getBoundingClientRect().top >= 0"), "Skip link must become visible on focus");
  for (let i=0; i<12 && !await site.evaluate("document.activeElement.matches('.menu-toggle')"); i++) await press("Tab", "Tab", 9);
  assert.equal(await site.evaluate("document.activeElement.matches('.menu-toggle')"), true);
  await press("Enter", "Enter", 13);
  await site.wait("document.querySelector('.menu-toggle').getAttribute('aria-expanded') === 'true' && document.body.classList.contains('nav-open')");
  await site.screenshot("mobile-menu-keyboard.png");
  await press("Escape", "Escape", 27);
  await site.wait("document.querySelector('.menu-toggle').getAttribute('aria-expanded') === 'false' && !document.body.classList.contains('nav-open')");
  await press("Enter", "Enter", 13);
  await site.wait("document.querySelector('.menu-toggle').getAttribute('aria-expanded') === 'true'");
  assert.equal(await site.evaluate("document.activeElement.getAttribute('href')"), "/#work");
  await press("Enter", "Enter", 13);
  await site.wait("location.hash === '#work' && document.querySelector('.menu-toggle').getAttribute('aria-expanded') === 'false' && !document.body.classList.contains('nav-open')");
  console.log("PASS keyboard skip link, menu open/Escape, and work anchor navigation");

  await site.evaluate("document.querySelector('.theme-toggle').focus()");
  await press("Enter", "Enter", 13);
  await site.wait("document.documentElement.dataset.theme === 'dark'");
  assert.equal(await site.evaluate("localStorage.getItem('project-jerico-theme')"), "dark");
  for (const [index, count] of [[0,7],[1,1],[2,4],[3,2],[0,7]]) {
    await site.evaluate(`document.querySelectorAll('.filter-button')[${index}].click()`);
    await site.wait(`document.querySelectorAll('.project-card').length === ${count}`);
  }
  const projectRoutes = await site.evaluate("[...document.querySelectorAll('.project-card')].map(a=>({href:a.getAttribute('href'),title:a.querySelector('h3').textContent}))");
  console.log("PASS keyboard theme toggle, stored preference, and every project filter");
  for (const project of projectRoutes) {
    await send("Page.navigate", { url:base + project.href }, site.sessionId);
    await site.wait(`document.querySelector('.case-hero h1')?.textContent === ${JSON.stringify(project.title + '.')}`);
    await site.wait("document.querySelector('.case-cover img')?.complete && document.querySelector('.case-cover img').naturalWidth > 0");
    assert.equal(await site.evaluate("document.documentElement.scrollWidth <= innerWidth"), true, project.href);
    assert.equal(await site.evaluate("document.querySelector('.case-story').textContent.includes('The approach') && document.querySelector('.next-project a').getAttribute('href').startsWith('/projects/')"), true);
  }
  console.log("PASS all seven case-study routes, cover images, next-project links, and mobile overflow checks");

  await send("Page.navigate", { url:base + '/resume' }, site.sessionId);
  await site.wait("!!document.querySelector('.resume-paper') && !!document.querySelector('.print-trigger')");
  assert.equal(await site.evaluate("document.querySelectorAll('.resume-job').length"), 2);
  assert.equal(await site.evaluate("document.querySelector('.resume-control-actions a[download]').getAttribute('href')"), "/Jerico-Ibalin-Resume.pdf");
  assert.equal(await site.evaluate("document.documentElement.scrollWidth <= innerWidth"), true);
  await site.evaluate("window.__printInvoked=false; window.print=()=>{window.__printInvoked=true}; document.querySelector('.print-trigger').focus()");
  await press("Enter", "Enter", 13);
  assert.equal(await site.evaluate("window.__printInvoked"), true);
  await site.screenshot("mobile-resume.png");
  await send("Emulation.setEmulatedMedia", { media:'print' }, site.sessionId);
  assert.equal(await site.evaluate("getComputedStyle(document.querySelector('.site-header')).display"), "none");
  assert.equal(await site.evaluate("getComputedStyle(document.querySelector('.resume-controls')).display"), "none");
  const printed = await send("Page.printToPDF", { printBackground:true, preferCSSPageSize:true }, site.sessionId);
  const printedBytes = Buffer.from(printed.data, "base64");
  assert.equal(printedBytes.subarray(0,5).toString(), "%PDF-");
  await writeFile(join(artifacts, 'resume-print.pdf'), printedBytes);
  console.log("PASS resume content, download link, keyboard print action, and print-media PDF rendering");
  await site.close();

  assert.deepEqual(errors, [], `Browser exceptions: ${JSON.stringify(errors)}`);
  console.log(`Screenshots: ${artifacts}`);
} finally {
  await send("Browser.close").catch(() => {});
  socket.close();
  chrome.kill();
  const target = resolve(profile);
  const tempRoot = resolve(tmpdir()) + sep;
  if (target.startsWith(tempRoot) && target.split(sep).at(-1).startsWith("jerico-build-browser-")) await rm(target, { recursive:true,force:true,maxRetries:5,retryDelay:200 }).catch(() => {});
}
