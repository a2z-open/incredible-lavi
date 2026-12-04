(() => {
  'use strict';

  const track = document.querySelector('.track');
  const studio = document.querySelector('.studio');
  const picture = document.querySelector('#lens-picture');
  const specimen = document.querySelector('.specimen');
  const projection = document.querySelector('#projection');
  const context = projection.getContext('2d');
  const storyEnd = 32;
  const meterStart = 33;
  const chapters = [
    { key: 'lens', panel: document.querySelector('#lens-copy'), caption: '50 mm standard lens' },
    { key: 'diaphragm', panel: document.querySelector('#blade-copy'), caption: 'Seven-blade diaphragm' },
    { key: 'exposure', panel: document.querySelector('#meter-copy'), caption: 'Entrance pupil, front view' }
  ];
  const tabs = [...document.querySelectorAll('.chapters a')];
  const caption = document.querySelector('#caption');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const slider = document.querySelector('#stop');
  const wider = document.querySelector('#open-iris');
  const narrower = document.querySelector('#close-iris');
  const stopValue = document.querySelector('#stop-value');
  const lightLevel = document.querySelector('#light-level');
  const stopNames = ['2', '2.8', '4', '5.6', '8', '11', '16'];
  const percentages = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });

  const frames = new Map();
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const fileFor = index => 'frames/lens-' + String(index).padStart(2, '0') + '.webp';
  let active = -1;
  let tick = 0;
  let pose = null;
  let displayedIndex = 0;

  function prepare(index) {
    // Keep a moving window of decoded images. The browser can discard old
    // bitmaps; the full sequence does not need to fit in phone memory.
    let ready = frames.get(index);
    if (ready) frames.delete(index);
    else {
      const image = new Image();
      image.src = fileFor(index);
      ready = image.decode().then(() => image).catch(() => null);
    }
    frames.set(index, ready);
    if (frames.size > 7) frames.delete(frames.keys().next().value);
    return ready;
  }

  function paint() {
    if (!pose.a) return;
    if (displayedIndex !== pose.left) {
      picture.setAttribute('src', fileFor(pose.left));
      displayedIndex = pose.left;
    }
    const blend = context && pose.b && pose.mix > 0 && pose.left !== pose.right;
    projection.hidden = !blend;
    specimen.classList.toggle('blending', Boolean(blend));
    if (!blend) return;
    context.clearRect(0, 0, projection.width, projection.height);
    // Add the weighted premultiplied pixels. A plain translucent image over an
    // opaque one would leave a dark double silhouette around a moving rim.
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1 - pose.mix;
    context.drawImage(pose.a, 0, 0);
    context.globalCompositeOperation = 'lighter';
    context.globalAlpha = pose.mix;
    context.drawImage(pose.b, 0, 0);
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'source-over';
  }

  function show(position) {
    const left = Math.floor(position);
    const right = Math.ceil(position);
    if (pose && pose.left === left && pose.right === right) {
      pose.mix = position - left;
      paint();
      return;
    }
    const next = { left, right, mix: position - left, a: null, b: null };
    pose = next;
    // A stale decode may complete after a fast jump or a reversal.
    prepare(left).then(image => {
      if (pose !== next) return;
      next.a = image;
      paint();
    });
    if (left !== right) {
      prepare(right).then(image => {
        if (pose !== next) return;
        next.b = image;
        paint();
      });
    }
  }

  function selectChapter(index) {
    if (index === active) return;
    active = index;
    chapters.forEach(({ panel }, i) => {
      panel.hidden = i !== active;
      if (i === active) tabs[i].setAttribute('aria-current', 'step');
      else tabs[i].removeAttribute('aria-current');
    });
    studio.dataset.chapter = chapters[index].key;
    caption.textContent = chapters[index].caption;
    if (index === 0) picture.alt = 'Oblique view of a finely milled 50 mm lens, with a copper reflection on the glass.';
    if (index === 1) picture.alt = 'The camera turns toward seven overlapping steel blades that form the pupil.';
    if (index === 2) updateStop();
  }

  function updateStop() {
    const index = Number(slider.value);
    const name = 'f/' + stopNames[index];
    // The labeled full stops use the conventional rounded f-numbers.
    const light = percentages.format(100 / (2 ** index));
    slider.setAttribute('aria-valuetext', name + ', ' + light + ' percent of wide-open light');
    stopValue.value = name;
    lightLevel.value = light + '%';
    wider.disabled = index === 0;
    narrower.disabled = index === stopNames.length - 1;
    if (active === 2) {
      picture.alt = 'Front view of the seven-blade iris at ' + name + ', admitting ' + light + '% of wide-open light.';
      show(meterStart + index);
    }
  }

  function refresh() {
    tick = 0;
    const travel = Math.max(1, track.offsetHeight - studio.offsetHeight);
    const progress = clamp(-track.getBoundingClientRect().top / travel, 0, 1);
    selectChapter(progress < .27 ? 0 : progress < .79 ? 1 : 2);
    const turn = clamp((progress - .06) / .7, 0, 1);
    if (active !== 2) {
      const still = active === 0 ? 0 : 18;
      show(media.matches ? still : turn * storyEnd);
    }
    const scale = media.matches ? 1 : 1 + .075 * Math.sin(turn * Math.PI);
    specimen.style.setProperty('--zoom', scale.toFixed(4));
  }
  function queueRefresh() {
    if (!tick) tick = requestAnimationFrame(refresh);
  }
  function stepBy(delta) {
    slider.value = String(clamp(Number(slider.value) + delta, 0, stopNames.length - 1));
    updateStop();
  }

  slider.addEventListener('input', updateStop);
  wider.addEventListener('click', () => stepBy(-1));
  narrower.addEventListener('click', () => stepBy(1));
  window.addEventListener('scroll', queueRefresh, { passive: true });
  window.addEventListener('resize', queueRefresh);
  media.addEventListener('change', queueRefresh);
  // Native same-document links work with the keyboard and support browser history.
  window.addEventListener('hashchange', () => requestAnimationFrame(() => {
    refresh();
    const heading = chapters[active].panel.querySelector('h1, h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }));

  document.documentElement.classList.add('js');
  updateStop();
  refresh();

  // Before the visitor acts, prepare only the first turn, a meaningful hold,
  // and the first exposure. Other frames are decoded on demand.
  const preload = () => {
    for (const index of [1, 18, meterStart]) prepare(index);
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(preload, { timeout: 1000 });
  else window.setTimeout(preload, 200);
})();
