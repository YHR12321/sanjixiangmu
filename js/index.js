/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/index.js  首页：轮播图 / 推荐流 / 无限加载
   ============================================================ */

(function () {
  'use strict';

  var feedEl = YHR.qs('#yhrFeed');
  var moreEl = YHR.qs('#yhrFeedMore');
  var bannerEl = YHR.qs('#yhrBanner');
  var trackEl = YHR.qs('#yhrBannerTrack');
  var dotsEl = YHR.qs('#yhrBannerDots');

  var state = {
    games: {},
    recommend: [],
    shown: 0,
    batch: 4,
    done: false,
    loading: false
  };

  var bannerIndex = 0;
  var bannerCount = 0;
  var bannerTimer = null;
  var bannerPaused = false;

  /* ---------------- 轮播图 ---------------- */
  function renderBanners(banners) {
    bannerCount = banners.length;
    banners.forEach(function (item, index) {
      var game = state.games[item.gameId];
      var link = game ? 'detail.html?id=' + encodeURIComponent(item.gameId) : 'library.html';
      trackEl.insertAdjacentHTML(
        'beforeend',
        '<a class="yhr_banner-item" href="' + link + '" aria-label="' + YHR.escapeHtml(item.title) + '">' +
          '<img src="' + item.image + '" alt="' + YHR.escapeHtml(item.title) + '" draggable="false">' +
          '<span class="yhr_banner-mask"></span>' +
          '<span class="yhr_banner-text">' +
            '<em class="yhr_banner-tag">' + YHR.escapeHtml(item.tag) + '</em>' +
            '<strong class="yhr_banner-title">' + YHR.escapeHtml(item.title) + '</strong>' +
            '<span class="yhr_banner-sub">' + YHR.escapeHtml(item.subtitle) + '</span>' +
          '</span>' +
        '</a>'
      );
      dotsEl.insertAdjacentHTML(
        'beforeend',
        '<button class="yhr_banner-dot' + (index === 0 ? ' is-active' : '') +
          '" type="button" aria-label="第' + (index + 1) + '张"></button>'
      );
    });

    var dots = YHR.qsa('.yhr_banner-dot', dotsEl);
    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        goBanner(index);
        restartAutoplay();
      });
    });

    bindSwipe();
    startAutoplay();
  }

  function goBanner(index) {
    if (!bannerCount) return;
    bannerIndex = (index + bannerCount) % bannerCount;
    trackEl.style.transform = 'translateX(-' + bannerIndex * 100 + '%)';
    YHR.qsa('.yhr_banner-dot', dotsEl).forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === bannerIndex);
    });
  }

  function startAutoplay() {
    stopAutoplay();
    bannerTimer = window.setInterval(function () {
      if (!bannerPaused) goBanner(bannerIndex + 1);
    }, 4500);
  }

  function stopAutoplay() {
    window.clearInterval(bannerTimer);
    bannerTimer = null;
  }

  function restartAutoplay() {
    if (!bannerPaused) startAutoplay();
  }

  function bindSwipe() {
    var startX = 0;
    var moved = false;
    var tracking = false;

    bannerEl.addEventListener('pointerdown', function (event) {
      tracking = true;
      moved = false;
      startX = event.clientX;
      bannerPaused = true;
      stopAutoplay();
    });

    bannerEl.addEventListener('pointermove', function (event) {
      if (!tracking) return;
      if (Math.abs(event.clientX - startX) > 8) moved = true;
    });

    function endSwipe(event) {
      if (!tracking) return;
      tracking = false;
      var delta = event.clientX - startX;
      if (moved && Math.abs(delta) > 40) {
        goBanner(bannerIndex + (delta < 0 ? 1 : -1));
      }
      bannerPaused = false;
      startAutoplay();
    }

    bannerEl.addEventListener('pointerup', endSwipe);
    bannerEl.addEventListener('pointercancel', endSwipe);
    bannerEl.addEventListener('pointerleave', function (event) {
      if (tracking) endSwipe(event);
    });

    bannerEl.addEventListener('click', function (event) {
      if (moved) {
        event.preventDefault();
        moved = false;
      }
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stopAutoplay();
    } else if (!bannerPaused) {
      startAutoplay();
    }
  });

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
        renderBanners(feed.banners);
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