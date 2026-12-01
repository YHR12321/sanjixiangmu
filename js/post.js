/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/post.js  帖子详情：正文渲染 / 点赞 / 评论发布
   ============================================================ */

(function () {
  'use strict';

  var mainEl = YHR.qs('#yhrArticleMain');
  var post = null;

  var params = new URLSearchParams(window.location.search);
  var postId = params.get('id') || 'p1';

  function likedPosts() {
    return YHR.storage.get('likedPosts', []);
  }

  function isLiked() {
    return likedPosts().indexOf(post.id) > -1;
  }

  function toggleLike() {
    var list = likedPosts();
    var index = list.indexOf(post.id);
    if (index > -1) {
      list.splice(index, 1);
    } else {
      list.unshift(post.id);
    }
    YHR.storage.set('likedPosts', list);
    return index === -1;
  }

  function getLocalComments() {
    var all = YHR.storage.get('postComments', {});
    return all[post.id] || [];
  }

  function saveLocalComment(comment) {
    var all = YHR.storage.get('postComments', {});
    if (!all[post.id]) all[post.id] = [];
    all[post.id].unshift(comment);
    YHR.storage.set('postComments', all);
  }

  function commentHtml(comment) {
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

  function renderComments() {
    var comments = getLocalComments().concat(post.comments);
    YHR.qs('#yhrCommentList').innerHTML = comments.length
      ? comments.map(commentHtml).join('')
      : '<div class="yhr_empty">还没有评论，来抢沙发吧</div>';
    YHR.qs('#yhrCommentCount').textContent = comments.length + ' 条';
  }

  function render() {
    document.title = post.title + ' | 叶浩然 24002120407';
    YHR.qs('#yhrPostTitleBar').textContent = '帖子详情';

    var paragraphs = post.content.map(function (text) {
      return '<p>' + YHR.escapeHtml(text) + '</p>';
    }).join('');

    var figures = (post.images || []).map(function (src, index) {
      return '<figure class="yhr_article-figure"><img src="' + src + '" alt="' +
        YHR.escapeHtml(post.title) + ' 配图 ' + (index + 1) + '" loading="lazy"></figure>';
    }).join('');

    var liked = isLiked();
    var likeTotal = post.likes + (liked ? 1 : 0);

    mainEl.innerHTML =
      '<article class="yhr_article-card">' +
        '<h1 class="yhr_article-title">' + YHR.escapeHtml(post.title) + '</h1>' +
        '<div class="yhr_article-meta">' +
          '<img class="yhr_avatar" src="' + post.avatar + '" alt="' + YHR.escapeHtml(post.author) + ' 头像">' +
          '<div class="yhr_post-author">' +
            '<strong>' + YHR.escapeHtml(post.author) + '</strong>' +
            '<span>' + YHR.escapeHtml(post.time) + ' · ' + YHR.formatCount(post.views) + ' 阅读</span>' +
          '</div>' +
          '<span class="yhr_tag">' + YHR.escapeHtml(post.tags[0] || '') + '</span>' +
        '</div>' +
        paragraphs +
        figures +
        '<div class="yhr_post-tags">' + post.tags.map(function (tag) {
          return '<span class="yhr_tag">#' + YHR.escapeHtml(tag) + '</span>';
        }).join('') + '</div>' +
        '<div class="yhr_article-actions">' +
          '<button class="yhr_detail-action' + (liked ? ' is-liked' : '') + '" id="yhrPostLike" type="button">' +
            YHR.icon('heart') + '<span>点赞 ' + likeTotal + '</span></button>' +
          '<button class="yhr_detail-action" id="yhrPostShare" type="button">' +
            YHR.icon('share') + '<span>分享</span></button>' +
        '</div>' +
      '</article>' +
      '<section class="yhr_card">' +
        '<div class="yhr_card-title">全部评论 <small id="yhrCommentCount"></small></div>' +
        '<div id="yhrCommentList"></div>' +
      '</section>';

    renderComments();

    var likeBtn = YHR.qs('#yhrPostLike');
    likeBtn.addEventListener('click', function () {
      var active = toggleLike();
      likeBtn.classList.toggle('is-liked', active);
      likeBtn.querySelector('span').textContent = '点赞 ' + (post.likes + (active ? 1 : 0));
      YHR.toast(active ? '已点赞' : '已取消点赞');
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
    var input = YHR.qs('#yhrCommentInput');
    var text = input.value.trim();
    if (!post) return;
    if (text.length < 2) {
      YHR.toast('评论内容至少需要 2 个字');
      input.focus();
      return;
    }

    var user = YHR.getUser();
    saveLocalComment({
      user: user && user.nickname ? user.nickname : '游客玩家',
      avatar: (user && user.avatar) || 'images/avatars/avatar-yhr.svg',
      text: text,
      time: '刚刚',
      likes: 0
    });

    input.value = '';
    renderComments();
    YHR.toast('评论发布成功');
    var commentSection = YHR.qs('#yhrCommentList');
    commentSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  YHR.qs('#yhrCommentInput').addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      YHR.qs('#yhrCommentSend').click();
    }
  });

  /* ---------------- 初始化 ---------------- */
  YHR.fetchJSON('data/posts.json')
    .then(function (data) {
      post = data.posts.filter(function (item) { return item.id === postId; })[0];
      if (!post) {
        mainEl.innerHTML = '<div class="yhr_error">没有找到这篇帖子。<br>' +
          '<a class="yhr_btn yhr_btn--ghost yhr_btn--sm" href="community.html">返回社区</a></div>';
        return;
      }
      render();
    })
    .catch(function (error) {
      mainEl.innerHTML = '<div class="yhr_error">帖子数据加载失败，请通过本地服务器访问。<br><small>' +
        YHR.escapeHtml(error.message) + '</small></div>';
    });
})();