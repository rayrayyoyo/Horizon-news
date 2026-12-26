(function () {
  'use strict';

  var SCORE_RE = /⭐️\s*(\d+(?:\.\d+)?)\/10/;
  var STORAGE_READ_KEY = 'horizon-read-v1';
  var STORAGE_CLIP_KEY = 'horizon-clippings-v1';

  /* ========================================================================
     1. Curated Taiwan News Plain-Language Glossary (100% +0 RPD offline)
     ======================================================================== */
  var GLOSSARY = {
    'CPI': '消費者物價指數，用來衡量民生消費品漲價速度，是觀察通貨膨脹的核心指標。',
    'Fed': '美國聯邦準備理事會（美國央行），決定美元利率升降，牽動全球股市與匯率。',
    '聯準會': '美國的中央銀行（Fed），掌握美元基準利率，直接影響全球資金流向與房貸利率。',
    '殖利率': '買進債券或高股息股票時，實際每年可領到的利息報酬率。',
    'ETF': '指數股票型基金，像買一籃子股票一樣分散風險，可直接在股票市場買賣。',
    'CoWoS': '台積電的先進封裝技術，能把高階 AI 晶片與高速記憶體緊密整合，是 AI 伺服器關鍵產能。',
    '2 奈米': '目前最頂尖的晶片微縮製程世代，電晶體更小、效能更強且更省電。',
    '先進製程': '指 7 奈米以下的高階半導體製造技術，主要用於手機旗艦晶片與 AI 運算。',
    '半導體': '介於導體與絕緣體間的材料，是製作電腦、手機、電動車與 AI 晶片的基礎。',
    'AI Agent': '能自主規劃步驟、呼叫工具幫人把任務做到完的「AI 智慧代理人」，不只陪聊天。',
    'LLM': '大型語言模型，像 Gemini、GPT 這類讀過海量文字、能理解並生成文章的 AI 核心。',
    '推論': 'AI 模型訓練完成後，實際上線回答問題、產出摘要或翻譯的運算過程。',
    '開源': '開放原始碼，軟體作者公開程式底層讓大家免費檢視、使用與共同改良，透明度高。',
    '量化': '在 AI 領域指壓縮模型數字精度的技術，讓大型 AI 能更省記憶體地在手機或電腦離線跑。',
    '邊緣運算': '把資料運算直接留在手機、汽車或工廠設備端完成，不必全部上傳雲端，反應更快更隱私。',
    'RAG': '檢索增強生成，讓 AI 回答前先去查指定資料庫或最新文件，減少胡言亂語。',
    '覆議': '行政院認為立法院通過的法案窒礙難行時，依憲法提請立法院重新表決的程序。',
    '總預算': '中央政府一整年的收入與支出計畫書，需經立法院審議通過才能動支。',
    '總決算': '政府年度結束後對實際收支的最終帳本，由審計部查核並向立法院報告。',
    '黨團協商': '立法院各政黨代表針對爭議法案先行溝通妥協的機制，常決定法案最終條文。',
    '假釋': '受刑人服刑達一定比例且表現良好，經審查獲准提前出獄並接受保護管束的制度。',
    '食藥署': '衛生福利部食品藥物管理署（TFDA），負責台灣食品、藥品與醫療器材的安全把關。',
    '瘦瘦針': '原用於治療糖尿病的 GLP-1 類注射藥物，因可抑制食慾減重而熱門，屬醫師處方用藥。',
    '碳費': '政府針對大型排碳企業徵收的費用，用來推動企業減碳與淨零轉型。',
    '關稅': '商品跨越國境進出口時海關課徵的稅金，調高關稅常會讓進口商品變貴、影響供應鏈。',
    '通膨': '通貨膨脹的簡稱，指整體物價持續上漲、同樣的錢能買到的東西變少。',
    '降息': '央行調降基準利率，讓借錢成本變低，通常有助刺激經濟與股市，但定存利息會減少。',
    '升息': '央行調高基準利率以壓抑通膨，定存利息會增加，但房貸與企業借款成本也會變高。',
    '外資': '來自台灣以外的國際投資機構資金，買賣動向對台股權值股與新台幣匯率影響很大。',
    '權值股': '市值龐大、占大盤指數權重很高的龍頭股（如台積電、鴻海、聯發科），漲跌會直接牽動大盤。',
    '匯率': '兩種貨幣之間的兌換比例（如 1 美元換多少新台幣），影響出口商獲利與出國換匯成本。',
    'GDP': '國內生產毛額，衡量一個國家在一段期間內生產的所有商品與服務總值，代表經濟規模。',
    '出口管制': '政府基於國安考量限制特定高科技產品或晶片賣往特定國家的貿易規範。',
    '單線雙向': '鐵路其中一條軌道因事故暫時封閉，雙方向列車輪流共用另一條軌道通行的應變方式。',
    '視神經': '連接眼球與大腦負責傳遞視覺訊號的神經，受損可能影響視力，需由眼科醫師檢查。',
    '電子皮膚': '柔軟可彎曲、內含感測器的薄膜材料，貼在皮膚上可偵測壓力或動作，用於醫療與機器人。',
    '穩市機制': '金融監管機關為防止股市劇烈崩跌而啟動的護盤、流動性支援或政策穩定措施。',
    '證監會': '中國證券監督管理委員會，主管中國股票與期貨市場監理的官方機構。',
    '地緣政治': '各國因地理位置、軍事安全、資源與戰略利益產生的互動與角力。',
    '供應鏈': '產品從原料開採、零件製造、組裝到送到消費者手中的整條上下游合作網絡。',
    '資安': '資訊安全的簡稱，保護電腦、手機、帳號與個人資料不被駭客竊取或詐騙利用。',
    'API': '應用程式介面，不同軟體或網站之間互相交換資料與呼叫功能的標準橋樑。',
    'Rust': '以高安全性與高效能著稱的現代程式語言，常用來打造瀏覽器引擎、系統與快速開發工具。'
  };

  /* ========================================================================
     2. Utility Helpers
     ======================================================================== */
  var toastTimer = null;
  function showToast(message) {
    var el = document.getElementById('hz-toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg || '已複製到剪貼簿');
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg || '已複製到剪貼簿');
    } catch (e) {
      showToast('無法自動複製，請手動選取');
    }
    document.body.removeChild(ta);
  }

  function scoreTier(score) {
    if (score >= 9) return 'high';
    if (score >= 7) return 'good';
    if (score >= 5) return 'mid';
    return 'low';
  }

  function categoryIcon(name) {
    if (/政治|兩岸|外交|國會|立院|Politics/i.test(name)) return '🏛️';
    if (/台灣|臺灣|國際|焦點|Taiwan|World/i.test(name)) return '🌏';
    if (/AI|科技|Tech/i.test(name)) return '🤖';
    if (/財經|投資|金融|Finance/i.test(name)) return '📈';
    if (/開發|開源|程式|Dev|GitHub/i.test(name)) return '💻';
    return '📰';
  }

  function categoryThemeKey(name) {
    if (/政治|兩岸|外交|國會|立院|Politics/i.test(name)) return 'politics';
    if (/台灣|臺灣|國際|焦點|Taiwan|World/i.test(name)) return 'tw';
    if (/AI|科技|Tech/i.test(name)) return 'tech';
    if (/財經|投資|金融|Finance/i.test(name)) return 'finance';
    if (/開發|開源|程式|Dev|GitHub/i.test(name)) return 'dev';
    return 'other';
  }

  function normalizeCatKey(value) {
    return (value || '').replace(/\s+/g, '').replace(/臺/g, '台');
  }

  function inferLifeBadges(text, catTheme) {
    var badges = [];
    if (/股市|台股|股價|營收|ETF|匯率|升息|降息|通膨|房價|油價|燃料|關稅|投資|外資|預算|薪資|物價/.test(text)) {
      badges.push({ icon: '💰', label: '影響荷包' });
    }
    if (/健康|醫療|醫院|藥物|藥證|食藥署|食安|疾病|視神經|疫苗|長輩|心血管|衛生|飲食|寒流|低溫|保暖/.test(text)) {
      badges.push({ icon: '🏥', label: '健康民生' });
    }
    if (/台鐵|臺鐵|高鐵|捷運|航班|交通|旅遊|出軌|氣象|颱風|地震|豪雨|特報/.test(text)) {
      badges.push({ icon: '🚆', label: '交通天氣' });
    }
    if (/立法院|行政院|法案|修法|總統|兩岸|外交|管制|新制|公佈|宣佈|宣布|政策|證監會|協商/.test(text)) {
      badges.push({ icon: '📜', label: '政策動向' });
    }
    if (/資安|駭客|詐騙|個資|隱私|漏洞/.test(text)) {
      badges.push({ icon: '🛡️', label: '資安提醒' });
    }
    if (badges.length === 0 && (catTheme === 'tech' || catTheme === 'dev')) {
      badges.push({ icon: '⚡', label: '前沿趨勢' });
    }
    return badges.slice(0, 2);
  }

  function extractPullStat(text) {
    if (!text) return null;
    // Strip dates like 2026年12月26日, 12月26日, ratings like 9.0/10, and times
    var cleaned = text
      .replace(/20\d{2}\s*年(\s*\d{1,2}\s*月)?(\s*\d{1,2}\s*日)?/g, ' ')
      .replace(/\d{1,2}\s*月\s*\d{1,2}\s*日/g, ' ')
      .replace(/\d+(?:\.\d+)?\s*\/\s*10/g, ' ')
      .replace(/\d{1,2}:\d{2}/g, ' ');

    var patterns = [
      /([+\-＋－]?\d+(?:\.\d+)?\s*%)/,
      /(\d+(?:,\d{3})*(?:\.\d+)?\s*(?:兆元|億元|萬元|億美元|萬人|萬戶|萬張|縣市|張藥證|檔|奈米|倍|成|度|℃|公里|小時|年))/,
      /(第\s*\d+\s*(?:名|位|波|季|車))/
    ];
    for (var i = 0; i < patterns.length; i++) {
      var m = cleaned.match(patterns[i]);
      if (m && m[1]) {
        var val = m[1].replace(/\s+/g, '');
        if (/^20\d{2}/.test(val)) continue;
        // Extract short context around match
        var idx = cleaned.indexOf(m[1]);
        var ctxStart = Math.max(0, idx - 12);
        var ctxEnd = Math.min(cleaned.length, idx + m[1].length + 14);
        var ctx = cleaned.slice(ctxStart, ctxEnd).replace(/^[，。、；：\s]+|[，。、；：\s]+$/g, '').trim();
        return { value: val, context: ctx };
      }
    }
    return null;
  }

  function cleanSourceText(raw) {
    return (raw || '')
      .replace(/^\s*rss\s*·\s*/i, '🗞️ ')
      .replace(/^\s*github\s*·\s*/i, '🐙 GitHub · ')
      .replace(/^\s*hackernews\s*·\s*/i, '🔥 Hacker News · ')
      .replace(/^\s*hn\s*·\s*/i, '🔥 Hacker News · ')
      .replace(/^\s*google_news\s*·\s*/i, '🗞️ ');
  }

  /* ========================================================================
     3. Seeded Generative Monocle / Swiss Risograph Editorial SVG Cover
     ======================================================================== */
  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makePrng(seed) {
    var s = seed || 1234567;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generateEditorialSvg(dateStr, issueLabel, catTheme) {
    var rand = makePrng(hashSeed((dateStr || '2026-12-26') + ':' + (catTheme || 'tw')));
    var uid = 'riso_' + (hashSeed((dateStr || '') + Math.random()) % 99999);

    var palettes = {
      tw:       ['#9B2C2C', '#2B5B7A', '#C89B54', '#1E4D3B'],
      politics: ['#9B2C2C', '#26231F', '#B7791F', '#3E4C59'],
      tech:     ['#5B4378', '#1E4D3B', '#C89B54', '#2B5B7A'],
      finance:  ['#1E4D3B', '#B7791F', '#9B2C2C', '#26231F'],
      dev:      ['#1E5A47', '#2B5B7A', '#C89B54', '#3E3933']
    };
    var pal = palettes[catTheme] || palettes.tw;
    var sunX = Math.round(140 + rand() * 360);
    var sunY = Math.round(70 + rand() * 90);
    var sunR = Math.round(58 + rand() * 34);
    var archX = Math.round(420 + rand() * 220);
    var hillY1 = Math.round(160 + rand() * 45);
    var hillY2 = Math.round(185 + rand() * 35);
    var stripeOffset = Math.round(40 + rand() * 60);

    return (
      '<svg viewBox="0 0 800 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="每日編輯版畫封面">' +
        '<defs>' +
          '<pattern id="' + uid + '_dots" width="12" height="12" patternUnits="userSpaceOnUse">' +
            '<circle cx="2" cy="2" r="1" fill="#26231F" opacity="0.09"/>' +
          '</pattern>' +
          '<pattern id="' + uid + '_lines" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">' +
            '<line x1="0" y1="0" x2="0" y2="10" stroke="' + pal[1] + '" stroke-width="1.2" opacity="0.16"/>' +
          '</pattern>' +
        '</defs>' +
        '<rect width="800" height="350" fill="#F2ECE0"/>' +
        '<rect width="800" height="350" fill="url(#' + uid + '_dots)"/>' +
        // Architectural vertical rule columns (Swiss grid)
        '<g stroke="#26231F" stroke-opacity="0.1" stroke-width="1">' +
          '<line x1="80" y1="24" x2="80" y2="326"/>' +
          '<line x1="260" y1="24" x2="260" y2="326"/>' +
          '<line x1="540" y1="24" x2="540" y2="326"/>' +
          '<line x1="720" y1="24" x2="720" y2="326"/>' +
          '<line x1="24" y1="' + hillY1 + '" x2="776" y2="' + hillY1 + '"/>' +
        '</g>' +
        // Large sun / risograph disk
        '<circle cx="' + sunX + '" cy="' + sunY + '" r="' + sunR + '" fill="' + pal[0] + '" opacity="0.86"/>' +
        '<circle cx="' + (sunX + 26) + '" cy="' + (sunY + 14) + '" r="' + Math.round(sunR * 0.72) + '" fill="' + pal[2] + '" opacity="0.58"/>' +
        // Overlapping architectural arch
        '<path d="M ' + (archX - 110) + ' 350 L ' + (archX - 110) + ' 150 A 110 110 0 0 1 ' + (archX + 110) + ' 150 L ' + (archX + 110) + ' 350 Z" fill="' + pal[1] + '" opacity="0.82"/>' +
        '<path d="M ' + (archX - 70) + ' 350 L ' + (archX - 70) + ' 195 A 70 70 0 0 1 ' + (archX + 70) + ' 195 L ' + (archX + 70) + ' 350 Z" fill="#FAF7F0" opacity="0.88"/>' +
        '<rect x="' + (archX - 70) + '" y="195" width="140" height="155" fill="url(#' + uid + '_lines)"/>' +
        // Horizon sweep bands
        '<path d="M 0 ' + hillY2 + ' Q 240 ' + (hillY2 - 58) + ' 480 ' + (hillY2 + 12) + ' T 800 ' + (hillY2 - 18) + ' L 800 350 L 0 350 Z" fill="' + pal[3] + '" opacity="0.72"/>' +
        '<path d="M 0 ' + (hillY2 + 48) + ' Q 320 ' + (hillY2 + 12) + ' 620 ' + (hillY2 + 64) + ' T 800 ' + (hillY2 + 34) + ' L 800 350 L 0 350 Z" fill="#26231F" opacity="0.24"/>' +
        // Editorial registration frame & issue stamp
        '<rect x="20" y="20" width="760" height="310" fill="none" stroke="#26231F" stroke-opacity="0.22" stroke-width="1"/>' +
        '<line x1="' + stripeOffset + '" y1="42" x2="' + (stripeOffset + 72) + '" y2="42" stroke="' + pal[0] + '" stroke-width="3"/>' +
        '<text x="42" y="306" font-family="ui-monospace, monospace" font-size="13" font-weight="700" letter-spacing="3" fill="#FAF7F0" opacity="0.92">HORIZON EDITION · ' + (issueLabel || dateStr || '') + '</text>' +
      '</svg>'
    );
  }

  /* ========================================================================
     4. Shared Post HTML Parser (used by Homepage, Briefing & Search Index)
     ======================================================================== */
  function parseBriefingHtml(htmlString) {
    var box = document.createElement('div');
    box.innerHTML = htmlString || '';
    var children = Array.prototype.slice.call(box.children);
    var categories = [];
    var allItems = [];
    var i = 0;

    while (i < children.length) {
      var el = children[i];
      if (el.tagName === 'H2') {
        var catName = el.textContent.trim();
        var catIcon = categoryIcon(catName);
        var catTheme = categoryThemeKey(catName);
        var items = [];
        var pendingAnchor = null;
        var cur = null;
        var j = i + 1;

        function pushCur() {
          if (!cur) return;
          cur.lifeBadges = inferLifeBadges(cur.title + ' ' + cur.summary + ' ' + cur.insights.join(' '), catTheme);
          cur.pullStat = extractPullStat(cur.title + ' ' + cur.summary + ' ' + cur.insights.join(' '));
          items.push(cur);
          allItems.push(cur);
          cur = null;
        }

        while (j < children.length && children[j].tagName !== 'H2') {
          var node = children[j];
          var anchorId = getAnchorId(node);
          if (anchorId) {
            pushCur();
            pendingAnchor = anchorId;
          } else if (node.tagName === 'H3') {
            pushCur();
            var rawH3 = node.innerHTML;
            var sm = rawH3.match(SCORE_RE);
            var score = sm ? parseFloat(sm[1]) : null;
            var scoreText = sm ? sm[1] : null;
            var linkEl = node.querySelector('a');
            var cleanTitle = node.textContent.replace(SCORE_RE, '').trim();
            cur = {
              id: pendingAnchor || ('item-' + categories.length + '-' + items.length),
              category: catName,
              catIcon: catIcon,
              catTheme: catTheme,
              title: cleanTitle,
              url: linkEl ? linkEl.getAttribute('href') : '',
              score: score,
              scoreText: scoreText,
              summary: '',
              source: '',
              insights: [],
              tags: []
            };
            pendingAnchor = null;
          } else if (cur && node.tagName === 'P') {
            var txt = node.textContent.trim();
            if (/^(Tags|標籤|标签|الوسوم)\s*:/.test(txt)) {
              node.querySelectorAll('code').forEach(function (c) {
                var t = c.textContent.trim();
                if (t) cur.tags.push(t);
              });
            } else if (/^(rss|reddit|github|hackernews|hn|telegram|google_news|gdelt|twitter|openbb)\s*·/i.test(txt)) {
              cur.source = cleanSourceText(txt);
            } else if (node.firstElementChild && node.firstElementChild.tagName === 'STRONG' && /^「.+」/.test(node.firstElementChild.textContent.trim())) {
              cur.insights.push(txt);
            } else if (!cur.summary && txt) {
              cur.summary = txt;
            }
          }
          j += 1;
        }
        pushCur();
        if (items.length > 0) {
          categories.push({ name: catName, icon: catIcon, theme: catTheme, items: items });
        }
        i = j;
      } else {
        i += 1;
      }
    }
    return { categories: categories, items: allItems };
  }

  function getAnchorId(el) {
    if (!el) return null;
    if (el.tagName === 'A' && el.id && !el.textContent.trim()) return el.id;
    if (
      el.tagName === 'P' &&
      el.children.length === 1 &&
      el.firstElementChild.tagName === 'A' &&
      el.firstElementChild.id &&
      !el.textContent.trim()
    ) {
      return el.firstElementChild.id;
    }
    return null;
  }

  /* ========================================================================
     5. Date, Native Lunar Calendar, Greeting & Reading Preferences Engine
     ======================================================================== */
  var PERSONA_META = {
    family:   { ico: '🏡', label: '家庭全覽', theme: 'paper', font: 'md', density: 'magazine', rate: 1.0 },
    elder:    { ico: '👴', label: '爸媽長輩版', theme: 'sepia', font: 'xl', density: 'magazine', rate: 0.85 },
    commuter: { ico: '💼', label: '通勤速讀版', theme: 'paper', font: 'md', density: 'espresso', rate: 1.15 },
    geek:     { ico: '👩‍💻', label: '極客版', theme: 'dark',  font: 'md', density: 'magazine', rate: 1.1 }
  };

  function setupMastheadPulse() {
    var now = new Date();
    var dateEl = document.getElementById('hz-date-display');
    var lunarEl = document.getElementById('hz-lunar-display');
    var greetEl = document.getElementById('hz-greeting-display');

    if (dateEl) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('zh-TW', {
          year: 'numeric', month: 'long', day: 'numeric', weekday: 'short'
        }).format(now);
      } catch (e) {
        dateEl.textContent = now.toISOString().slice(0, 10);
      }
    }

    if (lunarEl) {
      try {
        var lunarStr = new Intl.DateTimeFormat('zh-TW-u-ca-chinese', {
          month: 'long', day: 'numeric'
        }).format(now);
        lunarEl.textContent = '農曆 ' + lunarStr;
      } catch (e) {
        lunarEl.hidden = true;
      }
    }

    if (greetEl) {
      var h = now.getHours();
      if (h < 5) greetEl.textContent = '夜深了，明早 06:15 見';
      else if (h < 11) greetEl.textContent = '早安，趁咖啡還熱翻翻今早大事';
      else if (h < 14) greetEl.textContent = '午安，午休快速掌握今日焦點';
      else if (h < 18) greetEl.textContent = '下午好，喝口茶看重點整理';
      else greetEl.textContent = '晚安，一起回顧今天的重要新聞';
    }
  }

  function applyStateSync() {
    var root = document.documentElement;
    var theme = root.getAttribute('data-theme') || 'paper';
    var font = root.getAttribute('data-font') || 'md';
    var density = root.getAttribute('data-density') || 'magazine';
    var persona = root.getAttribute('data-persona') || 'family';
    var meta = PERSONA_META[persona] || PERSONA_META.family;

    var icoEl = document.getElementById('persona-active-ico');
    var lblEl = document.getElementById('persona-active-label');
    if (icoEl) icoEl.textContent = meta.ico;
    if (lblEl) lblEl.textContent = meta.label;

    document.querySelectorAll('[data-set-theme]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-set-theme') === theme);
    });
    document.querySelectorAll('[data-set-font]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-set-font') === font);
    });
    document.querySelectorAll('[data-set-density]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-set-density') === density);
    });
    document.querySelectorAll('[data-set-persona]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-set-persona') === persona);
    });

    document.dispatchEvent(new CustomEvent('horizon:statechange', {
      detail: { theme: theme, font: font, density: density, persona: persona }
    }));
  }

  function setPersona(personaKey, silent) {
    var meta = PERSONA_META[personaKey] || PERSONA_META.family;
    var root = document.documentElement;
    root.setAttribute('data-persona', personaKey);
    root.setAttribute('data-theme', meta.theme);
    root.setAttribute('data-font', meta.font);
    root.setAttribute('data-density', meta.density);
    try {
      localStorage.setItem('horizon-persona', personaKey);
      localStorage.setItem('horizon-theme', meta.theme);
      localStorage.setItem('horizon-font', meta.font);
      localStorage.setItem('horizon-density', meta.density);
    } catch (e) {}
    applyStateSync();
    if (!silent) showToast('已切換為「' + meta.ico + ' ' + meta.label + '」');
  }

  function setupToolbarMenus() {
    var root = document.documentElement;
    var personaBtn = document.getElementById('btn-persona-menu');
    var personaPop = document.getElementById('popover-persona');
    var prefsBtn = document.getElementById('btn-reading-prefs');
    var prefsPop = document.getElementById('popover-prefs');

    function closeAllPopovers() {
      if (personaPop) personaPop.hidden = true;
      if (prefsPop) prefsPop.hidden = true;
      if (personaBtn) personaBtn.setAttribute('aria-expanded', 'false');
      if (prefsBtn) prefsBtn.setAttribute('aria-expanded', 'false');
    }

    if (personaBtn && personaPop) {
      personaBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = personaPop.hidden;
        closeAllPopovers();
        personaPop.hidden = !open;
        personaBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    if (prefsBtn && prefsPop) {
      prefsBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = prefsPop.hidden;
        closeAllPopovers();
        prefsPop.hidden = !open;
        prefsBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.tool-menu-wrap')) closeAllPopovers();
    });

    document.querySelectorAll('[data-close-popover]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        closeAllPopovers();
      });
    });

    document.querySelectorAll('[data-set-persona]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setPersona(btn.getAttribute('data-set-persona'), false);
        closeAllPopovers();
      });
    });

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-set-theme');
        root.setAttribute('data-theme', val);
        try { localStorage.setItem('horizon-theme', val); } catch (e) {}
        applyStateSync();
      });
    });

    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-set-font');
        root.setAttribute('data-font', val);
        try { localStorage.setItem('horizon-font', val); } catch (e) {}
        applyStateSync();
      });
    });

    document.querySelectorAll('[data-set-density]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-set-density');
        root.setAttribute('data-density', val);
        try { localStorage.setItem('horizon-density', val); } catch (e) {}
        applyStateSync();
      });
    });

    var elderLinkBtn = document.getElementById('btn-copy-elder-link');
    if (elderLinkBtn) {
      elderLinkBtn.addEventListener('click', function () {
        var homeMeta = document.querySelector('meta[name="horizon-home-url"]');
        var homePath = (homeMeta && homeMeta.getAttribute('content')) || '/';
        var fullUrl = window.location.origin + homePath + '?persona=elder';
        copyText(fullUrl, '已複製爸媽長輩版專屬網址，可直接貼給 LINE！');
        closeAllPopovers();
      });
    }

    // Modal close wiring
    document.querySelectorAll('[data-close-modal]').forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-close-modal');
        var modal = document.getElementById(id);
        if (modal) modal.hidden = true;
      });
    });

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchModal('');
      } else if (e.key === 'Escape') {
        closeAllPopovers();
        hideGlossaryTip();
        ['hz-search-modal', 'hz-clippings-modal', 'hz-poster-modal'].forEach(function (id) {
          var m = document.getElementById(id);
          if (m) m.hidden = true;
        });
      }
    });

    // Reading progress & Back-to-top on post pages
    var progressBar = document.getElementById('reading-progress');
    if (progressBar && document.body.classList.contains('is-post')) {
      var backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'back-to-top';
      backBtn.setAttribute('aria-label', '回到頂端');
      backBtn.textContent = '↑';
      backBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.body.appendChild(backBtn);

      var onScroll = function () {
        var doc = document.documentElement;
        var st = window.scrollY || doc.scrollTop || 0;
        var max = Math.max(1, doc.scrollHeight - window.innerHeight);
        progressBar.style.width = Math.min(100, Math.max(0, (st / max) * 100)).toFixed(1) + '%';
        backBtn.classList.toggle('visible', st > 420);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      onScroll();
    }

    applyStateSync();
  }

  /* ========================================================================
     6. Read State & Cross-Issue Family Clippings (localStorage)
     ======================================================================== */
  function loadReadMap() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_READ_KEY) || '{}');
      // Prune entries older than 45 days
      var cutoff = Date.now() - 45 * 86400 * 1000;
      var changed = false;
      Object.keys(raw).forEach(function (k) {
        if (raw[k] && raw[k] < cutoff) { delete raw[k]; changed = true; }
      });
      if (changed) localStorage.setItem(STORAGE_READ_KEY, JSON.stringify(raw));
      return raw;
    } catch (e) { return {}; }
  }

  function toggleReadKey(key) {
    var map = loadReadMap();
    if (map[key]) delete map[key];
    else map[key] = Date.now();
    try { localStorage.setItem(STORAGE_READ_KEY, JSON.stringify(map)); } catch (e) {}
    return !!map[key];
  }

  function loadClippings() {
    try {
      var arr = JSON.parse(localStorage.getItem(STORAGE_CLIP_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveClippings(arr) {
    try { localStorage.setItem(STORAGE_CLIP_KEY, JSON.stringify(arr.slice(0, 80))); } catch (e) {}
    syncClippingsBadge();
  }

  function isClipped(key) {
    return loadClippings().some(function (c) { return c.key === key; });
  }

  function toggleClipping(entry) {
    var list = loadClippings();
    var idx = list.findIndex(function (c) { return c.key === entry.key; });
    var saved;
    if (idx >= 0) {
      list.splice(idx, 1);
      saved = false;
      showToast('已從家庭剪報夾移除');
    } else {
      list.unshift(entry);
      saved = true;
      showToast('⭐ 已加入家庭剪報夾');
    }
    saveClippings(list);
    return saved;
  }

  function syncClippingsBadge() {
    var badge = document.getElementById('clippings-count');
    if (!badge) return;
    var count = loadClippings().length;
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }

  function renderClippingsModal() {
    var listEl = document.getElementById('hz-clippings-list');
    if (!listEl) return;
    var list = loadClippings();
    if (list.length === 0) {
      listEl.innerHTML = '<p style="color:var(--hz-text-muted);font-size:0.88rem;margin:0.5rem 0;">尚未收藏任何剪報。閱讀簡報時點選卡片底部的「⭐ 收藏」，就能把想留給家人看的新聞集中放在這裡！</p>';
      return;
    }
    listEl.innerHTML = '';
    list.forEach(function (item) {
      var row = document.createElement('div');
      row.className = 'clipping-row';
      row.innerHTML =
        '<div class="clipping-top">' +
          '<span>' + escapeHtml(item.date || '') + ' · ' + escapeHtml(item.category || '') + '</span>' +
          '<button type="button" class="clipping-remove">移除</button>' +
        '</div>' +
        '<a class="clipping-link" href="' + escapeAttr(item.href || '#') + '">' + escapeHtml(item.title || '') + '</a>';
      row.querySelector('.clipping-remove').addEventListener('click', function () {
        toggleClipping(item);
        renderClippingsModal();
        document.querySelectorAll('[data-clip-key]').forEach(function (btn) {
          if (btn.getAttribute('data-clip-key') === item.key) btn.classList.remove('active');
        });
      });
      listEl.appendChild(row);
    });
  }

  function setupClippingsDrawer() {
    syncClippingsBadge();
    var openBtn = document.getElementById('btn-open-clippings');
    var modal = document.getElementById('hz-clippings-modal');
    if (openBtn && modal) {
      openBtn.addEventListener('click', function () {
        renderClippingsModal();
        modal.hidden = false;
      });
    }
    var exportBtn = document.getElementById('btn-export-clippings');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        var list = loadClippings();
        if (!list.length) { showToast('剪報夾目前是空的'); return; }
        var lines = ['⭐ Horizon 家庭精選剪報收藏', ''];
        list.forEach(function (item, idx) {
          var fullLink = item.href && item.href.indexOf('http') === 0 ? item.href : (window.location.origin + (item.href || ''));
          lines.push((idx + 1) + '. 【' + (item.category || '新聞') + '】' + item.title);
          lines.push('   👉 ' + fullLink);
        });
        copyText(lines.join('\n'), '已複製剪報清單，可直接貼給家人！');
      });
    }
    var clearBtn = document.getElementById('btn-clear-clippings');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!loadClippings().length) return;
        saveClippings([]);
        renderClippingsModal();
        document.querySelectorAll('[data-clip-key]').forEach(function (b) { b.classList.remove('active'); });
        showToast('已清空所有收藏剪報');
      });
    }
  }

  /* ========================================================================
     7. LINE Share Text & 1080x1350 Canvas 2D Editorial PNG Share Card
     ======================================================================== */
  var activePosterData = null;

  function buildLineShareText(data) {
    var parts = [
      '📰 【每日新聞簡報｜' + (data.date || '今日焦點') + '】',
      '【' + data.category + '】' + data.title,
      '',
      data.summary || ''
    ];
    if (data.insight) {
      parts.push('', '💡 ' + data.insight);
    }
    if (data.shareUrl) {
      parts.push('', '👉 完整閱讀：' + data.shareUrl);
    }
    return parts.join('\n').trim();
  }

  function wrapCanvasText(ctx, text, maxWidth, maxLines) {
    var chars = Array.from(text || '');
    var lines = [];
    var current = '';
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (ch === '\n') {
        lines.push(current);
        current = '';
        if (lines.length >= maxLines) break;
        continue;
      }
      var test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
        if (lines.length >= maxLines) {
          lines[lines.length - 1] = lines[lines.length - 1].slice(0, -1) + '…';
          return lines;
        }
      } else {
        current = test;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);
    return lines;
  }

  function drawEditorialPoster(canvas, data) {
    var ctx = canvas.getContext('2d');
    var W = canvas.width;  // 1080
    var H = canvas.height; // 1350

    // Warm newsprint background
    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(0, 0, W, H);

    // Subtle dot paper grain
    ctx.fillStyle = 'rgba(38, 35, 31, 0.035)';
    for (var gx = 36; gx < W - 36; gx += 24) {
      for (var gy = 36; gy < H - 36; gy += 24) {
        ctx.fillRect(gx, gy, 2, 2);
      }
    }

    // Outer double hairline editorial frame
    ctx.strokeStyle = '#26231F';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = 'rgba(38, 35, 31, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(58, 58, W - 116, H - 116);

    // Masthead top bar
    var M = 96;
    ctx.fillStyle = '#9B2C2C';
    ctx.fillRect(M, 96, 46, 46);
    ctx.fillStyle = '#FAF7F0';
    ctx.font = '700 30px Georgia, "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('H', M + 23, 130);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1C1917';
    ctx.font = '700 28px "Noto Serif TC", "PingFang TC", "Microsoft JhengHei", serif';
    ctx.fillText('每日新聞簡報', M + 62, 119);
    ctx.fillStyle = '#6E655B';
    ctx.font = '600 16px ui-monospace, monospace';
    ctx.fillText('HORIZON FAMILY DAILY', M + 62, 141);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#9B2C2C';
    ctx.font = '700 20px ui-monospace, monospace';
    ctx.fillText((data.date || '') + (data.issue ? ' · NO.' + data.issue : ''), W - M, 128);

    // Masthead horizontal double rule
    ctx.textAlign = 'left';
    ctx.strokeStyle = '#26231F';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(M, 168); ctx.lineTo(W - M, 168); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(M, 175); ctx.lineTo(W - M, 175); ctx.stroke();

    // Category Kicker & Score
    var y = 232;
    var catColors = {
      tw: '#2B5B7A', politics: '#9B2C2C', tech: '#5B4378', finance: '#9A6324', dev: '#1E5A47', other: '#57534E'
    };
    var accent = catColors[data.catTheme] || '#9B2C2C';
    ctx.fillStyle = accent;
    ctx.fillRect(M, y - 24, 8, 28);
    ctx.font = '700 24px "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText((data.category || '每日焦點'), M + 22, y);

    if (data.scoreText) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#6E655B';
      ctx.font = '700 20px ui-monospace, monospace';
      ctx.fillText('重要度 ★ ' + data.scoreText + ' / 10', W - M, y);
      ctx.textAlign = 'left';
    }

    // Editorial Serif Headline
    y += 66;
    ctx.fillStyle = '#1C1917';
    ctx.font = '900 46px "Noto Serif TC", "Songti TC", "PMingLiU", Georgia, serif';
    var titleLines = wrapCanvasText(ctx, data.title || '', W - M * 2, 4);
    titleLines.forEach(function (line) {
      ctx.fillText(line, M, y);
      y += 64;
    });

    // Optional Pull-stat callout
    if (data.pullStat && data.pullStat.value) {
      y += 8;
      ctx.fillStyle = '#F2ECE0';
      ctx.fillRect(M, y, W - M * 2, 86);
      ctx.fillStyle = accent;
      ctx.fillRect(M, y, 6, 86);
      ctx.font = '900 38px Georgia, "Noto Serif TC", serif';
      ctx.fillText(data.pullStat.value, M + 28, y + 54);
      var statW = ctx.measureText(data.pullStat.value).width;
      ctx.fillStyle = '#57534E';
      ctx.font = '600 22px "PingFang TC", "Microsoft JhengHei", sans-serif';
      var ctxLine = wrapCanvasText(ctx, data.pullStat.context || '', W - M * 2 - statW - 64, 1)[0] || '';
      ctx.fillText(ctxLine, M + 46 + statW, y + 52);
      y += 118;
    } else {
      y += 12;
      ctx.strokeStyle = '#E3DAC8';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(M + 120, y); ctx.stroke();
      y += 42;
    }

    // Summary Body
    ctx.fillStyle = '#3E3933';
    ctx.font = '500 28px "PingFang TC", "Microsoft JhengHei", sans-serif';
    var sumLines = wrapCanvasText(ctx, data.summary || '', W - M * 2, 6);
    sumLines.forEach(function (line) {
      ctx.fillText(line, M, y);
      y += 48;
    });

    // Insight Quote Box if room allows
    if (data.insight && y < 980) {
      y += 22;
      ctx.font = '500 24px "PingFang TC", "Microsoft JhengHei", sans-serif';
      var insLines = wrapCanvasText(ctx, data.insight, W - M * 2 - 52, 4);
      var boxH = Math.max(100, insLines.length * 40 + 46);
      if (y + boxH < 1180) {
        ctx.fillStyle = '#F2ECE0';
        ctx.fillRect(M, y, W - M * 2, boxH);
        ctx.strokeStyle = '#E3DAC8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(M, y, W - M * 2, boxH);
        ctx.fillStyle = '#1C1917';
        var iy = y + 46;
        insLines.forEach(function (line) {
          ctx.fillText(line, M + 26, iy);
          iy += 40;
        });
      }
    }

    // Footer bar
    ctx.strokeStyle = '#E3DAC8';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(M, H - 156); ctx.lineTo(W - M, H - 156); ctx.stroke();

    ctx.fillStyle = '#6E655B';
    ctx.font = '600 20px "PingFang TC", "Microsoft JhengHei", sans-serif';
    var srcText = (data.source || 'Horizon 家庭每日新聞精選').replace(/[^\u4e00-\u9fffA-Za-z0-9·\s:\-\/]/g, '').trim();
    ctx.fillText(srcText.slice(0, 44), M, H - 114);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#9B2C2C';
    ctx.font = '700 18px ui-monospace, monospace';
    ctx.fillText('rayrayyoyo.github.io/Horizon-news', W - M, H - 114);
    ctx.textAlign = 'left';
  }

  function openPosterModal(data) {
    activePosterData = data;
    var modal = document.getElementById('hz-poster-modal');
    var canvas = document.getElementById('hz-poster-canvas');
    if (!modal || !canvas) return;
    drawEditorialPoster(canvas, data);
    var shareBtn = document.getElementById('btn-poster-share');
    if (shareBtn) {
      shareBtn.hidden = !(navigator.canShare && typeof File === 'function');
    }
    modal.hidden = false;
  }

  function setupPosterModal() {
    var dlBtn = document.getElementById('btn-poster-download');
    var shareBtn = document.getElementById('btn-poster-share');
    var copyBtn = document.getElementById('btn-poster-copy-text');
    var canvas = document.getElementById('hz-poster-canvas');

    if (dlBtn && canvas) {
      dlBtn.addEventListener('click', function () {
        var link = document.createElement('a');
        var d = (activePosterData && activePosterData.date) || 'daily';
        link.download = 'horizon-news-' + d + '.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        showToast('🖼️ 已下載高清早報圖卡！');
      });
    }

    if (shareBtn && canvas) {
      shareBtn.addEventListener('click', function () {
        canvas.toBlob(function (blob) {
          if (!blob) return;
          var file = new File([blob], 'horizon-news.png', { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({
              files: [file],
              title: (activePosterData && activePosterData.title) || '每日新聞簡報'
            }).catch(function () {});
          } else {
            showToast('此瀏覽器不支援直接分享圖檔，請點「下載圖卡」');
          }
        }, 'image/png');
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!activePosterData) return;
        copyText(buildLineShareText(activePosterData), '已複製 LINE 精華摘要！');
      });
    }
  }

  /* ========================================================================
     8. Web Speech API Morning Radio (100% +0 RPD, Taiwan Mandarin voices)
     ======================================================================== */
  var radioState = {
    queue: [],
    index: 0,
    playing: false,
    paused: false,
    rates: [0.85, 1.0, 1.2, 1.4],
    rateIdx: 1,
    voices: [],
    chunks: [],
    chunkIdx: 0
  };

  function pickTaiwanVoices() {
    if (!window.speechSynthesis) return [];
    var all = window.speechSynthesis.getVoices() || [];
    var tw = all.filter(function (v) { return /zh[-_]TW/i.test(v.lang); });
    if (tw.length === 0) {
      tw = all.filter(function (v) { return /^zh/i.test(v.lang); });
    }
    return tw;
  }

  function cleanSpeechText(str) {
    return (str || '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/[#⭐️★↗📰🌏🏛️🤖📈💻💰🏥🚆📜🛡️⚡🔥🐙🗞️💡🍽️🎯]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function splitSpeechChunks(text) {
    var sentences = text.split(/(?<=[。！？；\n])/).map(function (s) { return s.trim(); }).filter(Boolean);
    var chunks = [];
    var buf = '';
    sentences.forEach(function (s) {
      if ((buf + s).length > 110 && buf) {
        chunks.push(buf);
        buf = s;
      } else {
        buf += s;
      }
    });
    if (buf) chunks.push(buf);
    return chunks.length ? chunks : [text];
  }

  function clearSpeakingHighlight() {
    document.querySelectorAll('.news-card.is-speaking').forEach(function (c) {
      c.classList.remove('is-speaking');
    });
  }

  function updateRadioUI() {
    var player = document.getElementById('hz-radio-player');
    var playBtn = document.getElementById('radio-play-pause');
    var statusEl = document.getElementById('radio-status');
    var counterEl = document.getElementById('radio-counter');
    var titleEl = document.getElementById('radio-title');
    var rateEl = document.getElementById('radio-rate');

    if (!player) return;
    var active = radioState.queue.length > 0 && (radioState.playing || radioState.paused);
    player.hidden = !active;
    document.body.classList.toggle('has-player', active);

    if (!active) {
      clearSpeakingHighlight();
      return;
    }
    var cur = radioState.queue[radioState.index];
    if (playBtn) playBtn.textContent = radioState.paused ? '▶' : '⏸';
    if (statusEl) statusEl.textContent = radioState.paused ? '已暫停' : '晨間早報播報中';
    if (counterEl) counterEl.textContent = (radioState.index + 1) + ' / ' + radioState.queue.length;
    if (titleEl && cur) titleEl.textContent = cur.title;
    if (rateEl) rateEl.textContent = radioState.rates[radioState.rateIdx].toFixed(2).replace(/\.00$/, '.0') + 'x';
  }

  function speakCurrentItem() {
    if (!window.speechSynthesis) {
      showToast('此瀏覽器不支援內建語音朗讀功能');
      return;
    }
    window.speechSynthesis.cancel();
    clearSpeakingHighlight();

    var cur = radioState.queue[radioState.index];
    if (!cur) {
      stopRadio();
      showToast('🎧 今日早報播報完畢！');
      return;
    }

    if (cur.cardEl) {
      cur.cardEl.classList.add('is-speaking');
      cur.cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    radioState.voices = pickTaiwanVoices();
    var spoken = cleanSpeechText(
      '第 ' + (radioState.index + 1) + ' 則，' + cur.category + '。' +
      cur.title + '。' + cur.summary +
      (cur.insight ? '。' + cur.insight : '')
    );
    radioState.chunks = splitSpeechChunks(spoken);
    radioState.chunkIdx = 0;
    radioState.playing = true;
    radioState.paused = false;
    updateRadioUI();
    speakNextChunk();
  }

  function speakNextChunk() {
    if (!radioState.playing || radioState.paused) return;
    if (radioState.chunkIdx >= radioState.chunks.length) {
      if (radioState.index < radioState.queue.length - 1) {
        radioState.index += 1;
        speakCurrentItem();
      } else {
        stopRadio();
        showToast('🎧 今日早報已全部播報完畢！');
      }
      return;
    }

    var utt = new SpeechSynthesisUtterance(radioState.chunks[radioState.chunkIdx]);
    utt.lang = 'zh-TW';
    utt.rate = radioState.rates[radioState.rateIdx];
    if (radioState.voices.length > 0) {
      // Alternate voice between items if device has 2+ Taiwan voices
      utt.voice = radioState.voices[radioState.index % radioState.voices.length];
    }
    utt.onend = function () {
      if (!radioState.playing || radioState.paused) return;
      radioState.chunkIdx += 1;
      speakNextChunk();
    };
    utt.onerror = function () {
      if (!radioState.playing) return;
      radioState.chunkIdx += 1;
      speakNextChunk();
    };
    window.speechSynthesis.speak(utt);
  }

  function startRadio(items, startIndex) {
    if (!window.speechSynthesis) {
      showToast('您的瀏覽器不支援語音播報');
      return;
    }
    if (!items || !items.length) {
      showToast('目前沒有可播報的新聞');
      return;
    }
    // Use Elder slower rate automatically when in elder persona
    var persona = document.documentElement.getAttribute('data-persona');
    if (persona === 'elder') radioState.rateIdx = 0;
    radioState.queue = items;
    radioState.index = Math.max(0, Math.min(startIndex || 0, items.length - 1));
    speakCurrentItem();
  }

  function stopRadio() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    radioState.playing = false;
    radioState.paused = false;
    radioState.queue = [];
    updateRadioUI();
  }

  function setupRadioControls() {
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = function () {
        radioState.voices = pickTaiwanVoices();
      };
    }
    var playPause = document.getElementById('radio-play-pause');
    var prevBtn = document.getElementById('radio-prev');
    var nextBtn = document.getElementById('radio-next');
    var rateBtn = document.getElementById('radio-rate');
    var closeBtn = document.getElementById('radio-close');

    if (playPause) {
      playPause.addEventListener('click', function () {
        if (!window.speechSynthesis) return;
        if (radioState.paused) {
          radioState.paused = false;
          window.speechSynthesis.resume();
          updateRadioUI();
        } else {
          radioState.paused = true;
          window.speechSynthesis.pause();
          updateRadioUI();
        }
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (radioState.index > 0) {
          radioState.index -= 1;
          speakCurrentItem();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (radioState.index < radioState.queue.length - 1) {
          radioState.index += 1;
          speakCurrentItem();
        }
      });
    }
    if (rateBtn) {
      rateBtn.addEventListener('click', function () {
        radioState.rateIdx = (radioState.rateIdx + 1) % radioState.rates.length;
        if (radioState.playing && !radioState.paused) {
          speakCurrentItem();
        } else {
          updateRadioUI();
        }
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', stopRadio);
    }
  }

  /* ========================================================================
     9. Plain-Language Glossary Highlighter & Tooltip
     ======================================================================== */
  var GLOSSARY_TERMS = Object.keys(GLOSSARY).sort(function (a, b) { return b.length - a.length; });

  function annotateGlossaryInElement(el) {
    if (!el) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var textNodes = [];
    var n;
    while ((n = walker.nextNode())) {
      if (n.parentElement && n.parentElement.closest('a, code, button, strong')) continue;
      if (n.nodeValue && n.nodeValue.trim().length > 2) textNodes.push(n);
    }
    var seenInCard = {};
    var matchedCount = 0;

    textNodes.forEach(function (node) {
      if (matchedCount >= 4) return; // Keep cards clean, max 4 glossary terms per card
      var text = node.nodeValue;
      var foundTerm = null;
      var foundIdx = -1;
      for (var i = 0; i < GLOSSARY_TERMS.length; i++) {
        var term = GLOSSARY_TERMS[i];
        if (seenInCard[term]) continue;
        var idx = text.indexOf(term);
        if (idx !== -1) {
          foundTerm = term;
          foundIdx = idx;
          break;
        }
      }
      if (!foundTerm) return;
      seenInCard[foundTerm] = true;
      matchedCount += 1;

      var frag = document.createDocumentFragment();
      if (foundIdx > 0) frag.appendChild(document.createTextNode(text.slice(0, foundIdx)));
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hz-term';
      btn.setAttribute('data-term', foundTerm);
      btn.textContent = foundTerm;
      frag.appendChild(btn);
      var rest = text.slice(foundIdx + foundTerm.length);
      if (rest) frag.appendChild(document.createTextNode(rest));
      node.parentNode.replaceChild(frag, node);
    });
  }

  function showGlossaryTip(term, anchorEl) {
    var tip = document.getElementById('hz-glossary-tip');
    var termEl = document.getElementById('glossary-tip-term');
    var defEl = document.getElementById('glossary-tip-def');
    if (!tip || !GLOSSARY[term]) return;
    termEl.textContent = '💡 ' + term + '（白話小字典）';
    defEl.textContent = GLOSSARY[term];
    tip.hidden = false;

    var rect = anchorEl.getBoundingClientRect();
    var top = rect.bottom + 8;
    var left = Math.min(window.innerWidth - 326, Math.max(12, rect.left));
    if (top + 130 > window.innerHeight) {
      top = Math.max(12, rect.top - 120);
    }
    tip.style.top = top + 'px';
    tip.style.left = left + 'px';
  }

  function hideGlossaryTip() {
    var tip = document.getElementById('hz-glossary-tip');
    if (tip) tip.hidden = true;
  }

  function setupGlossaryEvents() {
    document.addEventListener('click', function (e) {
      var termBtn = e.target.closest('.hz-term');
      if (termBtn) {
        e.stopPropagation();
        showGlossaryTip(termBtn.getAttribute('data-term'), termBtn);
        return;
      }
      if (!e.target.closest('#hz-glossary-tip')) {
        hideGlossaryTip();
      }
    });
    var closeBtn = document.getElementById('glossary-tip-close');
    if (closeBtn) closeBtn.addEventListener('click', hideGlossaryTip);
  }

  /* ========================================================================
     10. Lazy Cross-Issue Search & 30-Day Tag Timeline (search-index.json)
     ======================================================================== */
  var searchIndexCache = null;
  var searchIndexPromise = null;

  function fetchSearchIndex() {
    if (searchIndexCache) return Promise.resolve(searchIndexCache);
    if (searchIndexPromise) return searchIndexPromise;
    var meta = document.querySelector('meta[name="horizon-search-url"]');
    var url = (meta && meta.getAttribute('content')) || '/search-index.json';
    searchIndexPromise = fetch(url)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (issues) {
        var parsedIssues = issues.map(function (issue) {
          var parsed = parseBriefingHtml(issue.html || '');
          return {
            issue: issue.issue,
            date: issue.date,
            title: issue.title,
            url: issue.url,
            categories: parsed.categories,
            items: parsed.items
          };
        });
        searchIndexCache = parsedIssues;
        return parsedIssues;
      })
      .catch(function () {
        searchIndexPromise = null;
        return [];
      });
    return searchIndexPromise;
  }

  function renderSearchResults(query, isTagMode) {
    var statusEl = document.getElementById('hz-search-status');
    var resultsEl = document.getElementById('hz-search-results');
    var titleEl = document.getElementById('search-modal-title');
    var clearBtn = document.getElementById('hz-search-clear');
    if (!statusEl || !resultsEl) return;

    var q = (query || '').trim();
    if (clearBtn) clearBtn.hidden = !q;
    if (titleEl) {
      titleEl.textContent = isTagMode && q ? ('📅 話題追蹤時間軸：' + q) : '🔍 跨期新聞搜尋（近 20 期）';
    }

    statusEl.textContent = '載入跨期索引中…';
    fetchSearchIndex().then(function (issues) {
      var qLower = q.toLowerCase().replace(/^#/, '');
      var matches = [];
      issues.forEach(function (iss) {
        iss.items.forEach(function (it) {
          var hay = (it.title + ' ' + it.summary + ' ' + it.category + ' ' + it.tags.join(' ')).toLowerCase();
          if (!qLower || hay.indexOf(qLower) !== -1) {
            matches.push({ issue: iss, item: it });
          }
        });
      });

      if (!qLower) {
        statusEl.textContent = '已索引最近 ' + issues.length + ' 期共 ' + matches.length + ' 則焦點；輸入關鍵字或點卡片標籤可追蹤話題脈絡。';
        matches = matches.slice(0, 12);
      } else {
        statusEl.textContent = '找到 ' + matches.length + ' 則相關報導（依時間由新到舊排列）';
      }

      if (matches.length === 0) {
        resultsEl.innerHTML = '<p style="color:var(--hz-text-muted);font-size:0.88rem;margin:0.5rem 0;">近期簡報中找不到符合「' + escapeHtml(q) + '」的報導，試試其他關鍵字吧。</p>';
        return;
      }

      resultsEl.innerHTML = '';
      matches.slice(0, 40).forEach(function (m) {
        var row = document.createElement('div');
        row.className = 'timeline-item';
        var href = m.issue.url + '#' + m.item.id;
        row.innerHTML =
          '<div class="timeline-date">' + escapeHtml(m.issue.date) + ' · ' + escapeHtml(m.item.catIcon + ' ' + m.item.category) +
            (m.item.scoreText ? (' · ★ ' + escapeHtml(m.item.scoreText)) : '') +
          '</div>' +
          '<a class="timeline-title" href="' + escapeAttr(href) + '">' + escapeHtml(m.item.title) + '</a>' +
          '<p class="timeline-snippet">' + escapeHtml((m.item.summary || '').slice(0, 110)) + '</p>';
        resultsEl.appendChild(row);
      });
    });
  }

  function openSearchModal(initialQuery, isTagMode) {
    var modal = document.getElementById('hz-search-modal');
    var input = document.getElementById('hz-search-input');
    if (!modal || !input) return;
    modal.hidden = false;
    input.value = initialQuery || '';
    renderSearchResults(initialQuery || '', !!isTagMode);
    setTimeout(function () { input.focus(); }, 40);
  }

  function setupSearchModal() {
    var openBtn = document.getElementById('btn-open-search');
    var homeSearchBtn = document.getElementById('btn-home-search');
    var input = document.getElementById('hz-search-input');
    var clearBtn = document.getElementById('hz-search-clear');

    if (openBtn) openBtn.addEventListener('click', function () { openSearchModal('', false); });
    if (homeSearchBtn) homeSearchBtn.addEventListener('click', function () { openSearchModal('', false); });
    if (clearBtn && input) {
      clearBtn.addEventListener('click', function () {
        input.value = '';
        renderSearchResults('', false);
        input.focus();
      });
    }
    if (input) {
      var debounce = null;
      input.addEventListener('input', function () {
        clearTimeout(debounce);
        debounce = setTimeout(function () {
          renderSearchResults(input.value, false);
        }, 160);
      });
    }
  }

  /* ========================================================================
     11. Homepage Front-Page Bento Hydrator + Archive Enricher
     ======================================================================== */
  function setupFrontPage() {
    var root = document.getElementById('hz-frontpage');
    var tpl = document.getElementById('hz-latest-raw');
    if (!root || !tpl) return;

    var latestUrl = root.getAttribute('data-latest-url') || '#';
    var latestDate = root.getAttribute('data-latest-date') || '';
    var issueNum = root.getAttribute('data-issue-num') || '1';
    var parsed = parseBriefingHtml(tpl.innerHTML);
    if (!parsed.items.length) return;

    // Pick highest-scoring item as Cover Story (preferring non-dev for family front page)
    var sorted = parsed.items.slice().sort(function (a, b) {
      var sa = (a.score || 0) + (a.catTheme === 'dev' ? -0.8 : 0);
      var sb = (b.score || 0) + (b.catTheme === 'dev' ? -0.8 : 0);
      return sb - sa;
    });
    var cover = sorted[0];
    var top3 = sorted.slice(0, 3);

    // Compute reading minutes & heat pulse
    var totalChars = parsed.items.reduce(function (acc, it) {
      return acc + (it.title.length + it.summary.length + it.insights.join('').length);
    }, 0);
    var estMin = Math.max(2, Math.round(totalChars / 420));
    var scoredItems = parsed.items.filter(function (x) { return x.score !== null; });
    var avgScore = scoredItems.length
      ? (scoredItems.reduce(function (s, x) { return s + x.score; }, 0) / scoredItems.length)
      : 7.5;
    var highCount = scoredItems.filter(function (x) { return x.score >= 8.5; }).length;
    var heatPct = Math.min(100, Math.round((avgScore / 10) * 100));
    var heatLabel = highCount >= 3 ? '🔥 重大焦點日（高分事件密集）' : (highCount >= 1 ? '🌤️ 重點關注日（有必讀頭條）' : '☕ 平穩早報日（輕鬆瀏覽）');

    var coverSvg = generateEditorialSvg(latestDate, 'NO.' + issueNum + ' · ' + latestDate, cover.catTheme);

    var html =
      '<div class="fp-edition-bar">' +
        '<h1 class="fp-edition-title">今日頭版焦點</h1>' +
        '<span class="fp-edition-sub">第 ' + escapeHtml(issueNum) + ' 期 · ' + escapeHtml(latestDate) + ' · 全版共 ' + parsed.items.length + ' 則精選</span>' +
      '</div>' +
      '<div class="fp-bento">' +
        // Left 8 cols: Cover Story
        '<article class="fp-cover-card">' +
          '<div class="fp-cover-art">' + coverSvg + '</div>' +
          '<div class="fp-cover-body">' +
            '<div class="fp-cover-meta">' +
              '<span class="fp-cover-kicker">COVER STORY · ' + escapeHtml(cover.catIcon + ' ' + cover.category) + '</span>' +
              (cover.scoreText ? ('<span class="score-badge" data-tier="' + scoreTier(cover.score) + '">★ ' + escapeHtml(cover.scoreText) + ' / 10</span>') : '') +
            '</div>' +
            '<h2 class="fp-cover-headline"><a href="' + escapeAttr(latestUrl + '#' + cover.id) + '">' + escapeHtml(cover.title) + '</a></h2>' +
            (cover.pullStat ? (
              '<div class="pull-stat"><span class="pull-stat-val">' + escapeHtml(cover.pullStat.value) + '</span>' +
              '<span class="pull-stat-ctx">' + escapeHtml(cover.pullStat.context) + '</span></div>'
            ) : '') +
            '<p class="fp-cover-summary">' + escapeHtml(cover.summary) + '</p>' +
            '<div class="fp-cover-actions">' +
              '<a class="editorial-btn editorial-btn-primary" href="' + escapeAttr(latestUrl) + '">閱讀今日完整簡報 →</a>' +
              '<button type="button" id="fp-listen-top" class="editorial-btn">🎧 聽今日焦點</button>' +
              '<button type="button" id="fp-share-cover" class="editorial-btn">🖼️ 頭條分享圖卡</button>' +
            '</div>' +
          '</div>' +
        '</article>' +

        // Right 4 cols: Top 3 Morning Highlights + Morning Pulse
        '<aside class="fp-side-rail">' +
          '<section class="fp-rail-card">' +
            '<div class="fp-rail-head">' +
              '<h2 class="fp-rail-title">☕ 60 秒晨間三大重點</h2>' +
              '<span class="fp-rail-kicker">TOP 3</span>' +
            '</div>' +
            '<ol class="fp-top3-list">' +
              top3.map(function (it, idx) {
                return (
                  '<li class="fp-top3-item">' +
                    '<span class="fp-top3-num">0' + (idx + 1) + '</span>' +
                    '<div class="fp-top3-body">' +
                      '<a href="' + escapeAttr(latestUrl + '#' + it.id) + '">' + escapeHtml(it.title) + '</a>' +
                      '<div class="fp-top3-meta">' + escapeHtml(it.catIcon + ' ' + it.category) + (it.scoreText ? (' · ★ ' + escapeHtml(it.scoreText)) : '') + '</div>' +
                    '</div>' +
                  '</li>'
                );
              }).join('') +
            '</ol>' +
            '<div class="fp-rail-foot">' +
              '<button type="button" id="fp-copy-top3" class="editorial-btn" style="width:100%;">💬 複製早安 3 重點貼給家人</button>' +
            '</div>' +
          '</section>' +

          '<section class="fp-rail-card">' +
            '<div class="fp-rail-head">' +
              '<h2 class="fp-rail-title">今日報情速覽</h2>' +
              '<span class="fp-rail-kicker">PULSE</span>' +
            '</div>' +
            '<div class="fp-pulse-metrics">' +
              '<div class="fp-metric"><div class="fp-metric-val">' + parsed.items.length + ' 則</div><div class="fp-metric-lbl">今日精選總數</div></div>' +
              '<div class="fp-metric"><div class="fp-metric-val">約 ' + estMin + ' 分鐘</div><div class="fp-metric-lbl">預估完整閱讀</div></div>' +
            '</div>' +
            '<div class="fp-heat-row">' +
              '<div>' + heatLabel + '</div>' +
              '<div class="fp-heat-bar"><div class="fp-heat-fill" style="width:' + heatPct + '%"></div></div>' +
            '</div>' +
            '<button type="button" id="fp-switch-elder" class="editorial-btn editorial-btn-ghost" style="width:100%;">👴 一鍵切換「爸媽長輩護眼大字版」</button>' +
          '</section>' +
        '</aside>' +
      '</div>' +

      // Section Showcase Grid
      '<section aria-label="各版焦點櫥窗">' +
        '<div class="section-rule-head">' +
          '<div>' +
            '<span class="section-kicker">TODAY\'S SECTIONS · 本期各版櫥窗</span>' +
            '<h2 class="section-title">五大主題重點導覽</h2>' +
          '</div>' +
          '<a class="editorial-btn editorial-btn-ghost" href="' + escapeAttr(latestUrl + '?cat=all') + '">瀏覽全版 ' + parsed.items.length + ' 則 →</a>' +
        '</div>' +
        '<div class="fp-sections-grid">' +
          parsed.categories.map(function (c) {
            var first = c.items[0];
            var rest = c.items.slice(1, 3);
            var catHref = latestUrl + '?cat=' + encodeURIComponent(c.name);
            return (
              '<div class="fp-sec-box" data-cat-theme="' + escapeAttr(c.theme) + '">' +
                '<div class="fp-sec-head">' +
                  '<span class="fp-sec-name">' + escapeHtml(c.icon + ' ' + c.name) + '</span>' +
                  '<span class="fp-sec-count">' + c.items.length + ' 則</span>' +
                '</div>' +
                '<a class="fp-sec-lead" href="' + escapeAttr(latestUrl + '#' + first.id) + '">' + escapeHtml(first.title) + '</a>' +
                (rest.length ? (
                  '<ul class="fp-sec-more-list">' +
                    rest.map(function (r) {
                      return '<li><a href="' + escapeAttr(latestUrl + '#' + r.id) + '">· ' + escapeHtml(r.title) + '</a></li>';
                    }).join('') +
                  '</ul>'
                ) : '') +
                '<a class="fp-sec-link" href="' + escapeAttr(catHref) + '">閱讀本版全部 →</a>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</section>';

    root.innerHTML = html;

    // Bind Front-Page interactive actions
    var listenBtn = document.getElementById('fp-listen-top');
    if (listenBtn) {
      listenBtn.addEventListener('click', function () {
        startRadio(parsed.items.map(function (it) {
          return {
            title: it.title,
            category: it.category,
            summary: it.summary,
            insight: it.insights[0] || ''
          };
        }), 0);
      });
    }

    var shareCoverBtn = document.getElementById('fp-share-cover');
    if (shareCoverBtn) {
      shareCoverBtn.addEventListener('click', function () {
        openPosterModal({
          date: latestDate,
          issue: issueNum,
          category: cover.category,
          catTheme: cover.catTheme,
          title: cover.title,
          summary: cover.summary,
          insight: cover.insights[0] || '',
          source: cover.source,
          scoreText: cover.scoreText,
          pullStat: cover.pullStat,
          shareUrl: window.location.origin + latestUrl + '#' + cover.id
        });
      });
    }

    var copyTop3Btn = document.getElementById('fp-copy-top3');
    if (copyTop3Btn) {
      copyTop3Btn.addEventListener('click', function () {
        var lines = ['☀️ 早安！今日（' + latestDate + '）三大新聞重點：', ''];
        top3.forEach(function (it, i) {
          lines.push((i + 1) + '. 【' + it.category + '】' + it.title);
          if (it.summary) lines.push('   ' + it.summary.slice(0, 75) + (it.summary.length > 75 ? '…' : ''));
        });
        lines.push('', '📖 完整簡報：' + window.location.origin + latestUrl);
        copyText(lines.join('\n'), '已複製早安三大重點，可直接貼進家族 LINE！');
      });
    }

    var elderBtn = document.getElementById('fp-switch-elder');
    if (elderBtn) {
      elderBtn.addEventListener('click', function () {
        setPersona('elder', false);
      });
    }

    // Lazily enrich Back Issues archive cards with real cover headlines & top tags
    fetchSearchIndex().then(function (issues) {
      var byDate = {};
      issues.forEach(function (iss) { byDate[iss.date] = iss; });
      document.querySelectorAll('.archive-card[data-archive-date]').forEach(function (card) {
        var d = card.getAttribute('data-archive-date');
        var iss = byDate[d];
        if (!iss || !iss.items.length) return;
        var lead = iss.items[0];
        var h3 = card.querySelector('.archive-headline');
        if (h3 && lead.title) h3.textContent = lead.title;
        var meta = card.querySelector('[data-archive-meta]');
        if (meta) {
          var tags = [];
          iss.items.forEach(function (it) {
            it.tags.forEach(function (t) {
              if (tags.length < 3 && tags.indexOf(t) === -1) tags.push(t);
            });
          });
          meta.innerHTML = '<span>共 ' + iss.items.length + ' 則</span>' +
            tags.map(function (t) { return '<span class="archive-tag-chip">' + escapeHtml(t) + '</span>'; }).join('');
        }
      });
    });
  }

  /* ========================================================================
     12. Briefing Page Asymmetric Magazine Transformation + Family Corner
     ======================================================================== */
  function isSourceLine(p) {
    return p && p.tagName === 'P' &&
      /^(rss|reddit|github|hackernews|hn|telegram|google_news|gdelt|twitter|openbb)\s*·/i.test(p.textContent.trim());
  }

  function isTagLine(p) {
    return p && p.tagName === 'P' && /^(Tags|標籤|标签|الوسوم)\s*:/.test(p.textContent.trim());
  }

  function isInsightBlock(p) {
    return p && p.tagName === 'P' && p.firstElementChild &&
      p.firstElementChild.tagName === 'STRONG' && /^「.+」/.test(p.firstElementChild.textContent.trim());
  }

  function replaceScoreInElement(el, small) {
    var m = el.innerHTML.match(SCORE_RE);
    if (!m) return;
    var tier = scoreTier(parseFloat(m[1]));
    var cls = small ? 'score-badge score-badge-sm' : 'score-badge';
    el.innerHTML = el.innerHTML.replace(
      SCORE_RE,
      '<span class="' + cls + '" data-tier="' + tier + '">' + m[1] + '</span>'
    );
  }

  function setupBriefingPage() {
    var main = document.querySelector('.main-content');
    if (!main || document.querySelector('.home-page') || document.querySelector('.home-intro')) return;

    var postDate = document.body.getAttribute('data-post-date') || '';
    var issueNum = document.body.getAttribute('data-issue-num') || '';
    var children = Array.prototype.slice.call(main.children);
    var categories = [];
    var i = 0;

    while (i < children.length) {
      var el = children[i];
      if (el.tagName === 'H2') {
        var sectionNodes = [el];
        var itemCount = 0;
        var j = i + 1;
        while (j < children.length && children[j].tagName !== 'H2' && children[j].tagName !== 'FOOTER') {
          if (children[j].tagName === 'H3') itemCount += 1;
          sectionNodes.push(children[j]);
          j += 1;
        }
        if (itemCount > 0) {
          categories.push({
            name: el.textContent.trim(),
            icon: categoryIcon(el.textContent.trim()),
            theme: categoryThemeKey(el.textContent.trim()),
            count: itemCount,
            rawNodes: sectionNodes,
            tocGroups: [],
            sectionEl: null
          });
        }
        i = j;
      } else {
        i += 1;
      }
    }

    if (categories.length === 0) {
      main.querySelectorAll('h2, h3, li').forEach(function (n) { replaceScoreInElement(n, false); });
      return;
    }

    var firstSectionH2 = categories[0].rawNodes[0];
    var catByName = {};
    var catByCompact = {};
    categories.forEach(function (c) {
      catByName[c.name] = c;
      catByCompact[normalizeCatKey(c.name)] = c.name;
    });

    // Gather intro blockquote, TOC groups, and remove stray <hr>
    var preRemove = [];
    var tocBody = document.createElement('div');
    tocBody.className = 'toc-drawer-body';
    var hasToc = false;
    var cursor = main.firstElementChild;
    while (cursor && cursor !== firstSectionH2) {
      var next = cursor.nextElementSibling;
      if (cursor.tagName === 'BLOCKQUOTE') {
        cursor.classList.add('briefing-summary-banner');
      } else if (cursor.tagName === 'HR') {
        preRemove.push(cursor);
      } else if (cursor.tagName === 'P') {
        var strong = cursor.querySelector('strong');
        if (strong && cursor.textContent.trim() === strong.textContent.trim()) {
          var matched = catByName[strong.textContent.trim()] || catByName[catByCompact[normalizeCatKey(strong.textContent.trim())]];
          if (matched) {
            var tg = document.createElement('div');
            tg.className = 'toc-group';
            tg.appendChild(cursor);
            if (next && next.tagName === 'OL') {
              var ol = next;
              next = ol.nextElementSibling;
              ol.querySelectorAll('li').forEach(function (li) { replaceScoreInElement(li, true); });
              tg.appendChild(ol);
            }
            tocBody.appendChild(tg);
            matched.tocGroups.push(tg);
            hasToc = true;
          }
        }
      }
      cursor = next;
    }
    preRemove.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });

    // Sticky Category Filter Bar
    var totalCount = categories.reduce(function (s, c) { return s + c.count; }, 0);
    var bar = document.createElement('nav');
    bar.className = 'category-filter-bar';
    bar.setAttribute('aria-label', '新聞分類篩選');
    var pills = [];

    function addPill(val, label, count) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cat-pill';
      b.setAttribute('data-cat', val);
      b.innerHTML = label + ' <span class="cat-count">' + count + '</span>';
      bar.appendChild(b);
      pills.push(b);
    }

    addPill('all', '📰 全部', totalCount);
    categories.forEach(function (c) {
      addPill(c.name, c.icon + ' ' + c.name, c.count);
    });

    var introQuote = main.querySelector('.briefing-summary-banner');
    main.insertBefore(bar, introQuote ? introQuote.nextSibling : firstSectionH2);

    // Elder mode notice bar (shown only when persona=elder hides Dev section)
    var elderNote = document.createElement('div');
    elderNote.className = 'elder-hidden-note';
    elderNote.hidden = true;
    elderNote.innerHTML =
      '<span>👴 已為爸媽長輩模式貼心隱藏「開發者與開源動態」技術新聞，閱讀更專注。</span>' +
      '<button type="button" id="btn-elder-show-dev">仍要顯示</button>';
    main.insertBefore(elderNote, bar.nextSibling);

    if (hasToc) {
      var drawer = document.createElement('details');
      drawer.className = 'toc-drawer';
      var sum = document.createElement('summary');
      sum.className = 'toc-drawer-summary';
      sum.textContent = '📑 本期快速目錄（共 ' + totalCount + ' 則）';
      drawer.appendChild(sum);
      drawer.appendChild(tocBody);
      main.insertBefore(drawer, elderNote.nextSibling);
    }

    // Sections container (allows CSS flex ordering by persona!)
    var sectionsWrap = document.createElement('div');
    sectionsWrap.className = 'sections-container';
    main.insertBefore(sectionsWrap, firstSectionH2);

    var readMap = loadReadMap();
    var allArticleRecords = [];
    var leadAssigned = false;

    function updateReadMeter() {
      var meter = document.getElementById('read-meter');
      var txt = document.getElementById('read-meter-text');
      var fill = document.getElementById('read-meter-fill');
      if (!meter || !txt || !fill || allArticleRecords.length === 0) return;
      var done = allArticleRecords.filter(function (r) { return r.cardEl.classList.contains('is-read'); }).length;
      meter.hidden = false;
      txt.textContent = done === allArticleRecords.length
        ? ('✓ 今日全部讀完 ' + done + ' / ' + allArticleRecords.length)
        : ('已讀 ' + done + ' / ' + allArticleRecords.length);
      fill.style.width = Math.round((done / allArticleRecords.length) * 100) + '%';
    }

    categories.forEach(function (c, catIdx) {
      var h2 = c.rawNodes[0];
      var section = document.createElement('section');
      section.className = 'cat-section';
      section.setAttribute('data-cat-theme', c.theme);

      var secHead = document.createElement('div');
      secHead.className = 'cat-section-header';
      secHead.innerHTML =
        '<div class="cat-section-left">' +
          '<span class="cat-section-dot" aria-hidden="true"></span>' +
          '<h2 class="cat-section-title"></h2>' +
        '</div>' +
        '<span class="cat-section-count">' + c.count + ' 則</span>';
      secHead.querySelector('.cat-section-title').textContent = c.icon + ' ' + c.name;
      section.appendChild(secHead);

      var grid = document.createElement('div');
      grid.className = 'cat-cards-grid';

      var bodySlice = c.rawNodes.slice(1);
      var pendingAnchor = null;
      var curH3 = null;
      var curAnchor = null;
      var curNodes = [];

      function flushCard() {
        if (!curH3) return;
        var isLead = !leadAssigned && catIdx === 0;
        if (isLead) leadAssigned = true;

        var article = document.createElement('article');
        article.className = isLead ? 'news-card is-lead' : 'news-card';
        article.setAttribute('data-cat-theme', c.theme);
        var anchorId = curAnchor || ('item-' + c.theme + '-' + allArticleRecords.length);
        article.id = anchorId;

        var sm = curH3.innerHTML.match(SCORE_RE);
        var scoreText = sm ? sm[1] : null;
        var scoreVal = sm ? parseFloat(sm[1]) : null;
        var tier = scoreVal !== null ? scoreTier(scoreVal) : 'good';
        if (sm) curH3.innerHTML = curH3.innerHTML.replace(SCORE_RE, '').trim();

        curH3.className = 'card-title';
        var titleLink = curH3.querySelector('a');
        var originalHref = titleLink ? titleLink.getAttribute('href') : '';
        var plainTitle = curH3.textContent.trim();
        if (titleLink) {
          titleLink.setAttribute('target', '_blank');
          titleLink.setAttribute('rel', 'noopener noreferrer');
        }

        // Categorize body nodes
        var summaryEl = null;
        var sourceEl = null;
        var insightEls = [];
        var refEls = [];
        var tagLineEl = null;
        var extraEls = [];

        curNodes.forEach(function (node) {
          if (!node || node.tagName === 'HR') return;
          if (isTagLine(node)) tagLineEl = node;
          else if (isInsightBlock(node)) insightEls.push(node);
          else if (node.tagName === 'DETAILS') { node.classList.add('card-references'); refEls.push(node); }
          else if (isSourceLine(node)) {
            node.classList.add('source-line');
            node.innerHTML = cleanSourceText(node.innerHTML);
            sourceEl = node;
          } else if (node.tagName === 'P' && !summaryEl) {
            node.classList.add('card-summary');
            summaryEl = node;
          } else {
            extraEls.push(node);
          }
        });

        var plainSummary = summaryEl ? summaryEl.textContent.trim() : '';
        var plainInsight = insightEls.length ? insightEls[0].textContent.trim() : '';
        var plainSource = sourceEl ? sourceEl.textContent.trim() : '';
        var fullProse = plainTitle + ' ' + plainSummary + ' ' + insightEls.map(function (x) { return x.textContent; }).join(' ');
        var lifeBadges = inferLifeBadges(fullProse, c.theme);
        var pullStat = extractPullStat(fullProse);

        // Annotate plain-language glossary terms gently
        if (summaryEl) annotateGlossaryInElement(summaryEl);
        insightEls.forEach(annotateGlossaryInElement);

        // Card Meta Header Row
        var metaRow = document.createElement('div');
        metaRow.className = 'card-meta-row';
        var metaLeft = document.createElement('div');
        metaLeft.className = 'card-meta-left';

        var kicker = document.createElement('span');
        kicker.className = 'card-kicker';
        kicker.textContent = c.icon + ' ' + c.name;
        metaLeft.appendChild(kicker);

        if (isLead) {
          var stamp = document.createElement('span');
          stamp.className = 'lead-stamp';
          stamp.textContent = '今日頭條';
          metaLeft.appendChild(stamp);
        }
        lifeBadges.forEach(function (lb) {
          var sp = document.createElement('span');
          sp.className = 'life-badge';
          sp.textContent = lb.icon + ' ' + lb.label;
          metaLeft.appendChild(sp);
        });
        metaRow.appendChild(metaLeft);

        if (scoreText !== null) {
          var sb = document.createElement('span');
          sb.className = 'score-badge';
          sb.setAttribute('data-tier', tier);
          sb.textContent = '★ ' + scoreText + ' / 10';
          metaRow.appendChild(sb);
        }
        article.appendChild(metaRow);

        // Build inner layout (Feature Spread for Lead Story, clean stack for regular cards)
        var insightBox = null;
        if (insightEls.length) {
          insightBox = document.createElement('div');
          insightBox.className = 'card-insights';
          insightEls.forEach(function (n) { insightBox.appendChild(n); });
        }

        var pullStatEl = null;
        if (pullStat) {
          pullStatEl = document.createElement('div');
          pullStatEl.className = 'pull-stat';
          pullStatEl.innerHTML =
            '<span class="pull-stat-val">' + escapeHtml(pullStat.value) + '</span>' +
            '<span class="pull-stat-ctx">' + escapeHtml(pullStat.context) + '</span>';
        }

        if (isLead) {
          var spread = document.createElement('div');
          spread.className = 'lead-spread-grid';
          var leftCol = document.createElement('div');
          var rightCol = document.createElement('div');

          leftCol.appendChild(curH3);
          if (pullStatEl) leftCol.appendChild(pullStatEl);
          if (summaryEl) leftCol.appendChild(summaryEl);
          extraEls.forEach(function (n) { leftCol.appendChild(n); });
          if (sourceEl) leftCol.appendChild(sourceEl);

          var artBox = document.createElement('div');
          artBox.className = 'lead-spread-art';
          artBox.innerHTML = generateEditorialSvg(postDate, 'NO.' + issueNum + ' · ' + postDate, c.theme);
          rightCol.appendChild(artBox);
          if (insightBox) rightCol.appendChild(insightBox);
          refEls.forEach(function (n) { rightCol.appendChild(n); });

          spread.appendChild(leftCol);
          spread.appendChild(rightCol);
          article.appendChild(spread);
        } else {
          article.appendChild(curH3);
          if (pullStatEl) article.appendChild(pullStatEl);
          if (summaryEl) article.appendChild(summaryEl);
          extraEls.forEach(function (n) { article.appendChild(n); });
          if (sourceEl) article.appendChild(sourceEl);
          if (insightBox) article.appendChild(insightBox);
          refEls.forEach(function (n) { article.appendChild(n); });
        }

        // Card Footer: clickable #tags (open 30-day timeline) + actions (Listen, Share, Clip, Read, Original)
        var footer = document.createElement('div');
        footer.className = 'card-footer';

        var tagTexts = [];
        if (tagLineEl) {
          var codes = tagLineEl.querySelectorAll('code');
          if (codes.length) {
            var tagsWrap = document.createElement('div');
            tagsWrap.className = 'card-tags';
            codes.forEach(function (codeEl) {
              var t = codeEl.textContent.trim();
              if (!t) return;
              tagTexts.push(t);
              var chip = document.createElement('button');
              chip.type = 'button';
              chip.className = 'card-tag';
              chip.title = '查看近 30 天「' + t + '」話題時間軸';
              chip.textContent = t;
              chip.addEventListener('click', function () {
                openSearchModal(t, true);
              });
              tagsWrap.appendChild(chip);
            });
            footer.appendChild(tagsWrap);
          }
        }

        var readKey = postDate + ':' + anchorId;
        var clipKey = postDate + ':' + anchorId;
        var shareUrl = window.location.origin + window.location.pathname + '#' + anchorId;
        var itemIdx = allArticleRecords.length;

        var record = {
          index: itemIdx,
          id: anchorId,
          category: c.name,
          catTheme: c.theme,
          title: plainTitle,
          summary: plainSummary,
          insight: plainInsight,
          source: plainSource,
          score: scoreVal,
          scoreText: scoreText,
          pullStat: pullStat,
          lifeBadges: lifeBadges,
          tags: tagTexts,
          shareUrl: shareUrl,
          cardEl: article
        };
        allArticleRecords.push(record);

        if (readMap[readKey]) article.classList.add('is-read');

        var actionsRow = document.createElement('div');
        actionsRow.className = 'card-actions';
        var leftBtns = document.createElement('div');
        leftBtns.className = 'card-action-group';

        // Espresso expand button
        var expandBtn = document.createElement('button');
        expandBtn.type = 'button';
        expandBtn.className = 'card-act-btn espresso-expand-btn';
        expandBtn.textContent = '展開全文';
        expandBtn.addEventListener('click', function () {
          var expanded = article.classList.toggle('is-expanded');
          expandBtn.textContent = expanded ? '收合' : '展開全文';
        });
        leftBtns.appendChild(expandBtn);

        // Single-card Listen button
        var speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'card-act-btn';
        speakBtn.textContent = '🔊 朗讀';
        speakBtn.addEventListener('click', function () {
          startRadio(allArticleRecords, record.index);
        });
        leftBtns.appendChild(speakBtn);

        // LINE Text Copy button
        var lineBtn = document.createElement('button');
        lineBtn.type = 'button';
        lineBtn.className = 'card-act-btn';
        lineBtn.textContent = '💬 LINE 摘要';
        lineBtn.addEventListener('click', function () {
          var txt = buildLineShareText({
            date: postDate, category: c.name, title: plainTitle,
            summary: plainSummary, insight: plainInsight, shareUrl: shareUrl
          });
          if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
            navigator.share({ title: plainTitle, text: txt }).catch(function () {
              copyText(txt, '已複製 LINE 精華摘要！');
            });
          } else {
            copyText(txt, '已複製 LINE 精華摘要，可直接貼給家人！');
          }
        });
        leftBtns.appendChild(lineBtn);

        // Magazine PNG Poster Share Card button
        var posterBtn = document.createElement('button');
        posterBtn.type = 'button';
        posterBtn.className = 'card-act-btn';
        posterBtn.textContent = '🖼️ 圖卡';
        posterBtn.addEventListener('click', function () {
          openPosterModal({
            date: postDate, issue: issueNum, category: c.name, catTheme: c.theme,
            title: plainTitle, summary: plainSummary, insight: plainInsight,
            source: plainSource, scoreText: scoreText, pullStat: pullStat, shareUrl: shareUrl
          });
        });
        leftBtns.appendChild(posterBtn);

        // Bookmark / Clipping button
        var clipBtn = document.createElement('button');
        clipBtn.type = 'button';
        clipBtn.className = 'card-act-btn' + (isClipped(clipKey) ? ' active' : '');
        clipBtn.setAttribute('data-clip-key', clipKey);
        clipBtn.textContent = '⭐ 收藏';
        clipBtn.addEventListener('click', function () {
          var saved = toggleClipping({
            key: clipKey, date: postDate, category: c.name,
            title: plainTitle, href: window.location.pathname + '#' + anchorId
          });
          clipBtn.classList.toggle('active', saved);
        });
        leftBtns.appendChild(clipBtn);

        // Read checkmark button
        var readBtn = document.createElement('button');
        readBtn.type = 'button';
        readBtn.className = 'card-act-btn' + (readMap[readKey] ? ' active' : '');
        readBtn.textContent = readMap[readKey] ? '✓ 已讀' : '標記已讀';
        readBtn.addEventListener('click', function () {
          var nowRead = toggleReadKey(readKey);
          article.classList.toggle('is-read', nowRead);
          readBtn.classList.toggle('active', nowRead);
          readBtn.textContent = nowRead ? '✓ 已讀' : '標記已讀';
          updateReadMeter();
        });
        leftBtns.appendChild(readBtn);

        actionsRow.appendChild(leftBtns);

        if (originalHref) {
          var readMore = document.createElement('a');
          readMore.className = 'card-read-more';
          readMore.href = originalHref;
          readMore.target = '_blank';
          readMore.rel = 'noopener noreferrer';
          readMore.textContent = '閱讀原文 ↗';
          actionsRow.appendChild(readMore);
        }

        footer.appendChild(actionsRow);
        article.appendChild(footer);
        grid.appendChild(article);

        curH3 = null;
        curAnchor = null;
        curNodes = [];
      }

      bodySlice.forEach(function (node) {
        var aid = getAnchorId(node);
        if (aid) {
          flushCard();
          pendingAnchor = aid;
          if (node.parentNode) node.parentNode.removeChild(node);
          return;
        }
        if (node.tagName === 'H3') {
          flushCard();
          curH3 = node;
          curAnchor = pendingAnchor;
          pendingAnchor = null;
          return;
        }
        if (curH3) curNodes.push(node);
        else if (node.parentNode) node.parentNode.removeChild(node);
      });
      flushCard();

      section.appendChild(grid);
      sectionsWrap.appendChild(section);
      if (h2.parentNode) h2.parentNode.removeChild(h2);
      bodySlice.forEach(function (n) { if (n.parentNode === main) main.removeChild(n); });
      c.sectionEl = section;
    });

    updateReadMeter();

    // Wire Post Header "🎧 聽今日早報" button
    var radioStartBtn = document.getElementById('btn-radio-start');
    if (radioStartBtn) {
      radioStartBtn.addEventListener('click', function () {
        var visible = allArticleRecords.filter(function (r) {
          return r.cardEl.offsetParent !== null;
        });
        startRadio(visible.length ? visible : allArticleRecords, 0);
      });
    }

    // Category filter & Elder Dev-section auto-hide logic
    var elderOverrideShowDev = false;
    var activeFilter = 'all';

    function resolveCat(raw) {
      if (!raw || raw === 'all') return 'all';
      if (catByName[raw]) return raw;
      return catByCompact[normalizeCatKey(raw)] || 'all';
    }

    function applyFilter(selected, updateUrl) {
      activeFilter = resolveCat(selected);
      var persona = document.documentElement.getAttribute('data-persona');
      var hideDev = persona === 'elder' && !elderOverrideShowDev && activeFilter === 'all';
      var hasDevCat = categories.some(function (c) { return c.theme === 'dev'; });
      elderNote.hidden = !(hideDev && hasDevCat);

      pills.forEach(function (btn) {
        var on = btn.getAttribute('data-cat') === activeFilter;
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      categories.forEach(function (c) {
        var visible = (activeFilter === 'all' || c.name === activeFilter);
        if (hideDev && c.theme === 'dev') visible = false;
        if (c.sectionEl) c.sectionEl.classList.toggle('hz-hidden', !visible);
        c.tocGroups.forEach(function (g) { g.classList.toggle('hz-hidden', !visible); });
      });

      try { localStorage.setItem('horizon-cat', activeFilter); } catch (e) {}
      if (updateUrl && window.history && window.history.replaceState) {
        try {
          var url = new URL(window.location.href);
          if (activeFilter === 'all') url.searchParams.delete('cat');
          else url.searchParams.set('cat', activeFilter);
          window.history.replaceState(null, '', url.toString());
        } catch (e) {}
      }
    }

    pills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-cat'), true);
      });
    });

    var showDevBtn = document.getElementById('btn-elder-show-dev');
    if (showDevBtn) {
      showDevBtn.addEventListener('click', function () {
        elderOverrideShowDev = true;
        applyFilter(activeFilter, false);
      });
    }

    document.addEventListener('horizon:statechange', function () {
      applyFilter(activeFilter, false);
    });

    // Initial category selection
    var initCat = 'all';
    try {
      var params = new URLSearchParams(window.location.search);
      var fromUrl = params.get('cat');
      if (fromUrl) initCat = fromUrl;
      else {
        var savedCat = localStorage.getItem('horizon-cat');
        if (savedCat && (savedCat === 'all' || resolveCat(savedCat) !== 'all')) initCat = savedCat;
      }
    } catch (e) {}
    applyFilter(initCat, false);

    // Append Family Interactive Corner (Dinner Table Talk + 3-Question Quiz)
    if (allArticleRecords.length >= 3) {
      renderFamilyCorner(main, allArticleRecords, categories, postDate);
    }
  }

  function renderFamilyCorner(main, records, categories, postDate) {
    // Pick up to 3 family-friendly conversation topics (prioritize non-dev, high-score, livelihood/policy/finance)
    var ranked = records.slice().sort(function (a, b) {
      var wa = (a.score || 7) + (a.catTheme === 'dev' ? -2 : 0) + (a.lifeBadges.length * 0.4);
      var wb = (b.score || 7) + (b.catTheme === 'dev' ? -2 : 0) + (b.lifeBadges.length * 0.4);
      return wb - wa;
    });
    var dinnerPicks = ranked.slice(0, 3);

    var promptTemplates = [
      function (r) { return '「' + r.title.slice(0, 26) + (r.title.length > 26 ? '…' : '') + '」——你覺得這件事對我們家最近的生活或荷包會有什麼實際影響？'; },
      function (r) { return '今天最受關注的【' + r.category + '】焦點：「' + r.title.slice(0, 24) + (r.title.length > 24 ? '…' : '') + '」，如果是你會怎麼看？'; },
      function (r) { return '飯後小討論：看到「' + r.title.slice(0, 24) + (r.title.length > 24 ? '…' : '') + '」，我們家需要提前做什麼準備或注意嗎？'; }
    ];

    var corner = document.createElement('section');
    corner.className = 'family-corner';
    corner.setAttribute('aria-label', '今晚家庭互動專欄');

    // Card 1: Dinner Table Talk
    var dinnerCard = document.createElement('div');
    dinnerCard.className = 'corner-card';
    dinnerCard.innerHTML =
      '<span class="corner-kicker">DINNER TABLE TALK · 零額度自動策展</span>' +
      '<h2 class="corner-title">🍽️ 今晚晚餐聊什麼？</h2>' +
      '<p class="corner-sub">從今日最貼近生活的焦點中挑出 3 個餐桌破冰話題，飯桌上一起交流看法。</p>' +
      '<div class="dinner-list">' +
        dinnerPicks.map(function (r, idx) {
          return (
            '<div class="dinner-item">' +
              '<p class="dinner-prompt">' + (idx + 1) + '. ' + escapeHtml(promptTemplates[idx](r)) + '</p>' +
              '<p class="dinner-ref"><a href="#' + escapeAttr(r.id) + '">回看原報導（' + escapeHtml(r.category) + '）↑</a></p>' +
            '</div>'
          );
        }).join('') +
      '</div>' +
      '<button type="button" id="btn-copy-dinner" class="editorial-btn" style="margin-top:auto;">💬 複製今晚話題貼到家族群組</button>';

    // Card 2: 30s 3-Question Current Events Quiz
    var quizCard = document.createElement('div');
    quizCard.className = 'corner-card';
    var questions = buildDailyQuiz(records, categories);
    var score = 0;
    var answered = 0;

    quizCard.innerHTML =
      '<span class="corner-kicker">30-SECOND QUIZ · 今日時事隨堂考</span>' +
      '<h2 class="corner-title">🎯 考考你今天看得多仔細</h2>' +
      '<p class="corner-sub">共 ' + questions.length + ' 題，快速複習今天的關鍵數字與重點新聞！</p>' +
      '<div class="quiz-list" id="hz-quiz-list"></div>' +
      '<div class="quiz-result-bar" id="hz-quiz-result">' +
        '<span id="hz-quiz-score">作答進度：0 / ' + questions.length + '</span>' +
        '<button type="button" id="btn-copy-quiz" class="editorial-btn" hidden>🏆 複製戰績考考家人</button>' +
      '</div>';

    corner.appendChild(dinnerCard);
    corner.appendChild(quizCard);
    main.appendChild(corner);

    var copyDinnerBtn = dinnerCard.querySelector('#btn-copy-dinner');
    if (copyDinnerBtn) {
      copyDinnerBtn.addEventListener('click', function () {
        var lines = ['🍽️ 今晚家庭餐桌聊什麼？（' + (postDate || '今日') + '）', ''];
        dinnerPicks.forEach(function (r, idx) {
          lines.push((idx + 1) + '. ' + promptTemplates[idx](r));
        });
        lines.push('', '📰 今日簡報：' + window.location.href.split('#')[0]);
        copyText(lines.join('\n'), '已複製今晚晚餐話題，快丟進家族群組吧！');
      });
    }

    var quizListEl = quizCard.querySelector('#hz-quiz-list');
    var quizScoreEl = quizCard.querySelector('#hz-quiz-score');
    var copyQuizBtn = quizCard.querySelector('#btn-copy-quiz');

    questions.forEach(function (q, qIdx) {
      var qBox = document.createElement('div');
      qBox.className = 'quiz-q';
      qBox.innerHTML = '<p class="quiz-q-text">Q' + (qIdx + 1) + '. ' + escapeHtml(q.prompt) + '</p><div class="quiz-opts"></div>';
      var optsWrap = qBox.querySelector('.quiz-opts');
      q.options.forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'quiz-opt';
        b.textContent = opt;
        b.addEventListener('click', function () {
          if (qBox.getAttribute('data-done')) return;
          qBox.setAttribute('data-done', '1');
          answered += 1;
          var correct = opt === q.answer;
          if (correct) {
            score += 1;
            b.classList.add('is-correct');
          } else {
            b.classList.add('is-wrong');
            optsWrap.querySelectorAll('.quiz-opt').forEach(function (other) {
              if (other.textContent === q.answer) other.classList.add('is-correct');
            });
          }
          optsWrap.querySelectorAll('.quiz-opt').forEach(function (other) { other.disabled = true; });
          if (answered === questions.length) {
            var medal = score === questions.length ? '🏆 滿分時事通！' : (score >= 2 ? '👏 很關注時事喔！' : '☕ 喝杯茶再複習一下！');
            quizScoreEl.textContent = '得分 ' + score + ' / ' + questions.length + ' · ' + medal;
            if (copyQuizBtn) copyQuizBtn.hidden = false;
          } else {
            quizScoreEl.textContent = '作答進度：' + answered + ' / ' + questions.length;
          }
        });
        optsWrap.appendChild(b);
      });
      quizListEl.appendChild(qBox);
    });

    if (copyQuizBtn) {
      copyQuizBtn.addEventListener('click', function () {
        var msg = '🎯 我在今天的【Horizon 每日新聞隨堂考】拿到 ' + score + '/' + questions.length + ' 分！換你來挑戰看看 👉 ' + window.location.href.split('#')[0];
        copyText(msg, '已複製戰績，快去考考家人！');
      });
    }
  }

  function buildDailyQuiz(records, categories) {
    var qs = [];
    // Question 1: Category match for top story
    var top = records[0];
    if (top && categories.length >= 2) {
      var catOpts = [top.category];
      categories.forEach(function (c) {
        if (catOpts.indexOf(c.name) === -1 && catOpts.length < 4) catOpts.push(c.name);
      });
      qs.push({
        prompt: '今日頭條「' + top.title.slice(0, 22) + (top.title.length > 22 ? '…' : '') + '」屬於哪一個新聞版面？',
        options: shuffleDeterministic(catOpts, top.title),
        answer: top.category
      });
    }

    // Question 2: Pull-stat number question from any item that has a pullStat
    var statRec = records.find(function (r) { return r.pullStat && r.pullStat.value; });
    if (statRec) {
      var ans = statRec.pullStat.value;
      var distractors = makeNumericDistractors(ans);
      qs.push({
        prompt: '關於「' + statRec.title.slice(0, 22) + (statRec.title.length > 22 ? '…' : '') + '」，報導中提到的關鍵數字是哪一個？',
        options: shuffleDeterministic([ans].concat(distractors).slice(0, 4), ans),
        answer: ans
      });
    }

    // Question 3: Source media recognition for a mid story
    var srcRec = records.find(function (r, idx) { return idx > 0 && r.source && r.source.indexOf('·') !== -1; });
    if (srcRec) {
      var mediaName = srcRec.source.split('·')[0].replace(/[^\u4e00-\u9fffA-Za-z0-9\s]/g, '').trim();
      if (mediaName && mediaName.length >= 2) {
        var pool = ['中央社', '科技新報 TechNews', '自由財經', 'Google 新聞臺灣焦點', 'BBC 中文', 'GitHub'];
        var opts = [mediaName];
        pool.forEach(function (p) {
          if (opts.length < 4 && opts.indexOf(p) === -1 && p.indexOf(mediaName) === -1 && mediaName.indexOf(p) === -1) {
            opts.push(p);
          }
        });
        qs.push({
          prompt: '「' + srcRec.title.slice(0, 22) + (srcRec.title.length > 22 ? '…' : '') + '」這則報導主要來自哪個來源？',
          options: shuffleDeterministic(opts, mediaName),
          answer: mediaName
        });
      }
    }

    return qs.slice(0, 3);
  }

  function makeNumericDistractors(val) {
    var m = val.match(/^([+\-＋－]?)(\d+(?:\.\d+)?)(.*)$/);
    if (!m) return ['約 10%', '約 50%', '超過 100'];
    var sign = m[1] || '';
    var num = parseFloat(m[2]);
    var unit = m[3] || '';
    var isFloat = m[2].indexOf('.') !== -1;
    var factors = [0.5, 1.5, 2.2];
    return factors.map(function (f) {
      var n = Math.max(1, num * f);
      return sign + (isFloat ? n.toFixed(1) : String(Math.round(n))) + unit;
    }).filter(function (x, i, a) { return x !== val && a.indexOf(x) === i; });
  }

  function shuffleDeterministic(arr, seedStr) {
    var copy = arr.slice();
    var rand = makePrng(hashSeed(seedStr || 'quiz'));
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(s) {
    return escapeHtml(s).replace(/'/g, '&#39;');
  }

  /* ========================================================================
     13. Bootstrapping
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', function () {
    setupMastheadPulse();
    setupToolbarMenus();
    setupClippingsDrawer();
    setupPosterModal();
    setupRadioControls();
    setupGlossaryEvents();
    setupSearchModal();
    setupFrontPage();
    setupBriefingPage();
  });
})();
