/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/profile.js  我的：个人信息 / 收藏管理 / 主题开关
   ============================================================ */

(function () {
  'use strict';

  var user = YHR.getUser();
  var favorites = YHR.getFavorites();
  var games = [];

  function countUserReviews() {
    var all = YHR.storage.get('reviews', {});
    var total = 0;
    Object.keys(all).forEach(function (key) {
      total += all[key].length;
    });
    return total;
  }

  function renderUser() {
    var nameEl = YHR.qs('#yhrProfileName');
    var badgeEl = YHR.qs('#yhrProfileBadge');
    var bioEl = YHR.qs('#yhrProfileBio');
    var avatarEl = YHR.qs('#yhrProfileAvatar');
    var editEl = YHR.qs('#yhrProfileEdit');
    var logoutBtn = YHR.qs('#yhrLogout');

    if (user) {
      nameEl.textContent = user.nickname || 'TapTap 玩家';
      badgeEl.textContent = '已登录';
      bioEl.textContent = user.signature || '愿每一次探索都有好游戏相伴。';
      avatarEl.src = user.avatar || 'images/avatars/avatar-yhr.svg';
      editEl.href = 'settings.html';
      editEl.querySelector('span').textContent = '编辑资料';
    } else {
      nameEl.textContent = '未登录玩家';
      badgeEl.textContent = '未登录';
      bioEl.textContent = '登录后即可同步收藏、评价与社区互动';
      avatarEl.src = 'images/avatars/avatar-yhr.svg';
      editEl.href = 'login.html';
      editEl.querySelector('span').textContent = '登录';
      logoutBtn.classList.add('yhr_hidden');
    }
  }

  function renderStats() {
    var favEl = YHR.qs('#yhrStatFav');
    var likeEl = YHR.qs('#yhrStatLike');
    var reviewEl = YHR.qs('#yhrStatReview');
    var likeCount = YHR.storage.get('likedPosts', []).length;
    var reviewCount = countUserReviews();

    YHR.countUp(favEl, favorites.length, 0, 700);
    YHR.countUp(likeEl, likeCount, 0, 900);
    YHR.countUp(reviewEl, reviewCount, 0, 1100);

    YHR.qs('#yhrMenuFavCount').textContent = favorites.length + ' 款';
  }

  function renderFavorites() {
    var listEl = YHR.qs('#yhrFavList');

    var items = favorites.map(function (id) {
      return games.filter(function (game) { return game.id === id; })[0];
    }).filter(Boolean);

    if (!items.length) {
      listEl.innerHTML =
        '<div class="yhr_empty"><img src="images/empty.svg" alt="暂无收藏">' +
        '<p>还没有收藏游戏，去详情页点个收藏吧</p></div>';
      return;
    }

    listEl.innerHTML = items.map(function (game) {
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

    YHR.observeReveal(listEl);
  }

  function renderTheme() {
    var isDark = YHR.getTheme() === 'dark';
    YHR.qs('#yhrThemeSwitch').classList.toggle('is-on', isDark);
  }

  YHR.qs('#yhrThemeRow').addEventListener('click', function () {
    var next = YHR.getTheme() === 'dark' ? 'light' : 'dark';
    YHR.setTheme(next);
    renderTheme();
    YHR.toast(next === 'dark' ? '已开启深色模式' : '已关闭深色模式');
  });

  YHR.qs('#yhrLogout').addEventListener('click', function () {
    YHR.storage.remove('user');
    YHR.toast('已退出登录');
    window.setTimeout(function () {
      window.location.reload();
    }, 600);
  });

  YHR.qs('#yhrFavList').addEventListener('click', function (event) {
    var removeBtn = event.target.closest('[data-remove]');
    if (removeBtn) {
      event.stopPropagation();
      var id = removeBtn.getAttribute('data-remove');
      YHR.toggleFavorite(id);
      favorites = YHR.getFavorites();
      renderFavorites();
      renderStats();
      YHR.toast('已取消收藏');
      return;
    }
    var item = event.target.closest('[data-fav]');
    if (item) {
      window.location.href = 'detail.html?id=' + encodeURIComponent(item.getAttribute('data-fav'));
    }
  });

  YHR.qs('#yhrFavList').addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var item = event.target.closest('[data-fav]');
    if (!item) return;
    event.preventDefault();
    window.location.href = 'detail.html?id=' + encodeURIComponent(item.getAttribute('data-fav'));
  });

  /* ---------------- 初始化 ---------------- */
  renderUser();
  renderTheme();
  renderStats();
  renderFavorites();

  YHR.fetchJSON('data/games.json')
    .then(function (data) {
      games = data.games;
      renderFavorites();
    })
    .catch(function () {
      YHR.qs('#yhrFavList').innerHTML =
        '<div class="yhr_error">收藏数据加载失败，请通过本地服务器访问。</div>';
    });
})();