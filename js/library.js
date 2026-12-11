/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/library.js  游戏库：接口搜索 / 分类筛选 / 排序
   ============================================================ */

(function () {
  'use strict';

  var yhr_listEl = YHR.qs('#yhrLibList');
  var yhr_catsEl = YHR.qs('#yhrLibCats');
  var yhr_searchEl = YHR.qs('#yhrLibSearch');
  var yhr_sortEl = YHR.qs('#yhrLibSort');
  var yhr_totalEl = YHR.qs('#yhrLibTotal');
  var yhr_categoryEl = YHR.qs('#yhrLibCategory');

  var yhr_state = {
    games: [],
    category: '全部',
    keyword: '',
    sort: 'default',
    total: 0
  };

  function yhr_renderCats() {
    var yhr_categories = ['全部'];
    yhr_state.games.forEach(function (yhr_game) {
      if (yhr_categories.indexOf(yhr_game.category) === -1) yhr_categories.push(yhr_game.category);
    });

    yhr_catsEl.innerHTML = yhr_categories.map(function (yhr_cat) {
      return '<button class="yhr_chip' + (yhr_cat === yhr_state.category ? ' is-active' : '') +
        '" type="button" data-cat="' + YHR.escapeHtml(yhr_cat) + '">' + YHR.escapeHtml(yhr_cat) + '</button>';
    }).join('');
  }

  function yhr_getFiltered() {
    var yhr_filtered = yhr_state.games.filter(function (yhr_game) {
      return yhr_state.category === '全部' || yhr_game.category === yhr_state.category;
    });

    if (yhr_state.sort === 'rating') {
      yhr_filtered.sort(function (a, b) { return b.rating - a.rating; });
    } else if (yhr_state.sort === 'download') {
      yhr_filtered.sort(function (a, b) { return b.downloadNum - a.downloadNum; });
    } else if (yhr_state.sort === 'update') {
      yhr_filtered.sort(function (a, b) { return a.updatedAt < b.updatedAt ? 1 : -1; });
    }

    return yhr_filtered;
  }

  function yhr_renderList() {
    var yhr_games = yhr_getFiltered();

    yhr_totalEl.textContent = yhr_state.keyword || yhr_state.category !== '全部' ? yhr_games.length : yhr_state.total;
    yhr_categoryEl.textContent = yhr_state.category === '全部' ? '全部分类' : yhr_state.category;

    if (!yhr_games.length) {
      yhr_listEl.innerHTML =
        '<div class="yhr_empty"><img src="images/empty.svg" alt="暂无结果">' +
        '<p>没有找到相关游戏，换个关键词试试吧</p></div>';
      return;
    }

    yhr_listEl.innerHTML = yhr_games.map(function (yhr_game) {
      var yhr_installed = YHR.isInstalled(yhr_game.id);
      return (
        '<article class="yhr_lib-card yhr_reveal" data-game="' + yhr_game.id + '" role="link" tabindex="0">' +
          '<div class="yhr_lib-thumb">' +
            '<img src="' + yhr_game.cover + '" alt="' + YHR.escapeHtml(yhr_game.name) + '" loading="lazy">' +
            '<span class="yhr_lib-score">' + YHR.icon('star-fill') + yhr_game.rating.toFixed(1) + '</span>' +
            (yhr_game.isNew ? '<span class="yhr_lib-flag">新游</span>' : '') +
          '</div>' +
          '<div class="yhr_lib-body">' +
            '<h2 class="yhr_lib-name">' + YHR.escapeHtml(yhr_game.name) + '</h2>' +
            '<p class="yhr_lib-meta">' + YHR.escapeHtml(yhr_game.category) + ' · ' + YHR.escapeHtml(yhr_game.download) + ' 下载</p>' +
            '<div class="yhr_lib-tags">' + yhr_game.tags.slice(0, 2).map(function (yhr_tag) {
              return '<span class="yhr_tag">' + YHR.escapeHtml(yhr_tag) + '</span>';
            }).join('') + '</div>' +
            '<div class="yhr_lib-foot">' +
              '<span class="yhr_lib-size">' + YHR.escapeHtml(yhr_game.size) + '</span>' +
              '<button class="yhr_install' + (yhr_installed ? ' is-done' : '') + '" type="button" data-install="' +
                yhr_game.id + '">' + (yhr_installed ? '已安装' : '下载') + '</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    YHR.observeReveal(yhr_listEl);
  }

  function yhr_goDetail(id) {
    window.location.href = 'detail.html?id=' + encodeURIComponent(id);
  }

  function yhr_loadGames() {
    var yhr_url = yhr_state.keyword
      ? 'api/games/search?kw=' + encodeURIComponent(yhr_state.keyword) + '&size=50'
      : 'api/games?page=1&size=50';

    YHR.api(yhr_url)
      .then(function (data) {
        yhr_state.games = data.list;
        yhr_state.total = data.total;
        yhr_renderCats();
        yhr_renderList();
      })
      .catch(function (error) {
        yhr_listEl.innerHTML = '<div class="yhr_error">游戏数据加载失败，请先启动后端服务（backend 目录执行 npm start）。<br><small>' +
          YHR.escapeHtml(error.message) + '</small></div>';
      });
  }

  yhr_catsEl.addEventListener('click', function (event) {
    var yhr_chip = event.target.closest('[data-cat]');
    if (!yhr_chip) return;
    yhr_state.category = yhr_chip.getAttribute('data-cat');
    YHR.qsa('.yhr_chip', yhr_catsEl).forEach(function (yhr_item) {
      yhr_item.classList.toggle('is-active', yhr_item === yhr_chip);
    });
    yhr_renderList();
  });

  yhr_searchEl.addEventListener('input', YHR.debounce(function () {
    yhr_state.keyword = yhr_searchEl.value.trim();
    yhr_state.category = '全部';
    yhr_loadGames();
  }, 260));

  yhr_sortEl.addEventListener('change', function () {
    yhr_state.sort = yhr_sortEl.value;
    yhr_renderList();
  });

  yhr_listEl.addEventListener('click', function (event) {
    var yhr_installBtn = event.target.closest('[data-install]');
    if (yhr_installBtn) {
      var yhr_id = yhr_installBtn.getAttribute('data-install');
      var yhr_game = yhr_state.games.filter(function (yhr_item) { return yhr_item.id === yhr_id; })[0];
      YHR.installGame(yhr_id);
      yhr_installBtn.classList.add('is-done');
      yhr_installBtn.textContent = '已安装';
      YHR.toast('《' + (yhr_game ? yhr_game.name : '游戏') + '》已开始下载（演示）');
      return;
    }
    var yhr_item = event.target.closest('[data-game]');
    if (yhr_item) yhr_goDetail(yhr_item.getAttribute('data-game'));
  });

  yhr_listEl.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var yhr_item = event.target.closest('[data-game]');
    if (yhr_item) {
      event.preventDefault();
      yhr_goDetail(yhr_item.getAttribute('data-game'));
    }
  });

  /* ---------------- 初始化 ---------------- */
  var yhr_params = new URLSearchParams(window.location.search);
  var yhr_initialKeyword = yhr_params.get('q');
  var yhr_initialCategory = yhr_params.get('cat');
  if (yhr_initialKeyword) {
    yhr_state.keyword = yhr_initialKeyword;
    yhr_searchEl.value = yhr_initialKeyword;
  }
  if (yhr_initialCategory) {
    yhr_state.category = yhr_initialCategory;
  }

  yhr_listEl.innerHTML = '<div class="yhr_loader">正在加载游戏数据</div>';
  yhr_loadGames();
})();