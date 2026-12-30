// Public card labels and the existing story fields are shared by the reading,
// report and combined report. No guesses about someone's intent are stored.
var Insight = (function () {
  const topics = [
    ['曖昧中','我們有機會更進一步嗎？','兩個人都會主動找機會相處嗎？','先看對方是否也願意安排見面。'],
    ['交往中','我們怎麼相處才不會越來越累？','遇到分歧後，誰先回來把事情談完？','一起調整一件讓彼此疲倦的小事。'],
    ['分開後','還適合重新聯絡嗎？','上次分開的原因，有哪件事已經改變？','只有雙方都願意才適合再談。'],
    ['單戀','我該表達心意嗎？','對方有沒有主動創造相處的機會？','給對方自由回應的空間。']
  ];
  const stages = [
    {
      focus:'progress', self:'還在曖昧時，', pair:'回想最近一次私下互動。', link:'從聊天到見面',
      blind:'還沒確定關係，容易誤會什麼？', future:'繼續曖昧下去，會有什麼變化？',
      steps:['如果還沒單獨見過面，可以提出一次有時間、地點的邀請。','例如「週六下午想一起喝杯咖啡嗎？」若一直只有你在安排，先停下來。'],
      path:['見面的機會可能增加。留意誰也會主動提出下一次。','相處可能慢慢變成習慣。若想確認關係，仍需要聽彼此怎麼說。','要是繼續靠暗示，兩人可能各自以為對方和自己想的一樣。','互動可能漸漸變少。若沒有新的回應，先把空下來的時間留給自己。','如果每次互動都讓你更緊張，先別為了確定關係而加快腳步。','若彼此願意換一種方式聯絡，先看新的步調能不能持續。']
    },
    {
      focus:'repair', self:'在兩個人的日常裡，', pair:'回想最近一次要一起做決定的時候。', link:'從體貼到分工',
      blind:'習慣了彼此，容易忽略什麼？', future:'這樣相處下去，哪件事會變明顯？',
      steps:['挑一件常由同一個人操心的事，試著換人從頭到尾負責一週。','一週後看看，原本負責的人有沒有真的輕鬆一點，還是仍要一直提醒。'],
      path:['有人可能想開始新計畫。先看看現有的責任有沒有人分擔。','一個小約定若能持續做到，平凡的日常也能累積信任。','若只說「你應該懂」，下次遇到同樣的事可能又各做各的。','休息有助於冷靜。若一次次跳過同一個話題，兩人可能慢慢只剩日常交代。','若一樣的負擔反覆出現，小事也容易引發爭執。留意誰已經很難休息。','改變可能先出現在小摩擦裡。留意下一次能否比以前更早說出需要。']
    },
    {
      focus:'reunion', self:'分開以後，', pair:'回看分開前後的互動就好，不必為了驗證牌義去聯絡。', link:'從想念到重新開始',
      blind:'想念一個人時，容易漏看什麼？', future:'如果仍用以前的方式相處',
      steps:['先寫下當時分開最主要的原因，再找一件現在確實不同的事。','若情況沒變，先別急著復合。只有彼此都願意談，才適合討論重新開始的條件。'],
      path:['即使重新有了交集，也先分清是一次問候，還是雙方想重新開始。','熟悉感可能很快回來。當初分開的原因有沒有變，才是能否重新相處的關鍵。','若沒重新談過期待，一句關心很容易被當成想復合。','暫時沒有新互動，也可以慢慢重新安排自己的日常。','舊傷可能再被碰到。若原本的傷害還在，先把自己的安全和安穩放在前面。','走出失望可能讓你更自在地看待過去。恢復平靜和選擇復合可以分開決定。']
    },
    {
      focus:'confess', self:'還不確定對方是否也喜歡你時，', pair:'想想平常相處時，對方有哪些自在的回應。', link:'從友善到表達好感',
      blind:'喜歡一個人時，容易多想哪一步？', future:'如果暫時不說出心意',
      steps:['先想想，聽到「只想當朋友」時，你能給對方空間嗎？','若能接受不同答案，可以簡短說一次「我對你有好感，你不用現在回答。」若已被拒絕，就尊重答覆。'],
      path:['接觸機會可能增加。多見幾次面仍然無法代替本人表態。','彼此可能越來越熟悉。朋友之間也會很親近，先保留這種可能。','相同的舉動可能每天都有不同解讀。留意哪些是對方說過的話。','若只在心裡猜，距離可能維持原樣。你也可以選擇先照顧自己的生活。','若為了等一個答案而害怕每次互動，暫時減少關注可能比較舒服。','放下立刻得到答案的壓力後，日常互動可能比較自在。']
    }
  ];
  // Each lens has its own decision, observation and action. The selected
  // relationship state remains independent of what the person wants to ask.
  const lenses = {
    progress:['關係進展','可以試著多一次單獨相處，看看對方是否也願意安排。','目前先看投入是否雙向。一個人很努力安排，還不足以判斷關係會前進。'],
    repair:['相處與溝通','可以從一件雙方都能調整的小事開始，讓相處輕鬆一些。','先把最消耗彼此的那件事停下來。等兩人都能好好說話，再討論怎麼分擔。'],
    reunion:['重新聯絡或復合','如果彼此都願意，而且上次分開的原因已有改變，可以考慮重新談一次。','先保留距離。若當初分開的問題還在，重新聯絡很可能又遇到同樣的困難。'],
    confess:['表達心意','如果彼此相處自在，你也能接受不同答案，可以簡單說出好感。','先不用急著告白。等你能接受對方有不同的感受，再決定要不要開口。'],
    feelings:['對方的心意','可以留意對方有沒有主動為你留時間。這比單次熱絡更值得參考，但仍無法證明喜歡。','現在還很難從互動判斷對方的心意。先分清對方主動做的事和你期待發生的事。'],
    initiate:['是否主動','如果還沒邀請過，也沒有收到拒絕，可以給對方一次容易回答的邀請。','若上一次提議還沒有回音，先別追加邀請。留點空間讓對方自己決定。'],
    wait:['繼續投入或放手','可以再觀察一個具體約定，看看雙方是否都願意為它花時間。','先減少單方面的投入。若每次等待都得犧牲自己的安排，可以把重心放回自己。'],
    commitment:['長期承諾','想知道能否走得長久，可以先試著一起規劃一件會影響雙方日常的事。','長期承諾可以先緩一緩。先弄清楚有哪些生活條件讓其中一方很難配合。'],
    trust:['信任與疑慮','先回到一件可以核對的事。牌面無法證明對方說謊或另有對象。','有疑慮時可以放慢投入。一次說法不一致，還不足以判定欺騙或背叛。'],
    timing:['何時有進展','這五張牌無法給出確切日期。比較能看見的轉折，是雙方開始主動商量下一次安排。','先別把生活排在一個猜測的日期後面。是否出現雙方同意的新安排，才是值得留意的變化。']
  };
  const intentRules = [
    ['trust',/信任|劈腿|外遇|有別人|第三者|欺騙|騙我|出軌|小三|隱瞞/],
    ['wait',/放[手棄下]|值得.{0,5}等|繼續等|該等|再等|還要等|等下去|繼續投入|要不要分|該分手|該離開|要繼續嗎|還要繼續/],
    ['timing',/何時|多久|幾月|什麼時候|哪一天|時間點|時機|幾時|哪時|哪個月|(?:開始|出現|到來|緣[分份]|交往|脫單)的?時間/],
    ['confess',/告白|表白|表達心意|說出心意|說喜歡/],
    ['reunion',/復合|複合|挽回|回來嗎|回頭嗎|重新開始|重新聯[絡繫]|再在一起|回頭/],
    ['commitment',/婚|承諾|長[期久]|未來規[劃畫]|同居|穩定交往|見家長/],
    ['repair',/溝通|相處|修復|和好|和解|道歉|冷戰|吵架|磨合|爭執|改善/],
    ['initiate',/我.{0,6}主動|要主動|該主動|先開口|約[他她對]|邀約|傳訊|打電話|聯絡[他她對]|聯繫[他她對]|再聯[絡繫]/],
    ['feelings',/喜歡我|愛我|在乎|主動找我|主動聯[絡繫]我|對我有興趣|主動約我|有(?:沒有)?好感|心意|感覺|怎麼看我|怎麼想|想我|認真[的嗎]|心裡|態度|想法|對我有意思/],
    ['progress',/交往|進展|進一步|發展|在一起|有機會|有機率|走向/]
  ];
  // A reported boundary takes precedence over the cards and any manual focus.
  // Only derived descriptions, never the raw background, go into chapters.
  const events = {
    stop:['要求停止聯絡','對方已表明不想再聯絡，請尊重這個決定。','即使曾經相處得很愉快，現在也要以對方明說的界線為準。','停止追問與聯絡，請勿換帳號或託朋友傳話。','想說的話可以先寫給自己，不必送出。'],
    friends:['只想當朋友','請尊重對方想當朋友的意願，先放下發展戀情的打算。','你可以在意對方，也可以決定自己現在適不適合當朋友。','停止追問交往的可能。若彼此都願意當朋友，就按朋友的方式相處。','如果每次聊天都讓你重新燃起期待，你也可以先拉開一點距離。'],
    declined:['已婉拒感情或邀約','請尊重這次的拒絕。對方沒有答應交往或邀約，先停下來。','期待沒有得到回應，感到失落很正常。對方的選擇不等於對你的評價。','停止追問或重複邀約，先把原本預留的時間還給自己。','一句問候可以是關心，不能當成對方已改變決定。'],
    space:['需要一些空間','對方希望有一點空間，現在先暫停追問，尊重對方的步調。','想知道何時會有答覆很自然。你仍然可以先安排自己的生活。','暫停邀約和追問。若有約好再談的時間，就留到那時。','若沒有約定，先等對方主動表示願意再談。'],
    first:['還沒開口邀請','如果你還沒開口，也沒有收到拒絕，可以先提一次簡單的邀請。','開口之前，先想想自己希望的是聊聊近況，還是確認彼此的關係。','如果雙方都自在，可以問「這週有空一起吃個午餐嗎？」','讓對方自由回答。沒有回覆就先停下來。'],
    vague:['尚未敲定時間','目前還沒約好時間。先照自己的行程安排，不必為一句「改天」一直留空。','你可能期待對方多說一點，尤其想知道這次約不成，還會不會有下一次。','若你已提過邀請，就讓對方決定是否另提時間。','對方如果提出日期，再看看你是否方便。'],
    silent:['訊息未獲回應','若上次訊息仍沒有回音，先暫停追問。','沒有回覆只能說明這次對話停住了。忙碌、猶豫或不想繼續都有可能。','先照原本的計畫過自己的生活，不用補發訊息測試對方。','若日後對方自行回覆，再看有沒有回到原本的問題。'],
    solo:['多由你主動','若每次都靠你開口，先把下一次安排留給對方。','願意接話和自己發起聯絡，能看出的是兩種不同的投入。','暫時不用再找新話題。把原本預留的時間排給自己的事。','看看對方是否也會提起你們聊過的事。若一直沒有，也不用無限期等下去。'],
    invited:['收到見面邀請','先想想，就算這次只是吃頓飯，你還想去嗎？','對方開口約你，能確定的是想見面。想不想恢復以前的關係，還需要說清楚。','如果想去，可以先問「這次想單純吃飯，還是有事情想談？」再決定要不要赴約。','如果見面會讓你有壓力，可以婉拒，或先用訊息談。'],
    confirmed:['已約好見面','你們已經約好見面，接下來可以把注意力放在相處本身。','願意赴約，是願意花時間相處的線索。你們對關係的期待，還需要聽彼此怎麼說。','時間地點都定了，就照原計畫見面。若還有細節沒敲定，見面前確認一次就好。','見面時留意彼此能否自在地說出想法，不必把每則訊息當作感情測驗。'],
    replied:['已恢復聯絡','對方已經回覆，先看看這次回覆有沒有接住你在意的事。','回覆的速度和願意談到什麼程度，是兩個不同的線索。','如果對方問了問題，就順著話題回應。若只是簡短回覆，也可以讓這段對話自然結束。','觀察下次對方會不會主動接續話題。'],
    reschedule:['有另約時間','願意另找時間，是想把這次安排完成的線索。','主動改約比一句「改天」多了一步，仍要看後來有沒有赴約。','先看約好的事能不能實現。若臨時有變，留意雙方是否都願意重新安排。','等這一次有了結果，再判斷後續值得投入多少。'],
    cancel:['邀約一再落空','如果約定一再落空，先別為下一次空下整天。','取消可能確實有難處。願不願意補一個可行的安排，才看得出能投入多少。','先依自己的行程做安排，等對方提出可行的時間。','若始終沒有下文，就不用繼續替一個未確定的約定留空。'],
    conflict:['爭執或冷戰','若情緒還很強烈，先讓這一輪爭論停下來。','吵完恢復聊天和原本的事得到解決，往往發生在不同時間。','等雙方都願意談時，只挑上次沒解決的一件事。','例如「上次我還沒說完，我想先聽聽你當時在意的是什麼。」'],
    distance:['遠距離','遠距離能否維持，取決於雙方實際負擔得起的來往方式。','多聊一晚或許能緩解想念，仍要算進見面需要的假期、費用和路程。','把下一次見面的交通時間和費用列出來，看看負擔會落在誰身上。','若雙方願意，再討論哪個頻率能長期做到。'],
    busy:['工作或時間難配合','先把能留給彼此的時間算進來。','忙的時候不容易回覆。忙完還會不會把沒說完的話接回去，能多提供一條線索。','看看接下來一週，哪個時段真的能休息、能相處。','比起勉強每天聯絡，先找一種彼此做得到的頻率。'],
    chat:['聊天與見面','聊得投緣，還要看看聊天以外的互動。','聊得來的朋友也會互相關心。可以留意對方有沒有主動提出一起做點什麼。','若都願意，可以把聊過的興趣變成一次簡單的見面。','例如「上次聊的那家店，我週日下午有空，你想一起去嗎？」'],
    uneven:['聯絡忽冷忽熱','先從平常的往來判斷彼此能給多少時間。','只看最熱絡或最冷淡的那一天，很容易高估關係的變化。','回看最近幾次起伏，有沒有固定出現在某個時間或話題之後。','假如這就是以後的相處頻率，想想自己能否接受。'],
    family:['家人與生活安排','先分清你們兩人的期待和家人的意見。','家人有自己的顧慮。要留意的是，彼此能不能說出想自己做主的部分。','各自先想好一項很難讓步的生活安排。','若雙方都願意談，再比較哪些地方還能協調。']
  };
  const eventRules = [
    ['first',/(?:我|自己)(?:還|一直|從來)?(?:沒(?:有)?|未)(?:主動)?(?:問過[他她]|約過|開口邀|提過邀請)/],
    ['vague',/(?:有空|改天|下次|有機會)(?:我們)?再(?:約|看看|說)|還沒(?:有)?(?:定下?|敲定)時間/],
    ['invited',/(?:他|她|對方|前任)(?:主動|又|剛剛|突然|昨晚)?(?:邀請我|約我)(?:一起)?(?:見面|吃飯|喝|出去|看|聚|$)/],
    ['confirmed',/(?:(?:答應|同意|確定了|說可以約).{0,12}(?:見面|約會|吃飯|邀約|邀請|喝咖啡|看電影|一起出去)|約好|約定好|敲定|確定要見面|說好.{0,8}(?:見面|吃飯|約會)|排好.{0,6}(?:約會|見面))/],
    ['silent',/沒(?:有)?收到(?:任何)?(?:回覆|回應|回音)|已讀[不沒]回|不讀不回|不回(我|訊息|消息)|沒[有再]*回(覆|應|我|訊息|消息|音|$)|未回覆|失聯|斷聯|沒有下文|沒下文|消失了/],
    ['replied',/(?:回我了|回了我|回覆了|回訊息了|已回覆|終於回了|(?:他|她|對方|終於|已經|有).{0,5}(?:回我|回覆我|回訊息)|恢復(?:了)?聯絡|重新聯絡上)/],
    ['solo',/(?:總|都)[是由]*我.{0,5}(主動|先|約|找|安排|開口)|只有我.{0,5}(主動|先|約|找|安排|開口)|我一直主動|從[不沒].{0,2}主動|不主動|單方面/],
    ['reschedule',/(?:他|她|對方|主動|自己|後來|又).{0,6}(?:另約|改約|改成|另外提|另[一個找]+時間|提議改)|改約(?:到|在|週|星期|明天|下週)/],
    ['cancel',/放鴿子|取消|爽約|一直改[期約]|一再改[期約]|臨時有事/],
    ['uneven',/忽冷忽熱|時冷時熱|時好時壞|一下熱|越來越冷淡/],
    ['conflict',/爭[吵執]|吵[了過架]|冷戰|大吵|不歡而散|鬧翻/],
    ['distance',/遠距|異地|不同城市|跨國|分隔兩地/],
    ['family',/家人|父母|爸媽|婆媳|見家長/],
    ['busy',/加班|工作忙|很忙|排班|輪班|作息|沒時間|工作太忙/],
    ['chat',/常[常在]*聊|每天.{0,4}聊|天天.{0,3}聊|聊到[很半深]|只[在有]*聊|沒見過面|很少見面|只傳訊|僅限線上|網聊/]
  ];
  function matchRule(text,rules) {
    const found=rules.find(rule=>rule[1].test(text));
    return found ? found[0] : '';
  }
  // Keep guesses and negated statements out of both kinds of evidence.
  function hypothetical(part) {
    return /如果|假如|假設|要是|萬一|擔心|很怕|害怕|我怕|怕被|可能會|會不會|是不是|能不能|要不要|該不該|是否|可不可以|嗎[」』]?$/.test(part);
  }
  function recentEvent(text) {
    let event='', time=0, latest=-1, offered=false;
    const clauses=text.split(/[，,。；、！？?\n]|(?=後來|但|結果|接著)/);
    const parts=clauses.filter(clause=>!hypothetical(clause)).flatMap(clause=>
      // 「答應今天見面」is one fact, 「昨天沒回今天回我了」contains two.
      clause.replace(/(答應|約好|改約|說好|同意)(?:了)?(?:今天|昨天|現在|剛剛)/g,'$1')
        .split(/(?=今天|昨天|現在|剛剛)/));
    for(const part of parts) {
      if(!part) continue;
      if(/今天|剛剛|現在|剛才/.test(part)) time=2;
      else if(/昨天|昨晚|昨日/.test(part)) time=1;
      else if(/以前|之前|上週|前天|上次/.test(part)) time=0;
      if(time<latest) continue;
      const facts=part.replace(/(?:沒有|並非|不是|並未|沒|從未|不曾|還沒|不願|尚未|未)(?:說過?|真的)?(?:已讀不回|不回我|沒回我|不讀不回|取消|爽約|冷戰|吵架|改約|約好|約定好|答應|同意|敲定|確定要見面|恢復聯絡|邀請我|約我)/g,'');
      let found=matchRule(facts,eventRules);
      if(/我(?:主動|有|又)?(?:約|邀請)[他她]|我約對方/.test(facts)) offered=true;
      if(offered && /(?:他|她|對方)(?:也|已經)?(?:答應了|同意了|說好|確認了)/.test(facts)) found='confirmed';
      if(['invited','reschedule'].includes(event) || found==='invited') {
        if(/(?:我|雙方|我們)(?:也|都|已經)?(?:答應了|同意了|說好|確認了)/.test(facts)) found='confirmed';
      }
      if(['chat','busy','replied'].includes(found) && ['confirmed','reschedule','invited','replied'].includes(event)) continue;
      if(found) {event=found; latest=time; offered=false;}
    }
    return event;
  }
  // Later small talk cannot undo an explicit boundary. A refusal to date
  // must never be presented as a request to cut off all contact.
  const limits=[
    ['stop',/封鎖|拉黑|不[要願想再].{0,3}(?:再聯[絡繫]|被打擾)|(?:別再|不要再|不想再)(?:找|打擾|糾纏|傳訊|接觸|來往|打電話|聊|聯[絡繫])|(?:不想|不要|請勿|停止|別)(?:再)?(?:跟|和)?[他她我你妳]?聯[絡繫]|勿擾/],
    ['space',/(?:想要?|希望|需要|讓我|讓他|讓她|說要)(?:先|自己|一個人|一點|一些|些)?(?:冷靜|靜一靜|靜靜|獨處|空間|時間和空間)|給(?:我|他|她|對方)(?:點|一些|一點|些)?空間|先別聯[絡繫]/],
    ['friends',/(?:只(?:能|想|願意|願)?|還是|先)(?:(?:跟|和)[我你妳]|繼續)?(?:做|當)朋友|只把[我你妳]當(?:成|作)?朋友|只想維持朋友/],
    ['declined',/拒絕了|已[經被]*拒絕|被拒絕|拒絕我|說.{0,3}不喜歡我|(?:不想|不願意|不考慮|不打算|不想再)(?:跟我|和我|跟你|和你)?(?:交往|約會|見面|談戀愛|復合)|不想見我|(?:別再|不要再|不想再)(?:約|見)/]
  ];
  function isBoundary(event) {
    return limits.some(([key])=>event===key);
  }
  function reportedBoundary(text) {
    const facts=[];
    for(const part of text.split(/[，,。？！；、?\n]|(?=但|後來)/)) {
      if(hypothetical(part) || /^(?:我想|我要|我需要|我希望|我只想|我不想|我拒絕)|不想被拒絕|(?:沒有|沒|並未|從未|不曾|並非|不是|還沒|未曾)(?:有)?(?:被|說|表示|要求|叫我|拒絕|封鎖|只|不想)|不只想|不只是|不想只|不想再當朋友/.test(part)) continue;
      facts.push(part);
    }
    return matchRule(facts.join('。'),limits);
  }
  function context(stage,input={}) {
    if(typeof input==='string') input={question:input};
    const question=(input.question||'').trim();
    const background=(input.background||'').trim();
    const text=(background+'。'+question).replace(/[\s「」『』“”]/g,'');
    const direct=question.split(/[，。！；\n]/).reverse().map(t=>matchRule(t,intentRules)).find(Boolean);
    const manual=Object.prototype.hasOwnProperty.call(lenses,input.focus) ? input.focus : '';
    const focus=manual || direct || stages[stage].focus;
    const situation=recentEvent(text);
    const correction=input.event==='none'?'':Object.prototype.hasOwnProperty.call(events,input.event)?input.event:situation;
    const event=correction==='stop'?'stop':reportedBoundary(text)||correction;
    return {stage,question:question||topics[stage][1],focus,event,
      label:[topics[stage][0],lenses[focus][0],event && events[event][0]].filter(Boolean).join(' · '),
      fallback:!!question&&!manual&&!direct&&!event&&!topics.some(t=>t[1]===question)};
  }

  const movement='ABCSFR';
  // Row = my way of approaching the issue, column = what to look for on
  // the other side. A request for space is never interpreted as interest.
  const interactions = {
    A:['你先起了頭，留意對方會不會也提出自己的想法。','你想往前走時，對方的體貼可能讓你覺得有希望。先看看關心之外還有哪些行動。','你想趕快行動，先聽清楚對方答應的是哪一件事。','你準備好往前，不代表對方也準備好了。沒有回應時先停下來。','你有了想法時，也要留意對方有沒有為難。','對方若說下次會先問你的時間，就看下次安排行程時有沒有先問你。'],
    B:['你重視能否長久，對方一次主動可以當起點，還要看能否持續。','相處舒服時，最容易以為對方和自己期待的一樣。','你看重被理解的感覺，也別漏聽對方明確說過的條件。','你需要陪伴時，對方若希望獨處，先分清這次的需要和長期的態度。','你想照顧彼此，也要看對方如何面對不順心的事。','一句「我會改」可以讓人安心一陣子。更值得留意的是，下次遇到同樣的情況，對方怎麼做。'],
    C:['你在等一句清楚的答覆，對方實際完成的事也能提供線索。','你想知道彼此的立場，溫柔的回應仍然可能有好幾種意思。','先聽對方到底答應了什麼。像是「我想想看」，表示還在考慮，這時可以先照自己的計畫安排。','對方還沒回答時，先別替對方決定那是同意還是拒絕。','你希望講得有道理，也要聽見對方有沒有說不舒服。','如果對方已經解釋過一次，就看後來的做法能不能對上那次的解釋。'],
    S:['你還想慢慢看，即使對方主動，也可以按自己的步調回應。','你需要一點距離時，尊重你的時間也是關心的表現。','你還在整理感受時，先分清對方問了什麼，以及你現在能回答多少。','如果誰都沒有開口，一段安靜很難看出兩人的意願。','你想先退開時，留意對方是否尊重你說過的不方便。','你還沒準備好時，可以先觀察改變，暫時不必做承諾。'],
    F:['如果一段互動讓你很費力，留意對方是否主動分擔其中一部分。','你感到不安時，一句安慰可能很有用。再看平常能否得到同樣的照顧。','心裡有壓力時，一句模糊的話容易被聽成最壞的意思。','你已經覺得吃力，若對方又沒有回應，先讓自己離開反覆猜測的狀態。','如果互動讓你更緊張，先留意彼此能不能在不舒服時停下來。','你有過不舒服的經驗，可以先看對方後來的做法，再決定是否放心。'],
    R:['你想換種方式相處時，先看對方提出的新做法是否可行。','你願意再試試看，平常能否安心表達需要是重要線索。','你想讓事情好轉，先確認對方是否也說清楚了想改的部分。','你開始恢復力氣，對方若仍需要距離，也可以各自慢慢來。','願意重新調整很難得。對方若仍重複傷人的做法，先保護自己。','兩個人都做出一點改變時，可以比較這次和上次哪裡不同。']
  };
  function profile(d) {
    return RELATIONSHIP_MEANINGS[d.card.id][d.reversed?1:0];
  }
  function read(d) {
    const [code,text]=profile(d);
    return {label:d.card.nameZh+(d.reversed?'逆位':'正位'),text,code};
  }
  const warm = card=>'ABR'.includes(card.code);
  const pause = card=>'SF'.includes(card.code);
  function pairReading(draw,cards,ctx) {
    const [a,b]=cards;
    const moon=draw[1].card.id==='m18' && !draw[1].reversed;
    const signal=moon?'月亮正位提醒你，資訊還不夠時，先別替對方下結論。':profile(draw[1])[3];
    const bridge=draw[0].card.id==='swords-9'&&!draw[0].reversed&&b.code==='A'?
      '擔心被拒絕時，容易只聽見讓自己失望的那句話。留意對方接著做了什麼。':interactions[a.code][movement.indexOf(b.code)];
    if(isBoundary(ctx.event)) {
      const answer={
        stop:'對方已要求停止聯絡，即使有些話還沒說完，也請留在自己這裡。',
        friends:'「只想當朋友」說明對方願意維持的關係。即使對方還會關心你，也別把那份關心解讀成交往的承諾。',
        declined:'這次得到的答案是拒絕。對方之後仍有禮貌地回覆，和願意交往是兩件事。',
        space:'需要空間表示現在不希望被催促。這句話沒說明以後會怎麼發展，不用猜一個期限。'
      };
      const reminder=moon?'月亮正位象徵不確定感。即使你還不清楚原因，也可以先相信對方說出口的決定。':
        b.label+'提到「'+b.text+'」，這只是理解互動的一種角度，不能代替對方的答覆。';
      return answer[ctx.event]+'\n'+reminder;
    }
    if(ctx.event==='vague') return '「改天再約」還沒有定下日期。能確定的是這次沒有約成，至於原因，光靠這句話還看不出來。\n'+signal;
    if(ctx.event==='first') return '你還沒開口，現在沒有對方的答覆可以判斷。'+a.label+'提醒你留意「'+a.text+'」。等有了實際回應，再看對方怎麼說。';
    if(ctx.event==='confirmed') return '見面時，除了談自己的近況，也可以留意對方會不會接著問下去。\n'+signal;
    if(['silent','solo','cancel'].includes(ctx.event)) {
      const boundary={
        silent:'這次沒有回音，先用過去的互動來看，無須再傳一則訊息。',
        solo:'先把你開口以後得到的回應，和對方自己發起的事分開。',
        cancel:'回想上次計畫變動之後，對方自己做了什麼。'
      };
      return boundary[ctx.event]+'\n'+signal;
    }
    // This position is about what a reply establishes, not the other person's intent.
    if(moon) {
      const scene=[
        '先看對方有沒有提出時間。「有空再約」還沒把時間定下來。如果對方接著問「週六下午可以嗎？」，就表示願意安排見面。光憑這句話，還看不出對方想不想交往。',
        '例如，你問週末能不能一起回家，對方說「應該可以」。這表示還有變數，訂票前可以先問「你哪天能確定？」',
        '例如，分開後對方說「我也很想你」，能確定的是對方表達了想念。除非對方明說想再試一次，先別把這句話當成復合的決定。',
        '例如，對方說「跟你聊天很開心」，可以把它當成對這次聊天的肯定。對方是否也想約會，光憑這句話還看不出來。'
      ][ctx.stage];
      const example={
        invited:'收到邀請，能確定的是對方想見面。對方希望見面後有什麼改變，還需要聽本人怎麼說。',
        reschedule:'對方主動改約，表示願意另找時間。等你們都確認了日期，再把那段時間空下來。',
        replied:'收到回覆後，先看對方有沒有回答你原本的問題。例如，你問哪天方便，對方只說「最近很忙」，那就還沒約好。'
      }[ctx.event] || scene;
      const self=draw[0].card.id==='m13' && !draw[0].reversed
        ? '死神正位象徵告別舊習慣。如果你總是反覆讀同一句訊息，可以試著改看對方接下來怎麼做。'
        : a.label+'提醒你留意「'+a.text+'」。';
      return example+'\n'+self+signal;
    }
    if(draw[1].card.id==='pentacles-A'&&!draw[1].reversed) {
      const scene=[
        '假設你約週六喝咖啡，對方先說沒空，接著問「週日呢？」這就表示對方也在找時間見你。至於想不想交往，還要另問。',
        '例如你說這週加班很累，對方主動接手週末的採買。這是一次具體支持，還要看看下次是否也能互相分擔。',
        '假設雙方都願意談，對方也真的排出時間。這代表能坐下來聊聊，還不能當成復合的答覆。',
        '例如團體活動結束後，對方提議下次一起去看展。願意再相處是個線索，朋友之間也可能這麼做。'
      ];
      return bridge+'\n'+scene[ctx.stage];
    }
    return bridge+'\n'+stages[ctx.stage].pair+signal;
  }
  function tensionReading(draw,cards,ctx) {
    const link=cards[2], block=cards[3];
    const example=profile(draw[2])[3];
    if(isBoundary(ctx.event)) {
      const obstacle=draw[3].card.id==='swords-8' && !draw[3].reversed
        ? '寶劍八正位常讓人想到「我已經沒有選擇了」。你無法替對方決定心意，仍然能選擇怎麼安排自己的生活。'
        : block.label+'提醒你回想「'+block.text+'」的時候，自己有沒有把所有責任都攬在身上。';
      return link.label+'談到「'+link.text+'」。這可能是你曾經珍惜的部分。\n'+obstacle;
    }
    const threshold=[
      ctx.event==='confirmed'?'即使約好見面，兩人對這次見面的期待仍可能不同。':'例如聊天很投緣，對要不要單獨約會卻可能有不同想法。',
      '相處久了，默契有時會變成「你應該知道」。留意誰在為此多費心。',
      '曾經相處得好的部分值得記得，當時讓你們分開的條件也要一起看。',
      '對方做過的事和你期待的關係之間，還需要一次清楚的表態。'
    ][ctx.stage];
    if(draw[2].card.id==='cups-Queen'&&!draw[2].reversed&&draw[3].card.id==='pentacles-10'&&draw[3].reversed) {
      return '聖杯皇后談的是能不能理解彼此，錢幣十逆位問的是兩人的生活能不能配合。\n'+[
        '例如一個人覺得常聊天就很親近，另一個人卻希望週末也能一起過。兩人都珍惜談心的時刻，對下一步的想法仍可能不同。',
        '例如有人很願意聽你說工作有多累，卻沒想到你更需要的是回家後不用再忙家事。',
        '重新談心可能讓你想起過去的溫柔。當時兩人的生活怎麼安排、哪裡最難配合，這些問題也值得一起回想。',
        '對方可能很懂你的心情。要不要一起規劃生活，卻是另一件需要由兩人各自做決定的事。'
      ][ctx.stage];
    }
    if(warm(block)) {
      const shadow={
        A:'如果每次都靠同一個人帶頭，另一個人還有多少選擇的空間？',
        B:'一旦把這份用心當成理所當然，誰會最先覺得累？',
        R:'如果每次都由同一個人先讓步，問題可能暫時平息了，負擔卻還在。'
      };
      return example+'\n「'+block.text+'」本來可以幫上忙。'+shadow[block.code];
    }
    const friction=warm(link)?'這份默契未必能解決「'+block.text+'」的問題。':'如果還有「'+block.text+'」的情況，事情就更難談清楚。';
    return example+'\n'+friction+threshold;
  }
  function blindReading(draw,ctx) {
    const block=draw[3];
    if(isBoundary(ctx.event)) {
      const example={
        friends:'即使對方還記得你的生日，這份用心在朋友之間也很常見。先照對方說的「朋友」來理解這份關心。',
        declined:'對方婉拒後仍會道晚安，這句話可以只是一聲問候。你不需要為它重新安排自己的計畫。',
        space:'對方偶爾上線，只代表當下開了那個程式，無法從中判斷對方準備好談了沒。',
        stop:'回想起以前的好，難免會有想再說幾句的衝動。可以把想念寫下來，讓它留在自己的筆記裡。'
      };
      const thought={
        A:'急著做點什麼時，先等一晚再決定。',B:'過去的體貼值得珍惜，也要留意現在的界線。',
        C:'試著把對方說過的話和自己的解讀分兩欄寫。',S:'可以暫時把手機放遠，給自己一點安靜的時間。',
        F:'不安時很容易把一個小細節當成答案。',R:'心情好轉，不一定表示兩人對關係有了新共識。'
      };
      return {title:'哪個細節容易讓你多想？',body:thought[read(block).code]+'\n'+example[ctx.event],near:-1};
    }
    if(block.card.id==='pentacles-10'&&block.reversed) {
      const near=draw.slice(0,3).findIndex(d=>d.card.id==='pentacles-A'&&!d.reversed);
      const now=near<0?'':ctx.event==='confirmed'?'錢幣王牌對應到你們已經敲定的見面。':[
        '你想把一次邀約變成現實，對方未必已經有相同的打算。',
        '錢幣王牌讓你留意對方願不願意為眼前的事排出時間。',
        '錢幣王牌象徵兩人眼前有一件可以一起試試的小事。'
      ][near];
      const later=[
        ['願意見面，就代表想交往嗎？','即使約成了一次，也還看不出兩人想不想穩定交往。例如你希望每週見面，對方可能只想偶爾有空再約。'],
        ['幫一次忙，等於分好工了嗎？','假如每次都得由你提醒、列清單、檢查進度，事情雖然做完了，你還是沒有休息到。'],
        ['能再見面，舊問題就解決了嗎？','若當初因為兩地奔波而分開，即使這次約成了，以後誰能挪出時間、誰願意搬家，仍要分開考慮。'],
        ['一次善意，可以推想到多遠？','對方特別記得你的喜好可能很暖心。至於願不願意長期把你放進生活裡，仍要由本人表達。']
      ][ctx.stage];
      return {title:later[0],body:now+'錢幣十逆位提醒你看看以後的日子怎麼過。\n'+later[1],near};
    }
    const setting=['回想一次讓你覺得關係有進展的互動。','把這件事放到一個普通的工作日來看。','回想當時的相處，先別急著用今天的心情替過去下結論。','先假設彼此維持現在的關係，再想想這個細節。'][ctx.stage];
    return {title:stages[ctx.stage].blind,body:setting+'\n'+profile(block)[4],near:-1};
  }
  function outlook(cards,ctx) {
    const link=cards[2], end=cards[4];
    if(isBoundary(ctx.event)) return '在這段關係裡，「'+end.text+'」只是牌面提出的可能。對方已表達的意願比這個推測更重要。\n接下來可以把注意力放回自己的作息和支持你的人。';
    const shift=warm(link)&&pause(end)?'即使相處有愉快的一面，'+end.label+'仍提醒你留意「'+end.text+'」的可能。':
      pause(link)&&warm(end)?'「'+end.text+'」是可能的轉機，前提是原本的困難有了新的處理方式。':
      end.label+'提醒你留意「'+end.text+'」這個變化。';
    return shift+'\n'+stages[ctx.stage].path[movement.indexOf(end.code)];
  }
  const nextSteps = {
    feelings:['把最近一次互動分成你開的頭和對方自己多做的事。','例如你問近況，對方除了回答，還會關心你上次提過的難題嗎？就算有，也要靠對方親口表達才能確認感情。'],
    initiate:['若雙方都自在，可以只提一件容易回答的事，不必一次把所有心情說完。','得到明確拒絕就停下來。若沒有回音，也不用連著追問。'],
    wait:['先替自己決定一個回頭看的時間。這段期間照常安排自己的生活。','到時只看對方實際做了什麼。若仍只有你在維持，允許自己減少投入。'],
    commitment:['想像一個普通的週末，兩人各自想把時間留給誰、需要多少獨處？','若都想走得長久，可以先試行一個雙方都能接受的安排，再談更大的承諾。'],
    trust:['先分開你親眼看到的事、別人轉述的話，以及自己的猜測。','如果能安全地談，挑一個具體落差確認。保留彼此的隱私，不用查看私人帳號。'],
    timing:['選一個自己方便的時間重新評估，不用把它當成預言的期限。','到時回看有沒有人主動提出下一步、是否如約做到，再決定要投入多少。']
  };
  function recommendation(ctx,cards,gap) {
    const [,b,link,block,end]=cards, kind=ctx.focus;
    const risk=pause(b)||pause(end)||pause(link)||pause(block)||gap;
    const event=events[ctx.event];
    const mixed=warm(link)&&pause(end);
    let lead=lenses[kind][risk?2:1];
    let steps=nextSteps[kind] || stages[{progress:0,repair:1,reunion:2,confess:3}[kind]].steps;
    if(ctx.stage===2 && !['trust','wait','timing','feelings','reunion'].includes(kind)) {
      lead='分開後，先以雙方是否願意再談為前提。'+lead;
      steps=stages[2].steps;
    }
    if(ctx.stage===1 && kind==='progress') {
      lead=risk?'先確認目前的相處方式能不能持續，再談下一個承諾。':'可以先試著一起安排一件對兩人都重要的事，再談下一步。';
      steps=nextSteps.commitment;
    }
    if(kind==='progress' && ctx.stage===0 && mixed && warm(b)) {
      lead='可以先看對方會不會和你一起安排見面。即使很聊得來，現在還不適合直接認定雙方想交往。';
    }
    if(!event && kind==='commitment' && /不考慮結婚|不想結婚/.test(ctx.question)) {
      lead='對方目前沒有結婚的打算，先想清楚這是否符合你對未來的期待。';
      steps=['如果結婚對你很重要，可以說明自己的想法，同時尊重對方的選擇。','想想即使對方的想法不變，你是否也願意繼續這段關係。'];
    }
    if(isBoundary(ctx.event)) return {answer:event[1],steps:event.slice(3)};
    if(!event && kind==='timing' && /下一段|桃花|脫單|緣[份分]|遇到|遇見/.test(ctx.question)) {
      lead='牌面看不出確切月份。'+(warm(end)?'可以留意和你保持聯絡、也願意約下一次見面的人。':'先從有機會反覆碰面的場合認識人，暫時不用急著確認關係。');
      steps=['找一個你本來就喜歡、能固定參加的活動。','遇到聊得來的人，再看看彼此會不會主動延續話題。'];
    }
    if(event) {
      const avoid=['silent','solo','cancel'].includes(ctx.event);
      const priority=avoid||kind==='initiate'&&['chat','conflict'].includes(ctx.event);
      const limit={
        feelings:'好感需要本人表達。',commitment:'先別急著把一次互動當成長久的承諾。',reunion:'能聯絡上也需要和願意復合分開看。',
        trust:'這些線索不足以證明背叛。',timing:'塔羅無法保證對方何時回應。',confess:'先緩一緩，等互動恢復再考慮表達。',wait:'不必為等一個答案而放下自己的生活。',
        progress:'進展需要兩個人一起投入。',repair:'先避免讓這次溝通變成彼此的壓力。',initiate:'這次可以把主動權留給對方。'
      };
      lead=event[1]+(priority?limit[kind]:lead);
      steps=event.slice(3);
      if(!avoid && ctx.stage===2) steps=stages[2].steps;
      if(!priority && ['wait','trust','timing'].includes(kind)) steps=nextSteps[kind];
      if(ctx.event==='confirmed' || ctx.event==='replied') {
        lead=event[1]+(kind==='initiate' ?
          (ctx.event==='confirmed'?'有想分享的事可以自然傳訊息，不必為了怕冷場而每天找話題。':'想回應對方剛才說的話就可以回，不用為了等對方主動而刻意拖延。') :
          kind==='confess'?'等彼此都能自在地說話，再決定要不要表達心意。':limit[kind]);
      }
      if(ctx.event==='invited') {
        lead=event[1]+(ctx.stage===2?'答應見面不代表答應復合。':'你可以先問清楚安排，再決定要不要去。');
        steps=event.slice(3);
      }
      if(['first','vague'].includes(ctx.event)) {lead=event[1]; steps=event.slice(3);}
      if(ctx.event==='reschedule' && kind==='initiate') lead='對方已經另提時間的話，直接確認自己是否方便就好，不必額外安排第二次邀請。';
    } else if(pause(b)&&['progress','confess','initiate'].includes(kind)) {
      steps=['先看對方有沒有清楚說過需要一點時間。若有，就讓對方自己決定何時回應。','若對方拒絕，或之前的訊息一直沒有回覆，就停在這裡。'];
    }
    const evidence=mixed?'即使有這份默契，'+end.label+'仍提醒你留意「'+end.text+'」。先看遇到壓力時，雙方能不能把困難說清楚。':
      pause(link)&&warm(end)?end.label+'帶來另一種可能「'+end.text+'」。先看原本讓你們為難的地方，有沒有出現實際改變。':
      warm(link)&&warm(end)?end.label+'把重點放在「'+end.text+'」。留意兩人是否都願意為下一步出力。':
      pause(link)&&pause(end)?'若相處方式一直沒變，'+end.label+'提醒你留意「'+end.text+'」帶來的壓力。':end.label+'則讓你留意「'+end.text+'」。先看這兩件事最近有沒有一起發生。';
    return {answer:lead+'\n'+link.label+'指向「'+link.text+'」。'+evidence,steps};
  }
  function plan(draw,stage,input) {
    if(draw.length!==5 || new Set(draw.map(d=>d.card.id)).size!==5) throw Error('需要五張不同的關係牌');
    const ctx=context(stage,input), scene=stages[stage], event=events[ctx.event];
    const cards=draw.map(read), [a,b,link,block,end]=cards;
    const gap=(pause(a)&&warm(b))||(pause(b)&&warm(a));
    const {answer,steps}=recommendation(ctx,cards,gap);
    const pair=pairReading(draw,cards,ctx);
    const tension=tensionReading(draw,cards,ctx);
    const blind=blindReading(draw,ctx);
    const direction=outlook(cards,ctx);
    const topic=[topics[stage][0],ctx.question,...steps];
    const story={cards,answer,gap,topic,pair,tension,check:blind.body,direction};
    const cite=(...chosen)=>chosen.map(d=>d.label).join(' × ');
    const challenge=blind.near<0?block.label+' · 關係中的挑戰':cite(cards[blind.near],block);
    const stopped=isBoundary(ctx.event);
    const self=stopped?profile(draw[0])[2]+'\n'+event[2]:
      scene.self+profile(draw[0])[2]+(event?'\n'+event[2]:'');
    const rows=[
      ['先說結論',answer,stopped?'以當事人的答覆為準':ctx.label+' · '+cite(link,end)],
      ['你在意的是什麼？',self,a.label+' · 你的感受'],
      ['怎麼看懂對方的回應？',pair,stopped?b.label+' · 對方的回應':cite(a,b)],
      [stopped?'回頭看，什麼讓你放不下？':scene.link+'，哪裡容易卡住？',tension,cite(link,block)],
      [blind.title,blind.body,challenge],
      [stopped?'接下來，怎麼照顧自己？':scene.future,direction,cite(link,end)],
      ['現在可以怎麼做？',steps.join('\n'),ctx.label+' · 請以雙方實際意願為準']
    ];
    return {story,rows,ctx};
  }
  function story(draw,stage,input) { return plan(draw,stage,input).story; }
  return {topics,read,story,plan,context,isBoundary,eventAdvice:key=>events[key].slice(1,4),events:Object.entries(events).map(([key,v])=>[key,v[0]]),focuses:Object.entries(lenses).map(([key,v])=>[key,v[0]])};
})();
