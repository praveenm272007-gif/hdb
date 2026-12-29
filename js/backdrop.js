/* animated photo backdrop (from loading-screen.html) */
(() => {
  // ===== SETTINGS =====
  const SCENE_SECONDS = 8;     // length of each glide direction
  const BG_DRIFT      = 0.035; // background travel, fraction of photo width
  const CHAR_DRIFT    = 0.025; // character travel (opposite direction)
  const ZOOM          = 0.06;  // background zooms out, character zooms in
  const BOB           = 0.004; // breathing height
  const STICKER_SPEED = 1.5;   // sticker drift relative to character
  const RAYS          = 0.34;  // light ray strength
  // ====================

  const PHOTO = {
    bg: 'images/background-new.jpg',
    fg: 'images/person-new.webp'
  };

  const cv = $('backdrop'), ctx = cv.getContext('2d');
  const load = src => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });

  // Stickers: each is drawn once onto its own transparent canvas
  function sticker(kind, color) {
    const c = document.createElement('canvas'); c.width = c.height = 120;
    const x = c.getContext('2d'); x.translate(60, 60); x.beginPath();
    if (kind === 'heart') {
      x.moveTo(0, 38); x.bezierCurveTo(-60, 0, -34, -52, 0, -18); x.bezierCurveTo(34, -52, 60, 0, 0, 38);
    } else {
      const n = kind === 'star' ? 10 : 8, inner = kind === 'star' ? 20 : 9;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 - Math.PI / 2, r = i % 2 ? inner : 44;
        x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
    }
    x.closePath(); x.lineJoin = 'round';
    x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowOffsetY = 5; x.shadowBlur = 8;
    x.lineWidth = 12; x.strokeStyle = '#fff'; x.stroke(); x.shadowColor = 'transparent';
    x.fillStyle = color; x.fill(); return c;
  }

  const H = sticker('heart', '#ff4f87'), S = sticker('star', '#ffc83d'), P = sticker('spark', '#8ee7ff');
  // [image, x, y, size] as fractions of the photo; placed clear of the face
  const STICKERS = [
    [H, .13, .25, .13], [S, .84, .21, .11], [P, .17, .37, .09], [P, .88, .36, .08],
    [H, .89, .48, .08], [S, .10, .74, .09], [P, .25, .14, .07], [H, .10, .89, .11]
  ];

  const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

  Promise.all([load(PHOTO.bg), load(PHOTO.fg)]).then(([bg, fg]) => {
    const W = bg.width, Ht = bg.height;

    // soft side edges so the cut-out blends into the wider background on landscape screens
    const soft = document.createElement('canvas'); soft.width = W; soft.height = Ht;
    const sx = soft.getContext('2d'); sx.drawImage(fg, 0, 0); sx.globalCompositeOperation = 'destination-out';
    const fadeW = Math.round(W * 0.08);
    [[0, fadeW], [W, W - fadeW]].forEach(([a, b]) => {
      const gr = sx.createLinearGradient(a, 0, b, 0);
      gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      sx.fillStyle = gr; sx.fillRect(Math.min(a, b), 0, fadeW, Ht);
    });

    function drawRays(w, h, t) {
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(w * 1.08, -h * .06);
      const len = Math.hypot(w, h) * 1.1;
      for (let i = 0; i < 6; i++) {
        const a = 1.65 + i * .2 + Math.sin(t * .35 + i * 1.7) * .05;
        const flicker = .65 + .25 * Math.sin(t * 1.9 + i * 2.3) + .1 * Math.sin(t * 5.3 + i);
        const spread = .025 + (i % 3) * .014;
        const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, len);
        gr.addColorStop(0, `rgba(255,255,255,${RAYS * flicker})`);
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gr; ctx.filter = 'blur(10px)';
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - spread) * len, Math.sin(a - spread) * len);
        ctx.lineTo(Math.cos(a + spread) * len, Math.sin(a + spread) * len); ctx.fill();
      }
      ctx.restore();
    }

    let start = null;
    (function draw(now) {
      requestAnimationFrame(draw);
      const tr = $('track').getBoundingClientRect();
      if (tr.top <= -innerHeight * .5 && tr.bottom >= innerHeight * 1.5) return; // hidden behind a solid section

      if (start === null) start = now || 0;
      const t = calm ? 0 : ((now || 0) - start) / 1000;
      const scene = Math.floor(t / SCENE_SECONDS);
      const p = (t - scene * SCENE_SECONDS) / SCENE_SECONDS;
      // continuous ping-pong glide so the backdrop never jumps or flashes black
      const rawE = .5 * p + .5 * ease(p);
      const e = calm ? .5 : (scene % 2 ? 1 - rawE : rawE);
      const slide = (e - .5) * 2;
      const breath = calm ? 0 : Math.sin(t * Math.PI * 2 / 3.6);

      const dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
      const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cover = Math.max(w / W, h / Ht), tall = w / h < .75, fgBase = tall ? cover : h / Ht;

      // background: cover viewport with subtle drift & zoom
      const bgScale = cover * (1 + BG_DRIFT + ZOOM * (1 - e));
      const bgDx = slide * BG_DRIFT * W * cover / 2;
      ctx.save();
      ctx.translate(w / 2 + bgDx, h / 2);
      ctx.scale(bgScale, bgScale);
      ctx.drawImage(bg, -W / 2, -Ht / 2, W, Ht);
      ctx.restore();

      // foreground character: anchored at bottom so cut edge never lifts into view
      const fgScale = fgBase * (1 + CHAR_DRIFT + .012 + ZOOM * e);
      const charDx = -slide * CHAR_DRIFT * W * fgBase / 2;
      const charDy = (Ht * .008 - breath * BOB * Ht) * fgBase;
      ctx.save();
      ctx.translate(w / 2 + charDx, h + charDy);
      ctx.scale(fgScale, fgScale);
      ctx.drawImage(tall ? fg : soft, -W / 2, -Ht, W, Ht);
      ctx.restore();

      // floating stickers in character-relative space (kept clear of the face)
      ctx.save();
      ctx.translate(w / 2, h);
      ctx.scale(fgBase, fgBase);
      const cxPhoto = -slide * CHAR_DRIFT * W / 2;
      STICKERS.forEach(([img, x, y, s], i) => {
        const size = s * W * (1 + .08 * Math.sin(t * 2.4 + i * 1.3));
        ctx.save();
        ctx.translate(
          (x - .5) * W + cxPhoto * STICKER_SPEED + Math.sin(t * .9 + i * 2) * W * .012,
          (y - 1) * Ht + Math.cos(t * 1.2 + i) * Ht * .008
        );
        ctx.rotate(Math.sin(t * 1.6 + i * 1.9) * .25 + Math.sin(t * 7 + i) * .03);
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
      });
      ctx.restore();

      drawRays(w, h, t);

      // clear at the top of the page, darker once there is text to read
      const gone = clamp(scrollY / h);
      ctx.fillStyle = `rgba(36,16,25,${gone * .68})`;
      ctx.fillRect(0, 0, w, h);
      const shade = ctx.createLinearGradient(0, h * .55, 0, h);
      shade.addColorStop(0, 'rgba(25,10,17,0)');
      shade.addColorStop(1, 'rgba(25,10,17,.92)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, h * .55, w, h * .45);
    })(performance.now());
  }).catch(() => { cv.hidden = true; });
})();
