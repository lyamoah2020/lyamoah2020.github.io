// The cut: each layer is sliced on a diagonal and the two halves slide apart to show the next one.
// To add a finished film: add a <video> and a .bar in index.html, then a line in LAYERS.
{
  const stage = document.querySelector('.stage'), pin = stage.querySelector('.pin');
  const cv = pin.querySelector('canvas'), cx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const vid = id => document.getElementById(id);
  const pic = src => { const i = new Image(); i.src = src; return i; };
  const mark = pic('i/runback-mark.png');

  const LAYERS = [
    { kind: 'name' },
    { kind: 'film', video: vid('v-runback'), poster: pic('i/runback-loop.jpg'), mark },
    { kind: 'film', video: vid('v-dryrun'), poster: pic('i/dry-run-loop.jpg'), text: 'DRY RUN' },
    { kind: 'film', video: vid('v-firstprint'), poster: pic('i/first-print-loop.jpg'), mark: pic('i/first-print-mark.png'), strip: '#0f0f12' }
  ];
  const nav = pin.querySelector('.nav');
  const bars = [...pin.querySelectorAll('.bar')];
  let held = 0;

  // The films always move. If a device refuses to play video (an iPhone in Low Power Mode does),
  // the same six seconds run from still frames in fr/ until a tap lets the video start.
  const COUNT = 72, FPS = 12;
  LAYERS.forEach(L => { if (L.video) { L.video.muted = true; L.dir = 'fr/' + L.video.getAttribute('src').replace(/^m\/|-loop\.mp4$/g, '') + '/'; L.last = -1; L.wait = 0; } });
  function start1(L) {
    if (!L.video.paused || L.asking) return;
    L.asking = true;
    const p = L.video.play();
    if (p) p.then(() => { L.asking = false; }, e => { if (e.name === 'NotAllowedError') { L.no = true; frames(L); } else L.asking = false; });
    else L.asking = false;
  }
  function frames(L) {
    if (L.pics) return;
    L.pics = Array.from({ length: COUNT }, (_, k) => pic(L.dir + String(k + 1).padStart(2, '0') + '.webp'));
  }
  // Called each frame for a film on screen: notices a video that says it is playing but is stuck.
  function watch(L, now) {
    const v = L.video;
    if (v.currentTime !== L.last) { L.last = v.currentTime; L.wait = now; L.moving = !v.paused; return; }
    if (now - L.wait > 1800) { L.moving = false; if (!held) frames(L); }
  }
  function source(L) {
    const v = L.video;
    if (L.pics && !L.moving) {
      const k = Math.floor((held || performance.now()) / 1000 * FPS) % COUNT;
      for (let b = 0; b < COUNT; b++) { const i = L.pics[(k - b + COUNT) % COUNT]; if (i.complete && i.naturalWidth) return i; }
    }
    return v.readyState >= 2 && v.videoWidth ? v : L.poster;
  }
  const wide = s => s.videoWidth || s.naturalWidth, high = s => s.videoHeight || s.naturalHeight;
  const nudge = () => LAYERS.forEach(L => { if (L.video) { L.no = false; L.asking = false; } });
  ['pointerup', 'touchend', 'keydown'].forEach(e => addEventListener(e, nudge, { passive: true }));
  document.addEventListener('visibilitychange', nudge);
  if (still.matches) document.querySelectorAll('.bar:not(.dark) .go').forEach(g => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hold'; b.textContent = 'Pause film'; g.append(b);
    b.addEventListener('click', () => {
      held = held ? 0 : performance.now();
      document.querySelectorAll('.hold').forEach(x => { x.textContent = held ? 'Play film' : 'Pause film'; });
    });
  });
  const ANG = -13 * Math.PI / 180;
  let W = 0, H = 0, D = 1, P = 20, at = 0, born = 0, seen = true;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const inOut = t => t < .5 ? 8 * t ** 4 : 1 - ((-2 * t + 2) ** 4) / 2;

  function size() {
    const r = pin.getBoundingClientRect();
    W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 2, 2600 / W);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    P = parseFloat(getComputedStyle(bars[0]).paddingLeft);
  }
  function fitText(font, txt, width) {
    cx.font = font.replace('$', '100px');
    return 100 * width / cx.measureText(txt).width;
  }
  function cover(src, w, h, zoom) {
    const s = Math.max(W / w, H / h) * zoom;
    cx.drawImage(src, (W - w * s) / 2, (H - h * s) / 2, w * s, h * s);
  }
  // Flat-colour films keep their colours clean: the picture fits above a solid strip that holds the title.
  function paintStrip(L, zoom) {
    const src = source(L), w = wide(src), h = high(src);
    const tw = Math.max(W * .3, Math.min(W - P * 2, 250)), th = L.mark.naturalWidth ? tw * L.mark.naturalHeight / L.mark.naturalWidth : 0;
    const low = W < 760 ? 188 : 108, box = H - low - th - 28;
    cx.fillStyle = L.strip; cx.fillRect(-W, -H, W * 3, H * 3);
    if (w) {
      const s = Math.max(W / w, box / h) * zoom;
      cx.save(); cx.beginPath(); cx.rect(-W, -H, W * 3, H + box); cx.clip();
      cx.drawImage(src, (W - w * s) / 2, (box - h * s) * .36, w * s, h * s);
      cx.restore();
    }
    const sky = cx.createLinearGradient(0, 0, 0, 90);
    sky.addColorStop(0, 'rgba(0,0,0,.45)'); sky.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = sky; cx.fillRect(-W, 0, W * 3, 90);
    if (th) cx.drawImage(L.mark, P, H - low - th, tw, th);
  }
  function paint(L, zoom) {
    if (L.strip) return paintStrip(L, zoom);
    if (L.kind === 'name') {
      cx.fillStyle = '#fff'; cx.fillRect(-W, -H, W * 3, H * 3);
      cx.fillStyle = '#0a0a0a'; cx.textBaseline = 'alphabetic';
      const f = '$ "SG Wide"', gap = P + W * .03, w = W - gap * 2;
      cx.letterSpacing = '0px';
      let a = fitText(f, 'Lawrence', w), b = fitText(f, 'Yamoah', w);
      const tall = (H - 210) / ((a + b) * .86);
      if (tall < 1) { a *= tall; b *= tall; }
      const total = a * .74 + b * .78, top = Math.max(72, (H - 70 - total) / 2 + 10);
      cx.font = f.replace('$', a + 'px'); cx.textAlign = 'left';
      cx.fillText('Lawrence', gap - a * .05, top + a * .72);
      cx.font = f.replace('$', b + 'px'); cx.textAlign = 'right';
      cx.fillText('Yamoah', W - gap + b * .02, top + a * .74 + b * .76);
      return;
    }
    if (L.kind === 'card') {
      cx.fillStyle = '#ee3b12'; cx.fillRect(-W, -H, W * 3, H * 3);
      cx.fillStyle = '#0a0a0a'; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
      const s = Math.min(fitText('$ "SG Wide"', L.text, W - P * 2), H * .62);
      cx.font = s + 'px "SG Wide"';
      cx.fillText(L.text, P - s * .05, H - base());
      return;
    }
    const src = source(L);
    cx.fillStyle = '#000'; cx.fillRect(-W, -H, W * 3, H * 3);
    if (wide(src)) cover(src, wide(src), high(src), zoom);
    const sky = cx.createLinearGradient(0, 0, 0, 110);
    sky.addColorStop(0, 'rgba(0,0,0,.6)'); sky.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = sky; cx.fillRect(-W, 0, W * 3, 110);
    const g = cx.createLinearGradient(0, H * .45, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.78)');
    cx.fillStyle = g; cx.fillRect(-W, H * .45, W * 3, H);
    const tw = Math.min(W - P * 2, Math.max(W * .62, 340));
    if (L.mark && L.mark.naturalWidth) {
      const h = tw * L.mark.naturalHeight / L.mark.naturalWidth;
      cx.drawImage(L.mark, P, H - base() - h, tw, h);
    } else if (L.text) {
      cx.fillStyle = '#fff'; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
      const s = Math.min(fitText('italic 900 $ "DR"', L.text, tw), H * .5);
      cx.font = 'italic 900 ' + s + 'px "DR"';
      cx.fillText(L.text, P - s * .02, H - base());
    }
  }
  const base = () => W < 760 ? 196 : 128;

  // t: 0 closed, 1 gone. The slip along the blade comes first, then the halves open.
  function cut(top, t) {
    const a = clamp(t / .16), b = inOut(clamp((t - .16) / .84));
    const slip = W * (.028 * a + .22 * b), open = Math.min(H, W * .72) * .062 * a + (H * .55 + W * .16) * b;
    const c = Math.cos(ANG), s = Math.sin(ANG), R = W + H;
    for (const d of [-1, 1]) {
      cx.save();
      cx.translate(c * slip * d - s * open * d, s * slip * d + c * open * d);
      cx.beginPath();
      cx.translate(W / 2, H * .47); cx.rotate(ANG);
      cx.rect(-R, d < 0 ? -R : 0, R * 2, R);
      cx.rotate(-ANG); cx.translate(-W / 2, -H * .47);
      cx.clip();
      paint(top, 1.012 + 2.5 * slip / W);
      cx.restore();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!seen || !born) return;
    const n = LAYERS.length - 1;
    if (!(stage.offsetHeight > pin.offsetHeight)) return;
    const goal = clamp(-stage.getBoundingClientRect().top / (stage.offsetHeight - pin.offsetHeight)) * n;
    at = still.matches ? goal : at + (goal - at) * .16;
    if (Math.abs(goal - at) < .0004) at = goal;

    const i = Math.min(n, Math.floor(at)), f = at - i;
    let t = clamp((f - .16) / .74);
    if (i === 0) t = clamp(f / .9);
    cx.setTransform(D, 0, 0, D, 0, 0);
    if (t > 0 && i < n) {
      paint(LAYERS[i + 1], 1.14 - .14 * inOut(clamp(t)));
      if (t < 1) cut(LAYERS[i], t);
    } else paint(LAYERS[i], 1);

    const live = t > .55 ? i + 1 : i;
    LAYERS.forEach((L, k) => {
      if (!L.video) return;
      const on = k === i || (k === i + 1 && t > 0);
      if (on && !held) { if (!L.no) start1(L); if (!L.on) L.wait = now; watch(L, now); }
      else if (!L.video.paused) L.video.pause();
      L.on = on;
    });
    nav.classList.toggle('dark', LAYERS[live].kind !== 'film');
    bars.forEach((b, k) => {
      const e = k === live ? clamp(k === i ? 1 - t * (k ? 5 : 2.6) + (k ? 0 : .42) : (t - .72) / .2) : 0;
      b.style.opacity = e; b.style.visibility = e > .02 ? 'visible' : 'hidden';
    });
  }

  new ResizeObserver(size).observe(pin);
  new IntersectionObserver(e => {
    seen = e[0].isIntersecting;
    if (!seen) LAYERS.forEach(L => L.video && L.video.pause());
  }).observe(stage);
  size();
  const start = () => { if (!born) born = performance.now(); };
  Promise.all(['40px "SG Wide"', 'italic 900 40px "DR"'].map(f => document.fonts.load(f, 'LYa'))).then(start, start);
  setTimeout(start, 2500);
  requestAnimationFrame(frame);

  document.querySelectorAll('a[data-stop]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const run = stage.offsetHeight - pin.offsetHeight;
    scrollTo({ top: stage.offsetTop + run * a.dataset.stop / (LAYERS.length - 1), behavior: still.matches ? 'auto' : 'smooth' });
  }));
}
