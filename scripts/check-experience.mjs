#!/usr/bin/env node
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const usage = 'node check-experience.mjs TARGET SCENARIO --out DIRECTORY [--reduced] [--only desktop|phone] [--engine chromium|webkit] [--browser EXECUTABLE] [--timeout MS]';
const viewports = {
  desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 },
};
const message = (error) => String(error?.message ?? error);
const object = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const string = (value) => typeof value === 'string' && value.trim().length > 0;

function validate(scenario) {
  if (!Array.isArray(scenario?.steps) || !scenario.steps.length) throw Error('Scenario needs at least one step.');
  const fields = new Set(['name', 'scroll', 'click', 'focus', 'press', 'reload', 'expect']);
  for (const [index, step] of scenario.steps.entries()) {
    const issue = (why) => { throw Error('Step ' + (index + 1) + ': ' + why); };
    if (!object(step) || !string(step.name)) issue('give the step a name.');
    for (const key of Object.keys(step)) if (!fields.has(key)) issue('unknown field "' + key + '".');
    if ('scroll' in step && !(Number.isFinite(step.scroll) && step.scroll >= 0 && step.scroll <= 1)) issue('scroll must be between 0 and 1.');
    for (const key of ['click', 'press', 'focus']) if (key in step && !string(step[key])) issue(key + ' must be a nonempty string.');
    if ('focus' in step && !step.press) issue('focus requires press.');
    if ('reload' in step && step.reload !== true) issue('reload must be true.');
    if ('expect' in step) {
      const e = step.expect;
      if (!object(e) || !string(e.selector)) issue('expect needs a CSS selector.');
      for (const key of Object.keys(e)) if (!['selector','text','attribute','value','focused','minTargetSize','minTrackingEm'].includes(key)) issue('unknown expect field "' + key + '".');
      if ('focused' in e && e.focused !== true) issue('focused must be true.');
      if ('minTrackingEm' in e && !Number.isFinite(e.minTrackingEm)) issue('minTrackingEm must be a finite number.');
      if ('minTargetSize' in e && !(Number.isFinite(e.minTargetSize) && e.minTargetSize > 0)) issue('minTargetSize must be a positive finite CSS-pixel threshold.');
      if ('text' in e && !string(e.text)) issue('expected text must be nonempty.');
      if (('attribute' in e || 'value' in e) && (!string(e.attribute) || typeof e.value !== 'string')) issue('supply an attribute and its exact string value.');
    }
  }
}

function loadEngine(name) {
  const req = createRequire(path.join(process.cwd(), 'lavi-browser-check.cjs'));
  for (const mod of ['playwright','playwright-core']) {
    try { return req(mod)[name]; }
    catch (error) { if (error.code !== 'MODULE_NOT_FOUND' || !message(error).includes("Cannot find module '" + mod + "'")) throw error; }
  }
  throw Error('Install playwright in the project, or provide its node_modules directory via NODE_PATH.');
}

