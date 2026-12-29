const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
$('name').textContent = CONFIG.name;
$('sign').textContent = 'With love, ' + CONFIG.from;
document.querySelectorAll('.band div').forEach(d => d.textContent = ('Happy birthday ' + CONFIG.name + '   ✿   ').repeat(10));
CONFIG.message.split('\n\n').forEach((para, idx) => {
  if (idx) $('message').append(document.createElement('br'), document.createElement('br'));
  para.split(' ').forEach(w => { const s = document.createElement('span'); s.textContent = w; $('message').append(s, ' '); });
});
CONFIG.cards.forEach(c => {
  const f = document.createElement('figure'); f.className = 'card';
  f.innerHTML = '<div class="photo"></div><figcaption><h3></h3><p></p></figcaption>';
  const ph = f.querySelector('.photo');
  if (c.video) {
    const v = document.createElement('video');
    v.src = c.video; v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
    v.setAttribute('aria-label', c.title);
    if (c.rotate === -90) v.classList.add('rot-ccw');
    else if (c.pos) v.style.objectPosition = c.pos;
    ph.append(v);
  } else if (c.photo) ph.style.backgroundImage = 'url("' + c.photo + '")';
  else ph.textContent = c.emoji;
  if (!c.video && c.pos) ph.style.backgroundPosition = c.pos;
  if (!c.video && c.fit) { ph.style.backgroundSize = c.fit; ph.style.backgroundRepeat = 'no-repeat'; }
  f.querySelector('h3').textContent = c.title; f.querySelector('p').textContent = c.text;
  f.onpointermove = e => { const r = f.getBoundingClientRect(); f.style.transform = `rotateY(${((e.clientX-r.left)/r.width-.5)*18}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*18}deg)`; };
  f.onpointerleave = () => f.style.transform = '';
  $('row').append(f);
});
function syncTrackHeight(){
  if (calm) { $('track').style.height = ''; return; }
  const dist = Math.max(0, $('row').offsetWidth - innerWidth);
  $('track').style.height = Math.max(innerHeight * 2.4, innerHeight + dist * 1.1) + 'px';
}
syncTrackHeight();
addEventListener('resize', syncTrackHeight);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncTrackHeight);

