const $ = (id) => document.getElementById(id);
const colors = [
  ["#214973", "#f6edcf", "#efad64"],
  ["#bb5336", "#fff0cc", "#25587d"],
  ["#427269", "#f5e9c5", "#d99559"],
  ["#e3bc77", "#244f79", "#f7e8c5"],
  ["#365d89", "#f6e7c4", "#d77844"],
];
function glaze(i) {
  const [base, petal, eye] = colors[i];
  let art = "";
  for (let k = 0; k < 8; k++)
    art +=
      '<g transform="rotate(' +
      45 * k +
      ' 50 50)"><path d="M50 45 Q30 28 50 7 Q70 28 50 45Z" fill="' +
      petal +
      '"/><path d="M50 39 Q43 29 50 19 Q57 29 50 39Z" fill="' +
      base +
      '"/></g>';
  for (const [x, y] of [
    [0, 0],
    [0, 100],
    [100, 0],
    [100, 100],
  ])
    art +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="15" fill="' +
      petal +
      '"/><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="8" fill="' +
      eye +
      '"/>';
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="' +
    base +
    '"/>' +
    art +
    '<circle cx="50" cy="50" r="8" fill="' +
    eye +
    '"/><circle cx="50" cy="50" r="3" fill="' +
    base +
    '"/></svg>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}
const glazes = colors.map((_, i) => glaze(i));
document.body.style.setProperty("--tile", glazes[0]);
document.body.style.setProperty("--tile2", glazes[1]);
const order = [2, 0, 4, 1, 3],
  slots = [],
  dots = [];
for (let i = 0; i < 5; i++) {
  let s = document.createElement("div");
  s.className = "slot";
  $("slots").append(s);
  slots.push(s);
  let d = document.createElement("i");
  d.className = "dot";
  $("progress").append(d);
  dots.push(d);
  let n = document.createElement("span");
  n.textContent = "0" + (i + 1);
  document.querySelector(".indices").append(n);
}
let phase = "moving",
  placedCount = 0,
  position = 0.06,
  direction = 1,
  slow = false,
  sound = false,
  audioContext,
  previousFrame = 0,
  phaseSeconds = 0,
  landingDistance = 0,
  offset = 0;
function say(title, detail) {
  $("headline").textContent = title;
  $("detail").textContent = detail;
}
function control(label) {
  $("drop").innerHTML = label + " <kbd>SPACE</kbd>";
}
function aim() {
  phase = "moving";
  const targetIndex = order[placedCount];
  slots.forEach((s, i) => s.classList.toggle("target", i === targetIndex));
  const mark = 0.1 + 0.2 * targetIndex;
  $("guide").style.left = 7 + 86 * mark + "%";
  $("piece").style.cssText =
    "display:block;background-image:" +
    glazes[placedCount] +
    ";top:0;left:" +
    position * 100 +
    "%";
  say(
    "Aim for slot 0" + (targetIndex + 1),
    "Drop when the tile lines up with the marked slot.",
  );
  control("↓ &nbsp; Drop tile");
}
function tone(f) {
  if (!sound || !audioContext) return;
  const o = audioContext.createOscillator(),
    g = audioContext.createGain();
  o.connect(g);
  g.connect(audioContext.destination);
  o.frequency.value = f;
  g.gain.setValueAtTime(0.1, audioContext.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.34);
  o.start();
  o.stop(audioContext.currentTime + 0.35);
}
function resolveLanding() {
  const targetIndex = order[placedCount];
  if (Math.abs(offset) > 0.062) {
    phase = "miss";
    const marker = $("last-landing");
    marker.style.left = 7 + 86 * position + "%";
    marker.hidden = false;
    marker.classList.remove("previous");
    tone(150);
    say(
      "Landed " +
        (offset < 0 ? "left" : "right") +
        " of slot 0" +
        (targetIndex + 1),
      "Your tile marks the landing. Try the dashed slot again.",
    );
    control("↻ &nbsp; Try again");
    return;
  }
  $("last-landing").hidden = true;
  const tile = document.createElement("i");
  tile.className = "placed";
  tile.style.backgroundImage = glazes[placedCount];
  slots[targetIndex].append(tile);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    tile.animate([{ transform: "scale(1.1)" }, { transform: "scale(1)" }], {
      duration: 250,
    });
  dots[placedCount].classList.add("fill");
  placedCount++;
  $("count").textContent = placedCount + " / 5 tiles";
  tone(430 + placedCount * 70);
  $("piece").style.display = "none";
  slots[targetIndex].classList.remove("target");
  if (placedCount === 5) {
    phase = "done";
    say("Shelf complete!", "All five glazed tiles are in place.");
    control("↻ &nbsp; Replay shelf");
    $("guide").hidden = true;
  } else {
    phase = "settled";
    phaseSeconds = 0;
    say("Nicely placed!", "Next up · slot 0" + (order[placedCount] + 1));
    control("✓ &nbsp; Placed");
  }
}
function handleDrop() {
  if (phase === "moving") {
    $("last-landing").hidden = true;
    phase = "falling";
    phaseSeconds = 0;
    offset = position - (0.1 + 0.2 * order[placedCount]);
    let box = slots[order[placedCount]].getBoundingClientRect(),
      track = document.querySelector(".track").getBoundingClientRect();
    landingDistance = box.top + (box.height - track.height) / 2 - track.top;
    tone(300);
  } else if (phase === "miss") {
    $("last-landing").classList.add("previous");
    position = direction === 1 ? 0.05 : 0.95;
    aim();
  } else if (phase === "done") {
    placedCount = 0;
    position = 0.05;
    direction = 1;
    $("guide").hidden = false;
    slots.forEach((s) => s.replaceChildren());
    dots.forEach((d) => d.classList.remove("fill"));
    $("count").textContent = "0 / 5 tiles";
    aim();
  }
}
function loop(now) {
  const dt = Math.min((now - previousFrame) / 1000, 0.045);
  previousFrame = now;
  if (phase === "moving") {
    position +=
      dt * direction * (slow ? 0.23 : 0.43) * (1 + placedCount * 0.045);
    if (position >= 0.95 || position <= 0.05) {
      position = Math.max(0.05, Math.min(0.95, position));
      direction = position < 0.5 ? 1 : -1;
    }
    $("piece").style.left = position * 100 + "%";
  } else if (phase === "falling") {
    phaseSeconds += dt;
    let p = Math.min(1, phaseSeconds / 0.21);
    $("piece").style.top = landingDistance * p * p + "px";
    if (p === 1) resolveLanding();
  } else if (phase === "settled") {
    phaseSeconds += dt;
    if (phaseSeconds > 0.65) aim();
  }
  requestAnimationFrame(loop);
}
$("drop").onclick = handleDrop;
document.addEventListener("keydown", (e) => {
  if (
    e.code === "Space" &&
    (e.target === $("drop") || e.target.tagName !== "BUTTON")
  ) {
    e.preventDefault();
    if (!e.repeat) handleDrop();
  }
});
for (const name of ["practice", "standard"])
  $(name).onclick = () => {
    slow = name === "practice";
    $("practice").setAttribute("aria-pressed", slow);
    $("standard").setAttribute("aria-pressed", !slow);
    $("drop").focus({ preventScroll: true });
  };
$("sound").onclick = () => {
  sound = !sound;
  $("sound").textContent = "♫   Sound " + (sound ? "on" : "off");
  $("sound").setAttribute("aria-pressed", sound);
  if (sound) {
    audioContext ??= new AudioContext();
    audioContext.resume();
    tone(610);
  }
  $("drop").focus({ preventScroll: true });
};
aim();
requestAnimationFrame(loop);
