/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/rank.js  排行榜：接口榜单 / 切换 / 前三展示 / 数字滚动
   ============================================================ */

(function () {
  'use strict';

  var yhr_podiumEl = YHR.qs('#yhrPodium');
  var yhr_listEl = YHR.qs('#yhrRankList');
  var yhr_tabs = YHR.qsa('.yhr_rank-tab');

  var yhr_state = {
    games: {},
    rank: null,
    tab: 'hot'
  };

  function yhr_normalize(items) {
    return items.map(function (item) {
      if (typeof item === 'string') {
        return { gameId: item, count: '' };
      }
      return item;
    });
  }

  function yhr_render() {
    if (!yhr_state.rank) return;

    var yhr_items = yhr_normalize(yhr_state.rank[yhr_state.tab] || []);
    var yhr_list = yhr_items.map(function (item) {
      return { game: yhr_state.games[item.gameId], count: item.count };
    }).filter(function (item) {
      return !!item.game;
    });

    if (!yhr_list.length) {
      yhr_podiumEl.innerHTML = '';
      yhr_listEl.innerHTML = '<div class="yhr_empty"><img src="images/empty.svg" alt="暂无数据">' +
        '<p>榜单正在更新中，稍后再来看看吧</p></div>';
      return;
    }

    var yhr_top3 = yhr_list.slice(0, 3);
    var yhr_rest = yhr_list.slice(3);

    yhr_podiumEl.innerHTML = yhr_top3.map(function (item, index) {
      var yhr_scoreHtml = yhr_state.tab === 'reserve'
        ? '预约 ' + YHR.escapeHtml(item.count)
        : '<span data-score="' + item.game.rating.toFixed(1) + '">0.0</span> 分';
      return (
        '<a class="yhr_top3-item yhr_top3-item--' + (index + 1) + '" href="detail.html?id=' + encodeURIComponent(item.game.id) + '">' +
          '<span class="yhr_top3-cover">' +
            '<img src="' + item.game.cover + '" alt="' + YHR.escapeHtml(item.game.name) + '" loading="lazy">' +
            '<span class="yhr_top3-medal">' + (index + 1) + '</span>' +
          '</span>' +
          '<span class="yhr_top3-name">' + YHR.escapeHtml(item.game.name) + '</span>' +
          '<span class="yhr_top3-score">' + yhr_scoreHtml + '</span>' +
        '</a>'
      );
    }).join('');

    yhr_listEl.innerHTML = yhr_rest.map(function (item, index) {
      var yhr_rank = index + 4;
      var yhr_side = yhr_state.tab === 'reserve'
        ? '<span class="yhr_rank-count">预约 ' + YHR.escapeHtml(item.count) + '</span>'
        : '<span class="yhr_rating">' + YHR.icon('star-fill') + item.game.rating.toFixed(1) + '</span>';
      var yhr_tag = yhr_state.tab === 'reserve'
        ? YHR.escapeHtml(item.game.category) + ' · ' + YHR.escapeHtml(item.game.developer)
        : YHR.escapeHtml(item.game.category) + ' · ' + YHR.escapeHtml(item.game.tags[0] || '');

      return (
        '<a class="yhr_rank-row yhr_reveal" href="detail.html?id=' + encodeURIComponent(item.game.id) + '">' +
          '<span class="yhr_rank-no' + (yhr_rank <= 3 ? ' is-top' : '') + '">' + yhr_rank + '</span>' +
          '<img class="yhr_rank-cover" src="' + item.game.cover + '" alt="' + YHR.escapeHtml(item.game.name) + '" loading="lazy">' +
          '<span class="yhr_rank-info">' +
            '<span class="yhr_rank-name">' + YHR.escapeHtml(item.game.name) + '</span>' +
            '<span class="yhr_rank-tag">' + yhr_tag + '</span>' +
          '</span>' +
          '<span class="yhr_rank-side">' + yhr_side +
            '<span class="yhr_rank-count">' + YHR.escapeHtml(item.game.download) + ' 下载</span>' +
          '</span>' +
        '</a>'
      );
    }).join('');

    YHR.observeReveal(yhr_listEl);

    if (yhr_state.tab !== 'reserve') {
      YHR.qsa('[data-score]', yhr_podiumEl).forEach(function (el) {
        YHR.countUp(el, parseFloat(el.getAttribute('data-score')), 1, 800);
      });
    }
  }

  function yhr_switchTab(tab) {
    if (yhr_state.tab === tab) return;
    yhr_state.tab = tab;
    yhr_tabs.forEach(function (btn) {
      var yhr_active = btn.getAttribute('data-tab') === tab;
      btn.classList.toggle('is-active', yhr_active);
      btn.setAttribute('aria-selected', yhr_active ? 'true' : 'false');
    });

    yhr_podiumEl.classList.remove('yhr_page-enter');
    yhr_listEl.classList.remove('yhr_page-enter');
    void yhr_podiumEl.offsetWidth;
    yhr_podiumEl.classList.add('yhr_page-enter');
    yhr_listEl.classList.add('yhr_page-enter');

    yhr_render();

    if (window.history && window.history.replaceState) {
      var yhr_url = new URL(window.location.href);
      yhr_url.searchParams.set('tab', tab);
      window.history.replaceState(null, '', yhr_url.toString());
    }
  }

  yhr_tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      yhr_switchTab(btn.getAttribute('data-tab'));
    });
  });

  var yhr_params = new URLSearchParams(window.location.search);
  var yhr_initialTab = yhr_params.get('tab');
  if (yhr_initialTab && yhr_initialTab !== 'hot') {
    yhr_state.tab = yhr_initialTab;
    yhr_tabs.forEach(function (btn) {
      var yhr_active = btn.getAttribute('data-tab') === yhr_initialTab;
      btn.classList.toggle('is-active', yhr_active);
      btn.setAttribute('aria-selected', yhr_active ? 'true' : 'false');
    });
  }

  yhr_podiumEl.innerHTML = '<div class="yhr_skeleton yhr_podium-skeleton"></div>' +
    '<div class="yhr_skeleton yhr_podium-skeleton"></div>' +
    '<div class="yhr_skeleton yhr_podium-skeleton"></div>';
  yhr_listEl.innerHTML = '<div class="yhr_loader">正在加载榜单</div>';

  Promise.all([YHR.api('api/rank'), YHR.api('api/games?page=1&size=50')])
    .then(function (result) {
      result[1].list.forEach(function (yhr_game) {
        yhr_state.games[yhr_game.id] = yhr_game;
      });
      yhr_state.rank = result[0];
      yhr_render();
    })
    .catch(function (error) {
      yhr_podiumEl.innerHTML = '';
      yhr_listEl.innerHTML = '<div class="yhr_error">榜单数据加载失败，请先启动后端服务（backend 目录执行 npm start）。<br><small>' +
        YHR.escapeHtml(error.message) + '</small></div>';
    });
})();