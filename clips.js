// Gametime and music clips: muted while on screen, one at a time with sound when selected.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = [...document.querySelectorAll('.clips video')];
  const quiet = v => {
    v.muted = true;
    const b = v.closest('button');
    if (b) { b.setAttribute('aria-pressed', 'false'); b.querySelector('span').textContent = 'Sound on'; }
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { if (!still) e.target.play().catch(() => {}); }
    else { e.target.pause(); quiet(e.target); }
  }), { threshold: .2 });
  all.forEach(v => io.observe(v));
  document.querySelectorAll('.clips button').forEach(b => b.addEventListener('click', () => {
    const v = b.querySelector('video'), on = v.muted;
    all.forEach(quiet);
    if (!on) { if (still) v.pause(); return; }
    v.muted = false; v.currentTime = 0; v.play().catch(() => {});
    b.setAttribute('aria-pressed', 'true'); b.querySelector('span').textContent = 'Sound off';
  }));
}
