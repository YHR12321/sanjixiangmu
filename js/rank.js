/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/rank.js  排行榜：榜单切换 / 前三展示 / 数字滚动
   ============================================================ */

(function () {
  'use strict';

  var podiumEl = YHR.qs('#yhrPodium');
  var listEl = YHR.qs('#yhrRankList');
  var tabs = YHR.qsa('.yhr_rank-tab');

  var state = {
    games: {},
    rank: null,
    tab: 'hot'
  };

  var tabNames = { hot: '热玩榜', new: '新游榜', reserve: '预约榜' };

  function normalize(items) {
    return items.map(function (item) {
      if (typeof item === 'string') {
        return { gameId: item, count: '' };
      }
      return item;
    });
  }

  function render() {
    if (!state.rank) return;

    var items = normalize(state.rank[state.tab] || []);
    var list = items.map(function (item) {
      return { game: state.games[item.gameId], count: item.count };
    }).filter(function (item) {
      return !!item.game;
    });

    if (!list.length) {
      podiumEl.innerHTML = '';
      listEl.innerHTML = '<div class="yhr_empty"><img src="images/empty.svg" alt="暂无数据">' +
        '<p>榜单正在更新中，稍后再来看看吧</p></div>';
      return;
    }

    var top3 = list.slice(0, 3);
    var rest = list.slice(3);

    podiumEl.innerHTML = top3.map(function (item, index) {
      var scoreHtml = state.tab === 'reserve'
        ? '预约 ' + YHR.escapeHtml(item.count)
        : '<span data-score="' + item.game.rating.toFixed(1) + '">0.0</span> 分';
      return (
        '<a class="yhr_top3-item yhr_top3-item--' + (index + 1) + '" href="detail.html?id=' + encodeURIComponent(item.game.id) + '">' +
          '<span class="yhr_top3-cover">' +
            '<img src="' + item.game.cover + '" alt="' + YHR.escapeHtml(item.game.name) + '" loading="lazy">' +
            '<span class="yhr_top3-medal">' + (index + 1) + '</span>' +
          '</span>' +
          '<span class="yhr_top3-name">' + YHR.escapeHtml(item.game.name) + '</span>' +
          '<span class="yhr_top3-score">' + scoreHtml + '</span>' +
        '</a>'
      );
    }).join('');

    listEl.innerHTML = rest.map(function (item, index) {
      var rank = index + 4;
      var side = state.tab === 'reserve'
        ? '<span class="yhr_rank-count">预约 ' + YHR.escapeHtml(item.count) + '</span>'
        : '<span class="yhr_rating">' + YHR.icon('star-fill') + item.game.rating.toFixed(1) + '</span>';
      var tag = state.tab === 'reserve'
        ? YHR.escapeHtml(item.game.category) + ' · ' + YHR.escapeHtml(item.game.developer)
        : YHR.escapeHtml(item.game.category) + ' · ' + YHR.escapeHtml(item.game.tags[0] || '');

      return (
        '<a class="yhr_rank-row yhr_reveal" href="detail.html?id=' + encodeURIComponent(item.game.id) + '">' +
          '<span class="yhr_rank-no' + (rank <= 3 ? ' is-top' : '') + '">' + rank + '</span>' +
          '<img class="yhr_rank-cover" src="' + item.game.cover + '" alt="' + YHR.escapeHtml(item.game.name) + '" loading="lazy">' +
          '<span class="yhr_rank-info">' +
            '<span class="yhr_rank-name">' + YHR.escapeHtml(item.game.name) + '</span>' +
            '<span class="yhr_rank-tag">' + tag + '</span>' +
          '</span>' +
          '<span class="yhr_rank-side">' + side +
            '<span class="yhr_rank-count">' + YHR.escapeHtml(item.game.download) + ' 下载</span>' +
          '</span>' +
        '</a>'
      );
    }).join('');

    YHR.observeReveal(listEl);

    /* 前三名评分数字滚动动画 */
    if (state.tab !== 'reserve') {
      YHR.qsa('[data-score]', podiumEl).forEach(function (el) {
        YHR.countUp(el, parseFloat(el.getAttribute('data-score')), 1, 800);
      });
    }
  }

  function switchTab(tab) {
    if (state.tab === tab) return;
    state.tab = tab;
    tabs.forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    podiumEl.classList.remove('yhr_page-enter');
    listEl.classList.remove('yhr_page-enter');
    void podiumEl.offsetWidth;
    podiumEl.classList.add('yhr_page-enter');
    listEl.classList.add('yhr_page-enter');

    render();

    if (window.history && window.history.replaceState) {
      var url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState(null, '', url.toString());
    }
  }

  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  var params = new URLSearchParams(window.location.search);
  var initialTab = params.get('tab');
  if (initialTab && tabNames[initialTab]) {
    state.tab = initialTab;
    tabs.forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === initialTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  podiumEl.innerHTML = '<div class="yhr_skeleton yhr_podium-skeleton"></div>' +
    '<div class="yhr_skeleton yhr_podium-skeleton"></div>' +
    '<div class="yhr_skeleton yhr_podium-skeleton"></div>';
  listEl.innerHTML = '<div class="yhr_loader">正在加载榜单</div>';

  Promise.all([YHR.fetchJSON('data/rank.json'), YHR.fetchJSON('data/games.json')])
    .then(function (result) {
      result[1].games.forEach(function (game) {
        state.games[game.id] = game;
      });
      state.rank = result[0];
      render();
    })
    .catch(function (error) {
      podiumEl.innerHTML = '';
      listEl.innerHTML = '<div class="yhr_error">榜单数据加载失败，请通过本地服务器访问。<br><small>' +
        YHR.escapeHtml(error.message) + '</small></div>';
    });
})();