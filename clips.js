// Gametime and music clips sit still until you point at one. On touch screens the clip nearest the middle plays.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const figs = [...document.querySelectorAll('.clips figure')];
  const parts = f => [f.querySelector('video'), f.querySelector('button')];
  const label = (b, on) => { if (!b) return; b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? 'Sound off' : 'Sound on'; };
  let live = null;

  function rest(f) { const [v, b] = parts(f); v.pause(); v.muted = true; label(b, false); f.classList.remove('live'); }
  function wake(f) {
    if (f === live) return;
    if (live) rest(live);
    live = f;
    if (!f) return;
    f.classList.add('live');
    if (!still) parts(f)[0].play().catch(() => {});
  }
  const loud = () => live && !parts(live)[0].muted;
  const seen = f => { const r = f.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

  figs.forEach(f => {
    const [v, b] = parts(f);
    if (hover) {
      f.addEventListener('pointerenter', () => wake(f));
      f.addEventListener('pointerleave', () => { if (live === f && v.muted) wake(null); });
      if (b) { b.addEventListener('focus', () => wake(f)); b.addEventListener('blur', () => { if (live === f && v.muted) wake(null); }); }
    }
    if (b) b.addEventListener('click', () => {
      const on = v.muted;
      wake(f);
      if (!on) { v.muted = true; label(b, false); if (still) v.pause(); return; }
      v.muted = false; v.currentTime = 0; v.play().catch(() => {}); label(b, true);
    });
  });

  let queued = false;
  function settle() {
    queued = false;
    if (live && !seen(live)) wake(null);
    if (hover || loud()) return;
    const mid = innerHeight * .45, mx = innerWidth * .4;
    let best = null, d = innerHeight * .4;
    figs.forEach(f => {
      const r = parts(f)[0].getBoundingClientRect();
      const k = Math.abs((r.top + r.bottom) / 2 - mid) + Math.abs((r.left + r.right) / 2 - mx) * .02;
      if (k < d) { d = k; best = f; }
    });
    wake(best);
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(settle); } }, { passive: true });
  settle();
}
