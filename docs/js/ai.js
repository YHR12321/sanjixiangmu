/*
 * 姓名：叶浩然  学号：24002120407
 * 时间：2026-12-11
 * TapTap AI 助手 · 前端交互
 */
(function (window, document) {
  'use strict';

  var YHR = window.YHR;
  var yhr_chatEl = YHR.qs('#yhrAiChat');
  var yhr_formEl = YHR.qs('#yhrAiForm');
  var yhr_inputEl = YHR.qs('#yhrAiInput');
  var yhr_sendEl = YHR.qs('#yhrAiSend');
  var yhr_providerEl = YHR.qs('#yhrAiProvider');
  var yhr_suggestEl = YHR.qs('#yhrAiSuggest');
  var yhr_kbModal = YHR.qs('#yhrKbModal');
  var yhr_kbOpen = YHR.qs('#yhrKbOpen');
  var yhr_kbClose = YHR.qs('#yhrKbClose');
  var yhr_kbForm = YHR.qs('#yhrKbForm');
  var yhr_kbInput = YHR.qs('#yhrKbInput');
  var yhr_kbUpload = YHR.qs('#yhrKbUpload');
  var yhr_kbFiles = YHR.qs('#yhrKbFiles');

  var yhr_state = {
    history: [],
    pending: false
  };

  var yhr_storedProvider = YHR.storage.get('ai_provider', 'siliconflow');
  yhr_providerEl.value = yhr_storedProvider;

  /* ---------------- 渲染 ---------------- */
  function yhr_avatar(role) {
    return (
      '<span class="yhr_ai-avatar">' +
        '<svg class="yhr_icon" aria-hidden="true"><use href="images/icons.svg#i-' +
        (role === 'user' ? 'user' : 'robot') + '"></use></svg>' +
      '</span>'
    );
  }

  function yhr_sourceHtml(sources) {
    if (!sources || !sources.length) return '';
    return (
      '<div class="yhr_ai-sources">' +
        sources.map(function (item) {
          var label = '[' + item.index + '] ' + item.title;
          if (item.gameId) {
            return '<a class="yhr_ai-source" href="detail.html?id=' + encodeURIComponent(item.gameId) + '">' +
              YHR.escapeHtml(label) + '</a>';
          }
          return '<span class="yhr_ai-source">' + YHR.escapeHtml(label) + '</span>';
        }).join('') +
      '</div>'
    );
  }

  function yhr_addMessage(role, text, sources, meta) {
    var msg = document.createElement('div');
    msg.className = 'yhr_ai-msg ' + (role === 'user' ? 'is-user' : 'is-bot');
    msg.innerHTML =
      yhr_avatar(role) +
      '<div class="yhr_ai-bubble">' +
        YHR.escapeHtml(text) +
        yhr_sourceHtml(sources) +
        (meta ? '<div class="yhr_ai-meta">' + YHR.escapeHtml(meta) + '</div>' : '') +
      '</div>';
    yhr_chatEl.appendChild(msg);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    return msg;
  }

  function yhr_addTyping() {
    var msg = document.createElement('div');
    msg.className = 'yhr_ai-msg is-bot';
    msg.setAttribute('data-typing', '1');
    msg.innerHTML =
      yhr_avatar('bot') +
      '<div class="yhr_ai-bubble"><span class="yhr_ai-typing"><span></span><span></span><span></span></span></div>';
    yhr_chatEl.appendChild(msg);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    return msg;
  }

  function yhr_removeTyping() {
    YHR.qsa('[data-typing]', yhr_chatEl).forEach(function (el) {
      el.parentNode.removeChild(el);
    });
  }

  function yhr_setPending(pending) {
    yhr_state.pending = pending;
    yhr_sendEl.disabled = pending;
    yhr_inputEl.disabled = pending;
  }

  /* ---------------- 发送 ---------------- */
  function yhr_sendMessage(text) {
    var content = String(text || '').trim();
    if (!content || yhr_state.pending) return;

    yhr_addMessage('user', content);
    yhr_state.history.push({ role: 'user', content: content });
    yhr_state.history = yhr_state.history.slice(-10);
    yhr_inputEl.value = '';

    yhr_setPending(true);
    yhr_addTyping();

    fetch('api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: yhr_state.history,
        provider: yhr_providerEl.value
      })
    })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        yhr_removeTyping();
        if (result.code !== 0) {
          throw new Error(result.message || 'AI 服务暂时不可用');
        }
        var data = result.data;
        yhr_addMessage('bot', data.reply, data.sources, data.providerLabel + ' · ' + data.model);
        yhr_state.history.push({ role: 'assistant', content: data.reply });
        yhr_state.history = yhr_state.history.slice(-10);
      })
      .catch(function (error) {
        yhr_removeTyping();
        yhr_addMessage(
          'bot',
          '暂时连接不上 AI 服务：' + error.message +
          '\n请确认已运行 npm start（默认 http://localhost:8408），再刷新页面重试。'
        );
      })
      .then(function () {
        yhr_setPending(false);
        yhr_inputEl.focus();
      });
  }

  /* ---------------- 事件 ---------------- */
  yhr_formEl.addEventListener('submit', function (event) {
    event.preventDefault();
    yhr_sendMessage(yhr_inputEl.value);
  });

  yhr_suggestEl.addEventListener('click', function (event) {
    var chip = event.target.closest('[data-q]');
    if (!chip) return;
    yhr_sendMessage(chip.getAttribute('data-q'));
  });

  yhr_providerEl.addEventListener('change', function () {
    YHR.storage.set('ai_provider', yhr_providerEl.value);
    YHR.toast('已切换模型平台：' + yhr_providerEl.options[yhr_providerEl.selectedIndex].text);
  });

  /* ---------------- 知识库 ---------------- */
  function yhr_formatSize(bytes) {
    if (!bytes) return '0 KB';
    if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB';
    return Math.ceil(bytes / 1024) + ' KB';
  }

  function yhr_renderKbFiles(files) {
    if (!files || !files.length) {
      yhr_kbFiles.innerHTML = '<div class="yhr_kb-empty">暂未上传文件，上传后会参与问答检索。</div>';
      return;
    }
    yhr_kbFiles.innerHTML = files.map(function (file) {
      return (
        '<div class="yhr_kb-file">' +
          '<div class="yhr_kb-file-main">' +
            '<div class="yhr_kb-file-name">' + YHR.escapeHtml(file.name) + '</div>' +
            '<div class="yhr_kb-file-meta">' +
              YHR.escapeHtml(file.type.toUpperCase()) + ' · ' + file.chunkCount + ' 个片段 · ' + yhr_formatSize(file.size) +
            '</div>' +
          '</div>' +
          '<button class="yhr_kb-file-del" type="button" data-delete="' + file.id + '" aria-label="删除知识库文件">' +
            '<svg class="yhr_icon" aria-hidden="true"><use href="images/icons.svg#i-trash"></use></svg>' +
          '</button>' +
        '</div>'
      );
    }).join('');
  }

  function yhr_loadKbFiles() {
    return fetch('api/kb/files')
      .then(function (res) { return res.json(); })
      .then(function (result) {
        if (result.code === 0) {
          yhr_renderKbFiles(result.data.files);
        }
      })
      .catch(function () {
        yhr_kbFiles.innerHTML = '<div class="yhr_kb-empty">知识库服务未启动。</div>';
      });
  }

  function yhr_openKb() {
    yhr_kbModal.classList.add('is-open');
    yhr_kbModal.setAttribute('aria-hidden', 'false');
    yhr_loadKbFiles();
  }

  function yhr_closeKb() {
    yhr_kbModal.classList.remove('is-open');
    yhr_kbModal.setAttribute('aria-hidden', 'true');
  }

  yhr_kbOpen.addEventListener('click', yhr_openKb);
  yhr_kbClose.addEventListener('click', yhr_closeKb);
  yhr_kbModal.addEventListener('click', function (event) {
    if (event.target === yhr_kbModal) yhr_closeKb();
  });

  yhr_kbForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!yhr_kbInput.files || !yhr_kbInput.files.length) {
      YHR.toast('请先选择要上传的文件');
      return;
    }
    var formData = new FormData();
    formData.append('file', yhr_kbInput.files[0]);

    yhr_kbUpload.disabled = true;
    yhr_kbUpload.textContent = '解析中...';

    fetch('api/kb/upload', { method: 'POST', body: formData })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        if (result.code !== 0) throw new Error(result.message || '上传失败');
        YHR.toast('已解析 ' + result.data.chunkCount + ' 个片段');
        yhr_kbForm.reset();
        yhr_loadKbFiles();
      })
      .catch(function (error) {
        YHR.toast(error.message);
      })
      .then(function () {
        yhr_kbUpload.disabled = false;
        yhr_kbUpload.textContent = '上传并解析';
      });
  });

  yhr_kbFiles.addEventListener('click', function (event) {
    var button = event.target.closest('[data-delete]');
    if (!button) return;
    fetch('api/kb/files/' + encodeURIComponent(button.getAttribute('data-delete')), {
      method: 'DELETE'
    })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        if (result.code !== 0) throw new Error(result.message || '删除失败');
        YHR.toast('已删除');
        yhr_loadKbFiles();
      })
      .catch(function (error) { YHR.toast(error.message); });
  });

  /* ---------------- 初始化 ---------------- */
  yhr_addMessage(
    'bot',
    '你好，我是 TapTap AI 助手。我熟悉库里的 17 款游戏，可以帮你查类型、评分，也可以按心情推荐游戏。想了解哪一款？'
  );

  var yhr_params = new URLSearchParams(window.location.search);
  var yhr_initialQuestion = yhr_params.get('q');
  if (yhr_initialQuestion) {
    window.setTimeout(function () { yhr_sendMessage(yhr_initialQuestion); }, 260);
  }
  if (yhr_params.get('kb') === '1') {
    yhr_openKb();
  }
})(window, document);