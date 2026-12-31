/* Decrypt effect for the hero name only. Load after main.js. */
(() => {
  const h = document.querySelector('.hero h1');
  if (!h || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const chars = [...h.querySelectorAll('.ch')];
  if (!chars.length) return;
  chars.forEach(s => { s.style.animation = 'none'; s.style.transform = 'none'; });
  h.style.opacity = 0;
  setTimeout(() => { h.style.opacity = 1; }, 4000);

  document.fonts.ready.then(() => {
    const box = h.closest('.hero'), b = box.getBoundingClientRect();
    const W = b.width | 0, H = b.height | 0, cs = getComputedStyle(h);
    const root = getComputedStyle(document.documentElement);
    const g1 = root.getPropertyValue('--g1').trim(), g2 = root.getPropertyValue('--g2').trim();

    const mask = document.createElement('canvas');
    mask.width = W; mask.height = H;
    const m = mask.getContext('2d');
    m.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    chars.forEach(s => {
      const r = s.getBoundingClientRect(), t = m.measureText(s.textContent);
      const a = t.fontBoundingBoxAscent, d = t.fontBoundingBoxDescent;
      m.fillText(s.textContent, r.left - b.left, r.top - b.top + (r.height - a - d) / 2 + a);
    });
    const edge = chars[0].getBoundingClientRect().right - b.left;

    const data = m.getImageData(0, 0, W, H).data;
    const step = Math.max(4, Math.round(parseFloat(cs.fontSize) / 15));
    const pts = [];
    for (let y = 0; y < H; y += step)
      for (let x = 0; x < W; x += step)
        if (data[(y * W + x) * 4 + 3] > 128)
          pts.push({ x, y, sx: Math.random() * W, sy: Math.random() * H,
                     z: .5 + Math.random() * 2.5, delay: (x / W) * 700 + Math.random() * 200 });

    const c = document.createElement('canvas'), q = Math.min(2, devicePixelRatio || 1);
    c.width = W * q; c.height = H * q;
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none`;
    box.appendChild(c);
    const g = c.getContext('2d');
    g.scale(q, q); g.textAlign = 'center'; g.textBaseline = 'middle';

    const HEX = '0123456789ABCDEF';
    let start;
    const draw = now => {
      start ??= now;
      const e = now - start;
      g.clearRect(0, 0, W, H);
      pts.forEach((p, i) => {
        const u = Math.max(0, Math.min(1, (e - p.delay) / 1400)), k = 1 - (1 - u) ** 3;
        g.globalAlpha = .25 + .75 * k;
        g.fillStyle = p.x < edge ? g1 : g2;
        g.font = `700 ${step * 1.7 * (p.z + (1 - p.z) * k)}px monospace`;
        g.fillText(HEX[(i + (u < 1 ? e / 70 | 0 : 0)) % 16], p.sx + (p.x - p.sx) * k, p.sy + (p.y - p.sy) * k);
      });
      if (e < 2500) return requestAnimationFrame(draw);
      h.style.transition = c.style.transition = 'opacity .5s';
      h.style.opacity = 1; c.style.opacity = 0;
      setTimeout(() => c.remove(), 600);
    };
    requestAnimationFrame(draw);
  });
})();
