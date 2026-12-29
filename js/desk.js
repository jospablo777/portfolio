/* The fraud desk: five payments, the visitor decides, and then the answer of the model appears. */
(function desk() {
  const body = $('#desk-body'), count = $('#desk-count'), title = $('#desk-title'), dog = $('.desk-wrap > .pup');
  const euro = v => '€' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  let turn = 0, answers = [], ready = 0;

  /* The buttons share the same place, so the second click of a double click doesn't count. */
  const once = act => () => {
    if (performance.now() < ready) return;
    ready = performance.now() + 450;
    act();
  };

  const mood = m => { dog.dataset.mood = ''; void dog.offsetWidth; dog.dataset.mood = m; };

  /* Earlier payments of the card. The height is the amount on a log scale from 1 to 10,000 euros. */
  function past(p) {
    const W = Math.min(396, Math.max(260, body.clientWidth - 36)), H = 104, days = Math.round(-Math.min(...p.past.map(q => q[0])));
    const x = d => 48 + (d + days) / days * (W - 106), y = v => 80 - Math.log10(Math.max(1, v)) / 4 * 70, snap = v => Math.round(v / 2) * 2;
    const ticks = [1, 100, 10000].map(v => `<line x1="40" x2="${W - 8}" y1="${y(v)}" y2="${y(v)}" stroke="var(--screen-line)" stroke-width="1"/><text x="34" y="${y(v) + 4}" text-anchor="end">€${v >= 1000 ? v / 1000 + 'k' : v}</text>`).join('');
    const dots = p.past.map(([d, v]) => `<rect x="${snap(x(d)) - 3}" y="${snap(y(v)) - 3}" width="6" height="6" fill="var(--text-2)"/>`).join('');
    const nx = snap(x(0)) + 14, ny = snap(y(p.amount));
    return `<svg class="past" viewBox="0 0 ${W} ${H}" role="img" aria-label="${p.past.length} earlier payments of this card in ${days} days, and the new one of ${euro(p.amount)}">
      ${ticks}${dots}<text x="44" y="${H - 5}">${days} days ago</text><g class="now"><rect x="${nx - 6}" y="${ny - 6}" width="12" height="12" fill="var(--alert)"/><text x="${nx + 10}" y="${ny + 4}">now</text></g></svg>`;
  }

  /* The window only grows, so the page does not jump between payments. */
  const hold = () => { body.style.minHeight = Math.max(parseFloat(body.style.minHeight) || 0, body.offsetHeight) + 'px'; };
  addEventListener('resize', () => { body.style.minHeight = ''; });

  function show() {
    const p = PAYMENTS[turn];
    count.textContent = `${turn + 1} of ${PAYMENTS.length}`;
    title.textContent = 'Would you stop this payment?';
    body.innerHTML = `
      <div class="pay"><span class="amount">${euro(p.amount)}</span><p class="shop">${p.shop}<span>${p.place}</span></p></div>
      <ul class="facts">${p.facts.map(f => `<li>${f}</li>`).join('')}</ul>
      ${past(p)}
      <div class="choice"><button class="btn" type="button" data-stop="1">Stop it</button><button class="btn quiet" type="button" data-stop="0">Let it pass</button></div>`;
    $$('[data-stop]', body).forEach(b => b.addEventListener('click', once(() => judge(b.dataset.stop === '1'))));
    mood('calm');
    hold();
  }

  function judge(stop) {
    const p = PAYMENTS[turn], right = stop === p.fraud, modelRight = p.alert === p.fraud;
    answers.push({ right, modelRight });
    $('.facts', body).hidden = true;
    $('.choice', body).outerHTML = `
      <div class="verdict" role="status">
        <span class="stamp ${p.fraud ? 'fraud' : 'genuine'}">${p.fraud ? 'Fraud' : 'Genuine'}</span>
        <p><strong>${right ? 'You were right.' : 'You were wrong.'}</strong> ${p.truth} ${p.said}</p>
        <p class="why">${p.alert ? 'The reasons for the alert' : 'What looked normal'}</p>
        <ul class="chips ${p.alert ? 'hot' : 'cool'}">${p.why.map(w => `<li class="chip">${w}</li>`).join('')}</ul>
      </div>
      <div class="choice one"><button class="btn" type="button" id="next">${turn < PAYMENTS.length - 1 ? 'Next payment' : 'See the result'}</button></div>`;
    hold();
    mood(p.alert ? 'bark' : 'sleep');
    document.dispatchEvent(new CustomEvent('verdict', { detail: p.alert }));
    $('#next').addEventListener('click', once(() => { turn++; turn < PAYMENTS.length ? show() : finish(); focusFirst(); }));
    $('#next').focus({ preventScroll: true });
  }

  function finish() {
    const you = answers.filter(a => a.right).length, model = answers.filter(a => a.modelRight).length;
    const row = (who, key) => `<span class="who">${who}</span><span class="dots">${answers.map(a => `<i class="${a[key] ? 'right' : 'wrong'}">${icon(a[key] ? 'check' : 'cross')}</i>`).join('')}</span>`;
    count.textContent = `${you} of ${PAYMENTS.length}`;
    title.textContent = 'Your shift is over';
    body.innerHTML = `
      <div class="score" role="img" aria-label="You were right in ${you} of 5 payments and the model in ${model} of 5">${row('You', 'right')}${row('The model', 'modelRight')}</div>
      <p>I chose five payments that show where the model works and where it fails. It raised a false alarm with a real customer, and it missed a stolen card that bought groceries close to home.</p>
      <p class="more">That is why I design systems that keep an analyst in the loop.</p>
      <div class="choice"><a class="btn" href="#job">This is my job</a><button class="btn quiet" type="button" id="again">Play again</button></div>`;
    mood('happy');
    Story.add('desk', `I was right in ${you} of 5 payments at the fraud desk, and the model in ${model}.`);
    $('#again').addEventListener('click', once(() => { turn = 0; answers = []; show(); focusFirst(); }));
  }

  const focusFirst = () => {
    $('.btn', body).focus({ preventScroll: true });
    if ($('.desk').getBoundingClientRect().top < 60) $('.desk').scrollIntoView({ block: 'start' });
  };
  show();
})();

