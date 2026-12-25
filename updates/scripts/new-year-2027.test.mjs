import test from 'node:test';
import assert from 'node:assert/strict';
import {countdown,decorate} from './postbuild-new-year-2027.mjs';
test('Italy countdown crosses midnight exactly',()=>{
  assert.deepEqual(countdown(Date.parse('2026-12-30T22:58:57+01:00')),{done:false,values:[1,1,1,3]});
  assert.deepEqual(countdown(Date.parse('2026-12-31T23:59:59+01:00')),{done:false,values:[0,0,0,1]});
  assert.deepEqual(countdown(Date.parse('2027-01-01T00:00:00+01:00')),{done:true,values:[0,0,0,0]});
  assert.deepEqual(countdown(Date.parse('2027-01-02T00:00:00+01:00')),{done:true,values:[0,0,0,0]});
});
test('retire only seasonal dressing and preserve sections',()=>{
 const old='<!doctype html><html><head><link href="assets/christmas-2026.css"></head><body><main id="main"><!-- mariasm-advent-2026:start --><section id="mariasm-advent-2026"></section><!-- mariasm-advent-2026:end --><section class="christmas-welcome">old</section><section id="mariasm-christmas-food-news"><a href="christmas-food/index.html">Food</a><a href="christmas-gifts/index.html">Gifts</a></section><section id="channel"></section><section id="new"></section><section id="shorts"><div id="shorts-new"></div><div id="shorts-most-watched"></div></section><section id="most-watched"></section><section id="photo-diary">photos</section></main><footer></footer><script src="assets/christmas-2026.js"></script></body></html>';
 const out=decorate(old,'index.html');
 assert.equal(decorate(out,'index.html'),out);
 assert(!out.includes('id="mariasm-advent-2026"'));
 assert(out.includes('id="mariasm-new-year-2027"'));
 assert(out.includes('<section id="photo-diary">photos</section>'));
 assert(out.includes('href="#shorts-new"'));
 assert(out.indexOf('id="mariasm-new-year-2027"')<out.indexOf('id="mariasm-christmas-food-news"'));
 const script=out.match(/<script id="ms-ny-script">([\s\S]*?)<\/script>/)[1];new Function(script);
});
