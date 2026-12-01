/* 主题初始化：在样式渲染前读取本地主题，避免闪屏 */
(function () {
  try {
    var saved = localStorage.getItem('yhr_theme');
    var theme = saved;
    if (!theme) {
      theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    }
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();