/* The belt under the desk: one card every 1.9 seconds, the rate of the simulated bank (46,000 a day). */
(function belt() {
  const canvas = $('.belt'), ctx = canvas.getContext('2d'), EVERY = 86400 / 46000, GAP = 26, H = 64, TOP = 40;
  const pictures = {}, names = ['cards', 'belt', 'gate'];
  let ready = 0, W = 0, shown = true, last = 0, time = 0, cards = [], flash = null;
  names.forEach(n => { const im = new Image(); im.onload = () => { if (++ready === names.length) start(); }; im.src = `img/${n}.png`; pictures[n] = im; });

  const newCard = x => ({ x, kind: Math.floor(Math.random() * 5), alert: Math.random() < 165 / 46000 });
  function size() {
    W = Math.ceil(canvas.clientWidth / 3); canvas.width = W; canvas.height = H; ctx.imageSmoothingEnabled = false;
    cards = []; for (let x = W + 10; x > -GAP; x -= GAP) cards.push(newCard(x));
    draw();
  }
  function draw() {
    const gate = Math.round(Math.min(W * .12 + 6, W - 60)), shift = Math.floor(time * GAP / EVERY) % 16;
    ctx.clearRect(0, 0, W, H);
    for (let x = -16 + shift; x < W; x += 16) { ctx.drawImage(pictures.belt, 0, 0, 16, 8, x, TOP, 16, 8); }
    for (let x = 0; x < W; x += 16) ctx.drawImage(pictures.belt, 0, 8, 16, 16, x, TOP + 8, 16, 16);
    let light = 0;
    for (const c of cards) {
      ctx.drawImage(pictures.cards, (c.alert ? 5 : c.kind) * 15, 0, 15, 11, Math.round(c.x), TOP - 10, 15, 11);
      if (c.x > gate + 2 && c.x < gate + 22) light = c.alert ? 2 : 1;
    }
    if (flash && performance.now() < flash.until) light = flash.alert ? 2 : 1;
    ctx.drawImage(pictures.gate, light * 38, 0, 38, 60, gate, 4, 38, 60);
  }
  function step(now) {
    requestAnimationFrame(step);
    if (!shown || still() || document.hidden || now - last < 50) return;
    const dt = Math.min(.2, (now - last) / 1000); last = now; time += dt;
    for (const c of cards) c.x += dt * GAP / EVERY;
    if (cards.length && cards[cards.length - 1].x > 0) cards.push(newCard(cards[cards.length - 1].x - GAP));
    if (cards[0].x > W + 20) cards.shift();
    draw();
  }
  function start() {
    size(); addEventListener('resize', size);
    new IntersectionObserver(([e]) => { shown = e.isIntersecting; }).observe(canvas);
    document.addEventListener('verdict', e => { flash = { alert: e.detail, until: performance.now() + 1800 }; draw(); });
    if (!calm.matches) requestAnimationFrame(step);
  }
})();
