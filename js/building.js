/* The building: the lights follow the chosen subject, and each room opens in its own window. */
(function lights() {
  const buttons = $$('.filter'), rooms = $$('.room'), text = $('#lit');
  buttons.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    buttons.forEach(o => o.setAttribute('aria-pressed', o === b));
    let n = 0;
    rooms.forEach(r => {
      const yes = f === 'all' || r.dataset.labels.split(' ').includes(f);
      r.classList.toggle('off', !yes);
      r.classList.remove('on');
      if (yes) { n++; void r.offsetWidth; r.classList.add('on'); }
    });
    text.textContent = f === 'all' ? '' : `${n} of ${rooms.length} rooms with the light on.`;
  }));
})();

/* Little Mai sleeps at the door until somebody wakes her up. */
(function bed() {
  const bed = $('.bed');
  let timer;
  bed.addEventListener('click', () => {
    bed.classList.add('awake');
    clearTimeout(timer);
    timer = setTimeout(() => bed.classList.remove('awake'), 2600);
    Story.add('mai', 'I woke up Little Mai.');
  });
})();

/* Each thing that the visitor plays gives a bone to Little Mai. The bones lie on the street, and at the end next to her. */
(function prizes() {
  const PLACES = { desk: '.desk', cables: '#app-fraud', bar: '#app-orus', bottles: '#app-iowa', memory: '#app-pipeline', weeks: '#app-feature', hours: '#app-api', bones: '#app-best2', orders: '#app-mage', ask: null };
  const keys = Object.keys(PLACES), won = new Set(), row = $('.bone-row'), heap = $('.heap');
  row.innerHTML = keys.map(() => '<i class="bone"></i>').join('');
  document.addEventListener('story', () => {
    keys.filter(k => Story.notes[k] && !won.has(k)).forEach(k => {
      won.add(k);
      if (PLACES[k]) $('.bar h2', $(PLACES[k])).insertAdjacentHTML('afterend', '<span class="prize"><i class="bone won"></i><span>A bone for Little Mai</span></span>');
      heap.insertAdjacentHTML('beforeend', '<i class="bone won"></i>');
    });
    $$('.bone', row).forEach((b, i) => b.classList.toggle('won', i < won.size));
    if (!won.size) return;
    Story.bones = `${won.size} of ${keys.length}`;
    $('.ground-note').textContent = won.size === keys.length ? `Little Mai has the ${keys.length} bones. Thank you for playing.` : `Little Mai has ${won.size} of ${keys.length} bones. There is one in each project, one at the fraud desk, and one in the interview.`;
  });
})();

(function windows() {
  const open = (id, keep) => {
    const w = $('#app-' + id);
    if (!w || w.open) return;
    w.showModal(); w.scrollTop = 0;
    w.dispatchEvent(new Event('opened'));
    if (!keep) history.replaceState(null, '', '#open-' + id);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (b) open(b.dataset.open);
    if (e.target.closest('[data-close]') || e.target.matches('dialog.app')) e.target.closest('dialog').close();
  });
  $$('dialog.app').forEach(w => w.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search)));
  const fromHash = () => { const m = location.hash.match(/^#open-(\w+)$/); if (m) open(m[1], true); };
  addEventListener('hashchange', fromHash);
  addEventListener('DOMContentLoaded', fromHash); // the games listen to the opening of their window, and their scripts come after this one
})();
