function drawProduce(canvas, id) {
  const c = canvas.getContext("2d");
  canvas.width = 480;
  canvas.height = 210;
  c.scale(2, 2);
  let seed = 16;
  const r = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const ink = "#293c2a";
  c.lineCap = "round";
  c.lineJoin = "round";
  function shape(d, color, lines = true) {
    let p = new Path2D(d);
    c.fillStyle = color;
    c.fill(p);
    if (lines) {
      c.save();
      c.clip(p);
      c.strokeStyle = "#263c2a33";
      c.lineWidth = 0.6;
      for (let i = -200; i < 250; i += 3 + r() * 2) {
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i + 74, 110);
        c.stroke();
      }
      c.restore();
    }
    c.strokeStyle = ink;
    c.lineWidth = 1.3;
    c.stroke(p);
  }
  function line(d, w = 1, col = ink) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke(new Path2D(d));
  }
  function transform(x, y, rad, s, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(rad);
    c.scale(s, s);
    fn();
    c.restore();
  }
  function pod() {
    shape(
      "M-52 7 Q-38 -25 -10 -18 Q16 -20 37 -11 Q48 -11 56 -23 Q53 -6 42 -4 Q-3 26 -52 7Z",
      "#78a350",
    );
    line("M-49 7 Q-5 13 42 -6");
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.ellipse(-32 + i * 15, -2 - Math.sin(i) * 2, 7, 6, -0.3, 3.2, 6.2);
      c.stroke();
    }
  }
  function leaf(x, y, ang, s) {
    transform(x, y, ang, s, () => {
      shape("M0 0 Q-13 -10 -5 -25 Q7 -21 0 0Z", "#708b48");
      line("M0 0L-5 -23", 0.7);
    });
  }
  function carrot() {
    shape(
      "M-38 -9 Q-32 -20 -22 -15 Q-3 -8 42 7 Q29 11 -32 1 Q-42 -1 -38 -9Z",
      "#df864e",
    );
    for (let i = 0; i < 7; i++)
      line("M" + (-28 + i * 8) + " " + (-13 + i * 2.5) + "l-2 4", 0.8);
    for (let i = 0; i < 6; i++) {
      line("M-36 -8q-12 -1 -26 -12", 1.6);
      leaf(-43 - i * 2, -9 - i, 0.4 - i * 0.28, 0.53);
    }
  }
  function bulb() {
    shape(
      "M-8 -8 Q-14 -10 -17 -1 Q-19 12 -5 17 Q5 20 8 27 Q7 17 12 13 Q27 -2 12 -11 Q4 -14 -8 -8Z",
      "#e9dfbc",
    );
    line("M-7 -6q-9 8 0 16", 0.8);
    for (let i = 0; i < 4; i++) leaf(i * 2 - 3, -9, -1 + i * 0.5, 1.05);
  }
  function berry() {
    shape(
      "M-17 -13 Q0 -25 16 -14 Q27 -6 14 11 Q4 27 -2 25 Q-23 13 -22 -4 Q-23 -11 -17 -13Z",
      "#cf5940",
    );
    for (let i = 0; i < 28; i++) {
      let y = r() * 28 - 10,
        x = (r() - 0.5) * (31 - Math.max(y, 0) * 0.9);
      line("M" + x + " " + y + "l-1 2", 1.5, "#f9d49d");
    }
    shape("M0 -13l-14 4 6 -8 -8 -1 13 -2 1 -7 4 7 12 -5 -6 8 11 3Z", "#69864a");
  }
  if (id.startsWith("peas")) {
    transform(106, 48, -0.31, 0.92, pod);
    transform(131, 59, -0.42, 0.92, pod);
    if (id.endsWith("family")) {
      for (const [x, y, angle] of [
        [84, 57, -0.8],
        [142, 52, -0.6],
        [118, 56, -0.74],
      ])
        transform(x, y, angle, 0.7, pod);
      shape("M60 58 L162 55 L155 82 L72 86 Z", "#aa744a");
      shape("M57 55 L166 51 L164 58 L61 63 Z", "#deb585");
      for (let i = 0; i < 7; i++)
        line("M" + (72 + i * 13) + " 64l2 15", 1, "#755333");
    }
  }
  if (id === "carrots") {
    transform(120, 45, -0.25, 1.07, carrot);
    transform(116, 61, -0.48, 1.16, carrot);
    transform(136, 65, -0.29, 0.88, carrot);
  }
  if (id === "turnips") {
    transform(104, 62, -0.58, 1.15, bulb);
    transform(139, 62, 0.46, 0.96, bulb);
  }
  if (id === "berries") {
    transform(99, 56, -0.37, 0.94, berry);
    transform(139, 45, 0.32, 0.82, berry);
    transform(132, 72, 0.38, 0.75, berry);
  }
  if (id === "herbs") {
    for (let j = 0; j < 5; j++) {
      transform(113, 88, -0.86 + j * 0.39, 1, () => {
        line("M0 0Q4 -30 0 -60", 1.8);
        for (let i = 0; i < 5; i++) {
          leaf(2, -8 - i * 10, -0.83, 0.64);
          leaf(2, -10 - i * 10, 0.98, 0.68);
        }
      });
    }
  }
}
