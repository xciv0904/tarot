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
for (const file of ['js/data/relationship-meanings.js','js/insight.js','js/plain-reading.js','js/report.js']) vm.runInContext(read(file),c);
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
const actions=new Set(), obstacles=new Set(), situations=new Set();
for(var i=0;i<78;i++)for(var rev of [true,false])for(var cat of ['career','general']){
  var cards=TAROT_SPREADS['three-issue'].positions.map(function(pos,n){return {card:TAROT[(i+n)%78],reversed:rev,pos:pos};});
  var reading=PlainReading.build(cards,cat,'','three-issue',cat==='career'?'我該準備轉職嗎？':'重心該放在哪？');
  assert(!/undefined|NaN|交通成本/.test(JSON.stringify(reading)));
  assert.equal(reading.focus.length,3);
  if(cat==='general') {
    assert(reading.focus.every((row,index)=>row.text && row.label.includes(Insight.read(cards[index]).label)));
    assert(reading.action && !/回看最近一週，你有沒有機會|如果你只做一件事|先做十五分鐘/.test(JSON.stringify(reading)));
    actions.add(reading.action);
    obstacles.add(reading.focus[1].text);
    situations.add(reading.focus[0].text);
  }
}
assert.equal(actions.size,156);
assert.equal(obstacles.size,156);
assert.equal(situations.size,156);
assert.equal(new Set([...situations,...obstacles,...actions]).size,468);
{
  const hand=(ids,mask)=>ids.map((id,i)=>({
    card:TAROT.find(t=>t.id===id),pos:TAROT_SPREADS['three-issue'].positions[i],reversed:!!(mask&(1<<i))
  }));
  const focus=(ids,mask)=>PlainReading.build(hand(ids,mask),'general','','three-issue','重心該放在哪？');
  const ids=['cups-2','m7','pentacles-A'];
  const summary=focus(ids,3);
  assert.match(summary.focus[0].text,/互相配合.*訂票/);
  assert.match(summary.focus[1].text,/來回切換.*群組/);
  assert.match(summary.focus[2].text,/錢幣.*半小時/);
  assert.match(summary.action,/今晚七點.*讀完第一章/);
  assert(!summary.focus.some(row=>row.text.includes('？')));
  assert.notEqual(focus(ids,7).action,summary.action);
  assert.notEqual(focus(ids,1).lead,summary.lead);
  assert.match(focus(ids,2).focus[0].text,/都願意配合/);
  assert.match(focus(['m7','cups-2','pentacles-A'],0).focus[1].text,/誰先做/);
  assert.match(focus(['m7','pentacles-A','cups-2'],0).action,/訂位/);
  const work=PlainReading.build(hand(ids,3),'career','','three-issue','');
  assert.match(work.action,/同事/);
}
console.log('312 three-card cases passed');
`,c);

// Test the actual five roles. Do not count an altered citation as a different reading.
vm.runInContext(`
{
  const spread=(ids,mask=0)=>ids.map((id,i)=>({card:TAROT.find(t=>t.id===id),reversed:!!(mask&(1<<i)),pos:TAROT_SPREADS.relationship.positions[i]}));
  const moonHand=mask=>spread(['m13','m18','m6','swords-8','m14'],mask);
  const reply=(stage,background)=>RelationshipReport.chapters(moonHand(),stage,null,null,{background})[2];
  const third=reply(0,'');
  assert.equal(third.basis,'死神正位 × 月亮正位');
  assert.match(third.body,/有空再約.*週六下午可以嗎.*看不出對方想不想交往/);
  assert(third.body.includes('死神正位') && third.body.includes('月亮正位'));
  assert(!/回頭核對原話|想的事可能不同/.test(third.body));
  assert.equal(RelationshipReport.chapters(moonHand(),0,model,[])[2].body,third.body);
  assert.equal(new Set([0,1,2,3].map(stage=>reply(stage,'').body)).size,4);
  for(const background of ['對方說不要再聯絡','已讀不回','已經約好週日見面了']) {
    assert(!/有空再約|週六下午|回頭核對原話/.test(reply(0,background).body));
  }
  assert.match(reply(0,'對方說不要再聯絡').body,/停止聯絡/);
  assert.match(reply(0,'已讀不回').body,/無須再傳/);
  assert.match(reply(0,'他主動改約週日').body,/另找時間/);
  assert(!RelationshipReport.chapters(moonHand(1),0)[2].body.includes('死神正位'));
  assert(!RelationshipReport.chapters(moonHand(2),0)[2].body.includes('月亮正位'));
  const ids=['swords-9','pentacles-A','cups-Queen','pentacles-10','m9'];
  const draw=spread(ids,24);
  const report=(stage=0,input)=>RelationshipReport.chapters(draw,stage,null,null,input);
  const chapters=[0,1,2,3].map(stage=>report(stage));
  for(let i=0;i<7;i++) assert.equal(new Set(chapters.map(ch=>ch[i].body)).size,4,'stage '+i);
  assert.match(chapters[0][2].body,/週日/);
  assert.match(chapters[0][4].body,/穩定交往/);
  assert.match(chapters[1][4].body,/分工|提醒/);
  assert.match(chapters[2][4].body,/分開/);
  assert.equal(chapters[0][4].basis,'錢幣王牌正位 × 錢幣十逆位');
  assert.match(chapters[0][5].body,/沉默/);
  assert(!RelationshipReport.chapters(spread(ids,16),0)[4].body.includes('錢幣十逆位'));
  assert.throws(()=>Insight.story([...draw.slice(0,4),draw[0]],0));
  const deck=TAROT.flatMap(card=>[false,true].map(reversed=>({card,reversed})));
  assert.equal(Object.keys(RELATIONSHIP_MEANINGS).length,78);
  const profiles=deck.map(d=>RELATIONSHIP_MEANINGS[d.card.id][+d.reversed]);
  for(const i of [1,2,3,4]) {
    assert.equal(new Set(profiles.map(row=>row[i])).size,156);
    assert(profiles.every(row=>row[i].length>5));
  }
  assert(profiles.every(row=>/^[ABCSFR]$/.test(row[0])));
  const checks=new Set(), pairs=new Set();
  let comparisons=0;
  for(let i=0;i<deck.length;i++) {
    const a=deck[i], other=deck.filter(d=>d.card!==a.card&&!d.reversed).slice(-4);
    const hand=[...other.slice(0,3),a,other[3]];
    checks.add(Insight.story(hand,0).check);
    for(let j=i+1;j<deck.length;j++) {
      const b=deck[j];
      if(a.card===b.card) continue;
      const rest=other.filter(d=>d.card!==b.card).slice(0,3);
      const first=Insight.story([a,b,...rest],0);
      const second=Insight.story([b,a,...rest],0);
      assert.notEqual(first.pair,second.pair);
      assert.equal(first.gap,second.gap);
      pairs.add(first.pair);
      comparisons++;
    }
  }
  assert.equal(comparisons,12012);
  assert.equal(checks.size,156);
  for(let i=0;i<78;i++) for(let flip=0;flip<32;flip++) {
    const mixed=spread([0,17,29,41,53].map(k=>TAROT[(i+k)%78].id),flip);
    const rows=RelationshipReport.chapters(mixed,flip%4);
    assert.equal(rows.length,7);
    assert(rows.every(row=>row.title&&row.basis&&row.body&&!/undefined|NaN|最近哪句話有兩種解釋|一方越急著確認/.test(row.body)));
    for(const d of mixed) assert(rows.some(r=>r.basis.includes(Insight.read(d).label)));
  }
  const questions=['會有進展嗎','怎麼溝通比較好','可以復合嗎','該告白嗎','對方喜歡我嗎','我該主動嗎','值得繼續等嗎','能長久嗎','他是不是有別人','何時會有結果'];
  assert.deepEqual(questions.map(question=>Insight.context(0,{question}).focus),Insight.focuses.map(t=>t[0]));
  assert.equal(new Set(questions.map(question=>report(0,{question})[0].body)).size,10);
  assert(Insight.context(1,{question:'接下來呢'}).fallback);
  assert.equal(Insight.context(3,{question:'接下來呢',focus:'timing'}).focus,'timing');
  const inputs=['對方說不要再聯絡','已讀不回','一直都是我先找他','他主動改約週日','連續取消兩次','昨天大吵','我們遠距離','他最近加班','每天聊天','忽冷忽熱','家人不同意'];
  const events=inputs.map(background=>Insight.context(0,{background}).event);
  assert.deepEqual(events,['stop','silent','solo','reschedule','cancel','conflict','distance','busy','chat','uneven','family']);
  const changed=inputs.map(background=>report(0,{background,question:'我該主動嗎'}));
  for(const i of [0,1,6]) assert.equal(new Set(changed.map(rows=>rows[i].body)).size,inputs.length);
  for(const message of ['我怕被拒絕','他會不會拒絕我','他沒有拒絕我','我該不該再聯絡','我要不要再聯絡他','他是不是只把我當朋友','他會封鎖我嗎']) {
    assert.notEqual(Insight.context(0,{question:message}).event,'stop',message);
  }
  for(const background of ['他封鎖我了','他已經拒絕我','她只想當朋友','他叫我別再找他','他說不要再聯絡了']) {
    for(let stage=0;stage<4;stage++) {
      const rows=report(stage,{question:'我應該主動嗎',background,focus:'confess'});
      assert.match(rows[0].body,/尊重/);
      assert.match(rows[6].body,/停止追問/);
      assert(!rows[5].title.includes('繼續曖昧'));
      assert(!rows.some(row=>row.body.includes('可以簡短說一次')));
    }
  }
  const update={question:'週日見面以前，我還要主動傳訊息嗎？',background:'他昨天已讀不回，今天早上回我了，還主動提議改成週日見面，我也答應了。'};
  const eventOf=background=>Insight.context(0,{background}).event;
  assert.equal(Insight.context(0,update).event,'confirmed');
  assert.equal(Insight.context(0,{...update,event:'replied'}).event,'replied');
  assert.equal(Insight.context(0,{...update,event:'none'}).event,'');
  assert.equal(Insight.context(0,{background:'他說不要再聯絡，今天又回我了',event:'confirmed'}).event,'stop');
  for(const [input,expected] of [
    ['昨天已讀不回，今天他回我了','replied'],
    ['他今天已經回覆了，昨天還已讀不回','replied'],
    ['昨天他回我了，今天又已讀不回','silent'],
    ['本來約好週日，今天他取消了','cancel'],
    ['他取消了，後來主動改約週日','reschedule'],
    ['他昨天已讀不回，已經約好週日見面了','confirmed'],
    ['分手半年，最近他約我吃飯，我要去嗎？','invited'],
    ['他沒有已讀不回',''],['他沒有說不要再聯絡',''],['我們還沒約好',''],
    ['如果他回我了，我要不要再約他？',''],['他沒有回我','silent']
  ]) assert.equal(eventOf(input),expected,input);
  for(const version of [report(0,update),RelationshipReport.chapters(draw,0,model,null,update)]) {
    assert.match(version[0].body,/自然傳訊息/);
    assert.match(version.at(-1).body,/時間地點/);
    assert.doesNotMatch(JSON.stringify(version),/暫停追問|這次沒有回音|若日後對方自行回覆/);
  }
  assert.match(report(2,{question:'分手半年，最近他約我吃飯，我要去嗎？'})[0].body,/不代表答應復合/);
  const jobIds=['pentacles-2','m20','pentacles-Knight'];
  const cases=[
    ['不想轉職，我要跟主管談升遷','內部升遷',/主管/],
    ['我該準備轉職嗎？','轉職準備',/職缺/],
    ['我該離職嗎？','離職評估',/支出/],
    ['求職時怎麼投履歷？','求職投遞',/必要條件/],
    ['轉職後，下一場面試怎麼準備？','面試準備',/面試|練習/]
  ];
  for(const name of ['three-issue','timeline','three-time']) {
    const hand=TAROT_SPREADS[name].positions.map((pos,i)=>({card:TAROT.find(t=>t.id===jobIds[i]),pos,reversed:i<2}));
    const bodies=cases.map(([question,label,match])=>{
      const goal=careerGoal(question);
      assert.equal(goal.label,label);
      const summary=PlainReading.build(hand,'career','career-timing',name,question);
      const details=hand.map(d=>questionProjection(d,'career','career-timing',goal));
      assert.match(JSON.stringify(summary),match);
      if(label==='內部升遷') {
        assert.doesNotMatch(JSON.stringify(summary)+details.map(x=>x.answer+x.action).join(''),/面試|履歷|錄取|換工作/);
        assert.match(details[1].answer,/主管/);
      }
      return summary.lead+summary.action;
    });
    assert.equal(new Set(bodies).size,5);
  }
  assert.equal(careerGoal('我不打算換工作'),null);
  assert.equal(careerGoal('',['升遷或責任會怎麼變化']).label,'內部升遷');
  console.log('Relationship events and five career goals on three spreads passed');
  const privateText='私密背景只留記憶體';
  const full=RelationshipReport.chapters(draw,2,model,null,{background:privateText+'已讀不回',question:'我該主動嗎'});
  assert.equal(full.length,12);
  assert(!JSON.stringify(full).includes(privateText));
  assert.equal(full[11].body,report(2,{background:'已讀不回',question:'我該主動嗎'})[6].body);
  console.log(comparisons+' role swaps, '+pairs.size+' distinct pair readings, '+checks.size+' blind spots, 2496 orientation cases, 10 intents and 11 situations passed');
}
`,c);

// Exercise the same opt-in, quota failure, reload and deletion paths as the UI.
async function checkReportStorage() {
  const assert=c.assert, article=element(), values=new Map();
  c.document.createElement=()=>({...element(),showModal(){this.open=true;},querySelector(){return article;}});
  c.history={replaceState(_,title,url){c.location.hash=url;}};
  let blocked=true;
  c.localStorage={
    getItem:key=>values.get(key)||null,
    setItem(key,value){if(blocked) throw Error('Storage unavailable');values.set(key,value);},
    removeItem:key=>values.delete(key)
  };
  vm.runInContext(read('js/studio.js'),c);
  vm.runInContext(`
    Object.assign(state,{category:'love',deck:'tarot',subtopic:'crush',spread:'relationship',
      question:'<em>我該主動嗎？</em>',drawn:TAROT_SPREADS.relationship.positions.map((pos,i)=>({
        card:TAROT[i],reversed:i%2===1,flipped:true,pos
      }))});
  `,c);
  c.location.hash='#personal';
  await c.Studio.route();
  assert.match(article.innerHTML,/保存到我的報告/);
  assert.equal(values.size,0);
  const btn={nextElementSibling:{}};
  c.Studio.save(btn);
  assert.match(btn.nextElementSibling.textContent,/無法保存/);
  assert.equal(values.size,0);
  blocked=false;
  c.Studio.save(btn);
  c.Studio.save(btn);
  const key='tl_relationship_reports_v1';
  const [saved,...rest]=JSON.parse(values.get(key));
  assert.equal(rest.length,0);
  assert.deepEqual(saved.cards.map(d=>d.reversed),[false,true,false,true,false]);
  assert.equal(saved.rows.length,7);
  assert.equal(saved.input,undefined);
  assert.equal(c.location.hash,'#report-'+saved.id);
  c.state.drawn=[];
  await c.Studio.route();
  assert(article.innerHTML.includes(saved.rows[0].body));
  assert(!article.innerHTML.includes('<em>'));
  assert.match(article.innerHTML,/下載 7 章/);
  c.Studio.removeSaved(saved.id);
  assert.equal(values.get(key),'[]');
  await c.Studio.route();
  assert.match(article.innerHTML,/找不到該報告/);
  values.set(key,JSON.stringify([{...saved,cards:[{}]}]));
  await c.Studio.route();
  assert.match(article.innerHTML,/資料不完整/);
  c.Studio.clearSaved();
  assert.equal(values.size,0);
  console.log('Report storage opt-in, errors, restored content and deletion passed');
}
checkReportStorage().catch(err=>{console.error(err);process.exitCode=1;});