/* 3D cake */
let three = null;
const N = 24;   // points in each balloon string
try {
  const renderer = new THREE.WebGLRenderer({canvas:$('scene'), alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100); camera.position.set(0, 2.2, 13); camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xfff1ee, 0x6e2d40, .85));
  const sun = new THREE.DirectionalLight(0xffffff, .6); sun.position.set(4, 7, 5); scene.add(sun);
  const mat = c => new THREE.MeshStandardMaterial({color:c, roughness:.55});
  const cake = new THREE.Group(); scene.add(cake);
  const add = (geo, color, x, y, z) => { const m = new THREE.Mesh(geo, mat(color)); m.position.set(x, y, z); cake.add(m); return m; };
  const parts = [];   // each part drops or pops in on its own delay
  const part = (y, delay, pop) => { const g = new THREE.Group(); g.position.y = y; g.userData = {y, delay, pop}; cake.add(g); parts.push(g); return g; };
  const put = (g, geo, m, x=0, y=0, z=0) => { const o = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m); o.position.set(x, y, z); g.add(o); return o; };
  const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 96);
  // rounded-edge disc
  const disc = (r, h, e) => { const pts = [[0,-h/2]];
    for (let i=0;i<=6;i++){ const a=-Math.PI/2+i/6*Math.PI/2; pts.push([r-e+Math.cos(a)*e, -h/2+e+Math.sin(a)*e]); }
    for (let i=0;i<=6;i++){ const a=i/6*Math.PI/2; pts.push([r-e+Math.cos(a)*e, h/2-e+Math.sin(a)*e]); }
    pts.push([0,h/2]); return lathe(pts); };
  // one continuous icing skirt with wavy drips
  const icing = r => { const N=160, geo = new THREE.CylinderGeometry(r+.07, r+.07, 1, N, 8, true), v = geo.attributes.position;
    for (let i=0;i<v.count;i++){ const x=v.getX(i), z=v.getZ(i), a=Math.atan2(z,x), k=.5-v.getY(i);
      const drip = .16 + .34*Math.pow(Math.max(0,Math.sin(a*11)),3) + .12*Math.pow(Math.max(0,Math.sin(a*17+2)),4);
      v.setY(i, -k*drip); const bulge = 1 + Math.sin(k*Math.PI)*.018; v.setX(i,x*bulge); v.setZ(i,z*bulge); }
    geo.computeVertexNormals(); return geo; };
  const frosting = new THREE.MeshStandardMaterial({color:0x2b0d09, roughness:.2, metalness:.2, side:THREE.DoubleSide});
  const plate = part(-1.6, 0);
  put(plate, disc(2.75,.18,.08), 0xf7e4e9);
  const goldMat = new THREE.MeshStandardMaterial({color:0xe5b567, roughness:.25, metalness:.55, emissive:0x3d2608});
  put(plate, new THREE.TorusGeometry(2.7,.045,12,120), goldMat, 0, .08, 0).rotation.x = Math.PI/2;
  const pearl = new THREE.SphereGeometry(.045,12,10);
  [[2.15, -.95, 0x4b1f17, .15], [1.5, .15, 0x5a261c, .4]].forEach(([r, y, col, delay]) => {
    const g = part(y, delay);
    put(g, disc(r,1.1,.14), col);
    put(g, disc(r+.07,.16,.075), frosting, 0, .52, 0);
    put(g, icing(r), frosting, 0, .52, 0);
    for (let i=0;i<20;i++){ const a=i/20*Math.PI*2;              // piped cream along the base
      put(g, new THREE.SphereGeometry(.14,16,12), 0xe7a9ba, Math.cos(a)*r, -.52, Math.sin(a)*r).scale.y=.75; }
    for (let i=0;i<36;i++){ const a=i/36*Math.PI*2;                // ring of gold pearls on the rim
      put(g, pearl, goldMat, Math.cos(a)*(r-.13), .62, Math.sin(a)*(r-.13)); }
  });
  for (let i=0;i<9;i++){ const a=i/9*Math.PI*2, g = part(.86, 1.1+i*.06, true);   // cherries
    g.position.x=Math.cos(a)*1.25; g.position.z=Math.sin(a)*1.25;
    put(g, new THREE.SphereGeometry(.15,20,16), new THREE.MeshStandardMaterial({color:0x9c1c40, roughness:.12, metalness:.15})); }
  for (let i=0;i<9;i++){ const a=(i+.5)/9*Math.PI*2, g = part(.8, 1.35+i*.05, true);
    g.position.x=Math.cos(a)*1.2; g.position.z=Math.sin(a)*1.2;
    put(g, new THREE.CylinderGeometry(.07,.07,.34,12,1,true,0,4.6), new THREE.MeshStandardMaterial({color:0x6b3022, roughness:.3, side:THREE.DoubleSide})).rotation.set(Math.PI/2, 0, -a); }
  // soft glow texture
  const gc = document.createElement('canvas'); gc.width = gc.height = 64;
  const gx = gc.getContext('2d'), gr = gx.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(1,'rgba(255,255,255,0)'); gx.fillStyle = gr; gx.fillRect(0,0,64,64);
  const tex = new THREE.CanvasTexture(gc);
  const sprite = (color, add) => new THREE.Sprite(new THREE.SpriteMaterial({map:tex, color, transparent:true, depthWrite:false, blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));
  const drop = lathe([[0,0],[.09,.04],[.12,.12],[.09,.22],[.045,.32],[0,.42]]);
  const flames = [];
  for (let i=0;i<5;i++){ const a=i/5*Math.PI*2, g = part(.75, 1.7+i*.12, true);
    g.position.x=Math.cos(a)*.7; g.position.z=Math.sin(a)*.7;
    put(g, new THREE.CylinderGeometry(.075,.075,.75,16), i%2?0xc27c92:0xf7e4e9, 0, .37, 0);
    for (let j=0;j<4;j++) put(g, new THREE.TorusGeometry(.078,.016,8,20), 0xffffff, 0, .12+j*.17, 0).rotation.x = Math.PI/2+.3;
    put(g, new THREE.CylinderGeometry(.012,.012,.1,6), 0x33221a, 0, .79, 0);
    const f = new THREE.Group(); f.position.y = .8; g.add(f);
    put(f, drop, new THREE.MeshBasicMaterial({color:0xff9a1f}));
    put(f, drop, new THREE.MeshBasicMaterial({color:0xfff7b0, depthTest:false}), 0, .03, 0).scale.set(.5,.55,.5);
    const glow = sprite(0xffa23a, true); glow.position.y = .18; glow.scale.set(.72,.72,1); f.add(glow);
    const smoke = [0,1,2,3].map(() => { const m = sprite(0xe8e8ff); m.visible=false; g.add(m); return m; });
    flames.push({f, smoke, delay:2.3+i*.15}); }
  const warm = new THREE.PointLight(0xffa23a, .8, 6); warm.position.set(0,2.2,0); cake.add(warm);

  const balloons = [];
  const cols = [0x98546d, 0xc27c92, 0xe7a9ba, 0xf7e4e9, 0xd9a08f];
  // studio reflections: soft window lights painted onto an environment map
  const ec = document.createElement('canvas'); ec.width = 512; ec.height = 256;
  const ex = ec.getContext('2d'), sky = ex.createLinearGradient(0,0,0,256);
  sky.addColorStop(0,'#c98ca0'); sky.addColorStop(.5,'#4a2032'); sky.addColorStop(1,'#14080d'); ex.fillStyle = sky; ex.fillRect(0,0,512,256);
  ex.filter = 'blur(5px)'; ex.fillStyle = '#fff';
  [[70,45,34,70],[118,45,12,70],[330,60,22,48],[440,100,8,60]].forEach(r => ex.fillRect(...r));
  const env = new THREE.CanvasTexture(ec); env.mapping = THREE.EquirectangularReflectionMapping;
  // smooth teardrop profile
  const profile = new THREE.SplineCurve([[.001,-.66],[.07,-.62],[.25,-.49],[.43,-.22],[.52,.1],[.47,.39],[.31,.58],[.14,.66],[.001,.68]].map(p => new THREE.Vector2(...p))).getPoints(48);
  profile.forEach(p => p.x = Math.max(.001, p.x));
  const body = new THREE.LatheGeometry(profile, 64);

  for (let i = 0; i < 12; i++) {
    const col = cols[i%5], metal = i%5 === 4 || i%6 === 1;
    const skin = new THREE.MeshPhongMaterial({color:col, shininess:140, specular:0x666666, emissive:col, emissiveIntensity:.08,
      envMap:env, combine:metal ? THREE.MixOperation : THREE.AddOperation, reflectivity:metal ? .55 : .16});
    const g = new THREE.Group(), top = new THREE.Group(); g.add(top);
    top.add(new THREE.Mesh(body, skin));
    const knot = new THREE.Mesh(new THREE.ConeGeometry(.08,.11,16), skin); knot.position.y = -.7; top.add(knot);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:N}, () => new THREE.Vector3())),
      new THREE.LineBasicMaterial({color:0xf7e4e9, transparent:true, opacity:.55}));
    line.frustumCulled = false;
    const size = .85 + (i*7%5)*.12;
    g.userData = {top, line, col, popped:-99, size, vx:0, vy:0, spin:0, trail:0, fresh:true,
      x:(i%2 ? 1 : -1)*(3.3 + (i*5%7)*.42), z:-1 - (i%4)*1.3, start:(i*5%12)/12*15 - 8, lift:.28 + (i%4)*.09, phase:i*2.4};
    scene.add(g, line); balloons.push(g);
  }
  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();
  three = {renderer, scene, camera, cake, flames, balloons, parts, warm};
} catch (e) { $('scene').hidden = true; }

