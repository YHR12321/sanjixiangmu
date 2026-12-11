/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/community.js  社区：接口列表 / 分类筛选 / 点赞
   ============================================================ */

(function () {
  'use strict';

  var yhr_listEl = YHR.qs('#yhrPostList');
  var yhr_tabs = YHR.qsa('.yhr_comm-tab');

  var yhr_state = {
    posts: [],
    filter: 'all'
  };

  function yhr_likedPosts() {
    return YHR.storage.get('likedPosts', []);
  }

  function yhr_isLiked(id) {
    return yhr_likedPosts().indexOf(id) > -1;
  }

  function yhr_saveLike(id, liked) {
    var yhr_list = yhr_likedPosts();
    var yhr_index = yhr_list.indexOf(id);
    if (liked && yhr_index === -1) {
      yhr_list.unshift(id);
    } else if (!liked && yhr_index > -1) {
      yhr_list.splice(yhr_index, 1);
    }
    YHR.storage.set('likedPosts', yhr_list);
  }

  function yhr_postCard(post) {
    var yhr_liked = yhr_isLiked(post.id);
    var yhr_images = '';
    if (post.images && post.images.length) {
      yhr_images = '<div class="yhr_post-images' + (post.images.length === 1 ? ' is-single' : '') + '">' +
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
        yhr_images +
        '<div class="yhr_post-tags">' + post.tags.map(function (tag) {
          return '<span class="yhr_tag">#' + YHR.escapeHtml(tag) + '</span>';
        }).join('') + '</div>' +
        '<div class="yhr_post-foot">' +
          '<span class="yhr_post-act">' + YHR.icon('eye') + YHR.formatCount(post.views) + '</span>' +
          '<button class="yhr_post-act' + (yhr_liked ? ' is-liked' : '') + '" type="button" data-like="' + post.id + '">' +
            YHR.icon('heart') + '<span>' + post.likes + '</span></button>' +
          '<span class="yhr_post-act">' + YHR.icon('comment') + (post.commentCount || 0) + '</span>' +
        '</div>' +
      '</article>'
    );
  }

  function yhr_render() {
    var yhr_posts = yhr_state.posts.filter(function (post) {
      return yhr_state.filter === 'all' || post.tags.indexOf(yhr_state.filter) > -1;
    });

    if (!yhr_posts.length) {
      yhr_listEl.innerHTML = '<div class="yhr_empty"><img src="images/empty.svg" alt="暂无帖子">' +
        '<p>这个分类下还没有帖子，去其他分类看看吧</p></div>';
      return;
    }

    yhr_listEl.innerHTML = yhr_posts.map(yhr_postCard).join('');
    YHR.observeReveal(yhr_listEl);
  }

  yhr_tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      yhr_state.filter = tab.getAttribute('data-filter');
      yhr_tabs.forEach(function (item) {
        item.classList.toggle('is-active', item === tab);
      });
      yhr_render();
    });
  });

  yhr_listEl.addEventListener('click', function (event) {
    var yhr_likeBtn = event.target.closest('[data-like]');
    if (yhr_likeBtn) {
      event.preventDefault();
      event.stopPropagation();
      var yhr_id = yhr_likeBtn.getAttribute('data-like');
      var yhr_liked = !yhr_isLiked(yhr_id);
      yhr_likeBtn.disabled = true;

      YHR.api('api/posts/' + encodeURIComponent(yhr_id) + '/like', {
        method: 'POST',
        body: { liked: yhr_liked }
      }).then(function (data) {
        yhr_saveLike(yhr_id, yhr_liked);
        yhr_likeBtn.classList.toggle('is-liked', yhr_liked);
        yhr_likeBtn.querySelector('span').textContent = data.likes;
        yhr_state.posts.forEach(function (post) {
          if (post.id === yhr_id) post.likes = data.likes;
        });
        YHR.toast(yhr_liked ? '已点赞' : '已取消点赞');
      }).catch(function (error) {
        YHR.toast(error.message);
      }).then(function () {
        yhr_likeBtn.disabled = false;
      });
      return;
    }

    var yhr_card = event.target.closest('[data-post]');
    if (yhr_card) {
      window.location.href = 'post.html?id=' + encodeURIComponent(yhr_card.getAttribute('data-post'));
    }
  });

  yhr_listEl.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var yhr_card = event.target.closest('[data-post]');
    if (!yhr_card) return;
    event.preventDefault();
    window.location.href = 'post.html?id=' + encodeURIComponent(yhr_card.getAttribute('data-post'));
  });

  /* ---------------- 初始化 ---------------- */
  yhr_listEl.innerHTML = '<div class="yhr_skeleton yhr_skeleton-post"></div>' +
    '<div class="yhr_skeleton yhr_skeleton-post"></div>' +
    '<div class="yhr_skeleton yhr_skeleton-post"></div>';

  YHR.api('api/posts?page=1&size=50')
    .then(function (data) {
      yhr_state.posts = data.list;
      yhr_render();
    })
    .catch(function (error) {
      yhr_listEl.innerHTML = '<div class="yhr_error">社区数据加载失败，请先启动后端服务（backend 目录执行 npm start）。<br><small>' +
        YHR.escapeHtml(error.message) + '</small></div>';
    });
})();