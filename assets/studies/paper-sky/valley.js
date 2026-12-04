// Each ridge is a separate piece of paper. The renderer has no gameplay state.
function makeValley(canvas) {
  const ctx = canvas.getContext('2d');
  let width = 0,
    height = 0;
  const grain = document.createElement('canvas');
  grain.width = grain.height = 128;
  const grainCtx = grain.getContext('2d');
  const pixels = grainCtx.createImageData(128, 128);
  let seed = 83679;
  const next = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < pixels.data.length; i += 4) {
    const tone = next() > 0.45 ? 255 : 15;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = tone;
    pixels.data[i + 3] = Math.floor(next() * 20);
  }
  grainCtx.putImageData(pixels, 0, 0);
  const pattern = ctx.createPattern(grain, 'repeat');
  const peaks = [
    {
      color: '#aaaca0',
      flank: '#8e998d',
      edge: '#c7c6ad',
      base: 0.57,
      scale: 0.12,
      speed: 0.025,
      step: 0.13,
      shape: [0.42, 0.69, 0.28, 0.57, 0.7, 0.12, 1, 0.63, 0.82, 0.22, 0.38, 0.62, 0.48],
    },
    {
      color: '#ca8b65',
      flank: '#ac7257',
      edge: '#dfaa79',
      base: 0.64,
      scale: 0.24,
      speed: 0.08,
      step: 0.16,
      shape: [0.22, 0.53, 0.32, 0.72, 0.29, 0.22, 0.41, 0.18, 0.57, 0.94, 0.52, 1, 0.33, 0.49],
    },
    {
      color: '#718c82',
      flank: '#57766f',
      edge: '#a5af93',
      base: 0.78,
      scale: 0.23,
      speed: 0.14,
      step: 0.12,
      shape: [0.87, 0.52, 0.43, 0.22, 0.64, 0.57, 0.22, 0.18, 0.47, 0.39, 0.84, 0.72, 1, 0.81],
    },
    {
      color: '#345963',
      flank: '#294a55',
      edge: '#6b8680',
      base: 0.88,
      scale: 0.18,
      speed: 0.22,
      step: 0.13,
      shape: [0.85, 0.73, 0.76, 0.45, 0.41, 0.3, 0.1, 0.16, 0.37, 0.5, 0.58, 0.77, 0.59, 0.93],
    },
    {
      color: '#183b46',
      flank: '#143540',
      edge: '#466871',
      base: 1.02,
      scale: 0.14,
      speed: 0.32,
      step: 0.11,
      shape: [0.97, 0.81, 0.56, 0.63, 0.38, 0.2, 0.31, 0.28, 0.19, 0.38, 0.57, 0.72, 0.68, 0.94],
    },
  ];
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function shape(points, color) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function disc(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function ridge(layer, index, pan, opening) {
    const span = Math.max(width, height * 0.91) * layer.step;
    const offset = pan * layer.speed * width;
    const first = Math.floor(offset / span) - 2;
    const points = [];
    for (let i = first; i < first + Math.ceil(width / span) + 5; i++) {
      const n = ((i % layer.shape.length) + layer.shape.length) % layer.shape.length;
      const x = i * span - offset;
      const y =
        height * (layer.base - layer.scale * layer.shape[n] + opening * (index - 1) * 0.022);
      points.push([x, y]);
    }
    ctx.save();
    ctx.shadowColor = '#332a3045';
    ctx.shadowBlur = index * 1.4 + 2;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = -2 - index * 0.55;
    shape([...points, [points.at(-1)[0], height + 5], [points[0][0], height + 5]], layer.color);
    ctx.restore();
    for (let j = 1; j < points.length - 1; j++) {
      const [x, y] = points[j];
      if (y >= points[j - 1][1] || y >= points[j + 1][1]) continue;
      const [rx, ry] = points[j + 1];
      shape(
        [
          [x, y],
          [rx, ry],
          [x + span * 0.28, ry + height * 0.055],
          [x + span * 0.15, y + height * 0.045],
        ],
        layer.flank,
      );
      ctx.beginPath();
      ctx.moveTo(x, y + 0.8);
      ctx.lineTo(x + span * 0.11, y + height * 0.026);
      ctx.strokeStyle = layer.edge;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (index >= 3) {
      const treeUnit = Math.max(3, width * 0.0028);
      for (let j = 1; j < points.length; j++) {
        const [ax, ay] = points[j - 1],
          [bx, by] = points[j];
        for (let k = 0; k < 8; k++) {
          const cluster = Math.sin((first + j) * 3.3 + k * 2.1);
          if (cluster < -0.45) continue;
          const mix = (k + 0.3 + cluster * 0.22) / 8,
            x = ax + (bx - ax) * mix,
            y = ay + (by - ay) * mix;
          const h = treeUnit * (1.15 + 2.15 * (0.5 + 0.5 * Math.sin(first * 2 + j * 2 + k * 2.8)));
          shape(
            [
              [x, y - h],
              [x - h * 0.2, y - h * 0.45],
              [x - h * 0.1, y - h * 0.47],
              [x - h * 0.32, y + 1],
              [x + h * 0.29, y + 1],
              [x + h * 0.12, y - h * 0.43],
              [x + h * 0.21, y - h * 0.4],
            ],
            layer.color,
          );
        }
      }
    }
  }
  function cloud(x, y, span) {
    shape(
      [
        [x, y],
        [x + span * 0.11, y - height * 0.008],
        [x + span * 0.38, y - height * 0.008],
        [x + span * 0.44, y - height * 0.015],
        [x + span * 0.72, y - height * 0.014],
        [x + span * 0.77, y - height * 0.007],
        [x + span * 0.94, y - height * 0.006],
        [x + span, y],
      ],
      '#fbf0d5',
    );
  }
  function plane(x, y, size, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size);
    ctx.shadowColor = '#0e273d60';
    ctx.shadowOffsetY = 3;
    ctx.shadowBlur = 4;
    shape(
      [
        [-1.04, -0.48],
        [0.93, -0.12],
        [-0.31, 0.46],
        [-0.54, 0.07],
      ],
      '#fff8dc',
    );
    ctx.shadowColor = 'transparent';
    shape(
      [
        [-1.04, -0.48],
        [0.93, -0.12],
        [-0.52, -0.03],
      ],
      '#e9d8ae',
    );
    shape(
      [
        [-0.52, -0.03],
        [0.93, -0.12],
        [-0.31, 0.46],
      ],
      '#97acaa',
    );
    shape(
      [
        [-0.52, -0.03],
        [-0.31, 0.46],
        [-0.54, 0.07],
      ],
      '#516e73',
    );
    ctx.beginPath();
    ctx.moveTo(-1.04, -0.48);
    ctx.lineTo(0.93, -0.12);
    ctx.strokeStyle = '#fffbe8';
    ctx.lineWidth = 0.025;
    ctx.stroke();
    ctx.restore();
  }
  function hoop(x, y, r, active) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.43, 1);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 2 * Math.PI);
    ctx.strokeStyle = active ? '#9b4530' : '#97896a';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-1.4, -1.1, r, 0, 2 * Math.PI);
    ctx.strokeStyle = active ? '#ffe6a0' : '#d1caa1';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.restore();
  }
  return {
    resize,
    draw(frame) {
      if (!width || !height) return;
      const { progress, distance, pilotY, pitch, active, gates, reduced } = frame;
      const pan = (reduced ? 0 : progress * 0.7) + (active && !reduced ? distance * 0.17 : 0);
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#efdfbe');
      sky.addColorStop(0.7, '#f9e5bd');
      sky.addColorStop(1, '#e4bc98');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      const sx = width * (width < 600 ? 0.74 : 0.73) - pan * width * 0.012,
        sy = height * (width < 600 ? 0.34 : 0.32),
        radius = Math.min(width, height) * 0.116;
      ctx.save();
      ctx.shadowColor = '#8b554634';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 3;
      disc(sx, sy, radius, '#d76843');
      ctx.restore();
      cloud(width * 0.05 - pan * width * 0.018, height * 0.4, width * 0.24);
      cloud(width * 0.62 - pan * width * 0.022, height * 0.38, width * 0.27);
      cloud(width * 0.82 - pan * width * 0.018, height * 0.24, width * 0.19);
      peaks.forEach((layer, index) => ridge(layer, index, pan, 1 - progress));
      // Curving filaments become a readable indication of the playable air lane.
      ctx.save();
      ctx.globalAlpha = progress * 0.62;
      ctx.strokeStyle = '#fff2cc';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        const y = height * (0.38 + i * 0.047);
        ctx.beginPath();
        ctx.moveTo(width * 0.02, y + height * 0.025);
        ctx.bezierCurveTo(
          width * 0.27,
          y - height * 0.07,
          width * 0.43,
          y + height * 0.055,
          width * 0.76,
          y - height * 0.024,
        );
        ctx.stroke();
      }
      ctx.restore();
      for (const gate of gates)
        if (gate.x > -0.08 && gate.x < 1.1)
          hoop(gate.x * width, gate.y * height, height * 0.088, !gate.passed);
      const x = width * (active ? 0.23 : 0.56 - 0.33 * progress);
      const y = height * (active ? pilotY : 0.39 + 0.055 * progress);
      const size = active
        ? Math.min(31, Math.max(19, width * 0.023))
        : Math.min(80, Math.max(36, width * 0.06)) * (1 - 0.55 * progress);
      plane(x, y, size, pitch);
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, width, height);
    },
  };
}
