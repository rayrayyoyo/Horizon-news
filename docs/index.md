---
layout: default
title: 每日新聞簡報
---

{% assign tw_posts = site.posts | where: "lang", "zh-TW" %}
{% if tw_posts.size == 0 %}
  {% assign tw_posts = site.posts %}
{% endif %}
{% assign latest_post = tw_posts | first %}
{% assign total_issues = tw_posts.size %}

<div class="home-page">
  {% if latest_post %}
  <template id="hz-latest-raw">{{ latest_post.content }}</template>
  <div
    id="hz-frontpage"
    class="frontpage-root"
    data-latest-url="{{ latest_post.url | relative_url }}"
    data-latest-date="{{ latest_post.date | date: '%Y-%m-%d' }}"
    data-latest-title="{{ latest_post.title | escape }}"
    data-issue-num="{{ total_issues }}"
  >
    <!-- Hydrated immediately into 8:4 Bento Cover + 5-Section Showcase by horizon.js; clean fallback below -->
    <section class="fp-fallback-card">
      <div class="fp-kicker">最新一期 · 第 {{ total_issues }} 期 · {{ latest_post.date | date: "%Y-%m-%d" }}</div>
      <h1 class="fp-fallback-title">{{ latest_post.title }}</h1>
      <a class="editorial-btn editorial-btn-primary" href="{{ latest_post.url | relative_url }}">進入閱讀今日完整簡報 →</a>
    </section>
  </div>
  {% else %}
  <section class="fp-fallback-card">
    <div class="fp-kicker">HORIZON FAMILY DAILY</div>
    <h1 class="fp-fallback-title">每日新聞簡報</h1>
    <p class="fp-fallback-desc">尚無已發佈的簡報。請在 GitHub Actions 觸發一次 <strong>Daily Horizon Summary</strong>，幾分鐘後頭版就會自動登場！</p>
  </section>
  {% endif %}

  <section class="archive-section" aria-label="往期合訂本存檔">
    <div class="section-rule-head">
      <div>
        <span class="section-kicker">BACK ISSUES · 報刊合訂本</span>
        <h2 class="section-title">近期簡報存檔</h2>
      </div>
      <div class="archive-head-actions">
        <button type="button" id="btn-home-search" class="editorial-btn editorial-btn-ghost">🔍 搜尋往期新聞</button>
        <a class="editorial-btn editorial-btn-ghost" href="{{ '/feed-zh.xml' | relative_url }}">RSS 訂閱 ↗</a>
      </div>
    </div>

    <div class="archive-grid" id="hz-archive-grid">
      {% for post in tw_posts limit:24 %}
        {% assign issue_num = total_issues | minus: forloop.index0 %}
        <a class="archive-card{% if forloop.first %} is-latest{% endif %}" href="{{ post.url | relative_url }}" data-archive-date="{{ post.date | date: '%Y-%m-%d' }}">
          <div class="archive-card-top">
            <span class="archive-issue">NO. {% if issue_num < 10 %}00{% elsif issue_num < 100 %}0{% endif %}{{ issue_num }}</span>
            <time class="archive-date" datetime="{{ post.date | date: '%Y-%m-%d' }}">{{ post.date | date: "%Y.%m.%d" }}</time>
            {% if forloop.first %}<span class="archive-latest-tag">最新</span>{% endif %}
          </div>
          <h3 class="archive-headline">{{ post.date | date: "%Y 年 %m 月 %d 日" }} 每日新聞簡報</h3>
          <div class="archive-meta" data-archive-meta>點擊閱讀當日全版精選</div>
        </a>
      {% else %}
        <div class="archive-empty">尚無已發佈的往期簡報。</div>
      {% endfor %}
    </div>
  </section>
</div>
