/* The last section remembers what the visitor played, only while the page is open. */
(function ending() {
  const box = $('#played'), list = $('ul', box), order = ['desk', 'cables', 'watch', 'reasons', 'bar', 'bottles', 'memory', 'weeks', 'hours', 'bones', 'orders', 'mai', 'ask'];
  document.addEventListener('story', () => { // after prizes() of building.js, which counts the bones
    const notes = order.filter(k => Story.notes[k]).map(k => Story.notes[k]);
    box.hidden = !notes.length;
    if (Story.bones) notes.push(`Little Mai got ${Story.bones} bones.`);
    list.innerHTML = notes.map(n => `<li>${n.replace(/^I /, 'You ').replace(/^You was/, 'You were')}</li>`).join('');
    $('#mail-results').href = mailTo('I played on your website', `Hi José,\n\n${notes.join('\n')}\n\n`);
  });
})();
