const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
function paint() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);
  let seed = 713;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mobile = w < 960;
  const sunX = w * 0.795,
    sunY = h * (mobile ? 0.69 : 0.437);
  const radius = Math.min(w, h) * (mobile ? Math.min(0.095, 0.069 * h / w) : 0.078);
  const glow = ctx.createRadialGradient(
    sunX,
    sunY,
    radius,
    sunX,
    sunY,
    radius * 4,
  );
  glow.addColorStop(0, "#fff4d9dd");
  glow.addColorStop(1, "#fff4d900");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#fffdf4";
  ctx.beginPath();
  ctx.arc(sunX, sunY, radius, 0, 2 * Math.PI);
  ctx.fill();
  const layers = [
    [
      [0.68, 0.72, 0.73, 0.72, 0.67, 0.64, 0.55, 0.49, 0.53, 0.418, 0.46],
      "#aecfea",
      "#f3faff",
    ],
    [
      [0.71, 0.74, 0.76, 0.745, 0.73, 0.69, 0.63, 0.59, 0.57, 0.54, 0.48],
      "#91b9df",
      "#e4f4ff",
    ],
    [
      [0.75, 0.79, 0.8, 0.78, 0.77, 0.73, 0.7, 0.65, 0.63, 0.58, 0.54],
      "#699bcb",
      "#d9eeff",
    ],
    [
      [0.73, 0.76, 0.81, 0.835, 0.84, 0.8, 0.74, 0.72, 0.69, 0.64, 0.63],
      "#5286b8",
      "#c1dff7",
    ],
    [
      [0.76, 0.81, 0.84, 0.875, 0.88, 0.84, 0.83, 0.79, 0.76, 0.72, 0.665],
      "#32699e",
      "#95c4e5",
    ],
    [
      [0.79, 0.84, 0.855, 0.91, 0.94, 0.93, 0.89, 0.87, 0.82, 0.78, 0.73],
      "#26517e",
      "#699ecd",
    ],
    [
      [0.83, 0.86, 0.91, 0.93, 0.985, 1, 0.97, 0.91, 0.9, 0.84, 0.795],
      "#163958",
      "#386695",
    ],
    [
      [0.89, 0.934, 0.95, 1, 1.04, 1.1, 1.035, 0.98, 0.94, 0.925, 0.86],
      "#0e2743",
      "#16385a",
    ],
  ];
  layers.forEach(([points, top, bottom], i) => {
    const samples = Array.from({ length: 4096 }, random);
    function noise(x) {
      const a = Math.floor(x);
      return samples[a] + (samples[a + 1] - samples[a]) * (x - a) - 0.5;
    }
    const ridge = (x) => {
      const t = (x / w) * 10,
        k = Math.floor(t);
      let y = points[k] + (points[k + 1] - points[k]) * (t - k);
      for (let f = 14; f < 2000; f *= 2)
        y += noise((f * x) / w) * 0.052 * (14 / f) ** 0.76;
      return h * (mobile ? 0.44 + 0.56 * y : y);
    };
    const fill = ctx.createLinearGradient(
      0,
      ridge(w - 0.1),
      0,
      h * (mobile ? 0.91 : 0.79) + i * h * 0.038,
    );
    fill.addColorStop(0, top);
    fill.addColorStop(1, bottom);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x < w; x += 0.5) ctx.lineTo(x, ridge(x));
    ctx.lineTo(w, h);
    ctx.fill();
    if (i < 3) return;
    for (let x = 0; x < w; x += 0.55 + random() * (i - 2) * 0.55) {
      const y = ridge(x) + 3;
      const size = (0.16 + random() ** 2) * (i - 2) ** 2 * h * 0.0027;
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      for (const side of [-1, 1]) {
        ctx.moveTo(x, y - size);
        for (let j = 1; j <= 14; j++) {
          const dx = size * j * 0.013 * side;
          ctx.lineTo(
            x + dx * (0.6 + random() * 0.6),
            y - size + (j * size) / 14,
          );
          ctx.lineTo(x + dx * 0.42, y - size + ((j - 0.6) * size) / 14);
        }
        ctx.lineTo(x, y + 2);
      }
      ctx.fill();
    }
  });
  ctx.fillStyle = "#25476b";
  for (const [dx, dy, s, angle] of [
    [-1.9, -0.94, 1, 0.19],
    [-1.22, -1.43, 0.68, -0.19],
    [-2.62, -0.52, 0.54, -0.12],
    [-0.54, -1.99, 0.42, 0.23],
    [-2.3, -1.68, 0.45, -0.2],
  ]) {
    ctx.save();
    ctx.translate(sunX + dx * radius, sunY + dy * radius);
    ctx.rotate(angle);
    const b = (s * radius) / 60;
    ctx.scale(b, b);
    ctx.fill(
      new Path2D("M-16 -6 Q-6 -6 0 0 Q6 -7 16 -5 Q6 -4 0 4 Q-6 -3 -16 -6"),
    );
    ctx.restore();
  }
}
new ResizeObserver(paint).observe(canvas);
