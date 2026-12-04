"use strict";

const byId = (id) => document.getElementById(id);
const sourceImage = byId("picture").querySelector("img");
const presets = [
  {
    name: "Sundown",
    values: { exposure: 0.1, contrast: 14, warmth: 30, saturation: 5 },
  },
  {
    name: "Glacier",
    values: { exposure: 0.15, contrast: 10, warmth: -45, saturation: -16 },
  },
  {
    name: "Graphite",
    values: { exposure: -0.05, contrast: 25, warmth: 0, saturation: -100 },
  },
];
const neutral = { exposure: 0, contrast: 0, warmth: 0, saturation: 0 };
const settings = [
  {
    id: "exposure",
    title: "Exposure",
    min: -1.5,
    max: 1.5,
    step: 0.05,
    unit: " EV",
  },
  { id: "contrast", title: "Contrast", min: -60, max: 60, step: 1, unit: "" },
  { id: "warmth", title: "Warmth", min: -100, max: 100, step: 1, unit: "" },
  {
    id: "saturation",
    title: "Saturation",
    min: -100,
    max: 80,
    step: 1,
    unit: "%",
  },
];
const storeKey = "cutroom.relay.looks.v1";
const recordPrefix = storeKey + ".";
const context = byId("graded").getContext("2d");
let sourcePixels;
let thumbnailPixels;
let lookName = presets[0].name;
let values = { ...presets[0].values };
let split = true;
let queued = false;
let saved = [];
let storageWarning = "";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
function validLook(record) {
  return (
    record &&
    typeof record.name === "string" &&
    record.name.trim().length > 0 &&
    record.name.length <= 52 &&
    settings.every(
      ({ id, min, max }) =>
        Number.isFinite(record.values?.[id]) &&
        record.values[id] >= min &&
        record.values[id] <= max,
    )
  );
}
function readLibrary() {
  const records = [];
  let unreadable = 0;
  try {
    // Separate keys let two tabs save different versions without replacing one another.
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(recordPrefix)) continue;
      try {
        const record = JSON.parse(localStorage.getItem(key));
        if (validLook(record)) records.push(record);
        else unreadable++;
      } catch {
        unreadable++;
      }
    }
    records.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    // The early single-library format can still be reopened without rewriting its data.
    const legacy = localStorage.getItem(storeKey);
    if (legacy !== null) {
      try {
        const previous = JSON.parse(legacy);
        if (!Array.isArray(previous)) throw new Error("Invalid library");
        records.push(...previous.filter(validLook));
        unreadable += previous.filter((record) => !validLook(record)).length;
      } catch {
        unreadable++;
      }
    }
    storageWarning = unreadable
      ? "Some saved data could not be read. Other looks remain available."
      : "";
  } catch {
    storageWarning = "Saved looks could not be read from this browser.";
  }
  return records;
}
function numberLabel(setting, n) {
  const decimals = setting.id === "exposure" ? 2 : 0;
  return (n > 0 ? "+" : "") + n.toFixed(decimals) + setting.unit;
}

