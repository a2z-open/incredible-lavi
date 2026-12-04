const segments = {
  whole: { start: 0, end: 8, name: "whole note" },
  strike: { start: 0, end: 1, name: "first second" },
  fade: { start: 5, end: 8, name: "final three seconds" },
};
const transport = document.querySelector(".transport"),
  statusText = document.querySelector("#status"),
  clock = document.querySelector("#clock"),
  cursor = document.querySelector("#cursor"),
  hero = document.querySelector(".playcta");
let selected = "whole",
  context,
  bufferPromise,
  source,
  started = 0,
  request = 0,
  animation;
const time = (t) => "00:" + String(Math.floor(t)).padStart(2, "0");
function position(t) {
  const s = segments[selected];
  clock.textContent = time(t) + " / " + time(s.end);
  cursor.style.left =
    Math.min(99.7, (100 * (t - s.start)) / (s.end - s.start)) + "%";
}
function redraw() {
  const playing = Boolean(source);
  transport.textContent = playing ? "■" : "▶";
  transport.setAttribute(
    "aria-label",
    (playing ? "Stop " : "Play ") + segments[selected].name,
  );
  for (const button of document.querySelectorAll("[data-seg]")) {
    const key = button.dataset.seg;
    const active = playing && key === selected;
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute(
      "aria-label",
      (active ? "Stop " : "Play ") + segments[key].name,
    );
    button.dataset.current = String(key === selected);
    if (button === hero) {
      button.querySelector(".icon").textContent = active ? "■" : "▶";
      button.querySelector("span").textContent = active
        ? "Stop the note"
        : "Listen to the note";
    } else if (button.classList.contains("excerpt")) {
      button.querySelector("b").textContent = active ? "■" : "▶";
      button.querySelector("span").textContent =
        (active ? "Stop" : "Hear") + " the " + key;
    }
  }
  const signal = document.querySelector("#signal");
  signal.src = selected + ".svg";
  signal.alt = "Amplitude of the " + segments[selected].name;
}
function stop() {
  request++;
  cancelAnimationFrame(animation);
  if (source) {
    source.onended = null;
    source.stop();
    source = null;
  }
  redraw();
  position(segments[selected].start);
  statusText.textContent = "Stopped.";
}
async function play(key) {
  stop();
  selected = key;
  redraw();
  position(segments[key].start);
  const ticket = request;
  try {
    context ??= new AudioContext();
    await context.resume();
    bufferPromise ??= context.decodeAudioData(
      Uint8Array.from(atob(bellWaveBase64), (character) =>
        character.charCodeAt(0),
      ).buffer,
    );
    const buffer = await bufferPromise;
    if (ticket !== request) return;
    source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    const s = segments[key];
    started = context.currentTime;
    source.onended = () => {
      source = null;
      cancelAnimationFrame(animation);
      position(s.end);
      redraw();
      statusText.textContent =
        "Finished the " + s.name + ". Play again when ready.";
    };
    source.start(0, s.start, s.end - s.start);
    redraw();
    statusText.textContent = "Playing the " + s.name;
    function tick() {
      if (source) {
        position(Math.min(s.end, s.start + context.currentTime - started));
        animation = requestAnimationFrame(tick);
      }
    }
    tick();
  } catch (e) {
    bufferPromise = null;
    statusText.textContent =
      "Audio unavailable. Select an excerpt to try again.";
    clock.textContent = "Audio unavailable";
  }
}
document.querySelectorAll("[data-seg]").forEach(
  (b) =>
    (b.onclick = () => {
      if (source && selected === b.dataset.seg) stop();
      else play(b.dataset.seg);
    }),
);
transport.onclick = () => (source ? stop() : play(selected));
const motion = matchMedia("(prefers-reduced-motion: reduce)"),
  scene = document.querySelector(".hero");
let frame = 0;
function updateScene() {
  frame = 0;
  const progress = motion.matches
    ? 0
    : Math.max(0, Math.min(1, scrollY / scene.offsetHeight));
  scene.style.setProperty("--travel", progress);
  scene.style.setProperty("--turn", 3 + progress * 3 + "deg");
  scene.style.setProperty("--shift", -progress * 30 + "px");
}
function scheduleScene() {
  if (!frame) frame = requestAnimationFrame(updateScene);
}
addEventListener("scroll", scheduleScene, { passive: true });
motion.addEventListener("change", scheduleScene);
updateScene();

redraw();
addEventListener("resize", scheduleScene);