/* confetti */
const cx = $('confetti').getContext('2d'); let bits = [];
function party(){
  const c = $('confetti'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#98546d','#c27c92','#e7a9ba','#f7e4e9'];
  bits = Array.from({length: calm ? 40 : 220}, (_, i) => ({x:innerWidth/2, y:innerHeight*.7, vx:(Math.random()-.5)*18, vy:-Math.random()*20-4, a:Math.random()*6, c:cols[i%4]}));
}
let out = false, changed = -99, kick = -99, born = null;
const back = k => 1 + 2.7*Math.pow(k-1,3) + 1.7*Math.pow(k-1,2);
// tap the cake to make it jiggle
addEventListener('pointerdown', e => {
  if (!three || e.target.closest('button,.card,.peony,.secret,.song,.wish-modal,.secret-modal')) return;
  const ray = new THREE.Raycaster();
  ray.setFromCamera({x:e.clientX/innerWidth*2-1, y:1-e.clientY/innerHeight*2}, three.camera);
  const hit = three.balloons.find(b => b.visible && ray.intersectObject(b.userData.top.children[0]).length);
  if (hit) { hit.userData.popped = performance.now()/1000;
    const v = hit.position.clone().project(three.camera), c = $('confetti'), col = '#' + hit.userData.col.toString(16).padStart(6,'0');
    if (!bits.length) { c.width = innerWidth; c.height = innerHeight; }
    for (let i=0;i<36;i++){ const a=i/36*Math.PI*2, sp=4+Math.random()*7;
      bits.push({x:(v.x+1)/2*innerWidth, y:(1-v.y)/2*innerHeight, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-3, a, c:col}); }
    return; }
  if (ray.intersectObject(three.cake, true).some(h => h.object.isMesh)) kick = performance.now()/1000;
});
let wishTimer = null;
const wishModal = $('wishModal');
if (CONFIG.wishPhoto) $('wishImg').src = CONFIG.wishPhoto;
$('wishTitle').textContent = CONFIG.wishTitle || 'Make a wish!';
$('wishText').textContent = CONFIG.wishText || '';
function openWish(){
  clearTimeout(wishTimer);
  if (!CONFIG.wishPhoto) return;
  wishTimer = setTimeout(() => { wishModal.hidden = false; }, calm ? 0 : 650);
}
function closeWish(){
  clearTimeout(wishTimer);
  wishModal.hidden = true;
}
$('closeWish').onclick = closeWish;
wishModal.onclick = e => { if (e.target === wishModal) closeWish(); };
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!wishModal.hidden) closeWish();
  if (!$('secretModal').hidden) closeSecret();
});

