/* The street: the page scrolls down and José and Little Mai walk from one place to the next. */
(function path() {
  const section = $('.path'), stage = $('.path-stage'), world = $('.world'), walker = $('.walker'), stops = $$('.stop'), years = $$('.years button');
  const N = stops.length, TOP = 61;
  let place = 0, target = 0, on = -1, resting = true, steps = 0, last = 0, busy = false, live = false, width = 0;

  const progress = () => {
    const box = section.getBoundingClientRect(), room = box.height - stage.offsetHeight;
    return Math.max(0, Math.min(1, (TOP - box.top) / room)) * (N - 1);
  };
  /* Each place keeps the walkers for a while, so the text can be read. */
  const settle = p => { const i = Math.floor(p), f = p - i, w = .3; return i + (f < w ? 0 : f > 1 - w ? 1 : (f - w) / (1 - 2 * w)); };

  function draw() {
    const k = world.offsetWidth / 900, view = stage.clientWidth, cam = place / (N - 1) * Math.max(0, world.offsetWidth - view);
    const x = (66 + 150 * place) * k - 102 * (k / 3);
    world.style.transform = `translate3d(${-Math.round(cam)}px,0,0)`;
    walker.style.translate = `${Math.round(Math.max(0, Math.min(view - 208 * k / 3, x - cam)))}px 0`; // on a low screen `scale` makes the characters smaller, and it would also move them if this was a transform
    const now = Math.round(place);
    if (now !== on) {
      on = now;
      stops.forEach((s, i) => s.classList.toggle('on', i === on));
      years.forEach((b, i) => i === on ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    }
  }
  function move(now) {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    target = settle(progress());
    const gap = target - place, step = Math.sign(gap) * Math.min(Math.abs(gap), Math.max(.55, Math.abs(gap) * 3) * dt);
    place += step; steps += Math.abs(step) * 22;
    resting = Math.abs(gap) < .002;
    walker.classList.toggle('still', resting);
    walker.classList.toggle('back', !resting && gap < 0);
    walker.style.setProperty('--f', Math.floor(steps) % 4);
    walker.style.setProperty('--g', Math.floor(steps * 1.4) % 4);
    draw();
    if (resting) busy = false; else requestAnimationFrame(move);
  }
  const wake = () => { if (live && !busy) { busy = true; last = performance.now(); requestAnimationFrame(move); } };
  window.walkTo = (i, behavior = 'smooth') => {
    const top = section.getBoundingClientRect().top + scrollY - TOP, room = section.offsetHeight - stage.offsetHeight;
    scrollTo({ top: top + room * i / (N - 1), behavior });
  };

  /* A low screen gets the plain list, because the street and the text do not fit together. */
  function fit() {
    if (innerWidth === width && matchMedia('(pointer: coarse)').matches) return; // the bars of a phone browser change the height during the scroll
    const phone = innerWidth <= 720, end = section.getBoundingClientRect().bottom;
    width = innerWidth;
    section.classList.remove('short');
    section.classList.add('live');
    const room = stage.offsetHeight;
    live = !calm.matches && room >= (phone ? 585 : 555);
    section.classList.toggle('live', live);
    section.classList.toggle('short', live && room < (phone ? 745 : 690));
    const moved = section.getBoundingClientRect().bottom - end;
    if (end < 0 && moved) scrollBy({ top: moved, behavior: 'instant' });
    if (live) { place = settle(progress()); walker.classList.add('still'); on = -1; draw(); }
  }

  years.forEach((b, i) => b.addEventListener('click', () => walkTo(i)));
  stops.forEach((s, i) => s.addEventListener('focusin', () => { if (live && i !== on) walkTo(i); }));
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { fit(); wake(); });
  calm.addEventListener('change', () => { width = 0; fit(); });
  fit();
})();
