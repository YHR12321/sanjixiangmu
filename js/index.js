/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/index.js  首页：猜你喜欢信息流 / 无限加载
   ============================================================ */

(function () {
  'use strict';

  var feedEl = YHR.qs('#yhrFeed');
  var moreEl = YHR.qs('#yhrFeedMore');

  var state = {
    games: {},
    recommend: [],
    shown: 0,
    batch: 4,
    done: false,
    loading: false
  };

  /* ---------------- 推荐卡片 ---------------- */
  function gameCard(game) {
    var installed = YHR.isInstalled(game.id);
    var tags = game.tags.slice(0, 3).map(function (tag) {
      return '<span class="yhr_tag">' + YHR.escapeHtml(tag) + '</span>';
    }).join('');
    var artwork = (game.shots && game.shots[0]) || game.cover;

    return (
      '<div class="yhr_home-card yhr_reveal" data-game="' + game.id + '" role="link" tabindex="0">' +
        '<span class="yhr_home-cover">' +
          '<img src="' + artwork + '" alt="' + YHR.escapeHtml(game.name) + ' 游戏画面" loading="lazy">' +
          (game.isNew ? '<span class="yhr_home-flag">新游</span>' : '') +
          '<span class="yhr_home-score">' + YHR.icon('star-fill') + game.rating.toFixed(1) + '</span>' +
        '</span>' +
        '<span class="yhr_home-body">' +
          '<span class="yhr_home-name">' + YHR.escapeHtml(game.name) + '</span>' +
          '<span class="yhr_home-desc">' + YHR.escapeHtml(game.summary) + '</span>' +
          '<span class="yhr_home-tags">' + tags + '</span>' +
          '<span class="yhr_home-foot">' +
            '<span class="yhr_home-meta">' + YHR.icon('download') +
              YHR.escapeHtml(game.download) + '下载 · ' + YHR.escapeHtml(game.ratingCount) + '评价</span>' +
            '<button class="yhr_install' + (installed ? ' is-done' : '') + '" type="button" data-install="' +
              game.id + '">' + (installed ? '已安装' : '下载') + '</button>' +
          '</span>' +
        '</span>' +
      '</div>'
    );
  }

  function renderBatch() {
    if (state.done || state.loading) return;
    state.loading = true;

    window.setTimeout(function () {
      var slice = state.recommend.slice(state.shown, state.shown + state.batch);
      var html = '';

      slice.forEach(function (item) {
        var game = state.games[item.gameId];
        if (game) html += gameCard(game);
      });

      if (html) {
        feedEl.insertAdjacentHTML('beforeend', html);
      }

      state.shown += slice.length;
      state.loading = false;

      YHR.observeReveal(feedEl);

      if (state.shown >= state.recommend.length) {
        finishFeed();
      } else {
        moreEl.innerHTML = '<div class="yhr_loader">正在加载更多</div>';
      }
    }, 320);
  }

  function finishFeed() {
    state.done = true;
    moreEl.innerHTML = '<div class="yhr_feed-end">已经到底啦，去游戏库发现更多好游戏吧 ~</div>';
    if (feedObserver) feedObserver.disconnect();
  }

  var feedObserver = null;

  function initInfiniteScroll() {
    if (!('IntersectionObserver' in window)) {
      moreEl.addEventListener('click', renderBatch);
      return;
    }
    feedObserver = new IntersectionObserver(
      function (entries) {
        if (entries[0].isIntersecting) renderBatch();
      },
      { rootMargin: '220px 0px' }
    );
    feedObserver.observe(moreEl);
  }

  /* ---------------- 下载按钮与卡片跳转 ---------------- */
  feedEl.addEventListener('click', function (event) {
    var button = event.target.closest('[data-install]');
    if (button) {
      event.preventDefault();
      event.stopPropagation();

      var gameId = button.getAttribute('data-install');
      var game = state.games[gameId];
      YHR.installGame(gameId);
      button.classList.add('is-done');
      button.textContent = '已安装';
      YHR.toast('《' + (game ? game.name : '游戏') + '》已开始下载（演示）');
      return;
    }

    var card = event.target.closest('[data-game]');
    if (card) {
      window.location.href = 'detail.html?id=' + encodeURIComponent(card.getAttribute('data-game'));
    }
  });

  feedEl.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var card = event.target.closest('[data-game]');
    if (!card) return;
    event.preventDefault();
    window.location.href = 'detail.html?id=' + encodeURIComponent(card.getAttribute('data-game'));
  });

  /* ---------------- 数据加载 ---------------- */
  function loadData() {
    feedEl.innerHTML = '';
    for (var i = 0; i < 3; i += 1) {
      feedEl.insertAdjacentHTML('beforeend', '<div class="yhr_skeleton yhr_home-skeleton"></div>');
    }
    moreEl.innerHTML = '<div class="yhr_loader">正在加载更多</div>';

    Promise.all([YHR.fetchJSON('data/feed.json'), YHR.fetchJSON('data/games.json')])
      .then(function (result) {
        var feed = result[0];
        var games = result[1].games;

        games.forEach(function (game) {
          state.games[game.id] = game;
        });

        state.recommend = feed.recommend;
        state.shown = 0;
        state.done = false;

        feedEl.innerHTML = '';
        renderBatch();
        initInfiniteScroll();
      })
      .catch(function (error) {
        feedEl.innerHTML =
          '<div class="yhr_error">数据加载失败，请通过本地服务器打开页面。<br>例如执行：python -m http.server 8080<br><small>' +
          YHR.escapeHtml(error.message) +
          '</small></div>';
        moreEl.innerHTML = '';
      });
  }

  loadData();
})();