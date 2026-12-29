/* The data pipeline: the visitor chooses a computer and pours a pipeline into its memory.
   The peaks of memory and the times come from benchmarks/README.md: five years of sales, 10.7 million rows. */
(function memory() {
  const box = $('#memory'), SIZES = [8, 16, 24, 32, 64], TALL = 20, TOP = 13, FLOOR = 88;
  const PIPES = { original: ['The original', 361, '#ff5a45', '#f7a872'], python: ['The pipeline in Python', 11, '#63c974', '#f3c553', '7.5'], rust: ['The pipeline in Rust', 8, '#ee6a3f', '#f7a872', '7.4'] };
  let size = 16, pipe = null, spots = [], time = 0, told = false;
  box.innerHTML = `
    <h3>Does it fit in your computer?</h3>
    <p>Each square is 100 MB of memory. Choose a computer, and pour a pipeline into it. There is the original, and there are two new ones, in Python and in Rust. All three load the same five years of sales.</p>
    <div class="picks even" role="group" aria-label="The memory of the computer">${SIZES.map(n => `<button class="pick" type="button" data-size="${n}" aria-pressed="${n === size}">${n} GB</button>`).join('')}</div>
    <div class="play-scene"><canvas aria-hidden="true"></canvas></div>
    <div class="demo-row"><button class="btn small" type="button" data-pipe="original">The original</button><button class="btn small" type="button" data-pipe="python">In Python</button><button class="btn small" type="button" data-pipe="rust">In Rust</button></div>
    <p class="now" role="status"></p>`;

  /* The place of each square: inside of the computer from the bottom up, and the rest on the floor at both sides. */
  function plan(W) {
    const cols = size / 2, room = size * 10, left = Math.round(W / 2 - cols * 1.5), base = Math.max(cols * 3 + 5, 27), side = Math.round(W / 2 - base / 2) - 2;
    const list = [], rest = Math.max(0, PIPES[pipe][1] - room), wide = Math.floor(side / 3), piles = [];
    for (let i = 0; i < Math.min(room, PIPES[pipe][1]); i++) list.push([left + (i * 7 + Math.floor(i / cols) * 3) % cols * 3, FLOOR - 17 - Math.floor(i / cols) * 3]);
    let high = 1;
    const tall = d => Math.max(0, Math.floor(high - d * .8));
    const holds = () => { let n = 0; for (let d = 0; d < wide; d++) n += tall(d); return n; };
    while (holds() * 2 < rest && high < 60) high += .5;
    for (let d = 0; d < wide; d++) for (let r = 0; r < tall(d); r++) piles.push([d, r]);
    piles.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    for (let i = 0; i < rest; i++) { const [d, r] = piles[i >> 1]; list.push([i % 2 ? Math.round(W / 2 + base / 2) + 2 + d * 3 : side - 3 - d * 3, FLOOR - 2 - r * 3]); }
    return list;
  }
  const every = () => PIPES[pipe][1] > 50 ? 2 / PIPES[pipe][1] : .09;

  const view = scene($('canvas', box), {
    height: 96, images: ['hall-blue', 'pets'],
    step(dt) { time += dt; const more = time < spots.length * every() + .4; if (!more) tell(); return more; },
    paint(s) {
      const cols = size / 2, w = cols * 3 + 5, x = Math.round(s.W / 2 - cols * 1.5) - 3, base = Math.max(w, 27), bx = Math.round(s.W / 2 - base / 2), mid = Math.round(s.W / 2);
      s.tile('hall-blue', 32, 96, 0);
      for (let k = 10; k < s.W; k += 34) { s.rect('#978b98', k, 0, 3, 5); s.rect('#130e14', k + 3, 0, 1, 5); }
      s.rect('#130e14', x - 1, TOP - 1, w + 2, 62); s.rect('#1b151b', x, TOP, w, 61);
      for (let r = 0; r < TALL; r++) for (let c = 0; c < cols; c++) s.rect('#2a2433', x + 3 + c * 3, FLOOR - 17 - r * 3, 2, 2);
      if (pipe) {
        spots = plan(s.W);
        const [, , color, light] = PIPES[pipe];
        spots.forEach(([a, b], i) => {
          const t = still() ? 1 : Math.min(1, (time - i * every()) / .32);
          if (t > 0) s.rect(i * 7 % 11 ? color : light, mid - 1 + (a - mid + 1) * t, 8 + (b - 8) * t * t, 2, 2);
        });
      }
      s.rect('#cfc4cb', x, TOP, 1, 61);
      if (pipe && pipe !== 'original') s.picture('pets', (pipe === 'rust' ? 2 : 0) + Math.floor(time * 5) % 2, 22, 20, mid + base / 2 + 8, FLOOR - 20);
      s.rect('#130e14', bx - 1, 73, base + 2, FLOOR - 73); s.rect('#655a68', bx, 74, base, 13); s.rect('#978b98', bx, 74, base, 1);
      s.rect('#130e14', mid - 12, 77, 24, 8);
      const full = pipe && PIPES[pipe][1] > size * 10 && (still() || time > size * 10 * every());
      s.write(`${size} GB`, mid - (size > 9 ? 9 : 7), 79, full ? '#ff5a45' : '#7cc9c6');
      s.rect('#130e14', mid - 6, 0, 12, 9); s.rect('#978b98', mid - 5, 0, 10, 8); s.rect('#cfc4cb', mid - 5, 0, 1, 8); s.rect('#130e14', mid - 3, 6, 6, 3);
    }
  });

  function tell() {
    if (told) return;
    told = true;
    const [name, n] = PIPES[pipe], out = (n - size * 10) / 10, needs = (n / 10).toFixed(1);
    $('.now', box).innerHTML = out > 0
      ? `<strong>${out.toFixed(1)} GB don’t fit.</strong> ${name} needs ${needs} GB. The computer sends the rest to the disk, and everything gets slow. On mine, with 24 GB, it took 79 seconds, and the new ones take around 7.5.`
      : `<strong>It fits.</strong> ${name} needs ${needs} GB, and ${(-out).toFixed(1)} GB are free. ${pipe === 'original' ? 'The new ones need around 1 GB.' : `On my computer it took ${PIPES[pipe][4]} seconds, and the original took 79.`}`;
    Story.add('memory', `I poured ${pipe === 'original' ? 'the original pipeline' : `the pipeline in ${pipe === 'rust' ? 'Rust' : 'Python'}`} into a computer with ${size} GB, and ${out > 0 ? `${out.toFixed(1)} GB didn’t fit` : 'it fits'}.`);
    reveal($('.now', box));
  }
  function pour() {
    time = 0; told = false; $('.now', box).textContent = '';
    view.draw();
    still() ? tell() : view.run();
  }
  $$('.pick', box).forEach(b => b.addEventListener('click', () => {
    size = Number(b.dataset.size);
    $$('.pick', box).forEach(o => o.setAttribute('aria-pressed', o === b));
    pipe ? pour() : view.draw();
  }));
  $$('[data-pipe]', box).forEach(b => b.addEventListener('click', () => { pipe = b.dataset.pipe; pour(); }));
})();