/* secret surprise love letter & love sparks */
const secretModal = $('secretModal'), secretBtn = $('secretBtn');
$('secretLabel').textContent = CONFIG.secretTitle || 'Secret Surprise';
$('secretModalTitle').textContent = CONFIG.secretTitle || 'Secret Surprise';
$('secretLetterText').textContent = CONFIG.secretLetter || '';

const spCv = $('sparks'), spCtx = spCv.getContext('2d');
let sparks = [], sparkRaf = null;
function drawSparkHeart(x, y, s, a, col, alpha) {
  spCtx.save();
  spCtx.globalAlpha = Math.max(0, alpha);
  spCtx.translate(x, y);
  spCtx.rotate(a);
  spCtx.scale(s, s);
  spCtx.fillStyle = col;
  spCtx.shadowColor = col;
  spCtx.shadowBlur = 12;
  spCtx.beginPath();
  spCtx.moveTo(0, 6);
  spCtx.bezierCurveTo(-12, -2, -7, -11, 0, -4);
  spCtx.bezierCurveTo(7, -11, 12, -2, 0, 6);
  spCtx.closePath();
  spCtx.fill();
  spCtx.restore();
}
function drawSparkStar(x, y, s, a, col, alpha) {
  spCtx.save();
  spCtx.globalAlpha = Math.max(0, alpha);
  spCtx.translate(x, y);
  spCtx.rotate(a);
  spCtx.fillStyle = col;
  spCtx.shadowColor = col;
  spCtx.shadowBlur = 10;
  spCtx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = i * Math.PI / 4, r = i % 2 ? s * .3 : s;
    spCtx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
  }
  spCtx.closePath();
  spCtx.fill();
  spCtx.restore();
}
function drawSparkGlyph(x, y, glyph, s, a, col, alpha) {
  spCtx.save();
  spCtx.globalAlpha = Math.max(0, alpha);
  spCtx.translate(x, y);
  spCtx.rotate(a);
  spCtx.font = `700 ${Math.round(s)}px Georgia, serif`;
  spCtx.textAlign = 'center';
  spCtx.textBaseline = 'middle';
  spCtx.fillStyle = col;
  spCtx.shadowColor = col;
  spCtx.shadowBlur = 12;
  spCtx.fillText(glyph, 0, 0);
  spCtx.restore();
}
function runSparks() {
  if (!sparks.length) { spCtx.clearRect(0, 0, spCv.width, spCv.height); sparkRaf = null; return; }
  spCtx.clearRect(0, 0, spCv.width, spCv.height);
  sparks.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vx *= .985; p.vy += p.g; p.a += p.va; p.life -= p.decay;
    if (p.kind === 'heart') drawSparkHeart(p.x, p.y, p.s, p.a, p.c, p.life);
    else if (p.kind === 'star') drawSparkStar(p.x, p.y, p.s, p.a, p.c, p.life);
    else if (p.kind === 'note') drawSparkGlyph(p.x, p.y, p.gChar, p.s, p.a, p.c, p.life);
    else {
      spCtx.save();
      spCtx.globalAlpha = Math.max(0, p.life);
      spCtx.fillStyle = p.c;
      spCtx.shadowColor = p.c;
      spCtx.shadowBlur = 8;
      spCtx.beginPath();
      spCtx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
      spCtx.fill();
      spCtx.restore();
    }
  });
  sparks = sparks.filter(p => p.life > 0);
  sparkRaf = requestAnimationFrame(runSparks);
}
function burstLoveSparks(ox, oy) {
  spCv.width = innerWidth; spCv.height = innerHeight;
  const cols = ['#ff5f92', '#ff8fb3', '#ffd470', '#fff0f5', '#e7a9ba', '#ff3e78'];
  const count = calm ? 24 : 95;
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (calm ? 1.5 : 3) + Math.random() * (calm ? 3 : 10.5);
    const kind = i % 3 === 0 ? 'heart' : (i % 3 === 1 ? 'star' : 'dot');
    sparks.push({
      x: ox, y: oy, kind,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - (kind === 'heart' ? 3.2 : 1.5),
      g: kind === 'heart' ? .04 : .08,
      s: kind === 'heart' ? .8 + Math.random() * .95 : (kind === 'star' ? 4 + Math.random() * 6 : 2 + Math.random() * 2.5),
      a: Math.random() * 6.28,
      va: (Math.random() - .5) * .09,
      c: cols[i % cols.length],
      life: 1,
      decay: .007 + Math.random() * .01
    });
  }
  if (!sparkRaf) sparkRaf = requestAnimationFrame(runSparks);
}
function openSecret() {
  const r = secretBtn.getBoundingClientRect();
  burstLoveSparks(r.left + r.width / 2, r.top + r.height / 2);
  if (!calm) setTimeout(() => burstLoveSparks(innerWidth / 2, innerHeight / 2), 220);
  secretModal.hidden = false;
  secretBtn.setAttribute('aria-expanded', 'true');
}
function closeSecret() {
  secretModal.hidden = true;
  secretBtn.setAttribute('aria-expanded', 'false');
}
secretBtn.onclick = openSecret;
$('closeSecret').onclick = closeSecret;
secretModal.onclick = e => { if (e.target === secretModal) closeSecret(); };

