/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/admin.js  后台管理：数据统计 / 增删改查 / 弹窗表单
   ============================================================ */

(function () {
  'use strict';

  var COVERS = [
    'genshin', 'starrail', 'hok', 'pubg', 'arknights', 'sky',
    'wuthering', 'zzz', 'egg', 'identity', 'reverse', 'honkai3'
  ].map(function (name) {
    return 'images/covers/cover-' + name + '.svg';
  });

  var CATEGORIES = ['角色扮演', 'MOBA', '射击', '策略', '冒险', '动作', '休闲', '卡牌'];

  var rowsEl = YHR.qs('#yhrAdminRows');
  var statsEl = YHR.qs('#yhrAdminStats');
  var chartEl = YHR.qs('#yhrAdminChart');
  var searchEl = YHR.qs('#yhrAdminSearch');
  var sortEl = YHR.qs('#yhrAdminSort');
  var modalEl = YHR.qs('#yhrAdminModal');
  var formEl = YHR.qs('#yhrGameForm');
  var formErrorEl = YHR.qs('#yhrFormError');
  var modalTitleEl = YHR.qs('#yhrModalTitle');

  var state = {
    games: [],
    keyword: '',
    sort: 'default',
    editingId: null
  };

  function persist() {
    YHR.storage.set('adminGames', state.games);
  }

  function today() {
    var date = new Date();
    return date.getFullYear() + '-' +
      String(date.getMonth() + 1).padStart(2, '0') + '-' +
      String(date.getDate()).padStart(2, '0');
  }

  /* ---------------- 统计概览 ---------------- */
  function renderStats() {
    var total = state.games.length;
    var avg = 0;
    var downloads = 0;
    var categories = {};

    state.games.forEach(function (game) {
      avg += game.rating;
      downloads += YHR.parseCount(game.download);
      categories[game.category] = true;
    });

    avg = total ? (avg / total).toFixed(1) : '0.0';

    statsEl.innerHTML =
      '<div class="yhr_stat-card"><span>游戏总数</span><strong>' + total + '</strong><small>' +
        YHR.icon('trend') + ' 数据实时更新</small></div>' +
      '<div class="yhr_stat-card"><span>平均评分</span><strong>' + avg + '</strong><small>' +
        YHR.icon('star-fill') + ' 满分 10 分</small></div>' +
      '<div class="yhr_stat-card"><span>累计下载</span><strong>' + YHR.formatCount(downloads) + '</strong><small>' +
        YHR.icon('download') + ' 本地 mock 数据</small></div>' +
      '<div class="yhr_stat-card"><span>游戏分类</span><strong>' + Object.keys(categories).length + '</strong><small>' +
        YHR.icon('grid') + ' 覆盖多个品类</small></div>';

    renderChart();
  }

  function renderChart() {
    var counts = {};
    state.games.forEach(function (game) {
      counts[game.category] = (counts[game.category] || 0) + 1;
    });

    var list = Object.keys(counts).map(function (key) {
      return { name: key, count: counts[key] };
    }).sort(function (a, b) {
      return b.count - a.count;
    });

    var max = list.length ? list[0].count : 1;

    chartEl.innerHTML = list.map(function (item) {
      var width = Math.round((item.count / max) * 100);
      return '<div class="yhr_bar-row"><span>' + YHR.escapeHtml(item.name) + '</span>' +
        '<div class="yhr_bar-track"><div class="yhr_bar-fill" data-width="' + width + '"></div></div>' +
        '<em>' + item.count + '</em></div>';
    }).join('');

    YHR.qsa('.yhr_bar-fill', chartEl).forEach(function (bar) {
      bar.style.width = bar.getAttribute('data-width') + '%';
    });
  }

  /* ---------------- 游戏列表 ---------------- */
  function getFiltered() {
    var keyword = state.keyword.trim().toLowerCase();
    var list = state.games.filter(function (game) {
      var text = (game.name + ' ' + game.developer + ' ' + game.category).toLowerCase();
      return !keyword || text.indexOf(keyword) > -1;
    });

    if (state.sort === 'rating') {
      list.sort(function (a, b) { return b.rating - a.rating; });
    } else if (state.sort === 'download') {
      list.sort(function (a, b) { return YHR.parseCount(b.download) - YHR.parseCount(a.download); });
    }

    return list;
  }

  function renderRows() {
    var list = getFiltered();

    if (!list.length) {
      rowsEl.innerHTML = '<div class="yhr_admin-empty">没有匹配的游戏，试试新增一条数据吧</div>';
      return;
    }

    rowsEl.innerHTML = list.map(function (game) {
      return (
        '<div class="yhr_admin-row" data-row="' + game.id + '">' +
          '<img src="' + game.cover + '" alt="' + YHR.escapeHtml(game.name) + ' 封面">' +
          '<div class="yhr_admin-game-name">' + YHR.escapeHtml(game.name) +
            '<small>' + YHR.escapeHtml(game.developer) + '</small></div>' +
          '<span class="yhr_col-category">' + YHR.escapeHtml(game.category) + '</span>' +
          '<span class="yhr_admin-rating">' + game.rating.toFixed(1) + '</span>' +
          '<span class="yhr_col-download">' + YHR.escapeHtml(game.download) + '</span>' +
          '<span class="yhr_admin-actions">' +
            '<button class="yhr_admin-icon-btn" type="button" data-edit="' + game.id + '" aria-label="编辑">' +
              YHR.icon('edit') + '</button>' +
            '<button class="yhr_admin-icon-btn is-danger" type="button" data-del="' + game.id + '" aria-label="删除">' +
              YHR.icon('trash') + '</button>' +
          '</span>' +
        '</div>'
      );
    }).join('');
  }

  function renderAll() {
    renderStats();
    renderRows();
  }

  /* ---------------- 弹窗表单 ---------------- */
  function fillSelect(el, options, selected) {
    el.innerHTML = options.map(function (option) {
      var value = typeof option === 'string' ? option : option.value;
      var label = typeof option === 'string' ? option : option.label;
      return '<option value="' + YHR.escapeHtml(value) + '"' +
        (value === selected ? ' selected' : '') + '>' + YHR.escapeHtml(label) + '</option>';
    }).join('');
  }

  function buildCoverOptions() {
    return COVERS.map(function (path) {
      return { value: path, label: path.replace('images/covers/', '') };
    });
  }

  function openModal(game) {
    state.editingId = game ? game.id : null;
    modalTitleEl.textContent = game ? '编辑游戏' : '新增游戏';
    formErrorEl.textContent = '';

    var categories = CATEGORIES.slice();
    if (game && categories.indexOf(game.category) === -1) {
      categories.unshift(game.category);
    }
    fillSelect(YHR.qs('#yhrFieldCategory'), categories, game ? game.category : CATEGORIES[0]);
    fillSelect(YHR.qs('#yhrFieldCover'), buildCoverOptions(), game ? game.cover : COVERS[0]);

    YHR.qs('#yhrFieldName').value = game ? game.name : '';
    YHR.qs('#yhrFieldRating').value = game ? game.rating : '';
    YHR.qs('#yhrFieldDownload').value = game ? game.download : '';
    YHR.qs('#yhrFieldSize').value = game ? game.size : '';
    YHR.qs('#yhrFieldDeveloper').value = game ? game.developer : '';
    YHR.qs('#yhrFieldTags').value = game ? game.tags.join(',') : '';
    YHR.qs('#yhrFieldIntro').value = game ? game.intro : '';

    modalEl.classList.add('is-open');
    document.body.classList.add('yhr_modal-open');
    window.setTimeout(function () {
      YHR.qs('#yhrFieldName').focus();
    }, 120);
  }

  function closeModal() {
    modalEl.classList.remove('is-open');
    document.body.classList.remove('yhr_modal-open');
    state.editingId = null;
  }

  formEl.addEventListener('submit', function (event) {
    event.preventDefault();

    var name = YHR.qs('#yhrFieldName').value.trim();
    var rating = parseFloat(YHR.qs('#yhrFieldRating').value);
    var download = YHR.qs('#yhrFieldDownload').value.trim();
    var category = YHR.qs('#yhrFieldCategory').value;
    var cover = YHR.qs('#yhrFieldCover').value;
    var developer = YHR.qs('#yhrFieldDeveloper').value.trim() || '未知厂商';
    var size = YHR.qs('#yhrFieldSize').value.trim() || '未知';
    var tags = YHR.qs('#yhrFieldTags').value.split(/[,，]/).map(function (tag) {
      return tag.trim();
    }).filter(Boolean);
    var intro = YHR.qs('#yhrFieldIntro').value.trim();

    if (name.length < 2) {
      formErrorEl.textContent = '游戏名称至少需要 2 个字符';
      YHR.qs('#yhrFieldName').focus();
      return;
    }

    if (isNaN(rating) || rating < 0 || rating > 10) {
      formErrorEl.textContent = '评分必须是 0 到 10 之间的数字';
      YHR.qs('#yhrFieldRating').focus();
      return;
    }

    if (!download) {
      formErrorEl.textContent = '请填写下载量，例如：1200万';
      YHR.qs('#yhrFieldDownload').focus();
      return;
    }

    if (!tags.length) tags = [category];

    if (state.editingId) {
      state.games = state.games.map(function (game) {
        if (game.id !== state.editingId) return game;
        return Object.assign({}, game, {
          name: name,
          rating: rating,
          download: download,
          category: category,
          cover: cover,
          developer: developer,
          size: size,
          tags: tags,
          summary: intro ? intro.slice(0, 28) : game.summary,
          intro: intro || game.intro,
          updatedAt: today()
        });
      });
      YHR.toast('游戏资料已更新');
    } else {
      state.games.unshift({
        id: 'game' + Date.now(),
        name: name,
        en: name,
        category: category,
        tags: tags,
        rating: rating,
        ratingCount: '0',
        download: download,
        size: size,
        version: '1.0.0',
        developer: developer,
        updatedAt: today(),
        cover: cover,
        shots: ['images/shots/shot-1.svg', 'images/shots/shot-2.svg', 'images/shots/shot-3.svg'],
        reserve: 0,
        hot: false,
        isNew: true,
        summary: intro ? intro.slice(0, 28) : name + '，新上架的游戏。',
        intro: intro || name + '，由 ' + developer + ' 发行的 ' + category + ' 游戏。'
      });
      YHR.toast('游戏已新增');
    }

    persist();
    closeModal();
    renderAll();
  });

  /* ---------------- 事件绑定 ---------------- */
  rowsEl.addEventListener('click', function (event) {
    var editBtn = event.target.closest('[data-edit]');
    if (editBtn) {
      var editId = editBtn.getAttribute('data-edit');
      var game = state.games.filter(function (item) { return item.id === editId; })[0];
      if (game) openModal(game);
      return;
    }

    var delBtn = event.target.closest('[data-del]');
    if (delBtn) {
      var delId = delBtn.getAttribute('data-del');
      var target = state.games.filter(function (item) { return item.id === delId; })[0];
      if (!target) return;
      if (!window.confirm('确定删除《' + target.name + '》吗？删除后不可恢复。')) return;
      state.games = state.games.filter(function (item) { return item.id !== delId; });
      persist();
      renderAll();
      YHR.toast('已删除《' + target.name + '》');
    }
  });

  searchEl.addEventListener('input', YHR.debounce(function () {
    state.keyword = searchEl.value;
    renderRows();
  }, 160));

  sortEl.addEventListener('change', function () {
    state.sort = sortEl.value;
    renderRows();
  });

  YHR.qs('#yhrAdminAdd').addEventListener('click', function () {
    openModal(null);
  });

  YHR.qs('#yhrModalClose').addEventListener('click', closeModal);
  YHR.qs('#yhrModalCancel').addEventListener('click', closeModal);

  modalEl.addEventListener('click', function (event) {
    if (event.target === modalEl) closeModal();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && modalEl.classList.contains('is-open')) {
      closeModal();
    }
  });

  YHR.qs('#yhrAdminReset').addEventListener('click', function () {
    if (!window.confirm('确定恢复初始游戏数据吗？当前修改将被覆盖。')) return;
    YHR.storage.remove('adminGames');
    loadGames(true);
    YHR.toast('已恢复初始数据');
  });

  /* ---------------- 初始化 ---------------- */
  function loadGames(forceFetch) {
    rowsEl.innerHTML = '<div class="yhr_admin-empty">正在加载游戏数据...</div>';

    if (!forceFetch) {
      var saved = YHR.storage.get('adminGames', null);
      if (saved && saved.length) {
        state.games = saved;
        renderAll();
        return;
      }
    }

    YHR.fetchJSON('data/games.json')
      .then(function (data) {
        state.games = data.games.map(function (game) {
          return Object.assign({}, game);
        });
        persist();
        renderAll();
      })
      .catch(function (error) {
        rowsEl.innerHTML = '<div class="yhr_admin-empty">数据加载失败：' + YHR.escapeHtml(error.message) +
          '<br>请通过本地服务器访问项目。</div>';
      });
  }

  loadGames(false);
})();