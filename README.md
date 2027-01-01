# José Pablo Barrantes, Portfolio

Personal portfolio site in pixel art. Static HTML, CSS and JavaScript, no build step, deployed on GitHub Pages.

## Structure

```
index.html              The page. Each section starts with a comment
css/style.css           Colours (dark and light), styles, and the rules for phones and print
js/core.js              Shared pieces: theme, menu, email, and scene() for the games
js/desk.js              Fraud desk of the first screen. The payments are in js/payments.js
js/path.js              Street of the career
js/building.js          Filter, windows of the projects, and the bones of Little Mai
js/interview.js         Nine questions and their answers
js/ending.js            Notes about what the visitor played
js/place.js             Keeps the reading place when a phone rotates
js/cables.js, watch.js, reasons.js, festival.js, bottles.js, memory.js, weeks.js, hours.js,
js/bones.js, orders.js
                        One game for each project window
img/                    Drawings. One pixel of a drawing is 3 CSS pixels
fonts/                  Jersey 10 and Ubuntu, with their licences
portfolio_pic.jpg       Photo of the 30-second version
og-cover.png            1200x630 social preview card
JoseP_resume_2027.pdf   Descriptive filename (recruiters save it as-is)
robots.txt / sitemap.xml
```

## Editing notes

- **Adding a project:** copy a `<li class="room">` block in `#projects` and a `<dialog class="app">`
  block at the end of the page. The `data-open` of the button has to match the id of the dialog
  (`data-open="fraud"` opens `app-fraud`). In `data-labels` write a subset of `ml-eng data-eng soft-eng
  stats causal data-sci mlops interpret api simulation time-series fraud tutorial`, separated by spaces,
  and add one `<li class="chip l-fraud">` for each label. The drawing of the room is 116x64 pixels with
  four frames in a row (`img/room-name.png`), and `css/style.css` has one line for each drawing.
- **Under renovation:** the last room has no project. Its `data-labels` is empty, so the filter doesn't
  count it. The next project takes its place.
- **Link to a project:** `/#open-fraud` opens the page with that window.
- **Adding a filter label:** add a `--label-x` / `--label-x-text` pair to both blocks of colours in
  `css/style.css`, a `.l-x` rule next to the others, and a `.filter` button.
- **Adding a game:** write its script with `scene()` of `js/core.js`, call `Story.add('name', 'I ...')`
  when the visitor plays, and add the name to `PLACES` in `js/building.js` and to `order` in
  `js/ending.js`. The first list gives the bone, and the second one writes the note at the end. After
  `Story.add()`, call `reveal(answer)`. It moves the window until the answer is visible. On phones, a
  drawing with the class `stays` doesn't scroll away.
- **Icons:** `icon('name')` needs a `<symbol id="i-name">` at the start of `<body>`.
- **Interview:** each question is a button and a paragraph in `#ask`. The `data-ask` of the button
  matches the object of the room (`.spot`).
- **Numbers:** the games use the results of each project (README, report or benchmarks), and the
  comment at the top of each script says which file. When a project changes, update its room, its
  window and its game.
- **Themes:** dark is the default for every visitor. Light is opt-in through the header and is
  remembered in `localStorage.theme`. The inline script in `<head>` applies the choice before the
  first paint, so keep it inline and keep it first. Any new colour needs a value in both blocks.
- **Motion:** the visitor can stop the animations in the first screen (`localStorage.motion`), and
  `prefers-reduced-motion` stops them too.
- **Email:** assembled at runtime in `mailTo()` of `js/core.js` to keep it out of the HTML source.
- **Resume:** when the year changes, rename the PDF and update the `href`s. Grep for `resume`.
- **Social card:** regenerate `og-cover.png` if the headline or role changes, then re-scrape it at
  LinkedIn Post Inspector to refresh the cache.

## Checks worth re-running after edits

- Contrast: small text should hit 4.5:1 in both themes, measured against the surface it sits on.
- Keyboard: the first Tab shows the skip link, Escape closes the menu and the windows, and the focus
  goes back to the button that opened the window.
- Phones: no horizontal overflow at 320 and 390px, also inside the windows. The Back button closes the
  window and stays in the page.
- Street of the career: walk to the end and back, also in a low window (1280x660). José and Little Mai
  stay on the street, and at each stop they are in front of the building of the text.
- Fraud desk: play the five payments. The final score shows a check or a cross in each square.
- Without JavaScript: every section, project and answer of the interview is visible.
- Print (`Cmd-P`): about 9 pages, with every section and every answer.

## License

MIT (see LICENSE). The fonts have their own licences in `fonts/`.
