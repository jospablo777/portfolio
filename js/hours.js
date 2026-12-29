/* The bikes: the visitor builds the tower of 8:00, and then the real one appears.
   Mean rentals of each hour on working days, 2011 and 2012, from data/bike_sharing_dataset.zip of the project. */
(function hours() {
  const box = $('#hours'), HOURS = [37, 17, 9, 5, 5, 25, 103, 291, 477, 242, 135, 158, 201, 198, 184, 201, 293, 525, 492, 348, 250, 186, 138, 89], AT = 8, GROUND = 90;
  let you = 150, grown = 0, done = false;
  box.innerHTML = `
    <h3>Build the tower of 8:00</h3>
    <p>Each building is an hour of a working day in Washington, D.C., and its height is the average number of bikes that people rent. The one for 8:00 is missing. How tall is it?</p>
    <div class="play-scene"><canvas role="img" aria-label="Buildings with the average rentals of each hour. At 7:00 there are 291 bikes, at 9:00 there are 242, and the highest one, at 17:00, has 525"></canvas></div>
    <div class="demo-row"><label class="wide-range">Bikes at 8:00 <span><input type="range" min="0" max="700" step="5" value="150"> <output>150</output></span></label> <button class="btn" type="button">See the real one</button></div>
    <div role="status"></div>`;
  const input = $('input', box), tall = v => Math.round(v / 9);
  let bars = [];

  const view = scene($('canvas', box), {
    height: 104, images: ['dawn'],
    step(dt) { grown = Math.min(1, grown + dt * 1.6); return grown < 1; },
    paint(s) {
      const first = s.W < 170 ? 5 : 0, last = s.W < 170 ? 20 : 23, n = last - first + 1, w = Math.floor((s.W - 8) / n), left = Math.floor((s.W - w * n) / 2);
      s.tile('dawn', 32, 104, 0);
      const sun = Math.round(s.W * .8);
      for (let y = -7; y <= 7; y++) { const h = Math.round(Math.sqrt(52 - y * y) || 0); s.rect('#fff3e2', sun - h, 17 + y, h * 2 + 1, 1); }
      bars = [];
      for (let h = first; h <= last; h++) {
        const x = left + (h - first) * w, me = h === AT, high = tall(me ? done ? HOURS[h] * grown : you : HOURS[h]), y = GROUND - high;
        bars[h] = [x, w];
        if (high) {
          s.rect('#130e14', x - 1, y - 1, w + 1, high + 1);
          s.rect(me ? done ? '#d02c1a' : '#b8593f' : '#22335a', x, y, w - 1, high);
          s.rect(me ? '#f7a872' : '#7fb0d8', x, y, w - 1, 1);
          for (let k = y + 3, r = 0; k < GROUND - 2; k += 4, r++) for (let c = 1; c < w - 2; c += 2) s.rect((h * 5 + r * 3 + c) % 4 ? '#f3c553' : me ? '#8c2620' : '#3d6296', x + c, k, 1, 2);
        }
        if (me && !done) { // a crane while the tower grows
          const top = Math.max(4, y - 12), cx = x + Math.floor(w / 2);
          s.rect('#130e14', cx, top, 1, y - top); s.rect('#f3c553', cx - 9, top, 16, 2); s.rect('#130e14', cx - 9, top + 2, 16, 1); s.rect('#130e14', cx - 8, top + 3, 1, 5); s.rect('#d02c1a', cx - 10, top + 8, 5, 3);
        }
        if (me && done) { const line = GROUND - tall(you); for (let k = -3; k < w + 3; k += 3) s.rect('#fff3e2', x + k, line, 2, 1); s.rect('#fff3e2', x + w + 3, line - 4, 1, 5); s.rect('#7cc9c6', x + w + 4, line - 4, 5, 3); }
        if (h % 6 === 0 || me) { const t = me ? '8:00' : String(h), cx = x + Math.floor(w / 2); if (!(h === 6 && w < 8)) s.write(t, cx - t.length * 2, 95, me ? '#f7a872' : '#978b98'); }
      }
    }
  });
  function set(v) { you = Math.max(0, Math.min(700, Math.round(v / 5) * 5)); input.value = you; $('output', box).textContent = you; done = false; view.draw(); }
  input.addEventListener('input', () => set(Number(input.value)));
  view.drag((x, y) => { if (Math.abs(x - bars[AT][0] - bars[AT][1] / 2) < 14) set((GROUND - y) * 9); });

  $('.btn', box).addEventListener('click', () => {
    const miss = Math.abs(you - HOURS[AT]);
    done = true; grown = still() ? 1 : 0;
    view.draw();
    if (!still()) view.run();
    $('[role="status"]', box).innerHTML = `
      <p><strong>It has 477 bikes${miss ? `, and you missed by ${miss}` : '. You got it'}.</strong> 477 is only the average. At 8:00 the city rented between 31 and 839 bikes, and it depended on the day and the weather.</p>
      <p>The model has to answer for each hour of each day. In its exam with future months, a table with the averages missed by 113 bikes, my first model by 128, and the new one by 62.</p>`;
    Story.add('hours', `I built the tower of 8:00 with ${you} bikes, and the real one has 477.`);
    reveal($('[role="status"] p', box));
  });
})();
