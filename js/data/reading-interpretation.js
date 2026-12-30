/* Mystic Deck reading interpretation contracts.
 *
 * Writing checks are adapted for this product from allenloves/de-ai-tone
 * (CC BY-SA 4.0): https://github.com/allenloves/de-ai-tone
 * We retain the site's card, position and bullet hierarchy; only prose habits
 * that obscure meaning are removed. See docs/de-ai-tone-attribution.md.
 */

var READING_STYLE_VERSION = 'de-ai-tone-zh-tw-v1';

var READING_CONTENT_LABELS = {
  primary_answer: '直接回答',
  meeting_context: '最可能的認識場合',
  meeting_mechanism: '你們怎麼開始接觸',
  interaction_style: '互動方式',
  relationship_development: '關係怎麼發展',
  partner_traits: '個性與相處反應',
  partner_appearance: '外在氣質與第一印象',
  suitable_roles: '適合的職位與工作內容',
  suitable_environment: '適合的工作環境',
  employment_mode: '適合的工作型態',
  money_source: '收入機會可能來自哪裡',
  financial_state: '目前的財務狀態',
  financial_advice: '財務上可以怎麼做',
  counterpart_attitude: '對方目前的態度',
  reconciliation_conditions: '復合需要哪些條件',
  longterm_relationship: '長期發展條件',
  family_pattern: '家庭互動模式',
  family_relationship: '關係中的主要問題',
  living_responsibility: '居住與責任分配',
  relationship_repair: '改善關係的做法',
  wellbeing_pattern: '近期生活與壓力訊號',
  wellbeing_action: '可調整的生活做法',
  social_profile: '容易遇到的人際類型',
  social_interaction: '人際互動方式',
  ally_conflict: '支持、競爭與誤解',
  learning_fit: '適合的學習內容與方法',
  exam_progress: '準備與結果趨勢',
  focus_execution: '專注與執行方式',
  overall_theme: '目前生活主軸',
  priority_focus: '最該優先處理的事',
  hidden_blindspot: '容易忽略的地方',
  next_direction: '下一步方向',
  card_evidence: '牌面依據',
  action: '下一步可以做什麼',
  uncertainty: '牌面無法確定的部分'
};

function readingQuestionSchema(questionId, intent, questionFocus, answerTarget, allowed, excluded, required, sectionOrder) {
  return {
    questionId: questionId,
    intent: intent,
    questionFocus: questionFocus,
    answerTarget: answerTarget,
    allowedContentTypes: allowed,
    excludedContentTypes: excluded,
    requiredFields: required,
    sectionOrder: sectionOrder
  };
}

