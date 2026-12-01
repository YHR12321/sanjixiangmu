/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/detail.js  游戏详情：资料渲染 / 收藏 / 评价发布
   ============================================================ */

(function () {
  'use strict';

  var bodyEl = YHR.qs('#yhrDetailBody');
  var game = null;
  var officialReviews = [];
  var rateScore = 5;

  var params = new URLSearchParams(window.location.search);
  var gameId = params.get('id') || 'genshin';

  function today() {
    var date = new Date();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
  }

  function getUserReviews() {
    var all = YHR.storage.get('reviews', {});
    return all[gameId] || [];
  }

  function saveUserReview(review) {
    var all = YHR.storage.get('reviews', {});
    if (!all[gameId]) all[gameId] = [];
    all[gameId].unshift(review);
    YHR.storage.set('reviews', all);
  }

  function renderHero() {
    document.title = game.name + ' - TapTap | 叶浩然 24002120407';
    YHR.qs('#yhrDetailTitle').textContent = game.name;

    var bg = YHR.qs('#yhrDetailBg');
    bg.style.backgroundImage = 'url("' + game.cover + '")';

    var cover = YHR.qs('#yhrDetailCover');
    cover.src = game.cover;
    cover.alt = game.name + ' 封面';

    YHR.qs('#yhrDetailName').textContent = game.name;
    YHR.qs('#yhrDetailSub').textContent = game.en + ' · ' + game.developer;
    YHR.qs('#yhrDetailScore').textContent = game.rating.toFixed(1);
    YHR.qs('#yhrDetailCount').textContent = game.ratingCount + ' 人评分';

    YHR.qs('#yhrDetailStats').innerHTML =
      '<div><strong>' + YHR.escapeHtml(game.download) + '</strong><span>下载</span></div>' +
      '<div><strong>' + YHR.escapeHtml(game.size) + '</strong><span>安装包大小</span></div>' +
      '<div><strong>' + YHR.escapeHtml(game.category) + '</strong><span>分类</span></div>';

    var installBtn = YHR.qs('#yhrDetailInstall');
    if (YHR.isInstalled(game.id)) {
      installBtn.textContent = '已安装 · 打开';
      installBtn.disabled = true;
    } else {
      installBtn.addEventListener('click', function () {
        YHR.installGame(game.id);
        installBtn.textContent = '已安装 · 打开';
        installBtn.disabled = true;
        YHR.toast('《' + game.name + '》已开始下载（演示）');
      });
    }

    var favBtn = YHR.qs('#yhrDetailFav');
    function syncFav() {
      var active = YHR.isFavorite(game.id);
      favBtn.classList.toggle('is-liked', active);
      favBtn.querySelector('span').textContent = active ? '已收藏' : '收藏';
    }
    favBtn.addEventListener('click', function () {
      var active = YHR.toggleFavorite(game.id);
      syncFav();
      YHR.toast(active ? '已加入我的收藏' : '已取消收藏');
    });
    syncFav();

    YHR.qs('#yhrDetailShare').addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).then(function () {
          YHR.toast('详情页链接已复制');
        }).catch(function () {
          YHR.toast('请复制浏览器地址栏分享');
        });
      } else {
        YHR.toast('请复制浏览器地址栏分享');
      }
    });
  }

  function screenshotHtml() {
    var shots = (YHR.KEY_ART[game.id] ? [YHR.KEY_ART[game.id]] : []).concat(game.shots || []);
    if (!shots.length) return '';
    return (
      '<div class="yhr_shots">' +
        shots.map(function (shot, index) {
          return '<img class="yhr_shot" src="' + shot + '" alt="' + YHR.escapeHtml(game.name) +
            ' 游戏截图 ' + (index + 1) + '" loading="lazy">';
        }).join('') +
      '</div>'
    );
  }

  function reviewHtml(review) {
    var stars = '';
    for (var i = 1; i <= 5; i += 1) {
      stars += '<svg class="yhr_icon' + (i <= review.score ? '' : ' is-empty') +
        '" aria-hidden="true"><use href="images/icons.svg#i-star-fill"></use></svg>';
    }
    return (
      '<article class="yhr_review">' +
        '<div class="yhr_review-head">' +
          '<img class="yhr_avatar" src="' + review.avatar + '" alt="' + YHR.escapeHtml(review.user) + ' 头像">' +
          '<span class="yhr_review-name">' + YHR.escapeHtml(review.user) + '</span>' +
          '<span class="yhr_review-time">' + YHR.escapeHtml(review.time) + '</span>' +
        '</div>' +
        '<div class="yhr_review-meta"><span class="yhr_stars">' + stars + '</span> ' + review.score.toFixed(1) + ' 分</div>' +
        '<p class="yhr_review-text">' + YHR.escapeHtml(review.text) + '</p>' +
        '<div class="yhr_review-meta">' + YHR.icon('heart') + ' ' + (review.likes || 0) + ' 人觉得有用</div>' +
      '</article>'
    );
  }

  function renderBody() {
    var userReviews = getUserReviews();
    var reviews = userReviews.concat(officialReviews);
    var reviewHtmlAll = reviews.map(reviewHtml).join('');

    bodyEl.innerHTML =
      screenshotHtml() +
      '<section class="yhr_card">' +
        '<div class="yhr_card-title">游戏简介</div>' +
        '<p class="yhr_intro" id="yhrIntroText">' + YHR.escapeHtml(game.intro) + '</p>' +
        '<button class="yhr_intro-toggle" id="yhrIntroToggle" type="button">展开全部</button>' +
      '</section>' +
      '<section class="yhr_card">' +
        '<div class="yhr_card-title">详细信息</div>' +
        '<dl class="yhr_infolist">' +
          '<div><dt>开发商</dt><dd>' + YHR.escapeHtml(game.developer) + '</dd></div>' +
          '<div><dt>当前版本</dt><dd>' + YHR.escapeHtml(game.version) + '</dd></div>' +
          '<div><dt>更新时间</dt><dd>' + YHR.escapeHtml(game.updatedAt) + '</dd></div>' +
          '<div><dt>安装包大小</dt><dd>' + YHR.escapeHtml(game.size) + '</dd></div>' +
          '<div><dt>游戏分类</dt><dd>' + YHR.escapeHtml(game.category) + '</dd></div>' +
          '<div><dt>支持平台</dt><dd>Android / iOS</dd></div>' +
        '</dl>' +
      '</section>' +
      '<section class="yhr_card">' +
        '<div class="yhr_card-title">玩家评价 <small id="yhrReviewCount">' + reviews.length + ' 条</small></div>' +
        '<div id="yhrReviewList">' + reviewHtmlAll + '</div>' +
      '</section>' +
      '<section class="yhr_card">' +
        '<div class="yhr_card-title">发表评价 <small>分享你的真实体验</small></div>' +
        '<div class="yhr_rate-stars" id="yhrRateStars" role="radiogroup" aria-label="评分">' +
          [1, 2, 3, 4, 5].map(function (score) {
            return '<button class="yhr_rate-star is-on" type="button" data-star="' + score +
              '" aria-label="' + score + ' 分"><svg class="yhr_icon" aria-hidden="true">' +
              '<use href="images/icons.svg#i-star-fill"></use></svg></button>';
          }).join('') +
        '</div>' +
        '<div class="yhr_rate-box">' +
          '<textarea id="yhrRateText" maxlength="200" placeholder="说说这款游戏哪里吸引你..."></textarea>' +
          '<div class="yhr_rate-actions">' +
            '<span>当前评分：<b id="yhrRateScore">5.0</b> 分</span>' +
            '<button class="yhr_btn yhr_btn--primary yhr_btn--sm" id="yhrRateSubmit" type="button">发布评价</button>' +
          '</div>' +
        '</div>' +
      '</section>';

    bindIntroToggle();
    bindRateStars();
    bindSubmit();
  }

  function bindIntroToggle() {
    var intro = YHR.qs('#yhrIntroText');
    var toggle = YHR.qs('#yhrIntroToggle');
    if (game.intro.length < 90) {
      toggle.classList.add('yhr_hidden');
      intro.classList.add('is-open');
      return;
    }
    toggle.addEventListener('click', function () {
      var open = intro.classList.toggle('is-open');
      toggle.textContent = open ? '收起' : '展开全部';
    });
  }

  function bindRateStars() {
    var starsEl = YHR.qs('#yhrRateStars');
    var buttons = YHR.qsa('.yhr_rate-star', starsEl);

    function paint(score) {
      rateScore = score;
      buttons.forEach(function (btn, index) {
        btn.classList.toggle('is-on', index < score);
      });
      YHR.qs('#yhrRateScore').textContent = score.toFixed(1);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        paint(parseInt(btn.getAttribute('data-star'), 10));
      });
      btn.addEventListener('mouseenter', function () {
        var score = parseInt(btn.getAttribute('data-star'), 10);
        buttons.forEach(function (item, index) {
          item.classList.toggle('is-on', index < score);
        });
      });
    });

    starsEl.addEventListener('mouseleave', function () {
      paint(rateScore);
    });
  }

  function bindSubmit() {
    YHR.qs('#yhrRateSubmit').addEventListener('click', function () {
      var textEl = YHR.qs('#yhrRateText');
      var text = textEl.value.trim();
      if (text.length < 3) {
        YHR.toast('评价内容至少需要 3 个字');
        textEl.focus();
        return;
      }

      var user = YHR.getUser();
      saveUserReview({
        user: user && user.nickname ? user.nickname : '游客玩家',
        avatar: (user && user.avatar) || 'images/avatars/avatar-yhr.svg',
        score: rateScore,
        text: text,
        time: today(),
        likes: 0,
        mine: true
      });

      textEl.value = '';
      YHR.toast('评价发布成功，感谢分享');
      renderBody();
      var list = YHR.qs('#yhrReviewList');
      list.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------------- 初始化 ---------------- */
  document.title = '游戏详情加载中 | 叶浩然 24002120407';

  Promise.all([YHR.fetchJSON('data/games.json'), YHR.fetchJSON('data/reviews.json')])
    .then(function (result) {
      var games = result[0].games;
      game = games.filter(function (item) { return item.id === gameId; })[0];

      if (!game) {
        bodyEl.innerHTML = '<div class="yhr_error">没有找到该游戏，可能链接有误。<br>' +
          '<a class="yhr_btn yhr_btn--ghost yhr_btn--sm" href="library.html">返回游戏库</a></div>';
        return;
      }

      officialReviews = result[1][gameId] || result[1].default || [];
      renderHero();
      renderBody();
    })
    .catch(function (error) {
      bodyEl.innerHTML = '<div class="yhr_error">游戏资料加载失败，请通过本地服务器访问。<br><small>' +
        YHR.escapeHtml(error.message) + '</small></div>';
    });
})();