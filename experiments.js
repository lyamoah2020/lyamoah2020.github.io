// Finished experiments, newest first. One entry per piece:
// { name: 'Title', note: 'What it is, tools', file: 'x-title', w: 1920, h: 1080, sound: true, alt: 'What you see' }
// The film goes in m/<file>.mp4 and its still in i/<file>.jpg.
const EXPERIMENTS = [
];
{
  const wall = document.querySelector('.clips.x');
  document.querySelector('.none').hidden = EXPERIMENTS.length > 0;
  EXPERIMENTS.forEach(e => {
    const f = document.createElement('figure');
    f.style.setProperty('--r', e.w / e.h);
    const v = Object.assign(document.createElement('video'), { src: 'm/' + e.file + '.mp4', poster: 'i/' + e.file + '.jpg', muted: true, loop: true, playsInline: true, preload: 'none' });
    v.setAttribute('aria-label', e.alt);
    if (e.sound) {
      const b = document.createElement('button'), s = document.createElement('span');
      b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Play ' + e.name + ' with sound'); s.textContent = 'Sound on';
      b.append(v, s); f.append(b);
    } else f.append(v);
    const c = document.createElement('figcaption'), t = document.createElement('b');
    t.textContent = e.name; c.append(t, e.note); f.append(c); wall.append(f);
  });
}
