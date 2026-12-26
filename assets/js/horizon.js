(function () {
  'use strict';

  var SCORE_RE = /⭐️\s*(\d+(?:\.\d+)?)\/10/;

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

  /** Theme toggle, large-font toggle, and reading progress bar */
  function setupHeaderControls() {
    var root = document.documentElement;
    var themeBtn = document.getElementById('btn-theme-toggle');
    var fontBtn = document.getElementById('btn-font-toggle');
    var progressBar = document.getElementById('reading-progress');

    function effectiveTheme() {
      var explicit = root.getAttribute('data-theme');
      if (explicit === 'dark' || explicit === 'light') return explicit;
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
      return 'light';
    }

    function syncThemeBtn() {
      if (!themeBtn) return;
      var dark = effectiveTheme() === 'dark';
      var icon = themeBtn.querySelector('.theme-icon');
      if (icon) icon.textContent = dark ? '☀️' : '🌙';
      themeBtn.setAttribute('aria-label', dark ? '切換為淺色模式' : '切換為深色模式');
      themeBtn.setAttribute('title', dark ? '切換為淺色模式' : '切換為深色模式');
    }

    if (themeBtn) {
      syncThemeBtn();
      themeBtn.addEventListener('click', function () {
        var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('horizon-theme', next); } catch (e) { /* noop */ }
        syncThemeBtn();
      });
    }

    function syncFontBtn() {
      if (!fontBtn) return;
      var large = root.getAttribute('data-font') === 'large';
      var label = fontBtn.querySelector('.btn-label');
      if (label) label.textContent = large ? 'A 標準字' : 'A+ 大字';
      fontBtn.classList.toggle('active', large);
      fontBtn.setAttribute('aria-pressed', large ? 'true' : 'false');
    }

    if (fontBtn) {
      syncFontBtn();
      fontBtn.addEventListener('click', function () {
        var isLarge = root.getAttribute('data-font') === 'large';
        if (isLarge) {
          root.removeAttribute('data-font');
          try { localStorage.setItem('horizon-font', 'normal'); } catch (e) { /* noop */ }
        } else {
          root.setAttribute('data-font', 'large');
          try { localStorage.setItem('horizon-font', 'large'); } catch (e) { /* noop */ }
        }
        syncFontBtn();
      });
    }

    if (progressBar && document.body.classList.contains('is-post')) {
      var backToTop = document.createElement('button');
      backToTop.type = 'button';
      backToTop.className = 'back-to-top';
      backToTop.setAttribute('aria-label', '回到頂端');
      backToTop.setAttribute('title', '回到頂端');
      backToTop.textContent = '↑';
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.body.appendChild(backToTop);

      var updateProgress = function () {
        var doc = document.documentElement;
        var scrollTop = window.scrollY || doc.scrollTop || 0;
        var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        var pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
        progressBar.style.width = pct.toFixed(1) + '%';
        backToTop.classList.toggle('visible', scrollTop > 420);
      };
      window.addEventListener('scroll', updateProgress, { passive: true });
      window.addEventListener('resize', updateProgress, { passive: true });
      updateProgress();
    }
  }

  /** Replace ⭐️ N/10 with a badge inside any element */
  function replaceScoreInElement(el, small) {
    var m = el.innerHTML.match(SCORE_RE);
    if (!m) return null;
    var score = parseFloat(m[1]);
    var tier = scoreTier(score);
    var cls = small ? 'score-badge score-badge-sm' : 'score-badge';
    el.innerHTML = el.innerHTML.replace(
      SCORE_RE,
      '<span class="' + cls + '" data-tier="' + tier + '">' + m[1] + '</span>'
    );
    return { text: m[1], tier: tier };
  }

  function isAnchorHolder(el) {
    if (!el) return null;
    if (el.tagName === 'A' && el.id && !el.textContent.trim()) {
      return el.id;
    }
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

  function isSourceLine(p) {
    if (!p || p.tagName !== 'P') return false;
    return /^(rss|reddit|github|hackernews|hn|telegram|google_news|gdelt|twitter|openbb)\s*·/i.test(
      p.textContent.trim()
    );
  }

  function isTagLine(p) {
    if (!p || p.tagName !== 'P') return false;
    return /^(Tags|標籤|标签|الوسوم)\s*:/.test(p.textContent.trim());
  }

  function isInsightBlock(p) {
    if (!p || p.tagName !== 'P') return false;
    var first = p.firstElementChild;
    if (!first || first.tagName !== 'STRONG') return false;
    var lead = first.textContent.trim();
    return /^「.+」/.test(lead);
  }

  function polishSourceLine(p) {
    p.classList.add('source-line');
    p.innerHTML = p.innerHTML
      .replace(/^\s*rss\s*·\s*/i, '🗞️ ')
      .replace(/^\s*github\s*·\s*/i, '🐙 GitHub · ')
      .replace(/^\s*hackernews\s*·\s*/i, '🔥 Hacker News · ')
      .replace(/^\s*hn\s*·\s*/i, '🔥 Hacker News · ')
      .replace(/^\s*google_news\s*·\s*/i, '🗞️ ');
  }

  /** Convert an array of raw markdown nodes for one article into a magazine card */
  function buildArticleCard(h3, bodyNodes, anchorId, catName, catIcon, catTheme, isLead) {
    var article = document.createElement('article');
    article.className = isLead ? 'news-card is-lead' : 'news-card';
    article.setAttribute('data-cat-theme', catTheme);
    if (anchorId) article.id = anchorId;

    // Extract score badge from h3
    var scoreMatch = h3.innerHTML.match(SCORE_RE);
    var scoreText = null;
    var tier = 'good';
    if (scoreMatch) {
      scoreText = scoreMatch[1];
      tier = scoreTier(parseFloat(scoreText));
      h3.innerHTML = h3.innerHTML.replace(SCORE_RE, '').trim();
    }

    // Card meta row (category label + score badge)
    var metaRow = document.createElement('div');
    metaRow.className = 'card-meta-row';

    var catLabel = document.createElement('span');
    catLabel.className = 'card-cat-label';
    catLabel.textContent = catIcon + ' ' + catName;
    if (isLead) {
      var leadBadge = document.createElement('span');
      leadBadge.className = 'lead-pill';
      leadBadge.textContent = '今日頭條';
      catLabel.appendChild(leadBadge);
    }
    metaRow.appendChild(catLabel);

    if (scoreText !== null) {
      var badge = document.createElement('span');
      badge.className = 'score-badge';
      badge.setAttribute('data-tier', tier);
      badge.textContent = '★ ' + scoreText + ' / 10';
      metaRow.appendChild(badge);
    }
    article.appendChild(metaRow);

    // Article title
    h3.className = 'card-title';
    var titleLink = h3.querySelector('a');
    var originalHref = titleLink ? titleLink.getAttribute('href') : null;
    if (titleLink) {
      titleLink.setAttribute('target', '_blank');
      titleLink.setAttribute('rel', 'noopener noreferrer');
    }
    article.appendChild(h3);

    // Categorize body nodes
    var insights = [];
    var tagLine = null;
    var references = [];
    var rest = [];

    bodyNodes.forEach(function (node) {
      if (!node || node.tagName === 'HR') return;
      if (isTagLine(node)) {
        tagLine = node;
      } else if (isInsightBlock(node)) {
        insights.push(node);
      } else if (node.tagName === 'DETAILS') {
        node.classList.add('card-references');
        references.push(node);
      } else if (isSourceLine(node)) {
        polishSourceLine(node);
        rest.push(node);
      } else {
        if (node.tagName === 'P') node.classList.add('card-summary');
        rest.push(node);
      }
    });

    rest.forEach(function (node) { article.appendChild(node); });

    if (insights.length > 0) {
      var insightBox = document.createElement('div');
      insightBox.className = 'card-insights';
      insights.forEach(function (node) { insightBox.appendChild(node); });
      article.appendChild(insightBox);
    }

    references.forEach(function (node) { article.appendChild(node); });

    // Card footer: tag chips + Read Original link
    if (tagLine || originalHref) {
      var footer = document.createElement('div');
      footer.className = 'card-footer';

      var tagsWrap = document.createElement('div');
      tagsWrap.className = 'card-tags';
      if (tagLine) {
        var codes = tagLine.querySelectorAll('code');
        if (codes.length > 0) {
          codes.forEach(function (c) {
            var chip = document.createElement('span');
            chip.className = 'card-tag';
            chip.textContent = c.textContent.trim();
            tagsWrap.appendChild(chip);
          });
        } else {
          tagsWrap.appendChild(tagLine);
        }
      }
      footer.appendChild(tagsWrap);

      if (originalHref) {
        var readMore = document.createElement('a');
        readMore.className = 'card-read-more';
        readMore.href = originalHref;
        readMore.target = '_blank';
        readMore.rel = 'noopener noreferrer';
        readMore.textContent = '閱讀原文 ↗';
        footer.appendChild(readMore);
      }

      article.appendChild(footer);
    }

    return article;
  }

  /** Transform a daily briefing page into sticky category filter + collapsible TOC + magazine cards */
  function setupBriefingPage() {
    var main = document.querySelector('.main-content');
    if (!main || document.querySelector('.home-page') || document.querySelector('.home-intro')) {
      return;
    }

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
      // Fallback for empty / non-standard pages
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

    // Gather TOC groups and stray <hr> appearing before the first section H2
    var preNodesToRemove = [];
    var tocDrawerBody = document.createElement('div');
    tocDrawerBody.className = 'toc-drawer-body';
    var hasToc = false;

    var cursor = main.firstElementChild;
    while (cursor && cursor !== firstSectionH2) {
      var nextCursor = cursor.nextElementSibling;
      if (cursor.tagName === 'BLOCKQUOTE') {
        cursor.classList.add('briefing-summary-banner');
      } else if (cursor.tagName === 'HR') {
        preNodesToRemove.push(cursor);
      } else if (cursor.tagName === 'P') {
        var strong = cursor.querySelector('strong');
        if (strong && cursor.textContent.trim() === strong.textContent.trim()) {
          var matchedCat = catByName[strong.textContent.trim()];
          if (!matchedCat) {
            var resolved = catByCompact[normalizeCatKey(strong.textContent.trim())];
            if (resolved) matchedCat = catByName[resolved];
          }
          if (matchedCat) {
            var tocGroup = document.createElement('div');
            tocGroup.className = 'toc-group';
            tocGroup.appendChild(cursor);
            if (nextCursor && nextCursor.tagName === 'OL') {
              var olNode = nextCursor;
              nextCursor = olNode.nextElementSibling;
              olNode.querySelectorAll('li').forEach(function (li) {
                replaceScoreInElement(li, true);
              });
              tocGroup.appendChild(olNode);
            }
            tocDrawerBody.appendChild(tocGroup);
            matchedCat.tocGroups.push(tocGroup);
            hasToc = true;
          }
        }
      }
      cursor = nextCursor;
    }

    preNodesToRemove.forEach(function (hr) {
      if (hr.parentNode) hr.parentNode.removeChild(hr);
    });

    // Build sticky category filter bar
    var totalCount = categories.reduce(function (sum, c) { return sum + c.count; }, 0);
    var bar = document.createElement('nav');
    bar.className = 'category-filter-bar';
    bar.setAttribute('aria-label', '新聞分類篩選');

    var pills = [];
    function createPill(value, label, count) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-pill';
      btn.setAttribute('data-cat', value);
      btn.innerHTML = label + ' <span class="cat-count">' + count + '</span>';
      bar.appendChild(btn);
      pills.push(btn);
      return btn;
    }

    createPill('all', '📰 全部', totalCount);
    categories.forEach(function (c) {
      createPill(c.name, categoryIcon(c.name) + ' ' + c.name, c.count);
    });

    var introQuote = main.querySelector('.briefing-summary-banner');
    var anchorBefore = introQuote ? introQuote.nextSibling : firstSectionH2;
    main.insertBefore(bar, anchorBefore);

    // Insert collapsible TOC drawer right after filter bar
    if (hasToc) {
      var tocDrawer = document.createElement('details');
      tocDrawer.className = 'toc-drawer';
      var tocSummary = document.createElement('summary');
      tocSummary.className = 'toc-drawer-summary';
      tocSummary.textContent = '📑 本期快速目錄（共 ' + totalCount + ' 則）';
      tocDrawer.appendChild(tocSummary);
      tocDrawer.appendChild(tocDrawerBody);
      main.insertBefore(tocDrawer, bar.nextSibling);
    }

    // Cardify every category section
    var leadAssigned = false;
    categories.forEach(function (c, catIndex) {
      var catIcon = categoryIcon(c.name);
      var catTheme = categoryThemeKey(c.name);
      var h2 = c.rawNodes[0];

      var section = document.createElement('section');
      section.className = 'cat-section';
      section.setAttribute('data-cat-theme', catTheme);

      var secHead = document.createElement('div');
      secHead.className = 'cat-section-header';
      secHead.innerHTML =
        '<span class="cat-section-icon" aria-hidden="true">' + catIcon + '</span>' +
        '<h2 class="cat-section-title"></h2>' +
        '<span class="cat-section-count">' + c.count + ' 則</span>';
      secHead.querySelector('.cat-section-title').textContent = c.name;
      section.appendChild(secHead);

      var grid = document.createElement('div');
      grid.className = 'cat-cards-grid';

      // Slice rawNodes[1..] into article cards
      var bodySlice = c.rawNodes.slice(1);
      var pendingAnchor = null;
      var currentH3 = null;
      var currentAnchor = null;
      var currentNodes = [];

      function flushArticle() {
        if (!currentH3) return;
        var isLead = !leadAssigned && catIndex === 0;
        if (isLead) leadAssigned = true;
        grid.appendChild(
          buildArticleCard(currentH3, currentNodes, currentAnchor, c.name, catIcon, catTheme, isLead)
        );
        currentH3 = null;
        currentAnchor = null;
        currentNodes = [];
      }

      bodySlice.forEach(function (node) {
        var anchorId = isAnchorHolder(node);
        if (anchorId) {
          flushArticle();
          pendingAnchor = anchorId;
          if (node.parentNode) node.parentNode.removeChild(node);
          return;
        }
        if (node.tagName === 'H3') {
          flushArticle();
          currentH3 = node;
          currentAnchor = pendingAnchor;
          pendingAnchor = null;
          return;
        }
        if (currentH3) {
          currentNodes.push(node);
        } else if (node.parentNode) {
          node.parentNode.removeChild(node);
        }
      });
      flushArticle();

      section.appendChild(grid);
      main.insertBefore(section, h2);
      if (h2.parentNode) h2.parentNode.removeChild(h2);

      // Clean up any leftover HR nodes still attached to main
      bodySlice.forEach(function (node) {
        if (node.parentNode === main) main.removeChild(node);
      });

      c.sectionEl = section;
    });

    function resolveCat(raw) {
      if (!raw || raw === 'all') return 'all';
      if (catByName[raw]) return raw;
      var compact = normalizeCatKey(raw);
      return catByCompact[compact] || 'all';
    }

    function applyFilter(selected, updateUrl) {
      var active = resolveCat(selected);

      pills.forEach(function (btn) {
        var isActive = btn.getAttribute('data-cat') === active;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      categories.forEach(function (c) {
        var visible = active === 'all' || c.name === active;
        if (c.sectionEl) c.sectionEl.classList.toggle('hz-hidden', !visible);
        c.tocGroups.forEach(function (g) { g.classList.toggle('hz-hidden', !visible); });
      });

      try { localStorage.setItem('horizon-cat', active); } catch (e) { /* noop */ }

      if (updateUrl && window.history && window.history.replaceState) {
        try {
          var url = new URL(window.location.href);
          if (active === 'all') url.searchParams.delete('cat');
          else url.searchParams.set('cat', active);
          window.history.replaceState(null, '', url.toString());
        } catch (e) { /* noop */ }
      }
    }

    pills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-cat'), true);
      });
    });

    // Initial selection: URL ?cat=... > saved localStorage > 'all'
    var initial = 'all';
    try {
      var params = new URLSearchParams(window.location.search);
      var fromUrl = params.get('cat');
      if (fromUrl) {
        initial = fromUrl;
      } else {
        var saved = localStorage.getItem('horizon-cat');
        if (saved && (saved === 'all' || resolveCat(saved) !== 'all')) {
          initial = saved;
        }
      }
    } catch (e) { /* noop */ }

    applyFilter(initial, false);
  }

  /** Set up EN/中文 language toggle only when bilingual pages exist */
  function setupLanguageToggle() {
    var zhSection = document.getElementById('lang-zh');
    var enSection = document.getElementById('lang-en');
    var path = window.location.pathname.replace(/\/$/, '');
    var isBilingualArticle = /-(?:zh|en)(?:\.html)?$/.test(path);

    if (!(zhSection && enSection) && !isBilingualArticle) return;

    var toggle = document.createElement('div');
    toggle.className = 'lang-toggle';

    var btnEn = document.createElement('button');
    btnEn.textContent = 'EN';
    btnEn.type = 'button';

    var btnZh = document.createElement('button');
    btnZh.textContent = '中文';
    btnZh.type = 'button';

    toggle.appendChild(btnEn);
    toggle.appendChild(btnZh);
    document.body.appendChild(toggle);

    var saved = null;
    try { saved = localStorage.getItem('horizon-lang'); } catch (e) { /* noop */ }
    var currentLang = saved === 'en' ? 'en' : 'zh';

    function updateButtons(lang) {
      btnEn.classList.toggle('active', lang === 'en');
      btnZh.classList.toggle('active', lang !== 'en');
    }

    function showSection(lang) {
      if (!zhSection || !enSection) return;
      enSection.classList.toggle('hidden', lang !== 'en');
      zhSection.classList.toggle('hidden', lang === 'en');
    }

    function switchArticleLang(lang) {
      var fullPath = window.location.pathname;
      var target = null;
      if (lang === 'en' && /-zh(?:\.html)?$/.test(fullPath.replace(/\/$/, ''))) {
        target = fullPath.replace(/-zh(\.html)?$/, '-en$1').replace(/-zh\/$/, '-en/');
      } else if (lang === 'zh' && /-en(?:\.html)?$/.test(fullPath.replace(/\/$/, ''))) {
        target = fullPath.replace(/-en(\.html)?$/, '-zh$1').replace(/-en\/$/, '-zh/');
      }
      if (target) window.location.href = target;
    }

    function setLang(lang) {
      currentLang = lang;
      updateButtons(lang);
      try { localStorage.setItem('horizon-lang', lang); } catch (e) { /* noop */ }
      if (zhSection && enSection) showSection(lang);
      else switchArticleLang(lang);
    }

    btnEn.addEventListener('click', function () { setLang('en'); });
    btnZh.addEventListener('click', function () { setLang('zh'); });

    updateButtons(currentLang);
    if (zhSection && enSection) showSection(currentLang);
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupHeaderControls();
    setupBriefingPage();
    setupLanguageToggle();
  });
})();
