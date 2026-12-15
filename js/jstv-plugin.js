/* ==WebPlugin==
{
  "id": "jstv",
  "name": "江苏卫视(荔枝直播)",
  "version": 1,
  "match": ["live.jstv.com"],
  "desktopUa": true,
  "blockHosts": ["hm.baidu.com", "stat-lizhi.jstv.com"],
  "blockPath": ["gjr.timer.js"]
}
==/WebPlugin== */
/* 江苏广播电视台直播（live.jstv.com）站点插件：去广告 + 加载加速。
   播放器是 xgplayer（内置 hls 内核），直播流走 litchi-play-encrypted-site.jstv.com，
   页面里唯一的广告是 advertWrap 广告位图（无视频贴片广告）。
   manifest 已声明网络层拦截：百度统计 hm.baidu.com、文章阅读统计
   stat-lizhi.jstv.com、计时脚本 gjr.timer.js。下面正文再做 JS 层兜底拦截 +
   CSS 预隐藏广告位 + 图片懒加载。
   绝不拦截取流鉴权链：live-lizhi / cc-lizhi / sign-lizhi / realtime-lizhi /
   api-auth-lizhi / publish-lizhi / litchi-play-encrypted-site。 */
(function () {
  'use strict';
  if (window.__jstvSpeed) return;      // 幂等：App 会重复注入
  window.__jstvSpeed = 1;

  /* ---------- 1. 埋点/统计拦截名单（网络层已拦，这里兜底防绕过） ---------- */
  var TRACK_HOSTS = [
    'stat-lizhi.jstv.com',   // 文章阅读统计（d.post 异步上报）
    'hm.baidu.com'           // 百度统计
  ];

  function blockedUrl(u) {
    if (!u) return false;
    var s = String(u).toLowerCase();
    for (var i = 0; i < TRACK_HOSTS.length; i++) {
      if (s.indexOf(TRACK_HOSTS[i]) >= 0) return true;
    }
    return false;
  }

  /* ---------- 2. 拦截 XHR ---------- */
  try {
    var origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method, url) {
      if (blockedUrl(url)) this.__jstvBlock = 1;
      return origOpen.apply(this, arguments);
    };
    var origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function () {
      if (this.__jstvBlock) return;
      return origSend.apply(this, arguments);
    };
  } catch (e) {}

  /* ---------- 3. 拦截 fetch ---------- */
  try {
    var origFetch = window.fetch;
    if (typeof origFetch === 'function') {
      window.fetch = function (input, init) {
        var u = typeof input === 'string' ? input : (input && input.url ? input.url : '');
        if (blockedUrl(u)) {
          return Promise.resolve({
            ok: true, status: 200, statusText: 'OK',
            json: function () { return Promise.resolve({}); },
            text: function () { return Promise.resolve(''); }
          });
        }
        return origFetch.apply(this, arguments);
      };
    }
  } catch (e) {}

  /* ---------- 4. 拦截 sendBeacon ---------- */
  try {
    if (navigator && typeof navigator.sendBeacon === 'function') {
      var origBeacon = navigator.sendBeacon;
      navigator.sendBeacon = function (url, data) {
        if (blockedUrl(url)) return true;
        return origBeacon.apply(navigator, arguments);
      };
    }
  } catch (e) {}

  /* ---------- 5. CSS 预隐藏广告位（advertWrap 广告位图，v-show 控制） ----------
     Vue 渲染出 .advertWrap 时 CSS 已在 head 里，display:none!important 会一直
     压过 v-show 设置的 inline display，广告位永不显示，无需 JS 轮询。 */
  var AD_CSS = '.advertWrap{display:none!important}';
  var AD_CSS_ID = '__jstvAdCss';
  function ensureAdCss() {
    try {
      if (document.getElementById(AD_CSS_ID)) return;
      var st = document.createElement('style');
      st.id = AD_CSS_ID;
      st.textContent = AD_CSS;
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  /* ---------- 6. DOM 层：删 prefetch、图片懒加载 ---------- */
  function lazyImg(img) {
    try { img.loading = 'lazy'; } catch (e) {}
    try { img.decoding = 'async'; } catch (e) {}
  }

  function sweep() {
    try {
      var links = document.querySelectorAll('link[rel=prefetch]');
      for (var i = 0; i < links.length; i++) {
        try { links[i].parentNode.removeChild(links[i]); } catch (e) {}
      }
    } catch (e) {}
    try {
      var imgs = document.querySelectorAll('img');
      for (var j = 0; j < imgs.length; j++) lazyImg(imgs[j]);
    } catch (e) {}
  }

  var mo = null;
  try {
    mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        if (!added) continue;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (!n || n.nodeType !== 1) continue;
          if (n.tagName === 'IMG') { lazyImg(n); continue; }
        }
      }
    });
  } catch (e) {}

  ensureAdCss();
  sweep();
  try {
    if (mo) {
      var root = document.documentElement || document;
      mo.observe(root, { childList: true, subtree: true });
      setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 60000);
    }
  } catch (e) {}
})();