// Work in a common RGB space so the preview, saved thumbnails and measured scope
// all describe the same grade. The original pixels stay immutable.
function gradeFrame(pixels, target, grade, scope) {
  const output = target.createImageData(pixels.width, pixels.height);
  const src = pixels.data;
  const dst = output.data;
  const gain = 2 ** grade.exposure;
  const contrast = 1 + grade.contrast / 100;
  const saturation = 1 + grade.saturation / 100;
  const temperature = grade.warmth / 100;
  const redGain = gain * (1 + temperature * 0.34);
  const greenGain = gain * (1 + temperature * 0.025);
  const blueGain = gain * (1 - temperature * 0.37);
  const hist = scope ? new Uint32Array(96) : null;
  const pivot = 116 * (1 - contrast);
  for (let i = 0; i < src.length; i += 4) {
    const r = src[i] * redGain * contrast + pivot;
    const g = src[i + 1] * greenGain * contrast + pivot;
    const b = src[i + 2] * blueGain * contrast + pivot;
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    dst[i] = y + (r - y) * saturation;
    dst[i + 1] = y + (g - y) * saturation;
    dst[i + 2] = y + (b - y) * saturation;
    dst[i + 3] = 255;
    if (hist && i % 64 === 0) {
      const displayLuma =
        0.2126 * dst[i] + 0.7152 * dst[i + 1] + 0.0722 * dst[i + 2];
      hist[Math.min(95, Math.floor((displayLuma * 96) / 256))]++;
    }
  }
  target.putImageData(output, 0, 0);
  return hist;
}
function drawHistogram(bins) {
  const canvas = byId("histogram");
  const c = canvas.getContext("2d");
  const w = canvas.width,
    h = canvas.height;
  c.clearRect(0, 0, w, h);
  c.strokeStyle = "#cbd0c5";
  c.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const x = Math.round((i * (w - 1)) / 4) + 0.5;
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, h);
    c.stroke();
  }
  const peak = Math.max(1, ...bins);
  c.fillStyle = "#626a5c";
  const column = w / bins.length;
  bins.forEach((v, i) => {
    const height = (h - 4) * Math.sqrt(v / peak);
    c.fillRect(i * column, h - height, Math.max(1, column - 1), height);
  });
}
function render() {
  if (!sourcePixels) return;
  drawHistogram(gradeFrame(sourcePixels, context, values, true));
  for (const { name } of presets) {
    const button = byId("presets").querySelector('[data-look="' + name + '"]');
    button.setAttribute("aria-pressed", String(lookName === name));
  }
}
function scheduleRender() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    render();
  });
}
function setLook(name, next) {
  values = { ...next };
  lookName = name;
  byId("active-look").textContent = name;
  for (const setting of settings) {
    const input = byId(setting.id);
    input.value = values[setting.id];
    input.style.setProperty(
      "--fill",
      ((values[setting.id] - setting.min) * 100) / (setting.max - setting.min) +
        "%",
    );
    const formatted = numberLabel(setting, values[setting.id]);
    input.setAttribute("aria-valuetext", formatted);
    byId(setting.id + "-value").textContent = formatted;
  }
  scheduleRender();
}
function buildControls() {
  for (const setting of settings) {
    const wrap = document.createElement("div");
    wrap.className = "adjust";
    const row = document.createElement("div");
    row.className = "adjust-row";
    const label = document.createElement("label");
    label.htmlFor = setting.id;
    label.textContent = setting.title;
    const output = document.createElement("output");
    output.id = setting.id + "-value";
    output.htmlFor = setting.id;
    const input = document.createElement("input");
    Object.assign(input, {
      id: setting.id,
      type: "range",
      min: setting.min,
      max: setting.max,
      step: setting.step,
    });
    input.addEventListener("input", () =>
      setLook("Custom", { ...values, [setting.id]: Number(input.value) }),
    );
    row.append(label, output);
    wrap.append(row, input);
    byId("controls").append(wrap);
  }
}
function buildPresets() {
  for (const look of presets) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "preset";
    button.id = "preset-" + look.name.toLowerCase();
    button.dataset.look = look.name;
    const frame = document.createElement("span");
    frame.className = "preset-image";
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    frame.append(canvas);
    const name = document.createElement("span");
    name.className = "preset-name";
    name.textContent = look.name;
    button.append(frame, name);
    button.addEventListener("click", () => {
      setLook(look.name, look.values);
      byId("notice").textContent = "";
    });
    byId("presets").append(button);
  }
}
function resizeSource(image, width) {
  const scratch = document.createElement("canvas");
  scratch.width = width;
  scratch.height = Math.round(
    (image.naturalHeight * width) / image.naturalWidth,
  );
  const c = scratch.getContext("2d", { willReadFrequently: true });
  c.drawImage(image, 0, 0, scratch.width, scratch.height);
  return c.getImageData(0, 0, scratch.width, scratch.height);
}
function paintThumb(canvas, grade) {
  canvas.width = thumbnailPixels.width;
  canvas.height = thumbnailPixels.height;
  gradeFrame(thumbnailPixels, canvas.getContext("2d"), grade, false);
}
function loadPixels() {
  const image = new Image();
  image.onload = () => {
    sourcePixels = resizeSource(image, Math.min(1440, image.naturalWidth));
    thumbnailPixels = resizeSource(image, 410);
    byId("graded").width = sourcePixels.width;
    byId("graded").height = sourcePixels.height;
    byId("size").textContent = image.naturalWidth + " × " + image.naturalHeight;
    for (const look of presets)
      paintThumb(
        byId("preset-" + look.name.toLowerCase()).querySelector("canvas"),
        look.values,
      );
    render();
  };
  image.onerror = () => {
    byId("notice").textContent = "The source frame could not be opened.";
  };
  if (location.protocol === "file:") {
    const local = document.createElement("script");
    local.src = "offline-frame.js";
    local.onload = () => {
      image.src = window.cutroomOfflineFrame;
      delete window.cutroomOfflineFrame;
    };
    local.onerror = image.onerror;
    document.head.append(local);
  } else {
    image.src = sourceImage.src;
  }
}
function updateWipe() {
  const x = Number(byId("wipe").value);
  byId("picture").style.setProperty("--wipe", x + "%");
  byId("picture").classList.toggle("full", !split);
  byId("compare").setAttribute("aria-pressed", String(split));
  byId("wipe-position").textContent = split ? x + "% source" : "Full grade";
  byId("wipe").setAttribute("aria-valuetext", x + "% source");
}
function openSave() {
  saved = readLibrary();
  const base = lookName === "Custom" ? "Relay" : lookName;
  const nameFor = (version) => {
    const suffix = " " + version;
    return base.slice(0, 52 - suffix.length).trimEnd() + suffix;
  };
  let version = 1;
  while (
    saved.some(
      (record) => record.name.toLowerCase() === nameFor(version).toLowerCase(),
    )
  )
    version++;
  byId("look-name").value = nameFor(version);
  byId("save-error").textContent = "";
  byId("save-dialog").showModal();
  byId("look-name").focus();
  byId("look-name").select();
}
async function saveLook(event) {
  event.preventDefault();
  const name = byId("look-name").value.trim();
  const submit = byId("save-form").querySelector("button[type=submit]");
  if (!name) {
    byId("save-error").textContent = "Enter a name for this look.";
    byId("look-name").focus();
    return;
  }
  const snapshot = { name, values: { ...values }, createdAt: Date.now() };
  function commit() {
    saved = readLibrary();
    if (saved.some((entry) => entry.name.toLowerCase() === name.toLowerCase()))
      return false;
    const id = Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) =>
      part.toString(16).padStart(8, "0"),
    ).join("");
    localStorage.setItem(recordPrefix + id, JSON.stringify(snapshot));
    return true;
  }
  submit.disabled = true;
  try {
    const created = navigator.locks
      ? await navigator.locks.request("cutroom-save-relay", commit)
      : commit();
    if (!created) {
      byId("save-error").textContent =
        "That name already exists. Choose a different name.";
      byId("look-name").focus();
      return;
    }
  } catch {
    byId("save-error").textContent =
      "This browser could not save the look. Your adjustments are still open.";
    return;
  } finally {
    submit.disabled = false;
  }
  saved = readLibrary();
  updateCount();
  setLook(name, snapshot.values);
  byId("save-dialog").close();
  byId("notice").textContent = "Saved “" + name + "” on this device.";
}
function updateCount() {
  byId("saved-count").textContent = String(saved.length);
}
function openLibrary() {
  saved = readLibrary();
  updateCount();
  const list = byId("list");
  list.replaceChildren();
  for (const record of saved) {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "saved-item";
    const swatch = document.createElement("canvas");
    swatch.className = "saved-swatch";
    swatch.setAttribute("aria-hidden", "true");
    if (thumbnailPixels) paintThumb(swatch, record.values);
    const name = document.createElement("span");
    name.textContent = record.name;
    row.append(swatch, name);
    row.addEventListener("click", () => {
      setLook(record.name, record.values);
      byId("library-dialog").close();
      byId("notice").textContent = "Opened “" + record.name + "”.";
    });
    list.append(row);
  }
  byId("library-note").textContent =
    storageWarning ||
    (saved.length
      ? "Choose a look to apply its saved adjustments."
      : "Save a look to keep a version of your grade here.");
  byId("library-dialog").showModal();
}
buildControls();
buildPresets();
saved = readLibrary();
updateCount();
setLook(lookName, values);
loadPixels();
byId("wipe").addEventListener("input", updateWipe);
byId("picture").addEventListener("pointerdown", (event) => {
  if (event.target !== byId("wipe")) return;
  const slider = byId("wipe");
  const place = (e) => {
    const bounds = slider.getBoundingClientRect();
    slider.value = clamp(
      Math.round(((e.clientX - bounds.left) * 100) / bounds.width),
      4,
      96,
    );
    updateWipe();
  };
  event.preventDefault();
  slider.focus({ preventScroll: true });
  slider.setPointerCapture(event.pointerId);
  place(event);
  const move = (e) => {
    if (e.pointerId === event.pointerId) place(e);
  };
  const end = (e) => {
    if (e.pointerId !== event.pointerId) return;
    slider.removeEventListener("pointermove", move);
    slider.removeEventListener("lostpointercapture", end);
  };
  slider.addEventListener("pointermove", move);
  slider.addEventListener("lostpointercapture", end);
});
byId("compare").addEventListener("click", () => {
  split = !split;
  updateWipe();
});
byId("reset").addEventListener("click", () => {
  setLook("Source", neutral);
  byId("notice").textContent = "Restored source values.";
});
byId("save").addEventListener("click", openSave);
byId("library").addEventListener("click", openLibrary);
byId("save-form").addEventListener("submit", saveLook);
document
  .querySelectorAll("[data-close]")
  .forEach((button) =>
    button.addEventListener("click", () => button.closest("dialog").close()),
  );
window.addEventListener("storage", (event) => {
  if (
    event.key === null ||
    event.key === storeKey ||
    event.key.startsWith(recordPrefix)
  ) {
    saved = readLibrary();
    updateCount();
    if (byId("library-dialog").open) {
      byId("library-dialog").close();
      openLibrary();
    }
  }
});
updateWipe();
