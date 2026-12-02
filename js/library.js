/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/library.js  游戏库：实时筛选 / 排序 / 分类切换
   ============================================================ */

(function () {
  'use strict';

  var listEl = YHR.qs('#yhrLibList');
  var catsEl = YHR.qs('#yhrLibCats');
  var searchEl = YHR.qs('#yhrLibSearch');
  var sortEl = YHR.qs('#yhrLibSort');
  var totalEl = YHR.qs('#yhrLibTotal');
  var categoryEl = YHR.qs('#yhrLibCategory');

  var state = {
    games: [],
    category: '全部',
    keyword: '',
    sort: 'default'
  };

  function renderCats() {
    var categories = ['全部'];
    state.games.forEach(function (game) {
      if (categories.indexOf(game.category) === -1) categories.push(game.category);
    });

    catsEl.innerHTML = categories.map(function (cat) {
      return '<button class="yhr_chip' + (cat === state.category ? ' is-active' : '') +
        '" type="button" data-cat="' + YHR.escapeHtml(cat) + '">' + YHR.escapeHtml(cat) + '</button>';
    }).join('');
  }

  function getFiltered() {
    var keyword = state.keyword.trim().toLowerCase();

    var filtered = state.games.filter(function (game) {
      var matchCategory = state.category === '全部' || game.category === state.category;
      var text = (game.name + ' ' + game.en + ' ' + game.tags.join(' ') + ' ' + game.developer).toLowerCase();
      var matchKeyword = !keyword || text.indexOf(keyword) > -1;
      return matchCategory && matchKeyword;
    });

    if (state.sort === 'rating') {
      filtered.sort(function (a, b) { return b.rating - a.rating; });
    } else if (state.sort === 'download') {
      filtered.sort(function (a, b) { return YHR.parseCount(b.download) - YHR.parseCount(a.download); });
    } else if (state.sort === 'update') {
      filtered.sort(function (a, b) { return a.updatedAt < b.updatedAt ? 1 : -1; });
    }

    return filtered;
  }

  function renderList() {
    var games = getFiltered();

    totalEl.textContent = games.length;
    categoryEl.textContent = state.category === '全部' ? '全部分类' : state.category;

    if (!games.length) {
      listEl.innerHTML =
        '<div class="yhr_empty"><img src="images/empty.svg" alt="暂无结果">' +
        '<p>没有找到相关游戏，换个关键词试试吧</p></div>';
      return;
    }

    listEl.innerHTML = games.map(function (game) {
      var installed = YHR.isInstalled(game.id);
      return (
        '<article class="yhr_lib-card yhr_reveal" data-game="' + game.id + '" role="link" tabindex="0">' +
          '<div class="yhr_lib-thumb">' +
            '<img src="' + game.cover + '" alt="' + YHR.escapeHtml(game.name) + '" loading="lazy">' +
            '<span class="yhr_lib-score">' + YHR.icon('star-fill') + game.rating.toFixed(1) + '</span>' +
            (game.isNew ? '<span class="yhr_lib-flag">新游</span>' : '') +
          '</div>' +
          '<div class="yhr_lib-body">' +
            '<h2 class="yhr_lib-name">' + YHR.escapeHtml(game.name) + '</h2>' +
            '<p class="yhr_lib-meta">' + YHR.escapeHtml(game.category) + ' · ' + YHR.escapeHtml(game.download) + ' 下载</p>' +
            '<div class="yhr_lib-tags">' + game.tags.slice(0, 2).map(function (tag) {
              return '<span class="yhr_tag">' + YHR.escapeHtml(tag) + '</span>';
            }).join('') + '</div>' +
            '<div class="yhr_lib-foot">' +
              '<span class="yhr_lib-size">' + YHR.escapeHtml(game.size) + '</span>' +
              '<button class="yhr_install' + (installed ? ' is-done' : '') + '" type="button" data-install="' +
                game.id + '">' + (installed ? '已安装' : '下载') + '</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    YHR.observeReveal(listEl);
  }

  function goDetail(id) {
    window.location.href = 'detail.html?id=' + encodeURIComponent(id);
  }

  catsEl.addEventListener('click', function (event) {
    var chip = event.target.closest('[data-cat]');
    if (!chip) return;
    state.category = chip.getAttribute('data-cat');
    YHR.qsa('.yhr_chip', catsEl).forEach(function (item) {
      item.classList.toggle('is-active', item === chip);
    });
    renderList();
  });

  searchEl.addEventListener('input', YHR.debounce(function () {
    state.keyword = searchEl.value;
    renderList();
  }, 180));

  sortEl.addEventListener('change', function () {
    state.sort = sortEl.value;
    renderList();
  });

  listEl.addEventListener('click', function (event) {
    var installBtn = event.target.closest('[data-install]');
    if (installBtn) {
      var id = installBtn.getAttribute('data-install');
      var game = state.games.filter(function (item) { return item.id === id; })[0];
      YHR.installGame(id);
      installBtn.classList.add('is-done');
      installBtn.textContent = '已安装';
      YHR.toast('《' + (game ? game.name : '游戏') + '》已开始下载（演示）');
      return;
    }
    var item = event.target.closest('[data-game]');
    if (item) goDetail(item.getAttribute('data-game'));
  });

  listEl.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var item = event.target.closest('[data-game]');
    if (item) {
      event.preventDefault();
      goDetail(item.getAttribute('data-game'));
    }
  });

  /* ---------------- 初始化 ---------------- */
  var params = new URLSearchParams(window.location.search);
  var initialKeyword = params.get('q');
  var initialCategory = params.get('cat');
  if (initialKeyword) {
    state.keyword = initialKeyword;
    searchEl.value = initialKeyword;
  }
  if (initialCategory) {
    state.category = initialCategory;
  }

  listEl.innerHTML = '<div class="yhr_loader">正在加载游戏数据</div>';

  YHR.fetchJSON('data/games.json')
    .then(function (data) {
      state.games = data.games;
      renderCats();
      renderList();
    })
    .catch(function (error) {
      listEl.innerHTML = '<div class="yhr_error">游戏数据加载失败，请通过本地服务器访问。<br><small>' +
        YHR.escapeHtml(error.message) + '</small></div>';
    });
})();