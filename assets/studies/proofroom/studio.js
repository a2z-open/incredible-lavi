"use strict";

const machines = [
  {
    name: "Risograph",
    detail: "Two-drum color",
    stock: "Uncoated A3",
    description: "Layer two spot inks on uncoated paper.",
    inks: [
      ["Violet", "#4331ad"],
      ["Vermilion", "#e75338"],
    ],
  },
  {
    name: "Letterpress",
    detail: "Relief printing",
    stock: "Cotton A4",
    description: "Press a relief form into soft cotton stock.",
    inks: [
      ["Midnight", "#223e45"],
      ["Ochre", "#c49534"],
    ],
  },
  {
    name: "Etching press",
    detail: "Intaglio printing",
    stock: "Rag A3",
    description: "Lift fine lines from a plate onto damp rag paper.",
    inks: [
      ["Bottle green", "#155b4a"],
      ["Cobalt", "#3c54b5"],
    ],
  },
];
const sessions = [
  { start: "09:00", end: "10:30", machine: 0 },
  { start: "11:00", end: "12:30", machine: 0 },
  { start: "14:00", end: "15:30", machine: 1 },
  { start: "16:00", end: "17:30", machine: 2 },
];
const spaces = [
  [0, 1, 2, 1],
  [1, 0, 1, 2],
  [2, 1, 0, 1],
  [0, 0, 0, 0],
  [1, 2, 1, 0],
];
const bookingKey = "proofroom.booking.v1";
const el = (id) => document.getElementById(id);
const modal = el("dialog");
const localDay = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
const fromKey = (value) => new Date(value + "T12:00:00");
const fmt = (date, options) => date.toLocaleDateString("en-US", options);
function daysAfter(date, count) {
  const next = new Date(date);
  next.setDate(date.getDate() + count);
  return next;
}
function nextTuesday() {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const daysToTuesday = (2 - today.getDay() + 7) % 7;
  return daysAfter(today, daysToTuesday || 7);
}
function validBooking(item) {
  if (
    !item ||
    typeof item.id !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(item.week)
  )
    return false;
  const week = fromKey(item.week);
  return (
    Number.isFinite(week.getTime()) &&
    localDay(week) === item.week &&
    week.getDay() === 2 &&
    Number.isInteger(item.day) &&
    item.day >= 0 &&
    item.day < spaces.length &&
    Number.isInteger(item.slot) &&
    spaces[item.day][item.slot] > 0
  );
}
let storeAvailable = true;
let memoryBooking = null;
function readBooking() {
  if (!storeAvailable) return memoryBooking;
  let raw;
  try {
    raw = localStorage.getItem(bookingKey);
  } catch {
    storeAvailable = false;
    return memoryBooking;
  }
  if (!raw) return null;
  try {
    const record = JSON.parse(raw);
    return validBooking(record) ? record : null;
  } catch {
    return null;
  }
}
function writeBooking(record) {
  memoryBooking = record;
  if (storeAvailable) {
    try {
      if (record) localStorage.setItem(bookingKey, JSON.stringify(record));
      else localStorage.removeItem(bookingKey);
    } catch {
      storeAvailable = false;
    }
  }
}
let booking = readBooking();
let week = booking ? fromKey(booking.week) : nextTuesday();
let day = booking ? booking.day : 0;
let slot = booking ? booking.slot : 1;
let mode = "";
let expectedBooking = "";
let closingFocus = null;
let noticeTimer;
function announce(message) {
  el("notice").textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    el("notice").textContent = "";
  }, 4800);
}
function currentDate(index = day) {
  return daysAfter(week, index);
}
function bookedHere(d, s) {
  return (
    booking &&
    booking.week === localDay(week) &&
    booking.day === d &&
    booking.slot === s
  );
}
function chooseDay(index) {
  day = index;
  slot =
    booking && booking.week === localDay(week) && booking.day === day
      ? booking.slot
      : spaces[day].findIndex((count) => count > 0);
  render();
}
function inkProof(machineIndex) {
  const canvas = el("art");
  if (canvas.dataset.machine === String(machineIndex)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.dataset.machine = String(machineIndex);
  const { width, height } = canvas;
  const inks = machines[machineIndex].inks;
  const backgrounds = ["#f6dec4", "#dfe6ce", "#dbe8e2"];
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = backgrounds[machineIndex];
  ctx.fillRect(0, 0, width, height);
  // This deterministic ink grain stays registered when a different time is selected.
  let seed = 9283;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  ctx.fillStyle = "#362c4522";
  for (let i = 0; i < 11500; i++)
    ctx.fillRect(random() * width, random() * height, 1, 1);
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(0.94, 0.81);
  ctx.translate(-width / 2, -height / 2);
  ctx.globalCompositeOperation = "multiply";
  // Two separately drawn plates overprint where the line families meet.
  inks.forEach((ink, plate) => {
    ctx.strokeStyle = ink[1];
    ctx.lineWidth = machineIndex === 1 ? 4.4 : 2.5;
    for (let line = 0; line < 53; line++) {
      const v = line / 52;
      ctx.beginPath();
      for (let sample = 0; sample <= 220; sample++) {
        const t = (sample * Math.PI * 2) / 220;
        let x, y;
        if (machineIndex === 0) {
          const twist = 0.42 * Math.sin(t * 2 + v * 3.8);
          x =
            355 +
            67 * plate -
            52 * v +
            (135 + 36 * Math.sin(v * 3.4)) * Math.cos(t + twist) +
            63 * Math.sin(v * 4.1);
          y =
            190 -
            19 * plate +
            100 * (v - 0.5) +
            (94 + 28 * Math.cos(v * 4.3)) * Math.sin(t) +
            24 * Math.sin(2 * t + v * 3);
        } else if (machineIndex === 1) {
          const corner = (n) => Math.sign(n) * Math.pow(Math.abs(n), 0.43);
          const a = t + v * 0.14;
          x =
            310 +
            plate * 72 +
            v * 47 +
            (124 - 42 * v) * corner(Math.cos(a)) +
            54 * Math.sin(a);
          y =
            192 +
            plate * 11 -
            v * 17 +
            (100 - 60 * v) * corner(Math.sin(a)) -
            45 * Math.cos(a);
        } else {
          const radius =
            65 +
            105 * v +
            12 * Math.sin(5 * t + v * 3) +
            8 * Math.cos(3 * t - 6 * v);
          x = 340 + plate * 40 + radius * Math.cos(t) + 20 * Math.sin(2 * t);
          y = 195 - plate * 22 + 0.74 * radius * Math.sin(t);
        }
        if (sample === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  });
  ctx.restore();
  ctx.strokeStyle = "#544940a0";
  ctx.lineWidth = 1;
  for (const x of [24, width - 24])
    for (const y of [24, height - 24]) {
      ctx.beginPath();
      ctx.moveTo(x - 8, y);
      ctx.lineTo(x + 8, y);
      ctx.moveTo(x, y - 8);
      ctx.lineTo(x, y + 8);
      ctx.stroke();
    }
}
function render() {
  const date = currentDate();
  el("week-range").textContent =
    fmt(week, { month: "short", day: "numeric" }) +
    " – " +
    fmt(currentDate(4), { month: "short", day: "numeric", year: "numeric" });
  el("booking-count").textContent = booking ? "1" : "0";
  el("days").innerHTML = spaces
    .map((_, i) => {
      const d = currentDate(i),
        full = fmt(d, { weekday: "long", month: "long", day: "numeric" });
      return (
        '<button class="day" id="day-' +
        i +
        '" data-day="' +
        i +
        '" aria-label="' +
        full +
        '" aria-pressed="' +
        (i === day) +
        '"><span>' +
        fmt(d, { weekday: "short" }) +
        "</span><strong>" +
        d.getDate() +
        "</strong></button>"
      );
    })
    .join("");
  el("day-heading").textContent = fmt(date, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  el("slots").innerHTML = sessions
    .map((session, i) => {
      const machine = machines[session.machine],
        count = spaces[day][i],
        selected = i === slot;
      const status = bookedHere(day, i)
        ? "Yours"
        : selected
          ? "Selected"
          : count
            ? count + " open"
            : "Full";
      return (
        '<button id="slot-' +
        i +
        '" data-slot="' +
        i +
        '" class="slot" aria-pressed="' +
        selected +
        '" ' +
        (!count ? "disabled" : "") +
        '><span class="time">' +
        session.start +
        '</span><span class="machine"><strong>' +
        machine.name +
        "</strong><small>" +
        machine.detail +
        ' · 90 min</small></span><span class="state">' +
        status +
        "</span></button>"
      );
    })
    .join("");
  el("next-day").hidden = slot >= 0;
  const active = slot >= 0 ? sessions[slot] : null;
  const machine = machines[active ? active.machine : 0];
  el("proof-title").textContent = active ? machine.name : "Day fully booked";
  el("paper").textContent = active ? machine.stock : "";
  el("process").textContent = active
    ? machine.description
    : "Choose another date for an open press.";
  el("inks").innerHTML = active
    ? machine.inks
        .map(
          ([name, color]) =>
            '<span><i style="background:' + color + '"></i>' + name + "</span>",
        )
        .join("")
    : "";
  el("selection").textContent = active
    ? fmt(date, { weekday: "short", month: "short", day: "numeric" }) +
      " / " +
      active.start +
      "–" +
      active.end
    : "All four sessions are full.";
  el("review").disabled = !active;
  el("review").firstChild.textContent = bookedHere(day, slot)
    ? "View booking "
    : "Review session ";
  el("art").setAttribute(
    "aria-label",
    active
      ? machine.inks.map((ink) => ink[0]).join(" and ") +
          " ink proof for " +
          machine.name
      : "Sample ink print",
  );
  inkProof(active ? active.machine : 0);
}
function detailRows(record) {
  const session = sessions[record.slot];
  const machine = machines[session.machine];
  const date = daysAfter(fromKey(record.week), record.day);
  const data = [
    ["Press", machine.name],
    [
      "Day",
      fmt(date, {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    ],
    ["Session", session.start + "–" + session.end],
    ["Inks", machine.inks.map((ink) => ink[0]).join(" + ")],
  ];
  return (
    "<dl>" +
    data
      .map(([label, value]) => "<dt>" + label + "</dt><dd>" + value + "</dd>")
      .join("") +
    "</dl>"
  );
}
function candidate() {
  return { week: localDay(week), day, slot };
}
function showDialog(nextMode) {
  if (!modal.open)
    closingFocus = document.activeElement && document.activeElement.id;
  mode = nextMode;
  const current = readBooking();
  const saved = current || booking;
  const labels = {
    review: [
      "Review your session",
      saved
        ? "Confirming will replace your current booking."
        : "Check your press and time before reserving.",
    ],
    confirmed: [
      "Session booked",
      storeAvailable
        ? "Your session slip is saved on this device."
        : "Your session slip is available until this tab closes.",
    ],
    saved: ["Your booking", "This is your current session slip."],
    cancel: [
      "Release your session?",
      "Your place will become available again.",
    ],
    canceled: ["Booking canceled", "Your place is available again."],
    empty: [
      "No booking yet",
      "Choose an open session from the press schedule.",
    ],
  };
  if ((mode === "saved" || mode === "cancel") && !saved) mode = "empty";
  const [title, copy] = labels[mode];
  const record = mode === "review" ? candidate() : saved;
  const primary = (id, label, style = "") =>
    '<button id="' +
    id +
    '" class="primary ' +
    style +
    '">' +
    label +
    "</button>";
  const secondary = (id, label) =>
    '<button id="' + id + '" class="secondary">' + label + "</button>";
  const buttons = {
    review:
      primary("confirm", saved ? "Confirm change" : "Confirm booking") +
      secondary("edit-selection", "Change session"),
    confirmed:
      primary("done", "Back to schedule") +
      secondary("cancel-request", "Cancel booking"),
    saved:
      primary("done", "Back to schedule") +
      secondary("cancel-request", "Cancel booking"),
    cancel:
      primary("release", "Release booking", "danger") +
      secondary("keep", "Keep booking"),
    canceled: primary("done", "Back to schedule"),
    empty: primary("done", "Find a session"),
  };
  const details =
    ["review", "confirmed", "saved", "cancel"].includes(mode) && record
      ? detailRows(record)
      : "";
  el("dialog-content").innerHTML =
    '<h2 class="dialog-title" id="dialog-title" tabindex="-1">' +
    title +
    '</h2><p class="dialog-copy">' +
    copy +
    "</p>" +
    details +
    '<div class="dialog-actions">' +
    buttons[mode] +
    "</div>";
  if (!modal.open) modal.showModal();
  el("dialog-title").focus();
}
function endDialog(focusId) {
  modal.close();
  const target = el(focusId || closingFocus);
  if (target) target.focus();
}
function checkCurrent() {
  const latest = readBooking();
  if ((latest?.id || "") === expectedBooking) return true;
  booking = latest;
  render();
  showDialog(latest ? "saved" : "empty");
  announce("Your booking changed in another tab. Review the current slip.");
  return false;
}
el("days").addEventListener("click", (event) => {
  const button = event.target.closest("[data-day]");
  if (!button) return;
  chooseDay(Number(button.dataset.day));
  el(button.id).focus();
});
el("slots").addEventListener("click", (event) => {
  const button = event.target.closest("[data-slot]");
  if (!button || button.disabled) return;
  slot = Number(button.dataset.slot);
  render();
  el(button.id).focus();
});
el("next-day").addEventListener("click", () => {
  for (let offset = 1; offset < spaces.length; offset++) {
    const index = (day + offset) % spaces.length;
    if (spaces[index].some(Boolean)) {
      chooseDay(index);
      el("day-" + index).focus();
      return;
    }
  }
});
el("review").addEventListener("click", () => {
  booking = readBooking();
  expectedBooking = booking?.id || "";
  showDialog(bookedHere(day, slot) ? "saved" : "review");
});
el("my-booking").addEventListener("click", () => {
  booking = readBooking();
  showDialog(booking ? "saved" : "empty");
});
el("close-dialog").addEventListener("click", () => endDialog());
modal.addEventListener("click", (event) => {
  const id = event.target.id;
  if (id === "done") endDialog();
  if (id === "edit-selection") endDialog("slot-" + slot);
  if (id === "confirm" && checkCurrent()) {
    booking = {
      ...candidate(),
      id: crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()) + Math.random(),
    };
    writeBooking(booking);
    render();
    showDialog("confirmed");
  }
  if (id === "cancel-request") {
    expectedBooking = booking?.id || "";
    showDialog("cancel");
  }
  if (id === "keep") showDialog("saved");
  if (id === "release" && checkCurrent()) {
    writeBooking(null);
    booking = null;
    render();
    showDialog("canceled");
  }
});
window.addEventListener("storage", (event) => {
  if (event.key !== bookingKey && event.key !== null) return;
  booking = readBooking();
  render();
  if (modal.open && ["saved", "confirmed", "empty"].includes(mode))
    showDialog(booking ? "saved" : "empty");
});
render();
