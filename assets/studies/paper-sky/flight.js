const byId = (id) => document.getElementById(id);
const renderer = makeValley(byId('valley'));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const title = byId('title'),
  caption = byId('caption'),
  action = byId('action');
const heading = document.querySelector('.heading');
const route = [
  { time: 3.9, y: 0.35 },
  { time: 7.5, y: 0.64 },
  { time: 11.1, y: 0.29 },
];
const flightLength = 12.1;
const step = 1 / 60;
let mode = 'intro',
  progress = 0,
  elapsed = 0,
  pilotY = 0.445,
  velocity = 0;
let passed = 0,
  catches = 0,
  debt = 0,
  previousTime = 0,
  frameRequest = 0;
const held = { up: false, down: false };
function speak(text) {
  byId('announce').textContent = text;
}
function updateControls() {
  const flying = mode === 'flight';
  byId('stage').dataset.mode = mode;
  byId('hud').hidden = mode === 'intro' || mode === 'ready';
  byId('steer').hidden = !flying;
  byId('back').hidden = !['paused', 'win', 'miss'].includes(mode);
  heading.hidden = mode !== 'intro' && mode !== 'ready';
  const copy = {
    intro: ['Unfold the valley', 'Scroll into the pass to find the wind rings.', 'View course ↘'],
    ready: [
      'The wind course',
      'Fly through two of the three rings. Hold ↑ or ↓, or use the flight buttons.',
      'Launch glider →',
    ],
    flight: ['Ride the wind', 'Catch two gold rings. Hold ↑ to climb and ↓ to dive.', 'Pause'],
    paused: ['Flight paused', 'Your glider will resume from the same place.', 'Resume flight'],
    win: [
      'Across the pass',
      catches + ' of 3 rings caught. Your glider reached the far ridge.',
      'Fly again',
    ],
    miss: [
      'Beyond the wind',
      catches + ' of 3 rings caught. Follow the ring centres and catch two to cross.',
      'Try again',
    ],
  }[mode];
  title.textContent = copy[0];
  caption.textContent = copy[1];
  action.textContent = copy[2];
  byId('rings').textContent = catches + ' / 3 rings';
}
function releaseControls() {
  held.up = held.down = false;
  for (const id of ['rise', 'sink']) byId(id).classList.remove('held');
}
function draw() {
  const active = mode !== 'intro' && mode !== 'ready';
  const shownProgress = motion.matches ? (progress > 0.55 ? 1 : 0) : progress;
  const gates = active
    ? route.map((gate, i) => ({
        x: 0.23 + (gate.time - elapsed) * 0.19,
        y: gate.y,
        passed: i < passed,
      }))
    : progress > 0.42
      ? [
          { x: 0.64, y: 0.35, passed: false },
          { x: 0.96, y: 0.64, passed: false },
        ]
      : [];
  if (!active) {
    heading.style.opacity = String(Math.max(0, 1 - shownProgress * 1.45));
    heading.style.transform = motion.matches ? 'none' : 'translateY(' + -shownProgress * 22 + 'px)';
  }
  renderer.draw({
    progress: active ? 1 : shownProgress,
    distance: elapsed,
    pilotY,
    pitch: active ? velocity * 0.63 : -0.12,
    active,
    gates,
    reduced: motion.matches,
  });
}
function readScroll() {
  progress = Math.max(
    0,
    Math.min(
      1,
      window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
    ),
  );
  if (mode === 'intro' || mode === 'ready') {
    const nextMode = progress >= 0.72 ? 'ready' : 'intro';
    if (nextMode !== mode) {
      mode = nextMode;
      updateControls();
    }
    draw();
  }
}
function switchMode(next) {
  mode = next;
  releaseControls();
  updateControls();
  draw();
}
function simulate(dt) {
  elapsed += dt;
  const input = Number(held.down) - Number(held.up);
  const wind = 0.01 + 0.014 * Math.sin(elapsed * 0.85);
  const desired = input * 0.44 + wind;
  velocity += (desired - velocity) * Math.min(1, dt * 9);
  pilotY = Math.max(0.12, Math.min(0.85, pilotY + velocity * dt));
  const heightWord = velocity < -0.07 ? 'Climbing' : velocity > 0.07 ? 'Diving' : 'Level flight';
  if (byId('height').textContent !== heightWord) byId('height').textContent = heightWord;
  if (passed < route.length && elapsed >= route[passed].time) {
    const caught = Math.abs(pilotY - route[passed].y) <= 0.088;
    passed++;
    if (caught) catches++;
    byId('rings').textContent = catches + ' / 3 rings';
    speak('Ring ' + passed + (caught ? ' caught.' : ' missed.') + ' ' + catches + ' of 3 caught.');
  }
  if (elapsed >= flightLength) {
    switchMode(catches >= 2 ? 'win' : 'miss');
    speak(title.textContent + '. ' + caption.textContent);
    action.focus({ preventScroll: true });
  }
}
function tick(time) {
  frameRequest = 0;
  if (mode !== 'flight') return;
  if (previousTime) debt += Math.min(0.12, (time - previousTime) / 1000);
  previousTime = time;
  while (debt >= step && mode === 'flight') {
    simulate(step);
    debt -= step;
  }
  draw();
  if (mode === 'flight') frameRequest = requestAnimationFrame(tick);
}
function resume() {
  previousTime = debt = 0;
  switchMode('flight');
  frameRequest = requestAnimationFrame(tick);
}
function pause() {
  if (mode !== 'flight') return;
  cancelAnimationFrame(frameRequest);
  switchMode('paused');
  speak('Flight paused.');
}
byId('back').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'instant' });
  mode = 'intro';
  readScroll();
  updateControls();
  action.focus({ preventScroll: true });
});
action.addEventListener('click', () => {
  if (mode === 'intro') {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    readScroll();
    return;
  }
  if (mode === 'flight') {
    pause();
    return;
  }
  if (mode !== 'paused') {
    elapsed = passed = catches = velocity = 0;
    pilotY = 0.445;
  }
  resume();
});
function steer(direction, on) {
  if (mode !== 'flight') return;
  held[direction] = on;
  byId(direction === 'up' ? 'rise' : 'sink').classList.toggle('held', on);
}
for (const [id, direction] of [
  ['rise', 'up'],
  ['sink', 'down'],
]) {
  const button = byId(id);
  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    steer(direction, true);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    button.addEventListener(event, () => steer(direction, false));
  button.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      steer(direction, true);
    }
  });
  button.addEventListener('keyup', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      steer(direction, false);
    }
  });
  button.addEventListener('blur', () => steer(direction, false));
}
window.addEventListener('keydown', (event) => {
  if (mode === 'flight' && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
    event.preventDefault();
    steer(event.key === 'ArrowUp' ? 'up' : 'down', true);
  } else if (mode === 'flight' && event.key === 'Escape') {
    event.preventDefault();
    pause();
    action.focus({ preventScroll: true });
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown')
    steer(event.key === 'ArrowUp' ? 'up' : 'down', false);
});
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
window.addEventListener('scroll', readScroll, { passive: true });
new ResizeObserver(() => {
  renderer.resize();
  readScroll();
  draw();
}).observe(byId('valley'));
motion.addEventListener('change', draw);
updateControls();
renderer.resize();
readScroll();