async function targetUrl(input) {
  if (/^https?:\/\//i.test(input)) return new URL(input).href;
  const filename = /^file:/i.test(input) ? fileURLToPath(input) : path.resolve(input);
  if (!(await stat(filename)).isFile()) throw Error('Pass the HTML file or a served project URL.');
  return pathToFileURL(filename).href;
}

// Record what can actually be painted in this screenshot, including the clipping
// of nested scrollers. Do not scroll in order to satisfy an assertion.
async function observeOutcome(node, expected) {
  const painted = element => element.checkVisibility({ opacityProperty:true, visibilityProperty:true });
  const overlaps = (a,b) => a.width > 0 && a.height > 0 && b.width > 0 && b.height > 0 &&
    a.bottom > b.top && a.right > b.left && a.top < b.bottom && a.left < b.right;
  const intersections = elements => new Promise(resolve => {
    const areas = new Map();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) areas.set(entry.target, entry.intersectionRect);
      if (areas.size === elements.size) {
        observer.disconnect();
        resolve(areas);
      }
    });
    for (const element of elements) observer.observe(element);
  });
  const normalize = text => text.replace(/\s+/g, ' ').trim();
  const observed = { visible:false, text:'', value:expected.attribute ? node.getAttribute(expected.attribute) : null, textMatches:!expected.text };
  if (expected.focused) {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    observed.focused = active === node;
  }
  if (expected.minTargetSize) observed.target = {width:0, height:0, centerHits:false};
  if ('minTrackingEm' in expected) observed.trackingEm = null;
  if (!painted(node)) return observed;
  const area = (await intersections(new Set([node]))).get(node);
  if (!area.width || !area.height) return observed;
  observed.visible = true;
  if ('minTrackingEm' in expected) {
    const style = getComputedStyle(node);
    const fontPx = Number.parseFloat(style.fontSize);
    const spacingPx = style.letterSpacing === 'normal' ? 0 : Number.parseFloat(style.letterSpacing);
    if (fontPx > 0 && Number.isFinite(spacingPx)) observed.trackingEm = spacingPx / fontPx;
  }
  if (expected.minTargetSize) {
    const x = area.left + area.width / 2;
    const y = area.top + area.height / 2;
    let hit = document.elementFromPoint(x, y);
    while (hit?.shadowRoot) {
      const inner = hit.shadowRoot.elementFromPoint(x, y);
      if (!inner || inner === hit) break;
      hit = inner;
    }
    // A slotted child can be painted inside a control in a different DOM tree.
    while (hit && hit !== node) hit = hit.assignedSlot || hit.parentElement || hit.getRootNode().host;
    observed.target = {width:area.width, height:area.height, centerHits:hit === node};
  }
  if (!expected.text) return observed;

  // innerText omits display:none descendants but includes fully transparent or
  // offscreen text. Inspect painted text ranges so a stale hidden receipt fails.
  const candidates = [];
  const parents = new Set();
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const child = walker.currentNode;
    if (!child.parentElement || !painted(child.parentElement)) continue;
    range.selectNodeContents(child);
    const rects = Array.from(range.getClientRects()).filter(rect => overlaps(rect, area));
    if (rects.length) {
      candidates.push({ parent:child.parentElement, text:child.textContent, rects });
      parents.add(child.parentElement);
    }
  }
  if (!candidates.length) return observed;
  const areas = parents.size === 1 && parents.has(node) ? new Map([[node,area]]) : await intersections(parents);
  const chunks = candidates.filter(part => part.rects.some(rect => overlaps(rect,areas.get(part.parent)))).map(part => part.text);
  const needle = normalize(expected.text);
  // Block siblings introduce breaks; inline spans may form a single word.
  const spaced = normalize(chunks.join(' '));
  const joined = normalize(chunks.join(''));
  observed.textMatches = spaced.includes(needle) || joined.includes(needle);
  observed.text = spaced.slice(0,500);
  return observed;
}

async function assertOutcome(page, expected, timeout, item) {
  const locator = page.locator('css=' + expected.selector);
  const deadline = Date.now() + timeout;
  let observed;
  if ('minTrackingEm' in expected) item.observed = {trackingEm:null};
  await locator.waitFor({ state:'visible', timeout });
  do {
    if (await locator.count() === 1 && await locator.isVisible()) {
      observed = await locator.evaluate(observeOutcome, expected);
      if (expected.focused || expected.minTargetSize || 'minTrackingEm' in expected) {
        item.observed = {};
        if ('minTrackingEm' in expected) item.observed.trackingEm = observed.trackingEm;
        if (expected.focused) item.observed.focused = observed.focused;
        if (expected.minTargetSize) item.observed.target = observed.target;
      }
      const target = observed.target;
      const sizeMatches = !expected.minTargetSize || (target.centerHits &&
        target.width >= expected.minTargetSize && target.height >= expected.minTargetSize);
      const trackingMatches = !('minTrackingEm' in expected) ||
        (observed.trackingEm !== null && observed.trackingEm + 0.001 >= expected.minTrackingEm);
      if (trackingMatches && sizeMatches && (!expected.focused || observed.focused) && observed.visible && observed.textMatches && (!expected.attribute || observed.value === expected.value)) return;
    }
    await page.waitForTimeout(40);
  } while (Date.now() < deadline);
  throw Error('Expected ' + JSON.stringify(expected) + ', observed ' + JSON.stringify(observed ?? 'no visible match'));
}

async function moveScroll(page, progress, timeout) {
  const goal = await page.evaluate(p => {
    const root = document.scrollingElement;
    const y = Math.round((root.scrollHeight - root.clientHeight) * p);
    window.scrollTo({top:y, behavior:'instant'});
    return y;
  }, progress);
  await page.waitForFunction(y => Math.abs(window.scrollY - y) <= 2, goal, { timeout });
  await paint(page);
}

