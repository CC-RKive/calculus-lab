// 在 React 載入前套用主題，避免閃爍。只讀取 localStorage 中的主題偏好。
(function () {
  try {
    var t = localStorage.getItem('cl-theme') || 'system';
    var dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch { /* storage unavailable */ }
})();
