// One optional two-card extension per live five-card spread. No persistence or payment.
var lovePaths = (function () {
  var sessions = new WeakMap();
  var question = '這段曖昧，有機會更進一步嗎？';
  function entry() {
    return '<section class="dl"><div class="fan" aria-hidden="true"><img alt="" src="assets/cards/RWSa-T-06.webp"><img alt="" src="assets/cards/RWSa-C-02.webp"></div><div class="intro"><small>LOVE TAROT　✦</small><h2>這段曖昧，<br>能更進一步嗎？</h2><p>從彼此的感受，看見關係的阻礙與走向。</p></div><button class="gold" onclick="lovePaths.start()">免費抽 5 張牌　→</button><div class="hint">免註冊　·　含完整牌義與關係解讀</div>' + sample() + '</section>';
  }
  function start() {
    state.wizardStep = 1;
    state.category = 'love';
    state.subtopic = 'crush';
    state.target = '';
    state.question = question;
    state.readingMode = 'cards';
    state.spread = 'relationship';
    go('reading','tarot');
    startReading();
  }

  // Each pair is upright / reversed. Map the imagery to one relationship question.
  var themes = {
    major:'af cb qf ef bf qb be ac bc qf ca bc qc cb eb fc cf ef fq ef be ea',
    wands:'af aq eb be fc ef bf ac bf fc af af ef be',
    cups:'ef ef fc qa fq ef fq cb qe ef ef af eq be',
    swords:'qb fq fe cq fc cb fq fq fq ce qf af qb bf',
    pentacles:'be fq be bf fe ef qa be be bf ab bf eb bf'
  };
  var readings = {
    a:['試探','主動一次，能讓原本模糊的好奇心有個出口。留意對方會不會接著提出自己的想法。','留一點空白，看看沒有你先開話題時，對方會不會帶著新話題回來。'],
    b:['投入','把期待落到一件做得到的小事上。真正的進展在於兩個人都願意花時間安排。','把觀察期留給日常。比起一次熱烈的回應，持續履行小約定更值得參考。'],
    c:['轉變','如果每次都是同樣的寒暄，這次可以談談彼此對關係的期待。答案也可能改變你原本的打算。','暫停慣常的互動方式，看看哪些往來自然留下來。若一直只有你在維持，這本身也是線索。'],
    e:['情感','分享一件你真心在意的事，看看對方願不願意也讓你走進他的生活。','先享受相處本身。留意對方會不會記得你提過的小事，並在之後主動關心。'],
    f:['壓力','想盡快得到答案的心情，可能讓一次試探變成反覆確認。若對方沒有接住，就停在這一次。','等待可能放大不確定感。給自己一個回頭檢視的日期，別把每天的心情交給未讀訊息。'],
    q:['釐清','問一個能得到具體回應的問題。把你實際聽見的答案和你希望聽見的答案分開。','先整理最近三次互動，分清哪些是對方說過的話，哪些是你自己補上的解釋。']
  };
  function theme(d) {
    var c = d.card, major = c.arcana === 'major';
    var n = major ? Number(c.id.slice(1)) : RANKS.findIndex(function (r) { return r.r === c.num; });
    return themes[major ? 'major' : c.suit].split(' ')[n][d.reversed ? 1 : 0];
  }
  function name(d) {
    return d.card.nameZh + (d.reversed ? '逆位' : '正位');
  }
  function key(d) {
    var rich = d.card.rich || (typeof RICH !== 'undefined' && RICH[d.card.id]);
    var love = rich && rich.ctx && rich.ctx.love;
    return love ? love[d.reversed ? 1 : 0].replace(/[。！]+$/, '') :
      (d.reversed ? d.card.revZh : d.card.upZh).split('、')[0];
  }
  function route(d,i) {
    return '<div class="route"><img alt="" src="' + esc(d.card.img) + '"' + (d.reversed ? ' style="transform:rotate(180deg)"' : '') + '><small>' + (i ? 'B　先等對方' : 'A　主動靠近') + '</small><b>' + esc(name(d)) + '</b><strong>' + esc(key(d)) + '</strong><p>' + readings[theme(d)][i+1] + '</p></div>';
  }
  function report(pair, obstacle) {
    var a = theme(pair[0]), b = theme(pair[1]);
    var contrast = a === b ? '兩張都指向「' + readings[a][0] + '」。不論誰先開口，關鍵都在雙方有沒有一起維持這段聯繫。' :
      '主動這條路的關鍵是「' + readings[a][0] + '」，等待則把重點放在「' + readings[b][0] + '」。';
    var advice = a === 'f' ? '如果你現在很急著要一個承諾，先緩一緩，等自己能接受不同答案時再開口。' :
      b === 'f' ? '若等待已經讓你反覆猜測，可以坦白表達一次心意，然後讓對方自由回應。' :
      '如果你想確認彼此的期待，可以主動一次。如果你更想知道對方會不會也付出，下一次就留給對方。';
    var bridge = obstacle.card.id === 'swords-8' && !obstacle.reversed ?
      '寶劍八畫的是蒙眼的人。你可能在開口前，就先替對方想好了拒絕的理由。先想想，哪些限制真的存在？' :
      '原牌陣的挑戰是' + name(obstacle) + '。這張牌提醒你留意「' + key(obstacle) + '」這種可能。回想最近的互動，有哪些事支持或推翻這個解讀？';
    return '<div class="outcome"><strong>兩條路怎麼選？</strong><p>' + contrast + advice + '</p></div>' +
      '<p>' + esc(bridge) + '</p>' + route(pair[0],0) + route(pair[1],1);
  }
  function sample() {
    function find(id) { return {card:TAROT.find(function(c){return c.id === id;}),reversed:false}; }
    return '<details><summary>看加抽範例 · 主動還是等待？</summary><small>示範牌組，與本次抽牌無關</small>' +
      report([find('cups-2'),find('swords-9')],find('swords-8')) + '</details>';
  }
  function body() {
    var s = sessions.get(state.drawn);
    var title = '<small>✦　延伸占卜　／　兩條路</small><h2>我該主動，還是再等等？</h2>';
    if (!s) return title + '<div class="routes"><div>主動靠近<span>能看清什麼？</span></div><div>先等對方<span>要留意什麼？</span></div></div>' +
      '<p>從剩下的牌各抽一張，對照剛才的「' + esc(name(state.drawn[3])) + '」，看看兩種選擇各自的機會和代價。</p>' + sample() +
      '<button class="gold" onclick="lovePaths.begin()">免費試抽 2 張　→</button><div class="hint">預計每次 NT$49 · 目前免費體驗</div>';
    if (s.pair.length === 2) return title + '<div id="paths-report">' + report(s.pair,state.drawn[3]) + '</div><button class="save" onclick="lovePaths.save()">下載這次的雙路解讀</button><div class="hint">僅供自我探索，無法確認他人心意。加抽結果只保留在本頁。</div>';
    return title + '<p>' + (s.pair.length ? '再選一張，代表「先等對方」。' : '選一張牌，代表「主動靠近」。') + '</p><div class="draw">' +
      s.options.map(function (d,i) {
        return '<button aria-label="加抽第' + (i+1) + '張牌" ' + (s.pair.indexOf(d) !== -1 ? 'disabled' : '') + ' onclick="lovePaths.pick(' + i + ')">✦</button>';
      }).join('') + '</div>';
  }
  function panel() { return '<section class="dl" id="paths-panel" aria-live="polite">' + body() + '</section>'; }
  function refresh() {
    var el = document.getElementById('paths-panel');
    el.innerHTML = body();
    el.scrollIntoView({block:'start'});
  }
  function begin() {
    if (sessions.has(state.drawn)) return;
    var rest = TAROT.filter(function(c){return !state.drawn.some(function(d){return d.card.id === c.id;});});
    var options = shuffledIndices(rest.length,5).map(function(i){return {card:rest[i],reversed:Math.random()<0.5};});
    sessions.set(state.drawn,{options:options,pair:[]});
    refresh();
  }
  function pick(i) {
    var s = sessions.get(state.drawn);
    if (!s || s.pair.length >= 2 || !s.options[i] || s.pair.indexOf(s.options[i]) !== -1) return;
    s.pair.push(s.options[i]);
    refresh();
  }
  function save() {
    var rows = state.drawn.map(function(d){return d.pos.zh + '　' + name(d);});
    var text = 'Mystic Deck ｜ 我該主動，還是再等等？\n\n' + rows.join('\n') + '\n\n' + document.getElementById('paths-report').innerText + '\n\n僅供自我探索。';
    var link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    link.download = 'Mystic-Deck-關係解讀.txt';
    link.click();
    setTimeout(function(){URL.revokeObjectURL(link.href);},1000);
  }
  return {entry:entry,start:start,panel:panel,begin:begin,pick:pick,save:save};
})();
