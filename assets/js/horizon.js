(function () {
  'use strict';

  /** Replace ⭐️ N/10 with a colored badge in h2, h3, and li elements */
  function processScoreBadges() {
    var scoreRe = /⭐️\s*(\d+(?:\.\d+)?)\/10/;
    var targets = document.querySelectorAll('.main-content h2, .main-content h3, .main-content li');
    targets.forEach(function (el) {
      var m = el.innerHTML.match(scoreRe);
      if (!m) return;
      var score = parseFloat(m[1]);
      var tier;
      if (score >= 9) tier = 'high';
      else if (score >= 7) tier = 'good';
      else if (score >= 5) tier = 'mid';
      else tier = 'low';
      el.innerHTML = el.innerHTML.replace(
        scoreRe,
        '<span class="score-badge" data-tier="' + tier + '">' + m[1] + '</span>'
      );
    });
  }

  /** Add semantic classes to tag lines and source lines */
  function markSemanticElements() {
    var paragraphs = document.querySelectorAll('.main-content p');
    paragraphs.forEach(function (p) {
      var text = p.textContent.trim();

      if (/^(Tags|標籤|标签|الوسوم)\s*:/.test(text)) {
        p.classList.add('tag-line');
        return;
      }

      if (/^(rss|reddit|github|hackernews|hn|telegram|google_news|gdelt|twitter|openbb)\s*·/i.test(text)) {
        p.classList.add('source-line');
        return;
      }
    });
  }

  function categoryIcon(name) {
    if (/政治|兩岸|外交|國會|立院|Politics/i.test(name)) return '🏛️';
    if (/台灣|臺灣|國際|焦點|Taiwan|World/i.test(name)) return '🌏';
    if (/AI|科技|Tech/i.test(name)) return '🤖';
    if (/財經|投資|金融|Finance/i.test(name)) return '📈';
    if (/開發|開源|程式|Dev|GitHub/i.test(name)) return '💻';
    return '📰';
  }

  /** Build interactive category filter tabs on daily briefing pages */
  function setupCategoryFilter() {
    var main = document.querySelector('.main-content');
    if (!main || document.querySelector('.home-intro')) return;

    // Collect article category sections (each h2 followed by at least one h3 before the next h2)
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
            nodes: sectionNodes,
            tocNodes: []
          });
        }
        i = j;
      } else {
        i += 1;
      }
    }

    if (categories.length === 0) return;

    // Match TOC groups (<p><strong>Category Name</strong></p> + <ol>) appearing before the first section h2
    var firstSectionH2 = categories[0].nodes[0];
    function normalizeCatKey(value) {
      return (value || '').replace(/\s+/g, '').replace(/臺/g, '台');
    }

    var catByName = {};
    var catByCompact = {};
    categories.forEach(function (c) {
      catByName[c.name] = c;
      catByCompact[normalizeCatKey(c.name)] = c.name;
    });

    var node = main.firstElementChild;
    while (node && node !== firstSectionH2) {
      if (node.tagName === 'P') {
        var strong = node.querySelector('strong');
        if (strong && node.textContent.trim() === strong.textContent.trim()) {
          var matched = catByName[strong.textContent.trim()];
          if (matched) {
            matched.tocNodes.push(node);
            if (node.nextElementSibling && node.nextElementSibling.tagName === 'OL') {
              matched.tocNodes.push(node.nextElementSibling);
            }
          }
        }
      }
      node = node.nextElementSibling;
    }

    // Add a "Back to home" link at the very top of the post
    var homeMeta = document.querySelector('meta[name="horizon-home-url"]');
    var homeHref = (homeMeta && homeMeta.getAttribute('content')) || '/';
    var topNav = document.createElement('div');
    topNav.className = 'post-top-nav';
    var backLink = document.createElement('a');
    backLink.className = 'back-home-link';
    backLink.href = homeHref;
    backLink.textContent = '← 回到簡報目錄';
    topNav.appendChild(backLink);
    main.insertBefore(topNav, main.firstChild);

    // Build filter bar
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

    // Place bar right after the summary blockquote (or at top of main content)
    var introQuote = main.querySelector('blockquote');
    if (introQuote && introQuote.parentNode === main) {
      main.insertBefore(bar, introQuote.nextSibling);
    } else {
      main.insertBefore(bar, topNav.nextSibling);
    }

    function resolveCat(raw) {
      if (!raw || raw === 'all') return 'all';
      if (catByName[raw]) return raw;
      var compact = normalizeCatKey(raw);
      return catByCompact[compact] || 'all';
    }

    function applyFilter(selected, updateUrl) {
      var active = resolveCat(selected);

      pills.forEach(function (btn) {
        if (btn.getAttribute('data-cat') === active) {
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
        } else {
          btn.classList.remove('active');
          btn.setAttribute('aria-pressed', 'false');
        }
      });

      categories.forEach(function (c) {
        var visible = active === 'all' || c.name === active;
        c.nodes.forEach(function (n) { n.classList.toggle('hz-hidden', !visible); });
        c.tocNodes.forEach(function (n) { n.classList.toggle('hz-hidden', !visible); });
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

    // Determine initial selection: URL ?cat=... > saved localStorage > 'all'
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
    document.body.insertBefore(toggle, document.body.firstChild);

    var saved = null;
    try { saved = localStorage.getItem('horizon-lang'); } catch (e) { /* noop */ }
    var currentLang = saved === 'en' ? 'en' : 'zh';

    function updateButtons(lang) {
      if (lang === 'en') {
        btnEn.classList.add('active');
        btnZh.classList.remove('active');
      } else {
        btnZh.classList.add('active');
        btnEn.classList.remove('active');
      }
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
    processScoreBadges();
    markSemanticElements();
    setupCategoryFilter();
    setupLanguageToggle();
  });
})();
