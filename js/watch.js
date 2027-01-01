/* The monitoring: the visitor chooses what goes wrong at the simulated bank, and four lights tell what the monitor notices.
   These are seven days of one bank of the study (benchmarks/monitor.py). The lights follow the rules of diagnose.py. */
(function watch() {
  const box = $('#watch'), room = $('#app-monitor');
  const QUESTIONS = ['Is the data whole?', 'Do the payments look as before?', 'Does the model score as before?', 'Does it still find the fraud?'];
  const ANSWERS = { o: 'As always', w: 'Different', a: 'Look here', f: 'Because of it' }, STATES = ['o', 'w', 'a', 'f'];
  /* Each day has its alerts, its thefts, the thefts that the model found, the euros that it lost, and the four answers. */
  const DAYS = {
    calm: [[228,140,124,549,'oooo'],[149,76,52,1769,'oooo'],[159,71,57,748,'oooo'],[183,80,67,722,'oooo'],[185,82,72,552,'oooo'],[162,70,49,1720,'oooo'],[131,45,33,421,'oooo']],
    price_rise: [[258,140,125,545,'owoo'],[179,76,52,1769,'owoo'],[186,71,57,748,'owoo'],[215,80,67,722,'owoo'],[230,82,72,552,'owoo'],[201,70,49,1720,'owoo'],[174,45,33,421,'owoo']],
    missing_devices: [[596,140,119,1131,'affo'],[544,76,54,665,'affo'],[589,71,55,1122,'affo'],[578,80,62,1045,'affo'],[563,82,69,629,'affo'],[550,70,47,2209,'affo'],[515,45,29,1864,'affo']],
    game_credits: [[1567,140,124,549,'ofao'],[1611,76,52,1769,'ofao'],[1377,71,57,748,'ofao'],[1629,80,67,722,'ofao'],[1587,82,71,559,'ofao'],[1442,70,49,1720,'ofao'],[1389,45,33,421,'ofao']],
    fraud_wave: [[320,276,216,3228,'oooa'],[339,297,242,4927,'oofa'],[324,261,223,4942,'oooa'],[256,183,138,3264,'oooa'],[318,246,205,1645,'oooa'],[254,206,142,4840,'oooa'],[230,178,132,2919,'oooa']],
    careful_fraudsters: [[183,140,79,5833,'oooo'],[129,76,33,5923,'oooa'],[129,71,28,5294,'oooa'],[158,80,43,7400,'oooa'],[162,82,49,3175,'oooa'],[134,70,21,6914,'oooa'],[108,45,9,2611,'oooa']],
    lost_reports: [[228,140,124,549,'oooo'],[149,76,52,1769,'oooa'],[159,71,57,748,'oooa'],[183,80,67,722,'oooa'],[185,82,72,552,'oooa'],[162,70,49,1720,'oooa'],[131,45,33,421,'oooa']]
  };
  const WAYS = {
    price_rise: ['Prices rise', 'The payments look different.', 'Everything costs 40% more, so the amounts moved away from the ones of the training. The model still finds 81% of the thefts, and there is nothing to repair. That is why this light is yellow.'],
    missing_devices: ['Shops forget a field', 'The data is not whole.', 'Most online shops stopped sending the device. The model finds that suspicious, so the alerts go from 171 to 562 a day, and only 11% are right. The shops have to send the field again. The model stays as it is.'],
    game_credits: ['A game gets popular', 'Nine times as many alerts, and the same fraud.', 'The players buy credits in small payments, one after the other, as only bots did before. Today a rule can let them pass. The next model has to learn this habit.'],
    fraud_wave: ['More thieves', 'Three times as many thefts.', 'They come in the known ways, and the model finds 79% of them, as always. It needs no new training. The analysts need more hands, because the alerts go from 171 to 292 a day.'],
    careful_fraudsters: ['The thieves learn', 'The model finds less fraud.', 'Now the thieves copy the habits of their victims: the city, the device, the shop, and the hour. The payments look as always, and only the calls of the victims show the problem. The model found 80% of the thefts, and now it finds 46%. It needs a new training.'],
    lost_reports: ['The calls get lost', 'The bank hears of less fraud.', 'It looks like good news. But 70% of the calls never reached the system, and the model raises as many alerts as before, so the thieves are still there. Somebody has to find the calls before a new model learns from these days.']
  };
  box.innerHTML = `
    <h3>Break the bank</h3>
    <p>Choose what goes wrong. A week passes in the simulated bank, and each night the monitor asks the same four questions. See which light turns on, and what it means for the model.</p>
    <div class="picks" role="group" aria-label="What goes wrong">${Object.entries(WAYS).map(([k, w]) => `<button class="pick" type="button" data-trick="${k}" aria-pressed="false">${w[0]}</button>`).join('')}</div>
    <div class="play-scene stays"><canvas aria-hidden="true"></canvas></div>
    <ul class="lights">${QUESTIONS.map(q => `<li data-state="o"><span>${q}</span> <strong>As always</strong></li>`).join('')}</ul>
    <dl class="tally"><div><dt>Thefts found</dt><dd></dd></div><div><dt>Alerts a day</dt><dd></dd></div><div><dt>Right alerts</dt><dd></dd></div><div><dt>Lost a day</dt><dd></dd></div></dl>
    <p class="now tall" role="status">In a calm week the model finds 80% of the thefts. The analysts get 171 alerts a day, and 38% of them are right.</p>
    <p class="proof" hidden></p>
    <p class="note">These are the numbers of one of the six simulated banks of my study. Each folder is 10 alerts, and each thief is 10 thefts that the model missed.</p>`;
  const picks = $$('.pick', box), lights = $$('.lights li', box), numbers = $$('.tally dd', box), now = $('.now', box), proof = $('.proof', box), tried = new Set();
  const COLORS = ['#f3c553', '#ee6a3f', '#fff3e2', '#7cc9c6', '#7fb0d8'], LENGTH = 1.3;
  let way = 'calm', day = 0, clock = 0, found = 0, since = 0, folders = 0, owed = 0, runs = [], answers = 'oooo', tail = 0;

  const whole = n => Math.round(n).toLocaleString('en-US');

  /* The morning after a day: the numbers so far, and the answers of the monitor. */
  function morning() {
    const week = DAYS[way].slice(0, day), sum = i => week.reduce((n, d) => n + d[i], 0);
    [Math.round(100 * sum(2) / sum(1)) + '%', whole(sum(0) / day), Math.round(100 * sum(2) / sum(0)) + '%', '€' + whole(sum(3) / day)].forEach((t, i) => { numbers[i].textContent = t; });
    answers = week[day - 1][4];
    lights.forEach((li, i) => { li.dataset.state = answers[i]; $('strong', li).textContent = ANSWERS[answers[i]]; });
    if (!found && answers !== 'oooo') notice();
  }
  function notice() {
    const [, title, text] = WAYS[way];
    found = day; since = 0; tried.add(way);
    $(`[data-trick="${way}"]`, box).classList.add('done');
    now.innerHTML = `<strong>Day ${day}. ${title}</strong> ${text}`;
    const both = tried.has('price_rise') && tried.has('careful_fraudsters');
    proof.hidden = !both && tried.size < 6;
    proof.textContent = tried.size === 6 ? 'You broke the bank in six ways, and only two of them need a new model: the players and the thieves that learn. The other four have another remedy.'
      : 'The prices changed the payments and did no harm. The thieves changed nothing that the first three questions can see, and the bank lost the most money. With one question, the monitor would miss one of the two.';
    Story.add('watch', `I broke the simulated bank in ${tried.size === 1 ? 'one way' : `${tried.size} ways`}, and the monitor noticed.`);
    reveal(now);
  }

  const view = scene($('canvas', box), {
    height: 96, least: 190, images: ['hall-sea', 'lamps', 'calendar', 'analysts', 'thief', 'pup-nap', 'pup-sit'],
    step(dt) {
      tail += dt; since += dt;
      if (day < 7) {
        const today = DAYS[way][day];
        clock += dt;
        owed += (today[1] - today[2]) / 10 * dt / LENGTH;
        if (owed >= 1) { owed--; runs.push({ x: -25, v: 92 + runs.length * 7 % 23, leg: 0 }); }
        if (clock >= LENGTH) { clock = 0; day++; morning(); }
      }
      runs.forEach(r => { r.x += r.v * dt; r.leg += dt * 11; });
      runs = runs.filter(r => r.x < view.W);
      folders += (goal() - folders) * Math.min(1, dt * 7);
      return true;
    },
    paint(s) {
      const right = s.W - 86, desk = Math.max(4, Math.round((right - 102) / 3));
      s.tile('hall-sea', 32, 96, 0);
      [...answers].forEach((a, i) => {
        const blink = a === 'a' && since < 2.4 && !still() && Math.floor(since * 5) % 2;
        s.picture('lamps', i * 5 + (blink ? 0 : STATES.indexOf(a) + 1), 20, 28, right + i * 21, 5);
      });
      history(s, right, 36);
      s.picture('calendar', 0, 22, 20, s.W - 24, 39);
      s.write(String(Math.max(1, Math.min(7, day + (day < 7 && clock > 0 ? 1 : 0)))), s.W - 14, 51, '#130e14');
      if (folders < 96) { s.picture('analysts', 0, 18, 18, desk + 5, 44); s.picture('analysts', 1, 18, 18, desk + 75, 44); }
      pile(s, desk);
      s.rect('#130e14', desk, 62, 98, 22); s.rect('#a8714a', desk + 1, 62, 96, 4); s.rect('#f7a872', desk + 1, 62, 96, 1); s.rect('#66402f', desk + 2, 67, 94, 16);
      for (let x = desk + 12; x < desk + 94; x += 16) s.rect('#33211f', x, 68, 1, 15);
      runs.forEach(r => s.picture('thief', Math.floor(r.leg) % 4, 25, 25, r.x, 70));
      const x = desk + 108, calm = answers === 'oooo';
      if (calm) s.picture('pup-nap', Math.floor(tail / 1.2) % 2, 34, 17, x, 78);
      else s.picture('pup-sit', answers.includes('a') && since < 2.4 ? [2, 0][Math.floor(since * 5) % 2] : Math.floor(tail * 2.4) % 2, 30, 21, x, 74);
    }
  });
  const goal = () => DAYS[way][Math.min(6, day)][0] / 10;

  /* The thefts of each day: green if the model found them, and red if nobody did. */
  function history(s, x, y) {
    s.rect('#130e14', x, y, 61, 27); s.rect('#13262b', x + 1, y + 1, 59, 25); s.rect('#35656c', x + 3, y + 23, 55, 1);
    for (let d = 0; d < 7; d++) {
      const [, thefts, caught] = DAYS[way][d], X = x + 4 + d * 8, tall = n => Math.round(n / 15);
      if (d >= day) { s.rect('#1f4048', X, y + 22, 5, 1); continue; }
      const green = tall(caught), red = Math.max(1, tall(thefts) - green);
      s.rect('#63c974', X, y + 23 - green, 5, green); s.rect('#ff5a45', X, y + 23 - green - red, 5, red);
    }
  }
  /* The alerts of the day wait on the desk. A mountain of them hides the analysts. */
  function pile(s, desk) {
    const n = Math.round(folders), cols = Math.min(6, Math.ceil(n / 24));
    [2, 3, 1, 4, 0, 5].slice(0, cols).forEach((c, k) => {
      const high = Math.floor(n / cols) + (k < n % cols ? 1 : 0), x = desk + 2 + c * 16;
      for (let i = 0; i < high; i++) {
        const y = 60 - 2 * i, d = [0, 1, 0, -1][(i + c) % 4];
        s.rect('#130e14', x + d, y, 15, 2); s.rect(COLORS[(i + c) % 5], x + 1 + d, y, 13, 1);
      }
      s.rect('#130e14', x, 61 - 2 * high, 15, 1);
    });
  }

  function begin(name) {
    way = name; day = 0; clock = 0; found = 0; owed = .5; answers = 'oooo';
    lights.forEach(li => { li.dataset.state = 'o'; $('strong', li).textContent = ANSWERS.o; });
    picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.trick === way));
  }
  /* The end of the week, for the visitors without animations. */
  function jump() { while (day < 7) { day++; morning(); } runs = []; folders = goal(); since = 9; view.draw(); }

  picks.forEach(b => b.addEventListener('click', () => {
    begin(b.dataset.trick);
    if (still()) { jump(); return; }
    now.textContent = 'The first day goes by.';
    view.run();
  }));
  begin('calm'); jump();
  room.addEventListener('opened', () => { if (still()) return; if (way === 'calm') begin('calm'); view.run(); });
})();
