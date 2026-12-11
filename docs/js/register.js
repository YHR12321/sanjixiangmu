/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/register.js  注册：接口注册 / 表单校验 / 登录态保存
   ============================================================ */

(function () {
  'use strict';

  var yhr_formEl = YHR.qs('#yhrRegisterForm');
  var yhr_phoneEl = YHR.qs('#yhrRegisterPhone');
  var yhr_nicknameEl = YHR.qs('#yhrRegisterNickname');
  var yhr_passwordEl = YHR.qs('#yhrRegisterPassword');
  var yhr_confirmEl = YHR.qs('#yhrRegisterConfirm');
  var yhr_errorEl = YHR.qs('#yhrRegisterError');
  var yhr_submitEl = YHR.qs('#yhrRegisterSubmit');
  var yhr_params = new URLSearchParams(window.location.search);
  var yhr_redirect = yhr_params.get('redirect') || 'profile.html';

  function yhr_showError(message) {
    yhr_errorEl.textContent = message;
  }

  YHR.qs('#yhrRegisterPwdToggle').addEventListener('click', function () {
    var yhr_isPassword = yhr_passwordEl.type === 'password';
    yhr_passwordEl.type = yhr_isPassword ? 'text' : 'password';
    yhr_confirmEl.type = yhr_isPassword ? 'text' : 'password';
    YHR.qs('#yhrRegisterPwdToggle').classList.toggle('is-show', yhr_isPassword);
  });

  yhr_phoneEl.addEventListener('input', function () {
    yhr_phoneEl.value = yhr_phoneEl.value.replace(/\D/g, '').slice(0, 11);
    yhr_showError('');
  });

  [yhr_nicknameEl, yhr_passwordEl, yhr_confirmEl].forEach(function (el) {
    el.addEventListener('input', function () {
      yhr_showError('');
    });
  });

  yhr_formEl.addEventListener('submit', function (event) {
    event.preventDefault();
    var yhr_phone = yhr_phoneEl.value.trim();
    var yhr_nickname = yhr_nicknameEl.value.trim();
    var yhr_password = yhr_passwordEl.value;
    var yhr_confirm = yhr_confirmEl.value;

    if (!/^1\d{10}$/.test(yhr_phone)) {
      yhr_showError('请输入正确的 11 位手机号');
      yhr_phoneEl.focus();
      return;
    }

    if (yhr_nickname.length < 2 || yhr_nickname.length > 12) {
      yhr_showError('昵称长度需要在 2 到 12 个字符之间');
      yhr_nicknameEl.focus();
      return;
    }

    if (yhr_password.length < 6) {
      yhr_showError('密码至少需要 6 位');
      yhr_passwordEl.focus();
      return;
    }

    if (yhr_password !== yhr_confirm) {
      yhr_showError('两次输入的密码不一致');
      yhr_confirmEl.focus();
      return;
    }

    yhr_submitEl.disabled = true;
    yhr_submitEl.textContent = '注册中...';

    YHR.api('api/auth/register', {
      method: 'POST',
      body: {
        phone: yhr_phone,
        nickname: yhr_nickname,
        password: yhr_password
      }
    }).then(function (data) {
      YHR.setSession(data.token, data.user);
      var yhr_target = yhr_redirect.indexOf('admin.html') === 0 ? 'profile.html' : yhr_redirect;
      YHR.toast('注册成功，已自动登录');
      window.setTimeout(function () {
        window.location.href = yhr_target;
      }, 500);
    }).catch(function (error) {
      yhr_showError(error.message);
      yhr_submitEl.disabled = false;
      yhr_submitEl.textContent = '注册并登录';
    });
  });
})();