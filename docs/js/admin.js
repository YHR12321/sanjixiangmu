/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/admin.js  后台管理：登录鉴权 / 三实体 CRUD / 搜索分页 / 仪表盘
   ============================================================ */

(function () {
  'use strict';

  var yhr_COVERS = [
    'genshin', 'starrail', 'hok', 'pubg', 'arknights', 'sky',
    'wuthering', 'zzz', 'egg', 'identity', 'reverse', 'honkai3'
  ].map(function (name) {
    return 'images/covers/cover-' + name + '.svg';
  });

  var yhr_CATEGORIES = ['角色扮演', 'MOBA', '射击', '策略', '冒险', '动作', '休闲', '卡牌'];

  var yhr_navItems = YHR.qsa('[data-view]');
  var yhr_titleEl = YHR.qs('#yhrAdminTitle');
  var yhr_subEl = YHR.qs('#yhrAdminSub');
  var yhr_userEl = YHR.qs('#yhrAdminUser');
  var yhr_addBtn = YHR.qs('#yhrAdminAdd');
  var yhr_resetBtn = YHR.qs('#yhrAdminReset');
  var yhr_logoutBtn = YHR.qs('#yhrAdminLogout');

  var yhr_overviewEl = YHR.qs('#yhrAdminOverview');
  var yhr_manageEl = YHR.qs('#yhrAdminManage');
  var yhr_statsEl = YHR.qs('#yhrAdminStats');
  var yhr_chartEl = YHR.qs('#yhrAdminChart');
  var yhr_recentEl = YHR.qs('#yhrAdminRecent');

  var yhr_searchEl = YHR.qs('#yhrAdminSearch');
  var yhr_sortEl = YHR.qs('#yhrAdminSort');
  var yhr_sizeEl = YHR.qs('#yhrAdminSize');
  var yhr_listEl = YHR.qs('#yhrAdminList');
  var yhr_headEl = YHR.qs('#yhrAdminHead');
  var yhr_rowsEl = YHR.qs('#yhrAdminRows');
  var yhr_pagerEl = YHR.qs('#yhrAdminPager');

  var yhr_gameModal = YHR.qs('#yhrAdminModal');
  var yhr_postModal = YHR.qs('#yhrPostModal');
  var yhr_userModal = YHR.qs('#yhrUserModal');

  var yhr_state = {
    view: 'overview',
    page: 1,
    size: 8,
    keyword: '',
    sort: 'default',
    list: [],
    total: 0,
    editingGameId: null,
    editingPostId: null,
    editingUserId: null
  };

  var yhr_viewMeta = {
    overview: { title: '数据概览', sub: '数据来自 SQLite 数据库，统计与图表由接口实时驱动' },
    games: { title: '游戏管理', sub: '游戏实体：列表、搜索、分页、新增、编辑、删除' },
    posts: { title: '帖子管理', sub: '帖子实体：列表、搜索、分页、新增、编辑、删除' },
    users: { title: '用户管理', sub: '用户实体：列表、搜索、分页、新增、编辑、删除' }
  };

  /* ---------------- 鉴权守卫 ---------------- */
  if (!YHR.getToken()) {
    window.location.replace('login.html?redirect=admin.html');
    return;
  }

  YHR.api('api/auth/me')
    .then(function (data) {
      if (data.user.role !== 'admin') {
        window.location.replace('index.html');
        return;
      }
      yhr_userEl.textContent = data.user.nickname + ' · ' + data.user.phone;
      yhr_setView('overview');
    })
    .catch(function () {
      window.location.replace('login.html?redirect=admin.html');
    });

  /* ---------------- 图表工具 ---------------- */
  function yhr_renderBarChart(container, rows, totalLabel) {
    var yhr_max = rows.reduce(function (max, row) {
      return Math.max(max, row.value);
    }, 1);

    container.innerHTML = rows.map(function (row) {
      var yhr_width = Math.round((row.value / yhr_max) * 100);
      return '<div class="yhr_bar-row" title="' + YHR.escapeHtml(row.hint || '') + '">' +
        '<span>' + YHR.escapeHtml(row.label) + '</span>' +
        '<div class="yhr_bar-track"><div class="yhr_bar-fill" data-width="' + yhr_width + '"></div></div>' +
        '<em>' + row.value + '</em></div>';
    }).join('') + (totalLabel ? '<p class="yhr_chart-note">' + YHR.escapeHtml(totalLabel) + '</p>' : '');

    YHR.qsa('.yhr_bar-fill', container).forEach(function (bar) {
      bar.style.width = bar.getAttribute('data-width') + '%';
    });
  }

  /* ---------------- 仪表盘 ---------------- */
  function yhr_loadStats() {
    yhr_statsEl.innerHTML = '<div class="yhr_admin-empty">正在加载统计数据...</div>';
    YHR.api('api/admin/stats')
      .then(function (data) {
        yhr_statsEl.innerHTML =
          '<div class="yhr_stat-card"><span>游戏总数</span><strong>' + data.games.total + '</strong><small>' +
            YHR.icon('gamepad') + ' 来自 yhr_games 表</small></div>' +
          '<div class="yhr_stat-card"><span>平均评分</span><strong>' + (data.games.avgRating || 0).toFixed(1) + '</strong><small>' +
            YHR.icon('star-fill') + ' 满分 10 分</small></div>' +
          '<div class="yhr_stat-card"><span>社区帖子</span><strong>' + data.posts.total + '</strong><small>' +
            YHR.icon('comment') + ' 累计阅读 ' + YHR.formatCount(data.posts.views) + '</small></div>' +
          '<div class="yhr_stat-card"><span>注册用户</span><strong>' + data.users.total + '</strong><small>' +
            YHR.icon('user') + ' 来自 yhr_users 表</small></div>';

        yhr_renderBarChart(
          yhr_chartEl,
          data.categories.map(function (item) {
            return { label: item.name, value: item.count, hint: item.name + '：' + item.count + ' 款' };
          }),
          '累计下载 ' + YHR.formatCount(data.games.downloadTotal) + ' · 帖子点赞 ' + YHR.formatCount(data.posts.likes)
        );

        yhr_renderBarChart(
          yhr_recentEl,
          data.recent7.map(function (item) {
            var yhr_total = item.games + item.posts + item.users;
            return {
              label: item.date,
              value: yhr_total,
              hint: item.date + '：游戏 ' + item.games + '、帖子 ' + item.posts + '、用户 ' + item.users
            };
          }),
          ''
        );
      })
      .catch(function (error) {
        yhr_statsEl.innerHTML = '<div class="yhr_admin-empty">统计加载失败：' + YHR.escapeHtml(error.message) + '</div>';
      });
  }

  /* ---------------- 列表 ---------------- */
  function yhr_headHtml() {
    if (yhr_state.view === 'games') {
      return '<span>封面</span><span>游戏</span><span>分类</span><span>评分</span><span>下载</span><span>操作</span>';
    }
    if (yhr_state.view === 'posts') {
      return '<span>帖子</span><span>标签</span><span>阅读</span><span>点赞</span><span>操作</span>';
    }
    return '<span>用户</span><span>平台</span><span>评价</span><span>注册时间</span><span>操作</span>';
  }

  function yhr_rowsHtml() {
    if (yhr_state.view === 'games') {
      return yhr_state.list.map(function (game) {
        return (
          '<div class="yhr_admin-row">' +
            '<img src="' + game.cover + '" alt="' + YHR.escapeHtml(game.name) + ' 封面">' +
            '<div class="yhr_admin-game-name">' + YHR.escapeHtml(game.name) +
              '<small>' + YHR.escapeHtml(game.developer) + '</small></div>' +
            '<span class="yhr_col-category">' + YHR.escapeHtml(game.category) + '</span>' +
            '<span class="yhr_admin-rating">' + game.rating.toFixed(1) + '</span>' +
            '<span class="yhr_col-download">' + YHR.escapeHtml(game.download) + '</span>' +
            '<span class="yhr_admin-actions">' +
              '<button class="yhr_admin-icon-btn" type="button" data-edit-game="' + game.id + '" aria-label="编辑">' +
                YHR.icon('edit') + '</button>' +
              '<button class="yhr_admin-icon-btn is-danger" type="button" data-del-game="' + game.id + '" aria-label="删除">' +
                YHR.icon('trash') + '</button>' +
            '</span>' +
          '</div>'
        );
      }).join('');
    }

    if (yhr_state.view === 'posts') {
      return yhr_state.list.map(function (post) {
        return (
          '<div class="yhr_admin-row">' +
            '<div class="yhr_admin-game-name">' + YHR.escapeHtml(post.title) +
              '<small>' + YHR.escapeHtml(post.author) + ' · ' + YHR.escapeHtml(post.time) + '</small></div>' +
            '<span class="yhr_col-tags">' + YHR.escapeHtml((post.tags || []).join(' / ')) + '</span>' +
            '<span>' + YHR.formatCount(post.views) + '</span>' +
            '<span>' + YHR.formatCount(post.likes) + '</span>' +
            '<span class="yhr_admin-actions">' +
              '<button class="yhr_admin-icon-btn" type="button" data-edit-post="' + post.id + '" aria-label="编辑">' +
                YHR.icon('edit') + '</button>' +
              '<button class="yhr_admin-icon-btn is-danger" type="button" data-del-post="' + post.id + '" aria-label="删除">' +
                YHR.icon('trash') + '</button>' +
            '</span>' +
          '</div>'
        );
      }).join('');
    }

    return yhr_state.list.map(function (user) {
      return (
        '<div class="yhr_admin-row">' +
          '<div class="yhr_admin-game-name">' + YHR.escapeHtml(user.nickname || '未命名用户') +
            '<small>' + YHR.escapeHtml(user.phone) + '</small></div>' +
          '<span>' + YHR.escapeHtml(user.platform || 'Android') + '</span>' +
          '<span>' + (user.reviewCount || 0) + '</span>' +
          '<span>' + YHR.escapeHtml(String(user.createdAt || '').slice(0, 10)) + '</span>' +
          '<span class="yhr_admin-actions">' +
            '<button class="yhr_admin-icon-btn" type="button" data-edit-user="' + user.id + '" aria-label="编辑">' +
              YHR.icon('edit') + '</button>' +
            '<button class="yhr_admin-icon-btn is-danger" type="button" data-del-user="' + user.id + '" aria-label="删除">' +
              YHR.icon('trash') + '</button>' +
          '</span>' +
        '</div>'
      );
    }).join('');
  }

  function yhr_renderPager() {
    var yhr_totalPages = Math.max(1, Math.ceil(yhr_state.total / yhr_state.size));
    yhr_pagerEl.innerHTML =
      '<button class="yhr_btn yhr_btn--ghost yhr_btn--sm" type="button" data-page="prev"' +
        (yhr_state.page <= 1 ? ' disabled' : '') + '>上一页</button>' +
      '<span>第 ' + yhr_state.page + ' / ' + yhr_totalPages + ' 页 · 共 ' + yhr_state.total + ' 条</span>' +
      '<button class="yhr_btn yhr_btn--ghost yhr_btn--sm" type="button" data-page="next"' +
        (yhr_state.page >= yhr_totalPages ? ' disabled' : '') + '>下一页</button>';
  }

  function yhr_renderList() {
    yhr_listEl.className = 'yhr_admin-list is-' + yhr_state.view;
    yhr_headEl.innerHTML = yhr_headHtml();
    yhr_rowsEl.innerHTML = yhr_state.list.length
      ? yhr_rowsHtml()
      : '<div class="yhr_admin-empty">没有匹配的数据，换个关键词或新增一条吧</div>';
    yhr_renderPager();
  }

  function yhr_loadList() {
    var yhr_endpoint = 'api/games';
    if (yhr_state.view === 'posts') yhr_endpoint = 'api/posts';
    if (yhr_state.view === 'users') yhr_endpoint = 'api/admin/users';

    var yhr_query = '?page=' + yhr_state.page + '&size=' + yhr_state.size +
      '&keyword=' + encodeURIComponent(yhr_state.keyword);
    if (yhr_state.view === 'games') {
      yhr_query += '&sort=' + yhr_state.sort;
    }

    yhr_rowsEl.innerHTML = '<div class="yhr_admin-empty">正在加载数据...</div>';
    yhr_pagerEl.innerHTML = '';

    YHR.api(yhr_endpoint + yhr_query)
      .then(function (data) {
        yhr_state.list = data.list;
        yhr_state.total = data.total;
        yhr_renderList();
      })
      .catch(function (error) {
        yhr_rowsEl.innerHTML = '<div class="yhr_admin-empty">数据加载失败：' + YHR.escapeHtml(error.message) + '</div>';
      });
  }

  /* ---------------- 视图切换 ---------------- */
  function yhr_setView(view) {
    yhr_state.view = view;
    yhr_state.page = 1;
    yhr_state.keyword = '';
    yhr_state.sort = 'default';
    yhr_searchEl.value = '';
    yhr_sortEl.value = 'default';

    yhr_navItems.forEach(function (item) {
      item.classList.toggle('is-active', item.getAttribute('data-view') === view);
    });

    yhr_titleEl.textContent = yhr_viewMeta[view].title;
    yhr_subEl.textContent = yhr_viewMeta[view].sub;

    var yhr_isOverview = view === 'overview';
    yhr_overviewEl.classList.toggle('yhr_hidden', !yhr_isOverview);
    yhr_manageEl.classList.toggle('yhr_hidden', yhr_isOverview);
    yhr_addBtn.classList.toggle('yhr_hidden', yhr_isOverview);
    yhr_sortEl.classList.toggle('yhr_hidden', view !== 'games');

    if (yhr_isOverview) {
      yhr_loadStats();
      return;
    }

    yhr_addBtn.textContent = view === 'games' ? '+ 新增游戏' : (view === 'posts' ? '+ 新增帖子' : '+ 新增用户');
    yhr_searchEl.placeholder = view === 'games'
      ? '搜索游戏名称、开发商或标签'
      : (view === 'posts' ? '搜索帖子标题、作者或标签' : '搜索昵称或手机号');
    if (yhr_state.size !== Number(yhr_sizeEl.value)) {
      yhr_state.size = Number(yhr_sizeEl.value);
    }
    yhr_loadList();
  }

  yhr_navItems.forEach(function (item) {
    item.addEventListener('click', function (event) {
      event.preventDefault();
      var yhr_view = item.getAttribute('data-view');
      if (yhr_view) yhr_setView(yhr_view);
    });
  });

  yhr_searchEl.addEventListener('input', YHR.debounce(function () {
    yhr_state.keyword = yhr_searchEl.value.trim();
    yhr_state.page = 1;
    yhr_loadList();
  }, 260));

  yhr_sortEl.addEventListener('change', function () {
    yhr_state.sort = yhr_sortEl.value;
    yhr_state.page = 1;
    yhr_loadList();
  });

  yhr_sizeEl.addEventListener('change', function () {
    yhr_state.size = Number(yhr_sizeEl.value) || 8;
    yhr_state.page = 1;
    yhr_loadList();
  });

  yhr_pagerEl.addEventListener('click', function (event) {
    var yhr_btn = event.target.closest('[data-page]');
    if (!yhr_btn || yhr_btn.disabled) return;
    var yhr_totalPages = Math.max(1, Math.ceil(yhr_state.total / yhr_state.size));
    if (yhr_btn.getAttribute('data-page') === 'prev' && yhr_state.page > 1) {
      yhr_state.page -= 1;
    }
    if (yhr_btn.getAttribute('data-page') === 'next' && yhr_state.page < yhr_totalPages) {
      yhr_state.page += 1;
    }
    yhr_loadList();
  });

  /* ---------------- 游戏弹窗 ---------------- */
  function yhr_fillSelect(el, options, selected) {
    el.innerHTML = options.map(function (option) {
      var yhr_value = typeof option === 'string' ? option : option.value;
      var yhr_label = typeof option === 'string' ? option : option.label;
      return '<option value="' + YHR.escapeHtml(yhr_value) + '"' +
        (yhr_value === selected ? ' selected' : '') + '>' + YHR.escapeHtml(yhr_label) + '</option>';
    }).join('');
  }

  function yhr_coverOptions() {
    return yhr_COVERS.map(function (path) {
      return { value: path, label: path.replace('images/covers/', '') };
    });
  }

  function yhr_openGameModal(game) {
    yhr_state.editingGameId = game ? game.id : null;
    YHR.qs('#yhrModalTitle').textContent = game ? '编辑游戏' : '新增游戏';
    YHR.qs('#yhrFormError').textContent = '';

    var yhr_categories = yhr_CATEGORIES.slice();
    if (game && yhr_categories.indexOf(game.category) === -1) yhr_categories.unshift(game.category);
    yhr_fillSelect(YHR.qs('#yhrFieldCategory'), yhr_categories, game ? game.category : yhr_CATEGORIES[0]);
    yhr_fillSelect(YHR.qs('#yhrFieldCover'), yhr_coverOptions(), game ? game.cover : yhr_COVERS[0]);

    YHR.qs('#yhrFieldName').value = game ? game.name : '';
    YHR.qs('#yhrFieldRating').value = game ? game.rating : '';
    YHR.qs('#yhrFieldDownload').value = game ? game.download : '';
    YHR.qs('#yhrFieldSize').value = game ? game.size : '';
    YHR.qs('#yhrFieldDeveloper').value = game ? game.developer : '';
    YHR.qs('#yhrFieldTags').value = game ? game.tags.join(',') : '';
    YHR.qs('#yhrFieldIntro').value = game ? game.intro : '';

    yhr_openModal(yhr_gameModal);
    window.setTimeout(function () {
      YHR.qs('#yhrFieldName').focus();
    }, 120);
  }

  YHR.qs('#yhrGameForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var yhr_name = YHR.qs('#yhrFieldName').value.trim();
    var yhr_rating = parseFloat(YHR.qs('#yhrFieldRating').value);
    var yhr_download = YHR.qs('#yhrFieldDownload').value.trim();
    var yhr_tags = YHR.qs('#yhrFieldTags').value.split(/[,，]/).map(function (tag) {
      return tag.trim();
    }).filter(Boolean);
    var yhr_intro = YHR.qs('#yhrFieldIntro').value.trim();

    if (yhr_name.length < 2) {
      YHR.qs('#yhrFormError').textContent = '游戏名称至少需要 2 个字符';
      return;
    }
    if (isNaN(yhr_rating) || yhr_rating < 0 || yhr_rating > 10) {
      YHR.qs('#yhrFormError').textContent = '评分必须是 0 到 10 之间的数字';
      return;
    }
    if (!yhr_download) {
      YHR.qs('#yhrFormError').textContent = '请填写下载量，例如：1200万';
      return;
    }

    var yhr_payload = {
      name: yhr_name,
      rating: yhr_rating,
      download: yhr_download,
      category: YHR.qs('#yhrFieldCategory').value,
      cover: YHR.qs('#yhrFieldCover').value,
      developer: YHR.qs('#yhrFieldDeveloper').value.trim() || '未知厂商',
      size: YHR.qs('#yhrFieldSize').value.trim() || '未知',
      tags: yhr_tags.length ? yhr_tags : [YHR.qs('#yhrFieldCategory').value],
      intro: yhr_intro || (yhr_name + '，新上架的游戏。')
    };

    var yhr_request = yhr_state.editingGameId
      ? YHR.api('api/admin/games/' + yhr_state.editingGameId, { method: 'PUT', body: yhr_payload })
      : YHR.api('api/admin/games', { method: 'POST', body: yhr_payload });

    yhr_request.then(function () {
      YHR.toast(yhr_state.editingGameId ? '游戏资料已更新' : '游戏已新增');
      yhr_closeModals();
      yhr_loadList();
    }).catch(function (error) {
      YHR.qs('#yhrFormError').textContent = error.message;
    });
  });

  /* ---------------- 帖子弹窗 ---------------- */
  function yhr_openPostModal(post) {
    yhr_state.editingPostId = post ? post.id : null;
    YHR.qs('#yhrPostModalTitle').textContent = post ? '编辑帖子' : '新增帖子';
    YHR.qs('#yhrPostFormError').textContent = '';

    YHR.qs('#yhrPostTitleField').value = post ? post.title : '';
    YHR.qs('#yhrPostAuthorField').value = post ? post.author : '';
    YHR.qs('#yhrPostTagsField').value = post ? post.tags.join(',') : '';
    YHR.qs('#yhrPostViewsField').value = post ? post.views : '';
    YHR.qs('#yhrPostLikesField').value = post ? post.likes : '';
    YHR.qs('#yhrPostContentField').value = post ? post.content.join('\n') : '';

    yhr_openModal(yhr_postModal);
    window.setTimeout(function () {
      YHR.qs('#yhrPostTitleField').focus();
    }, 120);
  }

  YHR.qs('#yhrPostForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var yhr_title = YHR.qs('#yhrPostTitleField').value.trim();
    var yhr_content = YHR.qs('#yhrPostContentField').value.split('\n').map(function (line) {
      return line.trim();
    }).filter(Boolean);
    var yhr_tags = YHR.qs('#yhrPostTagsField').value.split(/[,，]/).map(function (tag) {
      return tag.trim();
    }).filter(Boolean);

    if (yhr_title.length < 4) {
      YHR.qs('#yhrPostFormError').textContent = '帖子标题至少需要 4 个字符';
      return;
    }
    if (!yhr_content.length) {
      YHR.qs('#yhrPostFormError').textContent = '请填写帖子正文';
      return;
    }

    var yhr_payload = {
      title: yhr_title,
      author: YHR.qs('#yhrPostAuthorField').value.trim() || 'TapTap 玩家',
      tags: yhr_tags.length ? yhr_tags : ['社区'],
      views: Number(YHR.qs('#yhrPostViewsField').value) || 0,
      likes: Number(YHR.qs('#yhrPostLikesField').value) || 0,
      content: yhr_content
    };

    var yhr_request = yhr_state.editingPostId
      ? YHR.api('api/admin/posts/' + yhr_state.editingPostId, { method: 'PUT', body: yhr_payload })
      : YHR.api('api/admin/posts', { method: 'POST', body: yhr_payload });

    yhr_request.then(function () {
      YHR.toast(yhr_state.editingPostId ? '帖子已更新' : '帖子已新增');
      yhr_closeModals();
      yhr_loadList();
    }).catch(function (error) {
      YHR.qs('#yhrPostFormError').textContent = error.message;
    });
  });

  /* ---------------- 用户弹窗 ---------------- */
  function yhr_openUserModal(user) {
    yhr_state.editingUserId = user ? user.id : null;
    YHR.qs('#yhrUserModalTitle').textContent = user ? '编辑用户' : '新增用户';
    YHR.qs('#yhrUserFormError').textContent = '';

    YHR.qs('#yhrUserPhoneField').value = user ? user.phone : '';
    YHR.qs('#yhrUserNicknameField').value = user ? user.nickname : '';
    YHR.qs('#yhrUserPasswordField').value = '';
    YHR.qs('#yhrUserPlatformField').value = user ? user.platform : 'Android';
    YHR.qs('#yhrUserSignatureField').value = user ? user.signature : '';

    yhr_openModal(yhr_userModal);
    window.setTimeout(function () {
      YHR.qs('#yhrUserPhoneField').focus();
    }, 120);
  }

  YHR.qs('#yhrUserForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var yhr_phone = YHR.qs('#yhrUserPhoneField').value.trim();
    var yhr_nickname = YHR.qs('#yhrUserNicknameField').value.trim();
    var yhr_password = YHR.qs('#yhrUserPasswordField').value;

    if (!/^1\d{10}$/.test(yhr_phone)) {
      YHR.qs('#yhrUserFormError').textContent = '请输入 11 位手机号';
      return;
    }
    if (yhr_nickname.length < 2) {
      YHR.qs('#yhrUserFormError').textContent = '昵称至少需要 2 个字符';
      return;
    }
    if (!yhr_state.editingUserId && yhr_password.length < 6) {
      YHR.qs('#yhrUserFormError').textContent = '新增用户时密码至少需要 6 位';
      return;
    }

    var yhr_payload = {
      phone: yhr_phone,
      nickname: yhr_nickname,
      platform: YHR.qs('#yhrUserPlatformField').value,
      signature: YHR.qs('#yhrUserSignatureField').value.trim()
    };
    if (yhr_password) yhr_payload.password = yhr_password;

    var yhr_request = yhr_state.editingUserId
      ? YHR.api('api/admin/users/' + yhr_state.editingUserId, { method: 'PUT', body: yhr_payload })
      : YHR.api('api/admin/users', { method: 'POST', body: yhr_payload });

    yhr_request.then(function () {
      YHR.toast(yhr_state.editingUserId ? '用户资料已更新' : '用户已新增');
      yhr_closeModals();
      yhr_loadList();
    }).catch(function (error) {
      YHR.qs('#yhrUserFormError').textContent = error.message;
    });
  });

  /* ---------------- 弹窗控制 ---------------- */
  function yhr_openModal(modal) {
    modal.classList.add('is-open');
    document.body.classList.add('yhr_modal-open');
  }

  function yhr_closeModals() {
    [yhr_gameModal, yhr_postModal, yhr_userModal].forEach(function (modal) {
      modal.classList.remove('is-open');
    });
    document.body.classList.remove('yhr_modal-open');
  }

  YHR.qs('#yhrModalClose').addEventListener('click', yhr_closeModals);
  YHR.qs('#yhrModalCancel').addEventListener('click', yhr_closeModals);
  YHR.qs('#yhrPostModalClose').addEventListener('click', yhr_closeModals);
  YHR.qs('#yhrPostModalCancel').addEventListener('click', yhr_closeModals);
  YHR.qs('#yhrUserModalClose').addEventListener('click', yhr_closeModals);
  YHR.qs('#yhrUserModalCancel').addEventListener('click', yhr_closeModals);

  [yhr_gameModal, yhr_postModal, yhr_userModal].forEach(function (modal) {
    modal.addEventListener('click', function (event) {
      if (event.target === modal) yhr_closeModals();
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') yhr_closeModals();
  });

  /* ---------------- 行操作 ---------------- */
  yhr_rowsEl.addEventListener('click', function (event) {
    var yhr_editGame = event.target.closest('[data-edit-game]');
    if (yhr_editGame) {
      var yhr_game = yhr_state.list.filter(function (item) {
        return item.id === yhr_editGame.getAttribute('data-edit-game');
      })[0];
      if (yhr_game) yhr_openGameModal(yhr_game);
      return;
    }

    var yhr_delGame = event.target.closest('[data-del-game]');
    if (yhr_delGame) {
      var yhr_delGameId = yhr_delGame.getAttribute('data-del-game');
      var yhr_targetGame = yhr_state.list.filter(function (item) { return item.id === yhr_delGameId; })[0];
      if (!window.confirm('确定删除《' + (yhr_targetGame ? yhr_targetGame.name : '该游戏') + '》吗？')) return;
      YHR.api('api/admin/games/' + yhr_delGameId, { method: 'DELETE' })
        .then(function () {
          YHR.toast('游戏已删除');
          yhr_loadList();
        })
        .catch(function (error) { YHR.toast(error.message); });
      return;
    }

    var yhr_editPost = event.target.closest('[data-edit-post]');
    if (yhr_editPost) {
      var yhr_post = yhr_state.list.filter(function (item) {
        return item.id === yhr_editPost.getAttribute('data-edit-post');
      })[0];
      if (yhr_post) yhr_openPostModal(yhr_post);
      return;
    }

    var yhr_delPost = event.target.closest('[data-del-post]');
    if (yhr_delPost) {
      var yhr_delPostId = yhr_delPost.getAttribute('data-del-post');
      if (!window.confirm('确定删除这篇帖子吗？删除后不可恢复。')) return;
      YHR.api('api/admin/posts/' + yhr_delPostId, { method: 'DELETE' })
        .then(function () {
          YHR.toast('帖子已删除');
          yhr_loadList();
        })
        .catch(function (error) { YHR.toast(error.message); });
      return;
    }

    var yhr_editUser = event.target.closest('[data-edit-user]');
    if (yhr_editUser) {
      var yhr_user = yhr_state.list.filter(function (item) {
        return String(item.id) === yhr_editUser.getAttribute('data-edit-user');
      })[0];
      if (yhr_user) yhr_openUserModal(yhr_user);
      return;
    }

    var yhr_delUser = event.target.closest('[data-del-user]');
    if (yhr_delUser) {
      var yhr_delUserId = yhr_delUser.getAttribute('data-del-user');
      if (!window.confirm('确定删除该用户吗？删除后不可恢复。')) return;
      YHR.api('api/admin/users/' + yhr_delUserId, { method: 'DELETE' })
        .then(function () {
          YHR.toast('用户已删除');
          yhr_loadList();
        })
        .catch(function (error) { YHR.toast(error.message); });
    }
  });

  /* ---------------- 顶部操作 ---------------- */
  yhr_addBtn.addEventListener('click', function () {
    if (yhr_state.view === 'games') yhr_openGameModal(null);
    if (yhr_state.view === 'posts') yhr_openPostModal(null);
    if (yhr_state.view === 'users') yhr_openUserModal(null);
  });

  yhr_resetBtn.addEventListener('click', function () {
    if (!window.confirm('确定恢复初始数据吗？当前对游戏、帖子、评价的修改将被覆盖。')) return;
    YHR.api('api/admin/reset', { method: 'POST' })
      .then(function (data) {
        YHR.toast('已恢复初始数据（游戏 ' + data.games + ' 款，帖子 ' + data.posts + ' 篇）');
        yhr_setView(yhr_state.view);
      })
      .catch(function (error) {
        YHR.toast(error.message);
      });
  });

  yhr_logoutBtn.addEventListener('click', function () {
    YHR.clearSession();
    window.location.replace('login.html');
  });
})();