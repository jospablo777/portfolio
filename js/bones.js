/* best2: the visitor says how large a difference has to be, and the bones answer.
   The 20 equally likely results come from best_fit(smart_drug, iq, group), the example of the package. */
(function bones() {
  const box = $('#bones'), BONES = [.151, .395, .519, .615, .693, .763, .826, .885, .94, .995, 1.047, 1.104, 1.157, 1.213, 1.277, 1.347, 1.422, 1.514, 1.639, 1.873], AXIS = 60;
  let need = 1, dog = null, left = false, steps = 0;
  box.innerHTML = `
    <h3>How many points are enough for you?</h3>
    <p>47 people took a drug and 42 took a placebo, and then all of them took an intelligence test. (The study is made up. It is the example in Kruschke, 2013.) Each bone is a possible answer to how many points the drug adds, and the 20 bones are equally likely.</p>
    <div class="play-scene"><canvas aria-hidden="true"></canvas></div>
    <div class="demo-row"><label class="wide-range">The drug is worth it if it adds <span><input type="range" min="0" max="2" step="0.1" value="1"> <span><output>1.0</output> points or more</span></span></label></div>
    <div role="status"></div>
    <p class="after">A t test with the same data gives p = 0.11, and many people would stop there. best2 tells you how large the difference can be, and you decide how much is enough.</p>`;
  const input = $('input', box), agree = () => BONES.filter(b => b >= need - 1e-9).length;
  const where = W => { const a = W < 170 ? 7 : Math.round(W * .1), k = (W - 2 * a) / 2; return v => Math.round(a + v * k); };

  function bone(s, x, y, w, h, color, light) {
    const e = h > 5 ? 3 : 2, m = Math.floor(h / 2);
    s.rect('#130e14', x - 1, y - 1, e + 2, h + 2); s.rect('#130e14', x + w - e - 1, y - 1, e + 2, h + 2); s.rect('#130e14', x, y + m - 2, w, 5);
    s.rect(color, x, y, e, h); s.rect(color, x + w - e, y, e, h); s.rect(color, x + 1, y + m - 1, w - 2, 3);
    s.rect('#130e14', x, y + m, 1, 1); s.rect('#130e14', x + w - 1, y + m, 1, 1); s.rect(light, x + e, y + m - 1, w - 2 * e, 1);
  }
  const view = scene($('canvas', box), {
    height: 96, images: ['hall-violet', 'pup-sit', 'pup-walk'],
    step(dt) {
      const gap = goal() - dog, step = 110 * dt;
      if (Math.abs(gap) <= step) { dog = goal(); return false; }
      dog += Math.sign(gap) * step; left = gap < 0; steps += dt * 13;
      return true;
    },
    paint(s) {
      const to = where(s.W), bin = to(.2) - to(0), w = Math.min(17, bin - 1), h = w > 11 ? 7 : 5, count = {}, line = to(need);
      if (dog === null || still()) dog = goal();
      s.tile('hall-violet', 32, 96, 0);
      s.rect('#130e14', to(0) - 5, AXIS, to(2) - to(0) + 11, 5); s.rect('#c9973c', to(0) - 4, AXIS + 1, to(2) - to(0) + 9, 3); s.rect('#f3c553', to(0) - 4, AXIS + 1, to(2) - to(0) + 9, 1);
      for (let v = 0; v < 2.01; v += .1) s.rect('#130e14', to(v), AXIS + 2, 1, Math.round(v * 10) % 5 ? 1 : 2);
      [0, .5, 1, 1.5, 2].forEach(v => { const t = v % 1 ? v.toFixed(1) : String(v); s.write(t, to(v) - Math.floor(t.length * 2) + 1, AXIS + 7, '#b99ad6'); });
      BONES.forEach(v => {
        const b = Math.floor(v / .2 + 1e-9), n = count[b] = (count[b] || 0) + 1, yes = v >= need - 1e-9;
        bone(s, to(b * .2) + Math.floor((bin - w) / 2), AXIS - n * (h + 3) + 1, w, h, yes ? '#fff3e2' : '#5e4454', yes ? '#ffffff' : '#6d5162');
      });
      s.rect('#130e14', line - 1, 8, 3, AXIS - 8); s.rect('#ee6a3f', line, 8, 1, AXIS - 8);
      const t = need.toFixed(1), flip = line > s.W - 20;
      s.rect('#130e14', flip ? line - 17 : line, 6, 18, 11); s.rect('#d02c1a', flip ? line - 16 : line + 1, 7, 16, 9); s.write(t, flip ? line - 13 : line + 3, 9, '#fff6ea');
      if (dog !== goal()) s.picture('pup-walk', Math.floor(steps) % 4, 33, 26, dog, 70, left);
      else s.picture('pup-sit', agree() > 9 ? 3 : 0, 30, 21, dog, 75);
    }
  });
  const goal = () => Math.max(1, Math.min(view.W - 34, where(view.W)(need) - 14));

  function tell() {
    const n = agree();
    $('[role="status"]', box).innerHTML = `<p><strong>${n === 20 ? 'All the bones reach' : n === 0 ? 'No bone reaches' : `${n} of the 20 bones reach${n === 1 ? 'es' : ''}`} your line.</strong> ${need === 0 ? 'The group with the drug scores higher with a probability of 99%.' : n > 14 ? 'The drug probably adds that much.' : n > 5 ? 'It can go either way.' : n ? 'The drug hardly adds that much.' : 'The drug doesn’t add that much.'}</p>`;
  }
  input.addEventListener('input', () => { need = Number(input.value); $('output', box).textContent = need.toFixed(1); tell(); view.draw(); if (!still()) view.run(); });
  input.addEventListener('change', () => {
    Story.add('bones', `I asked for ${need.toFixed(1)} points or more, and ${agree()} of the 20 bones agreed.`);
    reveal($('[role="status"]', box));
  });
  view.drag(x => { const to = where(view.W); input.value = (x - to(0)) / (to(2) - to(0)) * 2; input.dispatchEvent(new Event('input')); input.dispatchEvent(new Event('change')); });
  tell();
})();
