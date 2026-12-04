"use strict";

// A CPU perspective renderer keeps the course playable with hardware acceleration off.
window.Airfield = (() => {
  const canvas = document.querySelector("#world");
  const ctx = canvas.getContext("2d", { alpha: false });
  const ridge = new Image();
  ridge.src = "ridge.webp";
  const ice = new Image();
  ice.src = "ice.webp";
  let iceAtlas;
  ice.onload = () => {
    iceAtlas = document.createElement("canvas");
    iceAtlas.width = ice.width * 5;
    iceAtlas.height = ice.height * 2;
    const atlas = iceAtlas.getContext("2d");
    for (let row = 0; row < 2; row++)
      for (let col = 0; col < 5; col++)
        atlas.drawImage(ice, col * ice.width, row * ice.height);
  };
  const wrap = (v, period) => ((v % period) + period) % period;
  const TAU = Math.PI * 2;
  const clip = (n, a, b) => Math.max(a, Math.min(b, n));
  const hash = (n) => {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const mixColor = (first, last, t) =>
    "rgb(" +
    first
      .map((c, i) => Math.round(c + (last[i] - c) * clip(t, 0, 1)))
      .join(",") +
    ")";
  let w = 1,
    h = 1,
    scale = 1,
    horizon = 1,
    focus = 1,
    center = 1,
    cameraY = 1,
    pos = 0,
    shift = 0;
  const courseX = (z) =>
    0.77 * Math.sin(z * 0.035) + 1.3 * Math.sin(z * 0.015 - 1);
  function point(x, y, z) {
    const factor = focus / Math.max(0.35, z);
    return [center + (x - shift) * factor, horizon + (cameraY - y) * factor];
  }
  function poly(vertices, fill) {
    if (!vertices.length) return;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(vertices[0][0], vertices[0][1]);
    for (let i = 1; i < vertices.length; i++)
      ctx.lineTo(vertices[i][0], vertices[i][1]);
    ctx.closePath();
    ctx.fill();
  }
  function line(points, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++)
      ctx.lineTo(points[i][0], points[i][1]);
    ctx.stroke();
  }
  const groundFog = [194, 216, 218];
  function bankSection(z, side) {
    const width =
      8.5 +
      2.0 * Math.sin(z * 0.054 + side) +
      1.25 * Math.sin(z * 0.111 - side) +
      0.17 * Math.sin(z * 0.47 + side);
    const crag = Math.pow(0.5 + 0.5 * Math.sin(z * 0.046 + side * 1.9), 1.6);
    const shelf =
      0.7 +
      0.38 * Math.sin(z * 0.21 + side * 3) +
      0.17 * Math.sin(z * 0.49 - side * 0.8) +
      0.16 * Math.sin(z * 0.075 + side);
    const x = courseX(z);
    return [
      [width - 0.85, -0.02],
      [width, 0.14],
      [width + 0.4, 0.52 + shelf * 0.39],
      [width + 2.3, 0.62 + shelf * 0.32],
      [width + 4.9, 0.7 + shelf * 1.3],
      [width + 8.1, 2.9 + shelf + 3.6 * crag],
      [width + 12.2, 3.3 + shelf + 5 * crag],
      [width + 23, 5.1 + shelf + 6 * crag],
      [width + 43, 5.6 + shelf + 7 * crag],
      [width + 71, 4.2 + shelf + 13 * crag],
    ].map(([distance, y]) => [x + side * distance, y, z - pos]);
  }
  const bankMats = [
    [120, 170, 178],
    [135, 178, 185],
    [231, 234, 222],
    [198, 216, 214],
    [145, 181, 194],
    [203, 219, 218],
    [150, 177, 187],
    [181, 203, 204],
    [190, 207, 206],
  ];
  function drawBanks() {
    const step = 3.8,
      start = Math.floor(pos / step) + 1,
      end = start + 46;
    for (const side of [-1, 1]) {
      let farther = bankSection(end * step, side);
      for (let n = end - 1; n >= start; n--) {
        const nearby = bankSection(n * step, side),
          distance = nearby[0][2];
        for (let j = nearby.length - 2; j >= 0; j--) {
          const a = point(...nearby[j]),
            b = point(...farther[j]),
            c = point(...farther[j + 1]),
            d = point(...nearby[j + 1]);
          if (
            Math.min(a[0], b[0], c[0], d[0]) > w + 1 ||
            Math.max(a[0], b[0], c[0], d[0]) < 0
          )
            continue;
          const fade = clip(distance / 215, 0, 0.81);
          const tint = bankMats[j].map(
            (v, i) =>
              v +
              (side < 0 ? 2 : -4) +
              Math.sin(n * 0.63 + j * 0.81 + side) * (j < 3 ? 3 : 7) +
              (i === 2 ? 2 : 0),
          );
          poly([a, b, c, d], mixColor(tint, groundFog, fade));
          if (j === 1 && distance < 78) {
            // The raised lip exposes two blue depositional layers beneath the snow.
            for (const t of [0.22, 0.55]) {
              const lerp = (a, b, t) => [
                a[0] + (b[0] - a[0]) * t,
                a[1] + (b[1] - a[1]) * t,
              ];
              line(
                [lerp(a, d, t), lerp(b, c, t)],
                t > 0.3 ? "rgba(237,245,237,.51)" : "rgba(63,114,130,.34)",
                clip((focus / distance) * 0.018, 0.65, 2),
              );
            }
          }
          if (j >= 3 && j < 8) {
            const shadow = tint.map(
              (v) => v + (hash(n + j + 22) > 0.48 ? 5 : -8),
            );
            poly([a, c, d], mixColor(shadow, groundFog, fade));
          }
        }
        farther = nearby;
      }
    }
  }
  function paintBackdrop() {
    const sky = ctx.createLinearGradient(0, 0, 0, horizon + 2);
    sky.addColorStop(0, "#81bace");
    sky.addColorStop(1, "#dce8e3");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    if (ridge.complete && ridge.naturalWidth) {
      const ratio = Math.max(w / 2020, h / 1380);
      const destW = ridge.width * ratio,
        destH = ridge.height * ratio;
      const offset = (w - destW) / 2 + Math.sin(pos * 0.006) * w * 0.012;
      const top = horizon - 750 * ratio;
      ctx.drawImage(ridge, offset, top, destW, destH);
    }
    const water = ctx.createLinearGradient(0, horizon, 0, h);
    water.addColorStop(0, "#c5dbda");
    water.addColorStop(0.12, "#9bbfc3");
    water.addColorStop(0.48, "#b6d4d4");
    water.addColorStop(1, "#d2e1d9");
    ctx.fillStyle = water;
    ctx.fillRect(0, horizon, w, h - horizon);
    if (iceAtlas) {
      // Inverse project each strip onto the same world plane as the craft's shadow.
      const tileX = 23,
        tileZ = 36;
      for (let y = Math.ceil(horizon + 6); y < h; y += 3) {
        const near = (focus * cameraY) / (y + 3 - horizon),
          far = (focus * cameraY) / (y - horizon);
        const span = (((w * near) / focus) * ice.width) / tileX;
        if (span > ice.width * 3.95) continue;
        const u = wrap(
          ((shift - (center * near) / focus) / tileX) * ice.width,
          ice.width,
        );
        const v = wrap((-(far + pos) / tileZ) * ice.height, ice.height);
        const vh = Math.max(
          0.9,
          Math.min(ice.height * 0.98, ((far - near) * ice.height) / tileZ),
        );
        ctx.globalAlpha = clip((y - horizon) / (h * 0.18), 0, 1) * 0.72;
        ctx.drawImage(iceAtlas, u, v, span, vh, 0, y, w, 3.3);
      }
      ctx.globalAlpha = 1;
    }
    // Fine drainage lines and striations run with the ice rather than with the camera.
    const first = Math.floor(pos / 2) + 2;
    for (let i = first + 66; i >= first; i--) {
      const dz = i * 2 - pos,
        seed = i * 3;
      for (let j = 0; j < 3; j++) {
        const sx = (hash(seed + j * 51) - 0.5) * 18 + courseX(i * 2);
        const nudge = (hash(seed + j * 19 + 9) - 0.5) * 0.38,
          len = 1 + hash(seed + j * 5 + 3) * 7;
        const a = point(sx, 0.01, dz),
          b = point(sx + nudge, 0.01, dz + len);
        line(
          [a, b],
          j === 0 ? "rgba(228,242,234,.48)" : "rgba(111,161,168,.23)",
          clip((focus / dz) * 0.025, 0.4, 2.2),
        );
      }
    }
    drawBanks();
  }

  function ringPoint(t, outer, tilt, depth, gateX, zFar) {
    const a = 5.2 * (outer ? 1 : 0.944),
      b = 1.72 * (outer ? 1 : 0.78);
    const x = Math.cos(t) * a,
      y = Math.sin(t) * b;
    const c = Math.cos(tilt),
      s = Math.sin(tilt);
    return point(gateX + x * c - y * s, 2.75 + x * s + y * c, zFar + depth);
  }
  function paintGate(z, bank, near) {
    if (z < 3.3 || z > 160) return;
    const x = courseX(z + pos),
      angle = -bank * 0.43;
    const strips = 52,
      front = -0.12,
      back = 0.24;
    const outer = [],
      inner = [],
      outerBack = [];
    for (let i = 0; i <= strips; i++) {
      const t = (TAU * i) / strips;
      outer.push(ringPoint(t, true, angle, front, x, z));
      inner.push(ringPoint(t, false, angle, front, x, z));
      outerBack.push(ringPoint(t, true, angle, back, x, z));
    }
    const haze = near
      ? clip((z - 9) / 140, 0, 0.58)
      : clip(0.49 + z / 255, 0.68, 0.9);
    const dark = mixColor([137, 51, 33], groundFog, haze);
    for (let i = 0; i < strips; i++)
      poly([outer[i], outer[i + 1], outerBack[i + 1], outerBack[i]], dark);
    for (let i = 0; i < strips; i++) {
      const t = (TAU * (i + 0.5)) / strips;
      const trim = i % 26 === 12 || i % 26 === 13;
      const shade = 0.5 + 0.5 * Math.cos(t - 1.9);
      const color = trim
        ? [253, 244, 224]
        : [210 + 41 * shade, 60 + 36 * shade, 35 + 15 * shade];
      poly(
        [outer[i], outer[i + 1], inner[i + 1], inner[i]],
        mixColor(color, groundFog, haze),
      );
    }
    if (near) {
      line(inner, "rgba(255,226,185,.65)", Math.max(0.7, (focus / z) * 0.025));
      // Sight marks show the required bank even when the gate is almost edge-on.
      for (const side of [-1, 1]) {
        const p1 = ringPoint(side === 1 ? 0 : Math.PI, false, angle, 0, x, z);
        const p2 = point(
          x + side * 4.32 * Math.cos(angle),
          2.75 + side * 4.32 * Math.sin(angle),
          z,
        );
        line([p1, p2], dark, Math.max(1, (focus / z) * 0.075));
      }
    }
    const ground = point(x, 0.01, z);
    if (z > 10) {
      ctx.save();
      ctx.globalAlpha = 0.095 * (1 - haze);
      ctx.strokeStyle = "#4f706b";
      ctx.lineWidth = Math.max(0.8, (focus / z) * 0.09);
      ctx.beginPath();
      ctx.ellipse(
        ground[0] + (focus / z) * 0.65,
        ground[1],
        (focus / z) * 5.0,
        (focus / z) * 0.21,
        -0.015,
        0,
        TAU,
      );
      ctx.stroke();
      ctx.restore();
    }
  }
  function craft(bank, time, success) {
    const zCenter = 9.5,
      baseX = courseX(pos + zCenter) + bank * 0.16;
    const yCenter = 1.82 + Math.sin(time * 1.9) * 0.022;
    const angle = -bank * 0.43,
      c = Math.cos(angle),
      s = Math.sin(angle);
    function p(x, y, z) {
      return point(baseX + x * c - y * s, yCenter + y * c + x * s, zCenter + z);
    }
    const sh = point(baseX + 0.36, 0, zCenter);
    // Two soft contact-shadow components keep the craft visibly above the ice.
    ctx.save();
    ctx.translate(sh[0], sh[1]);
    ctx.scale((focus / zCenter) * 3.15, (focus / zCenter) * 0.47);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, "rgba(42,74,75,.27)");
    shadow.addColorStop(0.6, "rgba(64,99,95,.13)");
    shadow.addColorStop(1, "rgba(72,105,107,0)");
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.fill();
    ctx.restore();
    for (const side of [-1, 1]) {
      const trace = [];
      for (let j = 0; j < 9; j++)
        trace.push(
          p(side * (2.84 + j * 0.035), -0.02 - j * 0.026, -1.05 - j * 0.66),
        );
      for (let j = 0; j < 8; j++)
        line(
          trace.slice(j, j + 2),
          "rgba(248,255,246," + (1 - j / 8) * 0.64 + ")",
          Math.max(0.9, (focus / 600) * (1 + j * 0.25)),
        );
    }
    const faces = [];
    function mesh(vertices, color) {
      faces.push({
        depth: vertices.reduce((a, v) => a + v[2], 0) / vertices.length,
        vertices,
        color,
      });
    }
    const sections = [
      [0.18, 1.36, -1.19, 0.22],
      [0.48, 1.1, -1.44, 0.29],
      [0.97, 0.76, -1.37, 0.26],
      [1.55, 0.26, -1.29, 0.17],
      [2.13, -0.24, -1.27, 0.075],
      [2.6, -0.71, -1.33, 0.025],
      [2.92, -1.01, -1.2, 0.07],
    ];
    for (const side of [-1, 1]) {
      function wing(i, v) {
        const [span, lead, tail, camber] = sections[i];
        const u = i / (sections.length - 1);
        return [
          span * side,
          0.14 +
            camber * Math.sin(v * Math.PI) -
            u * 0.085 +
            (i === 6 ? 0.08 : 0),
          lead + (tail - lead) * v,
        ];
      }
      const chords = [0, 0.11, 0.26, 0.52, 0.72, 0.86, 1];
      for (let i = 0; i < sections.length - 1; i++) {
        for (let j = 0; j < chords.length - 1; j++) {
          const v = chords[j],
            next = chords[j + 1];
          const curve = [
            wing(i, v),
            wing(i + 1, v),
            wing(i + 1, next),
            wing(i, next),
          ];
          const base = [
            [220, 230, 223],
            [243, 244, 229],
            [201, 215, 211],
            [156, 184, 187],
            [86, 121, 132],
            [55, 86, 100],
          ][j].map((d, k) => d + side * 4 + (i - 2) * (k === 0 ? -1 : 1));
          let material = "rgb(" + base.join(",") + ")";
          if (i === 4 && j >= 1 && j <= 3)
            material = ["#fb754d", "#ee613c", "#d54d30"][j - 1];
          if (i === 5 && j === 5) material = "#ef7248";
          mesh(curve, material);
          if (j === 5)
            mesh(
              [
                wing(i, 1),
                wing(i + 1, 1),
                [
                  wing(i + 1, 1)[0],
                  wing(i + 1, 1)[1] - 0.055,
                  wing(i + 1, 1)[2],
                ],
                [wing(i, 1)[0], wing(i, 1)[1] - 0.065, wing(i, 1)[2]],
              ],
              "#355a65",
            );
        }
      }
      // Swept stabilizers rise from the graphite rear fuselage.
      mesh(
        [
          [0.28 * side, 0.17, -0.49],
          [0.34 * side, 0.19, -1.46],
          [0.69 * side, 0.84, -1.47],
          [0.62 * side, 0.74, -1.07],
        ],
        side > 0 ? "#789397" : "#e4e8dd",
      );
      mesh(
        [
          [0.34 * side, 0.19, -1.46],
          [0.69 * side, 0.84, -1.47],
          [0.72 * side, 0.81, -1.53],
          [0.37 * side, 0.15, -1.52],
        ],
        "#284854",
      );
    }
    const rings = [
      [-1.63, 0.25, 0.12],
      [-1.35, 0.34, 0.27],
      [-0.75, 0.45, 0.39],
      [0.1, 0.47, 0.48],
      [0.76, 0.35, 0.4],
      [1.44, 0.21, 0.25],
      [2.12, 0.04, 0.055],
    ];
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < 18; j++) {
        const get = (k, n) => {
          const [z, rx, ry] = rings[k];
          const a = (TAU * n) / 18;
          return [rx * Math.cos(a), 0.16 + ry * Math.sin(a), z];
        };
        const a = (TAU * (j + 0.5)) / 18,
          illum = 0.5 + 0.48 * Math.sin(a - 0.25);
        let col = mixColor([35, 64, 77], [232, 236, 222], illum);
        if (i > 1 && i < 5 && Math.sin(a) > 0.49)
          col = mixColor(
            [22, 51, 65],
            [96, 139, 151],
            (0.5 + 0.5 * Math.cos(a + 0.56)) * 0.7,
          );
        mesh([get(i, j), get(i + 1, j), get(i + 1, j + 1), get(i, j + 1)], col);
      }
    }
    faces.sort((a, b) => b.depth - a.depth);
    for (const f of faces)
      poly(
        f.vertices.map((v) => p(...v)),
        f.color,
      );
    for (const side of [-1, 1]) {
      const seam = [
        [0.91 * side, 0.32, -0.25],
        [1.68 * side, 0.24, -0.68],
        [2.27 * side, 0.17, -0.97],
      ];
      line(
        seam.map((v) => p(...v)),
        "#90a6a8",
        Math.max(0.5, focus / 1050),
      );
    }
    // Cockpit highlight, maintenance seams and rear cooling louvres stay on the airframe.
    line(
      [
        p(-0.13, 0.58, -0.49),
        p(-0.14, 0.61, 0.12),
        p(-0.09, 0.53, 0.72),
        p(-0.04, 0.4, 1.24),
      ],
      "rgba(210,234,230,.86)",
      Math.max(1, focus * 0.0015),
    );
    for (const side of [-1, 1]) {
      line(
        [
          p(0.48 * side, 0.41, 0.15),
          p(0.82 * side, 0.46, -0.26),
          p(1.54 * side, 0.31, -0.78),
        ],
        "#849fa4",
        Math.max(0.75, focus / 1100),
      );
      for (let i = 0; i < 3; i++) {
        const a = 0.67 + i * 0.1;
        line(
          [p(a * side, 0.34, -0.82), p((a + 0.08) * side, 0.32, -0.91)],
          "#435f68",
          Math.max(0.85, focus / 730),
        );
      }
    }
    const tail = p(0, 0.19, -1.63),
      rx = (focus / 8) * 0.19,
      ry = (focus / 8) * 0.065;
    ctx.save();
    ctx.translate(tail[0], tail[1]);
    ctx.rotate(-angle);
    ctx.fillStyle = "#1c3740";
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = success ? "#faf5cb" : "#e67c46";
    ctx.fillRect(-rx * 0.55, -ry * 0.17, rx * 1.1, Math.max(1, ry * 0.3));
    ctx.restore();
  }
  function draw(state) {
    const rect = canvas.getBoundingClientRect();
    w = Math.round(rect.width);
    h = Math.round(rect.height);
    scale = Math.min(window.devicePixelRatio || 1, 1.7);
    if (
      canvas.width !== Math.round(w * scale) ||
      canvas.height !== Math.round(h * scale)
    ) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    focus = Math.min(w * 1.2, h * 1.03);
    horizon = h * (w / h < 0.9 ? 0.508 : 0.462);
    pos = state.position;
    shift = courseX(pos + 8) + state.bank * 0.06;
    center = w * (0.5 + (w / h > 1.15 ? 0.086 : 0.015) * state.intro);
    cameraY = 1.82 + (h * (w / h < 0.9 ? 0.245 : 0.272) * 9.5) / focus;
    if (!w || !h) return;
    paintBackdrop();
    const nearest = state.remaining + 9.5;
    const depths = [
      nearest,
      nearest + (state.stages[state.index + 1] || 32),
      nearest +
        (state.stages[state.index + 1] || 32) +
        (state.stages[state.index + 2] || 32),
    ];
    for (let i = 2; i >= 0; i--) {
      if (state.index + i >= state.course.length) continue;
      paintGate(depths[i], state.course[state.index + i], i === 0);
    }
    craft(state.bank, state.time, state.success);
  }
  return { draw };
})();
