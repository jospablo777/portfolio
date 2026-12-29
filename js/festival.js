/* Orus Fest: the visitor chooses how many people serve beer. The results come from the simulation of the study
   (2,000 tickets, 64 simulated nights per crew, output/tables/staffing_reliability.csv). They are the wait of 9 of 10 buyers
   from 18:00 to 2:00. The wait of the text is the typical one from 18:00 to 20:00, which is the one that we saw in 2026. */
(function festival() {
  const box = $('#festival'), room = $('#app-orus');
  // people, minutes that 9 of 10 buyers wait or less on a typical night and on a bad night, nights that meet the target
  const CREWS = [[4, 102, 146, 0], [6, 70, 106, 0], [8, 48, 79, 5], [10, 27, 58, 17], [12, 12, 43, 29], [15, 6.4, 34, 42], [18, 5.1, 23, 51], [21, 4.2, 13, 54], [24, 3.5, 8, 62], [27, 3, 5, 63]];
  let at = 0, tries = 0, line = 0, tick = 0, clock = 0, target = 0;
  box.innerHTML = `
    <h3>How many people should serve beer?</h3>
    <p>In 2026 about 4 people served beer, and the line took over 40 minutes between 18:00 and 20:00. The simulation goes on until 2:00, and at 22:00 the wait is twice as long. The target is that 9 of 10 buyers wait 10 minutes or less.</p>
    <div class="demo-row">
      <div class="stepper"><button class="btn quiet" type="button" data-d="-1" aria-label="Fewer people">${icon('minus')}</button><output class="crew" aria-live="polite">4</output><button class="btn quiet" type="button" data-d="1" aria-label="More people">${icon('plus')}</button></div>
      <button class="btn" type="button" id="open-bar">Open the bar</button>
    </div>
    <div class="bar-scene"><canvas aria-hidden="true"></canvas></div>
    <div id="bar-result" role="status"></div>
    <p class="note">Each person in the line is 2 minutes of wait. The crew wears white. The first 12 work at the bar, and the rest sell among the people. The buyers pay at the bar, as in the plan of the study.</p>`;
  const SHIRT = ['#ee6a3f', '#7cc9c6', '#c9973c', '#b99ad6', '#63c974', '#7fb0d8', '#d02c1a'], HAIR = ['#130e14', '#66402f', '#8a6526', '#33211f', '#978b98'], SKIN = ['#f0b186', '#a8714a', '#d58c66'];

  const view = scene($('canvas', box), {
    height: W => W < 160 ? 104 : 64, paint: s => paint(s), // narrow screens need more grass for the line
    step(dt) { // the people move twice in a second, and the line grows until its real length
      if ((clock += dt) > .42) { clock = 0; tick++; }
      line = Math.min(target, line + target * dt / .7);
      return true;
    }
  }), rect = view.rect;

  function person(x, y, i, shirt, beer) {
    rect('#130e14', x - 1, y - 1, 9, 16);
    rect(HAIR[i * 7 % 5], x, y, 7, 3); rect(SKIN[i * 5 % 3], x + 1, y + 2, 6, 4); rect('#130e14', x + 3, y + 3, 1, 1); rect('#130e14', x + 5, y + 3, 1, 1);
    rect(shirt || SHIRT[i * 3 % 7], x, y + 6, 7, 5); rect('#22335a', x + 1, y + 11, 5, 3); rect('#130e14', x + 3, y + 12, 1, 2);
    if (beer) { rect('#130e14', x + 6, y + 5, 5, 6); rect('#f3c553', x + 7, y + 7, 3, 3); rect('#fff3e2', x + 7, y + 6, 3, 1); }
  }
  function paint(s) {
    const W = s.W;
    const people = CREWS[at][0], bar = Math.min(12, people), floor = people - bar, step = W < 160 ? 5 : 9, bw = 12 * step + 6, bx = W - bw;
    rect('#1b1530', 0, 0, W, 26); rect('#241a3a', 0, 12, W, 14); rect('#432f66', 0, 26, W, 8); rect('#1a2224', 0, 34, W, 30); rect('#24403a', 0, 36, W, s.H - 36);
    for (let x = 2; x < W; x += 13) rect('#978b98', x, (x * 7) % 19, 1, 1);
    for (let i = 0; i < s.H / 3; i++) rect('#3b6350', (i * 37) % W, 39 + (i * 23) % (s.H - 41), 2 + i % 2, 1);
    for (let x = 0; x < W; x++) rect('#130e14', x, 9 + 3 * Math.sin(x / 11), 1, 1);
    for (let x = 4, k = 0; x < W; x += 9, k++) rect(['#f3c553', '#ee6a3f', '#7cc9c6', '#fff3e2'][(k + tick) % 4], x, 10 + 3 * Math.sin(x / 11), 2, 2);
    rect('#33211f', bx, 16, bw, 22);
    for (let i = 0; i < bar; i++) person(bx + 3 + i * step, 22 + (i + tick) % 2, i + 1, '#fff3e2');
    for (let i = 0; i * 6 < bw; i++) { const c = i % 2 ? '#fff3e2' : '#d02c1a'; rect(c, bx + i * 6, 11, 6, 7); rect(c, bx + i * 6 + 1, 18, 4, 1); }
    rect('#130e14', bx - 1, 34, bw + 1, 30); rect('#a8714a', bx, 35, bw, 3); rect('#66402f', bx, 38, bw, 26);
    for (let x = bx + 6; x < W; x += 12) rect('#33211f', x, 40, 1, 24);
    for (let x = bx + 5; x < W - 4; x += 16) { rect('#130e14', x - 1, 29, 6, 6); rect('#f3c553', x, 31, 4, 4); rect('#fff3e2', x, 30, 4, 1); }
    // The line grows to the left of the bar and then in rows behind. On narrow screens it goes around, in front of the bar.
    const n = Math.round(line / 2), beside = Math.max(1, Math.floor((bx - 6) / 8)), across = Math.floor((W - 6) / 8), hop = i => (i * 5 + tick) % 7 === 0;
    if (W < 160) {
      for (let i = 0; i < Math.min(n, beside); i++) person(bx - 10 - i * 8, 47 + hop(i), i);
      for (let i = beside; i < n; i++) { const k = i - beside, row = Math.floor(k / across), x = k % across; person(row % 2 ? W - 10 - x * 8 : 3 + x * 8, 62 + row * 8 + hop(i), i); }
      const free = 66 + Math.max(0, Math.ceil((n - beside) / across)) * 8; // the grass without a line is for the people who have their beer
      [[.08, 68], [.62, 69], [.84, 74], [.34, 76], [.7, 86], [.12, 87], [.46, 89]].forEach(([x, y], i) => { if (y > free) person(x * W, y + (i + tick) % 2, i + 3, '', true); });
    } else {
      const rows = Math.ceil(n / beside), gap = Math.min(9, rows > 1 ? 22 / (rows - 1) : 9);
      for (let i = n - 1; i >= 0; i--) { const row = Math.floor(i / beside); person(bx - 10 - i % beside * 8 + row % 2 * 3, 47 - row * gap + hop(i), i); }
    }
    for (let i = 0; i < floor; i++) person(6 + ((i * 37) % 100) / 100 * Math.max(10, bx - 40), 36 + (i % 3) * 5, i + 2, '#fff3e2', true);
  }
  function open() {
    const [people, usual, bad, nights] = CREWS[at];
    tries++; target = usual; line = still() ? usual : 0;
    view.draw();
    const verdict = people === 24 ? 'This is the crew that the study recommends, 12 at the bar and 12 on the floor.'
      : nights >= 60 ? 'It works. The study already reaches the target with 24 people.'
      : usual <= 10 ? 'The typical night is fine, and the bad nights still fail.' : 'The line is still too long.';
    $('#bar-result', box).innerHTML = `<p><strong>${verdict}</strong> With ${people} people, 9 of 10 buyers wait up to ${usual} minutes on a typical night, and up to ${bad} on a bad one. The target is met on ${nights} of 64 simulated nights.</p>`;
    Story.add('bar', nights >= 60 ? `I found a crew that works for the festival (${people} people) in ${tries} ${tries === 1 ? 'try' : 'tries'}.` : `I chose ${people} people to serve beer at the festival, and 9 of 10 buyers waited up to ${usual} minutes.`);
    reveal($('#bar-result p', box));
  }
  $$('[data-d]', box).forEach(b => b.addEventListener('click', () => {
    at = Math.max(0, Math.min(CREWS.length - 1, at + Number(b.dataset.d)));
    $('.crew', box).textContent = CREWS[at][0]; line = target = 0; view.draw();
  }));
  $('#open-bar', box).addEventListener('click', open);
  room.addEventListener('opened', () => { if (!still()) view.run(); });
})();
