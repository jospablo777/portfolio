/* The text at the top of the screen stays there when a phone rotates, and a link to a section still lands on it
   when the fonts load late. */
(function place() {
  const HEADER = 70, street = $('.path'), walker = $('.walker'), stops = $$('.stop', street), texts = $$('main :is(h1, h2, h3, p, dt, dd, button, li:not(:has(p, h3, button)))');
  const OLD = { '#about': '#main', '#experience': '#path', '#open-source': '#best2', '#skills': '#tools' }; // links to the previous version of this page
  if (OLD[location.hash]) location.replace(OLD[location.hash]);
  const goal = location.hash && document.getElementById(location.hash.slice(1));
  let width = innerWidth, kept = null, timer, touched = false;

  /* In the walking street all the places share the same spot, and only one of them is visible. */
  const visible = e => !street.classList.contains('live') || !street.contains(e) || e.closest('.stop.on');
  const keep = () => {
    const el = scrollY > 100 && texts.find(e => { const r = e.getBoundingClientRect(); return r.height && r.bottom > HEADER && visible(e); });
    kept = el ? [el, el.getBoundingClientRect().top] : null;
    if (street.classList.contains('live') && !walker.classList.contains('still')) timer = setTimeout(keep, 200); // José is still on his way
  };
  const restore = () => {
    if (!kept) return;
    const [el, top] = kept, stop = stops.indexOf(el.closest('.stop'));
    if (stop >= 0 && street.classList.contains('live')) walkTo(stop, 'instant');
    else scrollBy({ top: el.getBoundingClientRect().top - Math.max(HEADER, Math.min(top, innerHeight * .4)), behavior: 'instant' });
  };

  addEventListener('scroll', () => { if (innerWidth === width) { clearTimeout(timer); timer = setTimeout(keep, 120); } }, { passive: true });
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    clearTimeout(timer);
    requestAnimationFrame(restore);
    timer = setTimeout(() => { restore(); width = innerWidth; }, 250); // some phones move the page again after the rotation
  });

  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => { touched = true; }, { once: true, passive: true }));
  if (goal) addEventListener('load', () => document.fonts.ready.then(() => { if (!touched) goal.scrollIntoView({ behavior: 'instant' }); }));
})();