/* final slide: special song & music symbol sparks */
const songBox = $('songBox'), songBtn = $('songBtn'), songAudio = $('songAudio'), songStatus = $('songStatus');
$('songTitle').textContent = CONFIG.songTitle || 'Our Special Song';
$('songSubtitle').textContent = CONFIG.songSubtitle || 'A melody that always reminds me of you';
if (CONFIG.songSrc) songAudio.src = CONFIG.songSrc;

function burstMusicSparks(ox, oy, count = 48) {
  spCv.width = innerWidth; spCv.height = innerHeight;
  const glyphs = ['♪', '♫', '♬', '♩', '♪', '♫', '♡'];
  const cols = ['#ffd470', '#ff8fb3', '#fff0f5', '#e7a9ba', '#ffb8d0'];
  const total = calm ? Math.min(12, count) : count;
  for (let i = 0; i < total; i++) {
    const ang = -Math.PI * .9 + Math.random() * Math.PI * 1.8 - Math.PI * .5;
    const spd = (calm ? 1.2 : 2.2) + Math.random() * (calm ? 2.5 : 8.5);
    const isNote = i % 3 !== 2;
    sparks.push({
      x: ox, y: oy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - (isNote ? 2.6 : 1.2),
      g: isNote ? .03 : .07,
      kind: isNote ? 'note' : 'star',
      gChar: glyphs[i % glyphs.length],
      s: isNote ? 18 + Math.random() * 18 : 4 + Math.random() * 5,
      a: (Math.random() - .5) * .6,
      va: (Math.random() - .5) * .04,
      c: cols[i % cols.length],
      life: 1,
      decay: .006 + Math.random() * .009
    });
  }
  if (!sparkRaf) sparkRaf = requestAnimationFrame(runSparks);
}

// Gentle built-in music-box birthday lullaby (used when CONFIG.songSrc is empty)
let mbCtx = null, mbTimer = null, mbStep = 0, songPlaying = false, ambientNoteTimer = null;
const MB_MELODY = [
  [261.63, .5], [261.63, .5], [293.66, 1], [261.63, 1], [349.23, 1], [329.63, 2],
  [261.63, .5], [261.63, .5], [293.66, 1], [261.63, 1], [392.00, 1], [349.23, 2],
  [261.63, .5], [261.63, .5], [523.25, 1], [440.00, 1], [349.23, 1], [329.63, 1], [293.66, 2],
  [466.16, .5], [466.16, .5], [440.00, 1], [349.23, 1], [392.00, 1], [349.23, 2.5]
];
const MB_BASS = { 0: 174.61, 6: 130.81, 12: 174.61, 18: 233.08, 22: 130.81, 23: 174.61 };
function playChime(freq, dur, vol = .12, type = 'sine') {
  if (!mbCtx) return;
  const now = mbCtx.currentTime;
  const osc = mbCtx.createOscillator(), osc2 = mbCtx.createOscillator();
  const gain = mbCtx.createGain(), lp = mbCtx.createBiquadFilter();
  osc.type = type; osc.frequency.setValueAtTime(freq, now);
  osc2.type = 'triangle'; osc2.frequency.setValueAtTime(freq * 2, now);
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(2200, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + .025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(.45, dur * 1.15));
  const subG = mbCtx.createGain(); subG.gain.value = .18;
  osc.connect(lp); osc2.connect(subG); subG.connect(lp);
  lp.connect(gain); gain.connect(mbCtx.destination);
  osc.start(now); osc2.start(now);
  osc.stop(now + dur * 1.3 + .2); osc2.stop(now + dur * 1.3 + .2);
}
function nextNote() {
  if (!songPlaying || !mbCtx) return;
  const [freq, beats] = MB_MELODY[mbStep % MB_MELODY.length];
  const sec = beats * .52;
  playChime(freq, sec, .13, 'sine');
  const bass = MB_BASS[mbStep % MB_MELODY.length];
  if (bass) playChime(bass, sec * 3.2, .055, 'triangle');
  mbStep++;
  mbTimer = setTimeout(nextNote, sec * 1000);
}
function setSongUI(playing) {
  songPlaying = playing;
  songBox.classList.toggle('playing', playing);
  songBtn.textContent = playing ? '❚❚ Pause song' : '♪ Play song';
  songBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  songStatus.textContent = playing ? 'Playing for you ♪ · Love you to infinity ❤️' : 'Thanks & Love you to infinity ❤️🤍😘';
  clearInterval(ambientNoteTimer);
  if (playing && !calm) {
    ambientNoteTimer = setInterval(() => {
      const r = songBtn.getBoundingClientRect();
      burstMusicSparks(r.left + r.width / 2, r.top + r.height / 2, 7);
    }, 1150);
  }
}
/* continuous background music (auto-pauses while the special song plays) */
const bgAudio = $('bgAudio'), bgToggle = $('bgToggle');
let bgMuted = false, bgStarted = false;
if (CONFIG.bgSongSrc) {
  bgAudio.src = CONFIG.bgSongSrc;
  bgAudio.volume = 0.65;
  bgAudio.loop = true;
}
function updateBgUI() {
  if (!bgToggle) return;
  const active = CONFIG.bgSongSrc && !bgMuted && !bgAudio.paused;
  bgToggle.classList.toggle('playing', active);
  bgToggle.classList.toggle('muted', bgMuted);
  bgToggle.setAttribute('aria-pressed', active ? 'true' : 'false');
}
function tryPlayBg() {
  if (!CONFIG.bgSongSrc || bgMuted || songPlaying) return;
  bgAudio.play().then(() => {
    bgStarted = true;
    removeBgUnlocks();
    updateBgUI();
  }).catch(() => {
    updateBgUI();
  });
}
function onFirstGesture(e) {
  if (e && e.target && e.target.closest && e.target.closest('#songBtn,#bgToggle')) {
    removeBgUnlocks();
    return;
  }
  tryPlayBg();
}
function removeBgUnlocks() {
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(ev => removeEventListener(ev, onFirstGesture, true));
}
if (CONFIG.bgSongSrc) {
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(ev => addEventListener(ev, onFirstGesture, true));
  tryPlayBg();
} else if (bgToggle) {
  bgToggle.hidden = true;
}
bgAudio.addEventListener('play', updateBgUI);
bgAudio.addEventListener('pause', updateBgUI);
if (bgToggle) {
  bgToggle.onclick = () => {
    bgMuted = !bgMuted;
    if (bgMuted) {
      bgAudio.pause();
    } else {
      if (songPlaying) {
        setSongUI(false);
        clearTimeout(mbTimer);
        if (CONFIG.songSrc) songAudio.pause();
      }
      tryPlayBg();
    }
    updateBgUI();
  };
}

