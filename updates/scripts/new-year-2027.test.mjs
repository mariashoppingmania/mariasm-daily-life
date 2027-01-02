import test from 'node:test';
import assert from 'node:assert/strict';
import {decorate} from './postbuild-new-year-2027.mjs';
test('replace expired seasonal section but preserve videos, photo diary and gift archive',()=>{
const old='<!doctype html><html><head><link rel="stylesheet" href="assets/new-year-2027.css"></head><body><div class="ms-nav-panel"><a href="christmas-food/index.html">Christmas Food Special</a><a href="fashion/index.html">Fashion</a></div><main id="main"><!-- mariasm-new-year-2027:start --><section id="mariasm-new-year-2027">old</section><script id="ms-ny-script"></script><!-- mariasm-new-year-2027:end --><section id="mariasm-christmas-food-news"><a href="christmas-food/index.html">Food</a><a href="christmas-gifts/index.html">Gifts</a></section><section id="channel"></section><section id="new"></section><section id="shorts"><div id="shorts-new"></div><div id="shorts-most-watched"></div></section><section id="most-watched"></section><section id="photo-diary">photos</section></main><footer></footer></body></html>';
const out=decorate(old,'index.html');
assert(out.includes('id="mariasm-befana"'));
assert(out.includes('href="befana/index.html"'));
assert(out.includes('href="christmas-gifts/index.html"'));
assert(!out.includes('christmas-food/index.html'));
assert(!out.includes('id="mariasm-new-year-2027"'));
assert(!out.includes('id="ms-ny-script"'));
assert(out.includes('<section id="photo-diary">photos</section>'));
assert(out.includes('href="#shorts-new"'));
assert(out.includes('href="fashion/index.html"'));
assert(out.indexOf('id="mariasm-befana"')<out.indexOf('id="channel"'));
assert.equal(decorate(out,'index.html'),out);
});
test('seven illustrated sweets including the local Adria tradition',async()=>{
 const {illustratedArticle}=await import('./postbuild-new-year-2027.mjs');
 const out=illustratedArticle();
 const sweets=out.slice(out.indexOf('<section id="sweets">'),out.indexOf('</section>',out.indexOf('<section id="sweets">')));
 assert.equal((sweets.match(/class="bf-sweet-photo"/g)||[]).length,7);
 assert.equal((sweets.match(/AI illustration/g)||[]).length,3);
 assert.equal((sweets.match(/CC BY-SA/g)||[]).length,4);
 assert(sweets.includes('Bissòla adriese')&&sweets.includes('Regione Veneto'));
});
