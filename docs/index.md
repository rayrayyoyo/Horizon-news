---
layout: default
title: 每日新聞簡報
---

{% assign tw_posts = site.posts | where: "lang", "zh-TW" %}
{% if tw_posts.size == 0 %}
  {% assign tw_posts = site.posts %}
{% endif %}
{% assign latest_post = tw_posts | first %}

<div class="home-page">
  {% if latest_post %}
  <section class="home-hero-card">
    <div class="home-hero-accent" aria-hidden="true"></div>
    <div class="home-hero-meta">
      <span class="home-badge">最新一期 · {{ latest_post.date | date: "%Y-%m-%d" }}</span>
      <span class="home-update-note">每天清晨 06:15 自動精選</span>
    </div>
    <h1 class="home-hero-title">今天值得關注的五大主題</h1>
    <p class="home-hero-desc">AI 每日整理重點摘要、事件背景與生活影響，點下方按鈕即可直接閱讀，支援右上角切換「大字體」與「深淺色」。</p>

    <div class="home-primary-cta-row">
      <a class="home-primary-cta" href="{{ latest_post.url | relative_url }}?cat=all">
        開始閱讀今日簡報（{{ latest_post.date | date: "%m/%d" }}） →
      </a>
    </div>

    <div class="home-cat-label">或直接切換單一主題：</div>
    <div class="home-cat-shortcuts">
      <a class="cat-pill" href="{{ latest_post.url | relative_url }}?cat=%E5%8F%B0%E7%81%A3%E8%88%87%E5%9C%8B%E9%9A%9B%E7%84%A6%E9%BB%9E">🌏 台灣與國際焦點</a>
      <a class="cat-pill" href="{{ latest_post.url | relative_url }}?cat=%E5%8F%B0%E7%81%A3%E6%94%BF%E6%B2%BB%E8%88%87%E5%85%A9%E5%B2%B8%E5%A4%96%E4%BA%A4">🏛️ 台灣政治與兩岸外交</a>
      <a class="cat-pill" href="{{ latest_post.url | relative_url }}?cat=AI%20%E8%88%87%E7%A7%91%E6%8A%80%E6%96%B0%E7%9F%A5">🤖 AI 與科技新知</a>
      <a class="cat-pill" href="{{ latest_post.url | relative_url }}?cat=%E8%B2%A1%E7%B6%93%E8%88%87%E6%8A%95%E8%B3%87%E5%B8%82%E5%A0%B4">📈 財經與投資市場</a>
      <a class="cat-pill" href="{{ latest_post.url | relative_url }}?cat=%E9%96%8B%E7%99%BC%E8%80%85%E8%88%87%E9%96%8B%E6%BA%90%E5%8B%95%E6%85%8B">💻 開發者與開源動態</a>
    </div>
  </section>
  {% else %}
  <section class="home-hero-card">
    <h1 class="home-hero-title">每日新聞簡報</h1>
    <p class="home-hero-desc">每天早上由 AI 自動精選重要新聞並整理繁體中文重點摘要。</p>
  </section>
  {% endif %}

  <section class="home-section">
    <div class="home-section-head">
      <h2>近期簡報存檔</h2>
      <a class="rss-link-pill" href="{{ '/feed-zh.xml' | relative_url }}" aria-label="訂閱 RSS">
        <svg viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="currentColor" d="M128.081 415.959c0 35.369-28.672 64.041-64.041 64.041S0 451.328 0 415.959s28.672-64.041 64.041-64.041 64.04 28.673 64.04 64.041zm175.66 47.25c-8.354-154.6-132.185-278.587-286.95-286.95C7.656 175.765 0 183.105 0 192.253v48.069c0 8.415 6.49 15.472 14.887 16.018 111.832 7.284 201.473 96.702 208.772 208.772.547 8.397 7.604 14.887 16.018 14.887h48.069c9.149.001 16.489-7.655 15.995-16.79zm144.249.288C439.596 229.677 251.465 40.445 16.503 32.01 7.473 31.686 0 38.981 0 48.016v48.068c0 8.625 6.835 15.645 15.453 15.999 191.179 7.839 344.627 161.316 352.465 352.465.353 8.618 7.373 15.453 15.999 15.453h48.068c9.034-.001 16.329-7.474 16.005-16.504z"/></svg>
        RSS 訂閱
      </a>
    </div>

    <ul class="digest-list">
      {% for post in tw_posts limit:30 %}
        <li>
          <a class="digest-card" href="{{ post.url | relative_url }}">
            <span class="digest-date-box">
              <span class="digest-date-md">{{ post.date | date: "%m/%d" }}</span>
              <span class="digest-date-yr">{{ post.date | date: "%Y" }}</span>
            </span>
            <span class="digest-info">
              <span class="digest-title">{{ post.date | date: "%Y 年 %m 月 %d 日" }} 每日新聞簡報</span>
              <span class="digest-sub">繁體中文精選摘要 · 支援分類篩選</span>
            </span>
            {% if forloop.first %}
              <span class="latest-badge">最新一期</span>
            {% else %}
              <span class="digest-arrow" aria-hidden="true">→</span>
            {% endif %}
          </a>
        </li>
      {% else %}
        <li class="digest-empty">尚無已發佈的簡報。請在 GitHub Actions 觸發一次 <strong>Daily Horizon Summary</strong>，幾分鐘後就會出現在這裡！</li>
      {% endfor %}
    </ul>
  </section>
</div>
