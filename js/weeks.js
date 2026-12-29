/* The feature store: the visitor chooses the newest week that the model can know.
   The bottles and the errors come from the tutorial of the project, in the section "One wrong date". */
(function weeks() {
  const box = $('#weeks'), WEEKS = [['Dec 1', '7', 1027], ['Dec 8', '14', 897], ['Dec 15', '21', 916], ['Dec 22', '28', 1826], ['Dec 29', 'Jan 4']], NEWEST = 2;
  box.innerHTML = `
    <h3>Which is the newest box that the model can open?</h3>
    <p>Today is Monday, December 22, 2025. The model has to forecast how much cream liqueur the Fareway stores will buy, and each box keeps the bottles of one week, from Monday to Sunday.</p>
    <div class="crates" role="group" aria-label="Weeks">${WEEKS.map(([a, b], i) => `<button class="crate" type="button" data-i="${i}"><span class="crate-art"></span><span>${a} <span>to ${b}</span></span><strong></strong></button>`).join('')}</div>
    <div role="status"></div>`;
  const crates = $$('.crate', box), says = $('[role="status"]', box);

  crates.forEach((b, chosen) => b.addEventListener('click', () => {
    crates.forEach((c, i) => {
      c.classList.toggle('open', i <= NEWEST);
      c.classList.toggle('locked', i > NEWEST);
      c.classList.toggle('chosen', i === chosen);
      $('strong', c).textContent = i > NEWEST + 1 ? '?' : WEEKS[i][2].toLocaleString('en-US');
    });
    says.innerHTML = `
      <p>${chosen === NEWEST ? '<strong>Right.</strong> That week ended yesterday, with 916 bottles. The next one has just started, so nobody knows its 1,826 bottles yet.'
        : chosen < NEWEST ? '<strong>The model can open that one, and there is a newer one.</strong> The week of December 15 ended yesterday, with 916 bottles.'
        : `<strong>That box is from the future.</strong> ${chosen === NEWEST + 1 ? 'The week of December 22 has just started, so nobody knows its 1,826 bottles yet.' : 'The week of December 29 hasn’t started, so the box is still empty.'} The newest one that the model can open is the week that ended yesterday.`}</p>
      <p>In my first version, each week had the date of its first day. On December 22 the model could already open the box of that week, and nothing failed. I repeated the mistake on purpose, to measure it.</p>
      <h4>Bottles missed out of every 100, one week ahead</h4>
      <dl class="bars"><div class="fake" style="--v:1.4"><dt>Wrong date, in the notebook</dt><dd>1.4</dd></div><div class="bad" style="--v:18.6"><dt>Wrong date, in real use</dt><dd>18.6</dd></div><div style="--v:13.6"><dt>Right dates</dt><dd>13.6</dd></div></dl>`;
    Story.add('weeks', chosen === NEWEST ? 'I chose the right box for the model.' : chosen < NEWEST ? 'I gave the model an old box.' : 'I tried to open a box from the future.');
    reveal($('p', says));
  }));
})();
