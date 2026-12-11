/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/post.js  帖子详情：接口取数 / 点赞 / 评论发布
   ============================================================ */

(function () {
  'use strict';

  var yhr_mainEl = YHR.qs('#yhrArticleMain');
  var yhr_post = null;

  var yhr_params = new URLSearchParams(window.location.search);
  var yhr_postId = yhr_params.get('id') || 'p1';

  function yhr_likedPosts() {
    return YHR.storage.get('likedPosts', []);
  }

  function yhr_isLiked() {
    return yhr_likedPosts().indexOf(yhr_post.id) > -1;
  }

  function yhr_saveLike(liked) {
    var yhr_list = yhr_likedPosts();
    var yhr_index = yhr_list.indexOf(yhr_post.id);
    if (liked && yhr_index === -1) {
      yhr_list.unshift(yhr_post.id);
    } else if (!liked && yhr_index > -1) {
      yhr_list.splice(yhr_index, 1);
    }
    YHR.storage.set('likedPosts', yhr_list);
  }

  function yhr_commentHtml(comment) {
    return (
      '<div class="yhr_comment">' +
        '<img class="yhr_avatar" src="' + comment.avatar + '" alt="' + YHR.escapeHtml(comment.user) + ' 头像">' +
        '<div class="yhr_comment-body">' +
          '<div class="yhr_comment-name">' + YHR.escapeHtml(comment.user) + '</div>' +
          '<p class="yhr_comment-text">' + YHR.escapeHtml(comment.text) + '</p>' +
          '<div class="yhr_comment-foot"><span>' + YHR.escapeHtml(comment.time) + '</span>' +
            '<span>' + (comment.likes || 0) + ' 赞</span></div>' +
        '</div>' +
      '</div>'
    );
  }

  function yhr_renderComments() {
    var yhr_comments = yhr_post.comments || [];
    YHR.qs('#yhrCommentList').innerHTML = yhr_comments.length
      ? yhr_comments.map(yhr_commentHtml).join('')
      : '<div class="yhr_empty">还没有评论，来抢沙发吧</div>';
    YHR.qs('#yhrCommentCount').textContent = yhr_comments.length + ' 条';
  }

  function yhr_render() {
    document.title = yhr_post.title + ' | 叶浩然 24002120407';
    YHR.qs('#yhrPostTitleBar').textContent = '帖子详情';

    var yhr_paragraphs = yhr_post.content.map(function (text) {
      return '<p>' + YHR.escapeHtml(text) + '</p>';
    }).join('');

    var yhr_figures = (yhr_post.images || []).map(function (src, index) {
      return '<figure class="yhr_article-figure"><img src="' + src + '" alt="' +
        YHR.escapeHtml(yhr_post.title) + ' 配图 ' + (index + 1) + '" loading="lazy"></figure>';
    }).join('');

    var yhr_liked = yhr_isLiked();

    yhr_mainEl.innerHTML =
      '<article class="yhr_article-card">' +
        '<h1 class="yhr_article-title">' + YHR.escapeHtml(yhr_post.title) + '</h1>' +
        '<div class="yhr_article-meta">' +
          '<img class="yhr_avatar" src="' + yhr_post.avatar + '" alt="' + YHR.escapeHtml(yhr_post.author) + ' 头像">' +
          '<div class="yhr_post-author">' +
            '<strong>' + YHR.escapeHtml(yhr_post.author) + '</strong>' +
            '<span>' + YHR.escapeHtml(yhr_post.time) + ' · ' + YHR.formatCount(yhr_post.views) + ' 阅读</span>' +
          '</div>' +
          '<span class="yhr_tag">' + YHR.escapeHtml(yhr_post.tags[0] || '') + '</span>' +
        '</div>' +
        yhr_paragraphs +
        yhr_figures +
        '<div class="yhr_post-tags">' + yhr_post.tags.map(function (tag) {
          return '<span class="yhr_tag">#' + YHR.escapeHtml(tag) + '</span>';
        }).join('') + '</div>' +
        '<div class="yhr_article-actions">' +
          '<button class="yhr_detail-action' + (yhr_liked ? ' is-liked' : '') + '" id="yhrPostLike" type="button">' +
            YHR.icon('heart') + '<span>点赞 ' + yhr_post.likes + '</span></button>' +
          '<button class="yhr_detail-action" id="yhrPostShare" type="button">' +
            YHR.icon('share') + '<span>分享</span></button>' +
        '</div>' +
      '</article>' +
      '<section class="yhr_card">' +
        '<div class="yhr_card-title">全部评论 <small id="yhrCommentCount"></small></div>' +
        '<div id="yhrCommentList"></div>' +
      '</section>';

    yhr_renderComments();

    var yhr_likeBtn = YHR.qs('#yhrPostLike');
    yhr_likeBtn.addEventListener('click', function () {
      var yhr_next = !yhr_isLiked();
      yhr_likeBtn.disabled = true;
      YHR.api('api/posts/' + encodeURIComponent(yhr_post.id) + '/like', {
        method: 'POST',
        body: { liked: yhr_next }
      }).then(function (data) {
        yhr_saveLike(yhr_next);
        yhr_post.likes = data.likes;
        yhr_likeBtn.classList.toggle('is-liked', yhr_next);
        yhr_likeBtn.querySelector('span').textContent = '点赞 ' + data.likes;
        YHR.toast(yhr_next ? '已点赞' : '已取消点赞');
      }).catch(function (error) {
        YHR.toast(error.message);
      }).then(function () {
        yhr_likeBtn.disabled = false;
      });
    });

    YHR.qs('#yhrPostShare').addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).then(function () {
          YHR.toast('帖子链接已复制');
        }).catch(function () {
          YHR.toast('请复制浏览器地址栏分享');
        });
      } else {
        YHR.toast('请复制浏览器地址栏分享');
      }
    });
  }

  YHR.qs('#yhrCommentSend').addEventListener('click', function () {
    var yhr_input = YHR.qs('#yhrCommentInput');
    var yhr_text = yhr_input.value.trim();
    if (!yhr_post) return;
    if (yhr_text.length < 2) {
      YHR.toast('评论内容至少需要 2 个字');
      yhr_input.focus();
      return;
    }

    var yhr_user = YHR.getUser();
    YHR.api('api/posts/' + encodeURIComponent(yhr_post.id) + '/comments', {
      method: 'POST',
      body: {
        user: yhr_user && yhr_user.nickname ? yhr_user.nickname : '游客玩家',
        avatar: (yhr_user && yhr_user.avatar) || 'images/avatars/avatar-yhr.svg',
        userId: yhr_user ? yhr_user.id : null,
        text: yhr_text
      }
    }).then(function (data) {
      yhr_post.comments = data.comments;
      yhr_input.value = '';
      yhr_renderComments();
      YHR.toast('评论发布成功');
      YHR.qs('#yhrCommentList').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function (error) {
      YHR.toast(error.message);
    });
  });

  YHR.qs('#yhrCommentInput').addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      YHR.qs('#yhrCommentSend').click();
    }
  });

  /* ---------------- 初始化 ---------------- */
  YHR.api('api/posts/' + encodeURIComponent(yhr_postId))
    .then(function (data) {
      yhr_post = data.post;
      yhr_render();
    })
    .catch(function (error) {
      yhr_mainEl.innerHTML = '<div class="yhr_error">帖子加载失败，请先启动后端服务（backend 目录执行 npm start）。<br><small>' +
        YHR.escapeHtml(error.message) + '</small><br>' +
        '<a class="yhr_btn yhr_btn--ghost yhr_btn--sm" href="community.html">返回社区</a></div>';
    });
})();