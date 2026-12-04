"use strict";

(() => {
  const el = (id) => document.getElementById(id);
  const course = [-1, 1, 0, 1, -1, 0];
  const stages = [35, 33, 31, 29, 27, 25];
  const labels = ["left", "level", "right"];
  const bankName = (n) => labels[n + 1];
  const instruction = (n) => (n === 0 ? "Wings level" : "Bank " + bankName(n));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = {
    position: 0,
    remaining: 16,
    index: 0,
    course,
    stages,
    bank: -0.29,
    intro: 1,
    success: false,
    time: 0,
  };
  let mode = "ready",
    pausedMode = "running",
    selected = 0,
    practice = reduced.matches;
  let segmentStart = 0;
  let audio = null,
    sound = false,
    frame = 0,
    previous = 0,
    feedbackUntil = 0,
    blocked = false;

  function animateWorld() {
    return (
      !blocked &&
      !document.hidden &&
      ((mode === "ready" && !reduced.matches) ||
        (mode === "running" && !practice))
    );
  }
  function syncClock() {
    if (animateWorld()) {
      if (!frame) {
        previous = 0;
        frame = requestAnimationFrame(tick);
      }
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
  }
  let lastPaint = 0;
  function setMode(next) {
    mode = next;
    document.body.dataset.state = next;
    el("intro").hidden = next !== "ready";
    el("readout").hidden = next !== "running";
    el("bank-controls").hidden = next !== "running";
    el("cross").hidden = !practice;
    el("pause").hidden = next !== "running";
    el("result").hidden = !["paused", "miss", "done"].includes(next);
    if (next === "ready")
      el("start").firstChild.textContent = reduced.matches
        ? "Start guided flight "
        : "Start flight ";
    render();
    syncClock();
  }
  function render() {
    window.Airfield.draw(scene);
  }
  function say(message) {
    el("announcement").textContent = message;
  }
  function focusVisible(control) {
    control.focus({ preventScroll: true });
  }
  function updateHUD() {
    el("gate-number").textContent =
      String(scene.index + 1).padStart(2, "0") + " / 06";
    el("cue").textContent = instruction(course[scene.index]);
    el("steps").replaceChildren(
      ...course.map((_, i) => {
        const mark = document.createElement("i");
        mark.className =
          i < scene.index ? "passed" : i === scene.index ? "current" : "";
        return mark;
      }),
    );
  }
  function bank(value) {
    if (mode !== "running") return;
    selected = value;
    ["left", "level", "right"].forEach((id, i) =>
      el(id).setAttribute("aria-pressed", String(i - 1 === value)),
    );
    if (practice || reduced.matches) scene.bank = value;
    render();
  }
  function tone(freq, positive) {
    if (!sound || !audio) return;
    const t = audio.currentTime,
      oscillator = audio.createOscillator(),
      gain = audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(freq, t);
    oscillator.frequency.exponentialRampToValueAtTime(
      freq * (positive ? 1.49 : 0.66),
      t + 0.16,
    );
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.075, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(t);
    oscillator.stop(t + 0.25);
  }
  function home() {
    scene.position = 0;
    scene.remaining = 16;
    scene.index = 0;
    scene.bank = -0.27;
    scene.time = 0;
    scene.intro = 1;
    scene.success = false;
    el("feedback").textContent = "";
    setMode("ready");
    focusVisible(el(reduced.matches ? "practice" : "start"));
  }
  function begin(stepped) {
    practice = stepped || reduced.matches;
    scene.position = 0;
    scene.time = 0;
    scene.intro = 0;
    scene.index = 0;
    scene.bank = 0;
    scene.remaining = practice ? 12 : stages[0];
    scene.success = false;
    feedbackUntil = 0;
    selected = 0;
    segmentStart = 0;
    el("feedback").textContent = "";
    updateHUD();
    setMode("running");
    bank(0);
    focusVisible(el("level"));
    say(
      (practice
        ? "Step practice. Select a bank and cross the gate. "
        : "Flight started. ") +
        instruction(course[0]) +
        ".",
    );
  }
  function report(next, count, title, note, action) {
    el("result-count").textContent = count;
    el("result-title").textContent = title;
    el("result-note").textContent = note;
    el("continue").firstChild.textContent = action + " ";
    setMode(next);
    focusVisible(el("continue"));
    say(title + ". " + note);
  }
  function cross() {
    if (mode !== "running") return;
    const target = course[scene.index];
    const stillTurning =
      Math.abs(scene.bank - target) > (scene.index < 3 ? 0.48 : 0.32);
    if (selected !== target || stillTurning) {
      tone(215, false);
      scene.remaining = 2.2;
      report(
        "miss",
        "Gate " + String(scene.index + 1).padStart(2, "0") + " / 06",
        "Gate missed.",
        stillTurning && selected === target
          ? "Your wing was still turning. Begin the bank earlier."
          : (selected === 0
              ? "Your wing was level. "
              : "You banked " + bankName(selected) + ". ") +
              "Retry with " +
              (target === 0
                ? "level wings."
                : "a " + bankName(target) + " bank."),
        "Retry gate",
      );
      return;
    }
    tone(460 + scene.index * 30, true);
    scene.success = true;
    feedbackUntil = scene.time + 0.5;
    scene.index++;
    if (scene.index === course.length) {
      scene.remaining = 80;
      report(
        "done",
        "06 / 06 cleared",
        "Clean descent.",
        "All six gates cleared.",
        "Fly again",
      );
      return;
    }
    segmentStart = scene.position;
    scene.remaining = practice ? 12 : stages[scene.index];
    el("feedback").textContent = "Gate " + scene.index + " cleared";
    updateHUD();
    say("Gate cleared. " + instruction(course[scene.index]) + ".");
    if (practice) render();
  }
  function pause() {
    if (mode !== "running") return;
    pausedMode = mode;
    report(
      "paused",
      "Gate " + String(scene.index + 1).padStart(2, "0") + " / 06",
      "Flight paused.",
      "Your wing and gate are held in place.",
      "Resume",
    );
  }
  function proceed() {
    if (mode === "done") {
      begin(practice);
      return;
    }
    if (mode === "paused") {
      setMode(pausedMode);
      focusVisible(el(bankName(selected)));
      return;
    }
    if (mode === "miss") {
      scene.position = segmentStart;
      scene.remaining = practice ? 12 : stages[scene.index];
      scene.success = false;
      scene.bank = 0;
      el("feedback").textContent = "";
      setMode("running");
      bank(0);
      updateHUD();
      focusVisible(el("level"));
      say("Retry. " + instruction(course[scene.index]) + ".");
    }
  }
  function tick(timestamp) {
    frame = 0;
    if (!animateWorld()) {
      previous = 0;
      return;
    }
    const delta = previous ? Math.min(0.045, (timestamp - previous) / 1000) : 0;
    previous = timestamp;
    if (mode === "ready") {
      if (!reduced.matches) {
        scene.time += delta;
        scene.bank = -0.27 + Math.sin(scene.time * 0.43) * 0.035;
      }
    } else if (mode === "running") {
      scene.time += delta;
      if (!practice) {
        scene.bank += (selected - scene.bank) * Math.min(1, delta * 9);
        const travel = delta * (6.25 + scene.index * 0.47);
        scene.position += travel;
        scene.remaining -= travel;
        if (scene.remaining <= 0) cross();
      }
      if (scene.time >= feedbackUntil) scene.success = false;
      if (
        !practice &&
        scene.time > feedbackUntil + 0.7 &&
        el("feedback").textContent
      )
        el("feedback").textContent = "";
    }
    if (animateWorld()) {
      if (mode === "running" || timestamp - lastPaint >= 1000 / 24) {
        render();
        lastPaint = timestamp;
      }
      frame = requestAnimationFrame(tick);
    }
  }
  ["left", "level", "right"].forEach((id, i) =>
    el(id).addEventListener("click", () => bank(i - 1)),
  );
  el("start").addEventListener("click", () => begin(false));
  el("practice").addEventListener("click", () => begin(true));
  el("pause").addEventListener("click", pause);
  el("continue").addEventListener("click", proceed);
  el("cross").addEventListener("click", cross);
  el("home").addEventListener("click", home);
  el("sound").addEventListener("click", async () => {
    try {
      if (!audio) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return;
        audio = new C();
      }
      if (audio.state === "suspended") await audio.resume();
      sound = !sound;
      el("sound").setAttribute("aria-pressed", String(sound));
      el("sound").textContent = sound ? "Sound on" : "Sound off";
      if (sound) tone(480, true);
    } catch {
      say("Sound unavailable. All flight cues are visible.");
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
    const keys = {
      ArrowLeft: -1,
      KeyA: -1,
      ArrowUp: 0,
      KeyW: 0,
      ArrowRight: 1,
      KeyD: 1,
    };
    if (mode === "running" && Object.hasOwn(keys, e.code)) {
      e.preventDefault();
      bank(keys[e.code]);
      return;
    }
    if (
      (e.code === "KeyP" || e.code === "Escape") &&
      (mode === "running" || mode === "paused")
    ) {
      e.preventDefault();
      if (mode === "running") pause();
      else proceed();
    }
    if (e.code === "Space" && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      if (mode === "ready") begin(false);
      else if (mode === "running") {
        if (practice) cross();
        else pause();
      } else proceed();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && mode === "running" && !practice) pause();
    previous = 0;
    syncClock();
  });
  reduced.addEventListener?.("change", () => {
    if (reduced.matches && mode !== "ready" && mode !== "done" && !practice) {
      practice = true;
      scene.remaining = 12;
      scene.bank = selected;
    }
    setMode(mode);
  });
  addEventListener("resize", render);
  addEventListener("load", render);
  addEventListener("pagehide", () => {
    blocked = true;
    syncClock();
  });
  addEventListener("pageshow", () => {
    blocked = false;
    syncClock();
    render();
  });
  updateHUD();
  setMode("ready");
})();
