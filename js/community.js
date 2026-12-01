/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/community.js  社区：分类筛选 / 点赞 / 跳转帖子
   ============================================================ */

(function () {
  'use strict';

  var listEl = YHR.qs('#yhrPostList');
  var tabs = YHR.qsa('.yhr_comm-tab');

  var state = {
    posts: [],
    filter: 'all'
  };

  function likedPosts() {
    return YHR.storage.get('likedPosts', []);
  }

  function isLiked(id) {
    return likedPosts().indexOf(id) > -1;
  }

  function toggleLike(id) {
    var list = likedPosts();
    var index = list.indexOf(id);
    if (index > -1) {
      list.splice(index, 1);
    } else {
      list.unshift(id);
    }
    YHR.storage.set('likedPosts', list);
    return index === -1;
  }

  function postCard(post) {
    var liked = isLiked(post.id);
    var likeCount = post.likes + (liked ? 1 : 0);
    var images = '';
    if (post.images && post.images.length) {
      images = '<div class="yhr_post-images' + (post.images.length === 1 ? ' is-single' : '') + '">' +
        post.images.map(function (src, index) {
          return '<img src="' + src + '" alt="' + YHR.escapeHtml(post.title) + ' 配图 ' + (index + 1) + '" loading="lazy">';
        }).join('') + '</div>';
    }

    return (
      '<article class="yhr_post-card yhr_reveal" data-post="' + post.id + '" role="link" tabindex="0">' +
        '<div class="yhr_post-head">' +
          '<img class="yhr_avatar" src="' + post.avatar + '" alt="' + YHR.escapeHtml(post.author) + ' 头像">' +
          '<div class="yhr_post-author">' +
            '<strong>' + YHR.escapeHtml(post.author) + '</strong>' +
            '<span>' + YHR.escapeHtml(post.time) + ' · ' + YHR.formatCount(post.views) + ' 阅读</span>' +
          '</div>' +
          '<span class="yhr_tag">' + YHR.escapeHtml(post.tags[0] || '') + '</span>' +
        '</div>' +
        '<h2 class="yhr_post-title">' + YHR.escapeHtml(post.title) + '</h2>' +
        '<p class="yhr_post-excerpt">' + YHR.escapeHtml(post.content[0]) + '</p>' +
        images +
        '<div class="yhr_post-tags">' + post.tags.map(function (tag) {
          return '<span class="yhr_tag">#' + YHR.escapeHtml(tag) + '</span>';
        }).join('') + '</div>' +
        '<div class="yhr_post-foot">' +
          '<span class="yhr_post-act">' + YHR.icon('eye') + YHR.formatCount(post.views) + '</span>' +
          '<button class="yhr_post-act' + (liked ? ' is-liked' : '') + '" type="button" data-like="' + post.id + '">' +
            YHR.icon('heart') + '<span>' + likeCount + '</span></button>' +
          '<span class="yhr_post-act">' + YHR.icon('comment') + post.comments.length + '</span>' +
        '</div>' +
      '</article>'
    );
  }

  function render() {
    var posts = state.posts.filter(function (post) {
      return state.filter === 'all' || post.tags.indexOf(state.filter) > -1;
    });

    if (!posts.length) {
      listEl.innerHTML = '<div class="yhr_empty"><img src="images/empty.svg" alt="暂无帖子">' +
        '<p>这个分类下还没有帖子，去其他分类看看吧</p></div>';
      return;
    }

    listEl.innerHTML = posts.map(postCard).join('');
    YHR.observeReveal(listEl);
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      state.filter = tab.getAttribute('data-filter');
      tabs.forEach(function (item) {
        item.classList.toggle('is-active', item === tab);
      });
      render();
    });
  });

  listEl.addEventListener('click', function (event) {
    var likeBtn = event.target.closest('[data-like]');
    if (likeBtn) {
      event.preventDefault();
      event.stopPropagation();
      var id = likeBtn.getAttribute('data-like');
      var liked = toggleLike(id);
      var post = state.posts.filter(function (item) { return item.id === id; })[0];
      likeBtn.classList.toggle('is-liked', liked);
      likeBtn.querySelector('span').textContent = post.likes + (liked ? 1 : 0);
      YHR.toast(liked ? '已点赞' : '已取消点赞');
      return;
    }

    var card = event.target.closest('[data-post]');
    if (card) {
      window.location.href = 'post.html?id=' + encodeURIComponent(card.getAttribute('data-post'));
    }
  });

  listEl.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var card = event.target.closest('[data-post]');
    if (!card) return;
    event.preventDefault();
    window.location.href = 'post.html?id=' + encodeURIComponent(card.getAttribute('data-post'));
  });

  /* ---------------- 初始化 ---------------- */
  listEl.innerHTML = '<div class="yhr_skeleton yhr_skeleton-post"></div>' +
    '<div class="yhr_skeleton yhr_skeleton-post"></div>' +
    '<div class="yhr_skeleton yhr_skeleton-post"></div>';

  YHR.fetchJSON('data/posts.json')
    .then(function (data) {
      state.posts = data.posts;
      render();
    })
    .catch(function (error) {
      listEl.innerHTML = '<div class="yhr_error">社区数据加载失败，请通过本地服务器访问。<br><small>' +
        YHR.escapeHtml(error.message) + '</small></div>';
    });
})();