/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：docs/js/yhr_static_api.js
   说明：GitHub Pages 静态演示版接口适配层。
         GitHub Pages 只能托管静态文件，不能运行 Node.js/SQLite，
         因此用预生成的 static-api.json 模拟 /api 请求。
   ============================================================ */

(function (window) {
  'use strict';

  var yhr_nativeFetch = window.fetch.bind(window);
  var yhr_bundle = null;
  var yhr_original = null;
  var yhr_usersKey = 'yhr_static_users';

  var yhr_demoUsers = [
    {
      id: 1,
      phone: '13800138000',
      nickname: '叶浩然',
      avatar: 'images/avatars/avatar-yhr.svg',
      signature: '愿每一次探索都有好游戏相伴。',
      platform: 'Android',
      role: 'admin',
      createdAt: '2026-12-11T06:00:50.891Z'
    },
    {
      id: 5,
      phone: '13900139000',
      nickname: '璃月小导游',
      avatar: 'images/avatars/avatar-a.svg',
      signature: '逛逛游戏库，记录每一次心动。',
      platform: 'Android',
      role: 'user',
      createdAt: '2026-12-11T06:30:27.945Z'
    }
  ];

  function yhr_hash(text) {
    var yhr_value = 0;
    var yhr_str = String(text || '');
    for (var i = 0; i < yhr_str.length; i += 1) {
      yhr_value = (yhr_value * 31 + yhr_str.charCodeAt(i)) >>> 0;
    }
    return 'h' + yhr_value.toString(16);
  }

  function yhr_readUsers() {
    var yhr_saved = [];
    try {
      yhr_saved = JSON.parse(localStorage.getItem(yhr_usersKey) || '[]');
    } catch (e) {
      yhr_saved = [];
    }
    var yhr_all = yhr_demoUsers.map(function (user) {
      return Object.assign({}, user, { passwordHash: yhr_hash('123456') });
    });
    yhr_saved.forEach(function (user) {
      if (!yhr_all.some(function (item) { return item.phone === user.phone; })) {
        yhr_all.push(user);
      }
    });
    return yhr_all;
  }

  function yhr_saveUsers(users) {
    try {
      localStorage.setItem(yhr_usersKey, JSON.stringify(users));
    } catch (e) {}
  }

  function yhr_publicUser(user) {
    return {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname,
      avatar: user.avatar,
      signature: user.signature,
      platform: user.platform,
      role: user.role || 'user',
      createdAt: user.createdAt
    };
  }

  function yhr_response(payload, status) {
    return new Response(JSON.stringify(payload), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  function yhr_ok(data) {
    return yhr_response({ code: 0, message: 'ok', data: data });
  }

  function yhr_error(message, code) {
    return yhr_response(
      { code: code || 1, message: message, data: null },
      code === 401 ? 401 : 200
    );
  }

  function yhr_body(init) {
    try {
      return JSON.parse((init && init.body) || '{}');
    } catch (e) {
      return {};
    }
  }

  function yhr_route(url) {
    var yhr_text = String(url || '');
    var yhr_index = yhr_text.indexOf('api/');
    if (yhr_index === -1) return null;
    var yhr_rest = yhr_text.slice(yhr_index + 4);
    var yhr_query = '';
    var yhr_qIndex = yhr_rest.indexOf('?');
    if (yhr_qIndex > -1) {
      yhr_query = yhr_rest.slice(yhr_qIndex + 1);
      yhr_rest = yhr_rest.slice(0, yhr_qIndex);
    }
    return {
      path: yhr_rest.replace(/\/+$/, ''),
      params: new URLSearchParams(yhr_query)
    };
  }

  function yhr_paginate(list, params) {
    var yhr_page = Number(params.get('page')) || 1;
    var yhr_size = Number(params.get('size')) || 50;
    var yhr_start = (yhr_page - 1) * yhr_size;
    return {
      total: list.length,
      page: yhr_page,
      size: yhr_size,
      list: list.slice(yhr_start, yhr_start + yhr_size)
    };
  }

  function yhr_search(list, keyword, fields) {
    var yhr_kw = String(keyword || '').trim().toLowerCase();
    if (!yhr_kw) return list;
    return list.filter(function (item) {
      var yhr_text = fields.map(function (field) {
        var value = item[field];
        return Array.isArray(value) ? value.join(' ') : String(value == null ? '' : value);
      }).join(' ');
      return yhr_text.toLowerCase().indexOf(yhr_kw) > -1;
    });
  }

  var yhr_ready = yhr_nativeFetch('data/static-api.json', { cache: 'no-store' })
    .then(function (res) { return res.json(); })
    .then(function (data) {
      yhr_bundle = data;
      yhr_original = JSON.parse(JSON.stringify(data));
    });

  function yhr_handle(route, init) {
    var yhr_method = String((init && init.method) || 'GET').toUpperCase();
    var yhr_path = route.path;
    var yhr_params = route.params;
    var yhr_parts = yhr_path.split('/');
    var yhr_bodyData = yhr_body(init);
    var yhr_user = null;
    try {
      yhr_user = JSON.parse(localStorage.getItem('yhr_user') || 'null');
    } catch (e) {}

    /* ---------- 首页 ---------- */
    if (yhr_path === 'home') {
      return yhr_ok(yhr_bundle.home);
    }

    /* ---------- 游戏 ---------- */
    if (yhr_path === 'games/search' || yhr_path === 'games') {
      var yhr_games = yhr_bundle.games.list.slice();
      if (yhr_path === 'games/search') {
        yhr_games = yhr_search(yhr_games, yhr_params.get('kw'), ['name', 'en', 'developer', 'category', 'tags']);
      } else {
        yhr_games = yhr_search(yhr_games, yhr_params.get('keyword') || yhr_params.get('kw'), ['name', 'en', 'developer', 'category', 'tags']);
      }
      var yhr_sort = yhr_params.get('sort');
      if (yhr_sort === 'rating') {
        yhr_games.sort(function (a, b) { return b.rating - a.rating; });
      } else if (yhr_sort === 'download') {
        yhr_games.sort(function (a, b) { return b.downloadNum - a.downloadNum; });
      }
      return yhr_ok(yhr_paginate(yhr_games, yhr_params));
    }

    if (yhr_parts[0] === 'games' && yhr_parts[2] === 'reviews') {
      var yhr_gameId = decodeURIComponent(yhr_parts[1]);
      var yhr_reviewData = yhr_bundle.reviews[yhr_gameId] || { reviews: [] };
      if (yhr_method === 'POST') {
        yhr_reviewData.reviews.unshift({
          id: Date.now(),
          gameId: yhr_gameId,
          user: yhr_bodyData.user || '游客玩家',
          avatar: yhr_bodyData.avatar || 'images/avatars/avatar-yhr.svg',
          score: Number(yhr_bodyData.score) || 5,
          text: yhr_bodyData.text || '',
          time: '刚刚',
          likes: 0
        });
      }
      return yhr_ok({ reviews: yhr_reviewData.reviews });
    }

    if (yhr_parts[0] === 'games' && yhr_parts.length === 2) {
      var yhr_detail = yhr_bundle.gameDetails[decodeURIComponent(yhr_parts[1])];
      return yhr_detail ? yhr_ok(yhr_detail) : yhr_error('游戏不存在');
    }

    /* ---------- 帖子 ---------- */
    if (yhr_path === 'posts') {
      var yhr_posts = yhr_search(yhr_bundle.posts.list.slice(), yhr_params.get('keyword'), ['title', 'author', 'tags']);
      return yhr_ok(yhr_paginate(yhr_posts, yhr_params));
    }

    if (yhr_parts[0] === 'posts' && yhr_parts[2] === 'comments' && yhr_method === 'POST') {
      var yhr_postId = decodeURIComponent(yhr_parts[1]);
      var yhr_postData = yhr_bundle.postDetails[yhr_postId];
      if (!yhr_postData) return yhr_error('帖子不存在');
      yhr_postData.post.comments = yhr_postData.post.comments || [];
      yhr_postData.post.comments.unshift({
        id: Date.now(),
        postId: yhr_postId,
        user: yhr_bodyData.user || '游客玩家',
        avatar: yhr_bodyData.avatar || 'images/avatars/avatar-yhr.svg',
        text: yhr_bodyData.text || '',
        time: '刚刚',
        likes: 0
      });
      yhr_postData.post.commentCount = yhr_postData.post.comments.length;
      return yhr_ok({ comments: yhr_postData.post.comments });
    }

    if (yhr_parts[0] === 'posts' && yhr_parts[2] === 'like' && yhr_method === 'POST') {
      var yhr_likeId = decodeURIComponent(yhr_parts[1]);
      var yhr_likePost = yhr_bundle.postDetails[yhr_likeId];
      if (!yhr_likePost) return yhr_error('帖子不存在');
      yhr_likePost.post.likes = Math.max(0, Number(yhr_likePost.post.likes || 0) + (yhr_bodyData.liked ? 1 : -1));
      return yhr_ok({ likes: yhr_likePost.post.likes });
    }

    if (yhr_parts[0] === 'posts' && yhr_parts.length === 2) {
      var yhr_postDetail = yhr_bundle.postDetails[decodeURIComponent(yhr_parts[1])];
      return yhr_postDetail ? yhr_ok(yhr_postDetail) : yhr_error('帖子不存在');
    }

    /* ---------- 排行榜 ---------- */
    if (yhr_path === 'rank') {
      return yhr_ok(yhr_bundle.rank);
    }

    /* ---------- 登录 / 注册 ---------- */
    if (yhr_path === 'auth/login' && yhr_method === 'POST') {
      var yhr_loginUser = yhr_readUsers().filter(function (user) {
        return user.phone === String(yhr_bodyData.phone || '');
      })[0];
      if (!yhr_loginUser || yhr_loginUser.passwordHash !== yhr_hash(yhr_bodyData.password)) {
        return yhr_error('手机号或密码错误');
      }
      return yhr_ok({
        token: 'static-token-' + yhr_loginUser.id,
        user: yhr_publicUser(yhr_loginUser)
      });
    }

    if (yhr_path === 'auth/register' && yhr_method === 'POST') {
      var yhr_allUsers = yhr_readUsers();
      if (yhr_allUsers.some(function (user) { return user.phone === String(yhr_bodyData.phone || ''); })) {
        return yhr_error('该手机号已注册');
      }
      var yhr_newUser = {
        id: Date.now(),
        phone: String(yhr_bodyData.phone || ''),
        nickname: String(yhr_bodyData.nickname || '玩家' + String(yhr_bodyData.phone || '').slice(-4)),
        avatar: 'images/avatars/avatar-yhr.svg',
        signature: '愿每一次探索都有好游戏相伴。',
        platform: 'Android',
        role: 'user',
        passwordHash: yhr_hash(yhr_bodyData.password),
        createdAt: new Date().toISOString()
      };
      var yhr_stored = [];
      try {
        yhr_stored = JSON.parse(localStorage.getItem(yhr_usersKey) || '[]');
      } catch (e) {}
      yhr_stored.push(yhr_newUser);
      yhr_saveUsers(yhr_stored);
      return yhr_ok({
        token: 'static-token-' + yhr_newUser.id,
        user: yhr_publicUser(yhr_newUser)
      });
    }

    if (yhr_path === 'auth/me') {
      if (!yhr_user) return yhr_error('未登录或登录已过期', 401);
      return yhr_ok({ user: yhr_user });
    }

    /* ---------- 用户资料 ---------- */
    if (yhr_parts[0] === 'users' && yhr_parts[2] === 'stats') {
      var yhr_uid = String(decodeURIComponent(yhr_parts[1]));
      var yhr_reviewCount = 0;
      Object.keys(yhr_bundle.reviews).forEach(function (gameId) {
        yhr_bundle.reviews[gameId].reviews.forEach(function (item) {
          if (String(item.userId) === yhr_uid) yhr_reviewCount += 1;
        });
      });
      return yhr_ok({ reviews: yhr_reviewCount, comments: 0, favorites: 0 });
    }

    if (yhr_parts[0] === 'users' && yhr_parts.length === 2 && yhr_method === 'PUT') {
      if (!yhr_user) return yhr_error('未登录或登录已过期', 401);
      yhr_user.nickname = yhr_bodyData.nickname || yhr_user.nickname;
      yhr_user.avatar = yhr_bodyData.avatar || yhr_user.avatar;
      yhr_user.signature = yhr_bodyData.signature || yhr_user.signature;
      yhr_user.platform = yhr_bodyData.platform || yhr_user.platform;
      localStorage.setItem('yhr_user', JSON.stringify(yhr_user));
      return yhr_ok({ user: yhr_user });
    }

    /* ---------- 后台管理 ---------- */
    if (yhr_path === 'admin/stats') {
      return yhr_user && yhr_user.role === 'admin'
        ? yhr_ok(yhr_bundle.adminStats)
        : yhr_error('仅管理员可访问后台管理', 403);
    }

    if (yhr_path === 'admin/users') {
      if (!yhr_user || yhr_user.role !== 'admin') return yhr_error('仅管理员可访问后台管理', 403);
      var yhr_users = yhr_search(yhr_bundle.adminUsers.list.slice(), yhr_params.get('keyword'), ['nickname', 'phone']);
      return yhr_ok(yhr_paginate(yhr_users, yhr_params));
    }

    if (yhr_path === 'admin/reset' && yhr_method === 'POST') {
      yhr_bundle = JSON.parse(JSON.stringify(yhr_original));
      return yhr_ok({ message: '静态演示数据已重置' });
    }

    if (yhr_parts[0] === 'admin' && yhr_parts.length >= 2) {
      if (!yhr_user || yhr_user.role !== 'admin') return yhr_error('仅管理员可访问后台管理', 403);
      var yhr_resource = yhr_parts[1];
      var yhr_target = yhr_resource === 'games'
        ? yhr_bundle.games.list
        : yhr_resource === 'posts'
          ? yhr_bundle.posts.list
          : null;
      if (yhr_target) {
        if (yhr_method === 'POST') {
          var yhr_created = Object.assign({ id: yhr_resource.slice(0, 1) + Date.now() }, yhr_bodyData);
          yhr_target.unshift(yhr_created);
          return yhr_ok({ message: '新增成功', item: yhr_created });
        }
        var yhr_itemId = decodeURIComponent(yhr_parts[2] || '');
        var yhr_index = yhr_target.findIndex(function (item) { return String(item.id) === yhr_itemId; });
        if (yhr_index > -1 && yhr_method === 'PUT') {
          yhr_target[yhr_index] = Object.assign({}, yhr_target[yhr_index], yhr_bodyData);
          return yhr_ok({ message: '保存成功', item: yhr_target[yhr_index] });
        }
        if (yhr_index > -1 && yhr_method === 'DELETE') {
          yhr_target.splice(yhr_index, 1);
          return yhr_ok({ message: '删除成功' });
        }
      }
      return yhr_ok({ message: '静态演示操作成功' });
    }

    /* ---------- AI 助手 ---------- */
    if (yhr_path === 'chat' && yhr_method === 'POST') {
      var yhr_messages = yhr_bodyData.messages || [];
      var yhr_question = yhr_messages.length ? yhr_messages[yhr_messages.length - 1].content : '';
      var yhr_reply = '这是 GitHub Pages 静态演示版。完整 AI 回答需要运行 Node.js 后端并配置大模型 API Key，本地启动后可获得基于 SQLite 知识库的实时回答。';
      if (String(yhr_question).indexOf('原神') > -1 || String(yhr_question).indexOf('评分') > -1) {
        yhr_reply = '《原神》当前评分 9.1 分，属于开放世界冒险分类，支持 Android 与 iOS。静态演示数据来自项目 SQLite 数据库导出。[1]';
      }
      return yhr_ok({
        reply: yhr_reply,
        sources: [{ index: 1, title: 'TapTap 游戏库', gameId: 'genshin' }],
        providerLabel: '静态演示',
        model: 'GitHub Pages Mock'
      });
    }

    if (yhr_path === 'kb/files') {
      return yhr_ok(yhr_bundle.kbFiles || { files: [] });
    }

    if (yhr_path === 'kb/upload') {
      return yhr_ok({ chunkCount: 1, file: { name: '静态演示文件', type: 'TXT', size: 1024 } });
    }

    if (yhr_parts[0] === 'kb' && yhr_parts[1] === 'files' && yhr_method === 'DELETE') {
      return yhr_ok({ message: '已删除' });
    }

    return yhr_ok({});
  }

  window.fetch = function (input, init) {
    var yhr_url = typeof input === 'string' ? input : (input && input.url) || '';
    var yhr_parsed = yhr_route(yhr_url);
    if (!yhr_parsed) {
      return yhr_nativeFetch(input, init);
    }
    return yhr_ready.then(function () {
      try {
        return yhr_handle(yhr_parsed, init || {});
      } catch (error) {
        return yhr_error(error.message || '静态接口处理失败');
      }
    });
  };
})(window);