/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/settings.js  个人设置：资料保存 / 头像选择 / 数据清理
   ============================================================ */

(function () {
  'use strict';

  var AVATARS = [
    'images/avatars/avatar-yhr.svg',
    'images/avatars/avatar-a.svg',
    'images/avatars/avatar-b.svg',
    'images/avatars/avatar-c.svg',
    'images/avatars/avatar-d.svg'
  ];

  var user = YHR.getUser() || {};
  var currentAvatar = user.avatar || AVATARS[0];

  var picker = YHR.qs('#yhrAvatarPicker');
  var nicknameEl = YHR.qs('#yhrSettingNickname');
  var phoneEl = YHR.qs('#yhrSettingPhone');
  var platformEl = YHR.qs('#yhrSettingPlatform');
  var signatureEl = YHR.qs('#yhrSettingSignature');

  function renderAvatars() {
    picker.innerHTML = AVATARS.map(function (src) {
      return '<button class="yhr_avatar-option' + (src === currentAvatar ? ' is-active' : '') +
        '" type="button" data-avatar="' + src + '" aria-label="选择头像">' +
        '<img src="' + src + '" alt="头像选项"></button>';
    }).join('');
  }

  function fillForm() {
    nicknameEl.value = user.nickname || '';
    phoneEl.value = user.phone || '';
    platformEl.value = user.platform || 'Android';
    signatureEl.value = user.signature || '';
  }

  function renderTheme() {
    YHR.qs('#yhrSettingThemeSwitch').classList.toggle('is-on', YHR.getTheme() === 'dark');
  }

  picker.addEventListener('click', function (event) {
    var option = event.target.closest('[data-avatar]');
    if (!option) return;
    currentAvatar = option.getAttribute('data-avatar');
    YHR.qsa('.yhr_avatar-option', picker).forEach(function (item) {
      item.classList.toggle('is-active', item === option);
    });
  });

  YHR.qs('#yhrSettingsForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var nickname = nicknameEl.value.trim();
    var phone = phoneEl.value.trim();

    if (nickname.length < 2) {
      YHR.toast('昵称至少需要 2 个字符');
      nicknameEl.focus();
      return;
    }

    if (phone && !/^1\d{10}$/.test(phone)) {
      YHR.toast('手机号格式不正确（11 位数字）');
      phoneEl.focus();
      return;
    }

    YHR.setUser({
      nickname: nickname,
      phone: phone,
      platform: platformEl.value,
      signature: signatureEl.value.trim(),
      avatar: currentAvatar,
      updatedAt: new Date().toISOString()
    });

    user = YHR.getUser();
    YHR.toast('个人资料已保存');
  });

  YHR.qs('#yhrSettingTheme').addEventListener('click', function () {
    var next = YHR.getTheme() === 'dark' ? 'light' : 'dark';
    YHR.setTheme(next);
    renderTheme();
    YHR.toast(next === 'dark' ? '已开启深色模式' : '已关闭深色模式');
  });

  YHR.qs('#yhrClearData').addEventListener('click', function () {
    var confirmed = window.confirm('确定要清除收藏、评价与评论记录吗？该操作不可恢复。');
    if (!confirmed) return;

    ['favorites', 'installed', 'reviews', 'postComments', 'likedPosts'].forEach(function (key) {
      YHR.storage.remove(key);
    });

    YHR.toast('本地数据已清理');
    window.setTimeout(function () {
      window.location.reload();
    }, 700);
  });

  renderAvatars();
  fillForm();
  renderTheme();
})();