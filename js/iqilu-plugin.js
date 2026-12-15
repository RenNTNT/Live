/* ==WebPlugin==
{
  "id": "iqilu",
  "name": "山东广播电视台(齐鲁网)",
  "version": 1,
  "match": ["v.iqilu.com/live"],
  "desktopUa": true,
  "blockHosts": ["hm.baidu.com"],
  "blockPath": ["module.iqilu.com/stat/"]
}
==/WebPlugin== */
/* 山东广播电视台直播（v.iqilu.com/live/*，齐鲁网）站点插件：加载加速。
   播放器是腾讯云 tcplayer + 站内 hls.min.js，直播流由「飞鹰」鉴权系统动态下发：
   feiying.litenews.cn 的 auth/pulse（同步请求）换取 aly/mxpx，再 auth/exchange
   换真实播放地址；取流/节目单走 sdxw.iqilu.com 与 module.iqilu.com/media。
   本插件只拦埋点统计（百度统计 hm.baidu.com、PV 统计 module.iqilu.com/stat/），
   并做图片懒加载 + 删除 prefetch 预加载。
   绝不拦截取流鉴权链：feiying.litenews.cn / sdxw.iqilu.com /
   module.iqilu.com/media / file.iqilu.com(播放器js) / web.sdk.qcloud.com(tcplayer)。 */
(function () {
  'use strict';
  if (window.__iqiluSpeed) return;     // 幂等：App 会重复注入
  window.__iqiluSpeed = 1;

  /* ---------- 1. 埋点/统计拦截名单（网络层已拦，这里兜底防绕过） ---------- */
  var TRACK_MARKS = [
    'hm.baidu.com',           // 百度统计
    'module.iqilu.com/stat/'  // PV 统计（bagapi getPv）
  ];

  function blockedUrl(u) {
    if (!u) return false;
    var s = String(u).toLowerCase();
    for (var i = 0; i < TRACK_MARKS.length; i++) {
      if (s.indexOf(TRACK_MARKS[i]) >= 0) return true;
    }
    return false;
  }

  /* ---------- 2. 拦截 XHR ---------- */
  try {
    var origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method, url) {
      if (blockedUrl(url)) this.__iqiluBlock = 1;
      return origOpen.apply(this, arguments);
    };
    var origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function () {
      if (this.__iqiluBlock) return;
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

  /* ---------- 5. DOM 层：删 prefetch、图片懒加载 ---------- */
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

  sweep();
  try {
    if (mo) {
      var root = document.documentElement || document;
      mo.observe(root, { childList: true, subtree: true });
      setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 60000);
    }
  } catch (e) {}
})();
