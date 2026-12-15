/* ==WebPlugin==
{
  "id": "hntv",
  "name": "河南广播电视台",
  "version": 1,
  "match": ["static.hntv.tv", "hndyjyfw.gov.cn", "hntv2.net"],
  "desktopUa": true,
  "blockHosts": ["behavior.hntv.tv", "hm.baidu.com", "7m1.cn"],
  "blockPath": ["sensorsdata.min.js"]
}
==/WebPlugin== */
/* 河南广播电视台直播站点插件（覆盖三个域名，合成一个文件）：
   1) static.hntv.tv —— 大象新闻「看电视」kds + total/television 各频道
      取流鉴权：gw.hntv.tv(oauth) → pubmod.hntv.tv(getAuth)，埋点神策 behavior.hntv.tv/sa.gif
   2) www.hndyjyfw.gov.cn —— 党员远程教育网（播河南台频道）
      播放器 xgplayer+hls，取流 api.hndyjyfw.gov.cn，埋点百度统计 hm.baidu.com + 7m1.cn
   3) www.hntv2.net —— 都市频道，取流 www.hntv2.net/api/
   本插件只拦埋点统计（神策 / 百度统计 / 7m1.cn）与神策 SDK 文件（省下载），
   并做图片懒加载 + 删除 prefetch。
   绝不拦截取流鉴权链：gw.hntv.tv / pubmod.hntv.tv / uc.hntv.tv / mp.hntv.tv /
   static.hntv.tv(页面自身) / api.hndyjyfw.gov.cn / epg.hndyjyfw.gov.cn /
   www.hndyjyfw.gov.cn / media.hndyjyfw.gov.cn / www.hntv2.net(含 /api/)。 */
(function () {
  'use strict';
  if (window.__hntvSpeed) return;      // 幂等：App 会重复注入
  window.__hntvSpeed = 1;

  /* ---------- 0. 神策 SDK 被网络层拦掉后，补一个 no-op 桩，防止页面里
     sensors.track / sensors.login 因未定义抛错中断后续脚本。 ---------- */
  try {
    function noop() {}
    function stubSensors(win) {
      if (!win) return;
      if (!win.sensors) {
        win.sensors = {
          track: noop, login: noop, logout: noop,
          trackSignup: noop, setProfile: noop, trackLink: noop,
          init: noop, quick: noop, identify: noop, register: noop
        };
      }
      if (!win.sensorsDataAnalytic201505) {
        win.sensorsDataAnalytic201505 = win.sensors;
      }
    }
    stubSensors(window);
    stubSensors(window.top || window);
  } catch (e) {}

  /* ---------- 1. 埋点/统计拦截名单（网络层已拦，这里兜底防绕过） ---------- */
  var TRACK_MARKS = [
    'behavior.hntv.tv',   // 神策采集（sa.gif）
    'hm.baidu.com',       // 百度统计
    '7m1.cn'              // 第三方统计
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
      if (blockedUrl(url)) this.__hntvBlock = 1;
      return origOpen.apply(this, arguments);
    };
    var origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function () {
      if (this.__hntvBlock) return;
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
