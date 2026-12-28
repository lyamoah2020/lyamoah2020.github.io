// Case study pages: comparison sliders, and clips that only play while they are on screen.
{
  document.querySelectorAll('.cmp').forEach(c => {
    const r = c.querySelector('input');
    const set = () => c.style.setProperty('--x', (-9 + r.value * 1.18) + '%');
    r.addEventListener('input', set);
    c.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const b = c.getBoundingClientRect();
      r.value = (e.clientX - b.left) / b.width * 100; set();
    });
    set();
  });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !still) e.target.play().catch(() => {}); else e.target.pause();
  }), { threshold: .2 });
  document.querySelectorAll('video[loop]').forEach(v => { if (still) v.controls = !v.closest('a'); io.observe(v); });
}