songBtn.onclick = async () => {
  const r = songBtn.getBoundingClientRect();
  if (!songPlaying) {
    removeBgUnlocks();
    bgAudio.pause();
    updateBgUI();
    burstMusicSparks(r.left + r.width / 2, r.top + r.height / 2, 56);
    if (CONFIG.songSrc) {
      try {
        await songAudio.play();
        setSongUI(true);
      } catch (e) {
        songStatus.textContent = 'Could not play the audio file — check CONFIG.songSrc.';
      }
    } else {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!mbCtx) mbCtx = new AC();
      await mbCtx.resume();
      setSongUI(true);
      nextNote();
    }
  } else {
    setSongUI(false);
    clearTimeout(mbTimer);
    if (CONFIG.songSrc) songAudio.pause();
    tryPlayBg();
  }
};

$('blow').onclick = () => {
  out = !out;
  changed = performance.now()/1000; kick = changed;
  $('endTitle').textContent = out ? 'Wish locked in!' : 'Make a wish';
  $('blow').textContent = out ? 'Light them again' : 'Or tap to blow';
  if (out) { party(); openWish(); } else { closeWish(); }
};

/* blow out the candles with the microphone */
let wind = 0, listening = false;
const say = text => $('micStatus').textContent = text;
$('mic').onclick = async () => {
  if (listening) return;
  if (out) $('blow').onclick();                       // relight first
  const AC = window.AudioContext || window.webkitAudioContext;
  const audio = AC && new AC(); let stream;
  listening = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:false}});
    await audio.resume();
  } catch (e) {
    listening = false; if (audio) audio.close();
    say("Mic isn't available here — granted your wish anyway!");
    if (!out) $('blow').onclick();
    return;
  }
  const an = audio.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = .3;
  audio.createMediaStreamSource(stream).connect(an);
  const wave = new Float32Array(an.fftSize), freq = new Uint8Array(an.frequencyBinCount);
  const lowBins = Math.ceil(600 / (audio.sampleRate / an.fftSize));
  const began = performance.now(); let last = began, held = 0, room = 0, samples = 0;
  say('Get ready…');
  const stop = text => { listening = false; wind = 0; stream.getTracks().forEach(t => t.stop()); audio.close(); say(text); };
  (function hear(){
    const now = performance.now(), dt = Math.min(.1, (now - last)/1000); last = now;
    an.getFloatTimeDomainData(wave); an.getByteFrequencyData(freq);
    const loud = Math.sqrt(wave.reduce((a, v) => a + v*v, 0) / wave.length);
    let low = 0; for (let i=1;i<=lowBins;i++) low += freq[i]; low /= lowBins*255;
    if (now - began < 600) { room += loud; samples++; return requestAnimationFrame(hear); }
    const limit = Math.min(.25, Math.max(.07, room/(samples||1)*3));   // adapts to a noisy room
    const blowing = loud > limit && low > .45;                          // a blow is loud, low rumble
    say('Now blow into your mic!');
    held = blowing ? held + dt : Math.max(0, held - dt*2);
    wind += ((blowing ? Math.min(1, loud*4) : 0) - wind) * .25;
    if (out) return stop('');
    if (held > .5) { $('blow').onclick(); return stop(''); }
    if (now - began > 15000) { stop("Didn't catch that — granted your wish anyway!"); if (!out) $('blow').onclick(); return; }
    requestAnimationFrame(hear);
  })();
};

