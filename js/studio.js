var Studio = (function () {
  var root, serial=0, current, sample, records=new WeakMap();
  // Unsaved form text lives only in this page, including during sample previews.
  let draft=null;
  const reportsKey='tl_relationship_reports_v1';
  var popular=[
    ['愛情','曖昧會有進展嗎？','love','crush','relationship','06',0],
    ['工作','我該準備轉職嗎？','career','career-timing','three-issue','07'],
    ['復合','適合重新聯絡嗎？','love','reunion','relationship','20',2],
    ['自我','重心該放在哪？','general','','three-issue','17']
  ];
  // startReading creates a fresh picked array before dealing a new draw.
  // Associate the private draft only with that session, never a global last form.
  const drafts=new WeakMap();
  const menu=['先說結論','你在意的是什麼？','怎麼看懂對方的回應？','相處時哪裡容易卡住？','最容易誤判的地方','照原來的方式走，或換個做法？','你們如何感受到愛？','彼此靠近的原因','從哪裡開始容易誤會？','合盤與牌面放在一起看','接下來三個月','結合牌面與合盤的行動建議'];
  function link(key,label,css) {
    return '<a class="'+(css||'')+'" href="#'+key+'">'+label+'</a>';
  }
  function art() {
    return '<div class="orbits" aria-hidden="true"><i></i><i></i><b>✦</b><b>✧</b><b>✦</b><img src="assets/cards/RWSa-T-06.webp" alt=""><img src="assets/cards/RWSa-C-02.webp" alt=""></div>';
  }
  function home() {
    return '<section class="mdx"><div class="cover">'+art()+'<small>雙人專題　 /　01</small><h2>我們之間，<br>算什麼關係？</h2><p>從五張牌到雙人星盤，<br>讀懂靠近與退縮的原因。</p>'+link('relationship','探索關係報告　→','primary')+link('sample','先讀完整範例','more')+'</div>'+link('reports','我的報告　·　查看已保存的解讀','more')+
      '<div class="row"><h3>熱門占卜</h3><button class="text" onclick="startQuestionFlow()">自訂問題 ↗</button></div><div class="topics">'+popular.map(function(t,i){
        return '<button onclick="Studio.quick('+i+')"><img alt="" src="assets/cards/RWSa-T-'+t[5]+'.webp"><small>'+t[0]+' · '+(t[4]==='relationship'?'5':'3')+' 張</small>'+t[1]+'</button>';
      }).join('')+'</div><h3>自由探索</h3></section>';
  }
  function quick(i) {
    const topic=popular[i];
    if(topic[2]==='career') return beginDraw(topic);
    shell('quick');
    if(topic[2]==='general') {
      root.setAttribute('aria-label','自我占卜');
      const options=PlainReading.settings.map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('');
      return content('<small>自我占卜　／　3 張牌</small><h2>'+topic[1]+'</h2>'+
        '<label>最近在煩惱什麼？（選填）<textarea id="md-self" rows="3" maxlength="300" oninput="Studio.selfHint()" placeholder="例如，最近在照顧家人，整晚都睡不好。"></textarea></label>'+
        '<label>這次想先看<select id="md-setting" onchange="Studio.selfHint()"><option value="">依問題判斷</option>'+options+'<option value="general">一般生活</option></select></label>'+
        '<p id="md-self-hint" role="status">這次會用一般生活的例子。可以直接抽牌，或選一個想談的情境。</p>'+
        '<button class="primary" onclick="Studio.startSelf()">開始抽 3 張牌</button><p class="note">問題會留在本機占卜紀錄，請省略姓名等私人資料。</p>');
    }
    content('<small>關係解讀　／　5 張牌</small><h2>'+topic[1]+'</h2>'+contextFields(topic[6],{})+
      '<button class="primary" onclick="Studio.start()">開始抽 5 張牌</button><p class="note">問題會出現在本機紀錄與 PDF。補充的背景原文不保存。</p>');
  }
  function selfHint() {
    const question=document.getElementById('md-self').value;
    const choice=document.getElementById('md-setting').value;
    const label=PlainReading.settingLabel(question,choice);
    document.getElementById('md-self-hint').textContent='這次會用「'+label+'」的例子。'+
      (!choice && label==='一般生活'?'如果同時有幾件事，可以在上方選一個重點。':'');
  }
  function startSelf() {
    const question=document.getElementById('md-self').value.trim();
    const choice=document.getElementById('md-setting').value;
    beginDraw(popular[3],{question});
    if(choice) PlainReading.choose(state.picked,choice);
  }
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
    const input=readInput();
    draft=null;
    beginDraw(t,input);
  }
  function relationshipTopic() {
    return state.deck==='tarot' && state.category==='love' && state.spread==='relationship' &&
      (!state.subtopic || ['crush','reunion','marriage-longterm','pace-pattern'].includes(state.subtopic));
  }
  function isRelationship() {
    return relationshipTopic() && state.drawn.length===5;
  }
  function wizardContext() {
    if(relationshipTopic()) return Insight.context(stageForDraw(),inputForDraw()).label;
    if(state.deck==='tarot' && state.readingMode!=='combined' && state.spread==='three-issue' &&
       state.category==='general' && (!state.subtopic || state.subtopic==='priority-focus')) {
      return PlainReading.settingLabel(state.question);
    }
    return '';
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
    const ctx=Insight.context(stage,input);
    const events=Insight.events.map(([key,label])=>'<option value="'+key+'" '+(input.event===key?'selected':'')+'>'+label+'</option>').join('');
    return stagePicker(stage)+
      '<label>你最想問什麼？（選填）<textarea id="md-question" rows="2" maxlength="300" placeholder="'+esc(Insight.topics[stage][1])+'" oninput="Studio.hint()">'+esc(input.question)+'</textarea></label>'+
      '<details'+(editing||input.background||input.focus||input.event?' open':'')+'><summary>補充最近的互動、指定解讀重點</summary>'+
      '<label>最近發生了什麼？（選填）<textarea id="md-background" rows="3" maxlength="300" placeholder="例如，最近都是我先開口，上次邀約已讀不回。" oninput="Studio.hint()">'+esc(input.background)+'</textarea></label>'+
      '<label>想深入了解<select id="md-focus" onchange="Studio.hint()"><option value="">依問題自動判斷</option>'+options+'</select></label>'+
      '</details><label>最近一次互動<select id="md-event" onchange="Studio.hint()"><option value="">依文字判斷</option><option value="none" '+(input.event==='none'?'selected':'')+'>略過互動推測</option>'+events+'</select></label>'+
      '<div id="md-hint" class="note" role="status">'+esc(confirmContext(ctx))+'</div>';
  }
  function confirmContext(ctx) {
    const detail=Insight.isBoundary(ctx.event)?'以當事人已說明的意願為準。若判斷有誤，請修改原句。':
      ctx.event?'與實際情況不同時，可在上方調整。':'如果已有回覆或約定，可以在上方選擇。';
    return describe(ctx)+(ctx.fallback?'':'。')+detail;
  }
  function describe(ctx) {
    return '本次重點　'+ctx.label+(ctx.fallback?'。未辨識出具體問題，先依關係情境解讀。':'');
  }
  function readInput() {
    return {question:document.getElementById('md-question').value.trim(),background:document.getElementById('md-background').value.trim(),focus:document.getElementById('md-focus').value,event:document.getElementById('md-event').value};
  }
  function hint() {
    const field=document.getElementById('md-question');
    if(!field) return;
    const stage=+document.getElementById('md-stage').value;
    field.placeholder=Insight.topics[stage][1];
    const input=readInput();
    if(location.hash==='#relationship') draft={stage,input};
    document.getElementById('md-hint').textContent=confirmContext(Insight.context(stage,input));
  }
  function resetDraft() {
    draft=null;
    content(product());
    document.getElementById('md-question').focus();
  }
  function product() {
    return '<div class="cover">'+art()+'<small>RELATIONSHIP　 /　01</small><h2>我們之間，<br>算什麼關係？</h2><p>先抽 5 張牌，從你最在意的<br>那次互動開始。</p></div>'+
      '<div class="actions start-reading"><button class="primary" onclick="Studio.focusForm()">開始免費解讀　↓</button>'+link('sample','試閱 12 章範例','sub')+'</div>'+
      '<div class="plans" aria-label="三種解讀內容">'+
        '<section><h3>關係摘要 <small>抽牌後立即看</small></h3><strong>免費</strong><p>對方這樣回應，代表什麼？先看一句結論、牌面線索和下一步。</p></section>'+
        '<section><h3>塔羅深讀 <small>7 章 · PDF</small></h3><strong>預計 NT$99</strong><p>維持現狀或換個做法，各有什麼影響？找出容易誤判的地方。免填出生資料。</p></section>'+
        '<section><h3>雙人合盤 <small>12 章 · PDF</small></h3><strong>預計 NT$199</strong><p>同一句話，為什麼兩人聽起來不一樣？用原來的牌對照雙方星盤，找出適合的溝通方式。</p></section>'+
      '</div><p class="trial">目前全程免費，無須付款。抽一次牌就能逐步看完。</p>'+
      '<p class="note">加看合盤時，請先取得對方同意。需雙方出生日期和城市，時間可留白。</p>'+
      '<div class="box">'+contextFields(draft?draft.stage:0,draft?draft.input:{})+
      '<div class="note">試閱返回會保留草稿，重新整理即清除。抽牌後問題會留在本機紀錄與 PDF，背景原文不保存。</div>'+
      '<button class="primary" onclick="Studio.start()">免費開始抽 5 張牌</button>'+
      '<button class="more" onclick="Studio.resetDraft()">清除草稿</button></div>'+
      '<details><summary>查看 12 章完整目錄</summary><ol>'+menu.map(m=>'<li>'+m+'</li>').join('')+'</ol></details>'+
      '<p class="note">免登入。出生資料只用於本機計算。內容供自我探索，無法驗證他人的想法。</p>';
  }
  function inputForDraw() {
    const question=Insight.topics.some(t=>t[1]===state.question)?'':state.question||'';
    return {question,focus:!question ? ({crush:'feelings','marriage-longterm':'commitment','pace-pattern':'progress'}[state.subtopic]||'') : ''};
  }
  function recordForDraw() {
    const draw=state.drawn;
    if(!records.has(draw)) {
      const pickedDraft=drafts.get(state.picked);
      drafts.delete(state.picked);
      const stage=pickedDraft ? pickedDraft.stage : stageForDraw();
      const input=pickedDraft ? pickedDraft.input : inputForDraw();
      const rows=RelationshipReport.chapters(draw,stage,null,null,input);
      records.set(draw,{draw,stage,input,rows});
    }
    return records.get(draw);
  }
  function panel() {
    const rec=recordForDraw(), rows=rec.rows, ctx=Insight.context(rec.stage,rec.input);
    const next=rows.at(-1);
    return '<section class="mdx box"><small>免費摘要　／　'+esc(ctx.label)+'</small><h3>'+esc(ctx.question)+'</h3>'+
      '<p>'+esc(rows[0].body.split('\n')[0])+'</p><strong>'+esc(rows[2].title)+'</strong><p>'+esc(rows[2].body.split('\n')[0])+'</p>'+
      '<div class="source">'+esc(rows[2].basis)+'</div>'+
      '<strong>可以先做的事</strong><p>'+esc(next.body.split('\n')[0])+'</p>'+
      '<div class="more-reading"><strong>'+(rec.full?'雙人合盤已完成':'用這組牌再看深一點')+'</strong><p>'+
        esc(rec.full?next.title:rows[5].title)+'</p>'+
        link('personal','閱讀 '+rows.length+' 章'+(rec.full?'雙人報告':'塔羅報告')+'　→','primary')+
        '<div class="note">體驗期間免費，含 PDF。'+(rec.full?'':'讀完也可以加入雙人合盤。')+'</div></div>'+
      feedback('關係摘要')+'</section>';
  }

  // Responses stay in the open view. Only fixed labels and chapter numbers
  // can enter the text a reader chooses to copy.
  const ratings=['符合我的情況','看不懂','沒有幫助'];
  function feedback(kind,rows) {
    return '<div class="reader-feedback" data-kind="'+esc(kind)+'"><strong>這份解讀有幫上忙嗎？</strong>'+
      '<div class="rating" role="group" aria-label="解讀回饋">'+
      ratings.map((label,i)=>'<button type="button" aria-pressed="false" onclick="Studio.rate(this,'+i+')">'+label+'</button>').join('')+'</div>'+
      '<div class="response" hidden>'+
      (rows?'<label>想回饋哪一段？<select onchange="Studio.respond(this)"><option value="0">整份報告</option>'+
        rows.map((r,i)=>'<option value="'+(i+1)+'">'+(i+1)+'　'+esc(r.title)+'</option>').join('')+'</select></label>':'')+
      '<div class="response-help" role="status"></div><div class="note">回饋只留在本頁，不會送出。想分享給站主，可複製下方文字。</div>'+
      '<div class="copy-rating"><span></span><button type="button" onclick="Studio.copyRating(this)">複製回饋</button></div>'+
      '<div class="note" role="status"></div></div></div>';
  }
  function rate(btn,index) {
    const box=btn.closest('.reader-feedback');
    const repeat=btn.getAttribute('aria-pressed')==='true';
    box.querySelectorAll('.rating button').forEach(b=>b.setAttribute('aria-pressed',String(!repeat && b===btn)));
    box.querySelector('.response').hidden=repeat;
    if(repeat) return;
    box.dataset.rating=index;
    respond(btn);
  }
  function respond(el) {
    const box=el.closest('.reader-feedback');
    const index=Number(box.dataset.rating), chapter=Number(box.querySelector('select')?.value||0);
    const report=box.closest('dialog')?current:null;
    let message='';
    if(index===0) {
      message=report?'想日後再讀，可以下載 PDF，留住這次的解讀。':'可以把最後的建議記下來，下次遇到相似的情況再回頭看。';
    } else if(index===1) {
      if(report) {
        const guides=[
          '先讀第一章的結論，再看最後一章可以試做的事。','這裡直接回答你問的事，下面的牌名是解讀依據。','這段談你在意什麼，只要對照自己的感受就好。',
          '只看對方已經說過或做過的事，別把猜測當成答覆。','試著找出一件讓兩人為難的事，例如誰安排時間。','把你擔心的結果和已經發生的事分開看。',
          '想一想，哪一個改變是你自己能決定的？','兩個人感受到關心的方式可能不同，想想最近哪件小事讓你安心。','這段解釋兩人可能在哪些地方容易親近，不能證明對方喜歡你。',
          '回想一次說法不同的經驗，對照這一段是否符合。','這裡把一張挑戰牌和雙方星盤一起看。若與當事人的說法有出入，以本人說的為準。','日期只是留意互動的時間，不能預測對方會不會聯絡。'
        ];
        message=chapter===report.rows.length ? '先看第一步。'+esc(report.rows.at(-1).body.split('\n')[0]) : guides[chapter];
        if(chapter) message+='<button class="text" onclick="Studio.jump('+(chapter-1)+')">回到這一章 ↑</button>';
      } else message='先看最上面的結論，再看「可以先做的事」。牌名和正逆位是在說明建議從哪裡來。';
    } else if(report && !report.saved && !report.demo) {
      message='最近的互動如果判斷錯了，可以改好背景，用原來的五張牌再讀一次。<button class="text" onclick="Studio.change()">調整問題與背景 ↑</button>';
    } else {
      message=report?'想換一個更貼近自己的情境，可以重新填寫問題。'+link('relationship','開始新的關係解讀 →','more'):
        box.dataset.kind==='關係摘要'?link('personal','開啟報告，用原牌調整背景 →','more'):'把問題縮小到最近碰到的一件事，例如「這週哪件事最需要我先處理？」';
    }
    box.querySelector('.response-help').innerHTML=message;
    const copy=box.querySelector('.copy-rating');
    copy.querySelector('span').textContent=[box.dataset.kind,chapter?'第 '+chapter+' 章':'',ratings[index]].filter(Boolean).join(' · ');
    copy.nextElementSibling.textContent='';
  }
  async function copyRating(btn) {
    const line=btn.previousElementSibling, status=btn.parentElement.nextElementSibling;
    try {
      await navigator.clipboard.writeText(line.textContent);
      status.textContent='已複製，尚未傳送給任何人。';
    } catch {
      status.textContent='無法使用剪貼簿，請長按或選取上方的回饋文字複製。';
    }
  }
  function jump(index) {
    const target=root.querySelectorAll('.chapters section')[index];
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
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
    const ctx=result.context || Insight.context(s,result.input);
    var h='<small>'+(demo?'完整試閱　／　虛構案例':full?'我的雙人報告':'我的塔羅報告')+'　·　'+rows.length+' 章</small><h2>'+esc(ctx.question)+'</h2>'+
      '<p>'+(demo?'小禾和阿澄經常聊到深夜，卻很少談起彼此的關係。小禾想知道，現在適合把話說開嗎？':esc(describe(ctx)))+'</p>'+cards(draw);
    h+='<nav class="chapter-nav" aria-label="跳到報告段落">'+
      '<button onclick="Studio.jump(0)">看結論</button><button onclick="Studio.jump(5)">看走向</button>'+
      (full?'<button onclick="Studio.jump(9)">看合盤</button>':'')+
      '<button onclick="Studio.jump('+(rows.length-1)+')">看下一步</button></nav>';
    if(demo) h+='<details><summary>這份範例如何產生？</summary><p>範例採用兩筆虛構出生資料，台北市 1994/04/18 09:15 及 1992/10/06 17:20，搭配固定五張牌。合盤與近期時序都由原站計算，沒有使用你的個人資料。</p></details>';
    else if(!result.saved) h+='<div class="actions">'+link('birth',full?'重新輸入合盤資料':'加入雙人合盤　＋','sub')+'<button class="sub" onclick="Studio.change()">調整問題與背景</button></div><div id="stage-edit"></div>';
    if(!demo && !result.saved) h+='<div class="note">'+(result.savedId?'這份報告已保存。修改問題或加入合盤後，可另存新版。':'未保存的報告會在重新整理後消失。保存會把問題、五張牌和完整章節留在本機瀏覽器，不含背景原文或出生表單。共用裝置請留意隱私。')+'</div>'+
      '<button class="sub save-report" onclick="Studio.save(this)" '+(result.savedId?'disabled':'')+'>'+(result.savedId?'已保存在這台裝置':'保存到我的報告')+'</button><div role="status"></div>';
    if(result.saved) h+='<p class="note">已保存的原始內容　·　'+savedTime(result.id)+'</p>';
    h+='<button class="primary" onclick="Studio.download(this)">下載 '+rows.length+' 章 PDF　↓</button><div role="status"></div>';
    if(full) h+='<p class="note">'+esc(reliability(result))+'</p>';
    h+='<div class="chapters">'+rows.map(function(r,i){
      const last=i===rows.length-1;
      return '<section tabindex="-1"'+(last?' class="action-chapter"':'')+'><small>'+String(i+1).padStart(2,'0')+'　/　'+(last?'行動建議':full&&i>=6?'雙人合盤':'關係解讀')+'</small><h3>'+esc(r.title)+'</h3><p>'+esc(r.body)+'</p><div class="source">'+esc(r.basis)+'</div></section>';
    }).join('')+'</div><p class="note">本機規則解讀，供娛樂與自我探索。牌面不能代替本人表態，行運也不能保證特定事件。</p>'+
      (!full&&!result.saved?'<div class="more-reading"><strong>你們怎麼表達關心？</strong><p>保留這五張牌，加入雙方的出生日期和城市，看看彼此容易誤會的地方。請先取得對方同意。</p>'+link('birth','免費體驗雙人合盤　→','sub')+'</div>':'')+
      feedback((demo?'試閱・':'')+rows.length+' 章報告',rows)+
      '<button class="primary" onclick="Studio.download(this)">下載完整 PDF　↓</button><div role="status"></div>'+(demo?link('relationship','開始我的關係解讀 →','more'):result.saved?link('reports','返回我的報告','more'):'<button class="more" onclick="Studio.hide()">返回原始牌陣</button>');
    content(h);
  }
  function isReportRoute(key) {
    return /^(relationship|sample|birth|personal|reports|report-\d+)$/.test(key);
  }
  function reliability(result) {
    if(result.saved) return result.note;
    const info=result.full.model.reliability;
    return info.excluded.length?info.note:'雙方均有提供出生時間。合盤分析依據行星交叉相位，個人愛情需求參考金星宮位。';
  }
  function savedTime(id) {
    return new Date(id).toLocaleString('zh-TW',{dateStyle:'medium',timeStyle:'short'});
  }
  // Only the rendered report is saved. Reopen against known local cards,
  // without recalculating dates, rerunning rules or storing either birth form.
  function savedReports() {
    const reports=JSON.parse(localStorage.getItem(reportsKey)||'[]');
    if(!Array.isArray(reports)) throw Error('無法讀取報告');
    return reports;
  }
  function validReport(r) {
    return r && Number.isSafeInteger(r.id) && r.id>0 && r.id<8640000000000000 &&
      r.context && typeof r.context.question==='string' && typeof r.context.label==='string' &&
      typeof r.note==='string' && Array.isArray(r.rows) && [7,12].includes(r.rows.length) &&
      r.rows.every(row=>row && ['title','body','basis'].every(k=>typeof row[k]==='string')) &&
      Array.isArray(r.cards) && r.cards.length===5 &&
      r.cards.every(c=>c && typeof c.reversed==='boolean' && TAROT.some(t=>t.id===c.id)) &&
      new Set(r.cards.map(c=>c.id)).size===5;
  }
  function save(btn) {
    if(!current || current.demo || current.saved || current.savedId) return;
    const status=btn.nextElementSibling;
    try {
      const reports=savedReports();
      const {question,label,fallback}=Insight.context(current.stage,current.input);
      const report={
        id:Date.now(),context:{question,label,fallback},rows:current.rows,
        note:current.full?reliability(current):'',
        cards:current.draw.map(d=>({id:d.card.id,reversed:!!d.reversed}))
      };
      if(!validReport(report)) throw Error('報告不完整');
      localStorage.setItem(reportsKey,JSON.stringify([report,...reports]));
      current.savedId=report.id;
      btn.disabled=true;
      btn.textContent='已保存在這台裝置';
      status.textContent='可從首頁的「我的報告」再次閱讀。清除瀏覽器資料前，請先下載 PDF。';
      history.replaceState(null,'','#report-'+report.id);
    } catch(err) {
      status.textContent='目前無法保存，請先下載 PDF，並確認瀏覽器允許儲存且空間足夠。';
    }
  }
  function library(key,message='') {
    let reports;
    try { reports=savedReports(); }
    catch(err) { return content('<h2>我的報告</h2><p>無法讀取本機報告。請確認使用的是原本的瀏覽器，且允許網站儲存資料。</p>'); }
    const usable=reports.filter(validReport);
    if(key!=='reports') {
      const r=usable.find(item=>'report-'+item.id===key);
      if(r){
        const draw=r.cards.map((c,i)=>({card:TAROT.find(t=>t.id===c.id),reversed:c.reversed,pos:TAROT_SPREADS.relationship.positions[i]}));
        return paint({...r,saved:true,full:r.rows.length===12,draw});
      }
      message='在這個瀏覽器找不到該報告。請回到原本儲存的裝置，或查看已下載的 PDF。';
    }
    let html='<small>MYSTIC DECK　／　這台裝置</small><h2>我的報告</h2>'+
      '<p>只有你主動保存的關係報告會出現在這裡。清除瀏覽器資料後無法復原，換裝置前請先下載 PDF。</p>'+
      '<div role="status">'+esc(message)+'</div>';
    if(usable.length!==reports.length) html+='<p>部分報告資料不完整，已略過。</p>';
    if(!usable.length) html+='<p>尚無可閱讀的報告。抽牌後，請在報告中選擇「保存到我的報告」。</p>';
    html+=usable.map(r=>'<section class="saved-entry"><small>'+savedTime(r.id)+'　·　'+(r.rows.length===12?'合盤 12 章':'塔羅 7 章')+'</small>'+
      '<h3>'+esc(r.context.question)+'</h3>'+link('report-'+r.id,'閱讀報告與下載 PDF　→','sub')+
      '<details><summary>刪除這份報告</summary><p>刪除後無法復原。已下載的 PDF 不受影響。</p>'+
      '<button class="sub" onclick="Studio.removeSaved('+r.id+')">確認刪除</button></details></section>').join('');
    content(html+link('relationship','開始新的關係解讀　→','primary'));
  }
  function removeSaved(id) {
    try {
      const remaining=savedReports().filter(r=>!r || r.id!==id);
      localStorage.setItem(reportsKey,JSON.stringify(remaining));
      const live=records.get(state.drawn);
      if(live && live.savedId===id) delete live.savedId;
      library('reports','已刪除這份報告。');
    } catch(err) {
      root.querySelector('[role=status]').textContent='未能刪除報告，請確認瀏覽器允許儲存。';
    }
  }
  function clearSaved() {
    draft=null;
    records=new WeakMap();
    drafts.delete(state.picked);
    localStorage.removeItem(reportsKey);
  }
  function refreshSummary() {
    var old=document.querySelector('#summary-panel .mdx.box');
    if(old && isRelationship()) old.outerHTML=panel();
  }
  function focusForm() {
    const stage=document.getElementById('md-stage');
    stage.focus({preventScroll:true});
    stage.closest('.box').scrollIntoView({block:'start'});
  }
  function change() {
    const el=document.getElementById('stage-edit');
    el.innerHTML='<div class="box">'+contextFields(current.stage,current.input,true)+'<button class="primary" onclick="Studio.rebuild()">用同一組牌重新解讀</button></div>';
    focusForm();
  }
  function rebuild() {
    const stage=+document.getElementById('md-stage').value, input=readInput();
    const rows=RelationshipReport.chapters(current.draw,stage,current.full,current.windows,input);
    current={...current,stage,input,rows,savedId:null};
    history.replaceState(null,'','#personal');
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
    if(isReportRoute(location.hash.slice(1))) history.replaceState(null,'',location.pathname+location.search);
  }
  function goTo(key) {
    history.replaceState(null,'','#'+key); route();
  }
  function shell(key) {
    if(!root) {
      root=document.createElement('dialog'); root.className='mdx paper';
      root.oncancel=hide;
      document.body.appendChild(root);
    }
    root.setAttribute('aria-label','Mystic Deck 關係報告');
    var back=key.startsWith('report-') ? link('reports','‹　我的報告') : key==='sample' ? link('relationship','‹　專題介紹') : key==='birth'?link('personal','‹　我的報告'):'<button onclick="Studio.hide()">‹　返回</button>';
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
    if(!isReportRoute(key)) {if(root&&root.open) hide();return;}
    shell(key);
    try {
      if(key==='relationship') return content(product());
      if(key==='reports' || key.startsWith('report-')) return library(key);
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
      if(!isRelationship() || !allFlipped()) return library('reports','未保存的報告只留在原來的頁面。請查看下方已保存的解讀。');
      const rec=recordForDraw();
      if(key==='personal') {
        if(rec.savedId) history.replaceState(null,'','#report-'+rec.savedId);
        return paint(rec);
      }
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
  return {feedback,rate,respond,copyRating,jump,focusForm,wizardContext,selfHint,startSelf,save,removeSaved,clearSaved,resetDraft,home:home,hint:hint,quick:quick,start:start,hide:hide,isRelationship:isRelationship,panel:panel,submit:submit,change:change,rebuild:rebuild,route:route,download:download};
})();
