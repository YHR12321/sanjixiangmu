/* ============================================================
   高级网页设计 I 期末项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   文件：js/login.js  登录：表单校验 / 密码显隐 / 本地登录态
   ============================================================ */

(function () {
  'use strict';

  var formEl = YHR.qs('#yhrLoginForm');
  var phoneEl = YHR.qs('#yhrLoginPhone');
  var passwordEl = YHR.qs('#yhrLoginPassword');
  var errorEl = YHR.qs('#yhrLoginError');
  var submitEl = YHR.qs('#yhrLoginSubmit');

  var existingUser = YHR.getUser();

  function showError(message) {
    errorEl.textContent = message;
  }

  YHR.qs('#yhrPwdToggle').addEventListener('click', function () {
    var isPassword = passwordEl.type === 'password';
    passwordEl.type = isPassword ? 'text' : 'password';
    YHR.qs('#yhrPwdToggle').classList.toggle('is-show', isPassword);
  });

  phoneEl.addEventListener('input', function () {
    phoneEl.value = phoneEl.value.replace(/\D/g, '').slice(0, 11);
    showError('');
  });

  passwordEl.addEventListener('input', function () {
    showError('');
  });

  formEl.addEventListener('submit', function (event) {
    event.preventDefault();
    var phone = phoneEl.value.trim();
    var password = passwordEl.value;

    if (!/^1\d{10}$/.test(phone)) {
      showError('请输入正确的 11 位手机号');
      phoneEl.focus();
      return;
    }

    if (password.length < 6) {
      showError('密码至少需要 6 位');
      passwordEl.focus();
      return;
    }

    submitEl.disabled = true;
    submitEl.textContent = '登录中...';

    window.setTimeout(function () {
      YHR.setUser({
        nickname: '叶浩然',
        phone: phone,
        avatar: 'images/avatars/avatar-yhr.svg',
        signature: '愿每一次探索都有好游戏相伴。',
        platform: 'Android',
        updatedAt: new Date().toISOString()
      });
      YHR.toast('登录成功，欢迎回来');
      window.setTimeout(function () {
        window.location.href = 'profile.html';
      }, 500);
    }, 700);
  });

  if (existingUser && existingUser.phone) {
    phoneEl.value = existingUser.phone;
  }
})();