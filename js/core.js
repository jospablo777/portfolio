/* Shared pieces: theme, menu, email and the notes about what the visitor played. */
window.$ = (q, el = document) => el.querySelector(q);
window.$$ = (q, el = document) => [...el.querySelectorAll(q)];
window.calm = matchMedia('(prefers-reduced-motion: reduce)');
window.still = () => calm.matches || document.documentElement.classList.contains('still');
window.icon = name => `<svg class="ic" aria-hidden="true"><use href="#i-${name}"/></svg>`;

window.Story = {
  notes: {},
  add(key, note) { this.notes[key] = note; document.dispatchEvent(new Event('story')); }
};

/* The answer of a game can be under the edge of a low window. The window moves until the answer is visible, and it
   stays in its place if the visitor scrolled after the last click. On phones, some drawings stay below the title. */
window.reveal = answer => {
  const room = answer.closest('dialog'), drawing = $('.stays', room);
  if (Math.abs(room.scrollTop - reveal.from) > 24) return;
  const r = answer.getBoundingClientRect(), under = r.bottom + 16 - room.getBoundingClientRect().bottom;
  const edge = $('.bar', room).getBoundingClientRect().bottom + (drawing && getComputedStyle(drawing).position === 'sticky' ? drawing.offsetHeight : 0);
  if (under > 0) room.scrollBy({ top: Math.min(under, r.top - edge - 12), behavior: still() ? 'instant' : 'smooth' });
};
['click', 'change'].forEach(n => document.addEventListener(n, e => {
  const room = e.target.closest('dialog');
  if (room) reveal.from = room.scrollTop;
}, true));

/* A drawing made with big pixels inside of a project window. paint() draws it. step(seconds) moves it, and its
   answer says if something still moves. The pictures load when the window opens for the first time. */
window.scene = function (canvas, { height, least = 104, images = [], paint, step }) {
  const ctx = canvas.getContext('2d'), room = canvas.closest('dialog'), pictures = {};
  let busy = false, last = 0;
  const s = {
    W: least, H: 0, ctx, pictures,
    rect(color, x, y, w, h) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); },
    picture(name, frame, w, h, x, y, flip) {
      const im = pictures[name];
      if (!im.naturalWidth) return;
      if (flip) { ctx.save(); ctx.translate(Math.round(x) + w, 0); ctx.scale(-1, 1); ctx.drawImage(im, frame * w, 0, w, h, 0, Math.round(y), w, h); ctx.restore(); }
      else ctx.drawImage(im, frame * w, 0, w, h, Math.round(x), Math.round(y), w, h);
    },
    tile(name, w, h, y) { for (let x = 0; x < s.W; x += w) s.picture(name, 0, w, h, x, y); },
    draw() {
      if (!canvas.clientWidth) return;
      const W = Math.max(least, Math.floor(canvas.clientWidth / 3)), H = typeof height === 'function' ? height(W) : height;
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      s.W = W; s.H = H; ctx.imageSmoothingEnabled = false;
      paint(s);
    },
    /* Digits of 3 x 5 pixels, or k times as large. Each number has the five rows of a letter. */
    write(text, x, y, color, k = 1) {
      const LETTERS = { '%': '51245', '€': '34743', 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71222', 8: '75757', 9: '75717', ':': '02020', '.': '00002', G: '74557', B: '65656', ' ': '00000' };
      [...text].forEach((c, i) => [...LETTERS[c]].forEach((row, j) => [4, 2, 1].forEach((bit, n) => { if (row & bit) s.rect(color, x + (i * 4 + n) * k, y + j * k, k, k); })));
    },
    /* The mouse drags and a finger taps, so a finger can still scroll the window. */
    drag(move) {
      let down = false;
      const point = e => { const r = canvas.getBoundingClientRect(); move((e.clientX - r.left) / r.width * s.W, (e.clientY - r.top) / r.height * s.H, e.type); };
      canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { down = true; canvas.setPointerCapture(e.pointerId); point(e); } });
      canvas.addEventListener('pointermove', e => { if (down) point(e); });
      canvas.addEventListener('pointerup', () => { down = false; });
      canvas.addEventListener('click', e => { if (e.pointerType !== 'mouse') point(e); });
    },
    run() { if (!busy) { busy = true; last = performance.now(); requestAnimationFrame(turn); } }
  };
  function turn(now) {
    if (now - last < 32) { requestAnimationFrame(turn); return; }
    const more = room.open && step(Math.min(.1, (now - last) / 1000));
    last = now;
    s.draw();
    if (more) requestAnimationFrame(turn); else busy = false;
  }
  room.addEventListener('opened', () => {
    images.forEach(n => { if (!pictures[n]) { pictures[n] = new Image(); pictures[n].onload = s.draw; pictures[n].src = `img/${n}.png`; } });
    s.draw();
  });
  addEventListener('resize', () => { if (room.open) s.draw(); });
  return s;
};

(function theme() {
  const root = document.documentElement, button = $('.theme');
  const paint = () => {
    const light = root.dataset.theme === 'light';
    button.setAttribute('aria-label', `Switch to the ${light ? 'dark' : 'light'} theme`);
    $('meta[name="theme-color"]').content = light ? '#fbf1e4' : '#1b151b';
  };
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* private mode */ }
    paint();
    document.dispatchEvent(new Event('themechange'));
  });
  paint();
})();

/* The drawings can be stopped, and the choice stays for the next visit. */
(function motion() {
  const root = document.documentElement, button = $('#motion');
  const paint = () => { button.textContent = root.classList.contains('still') ? 'Start the animations' : 'Stop the animations'; };
  button.addEventListener('click', () => {
    const stop = root.classList.toggle('still');
    try { localStorage.setItem('motion', stop ? 'off' : 'on'); } catch (e) { /* private mode */ }
    paint();
  });
  paint();
})();

(function menu() {
  const button = $('.burger'), list = $('#menu');
  const open = yes => { list.classList.toggle('open', yes); button.setAttribute('aria-expanded', yes); };
  button.addEventListener('click', () => open(!list.classList.contains('open')));
  list.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && list.classList.contains('open')) { open(false); button.focus(); } });

  const links = $$('a[href^="#"]', list), sections = links.map(a => $(a.getAttribute('href')));
  const mark = () => {
    const line = innerHeight * .4;
    let now = -1;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) now = i; });
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
})();

/* The address is put together here so that scrapers do not find it in the HTML. */
window.mailTo = (subject = '', body = '') => {
  const query = [subject && 'subject=' + encodeURIComponent(subject), body && 'body=' + encodeURIComponent(body)].filter(Boolean).join('&');
  return 'mail' + 'to:' + ['jospablo777', 'gmail.com'].join('@') + (query ? '?' + query : '');
};
$('#mail').href = mailTo();

(function copies() {
  const address = mailTo().split(':')[1];
  const copy = (button, text) => {
    const label = $('span', button);
    button.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text()); label.textContent = 'Copied'; }
      catch (e) { label.textContent = 'Your browser did not allow it'; }
      setTimeout(() => { label.textContent = 'Copy'; }, 2200);
    });
  };
  $('#address').textContent = address;
  $('.address').hidden = false;
  copy($('#copy-address'), () => address);
  copy($('#copy'), () => ['José Pablo Barrantes', ...$$('#summary-facts li').map(li => '- ' + li.textContent.trim()), address,
    'https://jospablo777.github.io/portfolio/', 'https://www.linkedin.com/in/jose-barrantes/', 'https://github.com/jospablo777'].join('\n'));
})();
