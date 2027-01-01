/* The fraud system: Little Mai pulls the cable of a machine, and the payments wait until it comes back.
   The behavior and the times come from the crash test of the project (benchmarks/README.md). */
(function cables() {
  const box = $('#cables'), room = $('#app-fraud'), NAMES = ['bank', 'kafka', 'scoring', 'alerts'];
  const TEXT = {
    bank: ['The bank', 'The bank sends nothing now. Its clock is stored in Kafka, so it will go on from the same second.', 'The bank goes on from the same second.', 'the bank'],
    kafka: ['Kafka', 'The bank can’t deliver its payments, so its clock stops too. In the test, there were no scores for 12.7 seconds.', 'Kafka is on again, and the payments go on.', 'Kafka'],
    scoring: ['The scoring', 'The payments wait in Kafka, in order. The ones that were on the belt went back to the line, so none is counted twice. In the test, the service was back in 1.2 seconds.', 'The scoring is on again, and the payments that were waiting get their scores.', 'the scoring'],
    alerts: ['The alerts', 'The payments still get their scores, and the alerts wait in Kafka. In the test, this database was off for 20 seconds, and no alert was lost.', 'The database is on again, and it receives the alerts that were waiting.', 'the database of the alerts']
  };
  const off = () => NAMES.filter(n => !on[n]).map(n => TEXT[n][3]), list = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} are` : `${names[0]} is`;
  box.innerHTML = `
    <h3>What if Little Mai pulls a cable?</h3>
    <p>The bank sends payments. Kafka keeps them in order, the scoring gives each one a score, and the alerts go to a database for the analysts. Choose a machine, and she will unplug it.</p>
    <div class="switches">${NAMES.map(n => `<button class="switch" type="button" role="switch" aria-checked="true" data-part="${n}">${TEXT[n][0]}</button>`).join('')}</div>
    <div class="play-scene"><canvas aria-hidden="true"></canvas></div>
    <dl class="tally"><div><dt>Payments</dt><dd>0</dd></div><div><dt>Waiting</dt><dd>0</dd></div><div><dt>Scored</dt><dd>0</dd></div><div class="good"><dt>Lost</dt><dd>0</dd></div></dl>
    <p class="now" role="status">All the machines are on.</p>
    <p class="proof" hidden>In the real test I killed the four containers one after the other, with 340 payments per second. At the end I compared 1,400,705 payments with the ones in the simulation. None was missing, and none was there twice.</p>
    <p class="note">Here one in eight payments raises an alert, so you can see them. In the simulated bank it is one in 280.</p>`;
  const buttons = $$('.switch', box), numbers = $$('.tally dd', box), now = $('.now', box), COLORS = ['#3d6296', '#c9973c', '#7552a0', '#35656c', '#978b98'];
  const on = { bank: true, kafka: true, scoring: true, alerts: true }, pulled = new Set();
  let sent = 0, scored = 0, clock = 0, release = 0, lamp = 0, lampFor = 0, belt = 0, walk = 0;
  let toKafka = [], line = [], toScore = [], after = [], held = [], flights = [], jobs = [];
  const dog = { x: null, left: false };

  const place = W => ({ bank: 1, kafka: Math.round(W * .285), scoring: Math.round(W * .55), alerts: W - 39 });
  const spot = (W, name) => Math.max(2, Math.min(W - 34, place(W)[name] + 2));

  /* One step of the system. Kafka keeps what the next machine can't take. */
  function flow(dt) {
    const at = place(view.W), kafka = at.kafka - at.bank - 30, gate = at.scoring - at.kafka - 16;
    if (on.kafka) {
      if (on.bank && (clock += dt) > .55) { clock = 0; sent++; toKafka.push({ p: 0, kind: sent % 5, alert: sent % 8 === 5 }); }
      toKafka.forEach(c => { c.p += 36 * dt; });
      while (toKafka.length && toKafka[0].p > kafka) line.push(toKafka.shift());
      if (on.scoring) {
        const late = line.length > 2;
        release += dt;
        if (line.length && release > (late ? .17 : .5)) { release = 0; toScore.push({ ...line.shift(), p: 0, v: late ? 90 : 36 }); }
        toScore.forEach(c => { c.p += c.v * dt; });
        while (toScore.length && toScore[0].p > gate) {
          const c = toScore.shift();
          scored++; lamp = c.alert ? 2 : 1; lampFor = .45;
          if (!c.alert) after.push({ ...c, p: 0 });
          else if (on.alerts) flights.push({ t: 0, from: 'scoring', to: 'alerts' });
          else flights.push({ t: 0, from: 'scoring', to: 'kafka' });
        }
      }
      if (on.alerts && held.length && !flights.some(f => f.from === 'kafka' && f.t < .3)) { held.pop(); flights.push({ t: 0, from: 'kafka', to: 'alerts' }); }
    }
    after.forEach(c => { c.p += 44 * dt; });
    after = after.filter(c => at.scoring + 12 + c.p < view.W + 2);
    flights.forEach(f => { f.t += dt * 1.7; if (f.t >= 1 && f.to === 'kafka') held.push(1); });
    flights = flights.filter(f => f.t < 1);
    if ((lampFor -= dt) <= 0) lamp = 0;
    if (on.kafka) belt += 36 * dt;
  }

  /* Little Mai runs to the machine and pulls. */
  function errands(dt) {
    if (!jobs.length) return;
    const goal = spot(view.W, jobs[0]), gap = goal - dog.x, step = 150 * dt;
    if (Math.abs(gap) > step) { dog.x += Math.sign(gap) * step; dog.left = gap < 0; walk += dt * 13; return; }
    dog.x = goal;
    unplug(jobs.shift());
  }
  function unplug(name) {
    on[name] = false; pulled.add(name);
    if (name === 'scoring') { line = [...toScore, ...line]; toScore = []; }
    now.textContent = off().length > 1 ? `Now ${list(off())} off. Each machine goes on from the same place when you plug it in again.` : TEXT[name][1];
    Story.add('cables', `I let Little Mai unplug ${pulled.size} of the 4 machines of the fraud system, and it lost no payments.`);
    reveal(now);
  }
  function plug(name) {
    if (jobs.includes(name)) { jobs = jobs.filter(j => j !== name); return; }
    on[name] = true;
    now.textContent = off().length ? `${TEXT[name][3].replace(/^t/, 'T')} is on again, and ${list(off())} still off.` : TEXT[name][2];
    $('.proof', box).hidden = false;
    reveal(now);
  }

  const view = scene($('canvas', box), {
    height: 96, least: 190, images: ['hall-red', 'machines', 'gate', 'belt', 'cards', 'pup-sit', 'pup-walk'],
    step(dt) { flow(dt); errands(dt); count(); return true; },
    paint(s) {
      const at = place(s.W);
      if (dog.x === null) dog.x = s.W - 40;
      s.tile('hall-red', 32, 96, 0);
      for (let x = -16 + Math.floor(belt) % 16; x < s.W; x += 16) s.picture('belt', 0, 16, 20, x, 44);
      const card = (c, x) => s.picture('cards', c.kind, 15, 11, x, 34);
      toKafka.forEach(c => card(c, at.bank + 24 + c.p));
      toScore.forEach(c => card(c, at.kafka + 28 + c.p));
      after.forEach(c => card(c, at.scoring + 12 + c.p));
      s.picture('machines', on.bank ? 0 : 1, 38, 60, at.bank, 4);
      s.picture('machines', on.kafka ? 2 : 3, 38, 60, at.kafka, 4);
      on.scoring ? s.picture('gate', lamp, 38, 60, at.scoring, 4) : s.picture('machines', 6, 38, 60, at.scoring, 4);
      s.picture('machines', on.alerts ? 4 : 5, 38, 60, at.alerts, 4);
      [...held.map(() => '#d02c1a'), ...line.map(c => COLORS[c.kind])].slice(0, 25).forEach((color, i) => {
        const x = at.kafka + 4 + i % 5 * 6, y = 22 + Math.floor(i / 5) * 7;
        s.rect(color, x, y, 5, 4); s.rect('#fff3e2', x + 1, y + 2, 2, 1);
      });
      flights.forEach(f => {
        const a = at[f.from] + 12, b = at[f.to] + 12;
        s.picture('cards', 5, 15, 11, a + (b - a) * f.t, 32 - 26 * Math.sin(Math.PI * f.t) - 10 * f.t);
      });
      NAMES.forEach(n => {
        const x = at[n] + 18;
        s.rect('#130e14', x - 4, 71, 11, 8); s.rect('#978b98', x - 3, 72, 9, 6); s.rect('#130e14', x - 1, 74, 1, 2); s.rect('#130e14', x + 3, 74, 1, 2);
        if (on[n]) { s.rect('#ee6a3f', x + 1, 64, 1, 8); s.rect('#130e14', x - 2, 71, 7, 5); s.rect('#f3c553', x - 1, 72, 5, 3); }
        else { s.rect('#ee6a3f', x + 9, 64, 1, 14); s.rect('#ee6a3f', x + 1, 80, 9, 1); s.rect('#ee6a3f', x + 9, 77, 1, 4); s.rect('#130e14', x - 5, 78, 7, 5); s.rect('#f3c553', x - 4, 79, 5, 3); s.rect('#cfc4cb', x - 6, 80, 1, 1); }
      });
      if (jobs.length) s.picture('pup-walk', Math.floor(walk) % 4, 33, 26, dog.x, 69, dog.left);
      else s.picture('pup-sit', NAMES.every(n => on[n]) ? Math.floor(belt / 14) % 2 : 3, 30, 21, dog.x, 74);
    }
  });
  function count() {
    const waiting = toKafka.length + line.length + toScore.length;
    [sent, waiting, scored, sent - waiting - scored].forEach((v, i) => { const t = v.toLocaleString('en-US'); if (numbers[i].textContent !== t) numbers[i].textContent = t; });
  }
  /* The state of some seconds later, for the start and for the visitors without animations. */
  function jump(seconds) { while (jobs.length) errands(1); for (let t = 0; t < seconds; t += .05) flow(.05); count(); view.draw(); }

  buttons.forEach(b => b.addEventListener('click', () => {
    const name = b.dataset.part, stop = b.getAttribute('aria-checked') === 'true';
    b.setAttribute('aria-checked', !stop);
    stop ? jobs.push(name) : plug(name);
    still() ? jump(stop ? 6 : 9) : view.run();
  }));
  room.addEventListener('opened', () => { if (!sent) jump(5); if (!still()) view.run(); });
})();
