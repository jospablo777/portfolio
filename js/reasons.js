/* The reasons of a score: the visitor changes the details of one payment until its light turns green.
   The payment is the one of docs/tutorials/work-a-case.md, and each number was computed with the scorecard of the project (whatif.py and risk.py). */
(function reasons() {
  const box = $('#reasons'), room = $('#app-explain');
  /* For each of the 32 combinations of changes: the score in percent, and the points of the six bars. The first detail is the highest bit. */
  const TABLE = [
    [82.4,21.4,17.7,15.8,11.4,8.3,7.8],[26.7,6.9,8.7,5.6,4.2,-3.1,4.4],[17.7,5.6,7,4.9,-4.2,0.8,3.6],[5.8,2.1,2.7,1.7,-1.3,-0.8,1.4],
    [4.5,2.2,2.7,-3.5,1.6,0.2,1.3],[0.2,0.3,0.4,-0.6,0.2,-0.3,0.2],[0.2,0.3,0.3,-0.3,-0.2,0,0.2],[0,0.1,0.1,-0.1,0,-0.1,0.1],
    [60.1,15.1,5.1,12.5,9.8,9.6,8.1],[6.8,2.1,1.1,1.7,1.3,-1,1.6],[6.5,2.3,1.2,2.1,-2.1,1.2,1.7],[1.2,0.6,0.3,0.5,-0.3,-0.2,0.4],
    [1.5,0.8,0.4,-1.4,0.6,0.4,0.6],[0,0.1,0,-0.1,0.1,-0.1,0.1],[0.1,0.1,0,-0.1,-0.1,0,0.1],[0,0,0,0,0,0,0],
    [9.8,-0.3,3.5,2.3,2,0.4,1.8],[0.8,0,0.4,0.2,0.2,-0.2,0.2],[0.5,0,0.3,0.2,-0.2,0,0.2],[0.1,0,0.1,0.1,0,0,0.1],
    [0.1,0,0.1,-0.1,0.1,0,0.1],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],
    [3.4,-0.1,0.5,0.9,0.7,0.6,0.8],[0.2,0,0,0.1,0,0,0.1],[0.2,0,0,0.1,-0.1,0,0.1],[0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]
  ];
  const DETAILS = [
    ['First payment in India', 'The card has paid in India for two weeks', 'a country that the card knows'],
    ['9 hours after a payment in Milan', 'Two days after a payment in Milan', 'two days for the trip'],
    ['The terminal read the magnetic stripe', 'The terminal read the chip', 'the chip'],
    ['The shop sells clothing', 'The shop sells groceries', 'groceries'],
    ['€1,224, and the card usually pays €67', '€50, and the card usually pays €67', 'a payment of €50']
  ];
  const LOW = -5, WIDE = 27.5, LEVELS = ['high', 'medium', 'low'], LIGHTS = ['red', 'yellow', 'green'], COLORS = ['#ff5a45', '#f3c553', '#63c974'];
  const level = p => p >= 50 ? 0 : p >= 5 ? 1 : 2;
  const START = 'Of 100 payments with this score, 82 are fraud. The light is red from 50%, and green below 5%.';
  box.innerHTML = `
    <h3>Turn the light green</h3>
    <p>A card pays €1,224 in a clothing shop in Mumbai, and the model gives the payment 82%. Here are its reasons in points, and together they make the score. Choose a reason to change it. One of the five turns the light green by itself.</p>
    <div class="play-scene stays"><canvas aria-hidden="true"></canvas></div>
    <ul class="causes">${DETAILS.map(([t], i) => `<li><button class="cause-btn" type="button" data-detail="${i}">${t}</button><span class="cause-line" aria-hidden="true"><i></i></span><span class="cause-n"></span></li>`).join('')}<li><span class="cause-rest">The other 8 details</span><span class="cause-line" aria-hidden="true"><i></i></span><span class="cause-n"></span></li></ul>
    <p class="now tall" role="status">${START}</p>
    <div class="demo-row"><button class="btn small" type="button" data-who hidden>Who paid?</button><button class="btn small quiet" type="button" data-back hidden>Back to the real payment</button></div>
    <p class="proof" role="status"></p>
    <p class="note">The payment comes from the simulated bank of the project. A point is a percentage point of the score.</p>`;
  const buttons = $$('.cause-btn', box), lines = $$('.cause-line i', box), points = $$('.cause-n', box), now = $('.now', box), who = $('[data-who]', box), back = $('[data-back]', box), proof = $('.proof', box);
  const on = [0, 0, 0, 0, 0];
  let shown = 0, goal = 0, tail = 0, since = 9, known = false, solved = false;
  const row = () => TABLE[on.reduce((n, b) => n * 2 + b, 0)];
  const percent = p => (p < .1 ? 'less than 0.1' : String(p)) + '%';

  const view = scene($('canvas', box), {
    height: 96, least: 190, images: ['hall-violet', 'shop-shelf', 'shop-counter', 'shop-reader', 'shop-case', 'shop-trip', 'shop-person', 'shop-light', 'pup-sit'],
    step(dt) {
      tail += dt; since += dt;
      shown += (goal - shown) * Math.min(1, dt * 9);
      if (Math.abs(goal - shown) < .05) shown = goal;
      return true;
    },
    paint(s) {
      const x = Math.floor((s.W - 190) / 2), right = s.W - x, lit = level(goal), score = still() ? goal : shown, text = score.toFixed(1) + '%';
      s.tile('hall-violet', 32, 96, 0);
      s.picture('shop-shelf', on[3], 62, 46, x + 66, 6);
      s.picture('shop-trip', on[1], 40, 20, x + 12, 3);
      s.picture('shop-counter', 0, 92, 38, x + 52, 52);
      const price = on[4] ? '€50' : '€1224';
      s.write(price, x + 113 - price.length * 2, 57, '#f3c553');
      s.picture('shop-reader', on[2], 24, 22, x + 56, 46);
      s.picture('shop-case', on[0], 22, 24, x + 1, 67);
      s.picture('shop-person', known ? 1 : 0, 26, 36, x + 25, 55);
      s.rect('#130e14', right - 46, 8, 46, 17); s.rect('#655a68', right - 45, 9, 44, 15); s.rect('#13262b', right - 44, 10, 42, 13); s.rect('#978b98', right - 24, 25, 2, 6);
      s.write(text, right - 22 - text.length * 4, 12, COLORS[level(score)], 2);
      s.picture('shop-light', lit, 20, 60, right - 33, 30);
      if (since < .9 && !still() && Math.floor(since * 8) % 2) s.rect('#130e14', right - 28, 34 + lit * 13, 10, 10);
      const wag = Math.floor(tail * 2.4) % 2;
      s.picture('pup-sit', known && since < 2.2 ? [2, 0][Math.floor(since * 5) % 2] : lit === 2 ? 3 : wag, 30, 21, x + 112, 74);
    }
  });

  function paint() {
    const [p, ...bars] = row();
    goal = p;
    bars.forEach((v, i) => {
      lines[i].style.left = (Math.min(0, v) - LOW) / WIDE * 100 + '%';
      lines[i].style.width = Math.abs(v) / WIDE * 100 + '%';
      lines[i].className = v < 0 ? 'less' : '';
      points[i].textContent = (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1);
    });
    buttons.forEach((b, i) => { b.textContent = DETAILS[i][on[i]]; b.classList.toggle('changed', !!on[i]); });
    back.hidden = !on.some(Boolean);
    if (still()) { shown = goal; view.draw(); } else view.run();
  }

  function tell() {
    const n = on.filter(Boolean).length, lit = level(goal);
    if (!n) { now.textContent = START; return; }
    const names = on.map((b, i) => b && DETAILS[i][2]).filter(Boolean), last = names.pop(), list = names.length ? `${names.join(', ')} and ${last}` : last;
    if (lit === 2) solved = true;
    now.innerHTML = `<strong>With ${list}, the score is ${percent(goal)} and the light is ${LIGHTS[lit]}.</strong> ` + (
      n === 1 && on[2] ? 'The bar of the country was longer, and the chip does more. A bar tells how much a detail added to this score. To know what a change would do, the analyst asks the model again, and the Case desk does it with one click.'
      : n === 1 && on[0] ? 'The longest bar is gone, and that is not enough. Try another reason.'
      : lit === 2 ? `It needed ${n} changes. One of the five does it by itself.`
      : 'Try another reason.');
    who.hidden = !solved || known;
    Story.add('reasons', solved ? 'I changed the details of a payment until its light turned green.' : 'I changed a detail of a payment and saw how its score moved.');
    reveal(who.hidden ? now : who);
  }

  buttons.forEach((b, i) => b.addEventListener('click', () => { on[i] = 1 - on[i]; since = 0; paint(); tell(); }));
  const real = () => { on.fill(0); since = 0; paint(); };
  back.addEventListener('click', () => { real(); now.textContent = START; buttons[0].focus(); });
  who.addEventListener('click', () => {
    known = true; who.hidden = true; real(); now.textContent = '';
    proof.innerHTML = '<strong>It was a thief.</strong> One day later the card paid with its chip in a pharmacy in Milan, so it had never left home. Somebody had copied its magnetic stripe. Another card had almost the same reasons, with 65%: €1,531 of electronics in San José. That one was its owner on a trip, who two minutes later paid for transport with the chip. Both had a red light, and an analyst can tell them apart with the payments that came after.';
    Story.add('reasons', 'I found out who paid in Mumbai.');
    reveal(proof);
  });
  paint(); shown = goal;
  room.addEventListener('opened', () => { if (!still()) view.run(); });
})();
