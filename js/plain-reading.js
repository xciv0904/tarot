// Short reading layer. Keep the full planner and all its diagnostic output available.
var PlainReading=(function(){
  var questions={
    'partner-type':'想知道適不適合相處，先看遇到意見不同時，對方怎麼回應你。',
    'pace-pattern':'一段關係的速度，取決於兩人是否都願意安排下一次相處。',
    crush:'好感和禮貌有時很像。先看對方會不會主動延續互動。',
    reunion:'想念對方可以是真的，但能不能重新開始，還要看上次分開的原因有沒有改變。',
    'marriage-longterm':'談長期承諾之前，先談談一週裡誰需要獨處、誰負責哪些事。',
    'career-timing':'可以先準備下一步。等工作內容、待遇和交接都談清楚，再決定何時轉換。',
    'work-style-fit':'想像一個沒有人替你排進度的星期。你會享受自主，還是更需要有人協調？',
    'workplace-strength-weakness':'回想上次團隊卡關時，大家最常請你處理哪一件事。',
    'family-dynamics':'最近一次家裡有事，誰做了決定，又是誰在收尾？',
    'family-relations':'先弄清楚家人是希望你聽他說，還是希望你一起處理問題。',
    'living-responsibility':'把「有空就幫忙」改成具體分工。誰負責哪一天，臨時做不到時誰能接手？',
    'family-improve':'先挑一件每週都會發生的小摩擦，改變其中一個環節。',
    'body-lifestyle':'從最近一週的作息找線索。哪一天特別累，前一天發生了什麼？',
    'daily-balance':'先替休息留出固定時間，再看還能接下多少事。',
    'cashflow-risk':'先算下一筆收入進來前，手上的錢能否付清到期帳單。',
    'risk-approach':'先算最壞情況會損失多少，以及這筆損失會不會影響生活。',
    'attract-type':'留意你通常在什麼情況下被人需要。這比先替對方貼上性格標籤更容易驗證。',
    'interpersonal-style':'對方的回應和你的期待不同時，先問問他原本怎麼理解這件事。',
    'ally-conflict':'最值得信任的線索，是對方在意見不合時是否仍願意履行約定。',
    'exam-application':'距離目標還差多少，可以從最近一次限時練習找答案。',
    'focus-execution':'先分清楚你是很難開始，還是開始以後容易中斷。',
    'overall-theme':'最近反覆佔用你時間的事，值得先停下來看一看。',
    'priority-focus':'先處理一件會讓其他安排跟著變簡單的事。',
    'hidden-blindspot':'回想最近一次臨時改變計畫。哪個麻煩其實已經出現過幾次？',
    'next-direction':'選一條成本低、試過之後還能改變方向的路。',
    'dc-do':'如果還能回頭，先試最小的一步。如果代價無法挽回，先把不確定的條件查清楚。',
    'dc-timing':'時機取決於準備程度。先列出開始之前不可缺少的條件。',
    'dc-stay':'比較留下三個月能改變的事，和現在離開要重新建立的事。',
    'dc-offer':'在答應之前，先確認口頭承諾有沒有寫進條件裡。',
    'dc-unclear':'先決定你最不能犧牲的是什麼，再比較選項。'
  };
  var next={
    love:'回顧一次讓你感到安心的互動，想想自己重視的是哪個細節。',
    career:'找一個感興趣的職缺，對照你做過的事，標出一項已經具備和一項還需要補足的能力。',
    wealth:'把必要支出、可調整支出和未入帳收入分開記錄。',
    health:'連續一週記下睡眠和壓力的變化，有不適請向醫療專業人員求助。',
    social:'找一次輕鬆的對話，問問對方怎麼看你們上次的分歧。',
    family:'問一位家人這週希望你幫忙哪件事，再說出你做得到的範圍。',
    general:'今天先留十五分鐘，做一件拖延已久、完成後會讓你鬆一口氣的事。',
    decision:'寫下還不知道答案的一個問題，找能確認這件事的人問清楚。',
    study:'合上筆記，試著用自己的話說明今天學到的重點。'
  };
  // Questions and actions for the situation / obstacle / advice spread.
  // Each card has two independently authored actions. An obstacle is a test, not a prediction.
  var lenses={
    major:[
      '嘗試一件即使失敗也能收回的小事|先算清楚衝動答應的代價','把現有技能用在一個具體成果上|核實口頭承諾能否做到',
      '留點時間分辨直覺和焦慮|查清楚一直讓你不放心的細節','把時間留給能持續成長的計畫|替照顧別人的時間設上限',
      '把誰能做決定寫清楚|找出已經不合用的舊規則','請做過這件事的人分享經驗|試著換一種沒有被規定的做法',
      '依照自己真正重視的條件做選擇|說清楚不能妥協的地方','先集中完成一個目標|暫停同時進行的次要目標',
      '在有壓力時放慢回應速度|把目標縮小到能恢復信心的程度','留一段不受打擾的時間想清楚方向|找一位信任的人討論卡住的地方',
      '替突然出現的機會留出彈性|為可能延誤的安排準備備案','用同一套標準比較選項|找出責任與權利不對等的地方',
      '從另一個人的立場重看問題|替沒有進展的等待設下期限','結束一件已經不再需要的事|找出捨不得放手的具體原因',
      '替忙碌和休息安排能持續的比例|重新調整明顯失衡的分工','辨認即使有代價也很難拒絕的誘惑|減少一次讓自己失去選擇的依賴',
      '檢查計畫裡最經不起變動的部分|處理一件一直被延後的問題','做一件能讓你重新期待明天的事|先恢復一個曾經有效的小習慣',
      '把眼前的事實和最壞的猜測分開|重新確認一個曾經讓你困惑的消息','讓別人看見一個已完成的成果|調低一次對完美表現的要求',
      '從上次的決定找出能帶走的經驗|停止用過去的失誤評斷現在的自己','替一段努力做個完整的收尾|把最後一件未完成的事列進行程'
    ],
    wands:[
      '把靈感做成一個小樣本|先找出遲遲無法動手的原因','比較兩條路需要的時間|把最不確定的選項拆成一次試驗',
      '找一位能補足自己能力的夥伴|核對外部進度能否如期配合','和重要的人確認共同成果|先穩定最常被打亂的日常安排',
      '讓不同意見各自提出理由|把表面平靜下的分歧談清楚','整理一件獲得肯定的成果|用自己的標準檢查進展',
      '守住最重要的一條界線|放下一件不需要你獨自扛的責任','趁資訊齊全時完成下一步|替回覆或交付延遲預留時間',
      '為最後一段努力留點體力|在精疲力盡前請人支援','清點超出負荷的責任|把一件工作交還合適的人',
      '試做一件從未接觸的任務|把想法改寫成今天能完成的步驟','趁有動力先踏出第一步|做決定前先等一晚',
      '主動說出你最有把握的長處|暫停拿自己和別人比較','提出一個大家都能理解的方向|決定之前先聽取其他人的顧慮'
    ],
    cups:[
      '留意一件讓你真心期待的事|為累積的情緒留出空間','確認合作雙方都願意投入|重新分配單方面承擔的工作',
      '向熟悉的夥伴尋求支持|減少一個讓你疲累的社交安排','重新評估曾忽略的選擇|替重新有興趣的事排出時間',
      '承認失落也盤點剩下的資源|把經驗用在下一次嘗試','回顧一次曾經讓你安心的經驗|比較現在和過去有哪些條件已經不同',
      '從很多想法中留下兩個可行的選項|替選定的方向排出第一步','離開一件長期消耗你的事|寫下遲遲不願離開的原因',
      '定義什麼程度就已經足夠|檢查得到的成果是否真讓你滿足','和重要的人描繪期待的生活|確認彼此對未來的想像差在哪裡',
      '允許自己提出還不成熟的想法|把情緒轉成具體的需求','把理想變成可以實踐的計畫|對照承諾與已經完成的事',
      '聽懂自己的感受再回應別人|替情緒勞動設下界線','先穩住情緒再處理分歧|找一個安全的方式釋放壓力'
    ],
    swords:[
      '用一句話定義真正的問題|向當事人確認模糊的訊息','補齊兩難中缺失的資訊|替拖延已久的選擇設定期限',
      '給失望一點消化的時間|從受挫的經驗找回可控制的部分','先補足休息再做決定|減少一件讓你無法休息的安排',
      '想清楚贏了爭論會失去什麼|找一個雙方都能接受的收尾方式','為轉換環境安排過渡期|查明哪件舊事仍在拖住你',
      '核實沒有被說清楚的條件|補上曾經省略的步驟或說明','分清實際限制和預想中的失敗|試一條曾被你排除的路',
      '把最擔心的事寫成可查證的問題|把逐漸減少的不安和具體改變連起來','辨認何時該停止投入|從一次挫折中重新安排起點',
      '向可靠來源查證消息|暫停轉述未確認的說法','抓住核心問題直接詢問|先確認細節再採取行動',
      '把底線與理由講清楚|調整可能讓人防衛的措辭','根據清楚的證據做決定|檢查自己是否只聽見同意的聲音'
    ],
    pentacles:[
      '把眼前的機會落實成具體安排|先估算開始之前需要的資源','排出兩件要事的先後順序|減少同時進行的任務',
      '約好分工和驗收方式|處理合作中最常重做的環節','盤點目前必須保留的資源|放鬆一條過於嚴格的限制',
      '主動說出自己需要的支援|找出能讓處境改善的現有資源','確認付出和回報是否平衡|停止沒有界線的額外付出',
      '替長期投入設定檢查日期|檢查投入的時間是否值得','專注練好一項可以反覆使用的技能|調整只有重複卻沒有進步的練習',
      '保留屬於自己的時間和資源|檢查成果是否過度依賴外部條件','把長期穩定需要的條件寫下來|確認家庭期待和自己的選擇有何差距',
      '從一個基礎任務開始累積經驗|替想學的技能安排固定練習','用固定節奏完成小目標|調整僵化的工作流程',
      '把照顧自己的時間也排進日程|把一項過量的責任分出去','先確保已有成果能長期維持|別讓短期回報蓋過長期成本'
    ]
  };
  function lens(d) {
    var c=d.card;
    var index=c.arcana==='major'?+c.id.slice(1):RANKS.findIndex(function(r){return r.r===c.num;});
    return lenses[c.suit||'major'][index].split('|')[d.reversed?1:0];
  }
  function situation(draw,cat,question) {
    var cues=draw.map(lens),job=cat==='career';
    var lead=job?'先把眼前能改變的工作條件，和需要換環境才能解決的問題分開。':'今天可以先'+cues[2]+'。';
    var action=job?'挑一個正在考慮的職缺，問問做過這份工作的人，一週裡最常碰到的困難是什麼。':'把這件事排進今天的行程，先做十五分鐘，再決定是否繼續。';
    if(job&&/轉職|離職|換工作/.test(question)){
      lead='可以先探索職缺，不必現在就決定離職。先確認下一份工作能否改善你目前最想離開的原因。';
      action='寫下最想換工作的原因。假如是工時，下次面試就問團隊上週實際有幾天準時下班。';
    }
    var lines=['回看最近一週，你有沒有機會'+cues[0]+'？','如果你很難'+cues[1]+'，這可能就是目前卡住的地方。',job?'決定之前，試著'+cues[2]+'。':'如果你只做一件事，要怎麼知道它真的改善了眼前的困難？'];
    if(draw[1].card.id==='swords-8'&&!draw[1].reversed)lines[1]=job?'把職缺明列的必要條件，和你擔心自己不夠好的地方分開。後者可以先用一次投遞去驗證。':'先問自己「我真的沒有選擇，還是不確定做了之後會怎樣？」';
    return {lead:lead,focus:draw.map(function(d,i){return {label:d.pos.zh+' · '+Insight.read(d).label,text:lines[i]};}),action:action};
  }
  function meaning(d,cat) {
    if(cat==='love') return Insight.read(d).text;
    var rich=d.card.rich || (typeof RICH!=='undefined'&&RICH[d.card.id]);
    var line=rich&&rich.ctx&&rich.ctx[cat==='decision'?'general':cat];
    var value=line?line[d.reversed?1:0]:(d.reversed?d.card.revZh:d.card.upZh);
    return value.replace(/[。！]+$/,'');
  }
  function build(draw,cat,sub,spread,question) {
    if(!draw.length || !next[cat] || spread==='yesno' || spread==='fork' || sub==='dc-ab')return null;
    if (spread==='three-issue' && draw.length===3 &&
        ((cat==='general'&&!sub) || (cat==='career'&&(!sub||sub==='career-timing'))))return situation(draw,cat,question);
    var plan=(READING_QUESTION_PLANS[cat]||{})[sub];
    var main=draw.find(function(d){return posRole(d.pos.zh)===(plan?plan[2]:'present');})||draw[0];
    var lead=questions[sub]||'';
    if(sub==='partner-profile'||sub==='meet-scene'){
      var field=sub==='meet-scene'?'scene':'appearance';
      main=draw.find(function(d){return questionCardFacets(d,cat)[field];})||main;
      lead=questionProjection(main,cat,sub).answer;
    }
    var facts=questionCardFacets(main,cat);
    if(sub==='industry-fit')lead='可以從「'+facts.jobs+'」這類工作開始比較。實際職務內容比職稱更重要。';
    if(sub==='major-fit'&&facts.studyDirection)lead='可以先試一門「'+facts.studyDirection+'」相關的課，再決定要不要長期投入。';
    if(sub==='opportunity-source')lead='可以先了解「'+facts.jobs+'」相關的服務，有沒有實際付費需求。';
    var action=plan?plan[3]+'。':next[cat];
    if(cat==='career'&&/轉職|換工作|離職/.test(question)&&(!sub||sub==='career-timing')){
      lead='可以先探索新職缺。要不要離開，取決於下一份工作能否改善你現在最想離開的原因。';
      action='寫下這次最想改變的一件事，例如工時。下一場面試就問團隊上週有幾天準時下班。';
    }
    var selected=draw.length<=3?draw:draw.filter(function(d){return d===main||posRole(d.pos.zh)==='obstacle'||d===draw[draw.length-1];}).slice(0,3);
    var focus=selected.map(function(d){
      var t=meaning(d,cat);
      if(d.card.id==='swords-8'&&!d.reversed&&cat==='career')t='先分清哪些是職缺明列的條件，哪些是你還沒投履歷就認定自己做不到的事';
      return {label:d.pos.zh+' · '+Insight.read(d).label,text:t+'。'};
    });
    if(!lead) {
      var first=focus.shift();
      lead=first.label+'｜'+first.text;
    }
    var obstacle=draw.find(function(d){return posRole(d.pos.zh)==='obstacle';});
    if(obstacle && obstacle.card.id==='swords-8'&&!obstacle.reversed&&cat==='general')action='把「不能做」的理由寫下來，挑一個今天就能向別人求證的限制。';
    return {lead:lead, focus:focus,action:action};
  }
  function panel() {
    var s=build(state.drawn,state.category,state.subtopic,state.spread,state.question||'');
    if(!s)return '';
    return '<section class="mdx box"><small>本次重點</small><h3>'+esc(s.lead)+'</h3>'+
      s.focus.map(function(item){return '<strong>'+esc(item.label)+'</strong><p>'+esc(item.text)+'</p>';}).join('')+
      '<strong>可以先做的事</strong><p>'+esc(s.action)+'</p>'+
      (state.category==='health'||state.category==='wealth'?'<div class="note">僅供反思，無法作為診斷或投資依據。</div>':'')+'</section>';
  }
  return {panel:panel,build:build};
})();
