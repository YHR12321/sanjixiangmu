/* ============================================================
   高级网页设计 I 三级项目 · TapTap 模仿
   姓名：叶浩然    学号：24002120407
   时间：2026-12-11
   文件：js/login.js  登录：接口登录 / 表单校验 / 登录态保存
   ============================================================ */

(function () {
  'use strict';

  var yhr_formEl = YHR.qs('#yhrLoginForm');
  var yhr_phoneEl = YHR.qs('#yhrLoginPhone');
  var yhr_passwordEl = YHR.qs('#yhrLoginPassword');
  var yhr_errorEl = YHR.qs('#yhrLoginError');
  var yhr_submitEl = YHR.qs('#yhrLoginSubmit');

  var yhr_params = new URLSearchParams(window.location.search);
  var yhr_redirect = yhr_params.get('redirect') || 'profile.html';
  YHR.qs('#yhrRegisterLink').href = 'register.html?redirect=' + encodeURIComponent(yhr_redirect);

  function yhr_showError(message) {
    yhr_errorEl.textContent = message;
  }

  YHR.qs('#yhrPwdToggle').addEventListener('click', function () {
    var yhr_isPassword = yhr_passwordEl.type === 'password';
    yhr_passwordEl.type = yhr_isPassword ? 'text' : 'password';
    YHR.qs('#yhrPwdToggle').classList.toggle('is-show', yhr_isPassword);
  });

  yhr_phoneEl.addEventListener('input', function () {
    yhr_phoneEl.value = yhr_phoneEl.value.replace(/\D/g, '').slice(0, 11);
    yhr_showError('');
  });

  yhr_passwordEl.addEventListener('input', function () {
    yhr_showError('');
  });

  yhr_formEl.addEventListener('submit', function (event) {
    event.preventDefault();
    var yhr_phone = yhr_phoneEl.value.trim();
    var yhr_password = yhr_passwordEl.value;

    if (!/^1\d{10}$/.test(yhr_phone)) {
      yhr_showError('请输入正确的 11 位手机号');
      yhr_phoneEl.focus();
      return;
    }

    if (yhr_password.length < 6) {
      yhr_showError('密码至少需要 6 位');
      yhr_passwordEl.focus();
      return;
    }

    yhr_submitEl.disabled = true;
    yhr_submitEl.textContent = '登录中...';

    YHR.api('api/auth/login', {
      method: 'POST',
      body: { phone: yhr_phone, password: yhr_password }
    }).then(function (data) {
      YHR.setSession(data.token, data.user);
      var yhr_target = yhr_redirect;
      if (data.user.role === 'admin') {
        yhr_target = 'admin.html';
        YHR.toast('管理员登录成功');
      } else {
        if (yhr_redirect.indexOf('admin.html') === 0) {
          yhr_target = 'profile.html';
          YHR.toast('普通用户无法访问后台管理，已返回个人中心');
        } else {
          YHR.toast('登录成功，欢迎回来');
        }
      }
      window.setTimeout(function () {
        window.location.href = yhr_target;
      }, 400);
    }).catch(function (error) {
      yhr_showError(error.message);
      yhr_submitEl.disabled = false;
      yhr_submitEl.textContent = '登录';
    });
  });

  var yhr_existingUser = YHR.getUser();
  if (yhr_existingUser && yhr_existingUser.phone) {
    yhr_phoneEl.value = yhr_existingUser.phone;
  }
})();