/* MageML: the visitor tries to break a pipeline. The rules are the ones of the two pages that the note links.
   The old model that answers when the new one fails is in docs/production/pipeline-services/, on the same site. */
(function orders() {
  const box = $('#orders'), room = $('#app-mage'), KINDS = ['good', 'amount', 'email', 'country', 'id', 'fixed'], GAP = 34, SPEED = 30;
  const TRICKS = {
    amount: ['An amount of −3', 'The contract doesn’t accept negative amounts. The order goes to the quarantine with the name of the rule that it broke, and the rest go on.'],
    email: ['An email without @', 'That isn’t an email, so the order goes to the quarantine. Somebody can fix it and load it again.'],
    country: ['A new country', 'The contract expects orders from CR, US, and DE, and this one comes from FR. That rule only warns, so the order goes on and you get a note.'],
    id: ['An order without its number', 'In this contract, an order without its number stops the pipeline. The order doesn’t reach the model, and nothing moves until you fix it.'],
    model: ['A new model that fails', 'The new model failed with an order, and the old one answered in its place, so the customer didn’t notice. The limit is 1% of errors, so the new model went back by itself.']
  };
  const page = (path, title) => `<a href="https://jospablo777.github.io/mage-ml/docs/guides/${path}/" target="_blank" rel="noopener noreferrer">${title}</a>`;
  box.innerHTML = `
    <h3>Can you break this pipeline?</h3>
    <p>Orders come in, a contract checks them, and a model gives each one a score. Send something bad and see what happens.</p>
    <div class="play-scene"><canvas aria-hidden="true"></canvas></div>
    <p class="now tall" role="status">All the orders are good for now.</p>
    <div class="stop-box"><div class="picks" role="group" aria-label="Things to send">${Object.entries(TRICKS).map(([k, t]) => `<button class="pick" type="button" data-trick="${k}">${t[0]}</button>`).join('')}</div>
    <button class="btn" type="button" id="fix" hidden>Give it a number</button></div>
    <p class="note">The orders are invented. The rules come from two pages of the documentation of MageML, ${page('blocks/contracts-quarantine', 'Quarantine bad rows with a data contract')} and ${page('pipelines/model-rollout', 'Roll out a new model version')}.</p>`;
  const now = $('.now', box), fix = $('#fix', box), tried = new Set();
  let line = [], next = 0, belt = 0, moving = true, lamp = 0, lampFor = 0, hole = 0, bin = [], note = 0, face = 0, waiting = [];
  let rival = null; // the new model: how far it came down, the orders that it saw and its face
  const place = W => ({ gate: Math.round(W * .21), old: W - 45, rival: W - 91 });

  const light = (state, seconds) => { lamp = state; lampFor = seconds; };
  function say(kind) {
    now.innerHTML = TRICKS[kind][1];
    tried.add(kind);
    $(`[data-trick="${kind}"]`, box).classList.add('done');
    if (tried.size === 5) now.innerHTML += ' <strong>You tried all five.</strong> My team at IBM runs MageML in production.';
    Story.add('orders', `I tried ${tried.size} of 5 ways to break the pipeline.`);
    reveal(now);
  }

  /* While the pipeline is stopped, its only button is the one that fixes the order. */
  function hold(stop) { fix.hidden = !stop; $('.picks', box).style.visibility = stop ? 'hidden' : ''; if (stop && box.contains(document.activeElement)) fix.focus({ preventScroll: true }); }
  function check(o) {
    o.seen = true;
    if (o.kind === 'good' || o.kind === 'fixed') light(1, .4);
    else if (o.kind === 'country') { light(2, 1.4); note = 1.4; say('country'); }
    else if (o.kind === 'id') { light(4, 1e9); moving = false; hold(true); say('id'); }
    else { light(3, 1.1); hole = 1.1; o.fall = 0; say(o.kind); }
  }
  function step(dt) {
    const at = place(view.W);
    lampFor -= dt; if (lampFor <= 0) lamp = 0;
    hole -= dt; note -= dt; face -= dt;
    if (moving) {
      belt += SPEED * dt; next -= SPEED * dt;
      if (next <= 0) { next = GAP; line.push({ x: -18, kind: waiting.shift() || 'good' }); }
      line.forEach(o => { if (o.fall === undefined) o.x += SPEED * dt; });
    }
    line.forEach(o => {
      if (o.fall !== undefined) { o.fall += dt; if (o.fall > .58) { o.gone = true; bin.push(o.kind); } return; }
      if (!o.seen && o.x >= at.gate + 14) { o.x = at.gate + 14; check(o); }
      if (rival && rival.down >= 1 && !rival.leaves && !o.tried && o.x >= at.rival + 12) {
        o.tried = true;
        if (++rival.saw === 1) { rival.face = 1; o.gone = true; } else { rival.face = 2; rival.leaves = true; rival.wait = 2.6; }
      }
      if (o.x >= at.old + 10) {
        o.gone = true; face = .5;
        if (rival && rival.leaves && o.tried) say('model');
      }
    });
    line = line.filter(o => !o.gone);
    if (rival) {
      if (rival.leaves) { rival.wait -= dt; if (rival.wait < 0) rival.down -= dt * 1.2; if (rival.down <= 0) rival = null; }
      else rival.down = Math.min(1, rival.down + dt * 1.2);
    }
    return true;
  }

  const view = scene($('canvas', box), {
    height: 96, least: 190, images: ['hall-dark', 'contract', 'models', 'orders', 'belt', 'bin'],
    step,
    paint(s) {
      const at = place(s.W);
      s.tile('hall-dark', 32, 96, 0);
      for (let x = -16 + Math.floor(belt) % 16; x < s.W; x += 16) s.picture('belt', 0, 16, 20, x, 44);
      if (hole > 0) { s.rect('#130e14', at.gate + 11, 44, 23, 20); s.rect('#f3c553', at.gate + 11, 44, 2, 3); s.rect('#f3c553', at.gate + 32, 44, 2, 3); }
      line.forEach(o => s.picture('orders', KINDS.indexOf(o.kind), 17, 14, o.x, 31 + (o.fall === undefined ? 0 : 120 * o.fall * o.fall)));
      s.picture('bin', 0, 48, 24, at.gate - 1, 71);
      bin.forEach((kind, i) => { if (i < 6) s.picture('orders', KINDS.indexOf(kind), 17, 14, at.gate + 2 + (i * 13) % 27, 72 - Math.floor(i / 2) * 2); });
      s.picture('bin', 1, 48, 24, at.gate - 1, 71);
      s.picture('contract', lamp === 4 && !still() && Math.floor(performance.now() / 300) % 2 ? 0 : lamp, 46, 60, at.gate, 4);
      s.picture('models', face > 0 ? 1 : 0, 40, 60, at.old, 4);
      if (rival) {
        const y = 4 - Math.round((1 - rival.down) * 66);
        s.rect('#130e14', at.rival + 19, 0, 3, Math.max(0, y + 4)); s.rect('#f3c553', at.rival + 20, 0, 1, Math.max(0, y + 4));
        s.picture('models', 2 + rival.face, 40, 60, at.rival, y);
      }
      if (note > 0) { s.rect('#130e14', at.gate + 47, 8, 11, 15); s.rect('#f3c553', at.gate + 48, 9, 9, 13); s.rect('#130e14', at.gate + 52, 11, 2, 6); s.rect('#130e14', at.gate + 52, 19, 2, 2); }
    }
  });
  /* The state after some seconds, for the start and for the visitors without animations. */
  function jump(seconds) { for (let t = 0; t < seconds && moving; t += .05) step(.05); view.draw(); }
  function send(kind) {
    if (kind === 'model') { if (!rival) rival = { down: 0, saw: 0, face: 0 }; }
    else { waiting.push(kind); next = Math.min(next, 12); }
    if (still()) jump(kind === 'model' ? 7 : 3.4);
  }
  $$('[data-trick]', box).forEach(b => b.addEventListener('click', () => send(b.dataset.trick)));
  fix.addEventListener('click', () => {
    const o = line.find(l => l.kind === 'id');
    o.kind = 'fixed'; moving = true; light(1, .6);
    hold(false);
    now.textContent = 'The order has its number, and the pipeline goes on.';
    $('[data-trick="id"]', box).focus({ preventScroll: true });
    if (still()) jump(2);
  });
  room.addEventListener('opened', () => { if (!line.length) jump(9); if (!still()) view.run(); });
})();
