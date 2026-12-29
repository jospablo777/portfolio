/* Iowa: the visitor fills the last three bottles, and then the real levels appear.
   Liters of pure alcohol per person, years from March to February (2012 to 2022), from the published article. */
(function bottles() {
  const box = $('#bottles'), FULL = 3.2, BASE = 74;
  const before = [2.1833, 2.1955, 2.2287, 2.2951, 2.378, 2.4479, 2.5416, 2.59], real = [2.8554, 2.879, 2.8381], forecast = [2.6555, 2.7415, 2.8132], names = ['2020', '2021', '2022'];
  let you = [2.6, 2.6, 2.6], done = false, hold = -1;
  box.innerHTML = `
    <h3>Fill the last three bottles</h3>
    <p>Each bottle is a year of liquor sales in Iowa, in liters of pure alcohol per person. How much did the stores buy in the first three years of the pandemic?</p>
    <div class="shelf-box"><canvas role="img" aria-label="Yellow bottles with the sales until 2019, when they reached 2.59 liters, and three bottles to fill"></canvas></div>
    <div class="levels">${names.map((n, i) => `<label>${n} <span><input type="range" min="1.6" max="3.2" step="0.05" value="2.6"> <span><output>2.60</output> L</span></span></label>`).join('')}</div>
    <div class="demo-row"><button class="btn" type="button" id="check">See the real sales</button></div>
    <div id="bottle-result" role="status"></div>`;
  const inputs = $$('input', box);
  let step = 20, left = 4, first = 0; // narrow screens start in 2015
  const height = v => Math.round(v / FULL * 58), where = i => left + (i - first) * step + (i > 7 ? 5 : 0);

  const view = scene($('canvas', box), { height: 86, least: 112, paint(s) {
    first = s.W < 150 ? 3 : 0; step = Math.floor((s.W - 12) / (11 - first)); left = Math.floor((s.W - step * (11 - first) - 5) / 2) + 1;
    s.rect('#33211f', 0, 0, s.W, 86); for (let x = 0; x < s.W; x += 16) s.rect('#2a1a18', x, 0, 1, 86); s.rect('#8a6526', 0, BASE + 1, s.W, 4); s.rect('#4a3518', 0, BASE + 5, s.W, 7);
    before.forEach((v, i) => { if (i >= first) bottle(i, v, '#c9973c', '#f3c553'); });
    names.forEach((n, i) => done ? bottle(8 + i, real[i], '#d02c1a', '#ee6a3f', forecast[i]) : bottle(8 + i, you[i], '#66402f', '#fff3e2'));
  } }), px = view.rect;

  function bottle(i, v, color, top, mark) {
    const x = where(i), w = Math.min(14, step - 4), n = Math.max(4, w - 8), nx = x + Math.floor((w - n) / 2);
    px('#130e14', x - 1, BASE - 47, w + 2, 48); px('#130e14', nx - 1, BASE - 62, n + 2, 16); px('#443a47', x, BASE - 46, w, 46); px('#443a47', nx, BASE - 61, n, 16);
    const h = height(v);
    for (let y = 0; y < h; y++) y < 46 ? px(color, x, BASE - 1 - y, w, 1) : px(color, nx, BASE - 1 - y, n, 1);
    h <= 46 ? px(top, x, BASE - h, w, 1) : px(top, nx, BASE - h, n, 1);
    px('#fff3e2', x + 1, BASE - 34, 1, 22); px(i > 7 ? '#fff3e2' : '#c9973c', nx, BASE - 61, n, 2);
    if (mark) { const y = BASE - height(mark); for (let k = -2; k < w + 2; k += 3) px('#7cc9c6', x + k, y, 2, 1); }
  }
  function set(i, v) { you[i] = Math.max(1.6, Math.min(3.2, Math.round(v * 20) / 20)); inputs[i].value = you[i]; $('output', inputs[i].parentNode).textContent = you[i].toFixed(2); done = false; view.draw(); }
  inputs.forEach((el, i) => el.addEventListener('input', () => set(i, Number(el.value))));
  view.drag((x, y, kind) => {
    if (kind !== 'pointermove') hold = [0, 1, 2].findIndex(i => Math.abs(x - where(8 + i) - step / 2 + 2) < step / 2);
    if (hold >= 0) set(hold, (BASE - y) / 58 * FULL);
  });

  $('#check', box).addEventListener('click', () => {
    done = true; view.draw();
    const miss = you.reduce((s, v, i) => s + Math.abs(v - real[i]), 0) / 3, extra = ['7.5% more', '5% more', 'no clear difference'];
    $('#bottle-result', box).innerHTML = `
      <p><strong>You missed by ${miss.toFixed(2)} liters on average.</strong> The red level is the real one. The dashed line is the forecast of a world without a pandemic, made with the previous eight years.</p>
      <table class="table"><thead><tr><th scope="col">Year</th><th scope="col">You</th><th scope="col">Real</th><th scope="col">Without a pandemic</th><th scope="col">Effect</th></tr></thead>
      <tbody>${names.map((n, i) => `<tr><th scope="row">${n}</th><td>${you[i].toFixed(2)}</td><td>${real[i].toFixed(2)}</td><td>${forecast[i].toFixed(2)}</td><td>${extra[i]}</td></tr>`).join('')}</tbody></table>
      <p class="note">Each year goes from March to February.</p>`;
    Story.add('bottles', `I filled the bottles of Iowa and missed by ${miss.toFixed(2)} liters.`);
    reveal($('#bottle-result p', box));
  });
})();
