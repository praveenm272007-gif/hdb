/* teddy & roses centerpiece and letter */
$('letterText').textContent = CONFIG.letter + '\n\n— ' + CONFIG.from;
let pulled = 0, dragFrom = null, spin = 0;
function setLetter(v){ pulled = clamp(v); const l = $('letter');
  l.style.visibility = pulled > 0 ? 'visible' : 'hidden';
  l.style.transform = `translate(-50%,${(1-pulled)*130}%) rotate(${(1-pulled)*-5}deg)`;
  $('slide').value = pulled*100; }
function settle(){ const l = $('letter'), open = pulled > .35;
  l.style.transition = 'transform .7s cubic-bezier(.2,1.3,.4,1),visibility .7s'; setLetter(open ? 1 : 0); }
const drag = v => { $('letter').style.transition = 'none'; setLetter(v); };
$('slide').oninput = e => drag(e.target.value/100);
$('slide').onchange = settle;
$('closeLetter').onclick = () => { setLetter(1); $('letter').style.transition = 'transform .5s,visibility .5s'; setLetter(0); };
const fc = $('flower');
fc.onpointerdown = e => { dragFrom = {x:e.clientX, y:e.clientY}; fc.setPointerCapture(e.pointerId); };
fc.onpointermove = e => { if (!dragFrom) return; const dx = e.clientX-dragFrom.x, dy = dragFrom.y-e.clientY;
  spin = clamp(Math.abs(dx)/160) * Math.sign(dx); drag(Math.max(Math.abs(dx), dy)/180); };
fc.onpointerup = fc.onpointercancel = () => { if (dragFrom) settle(); dragFrom = null; spin = 0; };

(() => {
  const ctx = fc.getContext('2d');
  const img = new Image();
  img.onload = () => {
    const W = img.width, H = img.height;
    let turn = 0;
    (function loop(ms) {
      requestAnimationFrame(loop);
      const r = fc.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0) return;

      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = fc.clientWidth, h = fc.clientHeight;
      const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
      if (fc.width !== cw || fc.height !== ch) { fc.width = cw; fc.height = ch; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const t = calm ? 0 : (ms || 0) / 1000;
      turn += (spin - turn) * .08;

      // soft blurred ambient fill so wide screens look seamless behind the portrait image
      const cover = Math.max(w / W, h / H) * 1.1;
      ctx.save();
      ctx.filter = 'blur(26px) brightness(.55) saturate(1.15)';
      ctx.drawImage(img, (w - W * cover) / 2, (h - H * cover) / 2, W * cover, H * cover);
      ctx.restore();

      // subtle dark plum wash for seamless blending with adjacent sections
      ctx.fillStyle = 'rgba(25,10,17,.36)';
      ctx.fillRect(0, 0, w, h);

      // crisp centered teddy & roses framed with rounded corners and soft shadow
      const maxW = w * .9, maxH = h * .66;
      const fit = Math.min(maxW / W, maxH / H);
      const dw = W * fit, dh = H * fit;
      const sway = calm ? 0 : Math.sin(t * .9) * 5;
      const scale = 1 + (calm ? 0 : Math.sin(t * .7) * .015) - pulled * .04;
      const rot = (calm ? 0 : Math.sin(t * .5) * .012) + turn * .06;
      const cx = w / 2, cy = h * .49 + sway;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.scale(scale, scale);

      const rx = -dw / 2, ry = -dh / 2, rad = Math.min(26, dw * .045);
      const roundPath = () => {
        ctx.beginPath();
        ctx.moveTo(rx + rad, ry);
        ctx.arcTo(rx + dw, ry, rx + dw, ry + dh, rad);
        ctx.arcTo(rx + dw, ry + dh, rx, ry + dh, rad);
        ctx.arcTo(rx, ry + dh, rx, ry, rad);
        ctx.arcTo(rx, ry, rx + dw, ry, rad);
        ctx.closePath();
      };

      // warm golden drop glow behind the card
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.65)';
      ctx.shadowBlur = 46;
      ctx.shadowOffsetY = 18;
      ctx.fillStyle = '#190a11';
      roundPath();
      ctx.fill();
      ctx.restore();

      // clipped photo
      ctx.save();
      roundPath();
      ctx.clip();
      ctx.drawImage(img, rx, ry, dw, dh);
      ctx.restore();

      // delicate rose-gold frame stroke
      ctx.strokeStyle = 'rgba(231,169,186,.55)';
      ctx.lineWidth = 2;
      roundPath();
      ctx.stroke();

      ctx.restore();
    })(performance.now());
  };
  img.src = 'images/teddy-roses.jpg';
})();
