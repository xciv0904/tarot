// Build a report only from the selected spread and the original synastry engine.
// All birth data remains in memory. No requests for remote inference.
var RelationshipReport = (function () {
  function chart(person) {
    var city = CITY_LIST[person.city], date = person.date.split('-').map(Number);
    var time = person.time ? person.time.split(':').map(Number) : [12,0];
    if (!city || date.length!==3 || date.some(function(v){return !v;}) ||
        validateBirthDate(date[0],date[1],date[2],time[0],time[1],!person.time)) throw Error('請檢查出生時間及城市');
    var data = computeNatalChart(date[0],date[1],date[2],time[0],time[1],city.lat,city.lon,city.tz,state.astroHouseSystem);
    return {chart:data,meta:{y:date[0],m:date[1],d:date[2],tz:city.tz,unknownTime:!person.time}};
  }
  function compare(people) {
    ensureAstrologyBodyKeys();
    var a = chart(people[0]), b = chart(people[1]);
    var model = buildSynastryResultModel(a.chart,b.chart,a.meta.unknownTime,b.meta.unknownTime,'love');
    return {a:a,b:b,model:model};
  }
  function timing(c) {
    return new Promise(function(resolve,reject) {
      var worker = new Worker('js/report-worker.js');
      var timer = setTimeout(function(){finish(null);},45000);
      function finish(rows) {
        clearTimeout(timer);
        worker.terminate();
        if(rows) resolve(rows); else reject(Error('時序暫時無法計算'));
      }
      worker.onmessage = function(e){finish(e.data);};
      worker.onerror = function(){finish(null);};
      worker.postMessage({chartA:c.a.chart,chartB:c.b.chart,personA:c.a.meta,personB:c.b.meta,
        synastryAspects:c.model.aspects,relationshipState:'unspecified',startDate:new Date()});
    });
  }
  function evidence(section) {
    return section.evidence.slice(0,2).map(synastryAspectLine).join('、');
  }
  function placement(person, label) {
    var p = person.chart.planets.Venus;
    if(person.meta.unknownTime) return label+'出生時間未知，略過宮位與精確月亮相位';
    return label+'的金星在'+ZODIAC_SIGNS[p.sign].zh+'第'+p.house+'宮';
  }
  var houseFocus = ['自在表達自己','共同的價值觀','日常對話','安定感與歸屬','分享樂趣','日常的照顧','平等的承諾','深層信任','共同探索','公開的認可','朋友般的陪伴','私下的理解'];
  function focus(person) {
    return person.meta.unknownTime ? '' : houseFocus[person.chart.planets.Venus.house-1];
  }
  function titleOf(pattern) {
    return {talk:'溝通',drive:'行動速度',empathy:'情緒默契',attraction:'吸引力',freedom:'個人空間',commit:'承諾',security:'安全感',growth:'共同成長',trust:'信任'}[pattern.key] || '互動';
  }
  function cross(story,analysis) {
    var card=story.cards[3];
    var keys={F:['security','trust','talk'],A:['drive','growth'],B:['commit','attraction'],S:['freedom','drive'],R:['empathy','drive'],C:['talk','trust']};
    var chosen = analysis.patterns.find(function(p){return keys[card.code].indexOf(p.key)>=0;});
    if (!chosen) return ['合盤沒有足夠相位能和這張挑戰牌相互印證。請先以最近的實際互動為準。',card.label];
    var mixed = chosen.tone==='mixed';
    var phrase = mixed ? '合盤裡的'+titleOf(chosen)+'同時有默契和摩擦。' :
      chosen.tone==='harmonious' ? '合盤裡的'+titleOf(chosen)+'相對順利，但在這次的情境裡仍可能碰到困難。' :
      '合盤裡的'+titleOf(chosen)+'值得多花一點心思。';
    var step={
      F:'當你感到不安時，可以先講一個看得見的變化，例如「這週我們聊得比以前少」，再問對方的感受。這樣能讓對方有機會解釋。',
      A:'想往前走時，試著先問對方想怎麼安排。注意兩人能否一起決定速度。',
      B:'如果你一直在照顧對方，試著也說出一個自己的需要，看看支持能否雙向流動。',
      S:'把暫停和疏遠分開。能先說好什麼時候再聊，等待就比較不容易變成猜測。',
      R:'想找回默契時，先從一次小分歧開始。各自說出一個願意改變的習慣，再確認是否做得到。',
      C:'把「我以為你會懂」換成一句具體的期待，看看對方理解的意思和你是否一致。'
    }[card.code];
    return [phrase+chosen.lead+'對照'+card.label+'，'+step,
      card.label+' × '+chosen.aspects.slice(0,2).map(synastryAspectLine).join('、')];
  }
  function chapters(draw,stage,comparison,windows) {
    var s=Insight.story(draw,stage), d=s.cards, list=[];
    function add(title,body,basis) {
      if(!title || !body || /undefined|NaN|\[object Object\]/.test(body+(basis||''))) throw Error('資料不完整');
      list.push({title:title,body:body,basis:basis||''});
    }
    var bond=d[2], obstacle=d[3], next=d[4];
    var lead=s.answer+'從彼此的連結來看，'+bond.label+'帶出的主題是「'+bond.text+'」。';
    if(s.gap && stage===0 && !/[FS]/.test(next.code+bond.code))lead='可以先說說你喜歡彼此相處的哪些時刻，暫時不用急著確定關係。'+bond.label+'指向「'+bond.text+'」，但雙方對親近的步調可能不同。';
    add('你們現在走到哪裡？',lead,bond.label+' · 彼此的連結');
    add('你想確認的事','在你的感受位置，'+d[0].label+'指向「'+d[0].text+'」。回想最近一次讓你特別在意的互動。當時，你希望對方給你什麼回應？',d[0].label+' · 你的感受');
    add('對方的回應怎麼看？',d[1].label+'提供了一種解釋：「'+d[1].text+'」。這無法證明對方的心意。'+s.pair,d[0].label+' × '+d[1].label);
    add('為什麼會卡在這裡？',obstacle.label+'提醒你留意「'+obstacle.text+'」。'+s.tension,bond.label+' × '+obstacle.label);
    add('一個值得確認的盲點',s.check,obstacle.label+' · 關係中的挑戰');
    add('如果照目前的方式相處',next.label+'描繪的可能方向是「'+next.text+'」。'+s.direction,next.label+' · 關係的走向');
    if(comparison) {
      var m=comparison.model, a=m.analysis, x=focus(comparison.a),y=focus(comparison.b);
      add('你們如何感受到愛？',x&&y ? (x===y?'兩人都可能透過「'+x+'」感受到被在乎。可以各自舉一件讓自己有這種感受的小事。':
        '你可能特別看重「'+x+'」，對方則可能更看重「'+y+'」。想想最近一次表達在乎時，你給的和對方期待的是否相同。') :
        '出生時間不足，這一節改看雙方行星互動。'+a.whatWorks.body[0],placement(comparison.a,'你')+'。'+placement(comparison.b,'對方'));
      add('彼此靠近的原因',a.attraction.body.join(' '),evidence(a.attraction));
      add('從哪裡開始容易誤會？',a.conflictPattern.body[0],evidence(a.conflictPattern));
      var synthesis = cross(s,a);
      add('合盤與牌面放在一起看',synthesis[0],synthesis[1]);
      add('接下來三個月',windows===null?'時序資料未能載入，本次不推算日期。':windows.length?
        windows.slice(0,3).map(function(p){return p.date+' 附近｜'+p.title+'。'+p.meaning;}).join('\n'):
        '這段期間沒有辨識出明顯的共同變化。維持現在的觀察節奏即可，不必刻意等一個日期。',
        '行運與雙方本命行星的交互作用 · 日期僅作觀察提示，不預測事件');
    }
    add('下一步，先看一件小事',s.topic[2]+s.topic[3],s.topic[0]+' · 請以雙方明確表達的意願為準');
    return list;
  }
  return {compare:compare,timing:timing,chapters:chapters};
})();
