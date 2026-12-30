/* The interview: the visitor asks with the buttons or with the objects of the room, and José answers. */
(function interview() {
  const box = $('.interview'), said = $('#said'), man = $('.office-jose'), dog = $('.office-mai');
  const buttons = $$('.ask-btn', box), spots = $$('.spot', box), asked = new Set();
  const small = matchMedia('(max-width: 720px), (max-height: 600px)'); // the same limits are in style.css
  const hello = said.innerHTML, answers = new Map(buttons.map(b => [b.dataset.ask, $('.reply', b.parentNode).innerHTML]));
  let last = null, quiet;

  /* The text appears line by line. */
  function lines(el) {
    const n = Math.max(1, Math.round(el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight)));
    el.style.setProperty('--n', n);
    el.style.setProperty('--t', n * .16 + 's');
    el.classList.add('line');
  }
  const invite = once => asked.size < 3 || (once && ![3, buttons.length].includes(asked.size)) ? '' : `<span class="more">${asked.size === buttons.length ? 'You asked me everything. Now I have a question for you: when can we talk?' : 'We can talk about the rest.'} <a href="#contact">Write to me</a></span>`;

  /* Small screens open the answer under its question, and the others show it next to the room. */
  function paint() {
    buttons.forEach(b => {
      const id = b.dataset.ask;
      b.classList.toggle('done', asked.has(id));
      b.removeAttribute(small.matches ? 'aria-pressed' : 'aria-expanded');
      small.matches ? b.setAttribute('aria-expanded', b.parentNode.classList.contains('open')) : b.setAttribute('aria-pressed', id === last);
    });
    spots.forEach(s => s.classList.toggle('now', s.dataset.ask === last));
    if (small.matches || !last) { said.innerHTML = hello; return; }
    const button = buttons.find(b => b.dataset.ask === last);
    said.innerHTML = `<p class="who">José</p><p class="asked">${button.textContent}</p><p>${answers.get(last)}</p>${invite() && `<p>${invite()}</p>`}`;
    lines($('.asked + p', said));
  }

  function ask(id, fromRoom) {
    const item = buttons.find(b => b.dataset.ask === id).parentNode, reply = $('.reply', item);
    if (small.matches && !fromRoom && item.classList.contains('open')) { item.classList.remove('open'); paint(); return; }
    asked.add(id); last = id;
    if (small.matches) {
      item.classList.add('open');
      reply.innerHTML = answers.get(id) + invite(true);
      lines(reply);
    }
    paint();
    const all = asked.size === buttons.length, words = answers.get(id).split(' ').length;
    dog.classList.toggle('glad', id === 'mai');
    man.classList.remove('glad');
    man.classList.add('talk');
    clearTimeout(quiet);
    quiet = setTimeout(() => { man.classList.remove('talk'); man.classList.toggle('glad', all); }, Math.min(3200, 700 + words * 45));
    Story.add('ask', `I asked José ${asked.size} of ${buttons.length} questions in the interview.`);
    if (small.matches) item.scrollIntoView({ block: 'nearest' }); // after Story.add(), which can add a line to the note about the bones
  }

  const hint = (id, on) => [...buttons, ...spots].forEach(e => e.classList.toggle('hint', on && e.dataset.ask === id));
  [...buttons, ...spots].forEach(e => {
    e.addEventListener('click', () => ask(e.dataset.ask, e.matches('.spot')));
    e.addEventListener('pointerenter', p => { if (p.pointerType === 'mouse') hint(e.dataset.ask, true); });
    e.addEventListener('pointerleave', () => hint(e.dataset.ask, false));
  });
  small.addEventListener('change', () => { if (last) buttons.find(b => b.dataset.ask === last).parentNode.classList.add('open'); paint(); });
  paint();
})();
