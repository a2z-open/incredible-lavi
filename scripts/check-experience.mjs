#!/usr/bin/env node
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const usage = 'node check-experience.mjs TARGET SCENARIO --out DIRECTORY [--reduced] [--sweep] [--only desktop|phone] [--engine chromium|webkit] [--browser EXECUTABLE] [--timeout MS]';
const viewports = {
  desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 },
};
const message = (error) => String(error?.message ?? error);
const object = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const string = (value) => typeof value === 'string' && value.trim().length > 0;

function validate(scenario) {
  if (!Array.isArray(scenario?.steps) || !scenario.steps.length) throw Error('Scenario needs at least one step.');
  const fields = new Set(['name', 'scroll', 'hover', 'click', 'focus', 'press', 'reload', 'wait', 'expect']);
  for (const [index, step] of scenario.steps.entries()) {
    const issue = (why) => { throw Error('Step ' + (index + 1) + ': ' + why); };
    if (!object(step) || !string(step.name)) issue('give the step a name.');
    for (const key of Object.keys(step)) if (!fields.has(key)) issue('unknown field "' + key + '".');
    if ('scroll' in step && !(Number.isFinite(step.scroll) && step.scroll >= 0 && step.scroll <= 1)) issue('scroll must be between 0 and 1.');
    for (const key of ['hover', 'click', 'press', 'focus']) if (key in step && !string(step[key])) issue(key + ' must be a nonempty string.');
    if ('focus' in step && !step.press) issue('focus requires press.');
    if ('reload' in step && step.reload !== true) issue('reload must be true.');
    if ('wait' in step && !(Number.isInteger(step.wait) && step.wait >= 0 && step.wait <= 10000)) issue('wait must be whole milliseconds from 0 to 10000.');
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
  if (step.hover) await page.locator('css=' + step.hover).hover();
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
  if (step.wait) await page.waitForTimeout(step.wait);
  if (step.expect) await assertOutcome(page, step.expect, timeout, item);
  await paint(page);
}

// Page-wide sweep. Runs in the page at each scroll stop and inspects text and
// surfaces that intersect the viewport. Contrast is a failure; the rest are
// warnings a reviewer should look at in the screenshots.
function inspectViewport() {
  const seen = (window.__laviSeen ||= new WeakSet());
  const candidates = (window.__laviInvisible ||= []);
  const findings = [];
  const vw = innerWidth, vh = innerHeight;
  const inView = r => r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw;
  const where = el => {
    const parts = [];
    for (let n = el; n && n.nodeType === 1 && parts.length < 4; n = n.parentElement) {
      if (n.id) { parts.unshift(n.localName + '#' + n.id); break; }
      const cls = [...n.classList].slice(0, 2).join('.');
      parts.unshift(n.localName + (cls ? '.' + cls : ''));
    }
    return parts.join(' > ');
  };
  const sample = el => el.textContent.replace(/\s+/g, ' ').trim().slice(0, 60);
  const canvas = (window.__laviCanvas ||= Object.assign(document.createElement('canvas'), {width:1, height:1}));
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  // Let the browser convert any CSS color (oklch, color(), named) to sRGB.
  const rgba = css => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000';
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return {r:d[0], g:d[1], b:d[2], a:d[3] / 255};
  };
  const opacity = el => {
    let o = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) o *= Number.parseFloat(getComputedStyle(n).opacity);
    return o;
  };
  const lum = c => {
    const ch = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
  };
  const over = (top, under) => ({
    r:top.r * top.a + under.r * (1 - top.a), g:top.g * top.a + under.g * (1 - top.a), b:top.b * top.a + under.b * (1 - top.a), a:1,
  });
  const complex = el => {
    const style = getComputedStyle(el);
    return style.backgroundImage !== 'none' || ['img', 'video', 'canvas', 'picture', 'iframe', 'svg', 'object', 'embed'].includes(el.localName);
  };
  // Media and background images in view. Hit testing skips elements with
  // pointer-events: none, which is common for background video and canvas.
  const media = [];
  for (const n of document.body.querySelectorAll('*')) {
    if (!complex(n)) continue;
    const r = n.getBoundingClientRect();
    if (inView(r) && n.checkVisibility({opacityProperty:true, visibilityProperty:true})) media.push({n, r});
  }
  // Returns the solid color behind a point, or null when an image, gradient or
  // media element sits underneath and contrast cannot be measured from styles.
  const backdrop = (el, x, y) => {
    const stack = document.elementsFromPoint(x, y);
    // Media the hit test skipped could be anywhere underneath, so do not guess.
    if (media.some(({n, r}) => !stack.includes(n) && !el.contains(n) && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) return null;
    const at = stack.indexOf(el);
    // Text that cannot be hit-tested may sit over layers the stack does not report.
    if (at === -1) return null;
    // Something unrelated painted above the text covers it, unless it is see-through, like a full-card button.
    const clear = n => !complex(n) && rgba(getComputedStyle(n).backgroundColor).a * opacity(n) < 0.05;
    if (stack.slice(0, at).some(n => !el.contains(n) && !clear(n))) return {covered:true};
    const below = stack.slice(at);
    const layers = [];
    let alpha = 0;
    for (const n of below) {
      if (complex(n)) return null;
      const bg = rgba(getComputedStyle(n).backgroundColor);
      bg.a *= opacity(n);
      if (bg.a > 0) { layers.push(bg); alpha = 1 - (1 - alpha) * (1 - bg.a); }
      if (alpha >= 0.999) break;
    }
    return layers.reverse().reduce((color, layer) => over(layer, color), {r:255, g:255, b:255, a:1});
  };
  const skip = el => el.closest('[inert], :disabled, [aria-disabled="true"], [role="tooltip"], noscript, script, style, template, option');

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: t => t.textContent.trim().length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  const range = document.createRange();
  const parents = new Map();
  while (walker.nextNode()) {
    const text = walker.currentNode, el = text.parentElement;
    if (!el || seen.has(el) || parents.has(el)) continue;
    range.selectNodeContents(text);
    const rect = Array.from(range.getClientRects()).find(inView);
    if (rect) parents.set(el, rect);
  }
  for (const [el, rect] of parents) {
    if (skip(el) || el.closest('svg') || !el.checkVisibility({visibilityProperty:true})) continue;
    const style = getComputedStyle(el);
    const size = Number.parseFloat(style.fontSize);
    if (!(size > 0)) continue;
    const o = opacity(el);
    const px = Math.min(Math.max(rect.left + Math.min(rect.width / 2, 12), 0), vw - 1), py = Math.min(Math.max(rect.top + rect.height / 2, 0), vh - 1);
    // Text hidden from assistive tech is still read by eye once it shows; only imagery behind it needs a look.
    if (el.closest('[aria-hidden="true"]')) {
      if (o >= 0.05) { seen.add(el); if (!backdrop(el, px, py)) findings.push({level:'check', rule:'over-media', where:where(el), text:sample(el)}); }
      continue;
    }
    if (o < 0.05) { candidates.push(el); continue; }
    seen.add(el);
    // Running text only; short labels and readouts are left to the reviewer.
    if (size < 12 && el.textContent.trim().length >= 40) findings.push({level:'warn', rule:'tiny-text', where:where(el), text:sample(el), fontPx:size});
    const next = el.nextElementSibling;
    if (next && /^h[1-3]$/.test(next.localName) && el.textContent.trim().length <= 40 && !/^h[1-6]$/.test(el.localName)) {
      const caps = style.textTransform === 'uppercase' || el.textContent.trim() === el.textContent.trim().toUpperCase();
      const tracked = style.letterSpacing !== 'normal' && Number.parseFloat(style.letterSpacing) / size >= 0.04;
      if (caps && tracked && size <= Number.parseFloat(getComputedStyle(next).fontSize) * 0.5) {
        findings.push({level:'warn', rule:'eyebrow', where:where(el), text:sample(el)});
      }
    }
    const clip = style.backgroundClip === 'text' || style.webkitBackgroundClip === 'text';
    if (clip && /gradient/.test(style.backgroundImage)) {
      findings.push({level:'warn', rule:'gradient-text', where:where(el), text:sample(el)});
      continue;
    }
    if (/^h[1-6]$/.test(el.localName) && style.letterSpacing !== 'normal' && Number.parseFloat(style.letterSpacing) / size < -0.041) {
      findings.push({level:'warn', rule:'tight-tracking', where:where(el), text:sample(el), trackingEm:+(Number.parseFloat(style.letterSpacing) / size).toFixed(3)});
    }
    if (['p', 'li', 'dd', 'blockquote'].includes(el.localName) && el.textContent.length > 240) {
      const lines = new Set(Array.from((range.selectNodeContents(el), range.getClientRects())).map(r => Math.round(r.top))).size;
      const perLine = el.textContent.trim().length / Math.max(lines, 1);
      if (perLine > 90) findings.push({level:'warn', rule:'long-measure', where:where(el), text:sample(el), charsPerLine:Math.round(perLine)});
    }
    const behind = backdrop(el, px, py);
    // Text over imagery cannot be measured from styles; list it for a look by eye.
    if (!behind) { findings.push({level:'check', rule:'over-media', where:where(el), text:sample(el)}); continue; }
    if (behind.covered) continue;
    const fg = rgba(style.webkitTextFillColor && style.webkitTextFillColor !== style.color ? style.webkitTextFillColor : style.color);
    fg.a *= o;
    if (fg.a === 0) continue;
    const ink = over(fg, behind);
    const [hi, lo] = [lum(ink), lum(behind)].sort((a, b) => b - a);
    const ratio = (hi + 0.05) / (lo + 0.05);
    const large = size >= 24 || (size >= 18.66 && Number.parseInt(style.fontWeight, 10) >= 700);
    const need = large ? 3 : 4.5;
    if (ratio + 0.005 < need) {
      const css = c => 'rgb(' + [c.r, c.g, c.b].map(Math.round).join(' ') + ')';
      findings.push({level:'fail', rule:'contrast', where:where(el), text:sample(el), ratio:+ratio.toFixed(2), need, ink:css(ink), background:css(behind)});
    }
  }
  const surfaces = (window.__laviSurfaces ||= new WeakSet());
  for (const el of document.body.querySelectorAll('*')) {
    if (surfaces.has(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 40 || !inView(r)) continue;
    surfaces.add(el);
    const style = getComputedStyle(el);
    if (!(Number.parseFloat(style.borderTopLeftRadius) >= 4 || Number.parseFloat(style.borderTopRightRadius) >= 4)) continue;
    const sides = ['Top', 'Right', 'Bottom', 'Left'].map(side => ({
      width:Number.parseFloat(style['border' + side + 'Width']), color:rgba(style['border' + side + 'Color']), style:style['border' + side + 'Style'],
    }));
    const thick = sides.filter(b => b.width >= 2 && b.style !== 'none' && b.color.a > 0);
    const thin = sides.filter(b => b.width <= 1 || b.style === 'none' || b.color.a === 0);
    if (thick.length === 1 && thin.length === 3) findings.push({level:'warn', rule:'side-stripe', where:where(el)});
  }
  return findings;
}

async function sweep(page, phone) {
  const found = new Map();
  const keep = list => { for (const f of list) { const key = f.rule + '|' + f.where; if (!found.has(key)) found.set(key, f); } };
  const settle = 450;
  for (let stop = 0; stop < 40; stop++) {
    const {y, end} = await page.evaluate(i => {
      const root = document.scrollingElement;
      const top = Math.min(i * innerHeight, root.scrollHeight - innerHeight);
      window.scrollTo({top:Math.max(top, 0), behavior:'instant'});
      return {y:window.scrollY, end:top >= root.scrollHeight - innerHeight - 1};
    }, stop);
    await paint(page);
    await page.waitForTimeout(settle);
    keep(await page.evaluate(inspectViewport));
    if (end || (stop > 0 && y === 0)) break;
  }
  // Give anything that was transparent when first seen a chance to reveal.
  const count = await page.evaluate(() => (window.__laviInvisible || []).filter((el, i, all) => all.indexOf(el) === i).length);
  for (let i = 0; i < Math.min(count, 12); i++) {
    await page.evaluate(n => {
      const unique = window.__laviInvisible.filter((el, i, all) => all.indexOf(el) === i);
      unique[n].scrollIntoView({block:'center', behavior:'instant'});
    }, i);
    await paint(page);
    await page.waitForTimeout(900);
    const still = await page.evaluate(n => {
      const el = window.__laviInvisible.filter((e, i, all) => all.indexOf(e) === i)[n];
      let o = 1;
      for (let x = el; x && x.nodeType === 1; x = x.parentElement) o *= Number.parseFloat(getComputedStyle(x).opacity);
      const r = el.getBoundingClientRect();
      const visible = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && el.checkVisibility({visibilityProperty:true});
      return visible && o < 0.05 ? {where:el.localName + (el.id ? '#' + el.id : ''), text:el.textContent.replace(/\s+/g, ' ').trim().slice(0, 60)} : null;
    }, i);
    if (still) keep([{level:'warn', rule:'invisible-text', ...still}]);
  }
  if (phone) {
    // WCAG reflow: content fits a 320 CSS px column without sideways scrolling.
    // Load a fresh page at that width; resizing a loaded page measures resize handling instead.
    const narrow = await page.context().newPage();
    try {
      await narrow.setViewportSize({width:320, height:640});
      await narrow.goto(page.url(), {waitUntil:'load'});
      await paint(narrow);
      await narrow.waitForTimeout(300);
      const g = await narrow.evaluate(() => ({content:document.documentElement.scrollWidth, visible:document.documentElement.clientWidth}));
      if (g.content > g.visible + 2) keep([{level:'fail', rule:'narrow-overflow', where:'document', contentPx:g.content, viewportPx:g.visible}]);
    } finally { await narrow.close(); }
  }
  const findings = [...found.values()];
  const order = {fail:0, warn:1, check:2};
  findings.sort((a, b) => order[a.level] - order[b.level]);
  const tally = level => findings.filter(f => f.level === level).length;
  return {fail:tally('fail'), warn:tally('warn'), check:tally('check'), findings};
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
    if (settings.sweep && result.steps.length === settings.steps.length && result.steps.every(s => s.ok)) {
      result.sweep = await sweep(page, phone);
    }
  } catch (error) { record(message(error)); }
  finally { await context.close(); }
  result.ok = result.steps.length === settings.steps.length && result.steps.every(s => s.ok) && !result.errors.length &&
    (!settings.sweep || result.sweep?.fail === 0);
  return result;
}

