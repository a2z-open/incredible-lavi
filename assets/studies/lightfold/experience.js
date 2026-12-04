const byId = (id) => document.getElementById(id);
const camera = byId("frame");
const lamp = byId("angle");
const play = byId("play");
const cameraImage = byId("sculpture");
const lampImage = byId("lamp-plate");
const nextCamera = cameraImage.cloneNode(false);
nextCamera.removeAttribute("id");
nextCamera.alt = "";
nextCamera.style.opacity = "0";
cameraImage.after(nextCamera);
let cameraRevision = 0;
const cameraField = byId("camera-field");
const cameraPlate = cameraImage.parentElement;
let fieldWidth = 0,
  fieldHeight = 0;
const views = [...document.querySelectorAll("nav a[data-frame]")];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const lastFrame = 38;
const duration = 6800;
let track = 0;
let angle = 0;
let request = 0;
let running = false;
const pool = new Map();
const desired = new WeakMap();
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const asset = (type, n) =>
  "media/" + type + "-" + String(n).padStart(2, "0") + ".webp";
const lampFile = (n) =>
  n === 0 ? asset("shot", 38) : asset("lamp", (n + 60) / 15);

function load(url) {
  if (pool.has(url)) return pool.get(url);
  const next = new Image();
  next.src = url;
  const ready = next.decode();
  pool.set(url, ready);
  if (pool.size > 14) pool.delete(pool.keys().next().value);
  return ready;
}
function show(image, url) {
  if (desired.get(image) === url) return;
  desired.set(image, url);
  if (image.getAttribute("src") === url) return;
  load(url)
    .then(() => {
      if (desired.get(image) === url) image.src = url;
    })
    .catch(() => {
      if (desired.get(image) === url) desired.delete(image);
      pool.delete(url);
    });
}
function playLabel() {
  play.dataset.running = String(running);
  byId("play-label").textContent = motion.matches
    ? track >= lastFrame
      ? "Back to form"
      : "Next view"
    : running
      ? "Pause"
      : track >= lastFrame
        ? "Replay"
        : "Play";
}
// Once the camera reaches the edge of the source plate, fit its entire viewport
// inside the plate. Reserve a clean strip behind the small title at macro scale.
function composeCamera(position = track) {
  if (!fieldWidth || !fieldHeight) return;
  const progress = Math.min(1, position / 7);
  const eased = progress * progress * (3 - 2 * progress);
  const inset = Math.min(81, Math.max(45, fieldHeight * 0.11)) * eased;
  const fitted =
    Math.min(fieldWidth, fieldHeight) *
    (fieldWidth < 701 && fieldWidth > fieldHeight ? 1.09 : 1);
  const covered = Math.max(fieldWidth, fieldHeight - inset) + 2;
  cameraPlate.style.top = inset + "px";
  cameraPlate.style.setProperty(
    "--camera-width",
    fitted + (covered - fitted) * eased + "px",
  );
}
new ResizeObserver((records) => {
  const rect = records[0].contentRect;
  fieldWidth = rect.width;
  fieldHeight = rect.height;
  composeCamera();
}).observe(cameraField);
function photograph(position) {
  const token = ++cameraRevision;
  const first = Math.floor(position);
  const mix = position - first;
  if (mix === 0) {
    cameraImage.style.opacity = "1";
    nextCamera.style.opacity = "0";
    show(cameraImage, asset("shot", first));
    return;
  }
  const a = asset("shot", first),
    b = asset("shot", first + 1);
  // Commit a pair together. On a cold frame the previous photograph stays visible.
  desired.delete(cameraImage);
  Promise.all([load(a), load(b)])
    .then(() => {
      if (token !== cameraRevision) return;
      if (cameraImage.getAttribute("src") !== a) cameraImage.src = a;
      if (nextCamera.getAttribute("src") !== b) nextCamera.src = b;
      cameraImage.style.opacity = String(1 - mix);
      nextCamera.style.opacity = String(mix);
    })
    .catch(() => {
      pool.delete(a);
      pool.delete(b);
    });
}
function frame(n) {
  track = clamp(Math.round(n), 0, lastFrame);
  camera.value = track;
  composeCamera(n);
  const nearest = views[track < 10 ? 0 : track < 29 ? 1 : 2];
  camera.setAttribute(
    "aria-valuetext",
    track === Number(nearest.dataset.frame)
      ? nearest.textContent
      : Math.round((track / lastFrame) * 100) + "% toward the cut edge",
  );
  views.forEach((link) => {
    if (link === nearest) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  cameraImage.alt =
    track < 10
      ? "The full loop of pleated aluminum."
      : track < 29
        ? "The camera moves along the folded surface."
        : "The cut edge of the ribbon at close range.";
  photograph(clamp(n, 0, lastFrame));
  playLabel();
}
function light(n) {
  angle = clamp(Math.round(n / 15) * 15, -60, 60);
  lamp.value = angle;
  byId("degrees").textContent = (angle > 0 ? "+" : "") + angle + "°";
  lamp.setAttribute("aria-valuetext", angle + " degrees");
  byId("left").disabled = angle === -60;
  byId("right").disabled = angle === 60;
  byId("reset").disabled = angle === 0;
  lampImage.alt =
    "The cut edge lit from " +
    angle +
    " degrees. The red reflection follows the bent metal.";
  show(lampImage, lampFile(angle));
}
function stop() {
  running = false;
  cancelAnimationFrame(request);
  frame(track);
}
function selectAnchor() {
  const selected = views.find((link) => link.hash === location.hash);
  if (selected) {
    stop();
    frame(Number(selected.dataset.frame));
  }
}
views.forEach((link) =>
  link.addEventListener("click", () => {
    stop();
    frame(Number(link.dataset.frame));
  }),
);
window.addEventListener("hashchange", selectAnchor);
camera.addEventListener("input", () => {
  const position = Number(camera.value);
  stop();
  frame(position);
});
lamp.addEventListener("input", () => light(Number(lamp.value)));
byId("left").addEventListener("click", () => light(angle - 15));
byId("right").addEventListener("click", () => light(angle + 15));
byId("reset").addEventListener("click", () => light(0));
play.addEventListener("click", () => {
  if (running) {
    stop();
    return;
  }
  if (motion.matches) {
    frame(track < 19 ? 19 : track < 38 ? 38 : 0);
    return;
  }
  if (track === lastFrame) frame(0);
  running = true;
  playLabel();
  const from = track,
    start = performance.now();
  function step(now) {
    if (!running) return;
    const at = Math.min(
      lastFrame,
      from + ((now - start) / duration) * lastFrame,
    );
    frame(at);
    if (at < lastFrame) {
      request = requestAnimationFrame(step);
    } else stop();
  }
  request = requestAnimationFrame(step);
});
function drag(field, current, delta, move) {
  let anchor = null;
  field.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    if (field.id === "camera-field") stop();
    anchor = { x: event.clientX, initial: current(), pointer: event.pointerId };
    field.setPointerCapture(event.pointerId);
  });
  field.addEventListener("pointermove", (event) => {
    if (anchor?.pointer === event.pointerId)
      move(
        anchor.initial +
          ((event.clientX - anchor.x) / Math.max(1, field.clientWidth)) * delta,
      );
  });
  field.addEventListener("lostpointercapture", () => {
    anchor = null;
  });
}
drag(byId("camera-field"), () => track, 38, frame);
drag(byId("lamp-field"), () => angle, 120, light);
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") stop();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
motion.addEventListener("change", stop);
frame(0);
light(0);
selectAnchor();
