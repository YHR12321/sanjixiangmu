/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/detail.js  游戏详情：接口取数 / 收藏 / 评价发布
   ============================================================ */

(function () {
  'use strict';

  var yhr_bodyEl = YHR.qs('#yhrDetailBody');
  var yhr_game = null;
  var yhr_reviews = [];
  var yhr_rateScore = 5;

  var yhr_params = new URLSearchParams(window.location.search);
  var yhr_gameId = yhr_params.get('id') || 'genshin';

  function yhr_renderHero() {
    document.title = yhr_game.name + ' - TapTap | 叶浩然 24002120407';
    YHR.qs('#yhrDetailTitle').textContent = yhr_game.name;

    var yhr_bg = YHR.qs('#yhrDetailBg');
    yhr_bg.style.backgroundImage = 'url("' + yhr_game.cover + '")';

    var yhr_cover = YHR.qs('#yhrDetailCover');
    yhr_cover.src = yhr_game.cover;
    yhr_cover.alt = yhr_game.name + ' 封面';

    YHR.qs('#yhrDetailName').textContent = yhr_game.name;
    YHR.qs('#yhrDetailSub').textContent = yhr_game.en + ' · ' + yhr_game.developer;
    YHR.qs('#yhrDetailScore').textContent = yhr_game.rating.toFixed(1);
    YHR.qs('#yhrDetailCount').textContent = yhr_game.ratingCount + ' 人评分';

    YHR.qs('#yhrDetailStats').innerHTML =
      '<div><strong>' + YHR.escapeHtml(yhr_game.download) + '</strong><span>下载</span></div>' +
      '<div><strong>' + YHR.escapeHtml(yhr_game.size) + '</strong><span>安装包大小</span></div>' +
      '<div><strong>' + YHR.escapeHtml(yhr_game.category) + '</strong><span>分类</span></div>';

    var yhr_installBtn = YHR.qs('#yhrDetailInstall');
    if (YHR.isInstalled(yhr_game.id)) {
      yhr_installBtn.textContent = '已安装 · 打开';
      yhr_installBtn.disabled = true;
    } else {
      yhr_installBtn.addEventListener('click', function () {
        YHR.installGame(yhr_game.id);
        yhr_installBtn.textContent = '已安装 · 打开';
        yhr_installBtn.disabled = true;
        YHR.toast('《' + yhr_game.name + '》已开始下载（演示）');
      });
    }

    var yhr_favBtn = YHR.qs('#yhrDetailFav');
    function yhr_syncFav() {
      var yhr_active = YHR.isFavorite(yhr_game.id);
      yhr_favBtn.classList.toggle('is-liked', yhr_active);
      yhr_favBtn.querySelector('span').textContent = yhr_active ? '已收藏' : '收藏';
    }
    yhr_favBtn.addEventListener('click', function () {
      var yhr_active = YHR.toggleFavorite(yhr_game.id);
      yhr_syncFav();
      YHR.toast(yhr_active ? '已加入我的收藏' : '已取消收藏');
    });
    yhr_syncFav();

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

  function yhr_screenshotHtml() {
    var yhr_shots = (YHR.KEY_ART[yhr_game.id] ? [YHR.KEY_ART[yhr_game.id]] : []).concat(yhr_game.shots || []);
    if (!yhr_shots.length) return '';
    return (
      '<div class="yhr_shots">' +
        yhr_shots.map(function (yhr_shot, yhr_index) {
          return '<img class="yhr_shot" src="' + yhr_shot + '" alt="' + YHR.escapeHtml(yhr_game.name) +
            ' 游戏截图 ' + (yhr_index + 1) + '" loading="lazy">';
        }).join('') +
      '</div>'
    );
  }

  function yhr_reviewHtml(review) {
    var yhr_stars = '';
    for (var yhr_i = 1; yhr_i <= 5; yhr_i += 1) {
      yhr_stars += '<svg class="yhr_icon' + (yhr_i <= review.score ? '' : ' is-empty') +
        '" aria-hidden="true"><use href="images/icons.svg#i-star-fill"></use></svg>';
    }
    return (
      '<article class="yhr_review">' +
        '<div class="yhr_review-head">' +
          '<img class="yhr_avatar" src="' + review.avatar + '" alt="' + YHR.escapeHtml(review.user) + ' 头像">' +
          '<span class="yhr_review-name">' + YHR.escapeHtml(review.user) + '</span>' +
          '<span class="yhr_review-time">' + YHR.escapeHtml(review.time) + '</span>' +
        '</div>' +
        '<div class="yhr_review-meta"><span class="yhr_stars">' + yhr_stars + '</span> ' + review.score.toFixed(1) + ' 分</div>' +
        '<p class="yhr_review-text">' + YHR.escapeHtml(review.text) + '</p>' +
        '<div class="yhr_review-meta">' + YHR.icon('heart') + ' ' + (review.likes || 0) + ' 人觉得有用</div>' +
      '</article>'
    );
  }

  function yhr_renderBody() {
    var yhr_reviewHtmlAll = yhr_reviews.map(yhr_reviewHtml).join('');

    yhr_bodyEl.innerHTML =
      yhr_screenshotHtml() +
      '<section class="yhr_card">' +
        '<div class="yhr_card-title">游戏简介</div>' +
        '<p class="yhr_intro" id="yhrIntroText">' + YHR.escapeHtml(yhr_game.intro) + '</p>' +
        '<button class="yhr_intro-toggle" id="yhrIntroToggle" type="button">展开全部</button>' +
      '</section>' +
      '<section class="yhr_card">' +
        '<div class="yhr_card-title">详细信息</div>' +
        '<dl class="yhr_infolist">' +
          '<div><dt>开发商</dt><dd>' + YHR.escapeHtml(yhr_game.developer) + '</dd></div>' +
          '<div><dt>当前版本</dt><dd>' + YHR.escapeHtml(yhr_game.version) + '</dd></div>' +
          '<div><dt>更新时间</dt><dd>' + YHR.escapeHtml(yhr_game.updatedAt) + '</dd></div>' +
          '<div><dt>安装包大小</dt><dd>' + YHR.escapeHtml(yhr_game.size) + '</dd></div>' +
          '<div><dt>游戏分类</dt><dd>' + YHR.escapeHtml(yhr_game.category) + '</dd></div>' +
          '<div><dt>支持平台</dt><dd>Android / iOS</dd></div>' +
        '</dl>' +
      '</section>' +
      '<section class="yhr_card">' +
        '<div class="yhr_card-title">玩家评价 <small id="yhrReviewCount">' + yhr_reviews.length + ' 条</small></div>' +
        '<div id="yhrReviewList">' + yhr_reviewHtmlAll + '</div>' +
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

    yhr_bindIntroToggle();
    yhr_bindRateStars();
    yhr_bindSubmit();
  }

  function yhr_bindIntroToggle() {
    var yhr_intro = YHR.qs('#yhrIntroText');
    var yhr_toggle = YHR.qs('#yhrIntroToggle');
    if (yhr_game.intro.length < 90) {
      yhr_toggle.classList.add('yhr_hidden');
      yhr_intro.classList.add('is-open');
      return;
    }
    yhr_toggle.addEventListener('click', function () {
      var yhr_open = yhr_intro.classList.toggle('is-open');
      yhr_toggle.textContent = yhr_open ? '收起' : '展开全部';
    });
  }

  function yhr_bindRateStars() {
    var yhr_starsEl = YHR.qs('#yhrRateStars');
    var yhr_buttons = YHR.qsa('.yhr_rate-star', yhr_starsEl);

    function yhr_paint(score) {
      yhr_rateScore = score;
      yhr_buttons.forEach(function (btn, index) {
        btn.classList.toggle('is-on', index < score);
      });
      YHR.qs('#yhrRateScore').textContent = score.toFixed(1);
    }

    yhr_buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        yhr_paint(parseInt(btn.getAttribute('data-star'), 10));
      });
      btn.addEventListener('mouseenter', function () {
        var yhr_score = parseInt(btn.getAttribute('data-star'), 10);
        yhr_buttons.forEach(function (item, index) {
          item.classList.toggle('is-on', index < yhr_score);
        });
      });
    });

    yhr_starsEl.addEventListener('mouseleave', function () {
      yhr_paint(yhr_rateScore);
    });
  }

  function yhr_bindSubmit() {
    YHR.qs('#yhrRateSubmit').addEventListener('click', function () {
      var yhr_textEl = YHR.qs('#yhrRateText');
      var yhr_text = yhr_textEl.value.trim();
      if (yhr_text.length < 3) {
        YHR.toast('评价内容至少需要 3 个字');
        yhr_textEl.focus();
        return;
      }

      var yhr_user = YHR.getUser();
      YHR.api('api/games/' + encodeURIComponent(yhr_gameId) + '/reviews', {
        method: 'POST',
        body: {
          user: yhr_user && yhr_user.nickname ? yhr_user.nickname : '游客玩家',
          avatar: (yhr_user && yhr_user.avatar) || 'images/avatars/avatar-yhr.svg',
          userId: yhr_user ? yhr_user.id : null,
          score: yhr_rateScore,
          text: yhr_text
        }
      }).then(function (data) {
        yhr_reviews = data.reviews;
        yhr_textEl.value = '';
        YHR.toast('评价发布成功，感谢分享');
        yhr_renderBody();
        YHR.qs('#yhrReviewList').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }).catch(function (error) {
        YHR.toast(error.message);
      });
    });
  }

  /* ---------------- 初始化 ---------------- */
  document.title = '游戏详情加载中 | 叶浩然 24002120407';

  Promise.all([
    YHR.api('api/games/' + encodeURIComponent(yhr_gameId)),
    YHR.api('api/games/' + encodeURIComponent(yhr_gameId) + '/reviews')
  ])
    .then(function (result) {
      yhr_game = result[0].game;
      yhr_reviews = result[1].reviews;
      yhr_renderHero();
      yhr_renderBody();
    })
    .catch(function (error) {
      yhr_bodyEl.innerHTML = '<div class="yhr_error">游戏资料加载失败，请先启动后端服务（backend 目录执行 npm start）。<br>' +
        '<small>' + YHR.escapeHtml(error.message) + '</small><br>' +
        '<a class="yhr_btn yhr_btn--ghost yhr_btn--sm" href="library.html">返回游戏库</a></div>';
    });
})();