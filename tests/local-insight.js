#!/usr/bin/env node
/* Local interpretation regression with synthetic inputs. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = process.cwd();
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
function element() { return { innerHTML:'', style:{}, value:'', classList:{add(){},remove(){}}, addEventListener(){}, setAttribute(){}, appendChild(){}, querySelector(){return null;}, querySelectorAll(){return [];} }; }
function runtime() {
  const elements = {}, c = { console, setTimeout, clearTimeout, URL, Intl, Date, Math, JSON, Promise };
  c.window = c; c.navigator = {}; c.scrollTo = () => {};
  c.localStorage = { getItem(){return null;}, setItem(){}, removeItem(){} };
  c.location = { hostname:'example.com', search:'' };
  c.document = { head:element(), body:element(), documentElement:element(),
    getElementById(id){ return elements[id] || (elements[id] = element()); }, querySelector(){return null;}, querySelectorAll(){return [];}, addEventListener(){}, createElement:element };
  vm.createContext(c);
  vm.runInContext(read('assets/vendor/astronomy-engine-2.1.19.min.js'), c, {filename:'astronomy'});
  ['js/data/astrology-core-data.js','js/data/astrology-points-data.js','js/data/astrology-placement-templates.js',
   'js/data/astrology-aspect-data.js','js/data/astrology-knowledge-layer.js','js/data/astrology-knowledge-dataset.js',
   'js/data/astrology-natal-topics-data.js','js/data/card-images.js','js/data/reading-data.js','js/data/reading-interpretation.js','js/data/reading-question-planner.js',
   'js/data/reading-rich-data.js','js/app.js','js/data/astro-charts.js','js/data/relationship-timing.js','js/data/astro-advanced.js']
    .forEach(f => vm.runInContext(read(f), c, {filename:f}));
  c.ensureAstrologyBodyKeys(); return c;
}
const c = runtime();
for (const file of ['js/insight.js','js/plain-reading.js','js/report.js']) vm.runInContext(read(file),c);
c.assert=require('node:assert/strict');
vm.runInContext(`
var total=0, storyCount=0;
for (var i=0;i<TAROT.length;i++) for(var flip of [false,true]){
  var draw=TAROT_SPREADS.relationship.positions.map(function(pos,j){
    return {card:TAROT[(i+j)%78],pos:pos,reversed:flip};
  });
  for(var stage=0;stage<4;stage++) {
    var rows=RelationshipReport.chapters(draw,stage);
    assert.equal(rows.length,7);
    assert(!/undefined|NaN|交通成本/.test(JSON.stringify(rows)));
    for(var d of draw) assert(JSON.stringify(rows).includes(Insight.read(d).label));
    storyCount++;
  }
  for(var category in READING_QUESTION_PLANS) for(var key in READING_QUESTION_PLANS[category]){
    if(key==='dc-ab')continue;
    var data = PlainReading.build([draw[0]],category,key,'single','');
    assert(data.lead && data.action);
    assert(!/undefined|NaN|\\[object Object\\]/.test(JSON.stringify(data)));
    total++;
  }
}
var sample=['cups-2','m9','m6','swords-8','m14'].map(function(id,i){return {card:TAROT.find(function(t){return t.id===id;}),reversed:false,pos:TAROT_SPREADS.relationship.positions[i]};});
assert(Insight.story(sample,0).check.includes('朋友'));
sample[3].reversed=true;
assert(!Insight.story(sample,0).check.includes('朋友'));
var model=RelationshipReport.compare([{city:0,time:'',date:'1994-04-18'},{city:0,time:'17:20',date:'1992-10-06'}]);
assert(model.model.aspects.every(function(a){return a.aKey!=='Moon';}));
var report=RelationshipReport.chapters(sample,2,model,[]);
assert.equal(report.length,12);
assert(!report[6].basis.includes('你的金星'));
assert(report[6].basis.includes('對方的金星'));
console.log(total+' topic cases and '+storyCount+' relationship reports passed');
`,c);
vm.runInContext(`
for(var i=0;i<78;i++)for(var rev of [true,false])for(var cat of ['career','general']){
  var cards=TAROT_SPREADS['three-issue'].positions.map(function(pos,n){return {card:TAROT[(i+n)%78],reversed:rev,pos:pos};});
  var reading=PlainReading.build(cards,cat,'','three-issue','我該準備轉職嗎？');
  assert(!/undefined|NaN|交通成本/.test(JSON.stringify(reading)));
  assert.equal(reading.focus.length,3);
}
console.log('312 three-card cases passed');
`,c);