async function main() {
  const {values,positionals} = parseArgs({allowPositionals:true,options:{
    out:{type:'string'}, only:{type:'string'}, reduced:{type:'boolean'}, sweep:{type:'boolean'}, browser:{type:'string'},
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
  const settings = {target,out,timeout,steps:scenario.steps,sweep:!!values.sweep};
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
        if (result.sweep) {
          console.log('  sweep: ' + result.sweep.fail + ' fail, ' + result.sweep.warn + ' warn, ' + result.sweep.check + ' over imagery to check by eye');
          for (const f of result.sweep.findings.slice(0, 10)) {
            const detail = Object.entries(f).filter(([k]) => !['level','rule','where'].includes(k)).map(([k,v]) => k + '=' + JSON.stringify(v)).join(' ');
            console.log('  ' + f.level.toUpperCase() + ' ' + f.rule + ' ' + f.where + (detail ? ' ' + detail : ''));
          }
        }
        if (!result.ok) console.error([...result.errors,...result.steps.filter(s => s.error).map(s => s.name + ': ' + s.error)].join('\n'));
      }
    }
  } finally { await browser.close(); }
  report.ok = report.runs.every(r => r.ok);
  await writeFile(path.join(out,'report.json'), JSON.stringify(report,null,2) + '\n');
  if (!report.ok) process.exitCode = 1;
}

main().catch(error => { console.error(message(error)); process.exitCode = 2; });
