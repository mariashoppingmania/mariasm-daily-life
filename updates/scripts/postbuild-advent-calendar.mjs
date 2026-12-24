// Statically render every parcel; no image service, fetch or client framework is required.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath, pathToFileURL} from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(directory, 'advent-calendar');
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const start = '<!-- mariasm-advent-2026:start -->';
const end = '<!-- mariasm-advent-2026:end -->';

export function calendarMarkup() {
  const surprises = JSON.parse(fs.readFileSync(path.join(assets, 'surprises.json'), 'utf8'));
  assert.equal(surprises.length, 24, 'Expected exactly 24 surprises');
  for (const [index, gift] of surprises.entries()) {
    assert.equal(gift.day, index + 1, 'Days must be unique and sequential');
    for (const field of ['title','text','idea','icon','category']) assert(gift[field], 'Missing surprise field: ' + field);
    assert(!gift.href || /^(?:[a-z][a-z0-9-]*\/(?:[a-z0-9-]+\.html)?(?:#[a-z0-9-]+)?|#[a-z0-9-]+)$/.test(gift.href), 'Only local editorial links are allowed');
  }
  const css = fs.readFileSync(path.join(assets, 'calendar.css'), 'utf8');
  const helpers = fs.readFileSync(path.join(assets, 'date.mjs'), 'utf8').replace('export function ', 'function ');
  const js = fs.readFileSync(path.join(assets, 'calendar.js'), 'utf8').replace('/* Calendar date helpers are inlined by the static builder. */', helpers);
  assert(!css.includes('</style') && !js.includes('</script'), 'Unexpected inline tag');
  const parcel = day => `<span class="mac-gift" aria-hidden="true"><svg viewBox="0 0 104 100" width="104" height="100" focusable="false"><ellipse cx="52" cy="94" rx="37" ry="4" fill="#000" opacity=".1"/><rect class="mac-box" x="18" y="39" width="68" height="51" rx="6"/><path class="mac-ribbon" d="M46 39h12v51H46z"/><rect class="mac-lid" x="13" y="29" width="78" height="17" rx="4"/><path class="mac-ribbon" d="M45 29h14v17H45z"/><path class="mac-bow" d="M52 29C25 28 24 6 36 10c10 3 16 19 16 19Zm0 0C79 28 80 6 68 10c-10 3-16 19-16 19Z"/><path class="mac-spark" d="m28 55 2 4 4 1-4 2-2 4-1-4-4-2 4-1zm45 16 1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></svg><span class="mac-number">${day}</span></span>`;
  const cards = surprises.map(gift => `<details class="mac-card" data-day="${gift.day}" data-icon="${escape(gift.icon)}"><summary class="mac-package" aria-label="December ${gift.day} — open surprise"><span class="mac-stamp">DECEMBER</span>${parcel(gift.day)}<span class="mac-state">Open surprise</span></summary><div class="mac-surprise"><p class="mac-category">${escape(gift.category)}</p><h3>${escape(gift.title)}</h3><p>${escape(gift.text)}</p><p class="mac-idea">${escape(gift.idea)}</p>${gift.href ? `<a class="mac-link" href="${escape(gift.href)}">${escape(gift.label)}</a>` : ''}</div></details>`).join('\n');
  return `${start}
<style id="mariasm-advent-2026-css">${css}</style>
<section id="mariasm-advent-2026" aria-labelledby="mac-title"><div class="mac-heading"><div><p class="mac-kicker">MariaSM · The Advent Calendar · 2026</p><h2 id="mac-title">A little joy,<br><em>every day.</em></h2><p class="mac-intro">24 colourful parcels. 24 little surprises. Open a new gift each day from 1 to 24 December, with cosy ideas, festive treats and a little MariaSM magic.</p></div><div class="mac-seal" aria-hidden="true">A DECEMBER OF<strong>24</strong>LITTLE JOYS</div></div><div class="mac-toolbar"><p class="mac-date" data-calendar-date>A little surprise for every December day.</p><button class="mac-action" data-calendar-today type="button" hidden>🎁 Open today’s gift</button></div><div class="mac-grid">${cards}</div><div class="mac-progress-row"><label for="mac-progress" data-calendar-opened>24 little surprises to discover</label><progress id="mac-progress" max="24" value="0">0 of 24 gifts opened</progress></div><p class="mac-note" data-calendar-memory>Your opened gifts are remembered in this browser. You can reopen past days whenever you like.</p><p class="mac-note">New gifts unlock at midnight in Italy. The best surprises are worth a little wait.</p><noscript><p class="mac-note">Tap a parcel to read its surprise. Daily unlocking and saved progress are available when JavaScript is enabled.</p></noscript><p class="mac-status" data-calendar-status role="status" aria-live="polite" aria-atomic="true"></p><dialog id="mac-gift-dialog" class="mac-dialog" aria-labelledby="mac-reveal-title"><button class="mac-close" data-calendar-close type="button" aria-label="Close surprise">×</button><span class="mac-reveal-icon" data-calendar-icon aria-hidden="true">🎁</span><p class="mac-kicker" data-calendar-reveal-day>Your little December surprise</p><div class="mac-surprise" data-calendar-reveal></div><button class="mac-action" data-calendar-back type="button">Back to the calendar</button></dialog></section>
<script id="mariasm-advent-2026-js">${js}</script>
${end}`;
}

export function addCalendar(docs) {
  const home = path.join(docs, 'index.html');
  let html = fs.readFileSync(home, 'utf8');
  const original = html;
  // Replacement markers make repeated daily refreshes idempotent.
  html = html.replace(/\n?<!-- mariasm-advent-2026:start -->[\s\S]*?<!-- mariasm-advent-2026:end -->\n?/g, '');
  assert(!html.includes('id="mariasm-advent-2026"'), 'Unmarked duplicate calendar');
  // Keep the quick routes outside YouTube's generated spotlight so refreshes
  // can replace the spotlight without losing navigation.
  const quick = /\n?<nav\b[^>]*\bid="mariasm-quick-watch"[^>]*>[\s\S]*?<\/nav>\n?/g;
  html = html.replace(quick, '');
  const channel = /<section\b[^>]*\bid="channel"[^>]*>/;
  if (channel.test(html) && ['new','shorts-new','most-watched','shorts-most-watched'].every(id => html.includes('id="' + id + '"'))) {
    html = html.replace(channel, match => '<nav class="wrap shorts-jumps" id="mariasm-quick-watch" aria-label="Jump to MariaSM video collections or Advent calendar"><a class="text-link" href="#new">Latest videos ↓</a><a class="text-link" href="#shorts-new">Latest Shorts ↓</a><a class="text-link" href="#most-watched">Most watched videos ↓</a><a class="text-link" href="#shorts-most-watched">Most watched Shorts ↓</a><a class="text-link" href="#mariasm-advent-2026">Advent calendar ↑</a></nav>\n' + match);
    assert.equal((html.match(/id="mariasm-quick-watch"/g) || []).length, 1, 'Expected one video shortcut bar');
  }
  const food = /<section\b[^>]*\bid="mariasm-christmas-food-news"[^>]*>[\s\S]*?<\/section>/;
  assert(food.test(html), 'Food Special section is required as the calendar anchor');
  html = html.replace(food, match => match + '\n' + calendarMarkup() + '\n');
  assert.equal((html.match(/class="mac-card"/g) || []).length, 24);
  for (const marker of ['id="mariasm-christmas-food-news"', 'christmas-food/index.html', 'christmas-gifts/index.html']) {
    assert(original.includes(marker) && html.includes(marker), 'Festive content must remain: ' + marker);
  }
  fs.writeFileSync(home, html);
  console.log('Advent calendar installed below Food Special: 24 static parcels, local surprises, daily unlocking and saved progress.');
  return html;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  addCalendar(path.resolve(process.argv[2] || path.join(directory, '../docs')));
}
