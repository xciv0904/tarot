var Studio = (function () {
  var root, serial=0, current, sample, records=new WeakMap();
  var popular=[
    ['愛情','曖昧會有進展嗎？','love','crush','relationship','06',0],
    ['工作','我該準備轉職嗎？','career','career-timing','three-issue','07'],
    ['復合','適合重新聯絡嗎？','love','reunion','relationship','20',2],
    ['自我','重心該放在哪？','general','','three-issue','17']
  ];
  // startReading creates a fresh picked array before dealing a new draw.
  // Associate the private draft only with that session, never a global last form.
  const drafts=new WeakMap();
  const menu=['先說結論','你在意的是什麼？','怎麼看懂對方的回應？','相處時哪裡容易卡住？','最容易誤判的地方','關係可能的走向','你們如何感受到愛？','彼此靠近的原因','從哪裡開始容易誤會？','合盤與牌面放在一起看','接下來三個月','現在可以怎麼做？'];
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
  function beginDraw(t,input={}) {
    hide();
    state.wizardStep=1;
    state.category=t[2]; state.subtopic=t[3]; state.target=''; state.readingMode='cards';
    state.question=t[6]!=null ? Insight.topics[t[6]][1] : t[1];
    state.spread=t[4]; state.previousReading=null; state.overallOpen=false;
    if(input.question) state.question=input.question;
    go('reading','tarot'); startReading();
    if(t[6]!=null) drafts.set(state.picked,{stage:t[6],input});
  }
  function start() {
    var stage=+document.getElementById('md-stage').value;
    var t=['關係',Insight.topics[stage][1],'love',['crush','marriage-longterm','reunion','crush'][stage],'relationship','06',stage];
    beginDraw(t,readInput());
  }
  function isRelationship() {
    return state.deck==='tarot' && state.category==='love' && state.spread==='relationship' && state.drawn.length===5 &&
      (!state.subtopic || ['crush','reunion','marriage-longterm','pace-pattern'].includes(state.subtopic));
  }
  function stageForDraw() {
    var i=Insight.topics.findIndex(function(t){return t[1]===state.question;});
    if(i>=0) return i;
    if(state.subtopic==='reunion'||/復合|已分手|分開後|分手後|前任/.test(state.question)) return 2;
    if(/單戀|暗戀/.test(state.question)) return 3;
    if(/曖昧/.test(state.question)) return 0;
    if(state.subtopic==='marriage-longterm'||/交往中|交往[了0-9一二三四五六七八九十]|伴侶|夫妻|男友|女友/.test(state.question)) return 1;
    if(/告白/.test(state.question)) return 3;
    return 0;
  }
  function stagePicker(stage) {
    return '<label>你們目前的關係<select id="md-stage" onchange="Studio.hint()">'+Insight.topics.map(function(t,i){return '<option value="'+i+'" '+(i===stage?'selected':'')+'>'+t[0]+'</option>';}).join('')+'</select></label>';
  }
  function contextFields(stage,input={},editing=false) {
    const options=Insight.focuses.map(([key,label])=>'<option value="'+key+'" '+(input.focus===key?'selected':'')+'>'+label+'</option>').join('');
    return stagePicker(stage)+
      '<label>你最想問什麼？（選填）<textarea id="md-question" rows="2" maxlength="300" placeholder="'+esc(Insight.topics[stage][1])+'" oninput="Studio.hint()">'+esc(input.question)+'</textarea></label>'+
      '<details'+(editing?' open':'')+'><summary>補充最近的互動、指定解讀重點</summary>'+
      '<label>最近發生了什麼？（選填）<textarea id="md-background" rows="3" maxlength="300" placeholder="例如，最近都是我先開口，上次邀約已讀不回。" oninput="Studio.hint()">'+esc(input.background)+'</textarea></label>'+
      '<label>想深入了解<select id="md-focus" onchange="Studio.hint()"><option value="">依問題自動判斷</option>'+options+'</select></label>'+
      '<p class="note">本機依關鍵詞判斷，請核對下方重點。背景原文只留在這次瀏覽。問題會顯示在 PDF，抽牌時的問題會留在本機紀錄。</p></details>'+
      '<div id="md-hint" class="note" role="status">'+esc(describe(Insight.context(stage,input)))+'</div>';
  }
  function describe(ctx) {
    return '本次重點　'+ctx.label+(ctx.fallback?'。未辨識出具體問題，先依關係情境解讀。':'');
  }
  function readInput() {
    return {question:document.getElementById('md-question').value.trim(),background:document.getElementById('md-background').value.trim(),focus:document.getElementById('md-focus').value};
  }
  function hint() {
    const field=document.getElementById('md-question');
    if(!field) return;
    const stage=+document.getElementById('md-stage').value;
    field.placeholder=Insight.topics[stage][1];
    document.getElementById('md-hint').textContent=describe(Insight.context(stage,readInput()));
  }
  function product() {
    return '<div class="cover">'+art()+'<small>RELATIONSHIP　 /　01</small><h2>我們之間，<br>算什麼關係？</h2><p>五張關係牌 × 雙人合盤<br>12 章個人報告與 PDF</p></div>'+
      '<h3>這份解讀能幫你看清什麼？</h3><p>相處時很投緣，為什麼一談到未來就沉默？把每個人的期待、實際互動和可能的誤會分開看，再找出下一次值得確認的事。</p>'+
      '<div class="box">'+contextFields(0)+'<button class="primary" onclick="Studio.start()">免費開始抽 5 張牌</button>'+link('sample','試閱完整報告　↗','more')+'<div class="note">完整版本預計 NT$199　·　體驗期間不收費</div></div>'+
      '<h3>報告內容</h3><p>抽牌後就能讀 7 章。加上雙方出生資料，可再看第 7 至 11 章的合盤分析。出生時間不清楚也可以填寫。</p><ol>'+menu.map(function(m){return '<li>'+m+'</li>';}).join('')+'</ol>'+
      '<p class="note">免登入。本機規則解讀，出生資料只用於這次計算。原站的抽牌紀錄仍保存在瀏覽器內。內容供自我探索，無法驗證他人的想法。</p>';
  }
  function recordForDraw() {
    const draw=state.drawn;
    if(!records.has(draw)) {
      const draft=drafts.get(state.picked);
      drafts.delete(state.picked);
      const stage=draft ? draft.stage : stageForDraw();
      const question=Insight.topics.some(t=>t[1]===state.question)?'':state.question||'';
      const input=draft ? draft.input : {question,focus:!question ? ({crush:'feelings','marriage-longterm':'commitment','pace-pattern':'progress'}[state.subtopic]||'') : ''};
      const rows=RelationshipReport.chapters(draw,stage,null,null,input);
      records.set(draw,{draw,stage,input,rows});
    }
    return records.get(draw);
  }
  function panel() {
    const rec=recordForDraw(), rows=rec.rows, ctx=Insight.context(rec.stage,rec.input);
    return '<section class="mdx box"><small>'+esc(ctx.label)+'　／　關係摘要</small><h3>'+esc(ctx.question)+'</h3><p>'+esc(rows[0].body)+'</p><strong>'+esc(rows[2].title)+'</strong><p>'+esc(rows[2].body)+'</p><strong>'+esc(rows.at(-1).title)+'</strong><p>'+esc(rows.at(-1).body)+'</p>'+
      link('personal','閱讀我的報告與下載 PDF　→','primary')+'<div class="note">純塔羅 7 章 · 可用原牌補充問題，或加入雙人星盤擴充為 12 章</div></section>';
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
    const ctx=Insight.context(s,result.input);
    var h='<small>'+(demo?'完整試閱　／　虛構案例':full?'我的雙人報告':'我的塔羅報告')+'　·　'+rows.length+' 章</small><h2>'+esc(ctx.question)+'</h2>'+
      '<p>'+(demo?'小禾和阿澄經常聊到深夜，卻很少談起彼此的關係。小禾想知道，現在適合把話說開嗎？':esc(describe(ctx)))+'</p>'+cards(draw);
    if(demo) h+='<details><summary>這份範例如何產生？</summary><p>範例採用兩筆虛構出生資料，台北市 1994/04/18 09:15 及 1992/10/06 17:20，搭配固定五張牌。合盤與近期時序都由原站計算，沒有使用你的個人資料。</p></details>';
    else h+='<div class="actions">'+link('birth',full?'重新輸入合盤資料':'加入雙人合盤　＋','sub')+'<button class="sub" onclick="Studio.change()">調整問題與背景</button></div><div id="stage-edit"></div>';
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
    const el=document.getElementById('stage-edit');
    el.innerHTML='<div class="box">'+contextFields(current.stage,current.input,true)+'<button class="primary" onclick="Studio.rebuild()">用同一組牌重新解讀</button></div>';
    document.getElementById('md-stage').focus();
  }
  function rebuild() {
    const stage=+document.getElementById('md-stage').value, input=readInput();
    const rows=RelationshipReport.chapters(current.draw,stage,current.full,current.windows,input);
    current={...current,stage,input,rows};
    records.set(current.draw,current);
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
  async function full(draw,stage,people,demo,progress,input) {
    var comparison=RelationshipReport.compare(people);
    progress.textContent='合盤完成，正在本機計算未來三個月的行運…';
    var windows=await RelationshipReport.timing(comparison).catch(function(){return null;});
    return {demo,draw,stage,input,full:comparison,windows,rows:RelationshipReport.chapters(draw,stage,comparison,windows,input)};
  }
  async function submit(event) {
    event.preventDefault();
    var token=serial, f=event.target, data=new FormData(f), status=f.querySelector('[role=status]');
    var people=[0,1].map(function(i){return {city:+data.get('city'+i),date:data.get('date'+i),time:data.get('time'+i)};});
    var stage=+document.getElementById('md-stage').value;
    f.querySelector('button').disabled=true;
    try {
      var result=await full(state.drawn,stage,people,false,status,recordForDraw().input);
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
          sample=await full(draw,0,[{date:'1994-04-18',time:'09:15',city:0},{date:'1992-10-06',time:'17:20',city:0}],true,root.querySelector('[role=status]'),{background:'經常聊到深夜，很少見面'});
        }
        if(token===serial) paint(sample);
        return;
      }
      if(!isRelationship() || !allFlipped()) return content('<h3>請先完成關係牌陣</h3><p>個人報告只保留於這次瀏覽，重新整理後需要重新抽牌。</p>'+link('relationship','開始抽牌','primary'));
      const rec=recordForDraw();
      if(key==='personal') return paint(rec);
      await ready(); if(token===serial) content(form(rec.stage));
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
  return {home:home,hint:hint,quick:quick,start:start,hide:hide,isRelationship:isRelationship,panel:panel,submit:submit,change:change,rebuild:rebuild,route:route,download:download};
})();
