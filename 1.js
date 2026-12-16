/**
 * iqilu.js —— iLaTV 单 js 取址链：山东台（齐鲁网）专用
 *
 * 用法（订阅里一行一个频道，只改 ?id=）：
 *   山东卫视,js:https://<你的直链>/iqilu.js?id=sdtv
 *   山东齐鲁,js:https://<你的直链>/iqilu.js?id=qlpd
 *   山东新闻,js:https://<你的直链>/iqilu.js?id=ggpd&proxy=1
 *
 * ?id= 支持频道代号（sdtv / qlpd / ggpd ...，见下表）、中文别名，
 *      也支持直接给播放页代号；?old=1 走「零页面嗅探」的极速路径；
 *      ?proxy=1 返回本机 /hls 代理地址（等价兼容版，带 UA / Referer）。
 *
 * 形态对齐本项目 v212 / v223 取址链：同步 IIFE，main(item) 同步 return {url}；
 * 只依赖 ku9.get(u, h)（/jsfetch 同步文本桥，8s / 512KB，headers 白名单），
 * 纯 ES5、不建 WebView、不引 native 库、不加载任何页面资源。
 *
 * 参考 akiralereal/iptv 的三点做法，压缩到单文件里：
 *   1) 「自定义源 → 网页抓取」只嗅探地址：这里连页面都不渲染，
 *      只 GET 一份播放页 HTML 文本，正则 + 打分抠出 m3u8；
 *   2) 「网页抓取只嗅探，不下载分片 / 图片 / 字体」：天然满足，
 *      全程最多 2 次文本请求，点台才跑一次，不常驻、不轮询、不退避重试；
 *   3) 「标准版优先，CDN 校验源站请求头时才用兼容版 / 全代理版」：
 *      默认直连，?proxy=1 才改走 /hls?url=...&ua=...&ref=...。
 *
 * 边界：公开可访问不代表已获授权，请仅在合法授权范围内使用；
 *       旧线路为公开收录的候选，需实机校验；CDN 若改版，优先抓一次
 *       播放页 HTML 把真实地址形态补进 pick() 即可，工程与订阅都不用动。
 */
