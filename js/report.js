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
  // A chart is never a reason to cross a boundary or repeat an unanswered request.
  function hold(ctx) {
    return Insight.isBoundary(ctx.event) || ['silent','vague','solo','cancel'].includes(ctx.event);
  }
  function alternatives(plan) {
    const {ctx,story}=plan;
    const original=plan.rows[5];
    if(Insight.isBoundary(ctx.event)) return original;
    const options={
      silent:'如果繼續等訊息，你今天的安排可能又要跟著手機走。先把原本想做的事做完，等對方自己回覆，再決定是否接著談。',
      solo:'繼續由你安排，可能還是能見面，卻很難看清對方願意付出多少。這次先安排自己的生活，留意對方會不會自己提起下一次。',
      vague:'先空出整天，可能等到最後還是沒約成。先照自己的行程走，對方確定時間後，雙方再看能否配合。',
      cancel:'如果每次都替對方重新安排，你會一直承擔計畫改變的代價。這次把時間留給自己，等對方提出可行的替代方案。',
      confirmed:'若急著在這次見面得到結論，可能聽不進對方的近況。先好好相處一次，再看兩人是否都願意安排下一次。',
      invited:'直接答應邀請，可以早點見面。若你擔心兩人期待不同，先問清楚對方想聊什麼，再決定去不去。',
      reschedule:'對方願意改約，表示有在找時間。比起現在就猜測對方的心意，等這次見面後再看你們相處得如何，會多一點依據。',
      conflict:'現在急著分對錯，容易又把舊帳翻出來。等雙方都想談時，只討論下一次遇到同樣的事，各自能怎麼做。'
    };
    const byStage=[
      '繼續聊天能維持熟悉感，卻未必看得出彼此想走多遠。若雙方都想見面，留意對方會不會也提日期、一起找地點。',
      '先配合對方，眼前可能比較輕鬆，久了卻容易累積委屈。試著各說一件希望調整的事，一週後再看哪個改變真的有用。',
      '重提美好回憶可能讓人想靠近，原本分開的原因卻容易被略過。先想清楚問題有什麼改變，再決定要不要重新開始。',
      '暫時不說，可以維持眼前的相處，也可能讓你繼續猜。若彼此都自在，說明自己的感受後，仍要讓對方自由決定。'
    ];
    const paths=options[ctx.event] || byStage[ctx.stage];
    return ['照原來的方式走，或換個做法？',story.direction.split('\n')[0]+'\n'+paths,original[2]];
  }

  // Use the same supported pattern for the explanation, action and citation.
  function sharedPattern(plan,analysis) {
    const card=plan.story.cards[3];
    const themes={F:['security','trust','talk'],A:['drive','growth'],B:['commit','attraction'],S:['freedom','drive'],R:['empathy','drive'],C:['talk','trust']};
    const focus={
      repair:['talk','empathy'],trust:['security','trust'],commitment:['commit','growth'],
      feelings:['empathy','attraction'],initiate:['drive','talk'],confess:['talk','freedom'],
      reunion:['trust','commit'],progress:['drive','talk'],wait:['freedom','security'],timing:['drive','freedom']
    }[plan.ctx.focus] || [];
    const supported=analysis.patterns.filter(p=>p.aspects.length);
    const related=themes[card.code];
    return synastryPatternByKeys(supported,related.filter(k=>focus.includes(k)),true) ||
      synastryPatternByKeys(supported,related,true) || synastryPatternByKeys(supported,focus,true);
  }
  function cross(plan,pattern) {
    const card=plan.story.cards[3];
    if(Insight.isBoundary(plan.ctx.event)) return ['對方已經表達意願。即使合盤顯示彼此有吸引力，也請尊重對方的決定。',card.label];
    if(!pattern) return ['目前沒有足夠的相關相位，無法把這張挑戰牌和合盤一起解讀。先以最近的實際互動為準。',card.label];
    const meaning={
      mixed:'可能有默契，也有摩擦',harmonious:'可能比較合拍',tense:'可能需要更多磨合',intense:'可能讓彼此反應特別強烈'
    }[pattern.tone];
    const example=pattern.key==='talk' && plan.ctx.event==='chat' && plan.ctx.stage===0 ?
      '例如，對方說「好啊」，你可能在等對方提時間，對方卻以為接下來由你安排。這時只知道日期還沒定，無法從這句話判斷感情。' : pattern.lead;
    const body=card.label+'提醒你留意「'+card.text+'」。合盤顯示，雙方在'+titleOf(pattern)+'上'+meaning+'。\n'+example;
    return [body,card.label+' × '+pattern.aspects.slice(0,2).map(synastryAspectLine).join('、')];
  }
  function nextStep(plan,pattern) {
    const original=plan.rows[6];
    if(!pattern || hold(plan.ctx)) return original;
    const check={
      talk:plan.ctx.event==='chat' && plan.ctx.stage===0 ?
        '如果對方只說「週末應該可以」，時間還沒定下來。等兩人都確認日期和地點，再把這次見面排進行程。' :
        '回想最近一次對話。對方說「我知道了」，可能只是聽懂你的想法，還沒有答應要照做。',
      drive:'一方想趕快決定，另一方想再想想時，看看兩人能不能接受彼此的步調。',
      empathy:'當你說今天很累，對方有沒有先聽你說完？你也可以直接說「我今天只想有人聽我說一下」。',
      attraction:'除了聊天時有火花，也留意平常沒話題時，彼此還願不願意花時間相處。',
      freedom:'其中一個人需要獨處時，另一個人能否安心照原本的計畫過，而不用一直確認對方在哪裡？',
      commit:'從一次小約定開始看。臨時做不到的人，有沒有主動說明，並且提出新的辦法？',
      security:'先找出一件能讓你安心的小事，例如行程變動時先說一聲。之後留意雙方是否都做得到。',
      growth:'如果其中一個人最近特別忙，看看彼此能不能保留各自的目標，還有一段都能放鬆的時間。',
      trust:'挑一件能核對的小事，例如約定臨時改變。看看對方後來的做法和原先的說法是否一致。'
    }[pattern.key];
    if(!check) return original;
    return ['下一步，留意彼此的'+titleOf(pattern),original[1]+'\n'+check,plan.story.cards[3].label+' × '+synastryAspectLine(pattern.aspects[0])];
  }
  function chapters(draw,stage,comparison,windows,input) {
    const plan=Insight.plan(draw,stage,input), list=[];
    function add(title,body,basis) {
      if(!title || !body || /undefined|NaN|\[object Object\]/.test(body+(basis||''))) throw Error('資料不完整');
      list.push({title:title,body:body,basis:basis||''});
    }
    plan.rows.slice(0,5).forEach(row=>add(...row));
    add(...alternatives(plan));
    let pattern=null;
    if(comparison) {
      var m=comparison.model, a=m.analysis, x=focus(comparison.a),y=focus(comparison.b);
      add('你們如何感受到愛？',x&&y ? (x===y?'兩人都可能透過「'+x+'」感受到被在乎。可以各自舉一件讓自己有這種感受的小事。':
        '你可能特別看重「'+x+'」，對方則可能更看重「'+y+'」。想想最近一次表達在乎時，你給的和對方期待的是否相同。') :
        '出生時間不足，這一節改看雙方行星互動。'+a.whatWorks.body[0],placement(comparison.a,'你')+'。'+placement(comparison.b,'對方'));
      add('彼此靠近的原因',a.attraction.body.join(' '),evidence(a.attraction));
      add('從哪裡開始容易誤會？',a.conflictPattern.body[0],evidence(a.conflictPattern));
      pattern=sharedPattern(plan,a);
      const synthesis=cross(plan,pattern);
      add('合盤與牌面放在一起看',synthesis[0],synthesis[1]);
      add('接下來三個月',windows===null?'時序資料未能載入，本次不推算日期。':windows.length?
        windows.slice(0,3).map(function(p){return p.date+' 附近｜'+p.title+'。'+p.meaning;}).join('\n'):
        '這段期間沒有辨識出明顯的共同變化。維持現在的觀察節奏即可，不必刻意等一個日期。',
        '行運與雙方本命行星的交互作用 · 日期僅作觀察提示，不預測事件');
    }
    add(...nextStep(plan,pattern));
    return list;
  }
  return {compare:compare,timing:timing,chapters:chapters};
})();
