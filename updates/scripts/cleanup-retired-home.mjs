import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const docs=process.argv[2];
assert(docs,'Provide built website directory');
const home=path.join(docs,'index.html');
const original=fs.readFileSync(home,'utf8');
const retired=/<section\b[^>]*\bid="ms-advent-calendar"[^>]*>[\s\S]*?<\/section>/g;
const cleaned=original.replace(retired,'');
assert(!cleaned.includes('id="ms-advent-calendar"'),'Retired calendar remains');
assert(!cleaned.includes('24 Little Christmas Wonders'),'Retired calendar title remains');
// The Christmas food special was replaced by the Befana edition. Preserve
// whatever seasonal/archive sections actually exist rather than requiring
// obsolete content that the seasonal postbuild intentionally withdrew.
for(const marker of ['id="mariasm-christmas-food-news"','christmas-food/index.html','christmas-gifts/index.html','id="mariasm-befana"','befana/index.html','id="photo-diary"','id="new"','id="shorts"']){
  if(original.includes(marker)) assert(cleaned.includes(marker),'Missing preserved homepage content: '+marker);
}
fs.writeFileSync(home,cleaned);
fs.rmSync(path.join(docs,'assets','mariasm-festive-parcels'),{recursive:true,force:true});
assert(!fs.existsSync(path.join(docs,'assets','mariasm-festive-parcels')),'Retired parcel assets remain');
console.log('Retired Advent calendar and its local images removed. Current seasonal feature, archive links and other homepage content preserved when present.');
