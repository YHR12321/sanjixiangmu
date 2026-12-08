/*
 * 姓名：叶浩然  学号：24002120407
 * TapTap AI 助手 · 前端交互
 */
(function (window, document) {
  'use strict';

  var YHR = window.YHR;
  var chatEl = YHR.qs('#yhrAiChat');
  var formEl = YHR.qs('#yhrAiForm');
  var inputEl = YHR.qs('#yhrAiInput');
  var sendEl = YHR.qs('#yhrAiSend');
  var providerEl = YHR.qs('#yhrAiProvider');
  var suggestEl = YHR.qs('#yhrAiSuggest');
  var kbModal = YHR.qs('#yhrKbModal');
  var kbOpen = YHR.qs('#yhrKbOpen');
  var kbClose = YHR.qs('#yhrKbClose');
  var kbForm = YHR.qs('#yhrKbForm');
  var kbInput = YHR.qs('#yhrKbInput');
  var kbUpload = YHR.qs('#yhrKbUpload');
  var kbFiles = YHR.qs('#yhrKbFiles');

  var state = {
    history: [],
    pending: false
  };

  var storedProvider = YHR.storage.get('ai_provider', 'siliconflow');
  providerEl.value = storedProvider;

  /* ---------------- 渲染 ---------------- */
  function avatar(role) {
    return (
      '<span class="yhr_ai-avatar">' +
        '<svg class="yhr_icon" aria-hidden="true"><use href="images/icons.svg#i-' +
        (role === 'user' ? 'user' : 'robot') + '"></use></svg>' +
      '</span>'
    );
  }

  function sourceHtml(sources) {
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

  function addMessage(role, text, sources, meta) {
    var msg = document.createElement('div');
    msg.className = 'yhr_ai-msg ' + (role === 'user' ? 'is-user' : 'is-bot');
    msg.innerHTML =
      avatar(role) +
      '<div class="yhr_ai-bubble">' +
        YHR.escapeHtml(text) +
        sourceHtml(sources) +
        (meta ? '<div class="yhr_ai-meta">' + YHR.escapeHtml(meta) + '</div>' : '') +
      '</div>';
    chatEl.appendChild(msg);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    return msg;
  }

  function addTyping() {
    var msg = document.createElement('div');
    msg.className = 'yhr_ai-msg is-bot';
    msg.setAttribute('data-typing', '1');
    msg.innerHTML =
      avatar('bot') +
      '<div class="yhr_ai-bubble"><span class="yhr_ai-typing"><span></span><span></span><span></span></span></div>';
    chatEl.appendChild(msg);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    return msg;
  }

  function removeTyping() {
    YHR.qsa('[data-typing]', chatEl).forEach(function (el) {
      el.parentNode.removeChild(el);
    });
  }

  function setPending(pending) {
    state.pending = pending;
    sendEl.disabled = pending;
    inputEl.disabled = pending;
  }

  /* ---------------- 发送 ---------------- */
  function sendMessage(text) {
    var content = String(text || '').trim();
    if (!content || state.pending) return;

    addMessage('user', content);
    state.history.push({ role: 'user', content: content });
    state.history = state.history.slice(-10);
    inputEl.value = '';

    setPending(true);
    addTyping();

    fetch('api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: state.history,
        provider: providerEl.value
      })
    })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        removeTyping();
        if (result.code !== 0) {
          throw new Error(result.msg || 'AI 服务暂时不可用');
        }
        var data = result.data;
        addMessage('bot', data.reply, data.sources, data.providerLabel + ' · ' + data.model);
        state.history.push({ role: 'assistant', content: data.reply });
        state.history = state.history.slice(-10);
      })
      .catch(function (error) {
        removeTyping();
        addMessage(
          'bot',
          '暂时连接不上 AI 服务：' + error.message +
          '\n请确认已运行 npm start（默认 http://localhost:8408），再刷新页面重试。'
        );
      })
      .then(function () {
        setPending(false);
        inputEl.focus();
      });
  }

  /* ---------------- 事件 ---------------- */
  formEl.addEventListener('submit', function (event) {
    event.preventDefault();
    sendMessage(inputEl.value);
  });

  suggestEl.addEventListener('click', function (event) {
    var chip = event.target.closest('[data-q]');
    if (!chip) return;
    sendMessage(chip.getAttribute('data-q'));
  });

  providerEl.addEventListener('change', function () {
    YHR.storage.set('ai_provider', providerEl.value);
    YHR.toast('已切换模型平台：' + providerEl.options[providerEl.selectedIndex].text);
  });

  /* ---------------- 知识库 ---------------- */
  function formatSize(bytes) {
    if (!bytes) return '0 KB';
    if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB';
    return Math.ceil(bytes / 1024) + ' KB';
  }

  function renderKbFiles(files) {
    if (!files || !files.length) {
      kbFiles.innerHTML = '<div class="yhr_kb-empty">暂未上传文件，上传后会参与问答检索。</div>';
      return;
    }
    kbFiles.innerHTML = files.map(function (file) {
      return (
        '<div class="yhr_kb-file">' +
          '<div class="yhr_kb-file-main">' +
            '<div class="yhr_kb-file-name">' + YHR.escapeHtml(file.name) + '</div>' +
            '<div class="yhr_kb-file-meta">' +
              YHR.escapeHtml(file.type.toUpperCase()) + ' · ' + file.chunkCount + ' 个片段 · ' + formatSize(file.size) +
            '</div>' +
          '</div>' +
          '<button class="yhr_kb-file-del" type="button" data-delete="' + file.id + '" aria-label="删除知识库文件">' +
            '<svg class="yhr_icon" aria-hidden="true"><use href="images/icons.svg#i-trash"></use></svg>' +
          '</button>' +
        '</div>'
      );
    }).join('');
  }

  function loadKbFiles() {
    return fetch('api/kb/files')
      .then(function (res) { return res.json(); })
      .then(function (result) {
        if (result.code === 0) {
          renderKbFiles(result.data.files);
        }
      })
      .catch(function () {
        kbFiles.innerHTML = '<div class="yhr_kb-empty">知识库服务未启动。</div>';
      });
  }

  function openKb() {
    kbModal.classList.add('is-open');
    kbModal.setAttribute('aria-hidden', 'false');
    loadKbFiles();
  }

  function closeKb() {
    kbModal.classList.remove('is-open');
    kbModal.setAttribute('aria-hidden', 'true');
  }

  kbOpen.addEventListener('click', openKb);
  kbClose.addEventListener('click', closeKb);
  kbModal.addEventListener('click', function (event) {
    if (event.target === kbModal) closeKb();
  });

  kbForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!kbInput.files || !kbInput.files.length) {
      YHR.toast('请先选择要上传的文件');
      return;
    }
    var formData = new FormData();
    formData.append('file', kbInput.files[0]);

    kbUpload.disabled = true;
    kbUpload.textContent = '解析中...';

    fetch('api/kb/upload', { method: 'POST', body: formData })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        if (result.code !== 0) throw new Error(result.msg || '上传失败');
        YHR.toast('已解析 ' + result.data.chunkCount + ' 个片段');
        kbForm.reset();
        loadKbFiles();
      })
      .catch(function (error) {
        YHR.toast(error.message);
      })
      .then(function () {
        kbUpload.disabled = false;
        kbUpload.textContent = '上传并解析';
      });
  });

  kbFiles.addEventListener('click', function (event) {
    var button = event.target.closest('[data-delete]');
    if (!button) return;
    fetch('api/kb/files/' + encodeURIComponent(button.getAttribute('data-delete')), {
      method: 'DELETE'
    })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        if (result.code !== 0) throw new Error(result.msg || '删除失败');
        YHR.toast('已删除');
        loadKbFiles();
      })
      .catch(function (error) { YHR.toast(error.message); });
  });

  /* ---------------- 初始化 ---------------- */
  addMessage(
    'bot',
    '你好，我是 TapTap AI 助手。我熟悉库里的 17 款游戏，可以帮你查类型、评分，也可以按心情推荐游戏。想了解哪一款？'
  );

  var params = new URLSearchParams(window.location.search);
  var initialQuestion = params.get('q');
  if (initialQuestion) {
    window.setTimeout(function () { sendMessage(initialQuestion); }, 260);
  }
  if (params.get('kb') === '1') {
    openKb();
  }
})(window, document);