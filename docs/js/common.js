/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/common.js  公共工具 / 主题 / Toast / 接口请求 / 登录态
   ============================================================ */

(function (window, document) {
  'use strict';

  var YHR = {};

  /* ---------------- 基础选择器 ---------------- */
  YHR.qs = function (selector, root) {
    return (root || document).querySelector(selector);
  };

  YHR.qsa = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  /* ---------------- 图标 ---------------- */
  YHR.icon = function (name, extraClass) {
    return (
      '<svg class="yhr_icon ' + (extraClass || '') + '" aria-hidden="true">' +
      '<use href="images/icons.svg#i-' + name + '"></use></svg>'
    );
  };

  /* ---------------- 本地存储 ---------------- */
  YHR.storage = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem('yhr_' + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        localStorage.setItem('yhr_' + key, JSON.stringify(value));
      } catch (e) {
        /* 存储空间不足时静默失败 */
      }
    },
    remove: function (key) {
      try {
        localStorage.removeItem('yhr_' + key);
      } catch (e) {}
    }
  };

  /* ---------------- 请求封装 ---------------- */
  YHR.fetchJSON = function (url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) {
        throw new Error('接口请求失败：' + url + '（' + res.status + '）');
      }
      return res.json();
    });
  };

  /* ---------------- 登录态 ---------------- */
  YHR.getToken = function () {
    return YHR.storage.get('token', '');
  };

  YHR.setSession = function (token, user) {
    YHR.storage.set('token', token);
    YHR.storage.set('user', user);
  };

  YHR.clearSession = function () {
    YHR.storage.remove('token');
    YHR.storage.remove('user');
  };

  YHR.loginUrl = function () {
    var yhr_page = window.location.pathname.split('/').pop() || 'index.html';
    return 'login.html?redirect=' + encodeURIComponent(yhr_page + window.location.search);
  };

  /* ---------------- 统一接口请求（自动携带 token） ---------------- */
  YHR.api = function (url, options) {
    var yhr_opt = Object.assign({ cache: 'no-store' }, options || {});
    var yhr_token = YHR.getToken();
    yhr_opt.headers = Object.assign({}, yhr_opt.headers || {});
    if (yhr_opt.body && typeof yhr_opt.body !== 'string') {
      yhr_opt.body = JSON.stringify(yhr_opt.body);
      yhr_opt.headers['Content-Type'] = 'application/json';
    }
    if (yhr_token) {
      yhr_opt.headers.Authorization = 'Bearer ' + yhr_token;
    }

    return fetch(url, yhr_opt).then(function (res) {
      return res.json().then(function (json) {
        if (json.code === 401) {
          YHR.clearSession();
          if (url.indexOf('api/admin') === 0) {
            window.location.replace(YHR.loginUrl());
          }
          throw new Error(json.message || '登录已过期，请重新登录');
        }
        if (!res.ok || json.code !== 0) {
          throw new Error(json.message || '接口请求失败（' + res.status + '）');
        }
        return json.data;
      });
    });
  };

  /* ---------------- 数字处理 ---------------- */
  YHR.parseCount = function (text) {
    if (typeof text === 'number') return text;
    if (!text) return 0;
    var str = String(text).trim();
    if (str.indexOf('亿') > -1) return parseFloat(str) * 100000000;
    if (str.indexOf('万') > -1) return parseFloat(str) * 10000;
    return parseFloat(str) || 0;
  };

  YHR.formatCount = function (num) {
    if (num >= 100000000) return (num / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
    if (num >= 10000) return (num / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    return String(num);
  };

  YHR.countUp = function (el, target, decimals, duration) {
    if (!el) return;
    var dec = decimals || 0;
    var during = duration || 900;
    var startTime = null;
    function frame(now) {
      if (!startTime) startTime = now;
      var progress = Math.min((now - startTime) / during, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (progress < 1) {
        window.requestAnimationFrame(frame);
      } else {
        el.textContent = target.toFixed(dec);
      }
    }
    window.requestAnimationFrame(frame);
  };

  YHR.escapeHtml = function (text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  YHR.debounce = function (fn, wait) {
    var timer = null;
    return function () {
      var context = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(context, args);
      }, wait || 200);
    };
  };

  /* ---------------- Toast ---------------- */
  var toastTimer = null;
  YHR.toast = function (message) {
    var toast = YHR.qs('.yhr_toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'yhr_toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    window.clearTimeout(toastTimer);
    window.requestAnimationFrame(function () {
      toast.classList.add('is-show');
    });
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-show');
    }, 2200);
  };

  /* ---------------- 主题切换 ---------------- */
  YHR.getTheme = function () {
    return document.documentElement.getAttribute('data-theme') || 'light';
  };

  YHR.setTheme = function (theme) {
    document.documentElement.setAttribute('data-theme', theme);
    YHR.storage.set('theme', theme);
  };

  YHR.initThemeToggle = function () {
    var buttons = YHR.qsa('[data-yhr-theme]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = YHR.getTheme() === 'dark' ? 'light' : 'dark';
        YHR.setTheme(next);
        YHR.toast(next === 'dark' ? '已切换到深色模式' : '已切换到浅色模式');
      });
    });
  };

  /* ---------------- 收藏 / 安装状态 ---------------- */
  YHR.getFavorites = function () {
    return YHR.storage.get('favorites', []);
  };

  YHR.isFavorite = function (gameId) {
    return YHR.getFavorites().indexOf(gameId) > -1;
  };

  YHR.toggleFavorite = function (gameId) {
    var list = YHR.getFavorites();
    var index = list.indexOf(gameId);
    if (index > -1) {
      list.splice(index, 1);
    } else {
      list.unshift(gameId);
    }
    YHR.storage.set('favorites', list);
    return index === -1;
  };

  YHR.getInstalled = function () {
    return YHR.storage.get('installed', []);
  };

  YHR.isInstalled = function (gameId) {
    return YHR.getInstalled().indexOf(gameId) > -1;
  };

  YHR.installGame = function (gameId) {
    var list = YHR.getInstalled();
    if (list.indexOf(gameId) === -1) {
      list.push(gameId);
      YHR.storage.set('installed', list);
    }
  };

  YHR.getUser = function () {
    return YHR.storage.get('user', null);
  };

  YHR.setUser = function (user) {
    YHR.storage.set('user', user);
  };

  /* ---------------- 星级渲染 ---------------- */
  YHR.stars = function (score, max) {
    var total = max || 5;
    var html = '';
    for (var i = 1; i <= total; i += 1) {
      html +=
        '<svg class="yhr_icon' +
        (i <= score ? '' : ' is-empty') +
        '" aria-hidden="true"><use href="images/icons.svg#i-star-fill"></use></svg>';
    }
    return '<span class="yhr_stars">' + html + '</span>';
  };

  /* ---------------- 滚动显现 ---------------- */
  var revealObserver = null;

  YHR.observeReveal = function (root) {
    var targets = YHR.qsa('.yhr_reveal:not(.is-in)', root || document);
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.add('is-in');
      });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
      );
    }
    targets.forEach(function (el) {
      revealObserver.observe(el);
    });
  };

  /* ---------------- 返回顶部 ---------------- */
  YHR.initBackTop = function () {
    if (!YHR.qs('.yhr_app')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'yhr_backtop';
    btn.setAttribute('aria-label', '返回顶部');
    btn.innerHTML = YHR.icon('arrow-up');
    document.body.appendChild(btn);

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    function onScroll() {
      if (window.pageYOffset > 460) {
        btn.classList.add('is-show');
      } else {
        btn.classList.remove('is-show');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  };

  /* ---------------- 游戏主题原画 ---------------- */
  YHR.KEY_ART = {
    genshin: 'images/keys/key-genshin.svg',
    starrail: 'images/keys/key-starrail.svg',
    hok: 'images/keys/key-hok.svg',
    pubg: 'images/keys/key-pubg.svg',
    arknights: 'images/keys/key-arknights.svg',
    sky: 'images/keys/key-sky.svg',
    wuthering: 'images/keys/key-wuthering.svg',
    zzz: 'images/keys/key-zzz.svg',
    egg: 'images/keys/key-egg.svg',
    identity: 'images/keys/key-identity.svg',
    reverse: 'images/keys/key-reverse.svg',
    honkai3: 'images/keys/key-honkai3.svg'
  };

  YHR.getKeyArt = function (game) {
    return YHR.KEY_ART[game.id] || (game.shots && game.shots[0]) || game.cover;
  };

  /* ---------------- 角色权限 ---------------- */
  YHR.isAdmin = function () {
    var yhr_user = YHR.getUser();
    return !!(yhr_user && yhr_user.role === 'admin');
  };

  YHR.refreshUser = function () {
    if (!YHR.getToken()) return Promise.resolve(YHR.getUser());
    return YHR.api('api/auth/me')
      .then(function (data) {
        YHR.storage.set('user', data.user);
        return data.user;
      })
      .catch(function () {
        return YHR.getUser();
      });
  };

  /* 管理员登录后只允许停留在后台管理页，访问前台页面会被送回后台 */
  YHR.guardRole = function () {
    var yhr_page = document.body ? document.body.getAttribute('data-page') : '';
    if (!yhr_page || yhr_page === 'login' || yhr_page === 'register' || yhr_page === 'admin') return;
    if (YHR.isAdmin()) {
      window.location.replace('admin.html');
    }
  };

  /* ---------------- 页面初始化 ---------------- */
  function init() {
    YHR.initThemeToggle();
    YHR.initBackTop();
    YHR.observeReveal();
    YHR.guardRole();
    if (YHR.getToken()) {
      YHR.refreshUser().then(function () {
        YHR.guardRole();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.YHR = YHR;
})(window, document);