/* scroll-driven animation */
const clamp = v => Math.max(0, Math.min(1, v));
const words = [...$('message').querySelectorAll('span')];
const bands = [...document.querySelectorAll('.band div')];
let smooth = 0, mx = 0, prevT = 0, prevY = scrollY;
const ptr = {x:9, y:9};
const point = e => { ptr.x = e.clientX/innerWidth*2 - 1; ptr.y = 1 - e.clientY/innerHeight*2; };
addEventListener('pointermove', point); addEventListener('pointerdown', point);
['pointerup','pointercancel'].forEach(n => addEventListener(n, e => { if (e.pointerType !== 'mouse') ptr.x = ptr.y = 9; }));
addEventListener('pointermove', e => mx = e.clientX/innerWidth - .5);
function frame(t){
  t /= 1000;
  const total = document.documentElement.scrollHeight - innerHeight;
  smooth += (scrollY - smooth) * (calm ? 1 : .09);
  const p = clamp(smooth / (total || 1));
  if (!calm) bands.forEach(d => { const s = +d.dataset.speed; d.style.transform = `translateX(${s < 0 ? smooth*s % 1500 : -1500 + smooth*s % 1500}px)`; });
  const m = $('message').getBoundingClientRect();
  const read = clamp((innerHeight*.85 - m.top) / (m.height + innerHeight*.35));
  words.forEach((w, i) => w.classList.toggle('on', i < read*words.length));
  if (!calm) {
    const tr = $('track').getBoundingClientRect();
    const q = clamp(-tr.top / (tr.height - innerHeight));
    $('row').style.transform = `translateX(${-q * Math.max(0, $('row').offsetWidth - innerWidth)}px)`;
    if ($('trackBar')) $('trackBar').style.width = (q * 100) + '%';
  }
  if (three) {
    const {cake, camera, balloons, flames, renderer, scene} = three;
    const wide = camera.aspect > 1;
    const intro = clamp(smooth / innerHeight);              // hero -> message
    const endTop = $('end').offsetTop;
    const fin = clamp((smooth - (endTop - innerHeight*1.1)) / (innerHeight*1.1)); // finale
    const side = intro * (1 - fin);
    const base = wide ? .72 : .56;
    cake.scale.setScalar(base * (1 - side*.2 + fin*.12));
    cake.position.x = side * (wide ? 3.1 : .8);
    cake.position.y = -.4 - side*(wide ? 0 : 2.2) + fin*(wide ? .2 : 1);
    cake.rotation.y = p*Math.PI*1.5 + (calm ? 0 : t*.14);
    cake.rotation.x = Math.sin(intro*Math.PI)*.08;
    const arrive = clamp((smooth/innerHeight - .15) / .7);
    cake.visible = arrive > 0;
    cake.position.y -= (1 - arrive) * 7;
    if (born === null && arrive > .25) born = t;
    const age = calm ? 99 : born === null ? 0 : t - born;
    three.parts.forEach(g => { const u = g.userData, k = clamp((age - u.delay) / .7);
      g.visible = k > 0;
      const e = 1 - Math.pow(1-k, 4);                          // glide in and settle, no bounce
      if (u.pop) { g.scale.setScalar(Math.max(.001, e)); return; }
      g.position.y = u.y + (1-e)*1.4;
      g.scale.setScalar(.85 + .15*e); });
    const since = t - kick;                                    // jelly wobble
    if (!calm && since >= 0 && since < 1.6) { const w = Math.sin(since*12) * Math.exp(-since*4) * .06;
      cake.scale.x *= 1+w; cake.scale.z *= 1+w; cake.scale.y *= 1-w; cake.rotation.z = w*.25; } else cake.rotation.z = 0;
    let light = 0;
    flames.forEach(({f, smoke, delay}, i) => {
      const gone = t - changed - i*.12;                        // candles go out one by one
      let size = back(clamp((age - delay)/.4));
      if (out) size *= 1 - clamp(gone/.3);
      const flick = calm ? 0 : Math.sin(t*7+i*2)*.05 + Math.sin(t*11+i*5)*.025;
      f.visible = size > .02; light += Math.max(0,size);
      f.scale.set(size*(1-flick*.4), size*(1.15+flick), size*(1-flick*.4));
      f.rotation.z = wind*(.9 + Math.sin(t*31+i)*.25) + (calm ? 0 : Math.sin(t*3+i*3)*.05) + (out ? clamp(gone/.2)*1.1 : 0);
      smoke.forEach((m, j) => { const q = (gone - .25 - j*.18) / 1.8;
        m.visible = out && q > 0 && q < 1; if (!m.visible) return;
        m.position.set(Math.sin(q*6+i+j)*.18*q, .85+q*1.5, 0); m.scale.setScalar(.15+q*.55); m.material.opacity = (1-q)*.55; });
    });
    three.warm.intensity = light/5 * (.8 + (calm ? 0 : Math.sin(t*5)*.04));
    const dt = Math.min(.033, Math.max(.001, t - prevT)); prevT = t;
    const scrolled = scrollY - prevY; prevY = scrollY;
    const halfH = Math.tan(camera.fov*Math.PI/360);
    balloons.forEach((b, i) => { const u = b.userData, T = calm ? 0 : t;
      if (u.fresh) { b.position.set(u.x*(wide ? 1 : .45), calm ? u.start*.6 : u.start - 2.5, u.z); u.vx = u.vy = 0; u.fresh = false; }
      const gone = t - u.popped;
      if (gone < 2) { b.visible = u.line.visible = false; u.wasPopped = true; return; }
      if (u.wasPopped) { u.wasPopped = false; b.position.y = -10; u.vy = 2; }   // a new one floats up
      b.visible = u.line.visible = !(scrollY < innerHeight*.5 && i % 3);   // only a few over the photo
      if (!calm) {
        const homeX = u.x*(wide ? 1.15 : .62) + Math.sin(T*.45 + u.phase)*.55 + Math.sin(T*1.1 + u.phase*2)*.15;
        u.vx += (homeX - b.position.x)*1.6*dt;                       // loose pull back to its lane
        u.vy += (u.lift - u.vy)*1.4*dt + Math.max(-60, Math.min(60, scrolled))*.012;
        // dodge the pointer
        const dist = camera.position.z - u.z;
        const px = ptr.x*halfH*camera.aspect*dist, py = ptr.y*halfH*dist + camera.position.y - camera.position.y/camera.position.z*dist;
        const dx = b.position.x - px, dy = b.position.y - py, d = Math.hypot(dx, dy);
        if (d < 1.6 && d > .01) { const push = (1.6 - d)*14*dt; u.vx += dx/d*push; u.vy += dy/d*push; u.spin += dx/d*push*.4; }
        u.vx *= Math.exp(-.9*dt); b.position.x += u.vx*dt; b.position.y += u.vy*dt;
        if (b.position.y > 9) b.position.y = -9;
        if (b.position.y < -13) b.position.y = -13;
        u.spin += (-u.vx*.22 - b.rotation.z)*12*dt; u.spin *= Math.exp(-2.2*dt);   // swinging tilt
        b.rotation.z += u.spin*dt;
        u.top.rotation.y += dt*(.15 + u.vx*.4);
      }
      const wob = calm ? 0 : Math.sin(T*2.1 + u.phase)*.012 + Math.min(.08, Math.abs(u.vy - u.lift)*.025);
      const shrink = wide ? 1 : .75; u.top.scale.set(shrink*u.size*(1-wob*.5), shrink*u.size*(1+wob), shrink*u.size*(1-wob*.5));
      // calm ribbon: hangs straight, with one soft curve that trails the drift
      const reach = .74*u.size*shrink, kx = b.position.x + Math.sin(b.rotation.z)*reach, ky = b.position.y - Math.cos(b.rotation.z)*reach;
      u.trail += (Math.max(-.35, Math.min(.35, -u.vx*.35)) - u.trail) * Math.min(1, dt*2);
      const v = u.line.geometry.attributes.position, len = 1.5*u.size;
      for (let j=0;j<N;j++){ const k = j/(N-1);
        v.setXYZ(j, kx + u.trail*k*k + Math.sin(k*3.1416)*Math.sin(T*.9 + u.phase)*.07, ky - k*len, u.z); }
      v.needsUpdate = true; });
    // fade the cake and balloons out before a solid chapter could slice through them
    const share = id => { const r = $(id).getBoundingClientRect(); return clamp((Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / innerHeight); };
    $('scene').style.opacity = clamp(1 - Math.max(share('track'), share('peony'), share('secret'), share('song'))*2.5);
    renderer.render(scene, camera);
  }
  if (bits.length) {
    cx.clearRect(0, 0, cx.canvas.width, cx.canvas.height);
    bits.forEach(b => { b.vy += .4; b.vx *= .98; b.vy *= .98; b.x += b.vx; b.y += b.vy; b.a += .2;
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.fillRect(-5, -3, 10, 6*Math.abs(Math.sin(b.a))+1); cx.restore(); });
    bits = bits.filter(b => b.y < innerHeight + 20);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