(function (global) {
  'use strict';

  /* 频道代号来自播放页路径 https://v.iqilu.com/live/<代号>/ */
  var CH = {
    sdtv: '山东卫视', qlpd: '山东齐鲁', ggpd: '山东新闻（公共）',
    nkpd: '山东农科', sepd: '山东少儿', yspd: '山东文旅（影视）',
    shpd: '山东生活', zypd: '山东综艺', typd: '山东体育', gjpd: '山东国际'
  };
  var ALIAS = {
    '山东卫视': 'sdtv', '山东齐鲁': 'qlpd', '山东新闻': 'ggpd', '山东公共': 'ggpd',
    '山东农科': 'nkpd', '山东少儿': 'sepd', '山东文旅': 'yspd', '山东影视': 'yspd',
    '山东生活': 'shpd', '山东综艺': 'zypd', '山东体育': 'typd', '山东国际': 'gjpd'
  };
  var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
         + 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  var REF = 'https://v.iqilu.com/';

  /* ------------------------------ 小工具 ------------------------------ */

  function param(u, k) {
    u = String(u == null ? '' : u);
    var q = u.indexOf('?');
    if (q < 0) return '';
    var s = u.substring(q + 1).split('#')[0].split('&');
    for (var i = 0; i < s.length; i++) {
      var p = s[i].split('=');
      if (p[0] === k) {
        try { return decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); }
        catch (e) { return p[1] || ''; }
      }
    }
    return '';
  }
  function esc(s) { return encodeURIComponent(String(s == null ? '' : s)); }
  /* 工程 buildJs 把脚本全文拼进「var ku9 = ...」所在的外层 IIFE 里，
     ku9 是局部变量、并不挂到 window 上；所以必须走词法作用域链的裸标识符，
     不能写 window.ku9（会报「缺少 ku9.get 同步桥」）。下面再兼容两种兜底。 */
  function bridge() {
    if (typeof ku9 !== 'undefined' && ku9 && ku9.get) return ku9;
    if (global && global.ku9 && global.ku9.get) return global.ku9;
    return null;
  }
  function get(u, h) {
    var k = bridge();
    if (!k) throw new Error('缺少 ku9.get 同步桥');
    return k.get(u, h || {}) || '';
  }
  function headers() {
    return { 'User-Agent': UA, 'Referer': REF, 'Accept': '*/*' };
  }
  function resolveChannel(id) {
    id = String(id || '').toLowerCase();
    if (!id) throw new Error('缺少 ?id= 频道参数');
    if (CH[id]) return id;
    if (ALIAS[id]) return ALIAS[id];
    /* 也允许直接塞中文名未编码、或整段播放页 URL */
    for (var k in ALIAS) if (ALIAS.hasOwnProperty(k) && id.indexOf(k.toLowerCase()) >= 0) return ALIAS[k];
    var m = /\/live\/([a-z]{3,6})\/?/.exec(id);
    if (m && CH[m[1]]) return m[1];
    throw new Error('未知频道：' + id + '（可用 ' + Object.keys(CH).join('/') + ' 或中文名）');
  }

  /* --------------------- 从一份 HTML 文本里抠地址 --------------------- */

  var M3U8 = /https?:\/\/[^"'\s<>\\]{4,}?\.m3u8[^"'\s<>\\]*/gi;
  var REL  = /(?:^|["'(])(\/\/[^"'\s<>\\]{4,}?\.m3u8[^"'\s<>\\]*)/gim;
  var BAD  = /(\/ad\/|\/ads?\/|advert|isad|ssp=|preview|trial|\/test\/|logo)/i;
  var GOOD = /(livealone|\.iqilu\.com|\/iqilu\/)/i;
  var ANTI = /[?&](wsSecret|wsTime|sign|token|t|fm|fsign)=/i;

  function field(t, k) {
    var m = new RegExp('["\']?' + k + '["\']?\\s*[:=]\\s*["\']([^"\']{0,512})["\']').exec(t);
    return m ? m[1].replace(/\\\//g, '/') : '';
  }
  /** 站点把地址拆成几段时的拼装（与虎牙/央视频脚本同款兜底）。 */
  function fromFields(t) {
    var base = field(t, 'sHlsUrl') || field(t, 'hlsUrl') || field(t, 'playUrl');
    var name = field(t, 'sStreamName') || field(t, 'streamName');
    if (!base) return '';
    if (name) {
      var suffix = field(t, 'sHlsUrlSuffix') || 'm3u8';
      var anti = field(t, 'sHlsAntiCode') || field(t, 'hlsAntiCode');
      var u = base.replace(/\/+$/, '') + '/' + name + '.' + suffix;
      if (anti) u += (u.indexOf('?') >= 0 ? '&' : '?') + anti.replace(/^\?/, '');
      return u;
    }
    return base;
  }
  function score(u) {
    var n = 0;
    if (GOOD.test(u)) n += 10;
    if (ANTI.test(u)) n += 5;
    if (/\/iqilu\//.test(u)) n += 3;
    if (/\.m3u8(\?|$)/i.test(u)) n += 1;
    return n;
  }
  function ok(u) {
    return !!u && /^https?:\/\//i.test(u) && /\.m3u8/i.test(u) && !BAD.test(u);
  }
  function pick(text) {
    if (!text) return '';
    var t = String(text).slice(0, 200000)
              .replace(/\\\//g, '/').replace(/&amp;/g, '&');
    var best = '', bn = -1, m;
    M3U8.lastIndex = 0;
    while ((m = M3U8.exec(t)) !== null) {
      var u = m[0];
      if (!ok(u)) continue;
      var n = score(u);
      if (n > bn) { bn = n; best = u; }
    }
    if (best) return best;
    REL.lastIndex = 0;
    while ((m = REL.exec(t)) !== null) {
      var r = 'https:' + m[1];
      if (ok(r) && score(r) > bn) { bn = score(r); best = r; }
    }
    if (best) return best;
    var f = fromFields(t);
    return ok(f) ? f : '';
  }

  /* ------------------------------ 三条路径 ------------------------------ */

  /** ① 网页嗅探：只拉一份播放页 HTML 文本，不渲染、不下图、不跑站点脚本。 */
  function fromPage(code) {
    var page = 'https://v.iqilu.com/live/' + code + '/';
    var t = get(page, headers());
    if (!t) throw new Error('播放页取回为空（网络或 /jsfetch 桥失败）');
    var u = pick(t);
    if (!u) return '';   // 交给下一条，不静默编造
    return u;
  }

  /** ② 旧线路候选：公开收录的 http://livealone302.iqilu.com/iqilu/<代号>.m3u8。
   *  拉一次清单文本确认真是 HLS 才返回，避免把失效地址交出去。 */
  function fromOld(code) {
    var u = 'http://livealone302.iqilu.com/iqilu/' + code + '.m3u8';
    var t = get(u, headers());
    if (!t) return '';
    return /#EXTM3U|\.ts|\.m3u8/i.test(t.slice(0, 4096)) ? u : '';
  }

  /** ③ 兼容版：CDN 校验源站请求头时，改由服务端直出清单并带 UA / Referer。
   *  /hls 会跟着 302、改写分片与 KEY，等价于全代理；只在本机一跳。 */
  function viaProxy(u) {
    var o = global.location;
    var origin = o ? (o.protocol + '//' + o.host) : '';
    if (!origin || !/^http:\/\/127\.0\.0\.1:/.test(origin)) {
      throw new Error('proxy=1 需经 /jsblank 离屏页运行（拿不到本机端口）');
    }
    return origin + '/hls?url=' + esc(u) + '&ua=' + esc(UA) + '&ref=' + esc(REF);
  }

  function main(item) {
    var raw = item && item.url;
    var code = resolveChannel(param(raw, 'id') || param(raw, 'pid') || param(raw, 'code'));
    var fast = param(raw, 'old') === '1';
    var u = '';

    if (fast) {                    // 极速路径：1 次文本请求，零页面嗅探
      u = fromOld(code);
      if (!u) u = fromPage(code);
    } else {
      u = fromPage(code);
      if (!u) u = fromOld(code);
    }
    if (!u) throw new Error('未取到 ' + CH[code] + ' 的 m3u8 地址（页面与旧线路均无可用清单）');
    if (param(raw, 'proxy') === '1') u = viaProxy(u);
    return { url: u };
  }

  global.main = main;
  global.__ILATV_IQILU__ = { CH: CH, ALIAS: ALIAS, pick: pick, resolveChannel: resolveChannel };
})(typeof window !== 'undefined' ? window : this);
