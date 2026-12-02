import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {seasonDate} from './date.mjs';
import {calendarMarkup, addCalendar} from '../postbuild-advent-calendar.mjs';

test('Gifts unlock at midnight in Italy and stay available after Christmas', () => {
  for (const [instant, expected] of [
    ['2026-11-30T22:59:59Z', 0], ['2026-11-30T23:00:00Z', 1],
    ['2026-12-01T22:59:59Z', 1], ['2026-12-01T23:00:00Z', 2],
    ['2026-12-23T22:59:59Z', 23], ['2026-12-23T23:00:00Z', 24],
    ['2026-12-25T12:00:00Z', 24], ['2027-01-01T12:00:00Z', 24]
  ]) assert.equal(seasonDate(new Date(instant)).limit, expected, instant);
});

test('Every parcel and surprise is rendered without client JavaScript or remote images', () => {
  const html = calendarMarkup();
  assert.equal((html.match(/class="mac-card"/g) || []).length, 24);
  assert.equal((html.match(/<div class="mac-surprise">/g) || []).length, 24);
  assert.equal((html.match(/<summary\b/g) || []).length, 24);
  assert.equal((html.match(/<svg\b/g) || []).length, 24);
  assert(!/<(?:img|iframe)\b|\bfetch\(|https?:\/\//.test(html));
  const script = html.match(/<script id="mariasm-advent-2026-js">([\s\S]*?)<\/script>/)[1];
  new vm.Script(script);
});

test('Daily publication is idempotent and keeps neighbouring homepage sections intact', () => {
  const docs = fs.mkdtempSync(path.join(os.tmpdir(), 'mariasm-advent-'));
  const food = '<section id="mariasm-christmas-food-news"><a href="christmas-food/index.html">Food</a><a href="christmas-gifts/index.html">Gifts</a></section>';
  try {
    fs.writeFileSync(path.join(docs,'index.html'), '<html><body><main>' + food + '<section id="channel">Current videos</section></main></body></html>');
    const first = addCalendar(docs);
    const second = addCalendar(docs);
    assert.equal(first, second);
    assert(second.includes(food));
    assert(second.includes('<section id="channel">Current videos</section>'));
    assert(second.indexOf(food) < second.indexOf('id="mariasm-advent-2026"'));
    assert(second.indexOf('id="mariasm-advent-2026"') < second.indexOf('id="channel"'));
  } finally { fs.rmSync(docs, {recursive:true, force:true}); }
});