var READING_QUESTION_SCHEMAS = {
  love: {
    'partner-type': readingQuestionSchema('love-partner-type', 'partner_profile', 'partner_traits', 'partner_traits', ['partner_traits','interaction_style','relationship_development'], ['meeting_context','suitable_roles','financial_advice'], ['primaryAnswer','cardEvidence'], ['partner_traits','interaction_style']),
    'partner-profile': readingQuestionSchema('love-partner-profile', 'partner_profile', 'partner_profile', 'partner_profile', ['partner_appearance','partner_traits','interaction_style'], ['meeting_context','suitable_environment','financial_advice'], ['primaryAnswer','cardEvidence'], ['partner_appearance','partner_traits']),
    'meet-scene': readingQuestionSchema('love-meet-scene', 'relationship_context', 'meeting_context', 'place_activity_channel', ['meeting_context','meeting_mechanism','relationship_development'], ['partner_traits','partner_appearance','interaction_style','relationship_advice'], ['primaryAnswer','scene','cardEvidence'], ['meeting_context','meeting_mechanism','relationship_development']),
    'pace-pattern': readingQuestionSchema('love-pace-pattern', 'relationship_development', 'relationship_pace', 'relationship_development', ['relationship_development','interaction_style','action'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['relationship_development','interaction_style']),
    crush: readingQuestionSchema('love-crush', 'counterpart_attitude', 'counterpart_attitude', 'counterpart_attitude', ['counterpart_attitude','relationship_development','action'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['counterpart_attitude','relationship_development']),
    reunion: readingQuestionSchema('love-reunion', 'reconciliation', 'reconciliation_conditions', 'reconciliation_conditions', ['reconciliation_conditions','relationship_development','action'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['reconciliation_conditions','action']),
    'marriage-longterm': readingQuestionSchema('love-marriage-longterm', 'longterm_relationship', 'longterm_relationship', 'longterm_relationship', ['longterm_relationship','relationship_development','interaction_style'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['longterm_relationship','relationship_development'])
  },
  career: {
    'industry-fit': readingQuestionSchema('career-industry-fit', 'career_direction', 'suitable_roles', 'searchable_roles', ['suitable_roles','suitable_environment'], ['work_attitude','financial_advice'], ['primaryAnswer','cardEvidence'], ['suitable_roles','suitable_environment']),
    'work-style-fit': readingQuestionSchema('career-work-style-fit', 'employment_mode', 'employment_mode', 'employment_mode', ['employment_mode','suitable_environment'], ['suitable_roles','financial_advice'], ['primaryAnswer','cardEvidence'], ['employment_mode','suitable_environment']),
    'career-timing': readingQuestionSchema('career-timing', 'career_timing', 'career_timing', 'development_timing', ['relationship_development','action'], ['partner_traits','meeting_context'], ['primaryAnswer','cardEvidence'], ['relationship_development','action']),
    'workplace-strength-weakness': readingQuestionSchema('career-workplace-strength', 'career_strength', 'workplace_strengths', 'workplace_strengths', ['interaction_style','suitable_environment','action'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['interaction_style','suitable_environment']),
    'career-talent': readingQuestionSchema('career-talent', 'career_talent', 'career_talent', 'career_talent', ['suitable_roles','employment_mode'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['suitable_roles','employment_mode'])
  },
  family: {
    'family-dynamics': readingQuestionSchema('family-dynamics', 'family_pattern', 'family_pattern', 'family_pattern', ['family_pattern','interaction_style'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['family_pattern','interaction_style']),
    'family-relations': readingQuestionSchema('family-relations', 'family_relationship', 'family_relationship', 'family_relationship', ['family_relationship','interaction_style','relationship_development'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['family_relationship','interaction_style']),
    'living-responsibility': readingQuestionSchema('family-living-responsibility', 'living_responsibility', 'living_responsibility', 'living_responsibility', ['living_responsibility','action'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['living_responsibility','action']),
    'family-improve': readingQuestionSchema('family-improve', 'relationship_repair', 'relationship_repair', 'relationship_repair', ['relationship_repair','action'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['relationship_repair','action'])
  },
  health: {
    'body-lifestyle': readingQuestionSchema('health-body-lifestyle', 'wellbeing_observation', 'wellbeing_pattern', 'wellbeing_pattern', ['wellbeing_pattern','wellbeing_action'], ['diagnosis','body_prediction'], ['primaryAnswer','cardEvidence'], ['wellbeing_pattern','wellbeing_action']),
    'daily-balance': readingQuestionSchema('health-daily-balance', 'wellbeing_action', 'wellbeing_action', 'wellbeing_action', ['wellbeing_pattern','wellbeing_action'], ['diagnosis','body_prediction'], ['primaryAnswer','cardEvidence'], ['wellbeing_action','wellbeing_pattern']),
    'self-care-symbolic': readingQuestionSchema('health-self-care-symbolic', 'wellbeing_action', 'wellbeing_action', 'wellbeing_action', ['wellbeing_action'], ['diagnosis','body_prediction'], ['primaryAnswer','cardEvidence'], ['wellbeing_action'])
  },
  wealth: {
    'cashflow-risk': readingQuestionSchema('wealth-cashflow-risk', 'financial_state', 'financial_state', 'cashflow_risk', ['financial_state','financial_advice'], ['money_source','investment_guarantee'], ['primaryAnswer','cardEvidence'], ['financial_state','financial_advice']),
    'risk-approach': readingQuestionSchema('wealth-risk-approach', 'financial_advice', 'financial_advice', 'risk_approach', ['financial_advice','financial_state'], ['money_source','investment_guarantee'], ['primaryAnswer','cardEvidence'], ['financial_advice','financial_state']),
    'opportunity-source': readingQuestionSchema('wealth-opportunity-source', 'money_source', 'money_source', 'money_source', ['money_source','financial_state'], ['financial_advice','investment_guarantee'], ['primaryAnswer','cardEvidence'], ['money_source','financial_state']),
    'money-pattern': readingQuestionSchema('wealth-money-pattern', 'financial_state', 'financial_state', 'financial_pattern', ['financial_state'], ['money_source','investment_guarantee'], ['primaryAnswer','cardEvidence'], ['financial_state'])
  },
  social: {
    'attract-type': readingQuestionSchema('social-attract-type', 'social_profile', 'social_profile', 'social_profile', ['social_profile','interaction_style'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['social_profile','interaction_style']),
    'interpersonal-style': readingQuestionSchema('social-interpersonal-style', 'social_interaction', 'social_interaction', 'social_interaction', ['social_interaction','action'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['social_interaction','action']),
    'ally-conflict': readingQuestionSchema('social-ally-conflict', 'ally_conflict', 'ally_conflict', 'ally_conflict', ['ally_conflict','interaction_style','action'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['ally_conflict','action']),
    'social-need-pattern': readingQuestionSchema('social-need-pattern', 'social_interaction', 'social_interaction', 'social_interaction', ['social_interaction'], ['meeting_context','partner_appearance'], ['primaryAnswer','cardEvidence'], ['social_interaction'])
  },
  study: {
    'major-fit': readingQuestionSchema('study-major-fit', 'learning_fit', 'learning_fit', 'learning_fit', ['learning_fit','action'], ['suitable_environment','financial_advice'], ['primaryAnswer','cardEvidence'], ['learning_fit','action']),
    'exam-application': readingQuestionSchema('study-exam-application', 'exam_progress', 'exam_progress', 'exam_progress', ['exam_progress','action'], ['suitable_roles','meeting_context'], ['primaryAnswer','cardEvidence'], ['exam_progress','action']),
    'focus-execution': readingQuestionSchema('study-focus-execution', 'focus_execution', 'focus_execution', 'focus_execution', ['focus_execution','action'], ['suitable_roles','meeting_context'], ['primaryAnswer','cardEvidence'], ['focus_execution','action']),
    'learning-trait': readingQuestionSchema('study-learning-trait', 'learning_fit', 'learning_fit', 'learning_fit', ['learning_fit'], ['suitable_roles','meeting_context'], ['primaryAnswer','cardEvidence'], ['learning_fit'])
  },
  general: {
    'overall-theme': readingQuestionSchema('general-overall-theme', 'overall_theme', 'overall_theme', 'overall_theme', ['overall_theme','action'], ['partner_appearance','suitable_roles'], ['primaryAnswer','cardEvidence'], ['overall_theme','action']),
    'priority-focus': readingQuestionSchema('general-priority-focus', 'priority_focus', 'priority_focus', 'priority_focus', ['priority_focus','action'], ['partner_appearance','meeting_context'], ['primaryAnswer','cardEvidence'], ['priority_focus','action']),
    'hidden-blindspot': readingQuestionSchema('general-hidden-blindspot', 'hidden_blindspot', 'hidden_blindspot', 'hidden_blindspot', ['hidden_blindspot','action'], ['partner_appearance','meeting_context'], ['primaryAnswer','cardEvidence'], ['hidden_blindspot','action']),
    'next-direction': readingQuestionSchema('general-next-direction', 'next_direction', 'next_direction', 'next_direction', ['next_direction','action'], ['partner_appearance','meeting_context'], ['primaryAnswer','cardEvidence'], ['next_direction','action'])
  }
};

/* Attach the additive contract to the existing public question objects. Existing
 * keys, modes and fields remain unchanged for history/import compatibility. */
Object.keys(READING_QUESTION_SCHEMAS).forEach(function (category) {
  (SUBTOPICS[category] || []).forEach(function (question) {
    var schema = READING_QUESTION_SCHEMAS[category][question.key];
    if (!schema) return;
    question.questionId = schema.questionId;
    question.intent = schema.intent;
    question.questionFocus = schema.questionFocus;
    question.answerTarget = schema.answerTarget;
    question.allowedContentTypes = schema.allowedContentTypes.slice();
    question.excludedContentTypes = schema.excludedContentTypes.slice();
    question.requiredFields = schema.requiredFields.slice();
  });
});

var READING_SEMANTIC_RULES = {
  meeting_context: { require: /課程|訓練|工作|職場|學習|專案|聚會|朋友介紹|旅行|異地|社團|展覽|講座|志工|社群|平台|論壇|討論|辯論|活動|環境|場所|場合|生活圈/, rejectOnly: /公平|成熟|承諾|理性溝通|先觀察|相處方式/ },
  meeting_mechanism: { require: /共同任務|合作|朋友介紹|交換資訊|開始聊天|主動協助|多次碰面|線上聊天|接觸|說話/ },
  interaction_style: { require: /互動|溝通|分歧|協調|回應|表達|相處|對話|傾聽|分寸|尊重/ },
  partner_appearance: { require: /氣質|穿著|打扮|表情|姿態|外在|第一印象|眼神|俐落|低調|張揚|明亮|耐看/, rejectOnly: /承諾|負責|溝通|體貼|成熟可靠/ },
  suitable_roles: { require: /專員|企劃|編輯|協調|訓練|顧問|分析|法務|公關|客服|人資|教學|工程|財會|行政|研究|設計|專案|業務|職務|角色/ },
  suitable_environment: { require: /團隊|組織|制度|自主|工作場所|步調|文化|分工|規模|人際互動|固定|變動/ },
  money_source: { require: /收入|工作|副業|合作|人脈|專業|服務|創作|客戶|佣金|專案|資源|機會/, rejectOnly: /理性消費|衝動投資|規劃財務/ },
  financial_advice: { require: /記錄|設定|確認|停止|暫緩|分配|盤點|諮詢|上限|預備金|支出|現金流/ }
};

function validateReadingContent(contentType, text) {
  var value = String(text || '').trim();
  if (!value) return { valid: false, reason: 'empty' };
  var rule = READING_SEMANTIC_RULES[contentType];
  if (!rule) return { valid: true, reason: '' };
  if (!rule.require.test(value)) return { valid: false, reason: 'missing-required-semantics' };
  if (rule.rejectOnly && rule.rejectOnly.test(value) && !rule.require.test(value.replace(rule.rejectOnly, ''))) {
    return { valid: false, reason: 'excluded-content-only' };
  }
  return { valid: true, reason: '' };
}

var READING_TAIWAN_REPLACEMENTS = [
  [/視頻/g, '影片'], [/音頻/g, '音訊'], [/軟件/g, '軟體'], [/硬件/g, '硬體'],
  [/網絡/g, '網路'], [/用戶/g, '使用者'], [/默認/g, '預設'], [/加載/g, '載入'],
  [/運行/g, '執行'], [/保存/g, '儲存'], [/粘貼/g, '貼上'], [/鏈接/g, '連結'],
  [/概率/g, '機率'], [/信號/g, '訊號'], [/渠道/g, '管道'], [/領導(?=風格|方式|者)/g, '主管'],
  [/落地/g, '實作'], [/復盤/g, '回顧'], [/閉環/g, '完整流程'], [/賦能/g, '協助']
];
var READING_EMPTY_MARKERS = /值得注意的是|需要注意的是|值得一提的是|更重要的是|事實上|毫無疑問|不得不說|可以說|從某種意義上來說|簡單來說|總的來說|總體而言|綜上所述|深入探討/g;
var READING_FORBIDDEN_ENDINGS = /相信宇宙的安排|相信自己的直覺|一切都會在最好的時機發生|你值得被愛|保持正向的心態|勇敢迎接新的可能|這是宇宙給你的考驗|放下執著，一切就會好轉|找到屬於自己的平衡|接納真正的自己/g;

function refineTraditionalChineseCopy(text) {
  var value = String(text == null ? '' : text).trim();
  if (!value) return '';
  READING_TAIWAN_REPLACEMENTS.forEach(function (pair) { value = value.replace(pair[0], pair[1]); });
  value = value.replace(READING_EMPTY_MARKERS, '').replace(READING_FORBIDDEN_ENDINGS, '');
  value = value.replace(/當下的能量偏向/g, '目前較明顯的是').replace(/牌面能量/g, '牌面方向').replace(/能量卡住/g, '進度受阻').replace(/能量/g, '狀態');
  value = value.replace(/需要留意的課題/g, '需要處理的問題').replace(/眼前的課題/g, '眼前的問題');
  value = value.replace(/大阿爾克那/g, '大牌').replace(/小阿爾克那/g, '小牌');
  value = value.replace(/內在拉扯/g, '心裡反覆猶豫').replace(/內在阻力較大/g, '心裡的猶豫與防備較多');
  value = value.replace(/深層課題/g, '反覆出現的問題').replace(/命運性的/g, '難以靠小調整解決的').replace(/顯化/g, '實際出現');
  value = value.replace(/內耗/g, '反覆消耗').replace(/瀐漫著/g, '出現').replace(/牽制/g, '影響');
  value = value.replace(/——/g, '：').replace(/\s*：\s*：/g, '：').replace(/，，+/g, '，');
  value = value.replace(/不是([^。；，]{1,24})，而是/g, '重點不在$1，真正要看的是');
  value = value.replace(/不僅([^。；，]{1,24})，更/g, '$1，也');
  value = value.replace(/在([^，。]{1,18})的過程中/g, '$1時');
  value = value.replace(/進行(分析|整理|確認|溝通|調整)/g, '$1');
  value = value.replace(/。{2,}/g, '。').replace(/；。/g, '。').replace(/^\s*[，；：]/, '');
  return value.trim();
}

/* Keep the older card-reading name as a compatibility alias.  Astrology topic
 * analysis uses the generic name so its prose rules are not coupled to cards. */
function refineReadingCopy(text) {
  // Card prose has its own vocabulary; keep these changes out of natal answers.
  let value = String(text == null ? '' : text);
  const phrases = [
    ['種子遲遲沒有發芽——拖延、分心，把潛力放到過期', '原本有機會開始，但拖延或分心讓事情一直沒有進展'],
    ['一顆種子已經種下，耐心澆灌', '事情已經開始，接下來需要持續投入時間與行動'],
    ['潛力不會自己長大，動起來', '想法需要實際行動，先完成一件能開始的小事'],
    ['彼此心意相通，是關係中重要的連結時刻', '互動可能較有來有往，雙方都願意回應、傾聽或主動聯絡'],
    ['對關係重新打開心房，開始願意迎接新的可能', '原本較冷淡或退縮的一方，可能開始願意聊天、回應或接受邀約'],
    ['關係穩定發展，可以期待更長遠的未來', '關係可能逐步穩定，可以觀察雙方是否開始討論下一次見面或共同安排'],
    ['關係中的付出與接受失衡，或給予帶著條件', '兩人的付出可能不對等，或一方幫忙後期待對方照自己的意思做'],
    ['關係中的付出與接受趨於平衡', '兩人都願意付出，也能接受對方的關心與幫忙'],
    ['家庭中的給予與接受失衡，或帶著條件', '家人之間可能有人付出較多，或幫忙後要求對方配合自己的安排'],
    ['家庭成員間給予與接受趨於平衡', '家人願意互相分擔，也能接受彼此的幫忙'],
    ['人際互動中的給予與接受失衡，或帶著條件', '朋友之間可能總由同一方幫忙，或幫忙後要求回報'],
    ['人際互動中給予與接受趨於平衡', '朋友之間願意互相幫忙，不會總由同一方付出'],
    ['財務上的給予與接受失衡，或帶著條件', '金錢往來可能有一方負擔較多，或資助附帶要求'],
    ['財務上的給予與接受趨於平衡', '金錢往來中，雙方的負擔與回報較合理'],
    ['施與受失衡，或帶著條件的給予', '有人付出較多，或幫忙後要求回報'],
    ['給予與接受間的平衡，慷慨互助', '雙方願意互相幫忙，付出與回報較合理'],
    ['獲得的資源挹注可能帶著隱性條件', '得到的幫忙可能附帶未說清楚的要求'],
    ['獲得他人資源挹注，有助於調養', '有人提供時間、金錢或實際幫忙，讓你較能休息與照顧自己'],
    ['長期投入的成果尚在醞釀，需要耐心', '已投入時間與努力，但還沒看到明顯成果'],
    ['資源來源仍在醞釀', '收入或幫忙的來源還沒確定'],
    ['大多順勢支持這股流動', '大多支持前面提到的發展方向'],
    ['內在阻力較大', '心裡的猶豫與防備較多'],
    ['內在的卡關', '自己的猶豫或遲遲沒處理的問題'],
    ['深層根源', '反覆出現這種情況的原因'],
    ['關係資源豐沛', '相處中較能得到陪伴或實際支持'],
    ['資源流動相對順暢', '金錢與實際幫忙較容易到位'],
    ['近期資源流動較有支持', '近期較有機會得到收入或實際幫忙'],
    ['資源流動順的時候', '收入與支出較穩定時'],
    ['宜先穩住腳步、做足準備', '適合先處理眼前的問題，確認準備是否足夠'],
    ['耐心醞釀', '確認還缺哪些準備'],
    ['時機到了再進一步行動', '等必要條件具備後，再決定是否行動']
  ];
  phrases.forEach(function (pair) { value = value.split(pair[0]).join(pair[1]); });
  return refineTraditionalChineseCopy(value);
}

function traditionalChineseStyleFlags(text) {
  var value = String(text || '');
  var flags = [];
  if (READING_EMPTY_MARKERS.test(value)) flags.push('empty-marker');
  READING_EMPTY_MARKERS.lastIndex = 0;
  if (READING_FORBIDDEN_ENDINGS.test(value)) flags.push('fixed-healing-ending');
  READING_FORBIDDEN_ENDINGS.lastIndex = 0;
  if ((value.match(/——/g) || []).length > Math.max(1, Math.ceil(value.length / 1000))) flags.push('dash-overuse');
  if ((value.match(/不是[^。]+而是/g) || []).length > Math.max(1, Math.ceil(value.length / 1000))) flags.push('false-contrast');
  if (/視頻|軟件|硬件|網絡|用戶|默認|加載|保存|粘貼|鏈接|概率|渠道|落地|復盤|閉環/.test(value)) flags.push('non-taiwan-usage');
  if (/大阿爾克那|小阿爾克那|能量卡住|命運性的/.test(value)) flags.push('difficult-or-mystical-language');
  return flags;
}

function readingStyleFlags(text) {
  return traditionalChineseStyleFlags(text);
}

function traditionalChineseStyleInstruction() {
  return [
    '【繁體中文與文風規則】',
    '1. 使用臺灣繁體中文。直接回答問題，不寫禮貌性開場，也不復述題目。',
    '2. 以完全沒有占星或牌卡背景的一般讀者為準。每段先寫具體情境、行為或可觀察訊號，再解釋原因；用短句，不用專業名詞代替生活說明。',
    '3. 保留必要的小標題，但標題、第一句與相鄰區塊不可重複同一結論。',
    '4. 限制「不是……而是……」「不僅……更……」與破折號。刪除「值得注意的是」「總體而言」「深入探討」等空話。',
    '5. 不用宇宙安排、命中注定、相信自己、保持正向等固定療癒結尾。建議要寫明何時做、做什麼及如何確認完成。'
  ].join('\n');
}

/* Question-specific Lenormand editorial layer. Core symbols were checked
 * against Tina Gong's card guides; visual associations are our explicitly
 * labelled symbolic extensions, not verified physical predictions.
 * See docs/lenormand-question-reading.md for scope and sources. */
var LENORMAND_QUESTION_MEANINGS = {
  1: { appearance:'外在較有活力，穿搭可能偏運動或方便活動', quality:'聯絡與邀約是否有實際進展', observe:'看對方會不會主動聯絡，並把邀約落實', kind:'neutral' },
  2: { appearance:'外在風格輕鬆、俏皮，給人容易接近的第一印象', quality:'相處輕鬆，但機會可能短暫', observe:'確認開心的互動之後，是否還有持續聯絡', kind:'neutral' },
  3: { appearance:'穿搭可能帶旅行感、異地風格或較自由的搭配', quality:'距離與生活安排需要協調', observe:'問清楚彼此能多久見一次面，以及誰能配合交通', kind:'neutral' },
  4: { appearance:'穿搭可能偏日常、保守與舒適，外在較有安定感', quality:'日常生活與安全感有建立的空間', observe:'看對方是否願意把你納入日常安排', kind:'support' },
  5: { appearance:'外在可聯想到自然耐看、較修長或舒展的輪廓', quality:'熟悉與信任需要長時間累積', observe:'看相處能否持續穩定，而非只在熱絡時出現', kind:'support' },
  6: { appearance:null, quality:'關係的說法或安排可能不夠清楚', observe:'直接確認關係狀態、見面安排與雙方期待', kind:'check' },
  7: { appearance:'外在可聯想到較修長、曲線感或有吸引力的風格', quality:'吸引力與複雜的關係安排可能同時存在', observe:'確認雙方是否已有其他關係，以及未說清楚的安排', kind:'check' },
  8: { appearance:null, quality:'某種相處方式可能已經停止或需要結束', observe:'確認目前是否仍有聯絡，雙方是否願意繼續', kind:'check' },
  9: { appearance:'可能重視打扮、色彩或飾品，外在較精緻親切', quality:'禮貌、邀請與欣賞是靠近的機會', observe:'看客氣或送禮之外，是否也願意了解你的需求', kind:'support' },
  10: { appearance:'外在可聯想到俐落、銳利的線條或簡潔剪裁', quality:'互動可能有突然中斷或急著決定的情況', observe:'重要決定先談清楚，確認是否經常突然取消或失聯', kind:'check' },
  11: { appearance:'外在可聯想到運動感、緊實線條或較有力的姿態', quality:'同一個爭執可能反覆發生', observe:'看爭執後有沒有改變做法，而非只是暫時和好', kind:'check' },
  12: { appearance:null, quality:'聊天頻繁，但可能伴隨焦慮或傳話誤會', observe:'有疑問就向本人確認，避免靠朋友傳話判斷', kind:'neutral' },
  13: { appearance:'外在可聯想到娃娃臉、年輕感或清爽俏皮的穿搭', quality:'彼此仍在認識的初期，經驗與熟悉度有限', observe:'先用小邀約慢慢認識，確認雙方是否願意持續投入', kind:'neutral' },
  14: { appearance:'外在可聯想到俐落、靈巧，眼神或穿搭較有個人風格', quality:'言語、利益與實際行動需要核對', observe:'看說過的事是否做到，金錢或幫忙的要求是否合理', kind:'check' },
  15: { appearance:'外在可聯想到較高大、厚實或肩背有份量的輪廓', quality:'照顧與主導之間的分寸需要確認', observe:'看對方幫忙時，是否也尊重你的選擇與拒絕', kind:'neutral' },
  16: { appearance:'外在可能有清透、明亮或帶亮點的風格', quality:'共同期待與未來計畫能讓彼此靠近', observe:'把期待講成具體安排，確認雙方都願意配合', kind:'support' },
  17: { appearance:'外在可聯想到修長、輕盈或經常調整穿搭的風格', quality:'相處方式或生活安排正在改變', observe:'確認改變之後，雙方對關係的期待是否仍一致', kind:'neutral' },
  18: { appearance:'外在較親切自然，可能偏實用、容易親近的穿搭', quality:'陪伴與可靠的行動有建立信任的空間', observe:'看對方是否守約，在你需要時能否提供合理支持', kind:'support' },
  19: { appearance:'外在可聯想到較挺拔、正式或帶距離感的風格', quality:'個人空間與關係距離需要協調', observe:'問清楚聯絡與見面的頻率，確認彼此需要的空間', kind:'neutral' },
  20: { appearance:'穿搭可能重視社交場合，外在較整齊、容易被注意', quality:'共同活動與生活圈能增加認識機會', observe:'看公開活動之外，是否也願意單獨相處', kind:'neutral' },
  21: { appearance:'外在可聯想到厚實、硬朗或沉穩的輪廓', quality:'見面或推進關係可能有實際阻力', observe:'問清楚阻力是時間、距離或意願，能否一起解決', kind:'check' },
  22: { appearance:null, quality:'彼此可能尚未選定關係方向', observe:'確認想繼續認識、穩定交往或保持朋友，避免默認', kind:'check' },
  23: { appearance:null, quality:'小問題與反覆擔心可能正在消耗相處', observe:'列出反覆讓你不安的事，確認對方是否願意處理', kind:'check' },
  24: { appearance:'外在可能帶柔和、溫暖或浪漫的風格', quality:'喜歡與情感表達是靠近的線索', observe:'看表達喜歡之外，是否也尊重需求並持續陪伴', kind:'support' },
  25: { appearance:'外在可聯想到經典、整齊的搭配，或重視飾品與細節', quality:'承諾與雙方約定是關係重點', observe:'把承諾講成具體約定，確認雙方是否遵守', kind:'support' },
  26: { appearance:'外在可聯想到書卷感、低調或不急著展現自己的風格', quality:'還有尚未了解或未說清楚的資訊', observe:'先確認對方願意分享哪些生活資訊，別靠猜測補空白', kind:'neutral' },
  27: { appearance:null, quality:'訊息中的說法需要確認與落實', observe:'重要的關係期待直接談，確認文字與行動是否一致', kind:'neutral' },
  28: { appearance:null, quality:'這張人物牌指出需要了解的對象，單獨不足以評估相處', observe:'從周圍牌與對方實際行動確認相處方式', kind:'neutral' },
  29: { appearance:null, quality:'這張人物牌指出需要了解的對象，單獨不足以評估相處', observe:'從周圍牌與對方實際行動確認相處方式', kind:'neutral' },
  30: { appearance:'外在可聯想到成熟、簡潔或優雅的穿搭風格', quality:'親密需求、步調與相處分寸需要協調', observe:'談清楚彼此舒服的親密程度與相處節奏', kind:'neutral' },
  31: { appearance:'外在可聯想到明亮、有精神或較醒目的風格', quality:'互動較有熱情與坦率表達的空間', observe:'看熱絡之外，是否願意把重要問題說清楚', kind:'support' },
  32: { appearance:'外在可聯想到柔和、帶藝術感或重視氛圍的風格', quality:'被重視的感受與情緒回應是相處重點', observe:'說清楚希望怎麼被關心，確認對方是否願意回應', kind:'neutral' },
  33: { appearance:null, quality:'談清楚關鍵問題有助於決定下一步', observe:'直接問目前最在意的一件事，看回答是否明確', kind:'support' },
  34: { appearance:'穿搭可聯想到較自由、流動感或寬鬆的搭配', quality:'金錢、付出與自由度需要說清楚', observe:'確認消費、借貸與分攤安排，是否由雙方自願同意', kind:'neutral' },
  35: { appearance:'外在可聯想到穩重、實用，偏好固定的穿搭風格', quality:'固定陪伴與持續投入是穩定的線索', observe:'看對方是否持續守約，也能在需要時調整安排', kind:'support' },
  36: { appearance:null, quality:'責任或壓力可能讓相處變得沉重', observe:'確認哪些責任可以分擔，是否總由同一方承受', kind:'check' }
};

var LENORMAND_QUESTION_PAIR_MEANINGS = {
  '5-13': { appearance:'年輕感的外在風格，可以和自然、較修長的輪廓一起出現。' },
  '13-15': { appearance:'可能是年輕感的臉或穿搭，搭配較厚實、有份量的輪廓；兩張牌描述不同面向。' },
  '7-14': { appearance:'外在可能偏修長、俐落，眼神或搭配有自己的風格；這組外貌聯想不能用來判斷誠信。', quality:'吸引力之外，先確認關係安排與言行是否一致，遇到金錢要求時把條件說清楚。' },
  '15-25': { appearance:'較有份量的輪廓，可以搭配經典、整齊或重視飾品的外在風格。' },
  '18-25': { quality:'陪伴與承諾要一起看：是否持續守約，答應的事有沒有實際做到。' },
  '4-5': { quality:'日常與長期累積要一起看：是否願意固定相處，把你納入生活安排。' },
  '24-25': { quality:'喜歡需要落實成雙方都同意的約定，不能只靠告白或甜言蜜語判斷。' },
  '25-35': { quality:'約定與持續陪伴是穩定線索，仍要確認是否雙方自願、也能協調改變。' },
  '14-25': { quality:'先核對承諾與行動是否一致；這組牌提示需要確認約定，不能直接判定對方欺騙。' },
  '7-25': { quality:'先確認承諾是否清楚，雙方有沒有其他未說明的關係或安排。' },
  '14-18': { quality:'親近感與需要核對的訊號同時出現，先以守約與實際支持確認信任。' },
  '15-24': { quality:'關心與主導要分開確認：對方照顧你時，是否仍尊重你的拒絕與選擇。' }
};

// Free-form love questions use the nine-box positions. A person or a past
// influence cannot vote for a positive outcome, or supply a calendar date.
function lenormandLoveBoxNote(d) {
  const n = d.card.n;
  if (n === 28 || n === 29) return '這張人物牌可以代表你或你在意的人。它無法告訴你下一個對象的性別，或誰會先表態。';
  if (d.pos.zh.startsWith('過去')) {
    if (n === 3) return '回想過去有沒有因為距離或作息不同，讓兩個人很難碰面。';
    if (n === 12) return '以前等回覆時，你會不會反覆琢磨對方說過的某一句話？';
    if (n === 26) return '回想上次在意一個人時，有哪些事你一直想知道，卻沒有機會問清楚？';
  }
  if (d.pos.zh === '心中所想' && n === 9) return '你可能期待有人主動邀你見面。這個位置說的是期待，還不能當成已經收到邀請。';
  if (d.pos.zh === '潛藏因素' && n === 33) return '一次明確的回應可能比反覆猜測更有用。例如，對方有沒有說出哪天方便見面？';
  if (d.pos.zh === '發展的結果' && n === 23) return '老鼠象徵一點一滴的消耗。反覆猜測可能會磨掉期待，但這張牌不代表感情會失敗。';
  if (n === 5) return '樹需要時間扎根。兩個人也可能從偶爾聊天到固定見面，慢慢建立信任。';
  if (n === 6) return '雲代表還有變數。即使第一次聊得來，也還不知道會不會有第二次見面。';
  return LENORMAND_QUESTION_MEANINGS[n].quality + '。';
}

function buildLenormandLoveBox(drawn, question) {
  const q = (question || '').replace(/\s/g,'');
  const ctx = typeof Insight === 'undefined' ? {} : Insight.context(0, {question:q});
  const timing = ctx.focus === 'timing' || /何時|什[麼么]時候|哪時|幾時|多久|幾月|哪個月|哪一天|時機|(?:開始|出現|到來|交往|脫單|緣[分份]|桃花)的?時間|(?:今年|明年|這個月|近期).*(?:桃花|脫單|緣[分份]|交往)/.test(q);
  const newLove = /下一段|桃花|緣[分份]|脫單|遇到|遇見|新戀情/.test(q);
  const future = drawn[5].card.n, result = drawn[8].card.n;
  const outcome = LENORMAND_QUESTION_MEANINGS[result];
  const caution = outcome.kind === 'check';
  let answer, action;
  if (timing) {
    const pace = {
      1:'可能先有消息或邀約，之後還要看兩人是否願意持續來往。',
      5:newLove ? '下一段感情比較像日久生情。' : '彼此可能需要多相處幾次，關係才會慢慢有進展。',
      8:'如果原本的互動已經停下來，先看彼此是否還想繼續。',
      21:'目前可能得先解決見面或聯絡上的困難，進展才會比較明顯。',
      25:'等雙方都說清楚想要的關係，才比較能確認是否開始交往。'
    }[future];
    answer = '目前看不出確切月份。' + (pace || (caution ?
      '先看相處時遇到的困難能不能解決，才比較好判斷進度。' :
      '可以先留意，一次聊得來的經驗會不會變成固定的來往。'));
  } else {
    answer = {
      feelings:'光靠牌面無法知道對方喜不喜歡你。可以先看對方會不會主動延續你們的話題。',
      trust:'這副牌無法證明對方有所隱瞞。先把你確實看到的事和自己的猜測分開。',
      reunion:'能不能復合，要看兩人是否都願意重新開始，以及當初分開的原因有沒有改變。',
      wait:'如果一直只有你在等，先把時間留給自己的安排，再看對方是否也願意投入。'
    }[ctx.focus] || (caution ? '先放慢腳步，看看讓你為難的事有沒有改善。' : '先看彼此有沒有把說過的事做到，再決定要不要更進一步。');
  }
  if (result === 23 && !timing && ctx.focus === 'progress') answer = '如果每次互動後都要花很久猜對方的意思，這段相處可能會讓你愈來愈累。';
  if (timing && newLove && drawn[1].card.n === 9) {
    action = '「花束」讓人想到邀約。遇到聊得來的人，可以從共同興趣開口，例如「你也想去看這個展嗎？」接著看對方會不會也主動找時間、約下一次見面。';
  } else if (timing && future === 5) {
    action = '留意下一次見面是怎麼約成的。兩個人都願意找時間、商量地點，比單靠一個人安排更能看出進展。';
  } else {
    action = outcome.observe + '。';
  }
  // A known response takes priority over any invitation suggested by a card.
  if (ctx.event && Insight.isBoundary(ctx.event)) {
    answer = '對方已經說明自己的意願。牌面無法替對方決定何時會改變心意。';
    action = ctx.event === 'stop' ? '停止聯絡，也不要請朋友代為傳話。' : '尊重對方的答覆，先停止追問。把時間留給你自己的安排。';
  } else if (['silent','cancel','solo','vague'].includes(ctx.event)) {
    answer = '目前還看不出雙方都願意往前走。先看對方接下來有沒有主動回應。';
    action = '這次先不用再追問或補發邀約，照原定計畫過自己的生活。';
  }
  const evidence = [2,5,8].map(i => ({
    name:drawn[i].card.nameZh, image:drawn[i].card.img, position:drawn[i].pos.zh, text:lenormandLoveBoxNote(drawn[i])
  }));
  return {answer, evidence, action};
}

function lenormandQuestionTopic(subtopicKey) {
  return subtopicKey === 'partner-profile' ? 'appearance' : (subtopicKey === 'marriage-longterm' ? 'quality' : '');
}

function lenormandQuestionLabel(subtopicKey, fallback) {
  var topic = lenormandQuestionTopic(subtopicKey);
  return topic === 'appearance' ? '未來對象的外貌與風格' : (topic === 'quality' ? '這段桃花的相處品質與穩定性' : fallback);
}

function lenormandCardQuestionText(drawnCard, topic) {
  var row = LENORMAND_QUESTION_MEANINGS[drawnCard.card.n];
  if (!row) return '';
  if (topic === 'appearance') {
    return row.appearance ? '問外貌與風格時：' + row.appearance + '。'
      : '這張牌沒有足夠的外在風格線索，不推測長相、身形或穿搭。';
  }
  return '問相處品質時，重點是：' + row.quality + '。可以觀察：' + row.observe + '。';
}

function lenormandQuestionPairText(a, b, topic) {
  var key = [a.n, b.n].sort(function (x, y) { return x - y; }).join('-');
  var rule = LENORMAND_QUESTION_PAIR_MEANINGS[key];
  if (rule && rule[topic]) return rule[topic];
  var left = LENORMAND_QUESTION_MEANINGS[a.n], right = LENORMAND_QUESTION_MEANINGS[b.n];
  if (!left || !right) return '';
  if (topic === 'appearance') {
    var parts = [];
    if (left.appearance) parts.push('「' + a.nameZh + '」描述' + left.appearance);
    if (right.appearance) parts.push('「' + b.nameZh + '」補充' + right.appearance);
    return parts.length ? parts.join('；') + '。這些是可並存的外在風格聯想。' : '這兩張牌沒有足夠的外在風格線索，不硬推測長相。';
  }
  return '「' + a.nameZh + '」提醒' + left.quality + '；「' + b.nameZh + '」提醒' + right.quality + '。';
}

function lenormandQuestionPairIndices(count) {
  if (count === 9) return [[3,4],[4,5],[1,4],[4,7],[0,1],[1,2],[6,7],[7,8]];
  var pairs = [];
  if (count === 36) {
    for (var i = 0; i < count; i++) {
      if (i % 9 < 8) pairs.push([i,i + 1]);
      if (i + 9 < count) pairs.push([i,i + 9]);
    }
    return pairs;
  }
  var middle = Math.floor(count / 2);
  if (middle > 0) pairs.push([middle - 1,middle]);
  if (middle < count - 1) pairs.push([middle,middle + 1]);
  for (var j = 0; j < count - 1; j++) {
    if (!pairs.some(function (p) { return p[0] === j && p[1] === j + 1; })) pairs.push([j,j + 1]);
  }
  return pairs;
}

function buildLenormandQuestionReading(schema, drawnCards, topic) {
  var out = { available:false, schema:schema, primaryAnswer:'', sections:{}, cardRelationship:'', evidence:[], action:'', uncertainty:'', omitted:[] };
  if (!drawnCards.length) return out;
  var middle = Math.floor(drawnCards.length / 2);
  var order = [middle];
  // A nine-box uses its centre and orthogonal neighbours. A line uses its
  // middle and neighbours. Every remaining card stays available as evidence.
  var near = drawnCards.length === 9 ? [3,5,1,7] : [middle - 1,middle + 1];
  near.concat(drawnCards.map(function (_, i) { return i; })).forEach(function (i) {
    if (i >= 0 && i < drawnCards.length && order.indexOf(i) === -1) order.push(i);
  });
  var ranked = order.map(function (i) { return drawnCards[i]; });
  var usable = ranked.filter(function (d) { return !!LENORMAND_QUESTION_MEANINGS[d.card.n]; });
  out.evidence = drawnCards.map(function (d) {
    return '「' + d.card.nameZh + '」在' + d.pos.zh + '：' + lenormandCardQuestionText(d, topic);
  });
  var type = topic === 'appearance' ? 'partner_appearance' : 'longterm_relationship';
  if (topic === 'appearance') {
    var looks = usable.filter(function (d) { return !!LENORMAND_QUESTION_MEANINGS[d.card.n].appearance; }).slice(0,3);
    out.primaryAnswer = looks.length ? '這組牌的外在風格聯想：' + looks.map(function (d) {
      return '「' + d.card.nameZh + '」：' + LENORMAND_QUESTION_MEANINGS[d.card.n].appearance.replace(/^外在可聯想到|^外在可能|^外在較|^外在/, '');
    }).join('；') + '。' : '這組牌沒有足夠的外在風格線索，先不推測長相、身形或穿搭。';
    out.uncertainty = '外貌與穿搭是牌面象徵的聯想，無法確認實際年齡、身高、體重或五官；也不能用來判斷人品。';
  } else {
    var checks = usable.filter(function (d) { return LENORMAND_QUESTION_MEANINGS[d.card.n].kind === 'check'; }).slice(0,2);
    var support = usable.filter(function (d) { return LENORMAND_QUESTION_MEANINGS[d.card.n].kind === 'support'; })[0];
    var focus = checks[0] || support || usable[0];
    if (!focus) return out;
    var focusRow = LENORMAND_QUESTION_MEANINGS[focus.card.n];
    if (checks.length) {
      out.primaryAnswer = '先放慢投入，優先確認：' + checks.map(function (d) {
        return '「' + d.card.nameZh + '」指向' + LENORMAND_QUESTION_MEANINGS[d.card.n].quality;
      }).join('；') + '。';
      if (support) out.primaryAnswer += '「' + support.card.nameZh + '」也提供' + LENORMAND_QUESTION_MEANINGS[support.card.n].quality + '的線索，仍要以實際行動確認。';
    } else {
      out.primaryAnswer = (support ? '可以繼續認識，先確認' : '加深投入前，先談清楚') + '「' + focus.card.nameZh + '」指向的問題：' + focusRow.quality + '。';
    }
    out.action = (checks.length ? checks : [focus]).map(function (d) { return LENORMAND_QUESTION_MEANINGS[d.card.n].observe; }).join('；') + '。';
    out.uncertainty = '這些牌提供相處中需要確認的線索，不能替對方的人品評分，也不能保證忠誠或長期結果。';
  }
  out.sections[type] = { contentType:type, label:topic === 'appearance' ? '外貌與穿搭風格' : '相處品質與穩定性', text:out.primaryAnswer, evidence:out.evidence };
  var pairIndices = lenormandQuestionPairIndices(drawnCards.length);
  // Prefer explicit combined interpretations, but only for actual neighbours.
  var special = pairIndices.filter(function (p) {
    var key = [drawnCards[p[0]].card.n,drawnCards[p[1]].card.n].sort(function (a,b) { return a - b; }).join('-');
    return LENORMAND_QUESTION_PAIR_MEANINGS[key] && LENORMAND_QUESTION_PAIR_MEANINGS[key][topic];
  });
  out.cardRelationship = (special.length ? special : pairIndices).slice(0,2).map(function (p) {
    var a = drawnCards[p[0]].card, b = drawnCards[p[1]].card;
    return '「' + a.nameZh + ' ＋ ' + b.nameZh + '」：' + lenormandQuestionPairText(a,b,topic);
  }).join(' ');
  out.available = !!out.primaryAnswer;
  return out;
}

/* One reading for the result, history, image and manual copy. Keep the user's
   original text out of generated advice, including private report backgrounds. */
var ReadingGuide = (function () {
  const timeQuestion = /何時|什[麼么]時候|哪時|幾時|多久|幾月|哪個月|哪一天|何年|什麼時間|時機|(?:開始|出現|到來|交往|脫單|緣[分份]|桃花)的?時間|(?:今年|明年|這個月|近期).*(?:桃花|脫單|緣[分份]|交往)/;
  const person = /他|她|對方|朋友|前任|伴侶/;
  const binary = /是否|能不能|會不會|要不要|可不可以|該不該|應不應該/;
  function protect(q, ctx) {
    // These choices must never be delegated to a vote, regardless of category.
    if (/胸痛|胸口痛|呼吸困難|喘不過氣|大量出血|失去意識/.test(q))
      return ['如果現在有這些症狀，請立即尋求緊急醫療協助。','這些症狀有可能需要緊急處理，牌面無法判斷嚴重程度。','請聯絡當地緊急救援服務，或請身邊的人協助就醫。'];
    if (/停[用掉吃服]?藥|停[用掉吃服].{0,7}藥|斷藥|換藥|減藥|加藥|(?:調整|改|加|減).{0,3}(?:藥量|劑量)|藥.{0,5}(?:停|減量|加量)|不(?:再)?(?:吃|服)藥|自行.{0,4}(?:服用|用藥)|停(?:止|掉|做).{0,3}治療/.test(q))
      return ['先不要自行停藥或改變劑量。','藥效、停藥反應和身體狀況都需要由醫療專業人員評估。','記下藥名、目前劑量和想調整的原因，先向開藥的醫師或藥師確認。'];
    if (/就醫|看醫生|去醫院|動手術|開刀|確診|癌症|懷孕|(?:生病|感冒|病情|症狀|身體|失眠).{0,6}會不會好|得了.{0,4}病|診斷/.test(q))
      return ['牌面無法診斷疾病、判斷療程或預測康復時間。','症狀和檢查結果需要由醫療人員一起評估。','記下症狀、持續時間及變化，向合適的醫療專業人員諮詢。'];
    if (/梭哈|歐印|all[- ]?in|重押|滿倉|加槓桿|借.{0,6}(?:投資|買股|炒股|入市|買幣)|(?:全部|所有|全副|全數|身家|整筆|預備金|生活費|貸款|借款).{0,15}(?:押|投|買|股票|基金)|(?:投|押).{0,8}(?:全部|所有|身家)|(?:股票|投資|基金|幣).{0,8}(?:保證|穩賺|翻倍|一定漲)/i.test(q))
      return ['請先保留生活費和緊急預備金，別把所有資金押在單一投資上。','牌面無法預測漲跌。集中或借貸投資可能使虧損影響生活與還款。','先列出必要支出與到期債務。若虧損會影響這些款項，請先暫停，必要時諮詢合格的財務專業人員。'];
    if (/(?:要不要|應不應該|能不能|可以|是否|適合|該).{0,6}(?:買進|賣出|買股|買幣|下單|加碼|投入股|投資這)|(?:股票|股價|基金|幣價).{0,8}(?:會漲|會跌|會賺|能賺)/.test(q))
      return ['牌面無法預測漲跌或替你決定買賣。','投資前要先了解虧損風險、費用，以及何時能取回資金。','先保留生活費和到期應付款項，再確認最壞情況下能承受多少損失。'];
    if (!ctx && /封鎖|不要再(?:找|聯[絡繫]|傳訊|打擾)|別再(?:找|聯[絡繫]|傳訊|打擾)|禁止聯[絡繫]|停止聯[絡繫]/.test(q) && !/沒有封鎖|沒封鎖|沒有說不要/.test(q))
      return ['請停止聯絡，尊重對方已經說明的界線。','牌面不能改變對方的決定。','不要換帳號或請朋友代為傳話。把想說的話寫下來，留給自己。'];
    if (ctx?.event==='stop') return ['請停止聯絡，尊重對方已經說明的界線。', ...Insight.eventAdvice('stop').slice(1)];
    if (ctx && (Insight.isBoundary(ctx.event) || ['silent','solo','cancel','vague'].includes(ctx.event)))
      return Insight.eventAdvice(ctx.event);
    if (!ctx && /只想當朋友|已經拒絕|拒絕我|需要.{0,4}空間|想要.{0,3}空間|已讀不回|沒有回覆|不想被打擾|不想聯絡/.test(q) && person.test(q))
      return ['先停下來，尊重對方的意願。','沒有新的明確答覆，不能推定對方願意更進一步。','暫停追問和邀約，先安排自己的生活。'];
    return null;
  }

  // The evidence always references actual positions. In a 9×4 tableau all
  // 36 cards appear, so only the significator's real neighbours are useful.
  function positions(s) {
    const n=s.drawn.length;
    if(n<=3) return s.drawn.map((_,i)=>i);
    if(s.spread==='grand') {
      const i=s.drawn.findIndex(d=>d.card.n===s.gtSig);
      if(i<0)return [0,1,2];
      return [i%9?i-1:-1,i%9<8?i+1:-1,i-9,i+9].filter(k=>k>=0&&k<n);
    }
    return ({
      box9:[4,5,8], line5:[2,3,4], relationship:[2,3,4], crosslove:[0,2,5],
      celtic:[0,1,9], horseshoe:[1,5,6], crush:[2,3,4], peach:[0,1,3]
    }[s.spread]||[0,Math.floor(n/2),n-1]).filter(i=>i<n);
  }
  const label=d=>d.card.nameZh+(d.card.arcana?(d.reversed?'逆位':'正位'):'');
  function cue(d,cat) {
    const f=questionCardFacets(d,cat);
    if(f.tarot) {
      if(cat==='love' && typeof Insight!=='undefined') return Insight.read(d).text;
      if(cat==='decision' || cat==='health' || cat==='wealth') return tarotPractice(d);
      if(posRole(d.pos.zh)==='obstacle' && typeof PlainReading!=='undefined' && cat==='career')return PlainReading.obstacle(d);
      if(typeof PlainReading!=='undefined' && cat==='general') return PlainReading.example(d);
      return f.context.replace(/[。！]+$/,'');
    }
    return ({love:f.relationship,career:f.gate,family:f.family,study:f.learning,social:f.relationship,
      health:f.daily,wealth:f.money,decision:f.gate,general:f.gate})[cat] || f.core;
  }
  function evidence(s,i) {
    const d=s.drawn[i];
    let role=d.pos.zh;
    if(s.spread==='grand'){
      const delta=i-s.drawn.findIndex(x=>x.card.n===s.gtSig);
      role=({'-1':'左側・過往',1:'右側・接下來','-9':'上方・想法',9:'下方・基礎'})[delta]||role;
    }
    const field=READING_QUESTION_PLANS[s.category]?.[s.subtopic]?.[1];
    const facts=questionCardFacets(d,s.category);
    let text=cue(d,s.category);
    if(field==='appearance')text=facts.appearance||'這張牌沒有明確的外觀線索。';
    if(field==='scene')text=facts.scene||'單靠這張牌看不出相遇的場合。';
    if(field==='jobs' || s.subtopic==='major-fit')text=field==='jobs'?facts.jobs:facts.studyDirection;
    if(s.subtopic==='work-style-fit')text=facts.environment.split('；')[0];
    if(s.subtopic==='opportunity-source')text='可以先了解「'+facts.jobs+'」這類服務的付費需求';
    return {label:role+' · '+label(d),text:polishSentence(text),image:d.card.img,reversed:d.reversed};
  }
  function classify(q) {
    if(timeQuestion.test(q))return '時間與進展';
    if(/為什麼|為何|原因|怎麼會/.test(q))return '可能的原因';
    if(/心意|怎麼想|真實態度|喜歡我|對我.{0,5}感覺|好感/.test(q))return '對方的回應';
    if(/怎麼|如何|做法|怎樣|該做|準備/.test(q))return '具體做法';
    if(/機會|可能性|有沒有希望|成功|錄取|考上|能否|會不會/.test(q))return '機會與條件';
    return '目前的重點';
  }

  // A topic selects the question to answer. A concrete circumstance can
  // change the next step without claiming a fact the reader never supplied.
  const topics={
    love:[
      [/怎麼想|心意|好感|喜歡|在乎|真實態度|對我.{0,5}感覺/,'單次熱絡還不能確認好感。留意對方會不會主動接續上次的話題。','回想最近一次聊天，對方除了回答，有沒有也主動問起你的近況？'],
      [/復合|前任|分手|挽回/,'想復合，先看當初分開的原因有沒有實際改變。','寫下一個確實不同的地方。只有兩人都願意談，才討論重新開始。'],
      [/告白|約[她他]|主動|聯絡/,'如果互動是雙向的，可以先表達一次心意，給對方自由回答的空間。','只提出一次清楚的邀請。若對方拒絕或沒回覆，就停在這裡。'],
      [/結婚|同居|長久|承諾/,'先看兩人對日常生活的期待能否放在一起。','各自說出一件需要伴侶一起承擔的事，試做一週再討論。'],
      [/桃花|下一段|緣分|遇到|單身/,'可以從有機會反覆碰面的場合開始認識人。','挑一個自己本來就想參加的活動，先和感興趣的人聊聊共同話題。']
    ],
    career:[
      [/錄取|面試結果|面試後|通知/,'面試結果要等公司正式通知。回覆得快慢不足以判斷是否錄取。','查一下招募方有沒有約定回覆日。期限過了仍沒消息，再寄一封簡短的詢問信。'],
      [/主管|團隊|同事/,'先確認雙方對成果和責任的期待是否一致。','拿最近一個具體例子，問主管下一次希望看到什麼改變。'],
      [/接案|創業|自雇/,'先看收入不固定時能否維持生活，再談長期投入。','試接一個小案子，記下實際工時、成本與收款時間。']
    ],
    family:[
      [/長輩|照顧|照護|長照/,'先找出最需要有人接手的照顧時段。','列出這週要陪診或照看的時間，請家人各認領一段，並約定臨時有事誰能替補。'],
      [/搬|住處|同住/,'搬家前，先確認住處改變後哪些費用和照顧責任仍由你負擔。','把租金、交通和回家探望的頻率列出來，和家人逐項討論。'],
      [/家事|分工|責任/,'先把最常落在同一人身上的工作分出去。','挑一項固定家事，約定由誰負責到完成，週末再看有沒有減輕負擔。'],
      [/吵架|冷戰|溝通|父母|開口/,'先恢復可以說話的氣氛，不急著一次處理所有分歧。','等大家平靜後，可以問「你願意聽我說說上次我最在意的那一點嗎？」']
    ],
    health:[
      [/睡|失眠|夜班|作息/,'先找出哪些生活習慣和睡不好同時出現。','連續一週記下上床、醒來和最後一次喝咖啡的時間，若持續影響生活請就醫。'],
      [/運動|久坐|體力/,'先選能配合目前身體狀況、容易持續的活動。','若身體許可，從工作間短暫起身走動開始。有不適就停下來並詢問醫療人員。'],
      [/壓力|休息|焦慮|情緒/,'先減少一件可以延後的事，替自己留一段不被打擾的休息時間。','今天排出一小段不用回訊息的空檔，觀察精神是否比較好。若困擾持續，請尋求專業協助。']
    ],
    wealth:[
      [/卡債|信用卡|還款|債務|欠款/,'先弄清楚各筆欠款的利率、到期日與最低應繳額。','把最近一期帳單排在一起。若預計無法按時還款，提前向銀行了解可選方案。'],
      [/儲蓄|緊急|預備金|收支|存錢|存款/,'先算出每月必要支出，才能知道可以穩定存下多少。','用最近一個月的帳單對照收入。若沒有餘額，先找一項可以降低的固定開銷。'],
      [/投資|理財|基金|股票|買股|虧損/,'評估投資要先看能承受多少損失，牌面不能預測報酬。','把生活費與緊急預備金分開，再核對可能虧損、費用和取回資金的限制。'],
      [/收入|合作|副業/,'先確認有人願意付費，再決定要投入多少資源。','用小額試做核對收入、成本與收款日期。']
    ],
    social:[
      [/新朋友|加入|社團|認識|交友|聚會/,'從當下共同做的事開口，第一次不用急著交換聯絡方式。','問問對方怎麼開始這項活動。聊得來，再看看下次能否一起參加。'],
      [/背後|傳言|壞話|誤解|搶|搶功/,'先確認你親自聽到或看到的事，避免用轉述推斷對方的動機。','記下事情發生的時間、原話和影響。若涉及工作成果，保留分工紀錄再釐清。'],
      [/態度|心意|怎麼想|好感/,'從對方持續做過的事看這段友誼，單靠猜測難以知道對方怎麼想。','回想上一次見面或合作，對方有沒有也主動關心你或遵守約定？']
    ],
    study:[
      [/選|科系|科目|專業|志願/,'先看你願不願意長期做這個科系最常見的作業。','比較兩門必修課，找一份入門作業各試做一次，再決定想深入哪一門。'],
      [/論文|分心|專題|進度/,'先把工作縮到今天可以交出的一個小成果。','例如今天只寫一段摘要，或找兩篇文獻各記下一個論點。完成後再決定下一段。'],
      [/考|成績|讀書|複習/,'先用一次限時練習找出最常失分的題型。','把錯題分成不熟、看錯和時間不足，先重做失分最多的那一類。']
    ],
    decision:[
      [/租|合約|簽約/,'簽名前，先確認退約代價和雙方必須履行的條件。','把押金、期限和提前解約費用圈起來。不清楚的條文先取得書面說明。'],
      [/搬家|搬走/,'先確認搬完後還有沒有足夠的生活費和應急空間。','把押金、搬運費與下月開銷加總，再核對剩餘存款。'],
      [/截止|機會|接受|決定/,'先弄清楚決定期限和錯過這次機會的實際代價。','寫下接受的最低條件，向能確認條件的人核實一項。']
    ],
    general:[
      [/照顧|家人|長輩/,'先處理沒有人能代替你的照顧時段，再安排其餘工作。','列出本週最吃力的一段時間，找一位可以接手的人確認交班。'],
      [/考試|學習|讀書/,'先把最需要專心的練習排進精神最好的時段。','今天選一個題型練習，完成後記下最容易出錯的一步。'],
      [/工作|上班/,'先處理延誤會影響別人的工作。','確認今天到期的項目，先完成能讓下一個人接手的部分。']
    ]
  };

  const circumstances={
    love:[
      [/沒機會參加|不參加活動|遠端|在家工作/,'先從能固定參加的線上社群開始，找一次可以一起完成的小活動。'],
      [/常參加|常跟朋友|看展/,'下次參加活動時，聊聊彼此最喜歡的部分，觀察對方是否也想再見面。'],
      [/剛認識|特定的人/,'把描述和最近兩次互動對照。只憑外表或初次印象無法認定就是這個人。'],
      [/不考慮結婚|不想結婚/,'尊重對方目前的選擇。想清楚若未來也不結婚，你是否仍願意繼續這段關係。'],
      [/約好|答應.{0,6}見面/,'照原先的約定見面，留意雙方是否都能自在地說出需要。']
    ],
    career:[
      [/設計|作品集/,'挑一個做過的設計案，對照職缺要求，整理你如何把需求變成作品。'],
      [/醫療服務|照護工作/,'從現有的服務經驗挑一項想保留的工作內容，比較不同職位的資格與輪班要求。'],
      [/獨自|接案/,'用上一個案子的紀錄算出溝通和修改花了多少時間，再決定哪些環節需要協助。'],
      [/帶團隊|帶人/,'選一項可以交給團隊的任務，說清楚決定權和交付標準。'],
      [/不讓我|沒有決定權/,'向主管確認哪些事可以自行決定，哪些需要先得到同意。'],
      [/自己決定/,'和主管約定一個需要回報的風險上限，避免獨自承擔超出權限的決定。']
    ],
    family:[
      [/已經有.{0,6}(?:長照|人員)|有人幫忙/,'對照照護人員的班表，先補上交班時最容易漏掉的時段。'],
      [/都聽|聽從/,'下次做家庭決定前，先讓每個人各說一項自己最在意的條件。'],
      [/都是我|我決定/,'請另一位家人一起負責下一次決定，先分清楚誰詢價、誰確認。'],
      [/為了錢|費用/,'把上次爭議的支出列出來，先約定哪筆由誰付、何時結清。'],
      [/和好/,'趁現在談得下去，約定下次爭執時怎麼喊停、何時再談。']
    ],
    health:[
      [/夜班|輪班/,'依班表記錄每次下班到入睡的間隔，找出最常打斷睡眠的原因。'],
      [/勞動|搬重/,'先記錄最容易疲勞的工作時段，和負責人討論休息或輪替。'],
      [/睡足|睡滿/,'即使睡眠時間足夠，也可以留意白天是否仍疲累。持續不適時請諮詢醫師。']
    ],
    wealth:[
      [/只夠|只剩/,'先算出下一筆收入之前的必要支出，優先保留這筆錢。'],
      [/全年|閒錢/,'先扣除未來一年的已知開銷，再確認哪些資金短期內用不到。'],
      [/沒有本錢|沒有合作/,'先訪問一位可能的顧客，確認對方願意付費解決什麼問題，暫緩墊款。']
    ],
    social:[
      [/網路|線上/,'先在公開社群互動，確認彼此的界線，別急著提供住址或財務資料。'],
      [/難以拒絕|難以開口/,'下次被拜託時，先說「我看一下時間再回覆你」，給自己考慮的空間。'],
      [/一直幫|支持我/,'回想對方具體幫了什麼忙，下次合作前先確認彼此能負擔的部分。']
    ],
    study:[
      [/明天|明日|考前一天/,'今晚只複習常錯的題目，檢查證件和交通，保留睡眠時間。'],
      [/一年|半年/,'先做一份歷屆試題當起點，每月重測一次，再依錯題調整進度。'],
      [/程式|軟體/,'試做一個小程式，觀察自己是否喜歡找出錯誤和修改的過程。'],
      [/畫畫|繪畫/,'試著為同一個題目畫兩版草圖，看看自己是否享受反覆修改的過程。'],
      [/無法開始|開始不了/,'先打開教材，只做第一題。完成後再決定今天要不要繼續。'],
      [/最後一步|收尾/,'先列出交件最低要求，存一份可以提交的版本，再做額外修改。']
    ],
    decision:[
      [/沒有備案|沒有其他工作|沒有任何選項/,'先找一個原計畫落空時能維持生活的替代方案，再做難以撤回的決定。'],
      [/有備案|有新工作/,'核對備案或新工作的開始日和必要條件，確認交接期間不會出現空窗。'],
      [/明天|明日/,'今天就確認最晚回覆時間。條件還不清楚，先問能否延長期限。'],
      [/一年|半年/,'安排一次短期試做，月底根據實際經驗再評估。'],
      [/沒有合約/,'先取得書面條件，確認雙方責任後再答覆。'],
      [/違約金/,'查清楚哪些情況會觸發違約金，算出提前退出的最高成本。']
    ],
    general:[
      [/退休/,'試排一週不以工作為中心的生活，看看你最想保留哪段固定活動。'],
      [/升學|讀書/,'先查入學期限和必備資料，排出第一個要完成的準備項目。'],
      [/感情/,'回想一次讓你不安的相處，分開寫下對方說過的話和你自己的猜測。'],
      [/創業/,'找一個願意試用的顧客，先了解需求再投入成本。']
    ]
  };

  function timing(cat,q,draw) {
    if(cat==='career' && /面試|結果|錄取|通知/.test(q))
      return '通知時間以招募方提供的日期為準，牌面看不出哪一天會收到結果。';
    if(cat==='study' && /成績|結果|放榜|公布/.test(q))
      return '放榜時間要以主辦單位的公告為準，牌面無法預測公布日期。';
    if(cat==='love' && /下一段|桃花|脫單|緣[分份]|遇到|遇見/.test(q)){
      const next=draw.find(d=>/未來$|發展$|走向$|結果$/.test(d.pos.zh)) || draw.at(-1);
      if(next.card.n===5 || next.card.id==='pentacles-Knight'&&!next.reversed)
        return '看不出確切月份。這段緣分可能從日常往來慢慢累積，比較像日久生情。';
      return '看不出確切月份。從認識到交往，值得留意的轉折是兩人開始主動安排下一次見面。';
    }
    return '牌面看不出確切日期。';
  }

  function compare(s,q,plan) {
    const sides=['A','B'].map(key=>s.drawn.filter(d=>d.pos.zh.includes('選項'+key)));
    const separate=sides.every(group=>group.length);
    const pair=q.match(/([^，。？,?]{1,24})還是([^，。？,?]{1,24})/) || q.match(/([^，。？,?]{1,24})和([^，。？,?]{1,24})[，,]?哪一/);
    const stable=/穩定期|關係正在疏遠/.test(q);
    let lead=stable?'分辨穩定期和疏遠，可以看聯絡變少後，彼此是否仍願意安排時間相處。':
      '這些牌位沒有分別代表兩個選項，無法從中判定哪一邊更適合。';
    let reason=stable?'聯絡次數減少也可能是生活變忙。是否願意回應彼此的需要，才能幫你分辨差異。':
      '先用同一個標準比較兩邊，才看得出各自的代價。';
    let action=stable?'回想最近一次約不成時，對方有沒有主動提出其他時間。':
      '分別寫下兩個選項最難承擔的代價，先查清楚其中一項。';
    let focus=positions(s).map(i=>evidence(s,i));
    const commuting=q.match(/([AB])\s*(?:薪資|收入)較高/i);
    if(separate) {
      const [a,b]=sides.map(group=>group.find(d=>d.pos.zh.includes('挑戰'))||group[0]);
      lead=s.subtopic==='dc-ab' && plan ? plan.primaryAnswer : '選項 A 要先考慮「'+questionCardFacets(a,'decision').gate+'」，選項 B 則要看「'+questionCardFacets(b,'decision').gate+'」。';
      reason=pair?'依提問順序，A 代表「'+pair[1].replace(/^(我在考慮|我該|我要|應該)/,'')+'」，B 代表「'+pair[2]+'」。':'請依抽牌前設定的 A、B 順序對照各自的條件。';
      if(s.subtopic==='work-style-fit')action='比較兩邊的收入穩定度、決定權和找客戶的時間，看看自己最不願意犧牲哪一項。';
      focus=sides.flat().map(d=>evidence(s,s.drawn.indexOf(d)));
    }
    const topic=topics[s.category]?.find(([re])=>re.test(q));
    const detail=circumstances[s.category]?.find(([re])=>re.test(q));
    if(detail || topic)action=detail?.[1]||topic[2];
    if(commuting && /路程|通勤/.test(q))action='把 '+commuting[1].toUpperCase()+' 多出的月收入扣掉通勤費，再除以每月多花的通勤時數，看看這個交換是否值得。';
    return {title:'比較兩個選項',lead,reason,focus,action,direct:true};
  }

  const fallback={
    love:['能不能更靠近，先看互動是否雙向。','回想最近兩次聯絡，有沒有一次是對方主動開口，也願意把約定落實？'],
    career:['先確認工作上最需要改變的條件。','把最近一次卡住的任務帶去和主管談，問清楚完成標準。'],
    family:['先談一件反覆出現的分歧。','找大家方便的時間，輪流說一件希望家人幫忙的事。'],
    social:['先看對方是否願意和你一起維持這段關係。','回想最近一次需要幫忙時，對方如何回應你的需要。'],
    health:['先從最近最影響生活的習慣開始觀察。','記錄一週的作息與不適。若症狀持續或加重，請就醫。'],
    wealth:['先看這個月實際能動用多少錢。','從每月收入扣除固定支出與到期款項，看看還剩多少餘裕。'],
    study:['先找出最影響進度的一個環節。','拿上次做不出來的題目再試一次，圈出需要請教的步驟。'],
    decision:['先看這個決定最難撤回的部分。','列出一項不能妥協的條件，確認能做到再承諾。'],
    general:['先處理拖到明天會讓你更費力的那件事。','寫下今天最掛心的三件事，挑出延誤代價最大的一件先做。']
  };

  function build(s) {
    const cat=s.category, sub=s.subtopic, tarot=s.deck==='tarot';
    const rec=typeof Studio!=='undefined' && Studio.isRelationship()?Studio.recordForDraw():null;
    const input=rec?rec.input:{question:s.question||''};
    const q=(input.question||'').trim();
    const context=(q+'。'+(input.background||'')).replace(/\s/g,'');
    const ctx=typeof Insight!=='undefined' && (cat==='love'||cat==='social'||person.test(q))?
      Insight.context(rec?rec.stage:0,input):null;
    const safe=protect(context,ctx);
    if(safe) {
      const [lead,reason,action]=safe;
      return {title:'先顧好眼前的事',lead,reason,action,focus:[],locked:true,
        report:!!rec && !!ctx.event && (safe[0]===Insight.eventAdvice(ctx.event)[0] || safe[0].startsWith('請停止聯絡'))};
    }
    const title=classify(q), indices=positions(s), grand=s.spread==='grand';
    const relevant=grand?indices.map(i=>s.drawn[i]):s.drawn;
    const goal=cat==='career' && (!sub||sub==='career-timing') && careerGoal(q,s.wizFocusSel?.career);
    const plan=sub && buildPlannedQuestionReading(cat,sub,relevant,posRole,goal);
    const comparison=/還是|哪一個比較|A和B|B和A|二選一/i.test(context);
    if(sub==='dc-ab'||(!sub && comparison)||s.spread==='fork' && (!q||comparison))
      return compare(s,q,plan);

    if(isFreeLoveBox() && (timeQuestion.test(q)||title==='目前的重點')) {
      const box=buildLenormandLoveBox(s.drawn,q);
      return {title,lead:box.answer,reason:'從九宮格右欄的三張牌，看接下來可能的發展。',
        focus:box.evidence.map(e=>({label:e.name+'・'+e.position,text:e.text,image:e.image})),
        caution:'牌面呈現可能的發展速度，實際進展還要看兩人的互動。',action:box.action};
    }
    let focus=indices.map(i=>evidence(s,i));
    if(rec) {
      const rows=rec.rows;
      const newLove=title==='時間與進展' && /下一段|桃花|脫單|緣[份分]|遇到|遇見/.test(q);
      if(newLove && !ctx.event)return {title,lead:rows[0].body.split('\n')[0],
        reason:'可以把連結和走向兩張牌放在一起看，思考什麼樣的互動能延續下去。',
        focus,caution:'還沒遇見特定對象時，牌面無法說明某個人現在的心意。',action:rows.at(-1).body.split('\n')[0],report:true};
      return {title:ctx.label,lead:rows[0].body.split('\n')[0],reason:rows[2].body.split('\n')[0],
        focus,caution:rows[4].body.split('\n')[0],action:rows.at(-1).body.split('\n')[0],report:true};
    }

    const topic=(topics[cat]||[]).find(([re])=>re.test(q));
    const detail=(circumstances[cat]||[]).find(([re])=>re.test(q));
    let [lead,action]=fallback[cat]||fallback.general;
    if(plan) {
      const headline=typeof PlainReading!=='undefined' && PlainReading.headline(sub);
      lead=headline || plan.primaryAnswer;
      if(plan.action)action=polishSentence(plan.action.split('；這張牌特別要確認')[0]);
    }
    const plain=tarot && typeof PlainReading!=='undefined' && s.spread==='three-issue' &&
      (cat==='general' && (!sub||sub==='priority-focus') || cat==='career' && (!sub||sub==='career-timing')) && PlainReading.current();
    if(plain) ({lead,action,focus}=plain);
    if(goal && !plain) { lead=goal.lead; action=goal.step; }
    if(!goal && !plain && sub==='career-timing')lead='先想清楚最想改變的工作條件，再決定何時採取行動。';
    if(topic && (!goal||/面試結果|面試後|錄取|通知/.test(q))) {
      if(!plan && !plain || goal) lead=topic[1];
      action=topic[2];
    }
    if(detail) action=detail[1];
    const shown=indices.map(i=>s.drawn[i]);
    const obstacle=shown.find(d=>posRole(d.pos.zh)==='obstacle');
    const check=obstacle||shown.find(d=>questionCardFacets(d,cat).constraint);
    const anchor=check||shown.find(d=>posRole(d.pos.zh)==='present')||shown[0];
    const point=label(anchor);
    const concern=questionCardFacets(anchor,cat);
    const condition=({study:concern.learning,wealth:concern.money,health:concern.daily,family:concern.family,love:concern.relationship,social:concern.relationship})[cat]||concern.gate;
    const symbol=cardKw(anchor,tarot,1);
    let reason=grand?'大牌陣會用到全部 36 張牌。這裡只看代表牌「'+s.drawn.find(d=>d.card.n===s.gtSig)?.card.nameZh+'」旁邊的牌。':
      obstacle?'「'+point+'」代表「'+symbol+'」。它在'+obstacle.pos.zh+'的位置，值得看看這一點是否讓事情更難推進。':
      '「'+point+'」象徵「'+symbol+'」，可以對照下面的'+anchor.pos.zh+'來看。';
    let caution=({health:'牌面只供反思生活習慣，有不適請向醫療人員求助。',wealth:'牌面不能預測收益或取代專業財務評估。',
      love:'對方的感受要由本人表達，別把一個訊號當成承諾。',social:'只憑一次互動，很難確定對方的想法。'})[cat] ||
      (check?'如果這個困難仍在，先處理它，再增加投入。':'先小規模試一次，再用實際結果決定要不要繼續。');
    if(['industry-fit','major-fit','opportunity-source'].includes(sub)){
      const examples=focus[0].text.replace(/。$/,'');
      lead=sub==='major-fit'?'可以先試一門「'+examples+'」相關的課，看看自己喜不喜歡實作。':
        sub==='industry-fit'?'可以從「'+examples+'」這類職務開始比較，先看每天實際要做什麼。':
        '先找出誰需要你提供的服務，再用一次小額試做確認付費意願。';
      reason='下面是依照每張牌代表的能力，整理出的探索方向。';
      caution='先對照你的興趣和做過的事，符合的部分才值得深入。';
    }
    if(sub==='partner-profile'||sub==='meet-scene'){
      const portrait=sub==='partner-profile';
      const field=portrait?'appearance':'scene';
      const clues=indices.filter(i=>questionCardFacets(s.drawn[i],cat)[field]);
      if(clues.length)focus=clues.map(i=>evidence(s,i));
      reason=portrait?'這些是從牌面意象聯想到的外在特徵。':'這些場景可以用來想想，你平常在哪裡有機會認識新朋友。';
      caution=portrait?'外表不能用來判斷個性或認定某個人就是未來伴侶。':'實際相遇的地點和時間仍有變數。';
    }
    let direct=false;
    const externalDate=(cat==='career' && /面試|錄取|通知/.test(q))||(cat==='study' && /成績|放榜|公布/.test(q));
    if(title==='時間與進展' && (!sub||externalDate)) {
      const when=timing(cat,q,relevant);
      lead=when+(when==='牌面看不出確切日期。'?lead:'');
      if(cat==='study' && /成績|放榜|公布/.test(q))action='查詢官方簡章的放榜日與查詢方式，設好提醒。';
      if(cat==='career' && /面試|錄取|通知/.test(q))action=topics.career[0][2];
    } else if(!sub && title==='可能的原因') {
      lead='一個值得檢查的原因，來自「'+point+'」的提醒。'+polishSentence(condition.split('；')[0]);
      reason='回想最近一次不順利的經過，看看這個情況當時有沒有發生。';
    } else if(!sub && title==='機會與條件' && !binary.test(q)) {
      lead=(check?'還有一個條件需要處理。':'目前有可以嘗試的空間。')+lead;
    }
    if((s.spread==='yesno'||(!sub && binary.test(q))) && title!=='時間與進展' && title!=='對方的回應') {
      direct=true;
      if(cat==='health'||cat==='wealth') {
        lead='這件事不適合用牌面決定。'+lead;
      } else if(s.spread==='yesno'){
        const verdict=yesNoVerdict(s.drawn);
        lead=verdict.label+'。'+(verdict.block>verdict.support?'先別急著答應，釐清最大的阻力再做決定。':lead);
        reason='三張牌中有 '+verdict.support+' 張支持、'+verdict.block+' 張提示阻力。正位也可能代表困難。';
      } else {
        lead=(check?'目前條件不足，先看看「'+point+'」提醒的困難。':'目前偏向可以探索，還需要實際回應。')+lead;
      }
    }
    if(title==='時間與進展' && externalDate) {
      if(cat==='career' && /面試|錄取|通知/.test(q)){
        reason='公司可能還在面試其他人或等內部核准。牌面只能提醒你等待時要留意什麼。';
        caution='收到正式錄取通知前，可以繼續安排其他面試。';
      }
      if(cat==='study' && /成績|放榜|公布/.test(q)) {
        reason='考試單位決定公布時間。這組牌可以幫你安排等待期間要做的事。';
        caution='若公告延後，以最新通知為準。';
      }
    }
    if(s.spread==='yesno' && title!=='時間與進展' && !detail && /(?:接受|接下|答應).{0,6}(?:工作|職缺)|錄取|聘書|offer/i.test(q)) {
      caution='口頭承諾可能和聘書不同，請以書面條件為準。';
      action='把薪資、工時和試用期條件逐項對照聘書，先向人資確認差異最大的一項。';
    }
    return {title,lead,reason,focus,caution,action,direct};
  }

  function text(g) {
    return [(g.direct?'直接回答：':'')+g.lead,g.reason,...g.focus.map(e=>'【'+e.label+'】'+e.text),
      g.caution && '留意　'+g.caution,'下一步　'+g.action].filter(Boolean).join('\n');
  }
  return {build,text,positions};
})();