async function paint(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function act(page, step, timeout, phone, item) {
  if ('scroll' in step) await moveScroll(page, step.scroll, timeout);
  if (step.click) {
    const target = page.locator('css=' + step.click);
    if (phone) await target.tap();
    else await target.click();
  }
  if (step.focus) {
    const control = page.locator('css=' + step.focus);
    await control.focus();
    if (!(await control.evaluate(el => el === document.activeElement))) throw Error('Could not focus ' + step.focus);
  }
  if (step.press) await page.keyboard.press(step.press);
  if (step.reload) await page.reload({ waitUntil:'load' });
  if (step.expect) await assertOutcome(page, step.expect, timeout, item);
  await paint(page);
}

async function run(browser, settings, viewport, motion) {
  const phone = viewport === 'phone';
  const context = await browser.newContext({
    viewport:viewports[viewport], deviceScaleFactor:1, isMobile:phone, hasTouch:phone, reducedMotion:motion,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(settings.timeout);
  const result = {viewport, motion, ok:false, steps:[], errors:[]};
  const record = text => { if (!result.errors.includes(text)) result.errors.push(text); };
  page.on('pageerror', error => record('Page error: ' + message(error)));
  page.on('response', response => {
    if (response.status() >= 400) record('HTTP ' + response.status() + ': ' + response.url());
  });
  page.on('requestfailed', request => {
    const cause = request.failure()?.errorText ?? 'failed';
    // Browser-initiated cancellation is routine for navigation and responsive media.
    if (!/ERR_ABORTED|NSURLErrorCancelled|^cancelled$|^load request cancelled$/i.test(cause)) record('Request ' + cause + ': ' + request.url());
  });
  try {
    await page.goto(settings.target, { waitUntil:'load' });
    await page.waitForFunction(() => document.fonts.status === 'loaded', null, {timeout:settings.timeout});
    for (const [index, step] of settings.steps.entries()) {
      const label = step.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48) || 'step';
      const filename = [viewport,motion,String(index + 1).padStart(2,'0'),label].join('-') + '.png';
      const item = { name:step.name, ok:false };
      result.steps.push(item);
      try {
        await act(page, step, settings.timeout, phone, item);
        const geometry = await page.evaluate(() => ({
          content:document.documentElement.scrollWidth, visible:document.documentElement.clientWidth,
          view:window.innerWidth, screen:window.screen.width,
        }));
        if (geometry.content > geometry.visible + 2) throw Error('Horizontal overflow: ' + geometry.content + 'px in ' + geometry.visible + 'px.');
        if (phone && geometry.view > geometry.screen + 2) throw Error('Phone layout viewport is ' + geometry.view + 'px on a ' + geometry.screen + 'px screen. Check the viewport meta tag or overflow.');
        await page.screenshot({path:path.join(settings.out, filename), timeout:settings.timeout});
        item.screenshot = filename;
        item.ok = true;
      } catch (error) {
        item.error = message(error);
        try {
          await page.screenshot({path:path.join(settings.out, filename),timeout:settings.timeout});
          item.screenshot = filename;
        } catch { /* A closed or crashed page can still produce a diagnostic report. */ }
        break;
      }
    }
  } catch (error) { record(message(error)); }
  finally { await context.close(); }
  result.ok = result.steps.length === settings.steps.length && result.steps.every(s => s.ok) && !result.errors.length;
  return result;
}

async function main() {
  const {values,positionals} = parseArgs({allowPositionals:true,options:{
    out:{type:'string'}, only:{type:'string'}, reduced:{type:'boolean'}, browser:{type:'string'},
    timeout:{type:'string',default:'8000'}, engine:{type:'string',default:'chromium'}, help:{type:'boolean',short:'h'},
  }});
  if (values.help) { console.log(usage); return; }
  if (positionals.length !== 2 || !values.out) throw Error(usage);
  if (!['chromium','webkit'].includes(values.engine)) throw Error('--engine accepts chromium or webkit.');
  if (values.only && !Object.hasOwn(viewports, values.only)) throw Error('--only accepts desktop or phone.');
  const timeout = Number(values.timeout);
  if (!Number.isInteger(timeout) || timeout < 100 || timeout > 120000) throw Error('--timeout must be 100–120000 ms.');
  const [input,scenarioFile] = positionals;
  const scenario = JSON.parse(await readFile(scenarioFile, 'utf8'));
  validate(scenario);
  const target = await targetUrl(input);
  const out = path.resolve(values.out);
  const settings = {target,out,timeout,steps:scenario.steps};
  const report = {ok:false,engine:values.engine,target,scenario:path.resolve(scenarioFile),runs:[]};
  await mkdir(out,{recursive:true});
  const browser = await loadEngine(values.engine).launch({executablePath:values.browser,headless:true});
  report.browserVersion = browser.version();
  try {
    for (const viewport of values.only ? [values.only] : Object.keys(viewports)) {
      for (const motion of values.reduced ? ['no-preference','reduce'] : ['no-preference']) {
        const result = await run(browser,settings,viewport,motion);
        report.runs.push(result);
        console.log([result.ok ? 'PASS' : 'FAIL',viewport,motion,result.steps.length + '/' + scenario.steps.length].join(' '));
        if (!result.ok) console.error([...result.errors,...result.steps.filter(s => s.error).map(s => s.name + ': ' + s.error)].join('\n'));
      }
    }
  } finally { await browser.close(); }
  report.ok = report.runs.every(r => r.ok);
  await writeFile(path.join(out,'report.json'), JSON.stringify(report,null,2) + '\n');
  if (!report.ok) process.exitCode = 1;
}

main().catch(error => { console.error(message(error)); process.exitCode = 2; });
