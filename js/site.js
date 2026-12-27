(() => {
  const $ = id => document.getElementById(id);
  const small = matchMedia('(max-width: 820px)').matches || (navigator.connection && navigator.connection.saveData);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const src = name => small ? `video/720/${name}.mp4` : (name === 'showreel' ? 'video/showreel.mp4' : `video/work/${name}.mp4`);

  /* header */
  const top = document.querySelector('.top'), menu = $('menu'), btn = document.querySelector('.menu-btn');
  const mark = () => top.classList.toggle('moved', scrollY > 8);
  addEventListener('scroll', mark, { passive: true }); mark();
  const setMenu = open => { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu'; };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  top.addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); } });

  /* showreel: swap the poster for the video and hand focus to its controls */
  const rv = $('reel-video'), rp = $('reel-play');
  rp.addEventListener('click', e => {
    e.preventDefault();
    if (!rv.src) rv.src = src('showreel');
    rv.controls = true; rv.hidden = false; rv.focus(); rp.hidden = true;
    rv.play().catch(() => {});
  });
  rv.addEventListener('ended', () => {
    const had = document.activeElement === rv;
    if (document.fullscreenElement) document.exitFullscreen();
    rp.textContent = 'Replay showreel, 1:02'; rp.hidden = false; rv.controls = false; rv.hidden = true;
    if (had) rp.focus();
  });

  /* film player */
  const films = window.FILMS, order = Object.keys(films), box = $('player'), v = $('p-video');
  let at = 0;
  const show = i => {
    at = (i + order.length) % order.length;
    const id = order[at], f = films[id];
    v.pause(); v.replaceChildren();
    if (f.c) { const t = document.createElement('track'); Object.assign(t, { kind: 'captions', srclang: 'en', label: 'English', src: `captions/${id}.vtt` }); v.append(t); }
    v.poster = `img/work/${id}-1600.webp`; v.src = src(id); v.setAttribute('aria-label', f.t);
    $('p-title').textContent = f.t; $('p-kind').textContent = f.k + (f.c ? ', captions available' : '');
    v.play().catch(() => {});
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-film]');
    if (!a || !box.showModal || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); rv.pause(); stop();
    document.documentElement.classList.add('lock'); box.showModal(); show(order.indexOf(a.dataset.film));
  });
  $('p-close').addEventListener('click', () => box.close());
  $('p-prev').addEventListener('click', () => show(at - 1));
  $('p-next').addEventListener('click', () => show(at + 1));
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.target === v) return;
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  box.addEventListener('close', () => { v.pause(); v.removeAttribute('src'); v.replaceChildren(); v.load(); document.documentElement.classList.remove('lock'); });

  /* silent previews: mouse only, one at a time, never with reduced motion or data saver */
  let timer = 0, live = null;
  function stop() { clearTimeout(timer); if (live) { live.classList.remove('on'); const p = live.querySelector('.pre'); if (p) p.pause(); live = null; } }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !small) {
    document.querySelectorAll('.film[data-film]').forEach(el => {
      el.addEventListener('pointerenter', () => {
        if (calm.matches) return;
        timer = setTimeout(() => {
          let p = el.querySelector('.pre');
          if (!p) {
            p = document.createElement('video');
            Object.assign(p, { className: 'pre', muted: true, loop: true, playsInline: true, src: `video/preview/${el.dataset.film}.mp4` });
            p.setAttribute('aria-hidden', 'true'); p.tabIndex = -1; el.querySelector('img').after(p);
          }
          live = el; p.play().then(() => { if (live === el) el.classList.add('on'); else p.pause(); }).catch(() => {});
        }, 150);
      });
      el.addEventListener('pointerleave', stop);
    });
  }
})();
