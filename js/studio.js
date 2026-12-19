var Studio = (function () {
  var root, serial=0, current, sample, records=new WeakMap();
  var popular=[
    ['愛情','曖昧會有進展嗎？','love','crush','relationship','06',0],
    ['工作','我該準備轉職嗎？','career','career-timing','three-issue','07'],
    ['復合','適合重新聯絡嗎？','love','reunion','relationship','20',2],
    ['自我','重心該放在哪？','general','','three-issue','17']
  ];
  var menu=['你們現在走到哪裡？','你想確認的事','對方的回應怎麼看？','為什麼會卡在這裡？','一個值得確認的盲點','如果照目前的方式相處','你們如何感受到愛？','彼此靠近的原因','從哪裡開始容易誤會？','合盤與牌面放在一起看','接下來三個月','下一步，先看一件小事'];
  function link(key,label,css) {
    return '<a class="'+(css||'')+'" href="#'+key+'">'+label+'</a>';
  }
  function art() {
    return '<div class="orbits" aria-hidden="true"><i></i><i></i><b>✦</b><b>✧</b><b>✦</b><img src="assets/cards/RWSa-T-06.webp" alt=""><img src="assets/cards/RWSa-C-02.webp" alt=""></div>';
  }
  function home() {
    return '<section class="mdx"><div class="cover">'+art()+'<small>雙人專題　 /　01</small><h2>我們之間，<br>算什麼關係？</h2><p>從五張牌到雙人星盤，<br>讀懂靠近與退縮的原因。</p>'+link('relationship','探索關係報告　→','primary')+link('sample','先讀完整範例','more')+'</div>'+
      '<div class="row"><h3>熱門占卜</h3><button class="text" onclick="startQuestionFlow()">自訂問題 ↗</button></div><div class="topics">'+popular.map(function(t,i){
        return '<button onclick="Studio.quick('+i+')"><img alt="" src="assets/cards/RWSa-T-'+t[5]+'.webp"><small>'+t[0]+' · '+(t[4]==='relationship'?'5':'3')+' 張</small>'+t[1]+'</button>';
      }).join('')+'</div><h3>自由探索</h3></section>';
  }
  function quick(i) { beginDraw(popular[i]); }
  function beginDraw(t) {
    hide();
    state.wizardStep=1;
    state.category=t[2]; state.subtopic=t[3]; state.target=''; state.readingMode='cards';
    state.question=t[6]!=null ? Insight.topics[t[6]][1] : t[1];
    state.spread=t[4]; state.previousReading=null; state.overallOpen=false;
    go('reading','tarot'); startReading();
  }
  function start() {
    var stage=+document.getElementById('md-stage').value;
    var t=['關係',Insight.topics[stage][1],'love',['crush','marriage-longterm','reunion','crush'][stage],'relationship','06',stage];
    beginDraw(t);
  }
  function isRelationship() {
    return state.deck==='tarot' && state.category==='love' && state.spread==='relationship' && state.drawn.length===5 &&
      (!state.subtopic || ['crush','reunion','marriage-longterm','pace-pattern'].includes(state.subtopic));
  }
  function stageForDraw() {
    var i=Insight.topics.findIndex(function(t){return t[1]===state.question;});
    if(i>=0) return i;
    if(state.subtopic==='reunion'||/復合|分手|前任/.test(state.question)) return 2;
    if(state.subtopic==='marriage-longterm'||/交往中|伴侶|夫妻/.test(state.question)) return 1;
    if(/單戀|暗戀|告白/.test(state.question)) return 3;
    return 0;
  }
  function stagePicker(stage) {
    return '<label>你們目前的關係<select id="md-stage">'+Insight.topics.map(function(t,i){return '<option value="'+i+'" '+(i===stage?'selected':'')+'>'+t[0]+'</option>';}).join('')+'</select></label>';
  }
  function product() {
    return '<div class="cover">'+art()+'<small>RELATIONSHIP　 /　01</small><h2>我們之間，<br>算什麼關係？</h2><p>五張關係牌 × 雙人合盤<br>12 章個人報告與 PDF</p></div>'+
      '<h3>這份解讀能幫你看清什麼？</h3><p>相處時很投緣，為什麼一談到未來就沉默？把每個人的期待、實際互動和可能的誤會分開看，再找出下一次值得確認的事。</p>'+
      '<div class="box">'+stagePicker(0)+'<button class="primary" onclick="Studio.start()">免費開始抽 5 張牌</button>'+link('sample','試閱完整報告　↗','more')+'<div class="note">完整版本預計 NT$199　·　體驗期間不收費</div></div>'+
      '<h3>報告內容</h3><p>抽牌後就能讀 7 章。加上雙方出生資料，可再看第 7 至 11 章的合盤分析。出生時間不清楚也可以填寫。</p><ol>'+menu.map(function(m){return '<li>'+m+'</li>';}).join('')+'</ol>'+
      '<p class="note">免登入。本機規則解讀，出生資料只用於這次計算。原站的抽牌紀錄仍保存在瀏覽器內。內容供自我探索，無法驗證他人的想法。</p>';
  }
  function panel() {
    var rec=records.get(state.drawn);
    var s=Insight.story(state.drawn,rec ? rec.stage : stageForDraw());
    return '<section class="mdx box"><small>'+s.topic[0]+'　／　關係摘要</small><h3>'+s.topic[1]+'</h3><p>'+esc(s.answer)+'</p><p>'+esc(s.cards[0].label+'和'+s.cards[1].label+'分別代表「'+s.cards[0].text+'」與「'+s.cards[1].text+'」。'+s.pair)+'</p><strong>下一次互動時</strong><p>'+s.topic[2]+'</p>'+
      link('personal','閱讀我的報告與下載 PDF　→','primary')+'<div class="note">純塔羅 7 章 · 可選填雙人星盤擴充為 12 章</div></section>';
  }
  function cards(draw) {
    return '<div class="five">'+draw.map(function(d,i){
      return '<div><img src="'+esc(d.card.img)+'" alt="'+esc(Insight.read(d).label)+'" class="'+(d.reversed?'rev':'')+'"><span>'+['你','對方','連結','挑戰','走向'][i]+'</span>'+esc(d.card.nameZh)+(d.reversed?' 逆':' 正')+'</div>';
    }).join('')+'</div>';
  }
  function form(stage) {
    return '<form id="birth-pair" onsubmit="Studio.submit(event)"><h3>加入雙人合盤</h3><p>請在取得同意後輸入對方資料。出生時間可留白，屆時會略過該方的宮位與精確月亮相位。資料在這台裝置計算，不會寫入報告網址。</p>'+stagePicker(stage)+
      ['你','對方'].map(function(title,i){
        return '<fieldset><legend>'+title+'</legend><label>出生日期<input type="date" min="1900-01-01" max="'+new Date().toISOString().slice(0,10)+'" required name="date'+i+'"></label><label>時間（選填）<input type="time" name="time'+i+'"></label><label>出生城市<select required name="city'+i+'"><option value="">選擇城市</option>'+CITY_LIST.map(function(c,j){return '<option value="'+j+'">'+esc(c.zh)+' · '+esc(c.en)+'</option>';}).join('')+'</select></label></fieldset>';
      }).join('')+'<button class="primary">產生 12 章完整報告</button><div role="status"></div></form>';
  }
  function paint(result) {
    current=result;
    var s=result.stage, full=result.full, demo=result.demo;
    var rows=result.rows, draw=result.draw;
    var h='<small>'+(demo?'完整試閱　／　虛構案例':full?'我的雙人報告':'我的塔羅報告')+'　·　'+rows.length+' 章</small><h2>'+Insight.topics[s][1]+'</h2>'+
      '<p>'+(demo?'小禾和阿澄經常聊到深夜，卻很少談起彼此的關係。小禾想知道，現在適合把話說開嗎？':'以「'+Insight.topics[s][0]+'」為背景，從你抽到的五張牌開始。')+'</p>'+cards(draw);
    if(demo) h+='<details><summary>這份範例如何產生？</summary><p>範例採用兩筆虛構出生資料，台北市 1994/04/18 09:15 及 1992/10/06 17:20，搭配固定五張牌。合盤與近期時序都由原站計算，沒有使用你的個人資料。</p></details>';
    else h+='<div class="actions">'+link('birth',full?'重新輸入合盤資料':'加入雙人合盤　＋','sub')+'<button class="sub" onclick="Studio.change()">調整關係情境</button></div><div id="stage-edit"></div>';
    h+='<button class="primary" onclick="Studio.download(this)">下載 '+rows.length+' 章 PDF　↓</button><div role="status"></div>';
    if(full) h+='<p class="note">'+esc(full.model.reliability.excluded.length?full.model.reliability.note:'雙方均有提供出生時間。合盤分析依據行星交叉相位，個人愛情需求參考金星宮位。')+'</p>';
    h+='<div class="chapters">'+rows.map(function(r,i){
      return '<section><small>'+String(i+1).padStart(2,'0')+'　/　'+(full&&i>=6&&i<11?'雙人合盤':'關係解讀')+'</small><h3>'+esc(r.title)+'</h3><p>'+esc(r.body)+'</p><div class="source">'+esc(r.basis)+'</div></section>';
    }).join('')+'</div><p class="note">本機規則解讀，供娛樂與自我探索。牌面不能代替本人表態，行運也不能保證特定事件。</p>'+
      '<button class="primary" onclick="Studio.download(this)">下載完整 PDF　↓</button><div role="status"></div>'+(demo?link('relationship','開始我的關係解讀 →','more'):'<button class="more" onclick="Studio.hide()">返回原始牌陣</button>');
    content(h);
  }
  function refreshSummary() {
    var old=document.querySelector('#summary-panel .mdx.box');
    if(old && isRelationship()) old.outerHTML=panel();
  }
  function change() {
    document.getElementById('stage-edit').innerHTML=stagePicker(current.stage)+'<button class="sub" onclick="Studio.rebuild()">套用情境</button>';
  }
  function rebuild() {
    current.stage=+document.getElementById('md-stage').value;
    current.rows=RelationshipReport.chapters(current.draw,current.stage,current.full,current.windows);
    paint(current);
    refreshSummary();
  }
  function content(html) {
    root.querySelector('article').innerHTML=html;
    root.scrollTop=0;
  }
  function hide() {
    serial++;
    if(root && root.open) { root.close(); root.innerHTML=''; current=null; }
    document.body.classList.remove('mdx-open');
    if(/^#(relationship|sample|birth|personal)$/.test(location.hash)) history.replaceState(null,'',location.pathname+location.search);
  }
  function goTo(key) {
    history.replaceState(null,'','#'+key); route();
  }
  function shell(key) {
    if(!root) {
      root=document.createElement('dialog'); root.className='mdx paper';
      root.setAttribute('aria-label','Mystic Deck 關係報告');
      root.oncancel=hide;
      document.body.appendChild(root);
    }
    var back=key==='sample' ? link('relationship','‹　專題介紹') : key==='birth'?link('personal','‹　我的報告'):'<button onclick="Studio.hide()">‹　返回</button>';
    root.innerHTML='<header>'+back+'<small>MYSTIC DECK</small><button aria-label="關閉" onclick="Studio.hide()">✕</button></header><article></article>';
    if(!root.open) root.showModal();
    document.body.classList.add('mdx-open');
    content('<p role="status">正在準備星盤與牌義…</p>');
  }
  async function ready() {
    await Promise.all([ensureAstronomyLoaded(),astrologyDataLoadPromise || ensureAstrologyDataLoaded()]);
    ensureAstrologyBodyKeys();
  }
  async function full(draw,stage,people,demo,progress) {
    var comparison=RelationshipReport.compare(people);
    progress.textContent='合盤完成，正在本機計算未來三個月的行運…';
    var windows=await RelationshipReport.timing(comparison).catch(function(){return null;});
    return {demo:demo,draw:draw,stage:stage,full:comparison,windows:windows,rows:RelationshipReport.chapters(draw,stage,comparison,windows)};
  }
  async function submit(event) {
    event.preventDefault();
    var token=serial, f=event.target, data=new FormData(f), status=f.querySelector('[role=status]');
    var people=[0,1].map(function(i){return {city:+data.get('city'+i),date:data.get('date'+i),time:data.get('time'+i)};});
    var stage=+document.getElementById('md-stage').value;
    f.querySelector('button').disabled=true;
    try {
      var result=await full(state.drawn,stage,people,false,status);
      if(token!==serial) return;
      records.set(result.draw,result); refreshSummary(); goTo('personal');
    } catch(err) {
      status.textContent='無法計算，請確認出生日期與城市，或返回純塔羅報告。';
      f.querySelector('button').disabled=false;
    }
  }
  async function route() {
    var key=location.hash.slice(1),token=++serial;
    if(!['relationship','sample','birth','personal'].includes(key)) {if(root&&root.open) hide();return;}
    shell(key);
    try {
      if(key==='relationship') return content(product());
      if(key==='sample') {
        if(!sample) {
          await ready();
          if(token!==serial)return;
          var draw=['cups-2','m9','m6','swords-8','m14'].map(function(id,i){
            return {card:TAROT.find(function(c){return c.id===id;}),reversed:false,pos:TAROT_SPREADS.relationship.positions[i]};
          });
          sample=await full(draw,0,[{date:'1994-04-18',time:'09:15',city:0},{date:'1992-10-06',time:'17:20',city:0}],true,root.querySelector('[role=status]'));
        }
        if(token===serial) paint(sample);
        return;
      }
      if(!isRelationship() || !allFlipped()) return content('<h3>請先完成關係牌陣</h3><p>個人報告只保留於這次瀏覽，重新整理後需要重新抽牌。</p>'+link('relationship','開始抽牌','primary'));
      var d=state.drawn, s=stageForDraw();
      if(!records.has(d)) records.set(d,{stage:s,draw:d,rows:RelationshipReport.chapters(d,s)});
      if(key==='personal') return paint(records.get(d));
      await ready(); if(token===serial) content(form(records.get(d).stage));
    } catch(err) {
      console.error(err);
      content('<h3>報告資料載入失敗</h3><p>請確認網站檔案已載入，然後再試一次。原本的抽牌結果仍然保留。</p><button class="sub" onclick="Studio.route()">重新載入</button>');
    }
  }
  async function download(btn) {
    btn.disabled=true;
    var el=btn.nextElementSibling;
    el.textContent='正在裝置上製作 PDF…';
    try {await ReportPDF.create(current); el.textContent='PDF 已產生，請查看下載項目。';}
    catch(err){console.error(err);el.textContent='產生失敗，請確認瀏覽器允許下載後重試。';}
    btn.disabled=false;
  }
  if (window.addEventListener) {
    window.addEventListener('hashchange',route);
    window.addEventListener('DOMContentLoaded',route);
  }
  return {home:home,quick:quick,start:start,hide:hide,isRelationship:isRelationship,panel:panel,submit:submit,change:change,rebuild:rebuild,route:route,download:download};
})();
