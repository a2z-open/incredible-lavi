"use strict";

// Every map stroke, hit target and train pose uses the same 800 × 480 world.
const WORLD = { width: 800, height: 480 };
const stations = {
  depot: [64, 260],
  a: [243, 260],
  b: [526, 240],
  mill: [378, 158],
  quarry: [706, 128],
  harbor: [706, 347],
};
const shifts = [
  { title: "Harbor local", objective: "Deliver the engine to Harbor.", time: "Day shift" },
  {
    title: "Evening mail",
    objective: "Collect the mail at Mill, then deliver it to Harbor.",
    time: "Evening shift",
  },
];
const canvas = document.querySelector("#map");
const ctx = canvas.getContext("2d");
const controls = {
  switches: [...document.querySelectorAll(".switch")],
  aRoute: document.querySelector("#a-route"),
  bRoute: document.querySelector("#b-route"),
  action: document.querySelector("#dispatch"),
  actionLabel: document.querySelector("#action-label"),
  message: document.querySelector("#message"),
  signal: document.querySelector("#signal"),
};
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const ink = "#293e3b";

// Sample the cubic curves once. Railroad ties, route preview and train motion
// read these same distances, so carriages follow the corners at a steady speed.
function curve(start, segments) {
  const points = [start];
  let previous = start;
  for (const [one, two, end] of segments) {
    for (let index = 1; index <= 36; index++) {
      const t = index / 36;
      const s = 1 - t;
      points.push(
        [0, 1].map(
          (axis) =>
            s ** 3 * previous[axis] +
            3 * s ** 2 * t * one[axis] +
            3 * s * t ** 2 * two[axis] +
            t ** 3 * end[axis],
        ),
      );
    }
    previous = end;
  }
  return points;
}
const { depot, a, b, mill, quarry, harbor } = stations;
const edges = {
  approach: curve(depot, [[[136, 260], [179, 260], a]]),
  localQuarry: curve(a, [
    [
      [332, 260],
      [315, 164],
      [427, 156],
    ],
    [[540, 150], [604, 128], quarry],
  ]),
  localHarbor: curve(a, [
    [
      [339, 260],
      [333, 337],
      [463, 341],
    ],
    [[548, 347], [611, 347], harbor],
  ]),
  pickup: curve(a, [[[304, 259], [307, 163], mill]]),
  rejoin: curve(mill, [[[455, 152], [450, 240], b]]),
  bypass: curve(a, [
    [
      [329, 260],
      [331, 297],
      [397, 291],
    ],
    [[463, 286], [456, 240], b],
  ]),
  quarry: curve(b, [[[590, 239], [583, 128], quarry]]),
  harbor: curve(b, [[[607, 240], [592, 349], harbor]]),
};
function measure(points) {
  const distance = [0];
  for (let i = 1; i < points.length; i++) {
    distance.push(
      distance[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
    );
  }
  return { points, distance, length: distance.at(-1) };
}
const tracks = Object.fromEntries(Object.entries(edges).map(([name, points]) => [name, measure(points)]));
function pose(track, position) {
  const target = Math.max(0, Math.min(position, track.length));
  let right = track.distance.findIndex((mark) => mark >= target);
  right = Math.max(1, right);
  const left = right - 1;
  const [x, y] = track.points[left];
  const [nextX, nextY] = track.points[right];
  const span = track.distance[right] - track.distance[left];
  const fraction = span ? (target - track.distance[left]) / span : 0;
  return {
    x: x + (nextX - x) * fraction,
    y: y + (nextY - y) * fraction,
    angle: Math.atan2(nextY - y, nextX - x),
  };
}
const state = { level: 0, thrown: [false, false], mode: "ready", distance: 45, pickedUp: false, route: null };
function chooseRoute() {
  const [first, second] = state.thrown;
  const selected =
    state.level === 0
      ? ["approach", first ? "localHarbor" : "localQuarry"]
      : ["approach", ...(first ? ["pickup", "rejoin"] : ["bypass"]), second ? "harbor" : "quarry"];
  const all =
    state.level === 0
      ? ["approach", "localQuarry", "localHarbor"]
      : ["approach", "pickup", "rejoin", "bypass", "quarry", "harbor"];
  const points = selected.flatMap((name, index) => (index ? edges[name].slice(1) : edges[name]));
  return {
    ...measure(points),
    selected,
    all,
    terminal: (state.level === 0 ? first : second) ? "Harbor" : "Quarry",
    pickupDistance: state.level === 1 && first ? tracks.approach.length + tracks.pickup.length : Infinity,
  };
}
function line(g, points, color, width = 1, close = false) {
  g.beginPath();
  g.moveTo(...points[0]);
  for (const p of points.slice(1)) g.lineTo(...p);
  if (close) g.closePath();
  g.lineWidth = width;
  g.strokeStyle = color;
  g.stroke();
}
function shape(g, points, fill, stroke) {
  g.beginPath();
  g.moveTo(...points[0]);
  for (const p of points.slice(1)) g.lineTo(...p);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.3;
    g.stroke();
  }
}
function ellipse(g, x, y, rx, ry, fill) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
}
function randomSeries(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function pine(g, x, y, s, palette) {
  g.fillStyle = palette.bark;
  g.fillRect(x - s * 0.07, y - s * 0.41, s * 0.14, s * 0.43);
  shape(
    g,
    [
      [x, y - s],
      [x - s * 0.26, y - s * 0.53],
      [x - s * 0.13, y - s * 0.55],
      [x - s * 0.37, y - s * 0.18],
      [x + s * 0.32, y - s * 0.18],
      [x + s * 0.14, y - s * 0.54],
      [x + s * 0.25, y - s * 0.51],
    ],
    palette.forest,
  );
  shape(
    g,
    [
      [x, y - s * 0.85],
      [x, y - s * 0.2],
      [x + s * 0.24, y - s * 0.21],
      [x + s * 0.1, y - s * 0.52],
      [x + s * 0.18, y - s * 0.51],
    ],
    palette.treeLight,
  );
}
function mountain(g, x, y, w, h, palette) {
  shape(
    g,
    [
      [x - w * 0.63, y],
      [x - w * 0.32, y - h * 0.46],
      [x - w * 0.21, y - h * 0.48],
      [x, y - h],
      [x + w * 0.16, y - h * 0.65],
      [x + w * 0.26, y - h * 0.61],
      [x + w * 0.6, y],
    ],
    palette.mountain,
  );
  shape(
    g,
    [
      [x, y - h],
      [x + w * 0.16, y - h * 0.65],
      [x + w * 0.26, y - h * 0.61],
      [x + w * 0.6, y],
      [x + w * 0.12, y - h * 0.12],
      [x + w * 0.03, y - h * 0.45],
      [x - w * 0.06, y - h * 0.42],
      [x + w * 0.02, y - h * 0.74],
    ],
    palette.shade,
  );
  shape(
    g,
    [
      [x - w * 0.17, y - h * 0.57],
      [x, y - h],
      [x + w * 0.135, y - h * 0.7],
      [x + w * 0.025, y - h * 0.76],
      [x - w * 0.025, y - h * 0.68],
      [x - w * 0.043, y - h * 0.75],
    ],
    palette.snow,
  );
  line(
    g,
    [
      [x - w * 0.34, y - h * 0.17],
      [x - w * 0.21, y - h * 0.318],
      [x - w * 0.17, y - h * 0.32],
      [x - w * 0.09, y - h * 0.48],
    ],
    palette.shadowLine,
    1,
  );
}
function warehouse(g, x, y, size, roof) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  shape(
    g,
    [
      [0, 0],
      [29, 0],
      [29, 16],
      [0, 16],
    ],
    "#e5c491",
    ink,
  );
  shape(
    g,
    [
      [-3, 1],
      [5, -9],
      [23, -9],
      [32, 1],
    ],
    roof,
    ink,
  );
  g.fillStyle = ink;
  g.fillRect(5, 6, 4, 4);
  g.fillRect(19, 5, 5, 11);
  g.restore();
}
function drawTerrain(level) {
  const evening = level === 1;
  const p = evening
    ? {
        paper: "#a4a8a1",
        meadow: "#8f9c90",
        mountain: "#9a8b8c",
        shade: "#647782",
        snow: "#f2cdb1",
        water: "#729197",
        ripple: "#afc5bd",
        forest: "#345958",
        treeLight: "#617b70",
        bark: "#405951",
        shadowLine: "#677d79",
      }
    : {
        paper: "#ead094",
        meadow: "#c5c58b",
        mountain: "#b9ae83",
        shade: "#81967d",
        snow: "#fae2aa",
        water: "#79b7ad",
        ripple: "#c1d6ad",
        forest: "#486b52",
        treeLight: "#688561",
        bark: "#4b5d40",
        shadowLine: "#839076",
      };
  const board = document.createElement("canvas");
  board.width = WORLD.width * 2;
  board.height = WORLD.height * 2;
  const g = board.getContext("2d");
  g.scale(2, 2);
  g.fillStyle = p.paper;
  g.fillRect(0, 0, 800, 480);
  const rand = randomSeries(42273);
  // Screen-printed meadow washes and contour loops form an original map background.
  for (const [cx, cy, rx, ry] of [
    [-15, 113, 146, 128],
    [205, 70, 152, 83],
    [415, 398, 213, 69],
    [788, 173, 83, 125],
    [26, 485, 104, 86],
  ]) {
    for (let ring = 0; ring < 5; ring++) {
      const pts = [];
      for (let i = 0; i <= 72; i++) {
        const angle = (i * Math.PI) / 36;
        const wiggle = 1 + 0.085 * Math.sin(angle * 3 + 0.4) + 0.045 * Math.cos(angle * 6);
        pts.push([
          cx + Math.cos(angle) * (rx + ring * 9) * wiggle,
          cy + Math.sin(angle) * (ry + ring * 6) * wiggle,
        ]);
      }
      if (!ring) {
        shape(g, pts, p.meadow);
      } else {
        g.globalAlpha = 0.32;
        line(g, pts, p.shadowLine, 0.9, true);
        g.globalAlpha = 1;
      }
    }
  }
  const river = new Path2D(
    "M 522 -22 C 440 46 590 70 555 119 C 523 166 566 185 597 195 C 654 219 572 270 600 315 C 622 347 696 350 668 402 C 645 443 685 454 711 500 L 827 505 L 827 401 C 772 421 723 408 711 388 C 686 350 655 320 634 303 C 600 273 684 221 622 181 C 574 153 565 147 586 116 C 620 56 493 36 560 -22 Z",
  );
  g.fillStyle = p.water;
  g.fill(river);
  g.strokeStyle = p.shadowLine;
  g.lineWidth = 1.6;
  g.stroke(river);
  g.save();
  g.clip(river);
  for (let i = 0; i < 440; i++) {
    const x = 480 + rand() * 350,
      y = rand() * 500;
    const length = 3 + rand() * 11;
    g.globalAlpha = 0.35 + rand() * 0.4;
    line(
      g,
      [
        [x, y],
        [x + length * 0.55, y - 0.75],
        [x + length, y],
      ],
      p.ripple,
      0.75,
    );
  }
  g.restore();
  // Timber contours, farm markings, and rock faces refer to distinct parts of the yard.
  mountain(g, 38, 133, 187, 78, p);
  mountain(g, 126, 134, 196, 116, p);
  mountain(g, 197, 137, 133, 75, p);
  mountain(g, 73, 147, 106, 59, p);
  for (const [cx, cy, count, spread] of [
    [48, 175, 33, 71],
    [242, 126, 17, 45],
    [447, 80, 19, 46],
    [190, 391, 43, 90],
    [474, 396, 30, 69],
    [744, 209, 29, 48],
  ]) {
    const trees = [];
    for (let i = 0; i < count; i++)
      trees.push([cx + (rand() - 0.5) * spread * 2, cy + (rand() - 0.5) * spread * 0.54, 11 + rand() * 17]);
    trees.sort((l, r) => l[1] - r[1]);
    for (const [x, y, s] of trees) pine(g, x, y, s, p);
  }
  for (let i = 0; i < 110; i++) {
    const x = rand() * 800,
      y = rand() * 480;
    if (x > 520 && x < 690) continue;
    g.globalAlpha = 0.35;
    line(
      g,
      [
        [x - 3, y + 1],
        [x - 5, y - 2],
        [x - 3, y + 1],
        [x, y - 2],
        [x, y + 1],
        [x + 2, y - 1],
      ],
      p.bark,
      0.8,
    );
  }
  g.globalAlpha = 1;
  // Timber depot, quarry sawtooth roof, harbor pilings and mill waterwheel.
  warehouse(g, 57, 217, 1.27, "#a65c42");
  warehouse(g, 31, 232, 0.63, "#b7774a");
  shape(
    g,
    [
      [678, 102],
      [678, 78],
      [690, 79],
      [694, 89],
      [706, 72],
      [713, 85],
      [726, 76],
      [732, 88],
      [744, 86],
      [744, 106],
    ],
    "#779083",
    ink,
  );
  g.fillStyle = ink;
  for (let x = 683; x < 738; x += 11) g.fillRect(x, 93, 4, 6);
  for (let j = 0; j < 3; j++) {
    const x = 723 + j * 11;
    line(
      g,
      [
        [x, 110],
        [x + 3, 97],
        [x + 8, 110],
      ],
      p.shade,
      2,
    );
  }
  shape(
    g,
    [
      [671, 360],
      [725, 360],
      [729, 371],
      [674, 371],
    ],
    "#a1845c",
    ink,
  );
  for (let i = 0; i < 7; i++)
    line(
      g,
      [
        [678 + i * 7, 360],
        [681 + i * 7, 371],
      ],
      "#6d674c",
      1,
    );
  line(
    g,
    [
      [705, 361],
      [705, 325],
      [684, 339],
    ],
    ink,
    3,
  );
  line(
    g,
    [
      [684, 339],
      [684, 347],
    ],
    ink,
    1,
  );
  warehouse(g, 730, 334, 0.72, "#a65c42");
  if (evening) {
    warehouse(g, 351, 130, 1.1, "#9a5542");
    warehouse(g, 382, 137, 0.58, "#bc8055");
    ellipse(g, 369, 145, 8, 8, ink);
    ellipse(g, 369, 145, 5, 5, p.paper);
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 4;
      line(
        g,
        [
          [369 - Math.cos(angle) * 6, 145 - Math.sin(angle) * 6],
          [369 + Math.cos(angle) * 6, 145 + Math.sin(angle) * 6],
        ],
        ink,
        1,
      );
    }
  }
  // Deterministic paper flecks stay stationary while the train moves.
  for (let i = 0; i < 11500; i++) {
    g.globalAlpha = 0.035 + rand() * 0.055;
    g.fillStyle = i % 3 ? p.bark : "#fff6d0";
    g.fillRect(rand() * 800, rand() * 480, rand() * 1.5 + 0.35, 0.5 + rand());
  }
  g.globalAlpha = 1;
  return board;
}
const backgrounds = shifts.map((_, i) => drawTerrain(i));
function rail(g, track, selected) {
  g.lineCap = "round";
  g.lineJoin = "round";
  line(g, track.points, selected ? "#52604b" : "#8c8b6e", selected ? 10 : 8);
  for (let d = 0; d < track.length; d += 10) {
    const at = pose(track, d);
    const dx = -Math.sin(at.angle),
      dy = Math.cos(at.angle);
    line(
      g,
      [
        [at.x - dx * 6, at.y - dy * 6],
        [at.x + dx * 6, at.y + dy * 6],
      ],
      selected ? "#435345" : "#777e68",
      2.4,
    );
  }
  for (const side of [-1, 1]) {
    const edge = track.points.map(([x, y], i) => {
      const before = track.points[Math.max(0, i - 1)],
        after = track.points[Math.min(track.points.length - 1, i + 1)];
      const angle = Math.atan2(after[1] - before[1], after[0] - before[0]);
      const offset = side * 3;
      return [x - Math.sin(angle) * offset, y + Math.cos(angle) * offset];
    });
    line(g, edge, selected ? "#ffeba6" : "#c2c2a0", selected ? 2.1 : 1.5);
  }
}
function plaque(g, text, x, y, evening) {
  g.save();
  // Place names hold their physical reading size when the phone map grows taller.
  const scaleX = canvas.clientWidth / WORLD.width,
    scaleY = canvas.clientHeight / WORLD.height;
  const fontSize = Math.max(18, 13.3 / scaleX);
  g.translate(x, y);
  g.scale(1, scaleX / scaleY);
  x = 0;
  y = 0;
  g.font = `bold ${fontSize}px "Avenir Next Condensed", "Arial Narrow", sans-serif`;
  const width = g.measureText(text).width + 14,
    height = fontSize * 1.2;
  g.fillStyle = evening ? "#edd3ac" : "#f7e0aa";
  g.fillRect(x - width / 2, y - height / 2, width, height);
  g.strokeStyle = ink;
  g.lineWidth = 1;
  g.strokeRect(x - width / 2, y - height / 2, width, height);
  g.fillStyle = ink;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, x, y + 0.5);
  g.restore();
}
function trainCar(g, position, engine, loaded) {
  g.save();
  g.translate(position.x, position.y);
  const ratio = canvas.clientHeight / WORLD.height / (canvas.clientWidth / WORLD.width);
  g.scale(1, 1 / ratio);
  g.rotate(Math.atan2(Math.sin(position.angle) * ratio, Math.cos(position.angle)));
  const carScale = Math.max(1, Math.min(1.33, 516 / canvas.clientWidth));
  g.scale(carScale, carScale);
  g.fillStyle = "rgba(49,54,42,.25)";
  g.fillRect(-15, -5, 32, 16);
  g.fillStyle = "#293a36";
  g.fillRect(-15, -10, 30, 20);
  if (engine) {
    shape(
      g,
      [
        [-17, -8],
        [9, -8],
        [17, -5],
        [17, 5],
        [9, 8],
        [-17, 8],
      ],
      "#b95236",
      ink,
    );
    g.fillStyle = "#e6ad72";
    g.fillRect(-10, -6, 7, 12);
    g.fillStyle = "#46675f";
    g.fillRect(-8, -5, 3, 10);
    for (let x = 2; x <= 10; x += 4)
      line(
        g,
        [
          [x, -4],
          [x, 4],
        ],
        "#793c2f",
        1,
      );
    g.fillStyle = "#ffe7a2";
    g.fillRect(13, -3, 4, 6);
  } else {
    g.fillStyle = loaded ? "#d49954" : "#6b8270";
    g.fillRect(-12, -7, 24, 14);
    g.strokeStyle = "#e7cea0";
    g.lineWidth = 1;
    g.strokeRect(-10, -5, 20, 10);
    for (let x = -6; x < 10; x += 5)
      line(
        g,
        [
          [x, -5],
          [x, 5],
        ],
        "#485e50",
        0.9,
      );
  }
  g.restore();
}
function drawMap() {
  const width = Math.max(1, Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2)));
  const height = Math.max(1, Math.round(canvas.clientHeight * Math.min(devicePixelRatio || 1, 2)));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  ctx.setTransform(width / WORLD.width, 0, 0, height / WORLD.height, 0, 0);
  ctx.drawImage(backgrounds[state.level], 0, 0, WORLD.width, WORLD.height);
  const route = state.route;
  for (const key of route.all.filter((key) => !route.selected.includes(key))) rail(ctx, tracks[key], false);
  for (const key of route.selected) rail(ctx, tracks[key], true);
  const junctions = state.level === 1 ? [a, b] : [a];
  for (const [index, [x, y]] of junctions.entries()) {
    line(
      ctx,
      [
        [x, y + 5],
        [x, y + 29],
      ],
      ink,
      3,
    );
    ellipse(ctx, x, y, 5, 5, ink);
    ellipse(ctx, x, y, 2.4, 2.4, "#ffe4a2");
    const next =
      state.level === 0
        ? state.thrown[0]
          ? "localHarbor"
          : "localQuarry"
        : index === 0
          ? state.thrown[0]
            ? "pickup"
            : "bypass"
          : state.thrown[1]
            ? "harbor"
            : "quarry";
    const point = pose(tracks[next], 31);
    line(
      ctx,
      [
        [x + 3, y],
        [point.x, point.y],
      ],
      "#b74d30",
      3,
    );
  }
  for (const [label, x, y] of [
    ["Depot", 82, 294],
    ["Quarry", 696, 76],
    ["Harbor", 704, 395],
  ]) {
    plaque(ctx, label, x, y, state.level === 1);
  }
  if (state.level === 1) plaque(ctx, "Mill", 372, 105, true);
  trainCar(ctx, pose(route, Math.max(0, state.distance - 32)), false, state.pickedUp);
  trainCar(ctx, pose(route, state.distance), true, false);
}
// A dispatch ticket carries an illustration of its consist. The mail order
// adds a postal car; the dispatch results still read completely without it.
function drawConsist() {
  const surface = document.querySelector("#consist"),
    g = surface.getContext("2d");
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, 260, 105);
  const print = "#45685d",
    wash = "#c9c9aa",
    accent = "#ba6745";
  g.save();
  g.translate(7, 9);
  g.lineJoin = "round";
  function wheel(x, y, r) {
    ellipse(g, x, y, r, r, print);
    ellipse(g, x, y, r - 1.8, r - 1.8, "#e5dfbd");
    for (let k = 0; k < 4; k++) {
      const angle = (k * Math.PI) / 4;
      line(
        g,
        [
          [x - r * Math.cos(angle), y - r * Math.sin(angle)],
          [x + r * Math.cos(angle), y + r * Math.sin(angle)],
        ],
        print,
        1,
      );
    }
    ellipse(g, x, y, 1.7, 1.7, print);
  }
  // Side elevation of the little diesel, with printing marks on its running board.
  const x = state.level === 0 ? 44 : 6;
  g.save();
  g.translate(x, 0);
  shape(
    g,
    [
      [0, 52],
      [9, 51],
      [9, 33],
      [15, 33],
      [15, 23],
      [41, 23],
      [45, 40],
      [88, 40],
      [100, 43],
      [100, 51],
      [107, 52],
      [105, 58],
      [3, 58],
    ],
    wash,
    print,
  );
  shape(
    g,
    [
      [13, 22],
      [42, 22],
      [45, 25],
      [12, 25],
    ],
    print,
  );
  shape(
    g,
    [
      [17, 28],
      [27, 28],
      [27, 39],
      [17, 39],
    ],
    print,
  );
  shape(
    g,
    [
      [31, 28],
      [38, 28],
      [41, 39],
      [31, 39],
    ],
    print,
  );
  line(
    g,
    [
      [11, 47],
      [97, 47],
    ],
    accent,
    2,
  );
  line(
    g,
    [
      [3, 54],
      [102, 54],
    ],
    print,
    1.5,
  );
  for (let i = 0; i < 8; i++)
    line(
      g,
      [
        [56 + i * 4, 41],
        [56 + i * 4, 45],
      ],
      print,
      1,
    );
  for (const offset of [16, 30, 78, 92]) wheel(offset, 59, 5);
  line(
    g,
    [
      [10, 58],
      [35, 58],
    ],
    print,
    1.4,
  );
  line(
    g,
    [
      [71, 58],
      [99, 58],
    ],
    print,
    1.4,
  );
  if (state.level === 1) {
    line(
      g,
      [
        [106, 55],
        [113, 55],
      ],
      print,
      2,
    );
    shape(
      g,
      [
        [114, 51],
        [114, 32],
        [181, 32],
        [181, 52],
        [185, 53],
        [184, 57],
        [112, 57],
      ],
      wash,
      print,
    );
    shape(
      g,
      [
        [111, 32],
        [116, 28],
        [179, 28],
        [184, 32],
      ],
      print,
    );
    for (const dx of [122, 173]) wheel(dx, 59, 5);
    g.strokeStyle = accent;
    g.lineWidth = 1.2;
    g.strokeRect(141, 37, 15, 10);
    line(
      g,
      [
        [141, 37],
        [148.5, 43],
        [156, 37],
      ],
      accent,
      1,
    );
    for (const dx of [119, 125, 168, 174])
      line(
        g,
        [
          [dx, 37],
          [dx, 48],
        ],
        print,
        1,
      );
  }
  g.restore();
  const end = state.level === 1 ? 215 : 183,
    start = state.level === 1 ? 2 : 26;
  line(
    g,
    [
      [start, 65],
      [end, 65],
    ],
    print,
    1.4,
  );
  for (let i = start + 2; i < end; i += 6)
    line(
      g,
      [
        [i, 66],
        [i - 2, 69],
      ],
      wash,
      1.2,
    );
  g.restore();
}
function setMessage(text) {
  controls.message.textContent = text;
  controls.signal.dataset.state = state.mode;
}
function updatePanel() {
  const secondShift = state.level === 1;
  const destinations = [
    secondShift ? (state.thrown[0] ? "Via mill" : "Bypass mill") : state.thrown[0] ? "Harbor" : "Quarry",
    state.thrown[1] ? "Harbor" : "Quarry",
  ];
  controls.aRoute.textContent = destinations[0];
  controls.bRoute.textContent = destinations[1];
  document.querySelector("#b-row").hidden = !secondShift;
  document.querySelector("#map-time").textContent = shifts[state.level].time;
  document.querySelector("#shift-number").textContent = `0${state.level + 1} / 02`;
  document.querySelector("#order-number").textContent = `0${state.level + 1}`;
  document.querySelector("#mission").textContent = shifts[state.level].title;
  document.querySelector("#objective").textContent = shifts[state.level].objective;
  for (const [index, button] of controls.switches.entries()) {
    const [x, y] = index === 0 ? a : b;
    button.style.left = `${(x / WORLD.width) * 100}%`;
    button.style.top = `${((y + 39) / WORLD.height) * 100}%`;
    button.hidden = index === 1 && !secondShift;
    button.disabled = state.mode !== "ready";
    button.setAttribute("aria-pressed", String(state.thrown[index]));
    button.setAttribute(
      "aria-label",
      `Throw switch ${index === 0 ? "A" : "B"}, set to ${destinations[index]}`,
    );
  }
  canvas.setAttribute(
    "aria-label",
    secondShift
      ? `Copper Vale rail map. From Depot, switch A goes via or around Mill. Switch B leads to Quarry or Harbor. Current route: ${destinations.join(", ")}.`
      : `Copper Vale rail map. From Depot, switch A leads to Quarry or Harbor. Current route: ${destinations[0]}.`,
  );
  const actions = {
    ready: "Dispatch train",
    running: "In transit",
    failed: "Return to depot",
    delivered: "Next shift",
    complete: "Play again",
  };
  controls.actionLabel.textContent = actions[state.mode];
  controls.action.disabled = state.mode === "running";
}
function resetTrain(resetLevers) {
  if (resetLevers) state.thrown = [false, false];
  state.mode = "ready";
  state.pickedUp = false;
  state.distance = 45;
  state.route = chooseRoute();
  updatePanel();
  setMessage("Ready at the depot.");
  drawMap();
  drawConsist();
}
function throwSwitch(index) {
  if (state.mode !== "ready" || (index === 1 && state.level === 0)) return;
  state.thrown[index] = !state.thrown[index];
  state.route = chooseRoute();
  updatePanel();
  setMessage(
    `Switch ${index === 0 ? "A" : "B"} set to ${(index === 0 ? controls.aRoute : controls.bRoute).textContent}.`,
  );
  drawMap();
}
function arrive() {
  const destination = state.route.terminal;
  if (destination !== "Harbor") {
    state.mode = "failed";
    setMessage("At Quarry. The order calls for Harbor.");
  } else if (state.level === 1 && !state.pickedUp) {
    state.mode = "failed";
    setMessage("At Harbor without the mail.");
  } else if (state.level === 0) {
    state.mode = "delivered";
    setMessage("Delivered to Harbor. First shift cleared.");
  } else {
    state.mode = "complete";
    setMessage("Mail delivered. Both shifts cleared!");
  }
  updatePanel();
  drawMap();
  drawConsist();
  if (document.activeElement === document.body) controls.action.focus({ preventScroll: true });
}
let animationFrame = 0;
function dispatchTrain() {
  if (state.mode !== "ready") return;
  state.mode = "running";
  updatePanel();
  setMessage("Engine under way.");
  const start = state.distance;
  const finish = state.route.length - 6;
  const pickup = state.route.pickupDistance;
  const speed = 0.37; // world units per millisecond
  const pickupTime = (pickup - start) / speed;
  const dwell = Number.isFinite(pickup) ? 300 : 0;
  let elapsed = 0,
    previous = null;
  function collectMail() {
    if (!state.pickedUp && Number.isFinite(pickup)) {
      state.pickedUp = true;
      setMessage("Mail collected at Mill.");
    }
  }
  function tick(now) {
    if (document.hidden) {
      previous = null;
      animationFrame = requestAnimationFrame(tick);
      return;
    }
    if (previous !== null) elapsed += Math.min(100, now - previous);
    previous = now;
    if (reducedMotion.matches) {
      collectMail();
      state.distance = finish;
      arrive();
      return;
    }
    if (elapsed >= pickupTime) collectMail();
    const held = Math.max(0, Math.min(dwell, elapsed - pickupTime));
    state.distance = Math.min(finish, start + (elapsed - held) * speed);
    if (state.distance >= finish) {
      arrive();
      return;
    }
    drawMap();
    animationFrame = requestAnimationFrame(tick);
  }
  animationFrame = requestAnimationFrame(tick);
}
controls.switches.forEach((button, index) => button.addEventListener("click", () => throwSwitch(index)));
controls.action.addEventListener("click", () => {
  switch (state.mode) {
    case "ready":
      dispatchTrain();
      break;
    case "failed":
      resetTrain(false);
      break;
    case "delivered":
      state.level = 1;
      resetTrain(true);
      controls.switches[0].focus({ preventScroll: true });
      break;
    case "complete":
      state.level = 0;
      resetTrain(true);
      controls.switches[0].focus({ preventScroll: true });
      break;
  }
});
new ResizeObserver(() => {
  if (state.route) drawMap();
}).observe(canvas);
window.addEventListener("pagehide", () => cancelAnimationFrame(animationFrame));
window.addEventListener("pageshow", (event) => {
  if (event.persisted && state.mode === "running") resetTrain(false);
});
resetTrain(true);
