/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/profile.js  我的：登录态 / 个人信息 / 收藏管理 / 主题
   ============================================================ */

(function () {
  'use strict';

  var yhr_user = YHR.getUser();
  var yhr_favorites = YHR.getFavorites();
  var yhr_games = [];

  function yhr_renderUser() {
    var yhr_nameEl = YHR.qs('#yhrProfileName');
    var yhr_badgeEl = YHR.qs('#yhrProfileBadge');
    var yhr_bioEl = YHR.qs('#yhrProfileBio');
    var yhr_avatarEl = YHR.qs('#yhrProfileAvatar');
    var yhr_editEl = YHR.qs('#yhrProfileEdit');
    var yhr_logoutBtn = YHR.qs('#yhrLogout');

    if (yhr_user) {
      yhr_nameEl.textContent = yhr_user.nickname || 'TapTap 玩家';
      yhr_badgeEl.textContent = '已登录';
      yhr_bioEl.textContent = yhr_user.signature || '愿每一次探索都有好游戏相伴。';
      yhr_avatarEl.src = yhr_user.avatar || 'images/avatars/avatar-yhr.svg';
      yhr_editEl.href = 'settings.html';
      yhr_editEl.querySelector('span').textContent = '编辑资料';
    } else {
      yhr_nameEl.textContent = '未登录玩家';
      yhr_badgeEl.textContent = '未登录';
      yhr_bioEl.textContent = '登录后即可同步收藏、评价与社区互动';
      yhr_avatarEl.src = 'images/avatars/avatar-yhr.svg';
      yhr_editEl.href = 'login.html';
      yhr_editEl.querySelector('span').textContent = '登录';
      yhr_logoutBtn.classList.add('yhr_hidden');
    }
  }

  function yhr_renderStats() {
    var yhr_favEl = YHR.qs('#yhrStatFav');
    var yhr_likeEl = YHR.qs('#yhrStatLike');
    var yhr_reviewEl = YHR.qs('#yhrStatReview');
    var yhr_likeCount = YHR.storage.get('likedPosts', []).length;

    YHR.countUp(yhr_favEl, yhr_favorites.length, 0, 700);
    YHR.countUp(yhr_likeEl, yhr_likeCount, 0, 900);

    if (yhr_user && yhr_user.id) {
      YHR.api('api/users/' + yhr_user.id + '/stats')
        .then(function (data) {
          YHR.countUp(yhr_reviewEl, data.reviews, 0, 1100);
        })
        .catch(function () {
          YHR.countUp(yhr_reviewEl, 0, 0, 500);
        });
    } else {
      YHR.countUp(yhr_reviewEl, 0, 0, 500);
    }

    YHR.qs('#yhrMenuFavCount').textContent = yhr_favorites.length + ' 款';
  }

  function yhr_renderFavorites() {
    var yhr_listEl = YHR.qs('#yhrFavList');

    var yhr_items = yhr_favorites.map(function (id) {
      return yhr_games.filter(function (game) { return game.id === id; })[0];
    }).filter(Boolean);

    if (!yhr_items.length) {
      yhr_listEl.innerHTML =
        '<div class="yhr_empty"><img src="images/empty.svg" alt="暂无收藏">' +
        '<p>还没有收藏游戏，去详情页点个收藏吧</p></div>';
      return;
    }

    yhr_listEl.innerHTML = yhr_items.map(function (game) {
      return (
        '<div class="yhr_fav-item yhr_reveal" data-fav="' + game.id + '" role="link" tabindex="0">' +
          '<img src="' + game.cover + '" alt="' + YHR.escapeHtml(game.name) + '" loading="lazy">' +
          '<div class="yhr_fav-info">' +
            '<strong>' + YHR.escapeHtml(game.name) + '</strong>' +
            '<span>' + YHR.escapeHtml(game.category) + ' · ' + game.rating.toFixed(1) + ' 分</span>' +
          '</div>' +
          '<button class="yhr_fav-remove" type="button" data-remove="' + game.id + '" aria-label="取消收藏">' +
            '<svg class="yhr_icon" aria-hidden="true"><use href="images/icons.svg#i-close"></use></svg>' +
          '</button>' +
        '</div>'
      );
    }).join('');

    YHR.observeReveal(yhr_listEl);
  }

  function yhr_renderTheme() {
    var yhr_isDark = YHR.getTheme() === 'dark';
    YHR.qs('#yhrThemeSwitch').classList.toggle('is-on', yhr_isDark);
  }

  YHR.qs('#yhrThemeRow').addEventListener('click', function () {
    var yhr_next = YHR.getTheme() === 'dark' ? 'light' : 'dark';
    YHR.setTheme(yhr_next);
    yhr_renderTheme();
    YHR.toast(yhr_next === 'dark' ? '已开启深色模式' : '已关闭深色模式');
  });

  YHR.qs('#yhrLogout').addEventListener('click', function () {
    YHR.clearSession();
    YHR.toast('已退出登录');
    window.setTimeout(function () {
      window.location.reload();
    }, 600);
  });

  /* 普通用户点击后台管理：仅提示，不跳转 */
  YHR.qs('#yhrMenuAdmin').addEventListener('click', function (event) {
    event.preventDefault();
    if (YHR.isAdmin()) {
      window.location.href = 'admin.html';
      return;
    }
    YHR.toast('当前账号为普通用户，无法访问后台管理');
  });

  YHR.qs('#yhrFavList').addEventListener('click', function (event) {
    var yhr_removeBtn = event.target.closest('[data-remove]');
    if (yhr_removeBtn) {
      event.stopPropagation();
      var yhr_id = yhr_removeBtn.getAttribute('data-remove');
      YHR.toggleFavorite(yhr_id);
      yhr_favorites = YHR.getFavorites();
      yhr_renderFavorites();
      yhr_renderStats();
      YHR.toast('已取消收藏');
      return;
    }
    var yhr_item = event.target.closest('[data-fav]');
    if (yhr_item) {
      window.location.href = 'detail.html?id=' + encodeURIComponent(yhr_item.getAttribute('data-fav'));
    }
  });

  YHR.qs('#yhrFavList').addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var yhr_item = event.target.closest('[data-fav]');
    if (!yhr_item) return;
    event.preventDefault();
    window.location.href = 'detail.html?id=' + encodeURIComponent(yhr_item.getAttribute('data-fav'));
  });

  /* ---------------- 初始化 ---------------- */
  yhr_renderUser();
  yhr_renderTheme();
  yhr_renderStats();
  yhr_renderFavorites();

  YHR.api('api/games?page=1&size=50')
    .then(function (data) {
      yhr_games = data.list;
      yhr_renderFavorites();
    })
    .catch(function () {
      YHR.qs('#yhrFavList').innerHTML =
        '<div class="yhr_error">收藏数据加载失败，请先启动后端服务。</div>';
    });
})();