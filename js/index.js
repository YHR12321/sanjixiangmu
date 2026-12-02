/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/index.js  首页：搜索 / 频道 / 编辑推荐 / 广告卡
   ============================================================ */

(function () {
  'use strict';

  var feedEl = YHR.qs('[data-yhr-home]');
  var aiBtn = YHR.qs('[data-yhr-ai]');

  /* ---------------- AI 入口 ---------------- */
  if (aiBtn) {
    aiBtn.addEventListener('click', function () {
      YHR.toast('AI 推荐已开启：根据你的口味挑选游戏（演示）');
    });
  }

  /* ---------------- 编辑推荐大卡 ---------------- */
  function featureCard(item) {
    return (
      '<article class="yhr_feature-card yhr_reveal">' +
        '<a class="yhr_feature-link" href="detail.html?id=' + encodeURIComponent(item.gameId) + '">' +
          '<div class="yhr_feature-art">' +
            '<img src="' + item.art + '" alt="' + YHR.escapeHtml(item.name) + ' 游戏宣传图">' +
            '<div class="yhr_feature-note">' +
              '<span class="yhr_feature-badge">' + YHR.icon('edit') + YHR.escapeHtml(item.badge) + '</span>' +
              '<p class="yhr_feature-headline">' + YHR.escapeHtml(item.headline) + '</p>' +
              '<p class="yhr_feature-sub">' + YHR.escapeHtml(item.subline) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="yhr_feature-info">' +
            '<img class="yhr_feature-icon" src="' + item.icon + '" alt="' + YHR.escapeHtml(item.name) + ' 游戏图标">' +
            '<div class="yhr_feature-text">' +
              '<h2>' + YHR.escapeHtml(item.name) + '</h2>' +
              '<p>' + YHR.escapeHtml(item.meta) + '</p>' +
            '</div>' +
            '<div class="yhr_feature-score"><span>TapTap</span><strong>' + YHR.escapeHtml(item.score) + '</strong></div>' +
          '</div>' +
        '</a>' +
      '</article>'
    );
  }

  /* ---------------- 广告资讯卡 ---------------- */
  function storyCard(item) {
    var badges = item.badges.map(function (badge) {
      return '<span>' + YHR.icon('trend') + YHR.escapeHtml(badge) + '</span>';
    }).join('');

    return (
      '<article class="yhr_story-card yhr_reveal">' +
        '<a class="yhr_story-visual" href="detail.html?id=' + encodeURIComponent(item.gameId) + '">' +
          '<span class="yhr_story-panel"><img src="' + item.left + '" alt="' + YHR.escapeHtml(item.name) + ' 游戏画面一"></span>' +
          '<span class="yhr_story-panel"><img src="' + item.right + '" alt="' + YHR.escapeHtml(item.name) + ' 游戏画面二"></span>' +
          '<span class="yhr_story-logo">' + YHR.escapeHtml(item.name) + '</span>' +
          '<span class="yhr_story-coin">' + YHR.icon('star-fill') + '125680</span>' +
          '<span class="yhr_story-bubble">' + YHR.escapeHtml(item.bubble) + '</span>' +
          '<span class="yhr_story-caption">' + YHR.escapeHtml(item.caption) + '</span>' +
        '</a>' +
        '<div class="yhr_story-info">' +
          '<div class="yhr_story-head">' +
            '<h2>' + YHR.escapeHtml(item.name) + '<em class="yhr_story-ad">AD</em></h2>' +
            '<button class="yhr_story-more" type="button" data-more aria-label="更多内容">' + YHR.icon('dots') + '</button>' +
          '</div>' +
          '<p class="yhr_story-tagline">' + YHR.escapeHtml(item.tagline) + '</p>' +
          '<div class="yhr_story-badges">' + badges + '</div>' +
          '<div class="yhr_story-score"><span>TapTap</span><strong>' + YHR.escapeHtml(item.score) + '</strong></div>' +
        '</div>' +
      '</article>'
    );
  }

  /* ---------------- 更多推荐卡 ---------------- */
  function recCard(item) {
    return (
      '<article class="yhr_rec-card yhr_reveal">' +
        '<a class="yhr_rec-link" href="detail.html?id=' + encodeURIComponent(item.gameId) + '">' +
          '<span class="yhr_rec-art">' +
            '<img src="' + item.art + '" alt="' + YHR.escapeHtml(item.name) + ' 游戏宣传图" loading="lazy">' +
            '<span class="yhr_rec-badge">' + YHR.escapeHtml(item.badge) + '</span>' +
            '<span class="yhr_rec-score">' + YHR.icon('star-fill') + YHR.escapeHtml(item.score) + '</span>' +
          '</span>' +
          '<span class="yhr_rec-body">' +
            '<span class="yhr_rec-head">' +
              '<strong>' + YHR.escapeHtml(item.name) + '</strong>' +
              '<em>' + YHR.escapeHtml(item.meta) + '</em>' +
            '</span>' +
            '<span class="yhr_rec-tagline">' + YHR.escapeHtml(item.tagline) + '</span>' +
            '<span class="yhr_rec-foot">' +
              '<span class="yhr_rec-tip">' + YHR.icon('download') + YHR.escapeHtml(item.download) + ' 下载</span>' +
              '<span class="yhr_install">下载</span>' +
            '</span>' +
          '</span>' +
        '</a>' +
      '</article>'
    );
  }

  function moreSection(list) {
    if (!list || !list.length) return '';
    return (
      '<section class="yhr_home-more">' +
        '<div class="yhr_home-more-head">' +
          '<h2 class="yhr_home-more-title">为你推荐</h2>' +
          '<span class="yhr_home-more-sub">根据你的口味挑选</span>' +
        '</div>' +
        '<div class="yhr_rec-list">' + list.map(recCard).join('') + '</div>' +
      '</section>'
    );
  }

  /* ---------------- 渲染 ---------------- */
  function renderHome(data) {
    feedEl.innerHTML =
      featureCard(data.featured) +
      storyCard(data.story) +
      moreSection(data.more);
    YHR.observeReveal(feedEl);
  }

  feedEl.addEventListener('click', function (event) {
    var more = event.target.closest('[data-more]');
    if (!more) return;
    event.preventDefault();
    YHR.toast('更多内容正在准备中（演示）');
  });

  /* ---------------- 数据加载 ---------------- */
  function loadHome() {
    feedEl.innerHTML =
      '<div class="yhr_skeleton yhr_feed-skeleton"></div>' +
      '<div class="yhr_skeleton yhr_feed-skeleton"></div>';

    YHR.fetchJSON('data/home.json')
      .then(renderHome)
      .catch(function (error) {
        feedEl.innerHTML =
          '<div class="yhr_error">首页数据加载失败，请通过本地服务器打开页面。<br>例如执行：python -m http.server 8080<br><small>' +
          YHR.escapeHtml(error.message) + '</small></div>';
      });
  }

  loadHome();
})();