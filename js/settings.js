/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/settings.js  个人设置：资料保存 / 头像选择 / 数据清理
   ============================================================ */

(function () {
  'use strict';

  var yhr_AVATARS = [
    'images/avatars/avatar-yhr.svg',
    'images/avatars/avatar-a.svg',
    'images/avatars/avatar-b.svg',
    'images/avatars/avatar-c.svg',
    'images/avatars/avatar-d.svg'
  ];

  if (!YHR.getToken()) {
    window.location.replace(YHR.loginUrl());
    return;
  }

  var yhr_user = YHR.getUser() || {};
  var yhr_currentAvatar = yhr_user.avatar || yhr_AVATARS[0];

  var yhr_picker = YHR.qs('#yhrAvatarPicker');
  var yhr_nicknameEl = YHR.qs('#yhrSettingNickname');
  var yhr_phoneEl = YHR.qs('#yhrSettingPhone');
  var yhr_platformEl = YHR.qs('#yhrSettingPlatform');
  var yhr_signatureEl = YHR.qs('#yhrSettingSignature');

  function yhr_renderAvatars() {
    yhr_picker.innerHTML = yhr_AVATARS.map(function (src) {
      return '<button class="yhr_avatar-option' + (src === yhr_currentAvatar ? ' is-active' : '') +
        '" type="button" data-avatar="' + src + '" aria-label="选择头像">' +
        '<img src="' + src + '" alt="头像选项"></button>';
    }).join('');
  }

  function yhr_fillForm() {
    yhr_nicknameEl.value = yhr_user.nickname || '';
    yhr_phoneEl.value = yhr_user.phone || '';
    yhr_platformEl.value = yhr_user.platform || 'Android';
    yhr_signatureEl.value = yhr_user.signature || '';
  }

  function yhr_renderTheme() {
    YHR.qs('#yhrSettingThemeSwitch').classList.toggle('is-on', YHR.getTheme() === 'dark');
  }

  yhr_picker.addEventListener('click', function (event) {
    var yhr_option = event.target.closest('[data-avatar]');
    if (!yhr_option) return;
    yhr_currentAvatar = yhr_option.getAttribute('data-avatar');
    YHR.qsa('.yhr_avatar-option', yhr_picker).forEach(function (item) {
      item.classList.toggle('is-active', item === yhr_option);
    });
  });

  YHR.qs('#yhrSettingsForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var yhr_nickname = yhr_nicknameEl.value.trim();
    var yhr_phone = yhr_phoneEl.value.trim();

    if (yhr_nickname.length < 2) {
      YHR.toast('昵称至少需要 2 个字符');
      yhr_nicknameEl.focus();
      return;
    }

    if (!/^1\d{10}$/.test(yhr_phone)) {
      YHR.toast('手机号格式不正确（11 位数字）');
      yhr_phoneEl.focus();
      return;
    }

    if (!yhr_user.id) {
      YHR.toast('登录信息已失效，请重新登录');
      window.setTimeout(function () {
        window.location.replace(YHR.loginUrl());
      }, 600);
      return;
    }

    YHR.api('api/users/' + yhr_user.id, {
      method: 'PUT',
      body: {
        nickname: yhr_nickname,
        phone: yhr_phone,
        platform: yhr_platformEl.value,
        signature: yhr_signatureEl.value.trim(),
        avatar: yhr_currentAvatar
      }
    }).then(function (data) {
      YHR.setSession(YHR.getToken(), data.user);
      yhr_user = data.user;
      YHR.toast('个人资料已保存');
    }).catch(function (error) {
      YHR.toast(error.message);
    });
  });

  YHR.qs('#yhrSettingTheme').addEventListener('click', function () {
    var yhr_next = YHR.getTheme() === 'dark' ? 'light' : 'dark';
    YHR.setTheme(yhr_next);
    yhr_renderTheme();
    YHR.toast(yhr_next === 'dark' ? '已开启深色模式' : '已关闭深色模式');
  });

  YHR.qs('#yhrClearData').addEventListener('click', function () {
    var yhr_confirmed = window.confirm('确定要清除本地收藏、点赞与主题记录吗？该操作不可恢复。');
    if (!yhr_confirmed) return;

    ['favorites', 'installed', 'likedPosts', 'theme'].forEach(function (key) {
      YHR.storage.remove(key);
    });

    YHR.toast('本地数据已清理');
    window.setTimeout(function () {
      window.location.reload();
    }, 700);
  });

  yhr_renderAvatars();
  yhr_fillForm();
  yhr_renderTheme();
})();